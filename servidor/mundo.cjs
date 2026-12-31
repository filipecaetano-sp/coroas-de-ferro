'use strict'
// Um reino, um escritor. As ordens entram numa fila, são decididas em lote sobre uma cópia do mundo e só valem depois que o
// PostgreSQL confirma: quem recebe "aceito" tem a garantia de que está gravado. Enquanto o banco não responde, ninguém vê o
// resultado e o mesmo lote é reenviado; se outro processo assumiu o reino, este para.
const crypto = require('node:crypto')
const particoes = require('./particoes.cjs'), { permitidos, miraMembro } = require('./comandos.cjs')

function clone(v, seen = new Map()) {
  if (v === null || typeof v !== 'object') return v
  let r = seen.get(v)
  if (r !== undefined) return r
  r = Array.isArray(v) ? new Array(v.length) : {}
  seen.set(v, r)
  for (const k in v) r[k] = clone(v[k], seen)
  return r
}
const resumo = (texto) => crypto.createHash('sha256').update(texto).digest('base64url')
const inteiroOuVazio = (n) => n === undefined || Number.isSafeInteger(n), listaOuVazio = (l) => l === undefined || Array.isArray(l)
const LOTE = 48, FILA_MAX = 2000, RECIBOS = 96

module.exports = function criarMundo({ core, banco, config, registro, aoMudar = () => {}, aoDefeito, aoPerder = () => process.exit(75), agora = Date.now, esperar = (ms) => new Promise((r) => setTimeout(r, ms)) }) {
  const { simulate, newWorld, act, governors, power, migrate, valid, compactHistory, ensureLayout, suggestParcel, fichaPessoal, toEntities, fromEntities, ingressa, desocupa, iaAposenta, iaOrdem, watchFlows, RULES_VERSION, RULES, REINO_FUNDADOR } = core
  const escritor = crypto.randomUUID()
  let w = null, rev = 0, parado = false, ocupado = false, ultimaGravacao = 0, atraso = 0, teto = Infinity, regravar = false
  const corpos = new Map(), donos = new Map(), fila = [], recibos = new Map(), cidades = new Map()
  const medidas = { intervalos: 0, privadas: 0, mundos: 0, repeticoes: 0, lotes: 0, comandos: 0, recusas: 0, defeitos: 0, reenvios: 0, maiorLote: 0, esperaBancoMs: 0, calculoMs: 0 }
  let fluxo = []
  // Caixa em unidades inteiras. O prefixo reservado identifica as frações de lote
  // e tributo. O dia é o da liquidação no motor, mesmo numa recuperação de vários dias.
  const lancar = (fonte, causa, d, dia) => fluxo.push(['@fonte/' + fonte + '/' + causa, d, dia])
  watchFlows(
    (d, causa, t, custo, b, fonte) => {
      const dia = Math.floor(t / 86400000)
      lancar(fonte, String(causa).replace(/ (por|de|para) .*/, '').slice(0, 80), d, dia)
      // O vínculo individual fica no recibo e no extrato da cidade.
      // Esta visão inclui o excedente reservado, sem somá-lo ao caixa.
      if (custo) lancar(fonte, '@custo/' + custo.evento + '/' + custo.classe, custo.restituido || d, dia)
    },
    (b, causa, d, t, fonte) => { if (!b.fora) lancar(fonte, '@estoque/' + causa, d, Math.floor(t / 86400000)) },
    (b, j, evento, d, fonte) => { if (!b.fora) lancar(fonte, '@marcha/' + evento, d, Math.floor(b.t / 86400000)) },
    (b, conta, evento, id, n, fonte) => {
      if (b.fora) return
      const dia = Math.floor(b.t / 86400000)
      // Quatro posições no lote atômico. Para uma pilha só a primeira
      // contém quantidade. Nunca expor como madeira na leitura do caixa.
      if (conta === 'reserva') lancar(fonte, '@reserva/' + evento, n, dia)
      else lancar(fonte, ['@item', conta, evento, id].join('/'), [n, 0, 0, 0], dia)
    },
    (b, conta, evento, d, fonte) => {
      // O fundo pertence à aliança. O objeto raiz do reino pode estar fora do mapa.
      if (!b.fora || conta === 'fundo') lancar(fonte, '@valor/' + conta + '/' + evento, d, Math.floor(b.t / 86400000))
    }
  )
  function consolidar() {
    const grupos = new Map()
    for (const [causa, d, dia] of fluxo) {
      const chave = dia + '/' + causa
      let linha = grupos.get(chave)
      if (!linha) grupos.set(chave, linha = [causa, [0n, 0n, 0n, 0n], dia])
      for (let k = 0; k < 4; k++) linha[1][k] += BigInt(d[k])
    }
    return [...grupos.values()]
  }
  // O relógio pode andar sem mudar a versão de cidade. Manter apenas os
  // acumulados até a próxima gravação das entidades, inclusive após uma recusa.
  function compactarFluxo() {
    if (fluxo.length > 512) fluxo = consolidar()
  }

  const guardaRecibo = (vaga, comando, r) => {
    const m = recibos.get(vaga) || recibos.set(vaga, new Map()).get(vaga)
    m.set(comando, r)
    if (m.size > RECIBOS) m.delete(m.keys().next().value)
  }
  const projecao = (b, i) => ({ vaga: i, x: b.base[0], y: b.base[1], castelo: b.levels[0], poder: Math.round(power(b)), alianca: b.region.clan, humana: !!b.human })

  // ---------- partida ----------
  async function abrir() {
    rev = await banco.assumir(escritor, RULES_VERSION)
    const d = await banco.carregar()
    let inicial = null
    if (d.entidades.length) {
      w = migrate(fromEntities(d.entidades.map((e) => ({ id: e.id, type: e.type, owner: e.owner, data: JSON.parse(e.body) }))))
      for (const e of d.entidades) { corpos.set(e.id, e.body); donos.set(e.id, e.owner) }
      // Migração mudou alguma cidade: grava no primeiro lote, sem esperar que alguém jogue.
      regravar = toEntities(w, false).some((e) => corpos.get(e.id) !== JSON.stringify(e.data))
    } else {
      // Reino novo: a cidade 0 e as doze seguintes são da campanha e ficam fora do mapa; contas começam na posição 13.
      w = newWorld(agora())
      ensureLayout(w); fichaPessoal(w); iaAposenta(w)
      // A campanha provisória já foi retirada. Nem seus presentes nem o
      // encerramento dos fundadores integram a abertura do reino online.
      fluxo = []
      inicial = 'reino criado'
    }
    if (!valid(w)) throw Error('Estado do reino inválido; nada foi alterado no banco.')
    registro('info', 'reino_aberto', { rev, governadores: governors(w).length, regras: RULES_VERSION })
    return { ...d, inicial }
  }

  // Tempo passado com o serviço desligado ou dormindo. Vai em fatias gravadas uma a uma: a máquina pequena continua respondendo
  // entre elas e, se for desligada no meio, recomeça de onde parou.
  async function recuperar() {
    const inicio = w.t, falta = agora() - inicio, fatia = Math.max(24 * 3600000, Math.ceil(falta / 30))
    if (falta < 60000) return 0
    ocupado = true
    try { for (let n = 0; n < 40 && !parado && agora() - w.t > 1000; n++) { const de = w.t; teto = de + fatia; await executar([]); if (w.t <= de) break; await new Promise(setImmediate) } } finally { teto = Infinity; ocupado = false }
    registro('info', 'tempo_recuperado', { horas: Math.round(falta / 3600000), levouMs: Math.round(agora() - inicio - falta) })
    return falta
  }

  // ---------- gravação ----------
  function montarCarga(candidato, extra, tudo) {
    const carga = { rev: rev + 1, ...extra }, entidades = [], vistos = new Set(), confirma = []
    if (tudo) {
      for (const e of toEntities(candidato, false)) {
        vistos.add(e.id)
        const corpo = JSON.stringify(e.data)
        if (corpos.get(e.id) === corpo && donos.get(e.id) === e.owner) continue
        entidades.push({ id: e.id, tipo: e.type, dono: e.owner, corpo: e.data })
        confirma.push([e.id, corpo, e.owner])
      }
      const removidas = [...corpos.keys()].filter((id) => !vistos.has(id)), lista = [], proj = []
      governors(candidato).forEach((b, i) => { const c = projecao(b, i), t = JSON.stringify(c); if (cidades.get(i) !== t) { lista.push(c); proj.push([i, t]) } })
      if (entidades.length) carga.entidades = entidades
      if (removidas.length) carga.removidas = removidas
      if (lista.length) carga.cidades = lista
      if (fluxo.length) carga.fluxos = consolidar().map(([causa, v, dia]) => ({
        dia, causa, m: String(v[0]), c: String(v[1]), p: String(v[2]), f: String(v[3]),
      }))
      return { carga, mudadas: entidades, aplicar() {
        for (const [id, corpo, dono] of confirma) { corpos.set(id, corpo); donos.set(id, dono) }
        for (const id of removidas) { corpos.delete(id); donos.delete(id) }
        for (const [i, t] of proj) cidades.set(i, t)
        fluxo = []
      } }
    }
    return { carga, mudadas: [], aplicar() {} }
  }
  async function gravar(carga) {
    const lote = crypto.randomUUID(), t0 = performance.now()
    for (let n = 0; ; n++) {
      try { await banco.gravar(escritor, rev, lote, carga); medidas.esperaBancoMs += performance.now() - t0; atraso = 0; ultimaGravacao = agora(); return }
      catch (e) {
        if (e.code === 'CF001' || e.code === 'CF002') { parado = true; registro('erro', 'escrita_perdida', { codigo: e.code }); aoPerder(e); throw e }
        if (!banco.transitorio(e)) throw e
        medidas.reenvios++; atraso = performance.now() - t0
        if (n % 10 === 0) registro('erro', 'banco_sem_resposta', { codigo: e.code || 'rede', tentativa: n + 1 })
        await esperar(Math.min(5000, 100 * 2 ** Math.min(n, 6)))
        if (parado) throw e
      }
    }
  }

  // ---------- decisão ----------
  function comando(base, op, ctx) {
    const { vaga, c } = op, texto = JSON.stringify(c), chave = resumo(texto)
    const velho = recibos.get(vaga)?.get(c.commandId) || ctx.novos.get(vaga + ' ' + c.commandId)
    if (velho) { medidas.repeticoes++; return { w: base, r: velho.resumo === chave ? velho.resposta : { error: 'REUSED_ID' } } }
    let r, saida = base
    const dono = governors(base)[vaga]
    const marca = fluxo.length
    try {
      if (!dono?.human) throw Error('SEM_CIDADE')
      if (c.worldId !== 'vale-01' || !permitidos.has(c.type) || !c.payload || typeof c.payload !== 'object' || Array.isArray(c.payload)) throw Error(c.type === 'admin' ? 'FORBIDDEN' : 'INVALID')
      if (c.expectedVersion !== dono.v) throw Error('STALE_VERSION')
      const { a, p, i, n: qtd } = c.payload
      if (!inteiroOuVazio(i) || !listaOuVazio(a) || !listaOuVazio(p) || !inteiroOuVazio(qtd)) throw Error('INVALID')
      const candidato = particoes.candidato(base, vaga, c.type, clone, medidas), ator = governors(candidato)[vaga], n = ator.ledger.length, m = ator.mail.length
      let payload = miraMembro.has(c.type) && Number.isSafeInteger(i) ? { ...c.payload, i: ctx.naPosicao(vaga, i) } : c.payload
      // Pedido de obra sem lote: o servidor escolhe o mesmo lugar que a tela sugeriria.
      if (c.type === 'build' && (payload.lot === undefined || payload.lot === null) && ator.layout && Number.isSafeInteger(i) && !ator.levels[i]) {
        const lot = suggestParcel(ator, i)
        if (lot === null) throw Error('PARCEL')
        payload = { ...payload, lot }
      }
      act(ator, c.type, payload, candidato, c.type==="allyCouncil"&&payload.op==="chat"&&op.conversa?.(vaga,ator))
      // Ordem privada só mexe no próprio reino; as demais têm o mundo inteiro conferido.
      if (particoes.privada(c.type) ? !(valid(ator, true) && ator.next > candidato.t) : !valid(candidato)) throw Error('SAVE')
      r = { version: ator.v, t: base.t, changes: ator.ledger.slice(n), events: ator.mail.slice(0, ator.mail.length - m) }
      saida = candidato
    } catch (e) {
      fluxo.length = marca; medidas.recusas++
      // Recusa de regra tem código; exceção sem código é defeito do jogo, ainda que a pessoa só veja "indisponível".
      if (!/^[A-Z_]+$/.test(e.message) || e.message === 'SAVE') { medidas.defeitos++; aoDefeito?.(c.type, String(e.message).slice(0, 200)) }
      r = { version: dono?.v ?? 0, t: base.t, error: /^[A-Z_]+$/.test(e.message) ? e.message : 'INVALID' }
    }
    medidas.comandos++
    // Resposta velha não prova que a ordem nunca entrou: o recibo pode só ter saído da memória. Quem chama confere no banco.
    if (r.error === 'STALE_VERSION') return { w: base, r, chave }
    ctx.novos.set(vaga + ' ' + c.commandId, { resumo: chave, resposta: r })
    ctx.recibos.push({ vaga, comando: c.commandId, resumo: chave, resposta: r })
    ctx.operacoes.push({ t: base.t, vaga, comando: c.commandId, tipo: permitidos.has(c.type) ? c.type : 'desconhecida', resultado: r.error || 'OK' })
    return { w: saida, r }
  }
  // Decide um lote inteiro sem gravar nada. Devolve o mundo novo, as respostas e o que vai para o banco.
  function decidir(ops) {
    const antes = w, t = Math.max(Math.min(agora(), teto), w.t), ctx = { novos: new Map(), recibos: [], operacoes: [], vagas: [], encerradas: [], auditoria: [], linhas: {}, naPosicao: (eu, k) => k === 0 ? eu : k <= eu ? k - 1 : k }
    let novo = particoes.avanco(core, antes, t, clone, medidas)
    const eventos = medidas.mundos
    simulate(novo, t)
    const respostas = ops.map((op) => {
      const marca = fluxo.length
      try {
        if (op.tipo === 'comando') { const x = comando(novo, op, ctx); novo = x.w; return { valor: { r: x.r, chave: x.chave } } }
        if (op.tipo === 'mundo') {
          // Ingresso e saída: operação do servidor sobre uma cópia.
          const candidato = clone(novo), valor = op.fazer(candidato, ctx)
          if (!valid(candidato)) throw Error('SAVE')
          novo = candidato
          return { valor }
        }
        if (op.tipo === 'linhas') {
          for (const [tabela, l] of Object.entries(op.linhas)) { const d = (ctx.linhas[tabela] ??= { grava: [], apaga: [] }); d.grava.push(...l.grava); d.apaga.push(...l.apaga) }
          return { valor: true }
        }
        if (op.tipo === 'auditoria') { ctx.auditoria.push(op.linha); return { valor: true } }
        throw Error('INVALID')
      } catch (erro) { fluxo.length = marca; return { erro } }
    })
    for (const b of governors(novo)) compactHistory(b)
    const versoes = governors(antes), tudo = regravar || governors(novo).some((b, i) => b.v !== versoes[i]?.v)
    if ((tudo || eventos !== medidas.mundos) && !valid(novo)) throw Error('SAVE')
    const extra = {}
    for (const k of ['recibos', 'operacoes', 'vagas', 'encerradas', 'auditoria']) if (ctx[k].length) extra[k] = ctx[k]
    if (Object.keys(ctx.linhas).length) extra.linhas = ctx.linhas
    return { novo, respostas, ctx, tudo, extra, grava: tudo || Object.keys(extra).length > 0 }
  }
  async function executar(ops) {
    const t0 = performance.now(), marca = fluxo.length
    let d
    try { d = decidir(ops) } catch (e) { fluxo.length = marca; throw e }
    medidas.calculoMs += performance.now() - t0
    if (!d.grava) { compactarFluxo(); w = d.novo; return d.respostas }
    let lote
    try {
      lote = montarCarga(d.novo, d.extra, d.tudo)
      if (!d.tudo) lote.carga.rev = rev
      await gravar(lote.carga)
    } catch (e) { fluxo.length = marca; throw e }
    const { carga, aplicar, mudadas } = lote
    if (!d.tudo) compactarFluxo()
    // Daqui em diante está gravado: a memória só acompanha.
    aplicar(); if (d.tudo) regravar = false
    rev = carga.rev; w = d.novo; medidas.lotes++; medidas.maiorLote = Math.max(medidas.maiorLote, ops.length)
    for (const x of d.ctx.recibos) guardaRecibo(x.vaga, x.comando, x)
    if (d.tudo) aoMudar(mudadas)
    return d.respostas
  }
  async function rodar() {
    if (ocupado || parado || !w) return
    ocupado = true
    try {
      do {
        const ops = fila.splice(0, LOTE)
        let respostas
        try { respostas = await executar(ops) }
        catch (e) {
          if (parado) respostas = ops.map(() => ({ erro: Error('PARADO') }))
          else {
            // Um lote que não fecha é refeito ordem por ordem: só a culpada é recusada.
            registro('erro', 'lote_recusado', { motivo: String(e.message).slice(0, 200), codigo: e.code, ordens: ops.length, tipos: [...new Set(ops.map((o) => o.c?.type || o.tipo))] })
            respostas = []
            for (const op of ops.length > 1 ? ops : []) respostas.push((await executar([op]).catch((erro) => [{ erro }]))[0])
            if (ops.length === 1) respostas.push({ erro: e })
          }
        }
        ops.forEach((op, i) => respostas[i].erro ? op.nao(respostas[i].erro) : op.sim(respostas[i].valor))
      } while (fila.length && !parado)
    } finally { ocupado = false }
    if (parado) for (const op of fila.splice(0)) op.nao(Error('PARADO'))
  }
  function pedir(op) {
    if (parado) return Promise.reject(Error('PARADO'))
    if (fila.length >= FILA_MAX) return Promise.reject(Object.assign(Error('CHEIO'), { status: 503 }))
    return new Promise((sim, nao) => { fila.push({ ...op, sim, nao }); setImmediate(rodar) })
  }
  return {
    abrir, recuperar, rodar, medidas, escritor,
    mundo: () => w, rev: () => rev,
    // Gravação inicial de um reino novo, antes de atender alguém.
    async semear() { const { carga, aplicar } = montarCarga(w, {}, true); await gravar(carga); aplicar(); rev = carga.rev },
    async comando(vaga, c, conversa) {
      let r, chave
      try { ({ r, chave } = await pedir({ tipo: 'comando', vaga, c, conversa })) }
      // Identificador já usado, cujo recibo saiu da memória: o banco recusou a repetição e guarda a resposta verdadeira.
      catch (e) { if (e.code !== '23505') throw e; chave = resumo(JSON.stringify(c)) }
      if (r && r.error !== 'STALE_VERSION') return r
      const velho = await banco.recibo(vaga, c.commandId)
      if (!velho && !r) throw Error('OFFLINE')
      return !velho ? r : velho.resumo === chave ? velho.resposta : { error: 'REUSED_ID' }
    },
    recibo: async (vaga, comando) => (recibos.get(vaga)?.get(comando) || await banco.recibo(vaga, comando))?.resposta || null,
    ingressar: (conta) => pedir({ tipo: 'mundo', fazer(candidato, ctx) {
      if (governors(candidato).filter((g) => g.human).length >= config.vagas || governors(candidato).length >= RULES.reino.vagas) throw Object.assign(Error('REINO_CHEIO'), { status: 409 })
      const vaga = ingressa(candidato)
      ctx.vagas.push({ vaga, conta })
      return vaga
    } }),
    desocupar: (vaga, conta) => pedir({ tipo: 'mundo', fazer(candidato, ctx) {
      if (governors(candidato)[vaga]?.human) desocupa(candidato, vaga)
      ctx.encerradas.push(vaga)
      ctx.auditoria.push({ ator: conta, acao: 'conta_excluida', alvo: 'cidade ' + vaga })
    } }),
    // Reino aberto antes da 0.79.0: os rivais da campanha saem do mapa uma vez só. Nenhuma conta é tocada.
    async aposentarRivais() {
      if (!governors(w).some((b, i) => i < REINO_FUNDADOR && !b.human && !b.ia && !b.fora)) return 0
      // O relógio fica onde parou: recuperar() anda o resto em fatias.
      teto = w.t
      return pedir({ tipo: 'mundo', fazer(candidato, ctx) {
        const n = iaAposenta(candidato)
        ctx.auditoria.push({ ator: null, acao: 'sistema:rivais_retirados', alvo: String(n), detalhe: { quantos: n } })
        return n
      } }).finally(() => { teto = Infinity })
    },
    // Ordem da Central sobre castelos de IA: o lote inteiro vale ou nada vale, e a auditoria é gravada junto com o mundo.
    castelosIa: (conta, d, linha) => pedir({ tipo: 'mundo', fazer(candidato, ctx) {
      const feitos = iaOrdem(candidato, d)
      ctx.auditoria.push({ ator: conta, ...linha(candidato, feitos) })
      return feitos
    } }),
    linhas: (linhas) => pedir({ tipo: 'linhas', linhas }),
    auditar: (linha) => pedir({ tipo: 'auditoria', linha }),
    situacao: () => ({ parado, rev, fila: fila.length, atrasoMs: Math.round(atraso), ultimaGravacao, t: w?.t || 0 }),
    async parar() { while (ocupado || fila.length) await esperar(5); parado = true },
  }
}

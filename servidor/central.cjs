'use strict'
// Relatos dos jogadores, presença, avisos, ajustes remotos, diagnóstico e a central de administração.
// Nenhuma rota muda recurso, tropa, nível, tempo ou papel de uma pessoa. O papel vem só de jogo.papeis. A única ordem que chega ao motor
// é a dos castelos de IA (castelos-ia.ts), que recusa qualquer cidade de conta.
// As tabelas são da migração 20261229120000_central.sql. Sem ela o reino funciona igual, e estes recursos ficam indisponíveis até ela chegar.
const crypto = require('node:crypto'), { monitorEventLoopDelay } = require('node:perf_hooks')
const DIA = 86400000, PAGINA = 30, LETRAS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
const ms = (d) => d ? d.getTime() : null
const inteiro = (v, a, b) => Number.isInteger(v) && v >= a && v <= b
const negar = (status, error) => Object.assign(Error(error), { status, negado: true })
// Texto de pessoa: sem caracteres de controle. Credencial colada por engano não é guardada.
const texto = (v, min, max) => {
  if (typeof v !== 'string' || v.length > max * 2) throw negar(400, 'TEXTO')
  const t = v.normalize('NFC').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g, ' ')
    .replace(/eyJ[\w-]{10,}(\.[\w-]*)*|\bsb_[a-z]+_\w+|\bBearer\s+\S+/gi, '[credencial removida]').replace(/\n{3,}/g, '\n\n').trim()
  if (t.length < min || t.length > max) throw negar(400, 'TEXTO')
  return t
}
const curto = (v, max) => typeof v === 'string' ? v.normalize('NFKC').replace(/[^\p{L}\p{N} ._:()-]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, max) || null : null

module.exports = function criarCentral({ config, banco, core, mundo, registro, sockets, contas, donosVaga, banidos, papeis, contaDe, VERSAO, agora = Date.now, opcoes = {} }) {
  const { RELATO, AVISO_TIPOS, AJUSTES, FALHA_TIPOS, governors } = core, { q } = banco, R = config.reino
  const CATEGORIAS = RELATO.categorias.map((c) => c.id), ESTADOS = Object.keys(RELATO.estados), ABERTOS = ['novo', 'analise', 'confirmado']
  let disponivel = false, conferidoEm = -Infinity, chaveAvisos = ''
  // Ligados no reino de teste; num reino oficial começam desligados até a administração escolher.
  const ajustes = Object.fromEntries(AJUSTES.map((a) => [a.id, config.ambiente !== 'oficial']))
  let avisos = []
  const codigo = (vaga) => core.codigoGovernador(mundo.mundo().start, vaga)
  const cidade = (vaga) => governors(mundo.mundo())[vaga]
  const nome = (vaga) => cidade(vaga)?.perfil?.nome || 'Governante ' + (vaga + 1)

  // ---------- partida ----------
  async function conferir(forcar) {
    if (disponivel || !forcar && agora() - conferidoEm < 60000) return disponivel
    conferidoEm = agora()
    try {
      const [x] = await q("select coalesce(has_table_privilege(to_regclass('jogo.ajustes'),'insert'),false) and to_regprocedure('jogo.podar_central(text)') is not null ok")
      if (!x.ok) return false
      const [a, b] = await Promise.all([q('select chave,ligado from jogo.ajustes where reino=$1', [R]), lerAvisos()])
      for (const l of a) if (l.chave in ajustes) ajustes[l.chave] = l.ligado
      avisos = b; disponivel = true
      registro('info', 'central_disponivel', {})
      anunciar()
    } catch (e) { registro('erro', 'central', { motivo: String(e.message).slice(0, 200) }) }
    return disponivel
  }
  const exige = async () => { if (!await conferir()) throw negar(503, 'INDISPONIVEL') }
  const lerAvisos = async () => (await q('select id,tipo,titulo,texto,inicio,fim,versao from jogo.avisos where reino=$1 and cancelado_em is null and fim>now() order by id desc limit 40', [R])).map(avisoDe)
  const avisoDe = (a) => ({ id: a.id, tipo: a.tipo, titulo: a.titulo, texto: a.texto, em: ms(a.inicio), ate: ms(a.fim), versao: a.versao })
  const avisosAtivos = () => ajustes.avisos ? avisos.filter((a) => a.em <= agora() && a.ate > agora()).slice(0, 10) : []
  // Um bit por recurso, na ordem de AJUSTES. Só a presença não depende das tabelas.
  const bits = () => AJUSTES.reduce((n, a, i) => n | (ajustes[a.id] && (disponivel || a.id === 'presenca') ? 1 << i : 0), 0)
  const geral = () => ({ ajustes: bits(), avisos: disponivel ? avisosAtivos() : [] })

  // ---------- presença ----------
  // Contas distintas com aviso em tempo real autenticado: dois aparelhos da mesma pessoa contam uma vez, e bot nenhum tem conexão.
  const conectadas = () => { const s = new Set(); for (const ws of sockets.clients) if (ws.authenticated && ws.readyState === 1) s.add(ws.conta); return s }
  const online = () => ajustes.presenca ? conectadas().size : null
  const enviar = (ws, d) => { if (ws.authenticated && ws.readyState === 1) ws.send(JSON.stringify(d)) }
  let ultimoOnline = 0, esperaOnline = null
  function presencaMudou() {
    esperaOnline ??= setTimeout(() => {
      esperaOnline = null
      const n = online()
      if (n === ultimoOnline) return
      ultimoOnline = n
      for (const ws of sockets.clients) enviar(ws, { online: n })
    }, opcoes.presencaMs ?? 1500)
    esperaOnline.unref?.()
  }
  function anunciar() { const d = { central: geral(), online: ultimoOnline = online() }; chaveAvisos = d.central.avisos.map((a) => a.id).join(); for (const ws of sockets.clients) enviar(ws, d) }
  const avisarConta = (conta) => { for (const ws of sockets.clients) if (ws.conta === conta) enviar(ws, { meu: 1 }) }
  const horas = { inicio: agora(), quedas: 0, reconexoes: 0, conexoes: 0 }, caidas = new Map()
  function entrou(ws, nova) {
    if (nova) {
      horas.conexoes++
      const t = caidas.get(ws.conta); caidas.delete(ws.conta)
      if (agora() - t < 600000) horas.reconexoes++
      ws.on('close', (cod) => {
        if (cod === 1006 && !ws.expirou) { horas.quedas++; caidas.set(ws.conta, agora()); if (caidas.size > 500) caidas.delete(caidas.keys().next().value) }
        presencaMudou()
      })
    }
    presencaMudou()
    return { central: geral(), online: online() }
  }

  // ---------- atividade ----------
  // Guardada em memória e gravada em lote, uma vez por minuto: nenhuma consulta de jogador escreve no banco.
  const vivas = new Map(), sujas = new Set()
  function atividade(conta, versao, sistema) {
    const v = vivas.get(conta) || {}
    v.ultima = agora(); if (versao < 1e6) v.versao = versao; if (sistema) v.sistema = sistema
    vivas.set(conta, v); sujas.add(conta)
  }
  // ---------- falhas ----------
  const pendentes = new Map(), PENDENTES = 200
  function falha(tipo, bruto, { versao = 0, sistema = null, tela = null, vezes = 1 } = {}) {
    const resumo = core.falhaLimpar(bruto)
    if (!FALHA_TIPOS[tipo] || !resumo) return
    const assinatura = core.falhaMarca(tipo, resumo), k = assinatura + ' ' + versao, v = pendentes.get(k)
    if (v) { v.vezes += vezes; v.relatos++; v.ultima = agora(); v.sistema = sistema || v.sistema; v.tela = tela || v.tela }
    else if (pendentes.size < PENDENTES) pendentes.set(k, { assinatura, versao, tipo, resumo, sistema, tela, vezes, relatos: 1, ultima: agora() })
  }
  // Erro do próprio servidor: os últimos ficam em memória, sem conta nem conteúdo, e o total por tipo vai para o banco.
  const erros = []
  function erroServidor(evento, d = {}) {
    erros.unshift({ t: agora(), evento, motivo: core.falhaLimpar(d.motivo || d.codigo || '', 160), rota: d.rota || null }); erros.length = Math.min(erros.length, 30)
    falha('servidor', evento + (d.rota ? ' ' + d.rota : '') + ': ' + (d.motivo || d.codigo || ''))
  }
  let gravando = null
  const descarregar = () => gravando ??= (async () => {
    if (!disponivel) return
    const c = [...sujas], f = [...pendentes.values()]; sujas.clear(); pendentes.clear()
    try {
      if (c.length) await q(`insert into jogo.atividade(reino,conta,ultima,versao,sistema) select $1,x.conta,to_timestamp(x.ultima/1000.0),x.versao,x.sistema
        from json_to_recordset($2) x(conta uuid,ultima bigint,versao integer,sistema text) join jogo.contas c on c.id=x.conta
        on conflict(reino,conta) do update set ultima=excluded.ultima,versao=coalesce(excluded.versao,jogo.atividade.versao),sistema=coalesce(excluded.sistema,jogo.atividade.sistema)`, [R, JSON.stringify(c.map((k) => ({ conta: k, ...vivas.get(k) })))])
    } catch (e) { for (const k of c) sujas.add(k); throw e }
    finally { if (vivas.size > 2000) for (const k of vivas.keys()) if (!sujas.has(k)) vivas.delete(k) }
    if (f.length) await q(`insert into jogo.falhas(reino,assinatura,versao,tipo,resumo,sistema,tela,vezes,relatos,ultima) select $1,assinatura,versao,tipo,resumo,sistema,tela,vezes,relatos,to_timestamp(ultima/1000.0)
      from json_to_recordset($2) x(assinatura text,versao integer,tipo text,resumo text,sistema text,tela text,vezes bigint,relatos bigint,ultima bigint)
      on conflict(reino,assinatura,versao) do update set vezes=jogo.falhas.vezes+excluded.vezes,relatos=jogo.falhas.relatos+excluded.relatos,ultima=excluded.ultima,sistema=coalesce(excluded.sistema,jogo.falhas.sistema),tela=coalesce(excluded.tela,jogo.falhas.tela)`, [R, JSON.stringify(f)])
      .catch((e) => { for (const x of f) if (pendentes.size < PENDENTES && !pendentes.has(x.assinatura + ' ' + x.versao)) pendentes.set(x.assinatura + ' ' + x.versao, x); throw e })
  })().catch((e) => registro('info', 'central_adiada', { codigo: e.code || 'rede' })).finally(() => (gravando = null))

  // ---------- medidas ----------
  const anel = () => ({ v: new Float64Array(256), n: 0 })
  const tempos = { consulta: anel(), ordem: anel(), outra: anel() }, pedidos = { total: 0, falhas: 0, limitados: 0 }
  function medir(rota, dur, status) {
    pedidos.total++; if (status >= 500) pedidos.falhas++; if (status === 429) pedidos.limitados++
    const a = tempos[rota === '/command' ? 'ordem' : rota === '/state' || rota === '/regiao' ? 'consulta' : 'outra']
    a.v[a.n++ % 256] = dur
  }
  const fatia = ({ v, n }) => { const l = [...v.subarray(0, Math.min(n, 256))].sort((a, b) => a - b), p = (x) => l.length ? Math.round(l[Math.min(l.length - 1, Math.floor(l.length * x))]) : null; return { amostras: l.length, p50: p(.5), p95: p(.95) } }
  // Mede de 100 em 100 ms; o próprio intervalo é descontado na hora de mostrar.
  const laco = monitorEventLoopDelay({ resolution: 100 }); laco.enable()
  let cpu = { em: performance.now(), uso: process.cpuUsage(), parte: null }
  function medirCpu() { const em = performance.now(), d = process.cpuUsage(cpu.uso); if (em - cpu.em > 5000) cpu = { em, uso: process.cpuUsage(), parte: Math.round((d.user + d.system) / 10 / (em - cpu.em)) / 100 } }

  // ---------- jogador ----------
  const umaVez = new Map()
  // Pedidos da mesma conta em fila: dois toques ao mesmo tempo não passam juntos pelo limite.
  const emFila = (conta, fazer) => { const p = (umaVez.get(conta) || Promise.resolve()).catch(() => {}).then(fazer); umaVez.set(conta, p); return p.finally(() => { if (umaVez.get(conta) === p) umaVez.delete(conta) }) }
  const relatoDoJogador = (f) => ({ id: f.id, protocolo: f.protocolo, categoria: f.categoria, texto: f.texto, estrelas: f.estrelas, em: ms(f.em), estado: f.estado, resposta: f.resposta, respondidoEm: ms(f.respondido_em), nova: !!f.resposta && !f.resposta_lida, imagem: f.imagem, versao: f.versao })
  const temImagem = 'exists(select 1 from jogo.feedback_imagens i where i.feedback=f.id) imagem'
  async function enviarRelato(conta, vaga, versao, d) {
    if (!ajustes.feedback) throw negar(403, 'DESLIGADO')
    if (typeof d.cid !== 'string' || !/^[\w-]{8,60}$/.test(d.cid) || !CATEGORIAS.includes(d.categoria) || !(d.estrelas == null || inteiro(d.estrelas, 1, 5))) throw negar(400, 'INVALID')
    const t = texto(d.texto, RELATO.texto.min, RELATO.texto.max)
    return emFila(conta, async () => {
      const [ja] = await q('select id,protocolo,em from jogo.feedbacks where reino=$1 and conta=$2 and (cid=$3 or categoria=$4 and texto=$5 and em>now()-interval \'1 day\') limit 1', [R, conta, d.cid, d.categoria, t])
      if (ja) return { ok: true, protocolo: ja.protocolo, em: ms(ja.em), repetido: true }
      const [n] = await q("select count(*) filter(where em>now()-interval '1 hour') hora,count(*) dia,max(em) ultimo from jogo.feedbacks where conta=$1 and em>now()-interval '1 day'", [conta])
      if (n.hora >= RELATO.porHora || n.dia >= RELATO.porDia || Date.now() - ms(n.ultimo) < (opcoes.esperaMs ?? RELATO.esperaMs)) throw negar(429, n.dia >= RELATO.porDia ? 'LIMITE_DIA' : n.hora >= RELATO.porHora ? 'LIMITE_HORA' : 'AGUARDE')
      const [f] = await q(`insert into jogo.feedbacks(reino,conta,vaga,cid,protocolo,categoria,texto,estrelas,versao,castelo,tela,sistema,conexao) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) returning protocolo,em`,
        [R, conta, vaga, d.cid, 'CF-' + Array.from(crypto.randomBytes(8), (b) => LETRAS[b % 32]).join(''), d.categoria, t, d.estrelas ?? null, versao, cidade(vaga)?.levels[0] ?? null, curto(d.tela, 40), core.RELATO_SISTEMA.test(d.sistema) ? d.sistema : null, curto(d.conexao, 20)])
      return { ok: true, protocolo: f.protocolo, em: ms(f.em) }
    })
  }
  async function bytesDe(req, max) { const l = []; let n = 0; for await (const p of req) { n += p.length; if (n > max) throw negar(413, 'IMAGEM'); l.push(p) } return new Uint8Array(Buffer.concat(l)) }
  async function anexar(conta, protocolo, req) {
    if (!ajustes.feedback) throw negar(403, 'DESLIGADO')
    if (!/^CF-[0-9A-Z]{8}$/.test(protocolo || '')) throw negar(400, 'INVALID')
    const bruto = await bytesDe(req, RELATO.imagem.bytes)
    let limpa; try { limpa = core.fotoLimpar(bruto, RELATO.imagem) } catch { throw negar(400, 'IMAGEM') }
    // Só no próprio relato, uma vez, e pouco depois de enviado.
    const [f] = await q("select id from jogo.feedbacks where reino=$1 and conta=$2 and protocolo=$3 and em>now()-interval '1 day'", [R, conta, protocolo])
    if (!f) throw negar(404, 'DESCONHECIDO')
    await q('insert into jogo.feedback_imagens(feedback,tipo,bytes) values($1,$2,$3) on conflict do nothing', [f.id, limpa.tipo, Buffer.from(limpa.bytes)])
    return { ok: true }
  }
  // Diagnóstico: itens já agrupados pelo aparelho. O servidor limpa de novo, soma e não guarda de quem veio.
  const lotes = new Map()
  function diagnostico(conta, versao, d) {
    const dia = Math.floor(agora() / DIA), c = lotes.get(conta)
    const uso = c?.dia === dia ? c : { dia, n: 0, em: -Infinity }
    if (uso.n >= 60 || agora() - uso.em < (opcoes.diagnosticoMs ?? 20000)) throw negar(429, 'AGUARDE')
    if (!Array.isArray(d.itens) || d.itens.length > 12) throw negar(400, 'INVALID')
    uso.n++; uso.em = agora(); lotes.delete(conta); lotes.set(conta, uso); if (lotes.size > 1000) lotes.delete(lotes.keys().next().value)
    const sistema = core.RELATO_SISTEMA.test(d.sistema) ? d.sistema : null
    for (const i of d.itens) if (i && i.tipo !== 'servidor' && typeof i.resumo === 'string') falha(i.tipo, i.resumo.slice(0, 1000), { versao, sistema, tela: curto(i.tela, 40), vezes: inteiro(i.vezes, 1, 100) ? i.vezes : 1 })
    return { ok: true }
  }
  async function painelDoJogador(conta, versao) {
    const base = { disponivel, online: online(), ...geral() }
    if (!disponivel) return { ...base, meu: null }
    const [[m], advertencias] = await Promise.all([
      q('select (select count(*) from jogo.feedbacks where conta=$2 and reino=$1 and resposta is not null and not resposta_lida) respostas,(select convite_em from jogo.atividade where reino=$1 and conta=$2) convite,exists(select 1 from jogo.pesquisas where reino=$1 and conta=$2 and versao=$3) pesquisa', [R, conta, versao]),
      q('select id,motivo,em from jogo.advertencias where reino=$1 and conta=$2 and lida_em is null and revogada_em is null order by id limit 5', [R, conta]),
    ])
    return { ...base, meu: { respostas: m.respostas, convidado: !!m.convite, avaliou: m.pesquisa, advertencias: advertencias.map((a) => ({ id: a.id, motivo: a.motivo, em: ms(a.em) })) } }
  }
  // Rotas de qualquer conta com cidade. Cada uma só alcança o que é da própria conta.
  async function rota(caminho, { conta, vaga, versao, req, url, m, lerJson }) {
    versao = versao < 1e6 ? versao : 0
    if (caminho === '/central' && m === 'GET') { const so = url.searchParams.get('so'); atividade(conta, versao || undefined, core.RELATO_SISTEMA.test(so || '') ? so : null); await conferir(); return painelDoJogador(conta, versao) }
    if (caminho === '/diagnostico' && m === 'POST') return diagnostico(conta, versao, await lerJson(req, 8192))
    await exige()
    if (caminho === '/relatos' && m === 'POST') return enviarRelato(conta, vaga, versao, await lerJson(req, 12288))
    if (caminho === '/relatos' && m === 'GET') {
      const antes = Number(url.searchParams.get('antes')) || null
      const l = (await q(`select f.*,${temImagem} from jogo.feedbacks f where reino=$1 and conta=$2 and ($3::bigint is null or id<$3) order by id desc limit ${PAGINA + 1}`, [R, conta, antes])).map(relatoDoJogador)
      return { relatos: l.slice(0, PAGINA), mais: l.length > PAGINA }
    }
    if (caminho === '/relatos/imagem' && m === 'POST') return anexar(conta, url.searchParams.get('protocolo'), req)
    if (caminho === '/relatos/lidas' && m === 'POST') { await q('update jogo.feedbacks set resposta_lida=true where reino=$1 and conta=$2 and not resposta_lida and resposta is not null', [R, conta]); return { ok: true } }
    if (caminho === '/convite' && m === 'POST') {
      // Uma vez por conta, em qualquer aparelho: quem grava primeiro é quem mostra.
      const r = await q('insert into jogo.atividade(reino,conta,convite_em) values($1,$2,now()) on conflict(reino,conta) do update set convite_em=now() where jogo.atividade.convite_em is null returning 1 ok', [R, conta])
      return { ok: true, primeira: r.length > 0 }
    }
    if (caminho === '/pesquisa' && m === 'POST') {
      const d = await lerJson(req)
      if (!ajustes.pesquisa) throw negar(403, 'DESLIGADO')
      if (!inteiro(d.nota, 1, 5)) throw negar(400, 'INVALID')
      await q('insert into jogo.pesquisas(reino,conta,versao,nota) values($1,$2,$3,$4) on conflict(reino,conta,versao) do update set nota=excluded.nota,em=now()', [R, conta, versao, d.nota])
      return { ok: true }
    }
    if (caminho === '/advertencia' && m === 'POST') { const d = await lerJson(req); if (!inteiro(d.id, 1, 2 ** 40)) throw negar(400, 'INVALID'); await q('update jogo.advertencias set lida_em=now() where id=$1 and conta=$2 and lida_em is null', [d.id, conta]); return { ok: true } }
    throw negar(404, 'ROTA')
  }

  // ---------- administração ----------
  let resumoEm = -Infinity, resumoPronto = null
  async function resumo() {
    const pessoas = [...donosVaga.keys()].map((v) => [donosVaga.get(v), cidade(v)]).filter(([, b]) => b), castelos = {}, tutorial = { andamento: 0, concluido: 0, pulado: 0, parado: 0 }
    if (agora() - resumoEm > (opcoes.resumoMs ?? 20000)) {
      const [c] = await q("select count(*) total,count(*) filter(where criada_em>now()-interval '1 day') novas1,count(*) filter(where criada_em>now()-interval '7 days') novas7,count(*) filter(where ultimo_acesso>now()-interval '1 day') ativas1,count(*) filter(where ultimo_acesso>now()-interval '7 days') ativas7 from jogo.contas")
      let a = null, f = null, p = null, x = []
      if (disponivel) {
        await descarregar()
        ;[[a], f, p, x] = await Promise.all([
          // Quem entrou antes da migração só tem a data da última entrada.
          q("select count(*) filter(where greatest(a.ultima,c.ultimo_acesso)>now()-interval '1 day') ativas1,count(*) filter(where greatest(a.ultima,c.ultimo_acesso)>now()-interval '7 days') ativas7 from jogo.contas c left join jogo.atividade a on a.conta=c.id and a.reino=$1", [R]),
          q('select estado,count(*) n,count(*) filter(where prioridade=3) altas from jogo.feedbacks where reino=$1 group by 1', [R]),
          q('select versao,count(*) n,avg(nota)::float media from jogo.pesquisas where reino=$1 group by 1 order by 1 desc limit 5', [R]),
          q('select conta,ultima from jogo.atividade where reino=$1', [R]),
        ])
      }
      resumoPronto = { contas: c.total, novas: { dia: c.novas1, semana: c.novas7 }, ativas: a ? { dia: a.ativas1, semana: a.ativas7 } : { dia: c.ativas1, semana: c.ativas7, porEntrada: true }, relatos: f && Object.fromEntries(f.map((l) => [l.estado, l.n])), urgentes: f && f.filter((l) => ABERTOS.includes(l.estado)).reduce((n, l) => n + l.altas, 0), pesquisa: p, ultimas: new Map(x.map((l) => [l.conta, ms(l.ultima)])) }
      resumoEm = agora()
    }
    for (const [conta, b] of pessoas) {
      castelos[b.levels[0]] = (castelos[b.levels[0]] || 0) + 1
      const e = b.story?.tutorial, ultima = vivas.get(conta)?.ultima || resumoPronto.ultimas.get(conta)
      if (e === 'concluido') tutorial.concluido++; else if (e === 'pulado') tutorial.pulado++
      else if (ultima && agora() - ultima > 3 * DIA) tutorial.parado++; else tutorial.andamento++
    }
    const { ultimas, ...r } = resumoPronto
    return { ...r, disponivel, versao: VERSAO, online: conectadas().size, vagas: config.vagas, ocupadas: donosVaga.size, castelosIa: core.iaTodos(mundo.mundo()).filter(({ b }) => !b.fora).length, castelos, tutorial, reino: config.reino, nome: config.nome, ambiente: config.ambiente }
  }
  let tamanho = null, tamanhoEm = -Infinity
  async function saude() {
    const s = mundo.situacao(), n = mundo.medidas, t0 = performance.now()
    let ligado = true, resposta = null
    try { await q('select 1'); resposta = Math.round(performance.now() - t0) } catch { ligado = false }
    if (ligado && agora() - tamanhoEm > 600000) { tamanhoEm = agora(); tamanho = await q('select pg_database_size(current_database()) b').then((r) => r[0].b, () => null) }
    medirCpu()
    const m = process.memoryUsage()
    return { versao: VERSAO, reino: { estado: s.parado ? 'parado' : 'atendendo', rev: s.rev, relogio: s.t, atrasoRelogio: Math.max(0, agora() - s.t) }, ligadoHa: Math.round(process.uptime()), memoria: { usada: m.rss, motor: m.heapUsed, limite: config.gerenciado ? 536870912 : null },
      cpu: cpu.parte, travaMs: laco.count ? Math.max(0, Math.round(laco.percentile(99) / 1e6) - 100) : null, fila: s.fila, tempos: { consulta: fatia(tempos.consulta), ordem: fatia(tempos.ordem), outra: fatia(tempos.outra) }, pedidos: { ...pedidos },
      ordens: { total: n.comandos, recusas: n.recusas, defeitos: n.defeitos, repetidas: n.repeticoes }, conexoes: { abertas: [...sockets.clients].filter((w) => w.authenticated).length, contas: conectadas().size, desde: horas.inicio, iniciadas: horas.conexoes, quedas: horas.quedas, reconexoes: horas.reconexoes },
      banco: { ligado, respostaMs: resposta, ultimaGravacao: s.ultimaGravacao || null, atrasoMs: s.atrasoMs, reenvios: n.reenvios, tamanho, limite: config.gerenciado ? 524288000 : null }, erros, tabelas: disponivel,
      falta: ['Erros e desligamentos anteriores a esta partida do servidor (só no registro da hospedagem)', 'Uso mensal de horas e de rede da hospedagem gratuita (só no painel da hospedagem)'] }
  }
  const relatoDaCentral = (f) => ({ ...relatoDoJogador(f), nova: undefined, prioridade: f.prioridade, nota: f.nota, tela: f.tela, sistema: f.sistema, conexao: f.conexao, castelo: f.castelo, principal: f.principal_protocolo || null, principalId: f.principal, repetidos: f.repetidos, jogador: donosVaga.get(f.vaga) === f.conta ? { c: codigo(f.vaga), nome: nome(f.vaga) } : null, atualizadoEm: ms(f.atualizado_em) })
  async function relatos(p) {
    const w = ['f.reino=$1'], v = [R], poe = (sql, x) => { v.push(x); w.push(sql.replace('?', '$' + v.length)) }
    const e = p.get('estado')
    if (e === 'abertos') poe('f.estado=any(?)', ABERTOS); else if (e) { if (!ESTADOS.includes(e)) throw negar(400, 'INVALID'); poe('f.estado=?', e) }
    if (p.get('categoria')) { if (!CATEGORIAS.includes(p.get('categoria'))) throw negar(400, 'INVALID'); poe('f.categoria=?', p.get('categoria')) }
    for (const k of ['prioridade', 'versao', 'principal', 'antes']) if (p.get(k)) { const n = Number(p.get(k)); if (!Number.isSafeInteger(n) || n < 0) throw negar(400, 'INVALID'); poe(k === 'antes' ? 'f.id<?' : 'f.' + k + '=?', n) }
    const busca = (p.get('busca') || '').trim().slice(0, 60)
    if (busca) { if (/^CF-[0-9A-Z]{8}$/i.test(busca)) poe('f.protocolo=?', busca.toUpperCase()); else poe("f.texto ilike ?", '%' + busca.replace(/[\\%_]/g, '\\$&') + '%') }
    const n = Math.min(100, Math.max(1, Number(p.get('limite')) || PAGINA))
    const l = await q(`select f.*,p.protocolo principal_protocolo,(select count(*) from jogo.feedbacks r where r.principal=f.id) repetidos,${temImagem} from jogo.feedbacks f left join jogo.feedbacks p on p.id=f.principal where ${w.join(' and ')} order by f.id desc limit ${n + 1}`, v)
    return { relatos: l.slice(0, n).map(relatoDaCentral), mais: l.length > n }
  }
  async function mudarRelato(d) {
    if (!inteiro(d.id, 1, 2 ** 40)) throw negar(400, 'INVALID')
    const muda = [], v = [R, d.id], poe = (c, x) => { v.push(x); muda.push(c + '=$' + v.length) }
    if (d.estado !== undefined) { if (!ESTADOS.includes(d.estado)) throw negar(400, 'INVALID'); poe('estado', d.estado) }
    if (d.prioridade !== undefined) { if (!inteiro(d.prioridade, 0, 3)) throw negar(400, 'INVALID'); poe('prioridade', d.prioridade) }
    if (d.nota !== undefined) poe('nota', d.nota === '' ? null : texto(d.nota, 1, RELATO.nota))
    if (d.resposta !== undefined) { poe('resposta', texto(d.resposta, 2, RELATO.resposta)); muda.push('respondido_em=now()', 'resposta_lida=false') }
    if (d.estado) {
      let alvo = null
      if (d.estado === 'duplicado') {
        const [p] = await q('select id,principal from jogo.feedbacks where reino=$1 and protocolo=$2', [R, String(d.principal).toUpperCase()])
        alvo = p && (p.principal || p.id)
        if (!alvo || alvo === d.id) throw negar(400, 'PRINCIPAL')
      }
      poe('principal', alvo)
    }
    if (!muda.length) throw negar(400, 'INVALID')
    const [f] = await q(`update jogo.feedbacks set ${muda.join(',')},atualizado_em=now() where reino=$1 and id=$2 returning conta,protocolo,principal`, v)
    if (!f) throw negar(404, 'DESCONHECIDO')
    // Quem apontava para este passa a apontar para o novo principal: a corrente nunca tem dois elos.
    if (f.principal) await q('update jogo.feedbacks set principal=$3 where reino=$1 and principal=$2', [R, d.id, f.principal])
    if (d.resposta !== undefined) avisarConta(f.conta)
    resumoEm = -Infinity
    return { alvo: f.protocolo, detalhe: { estado: d.estado, prioridade: d.prioridade, resposta: d.resposta !== undefined || undefined, nota: d.nota !== undefined || undefined, principal: f.principal || undefined } }
  }
  const situacaoDe = (conta) => { const ate = banidos.get(conta); return ate > agora() ? { banida: true, ate: Number.isFinite(ate) ? ate : null } : { banida: false } }
  async function jogadores(p) {
    const busca = (p.get('busca') || '').trim().toLowerCase().slice(0, 60), pula = Math.max(0, Math.min(1e5, Number(p.get('pula')) || 0)), on = conectadas()
    const l = []
    for (const [vaga, conta] of donosVaga) {
      const b = cidade(vaga); if (!b) continue
      const n = nome(vaga), c = codigo(vaga)
      if (busca && !n.toLowerCase().includes(busca) && !(b.cityName || '').toLowerCase().includes(busca) && c.toLowerCase() !== busca && conta !== busca) continue
      l.push({ vaga, conta, c, nome: n, cidade: b.cityName || '', castelo: b.levels[0], online: on.has(conta) })
    }
    l.sort((a, b) => b.online - a.online || b.castelo - a.castelo || a.vaga - b.vaga)
    const pg = l.slice(pula, pula + 20), a = disponivel && pg.length ? new Map((await q('select conta,ultima,versao from jogo.atividade where reino=$1 and conta=any($2)', [R, pg.map((x) => x.conta)])).map((x) => [x.conta, x])) : new Map()
    return { total: l.length, pula, jogadores: pg.map(({ conta, vaga, ...x }) => { const g = a.get(conta), v = vivas.get(conta); return { ...x, ultima: x.online ? agora() : v?.ultima || ms(g?.ultima), versao: v?.versao || g?.versao || null, ...situacaoDe(conta), admin: !!papeis.get(conta)?.size } }) }
  }
  const alvoDe = (c) => { const vaga = typeof c === 'string' ? contaDe(c) : undefined, conta = donosVaga.get(vaga); if (!conta) throw negar(404, 'DESCONHECIDO'); return { vaga, conta } }
  async function jogador(c) {
    const { vaga, conta } = alvoDe(c), b = cidade(vaga)
    const [[k], punicoes, [a], advertencias, [f]] = await Promise.all([
      q('select criada_em,ultimo_acesso from jogo.contas where id=$1', [conta]),
      q('select id,motivo,desde,ate,revogado_em from jogo.banimentos where conta=$1 order by id desc limit 30', [conta]),
      disponivel ? q('select ultima,versao,sistema from jogo.atividade where reino=$1 and conta=$2', [R, conta]) : [null],
      disponivel ? q('select id,motivo,em,lida_em,revogada_em from jogo.advertencias where reino=$1 and conta=$2 order by id desc limit 30', [R, conta]) : null,
      disponivel ? q('select count(*) n from jogo.feedbacks where reino=$1 and conta=$2', [R, conta]) : [null],
    ])
    const v = vivas.get(conta), on = conectadas().has(conta)
    return { c, nome: nome(vaga), cidade: b.cityName || '', castelo: b.levels[0], tutorial: b.story?.tutorial || null, online: on, criada: ms(k?.criada_em), ultima: on ? agora() : v?.ultima || ms(a?.ultima) || ms(k?.ultimo_acesso), versao: v?.versao || a?.versao || null, sistema: v?.sistema || a?.sistema || null, ...situacaoDe(conta), papeis: [...(papeis.get(conta) || [])], relatos: f?.n ?? null,
      punicoes: punicoes.map((x) => ({ id: x.id, motivo: x.motivo, desde: ms(x.desde), ate: ms(x.ate), revogada: ms(x.revogado_em) })), advertencias: advertencias?.map((x) => ({ id: x.id, motivo: x.motivo, em: ms(x.em), lida: ms(x.lida_em), revogada: ms(x.revogada_em) })) || null }
  }
  // O papel é relido do banco antes de cada uso da central: tirar o papel de alguém vale em segundos, sem religar o servidor.
  let papeisEm = -Infinity, lendoPapeis = null
  const lerPapeis = (validade = 60000) => agora() - papeisEm < validade ? Promise.resolve() : lendoPapeis ??= q('select conta,papel from jogo.papeis').then((l) => {
    const novos = new Map(); for (const p of l) novos.set(p.conta, new Set([...(novos.get(p.conta) || []), p.papel]))
    papeis.clear(); for (const [k, x] of novos) papeis.set(k, x)
    papeisEm = agora()
  }).finally(() => (lendoPapeis = null))
  // ---------- castelos de IA ----------
  const castelosIa = () => { const w = mundo.mundo(); return { limite: core.RULES.reino.castelosIa, castelos: core.iaTodos(w).map(({ i }) => core.iaFicha(w, i)) } }
  const ACOES_IA = ['criar', 'configurar', 'mover', 'ativar', 'desativar', 'remover']
  // Só o que está nesta lista segue para o motor, com tipo e faixa conferidos.
  function pedidoIa(d) {
    const ruim = () => { throw negar(400, 'INVALID') }, r = { acao: d.acao }
    if (!ACOES_IA.includes(d.acao)) ruim()
    const um = d.acao === 'criar' ? d.quantidade === 1 : d.alvos?.length === 1
    if (d.acao === 'criar') {
      if (!inteiro(d.quantidade, 1, 20) || !inteiro(d.nivel, 1, 30) || !(d.nivelAte === undefined || inteiro(d.nivelAte, d.nivel, 30))) ruim()
      r.quantidade = d.quantidade; r.nivel = d.nivel; r.nivelAte = d.nivelAte ?? d.nivel
    } else {
      if (!Array.isArray(d.alvos) || !inteiro(d.alvos.length, 1, 120) || !d.alvos.every((i) => inteiro(i, 1, 1e4)) || new Set(d.alvos).size !== d.alvos.length) ruim()
      r.alvos = d.alvos
      if (d.acao === 'configurar' && d.nivel !== undefined) { if (!inteiro(d.nivel, 1, 30)) ruim(); r.nivel = d.nivel }
    }
    if (d.acao === 'criar' || d.acao === 'configurar') {
      if (d.perfil !== undefined) { if (!inteiro(d.perfil, 0, 3)) ruim(); r.perfil = d.perfil }
      if (d.nome !== undefined) { const n = typeof d.nome === 'string' ? d.nome.normalize('NFC').trim() : ''; if (!um || !core.iaNomeOk(n)) throw negar(400, 'NOME_INVALIDO'); r.nome = n }
      if (d.acao === 'configurar' && r.nivel === undefined && r.perfil === undefined && r.nome === undefined) ruim()
    }
    if (d.acao === 'criar' || d.acao === 'mover') {
      if (d.provincia !== undefined) { if (!inteiro(d.provincia, -1, 9)) ruim(); r.provincia = d.provincia }
      if (d.p !== undefined) { if (!um || !Array.isArray(d.p) || d.p.length !== 2 || !d.p.every(Number.isInteger) || !core.inRealm(d.p)) ruim(); r.p = d.p }
    }
    return r
  }
  async function ordemIa(conta, d) {
    const r = pedidoIa(d)
    try {
      const feitos = await mundo.castelosIa(conta, r, (w, l) => ({ acao: 'central:ia_' + r.acao, alvo: l.length === 1 ? core.governors(w)[l[0]].ia?.nome || 'castelo ' + l[0] : l.length + ' castelos', detalhe: { ...r, alvos: undefined, lugares: l } }))
      resumoEm = -Infinity
      return { ok: true, feitos, ...castelosIa() }
    } catch (e) { if (Object.hasOwn(core.IA_ERROS, e.message)) throw negar(409, e.message); if (e.message === 'INVALID') throw negar(409, 'MUDOU'); throw e }
  }
  const auditar = (conta, acao, alvo, detalhe) => mundo.auditar({ ator: conta, acao: 'central:' + acao, alvo: String(alvo ?? '').slice(0, 60), detalhe })

  async function administrar(caminho, { conta, req, res, url, m, lerJson }) {
    const p = url.searchParams, ler = m === 'GET'
    if (caminho === '/resumo' && ler) { await conferir(); return resumo() }
    if (caminho === '/saude' && ler) { await conferir(); return saude() }
    if (caminho === '/economia' && ler) {
      await conferir()
      return require('./economia.cjs')(core, mundo.mundo(), contas, q, R, vivas, agora(), disponivel)
    }
    if (caminho === '/jogadores' && ler) return jogadores(p)
    if (caminho === '/jogador' && ler) return jogador(p.get('c'))
    if (caminho === '/ajustes' && ler) { await conferir(); return { disponivel, ajustes: { ...ajustes }, acoes: (await q("select em,acao,alvo,detalhe,ator from jogo.auditoria where reino=$1 and (acao like 'central:%' or acao like 'moderacao:%' or acao in ('banir','liberar','sistema:rivais_retirados')) order by n desc limit 30", [R])).map((a) => ({ em: ms(a.em), acao: a.acao, alvo: a.alvo, detalhe: a.detalhe, por: contas.has(a.ator) ? nome(contas.get(a.ator)) : null })) } }
    if (caminho === '/castelos' && ler) return castelosIa()
    if (caminho === '/castelos' && m === 'POST') return ordemIa(conta, await lerJson(req, 4096))
    await exige()
    if (caminho === '/relatos' && ler) return relatos(p)
    if (caminho === '/imagem' && ler) {
      const [i] = await q('select i.tipo,i.bytes from jogo.feedback_imagens i join jogo.feedbacks f on f.id=i.feedback where f.reino=$1 and f.id=$2', [R, Number(p.get('id')) || 0])
      if (!i) throw negar(404, 'DESCONHECIDO')
      res.writeHead(200, { 'Content-Type': i.tipo, 'Content-Length': i.bytes.length, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox" }); res.end(i.bytes)
      return null
    }
    if (caminho === '/exportar' && ler) {
      const x = await relatos(p)
      // Uma linha na auditoria por exportação, não por página.
      if (!p.get('antes')) await auditar(conta, 'exportar', 'relatos', Object.fromEntries([...p].filter(([k]) => ['estado', 'categoria', 'prioridade', 'versao'].includes(k)).map(([k, v]) => [k, v.slice(0, 20)])))
      return { ...x, relatos: x.relatos.map(({ jogador, principalId, ...f }) => f) }
    }
    if (caminho === '/falhas' && ler) {
      await descarregar()
      const versao = p.get('versao') ? Number(p.get('versao')) : null, tipo = p.get('tipo') || null
      if (versao !== null && !Number.isSafeInteger(versao) || tipo && !FALHA_TIPOS[tipo]) throw negar(400, 'INVALID')
      const [l, versoes] = await Promise.all([q('select assinatura,versao,tipo,resumo,sistema,tela,vezes,relatos,primeira,ultima from jogo.falhas where reino=$1 and ($2::integer is null or versao=$2) and ($3::text is null or tipo=$3) order by vezes desc,ultima desc limit 60', [R, versao, tipo]), q('select versao,sum(vezes)::bigint n from jogo.falhas where reino=$1 group by 1 order by 1 desc limit 12', [R])])
      return { falhas: l.map((f) => ({ ...f, primeira: ms(f.primeira), ultima: ms(f.ultima) })), versoes }
    }
    if (caminho === '/avisos' && ler) {
      const antes = Number(p.get('antes')) || null, l = await q(`select *from jogo.avisos where reino=$1 and ($2::bigint is null or id<$2) order by id desc limit ${PAGINA + 1}`, [R, antes])
      return { avisos: l.slice(0, PAGINA).map((a) => ({ ...avisoDe(a), criado: ms(a.em), cancelado: ms(a.cancelado_em) })), mais: l.length > PAGINA }
    }
    if (m !== 'POST') throw negar(404, 'ROTA')
    const d = await lerJson(req, 12288)
    if (caminho === '/relato') { const x = await mudarRelato(d); await auditar(conta, 'relato', x.alvo, x.detalhe); return { ok: true } }
    if (caminho === '/agrupar') {
      // Marca os demais como repetidos do principal, de uma vez.
      if (!inteiro(d.principal, 1, 2 ** 40) || !Array.isArray(d.ids) || !d.ids.length || d.ids.length > 100 || !d.ids.every((i) => inteiro(i, 1, 2 ** 40))) throw negar(400, 'INVALID')
      const [f] = await q('select id,protocolo from jogo.feedbacks where reino=$1 and id=$2 and principal is null', [R, d.principal]); if (!f) throw negar(400, 'PRINCIPAL')
      const l = await q("update jogo.feedbacks set estado='duplicado',principal=$2,atualizado_em=now() where reino=$1 and id<>$2 and (id=any($3) or principal=any($3)) returning id", [R, f.id, d.ids.filter((i) => i !== f.id)])
      resumoEm = -Infinity; await auditar(conta, 'agrupar', f.protocolo, { quantos: l.length }); return { ok: true, quantos: l.length }
    }
    if (caminho === '/advertir') {
      const { conta: outra } = alvoDe(d.c), motivo = texto(d.motivo, 3, 300)
      if (outra === conta || papeis.get(outra)?.has('administrador')) throw negar(403, 'FORBIDDEN')
      await q('insert into jogo.advertencias(reino,conta,motivo,por) values($1,$2,$3,$4)', [R, outra, motivo, conta])
      await auditar(conta, 'advertir', d.c, { motivo }); avisarConta(outra); return { ok: true }
    }
    if (caminho === '/advertencia') {
      if (!inteiro(d.id, 1, 2 ** 40)) throw negar(400, 'INVALID')
      const [a] = await q('update jogo.advertencias set revogada_em=now() where reino=$1 and id=$2 and revogada_em is null returning conta', [R, d.id]); if (!a) throw negar(404, 'DESCONHECIDO')
      await auditar(conta, 'advertencia_revogada', contas.has(a.conta) ? codigo(contas.get(a.conta)) : '', { id: d.id }); return { ok: true }
    }
    if (caminho === '/aviso') {
      const t = agora(), inicio = d.inicio ?? t
      if (!AVISO_TIPOS[d.tipo] || !inteiro(inicio, t - 60000, t + 90 * DIA) || !inteiro(d.fim, inicio + 300000, inicio + 90 * DIA) || !(d.versao == null || inteiro(d.versao, 1, 1e6)) || d.tipo === 'atualizacao' && d.versao == null) throw negar(400, 'AVISO')
      const titulo = texto(d.titulo, 3, 80), corpo = texto(d.texto, 3, 800)
      if (avisos.filter((a) => a.ate > t).length >= 20) throw negar(409, 'AVISOS_CHEIOS')
      const [a] = await q('insert into jogo.avisos(reino,tipo,titulo,texto,inicio,fim,versao,por) values($1,$2,$3,$4,$5,$6,$7,$8) returning *', [R, d.tipo, titulo, corpo, new Date(inicio), new Date(d.fim), d.versao ?? null, conta])
      avisos.unshift(avisoDe(a)); await auditar(conta, 'aviso', a.id, { tipo: d.tipo, titulo, inicio, fim: d.fim }); anunciar(); return { ok: true, id: a.id }
    }
    if (caminho === '/aviso/cancelar') {
      if (!inteiro(d.id, 1, 2 ** 40)) throw negar(400, 'INVALID')
      const l = await q('update jogo.avisos set cancelado_em=now() where reino=$1 and id=$2 and cancelado_em is null returning id', [R, d.id]); if (!l.length) throw negar(404, 'DESCONHECIDO')
      avisos = avisos.filter((a) => a.id !== d.id); await auditar(conta, 'aviso_cancelado', d.id, {}); anunciar(); return { ok: true }
    }
    if (caminho === '/ajuste') {
      if (!(d.chave in ajustes) || !Object.hasOwn(ajustes, d.chave) || typeof d.ligado !== 'boolean') throw negar(400, 'INVALID')
      await q('insert into jogo.ajustes(reino,chave,ligado,por) values($1,$2,$3,$4) on conflict(reino,chave) do update set ligado=excluded.ligado,por=excluded.por,em=now()', [R, d.chave, d.ligado, conta])
      ajustes[d.chave] = d.ligado; await auditar(conta, 'ajuste', d.chave, { ligado: d.ligado }); anunciar(); return { ok: true, ajustes: { ...ajustes } }
    }
    throw negar(404, 'ROTA')
  }

  // ---------- relógio ----------
  const relogio = setInterval(async () => {
    if (!sockets.clients.size && !sujas.size && !pendentes.size) return
    medirCpu()
    await conferir(); await descarregar()
    if (sockets.clients.size) await lerPapeis().catch(() => {})
    const v = avisos.filter((a) => a.ate > agora()); if (v.length !== avisos.length) avisos = v
    if (disponivel && avisosAtivos().map((a) => a.id).join() !== chaveAvisos) anunciar()
  }, opcoes.relogioMs ?? 30000)
  relogio.unref?.()
  return {
    conferir, rota, administrar, lerPapeis, entrou, atividade, medir, falha, erroServidor, descarregar, online,
    podar: () => disponivel ? q('select jogo.podar_central($1)', [R]) : null,
    esquecer(conta) { for (const x of [vivas, lotes, caidas]) x.delete(conta); sujas.delete(conta); resumoEm = -Infinity },
    async fechar() { clearInterval(relogio); clearTimeout(esperaOnline); laco.disable(); await descarregar() },
  }
}

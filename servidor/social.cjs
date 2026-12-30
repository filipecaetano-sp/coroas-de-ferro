'use strict'
// Perfil social e chat, usados pelo laboratório local (lab/server.cjs, arquivo SQLite) e pelo servidor online
// (convivio.cjs, espelho em memória gravado no PostgreSQL). O estado fica fora do mundo do jogo, com gravação atômica e histórico limitado por canal. As regras são as de social.ts; aqui só identidade, armazenamento e
// autorização, conferida a cada envio E a cada leitura. Nada vindo do cliente decide autor, canal, cartão ou relógio.
const { DatabaseSync } = require('node:sqlite'),
  crypto = require('node:crypto')

// `pessoas()` devolve as posições que são contas. No laboratório são as primeiras `jogadores`; online, só quem ingressou.
module.exports = function criarSocial({ core, arquivo, banco, semear, mundo, jogadores, pessoas = () => [...Array(jogadores).keys()], ehPessoa = (i) => i < jogadores, nomePadrao, posicao, naPosicao, sockets }) {
  const db = banco || new DatabaseSync(arquivo)
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL;
   CREATE TABLE IF NOT EXISTS estado(id INTEGER PRIMARY KEY, body TEXT);
   CREATE TABLE IF NOT EXISTS mensagens(canal TEXT, id INTEGER, autor INTEGER, t INTEGER, cid TEXT, pedido TEXT, texto TEXT, resposta INTEGER, cartao TEXT, apagada INTEGER DEFAULT 0, PRIMARY KEY(canal,id));
   CREATE INDEX IF NOT EXISTS mensagens_autor ON mensagens(autor,t);
   CREATE TABLE IF NOT EXISTS envios(autor INTEGER, cid TEXT, pedido TEXT, canal TEXT, id INTEGER, PRIMARY KEY(autor,cid));
   CREATE TABLE IF NOT EXISTS fotos(autor INTEGER PRIMARY KEY, v INTEGER, tipo TEXT, bytes BLOB);`)
  semear?.(db)
  const limites = core.RULES.social
  const sql = (q) => db.prepare(q)
  const linha = sql('SELECT body FROM estado WHERE id=1').get()
  let e = linha ? JSON.parse(linha.body) : core.socialNovo()
  // Estado ilegível não é apagado em silêncio: o servidor para e o arquivo fica para investigação.
  if (!core.socialValido(e)) throw Error('SOCIAL')
  function transacao(fn) {
    db.exec('BEGIN IMMEDIATE')
    try { const r = fn(); db.exec('COMMIT'); return r }
    catch (x) { db.exec('ROLLBACK'); throw x }
  }
  // Muda uma cópia e só a adota depois de gravada.
  function mudar(fn, junto) {
    const copia = structuredClone(e)
    return transacao(() => {
      const r = fn(copia)
      junto?.()
      sql('INSERT OR REPLACE INTO estado VALUES(1,?)').run(JSON.stringify(copia))
      e = copia
      return r
    })
  }
  const semData = pessoas().filter((i) => !e.ingresso[i])
  if (semData.length) mudar((x) => { for (const i of semData) x.ingresso[i] = Date.now() })

  const negar = (status, erro) => Object.assign(Error(erro), { status, erro })
  const governante = (i) => core.governors(mundo())[i]
  const codigo = (i) => core.codigoGovernador(mundo().start, i)
  // Só contas (pessoas) têm ações sociais; rivais do jogo não.
  function conta(c, eu) {
    for (const i of pessoas()) if (codigo(i) === c) { if (i === eu) throw negar(400, 'INVALID'); return i }
    throw negar(404, 'DESCONHECIDO')
  }
  const visto = new Map()
  function atividade(i) {
    const t = visto.get(i), d = t === undefined ? Infinity : Date.now() - t
    return d < limites.presencaMs.online ? 'online' : d < limites.presencaMs.hoje ? 'hoje' : 'ausente'
  }
  const fotoLinha = (i) => sql('SELECT v,tipo,bytes FROM fotos WHERE autor=?').get(i)
  // Versão da foto de cada um, para não ir ao banco a cada nome mostrado. Quem escreve em `fotos` limpa a entrada.
  const versoes = new Map()
  const fotoVersao = (i) => {
    if (!versoes.has(i)) { const f = sql('SELECT v,bytes IS NOT NULL tem FROM fotos WHERE autor=?').get(i); versoes.set(i, f?.tem ? f.v : 0) }
    return e.fotoOculta[i] ? 0 : versoes.get(i)
  }
  function perfil(eu, alvo) {
    return core.perfilPublico(mundo(), governante(alvo), {
      relacao: core.socialRelacao(e, eu, alvo), curtidas: core.socialCurtidas(e, alvo), ingresso: e.ingresso[alvo],
      atividade: ehPessoa(alvo) ? atividade(alvo) : null, fotoV: fotoVersao(alvo), codigo: codigo(alvo),
      nomeReserva: nomePadrao(alvo), reinoReserva: nomePadrao(alvo),
    })
  }
  // O que aparece ao lado de um nome: apresentação, sem estatísticas.
  function cartaoDe(eu, alvo) {
    const p = perfil(eu, alvo), barrado = eu !== alvo && core.socialBarrados(e, eu, alvo)
    return { c: codigo(alvo), nome: p.nome, tinta: !!governante(alvo).region.tinta, titulo: p.titulo, sigla: p.alianca?.sigla || '', retrato: p.retrato, moldura: p.moldura, visual: p.visual,
      brasao: p.brasao, foto: barrado ? 0 : p.foto || 0, eu: eu === alvo, pos: posicao(eu, alvo) }
  }
  // Tudo menos a foto é igual para quem olha: calculado uma vez por versão do mundo.
  let doMundo = null, prontas = new Map()
  function apresentacao(eu, alvo) {
    const w = mundo()
    if (doMundo !== w) { doMundo = w; prontas = new Map() }
    let p = prontas.get(alvo)
    if (!p) {
      const { nome, reino, retrato, moldura, titulo, visual, brasao, estilo } = core.perfilApresentacao(w, governante(alvo), { fotoV: 0, nomeReserva: nomePadrao(alvo), reinoReserva: nomePadrao(alvo) })
      prontas.set(alvo, p = { foto: 0, nome, reino, retrato, moldura, titulo, visual, brasao, estilo, codigo: codigo(alvo) })
    }
    const b=governante(alvo), rel=core.socialRelacao(e,eu,alvo)
    if(b.region.clan>=0&&governante(eu).region.clan===b.region.clan&&core.podeVer(b.perfil,'atividade',rel)&&!core.socialBarrados(e,eu,alvo))p={...p,atividade:atividade(alvo)}
    const v = fotoVersao(alvo)
    if (!v || eu !== alvo && core.socialBarrados(e, eu, alvo)) return p
    const foto = core.perfilApresentacao(w, governante(alvo), { fotoV: v, relacao: core.socialRelacao(e, eu, alvo) }).foto
    return foto ? { ...p, foto } : p
  }

  // ---------- canais ----------
  const contexto = (i) => core.chatContexto(mundo(), i)
  function canalDe(eu, nome) {
    const texto = String(nome || ''), privado = texto.startsWith('privado:')
    const par = privado ? conta(texto.slice(8), eu) : undefined
    const chave = core.chatChave(privado ? 'privado' : texto, contexto(eu), par)
    if (!chave) throw negar(403, 'CANAL')
    return { chave, par }
  }
  function avisar(chave, extra) {
    for (const socket of sockets.clients)
      if (socket.authenticated && socket.readyState === 1 && (chave ? core.chatTemAcesso(chave, contexto(socket.actor)) : extra.includes(socket.actor)))
        socket.send('{"social":1}')
  }
  // Por que esta conta não pode escrever neste canal agora (null = pode).
  function impedimento(eu, c) {
    if (!core.perfilSocial(governante(eu).perfil)) return 'IDADE'
    if ((e.silencio[eu] || 0) > Date.now()) return 'SILENCIADO'
    if (c.par === undefined) return null
    if (core.socialBarrados(e, eu, c.par)) return 'BLOQUEADO'
    const outro = governante(c.par).perfil
    if (!core.perfilSocial(outro)) return 'PRIVACIDADE'
    if (core.podeVer(outro, 'mensagens', core.socialRelacao(e, c.par, eu))) return null
    // Quem puxou a conversa aceita a resposta, salvo se fechou as mensagens para todos.
    const escreveu = sql('SELECT 1 FROM mensagens WHERE canal=? AND autor=? LIMIT 1').get(c.chave, c.par)
    return escreveu && core.privacidadeDe(outro, 'mensagens') !== 'ninguem' ? null : 'PRIVACIDADE'
  }
  const visivel = (eu, m) => !m.apagada && !core.socialBloqueou(e, eu, m.autor)
  function montar(eu, linhas, chave) {
    const autores = new Map(), autor = (i) => autores.get(i) || autores.set(i, cartaoDe(eu, i)).get(i)
    const citada = sql('SELECT autor,texto,apagada FROM mensagens WHERE canal=? AND id=?')
    return linhas.map((m) => {
      let resposta = null
      if (m.resposta) {
        const r = citada.get(chave, m.resposta)
        resposta = !r || !visivel(eu, r) ? { id: m.resposta, nome: '', texto: 'Mensagem indisponível' }
          : { id: m.resposta, nome: autor(r.autor).nome, texto: [...r.texto].slice(0, limites.chat.citacao).join('') }
      }
      return { id: m.id, t: m.t, autor: autor(m.autor), texto: m.texto, resposta, cartao: m.cartao ? JSON.parse(m.cartao) : null }
    })
  }
  const lidoDe = (eu, chave) => e.lidos[eu]?.[chave] || 0
  function ler(eu, nome, desde) {
    const c = canalDe(eu, nome), pagina = limites.chat.pagina
    // Primeira leitura: as mais novas. Retomada pelo cursor: as seguintes, em ordem, sem pular nenhuma.
    const linhas = desde > 0 ? sql('SELECT * FROM mensagens WHERE canal=? AND id>? ORDER BY id LIMIT ?').all(c.chave, desde, pagina)
      : sql('SELECT * FROM mensagens WHERE canal=? ORDER BY id DESC LIMIT ?').all(c.chave, pagina).reverse()
    const teto = sql('SELECT MIN(id) a, MAX(id) b FROM mensagens WHERE canal=?').get(c.chave)
    const cursor = linhas.length ? linhas.at(-1).id : desde
    return { canal: nome, chave: c.chave, msgs: montar(eu, linhas.filter((m) => visivel(eu, m)), c.chave),
      removidas: sql('SELECT id FROM mensagens WHERE canal=? AND apagada=1').all(c.chave).map((m) => m.id),
      // As mensagens já guardadas no aparelho precisam saber da foto, da moldura e do retrato trocados, escondidos ou restritos depois.
      autores: Object.fromEntries(sql('SELECT DISTINCT autor FROM mensagens WHERE canal=? AND apagada=0').all(c.chave)
        .map((m) => cartaoDe(eu, m.autor)).map((a) => [a.c, [a.foto, a.moldura, a.retrato]])),
      cursor, mais: desde > 0 && cursor < (teto.b || 0), min: teto.a || 0, lido: lidoDe(eu, c.chave),
      silenciado: !!e.silenciados[eu]?.[c.chave], naoPode: impedimento(eu, c) }
  }
  function resumo(eu) {
    const nomes = ['global', 'local', ...(contexto(eu).clan >= 0 ? ['alianca'] : [])]
    const chaves = sql("SELECT DISTINCT canal FROM mensagens WHERE canal LIKE 'privado:%'").all().map((m) => m.canal)
    for (const chave of chaves) {
      const [, a, b] = chave.split(':').map(Number)
      if ((a === eu || b === eu) && ehPessoa(a === eu ? b : a)) nomes.push('privado:' + codigo(a === eu ? b : a))
    }
    const canais = nomes.map((nome) => {
      const c = canalDe(eu, nome)
      const linhas = sql('SELECT * FROM mensagens WHERE canal=? ORDER BY id DESC LIMIT ?').all(c.chave, limites.chat.historico).filter((m) => visivel(eu, m))
      const ultima = linhas[0] ? montar(eu, [linhas[0]], c.chave)[0] : null
      return { canal: nome, chave: c.chave, com: c.par === undefined ? null : cartaoDe(eu, c.par),
        naoLidas: linhas.filter((m) => m.autor !== eu && m.id > lidoDe(eu, c.chave)).length,
        ultima, silenciado: !!e.silenciados[eu]?.[c.chave] }
    })
    return { canais, codigo: codigo(eu), silenciadoAte: (e.silencio[eu] || 0) > Date.now() ? e.silencio[eu] : 0,
      naoPode: impedimento(eu, { chave: 'global' }), pedidos: core.socialPedidos(e, eu, true).length }
  }
  function enviar(eu, d) {
    if (typeof d.cid !== 'string' || !/^[-a-zA-Z0-9_]{1,60}$/.test(d.cid) || typeof d.canal !== 'string' || (d.texto !== undefined && typeof d.texto !== 'string') || (d.resposta !== undefined && d.resposta !== null && !Number.isSafeInteger(d.resposta)))
      throw negar(400, 'INVALID')
    const pedido = crypto.createHash('sha256').update(JSON.stringify([d.canal, d.texto ?? '', d.resposta ?? null, d.cartao ?? null])).digest('base64url')
    // Reenvio do mesmo identificador (reconexão) não duplica.
    const velho = sql('SELECT * FROM envios WHERE autor=? AND cid=?').get(eu, d.cid)
    if (velho) return velho.pedido === pedido ? { id: velho.id, repetida: true } : { error: 'REUSED_ID' }
    const c = canalDe(eu, d.canal), motivo = impedimento(eu, c)
    if (motivo) return { error: motivo }
    let cartao = null
    if (d.cartao) {
      if (d.cartao.tipo === 'relatorio') cartao = core.cartaoRelatorio(governante(eu), d.cartao)
      else if (d.cartao.tipo === 'reuniao' && d.canal === 'alianca') cartao = core.cartaoReuniao(governante(eu))
      else if (d.cartao.tipo === 'perfil') cartao = core.cartaoPerfil(mundo(), governante(eu), codigo(eu))
      if (!cartao) return { error: 'CARTAO' }
    }
    const texto = core.textoSocial((d.texto || '').slice(0, 2000)), agora = Date.now()
    const recentes = sql('SELECT t,texto FROM mensagens WHERE autor=? AND t>?').all(eu, agora - 70000)
    const recusa = core.chatRecusa(texto, recentes, agora, !!cartao)
    if (recusa) return { error: recusa }
    if (d.resposta) {
      const r = sql('SELECT autor,apagada FROM mensagens WHERE canal=? AND id=?').get(c.chave, d.resposta)
      if (!r || !visivel(eu, r)) return { error: 'INVALID' }
    }
    const id = transacao(() => {
      const id = (sql('SELECT MAX(id) n FROM mensagens WHERE canal=?').get(c.chave).n || 0) + 1
      sql('INSERT INTO mensagens(canal,id,autor,t,cid,pedido,texto,resposta,cartao) VALUES(?,?,?,?,?,?,?,?,?)').run(c.chave, id, eu, agora, d.cid, pedido, texto, d.resposta || null, cartao && JSON.stringify(cartao))
      sql('INSERT INTO envios VALUES(?,?,?,?,?)').run(eu, d.cid, pedido, c.chave, id)
      sql('DELETE FROM mensagens WHERE canal=? AND id<=?').run(c.chave, id - limites.chat.historico)
      sql('DELETE FROM envios WHERE autor=? AND rowid NOT IN (SELECT rowid FROM envios WHERE autor=? ORDER BY rowid DESC LIMIT 200)').run(eu, eu)
      return id
    })
    avisar(c.chave)
    return { id }
  }

  // ---------- ações sociais ----------
  const ACOES = ['curtir', 'descurtir', 'pedir', 'aceitar', 'recusar', 'desfazer', 'bloquear', 'desbloquear', 'denunciar']
  const ficha = (eu, alvo) => ({ perfil: perfil(eu, alvo), pos: posicao(eu, alvo), conta: ehPessoa(alvo),
    relacao: core.socialRelacao(e, eu, alvo), curtiu: core.socialCurtiu(e, eu, alvo), bloqueado: core.socialBloqueou(e, eu, alvo),
    podeMensagem: ehPessoa(alvo) && alvo !== eu && !impedimento(eu, { chave: core.chatChave('privado', contexto(eu), alvo), par: alvo }) })
  function acao(eu, d) {
    if (!ACOES.includes(d.op) || typeof d.c !== 'string') throw negar(400, 'INVALID')
    const alvo = conta(d.c, eu), dados = { aceitaPedidos: core.privacidadeDe(governante(alvo).perfil, 'pedidos') !== 'ninguem' }
    if (d.op === 'denunciar') {
      dados.motivo = d.motivo
      dados.texto = typeof d.texto === 'string' ? d.texto.slice(0, 1000) : ''
      if (d.msg) {
        // A prova é copiada pelo servidor, e só de um canal que o denunciante realmente lê.
        const c = canalDe(eu, d.msg.canal), m = Number.isSafeInteger(d.msg.id) && sql('SELECT * FROM mensagens WHERE canal=? AND id=?').get(c.chave, d.msg.id)
        if (!m || m.autor !== alvo) throw negar(400, 'INVALID')
        dados.msg = { chave: c.chave, id: m.id, texto: m.texto }
      }
    }
    try { mudar((x) => core.socialAplicar(x, eu, d.op, alvo, dados, Date.now())) }
    catch (x) { if (/^[A-Z_]+$/.test(x.message)) return { error: x.message }; throw x }
    avisar(null, [eu, alvo])
    return ficha(eu, alvo)
  }
  function contatos(eu) {
    const cartoes = (l) => l.filter(ehPessoa).map((i) => cartaoDe(eu, i))
    return { codigo: codigo(eu), amigos: cartoes(core.socialAmigos(e, eu)), recebidos: cartoes(core.socialPedidos(e, eu, true)),
      enviados: cartoes(core.socialPedidos(e, eu, false)), bloqueados: cartoes(e.bloqueios[eu] || []),
      pessoas: cartoes(pessoas().filter((i) => i !== eu).slice(0, 200)) }
  }

  // ---------- moderação (somente administração local) ----------
  function fila() {
    const nome = (i) => ({ c: codigo(i), nome: perfil(i, i).nome })
    return {
      denuncias: e.denuncias.slice().reverse().map((d) => ({ id: d.id, de: nome(d.de), alvo: nome(d.alvo), motivo: core.DENUNCIA_MOTIVOS[d.motivo], texto: d.texto, msg: d.msg, t: d.t, resolvida: d.resolvida })),
      silenciados: Object.entries(e.silencio).filter(([, t]) => t > Date.now()).map(([i, ate]) => ({ ...nome(+i), ate })),
      fotosOcultas: Object.keys(e.fotoOculta).map((i) => nome(+i)),
    }
  }
  function moderar(d) {
    if (d.op === 'apagar') {
      if (typeof d.chave !== 'string' || !Number.isSafeInteger(d.id)) throw negar(400, 'INVALID')
      const r = sql("UPDATE mensagens SET apagada=1, texto='', cartao=NULL WHERE canal=? AND id=?").run(d.chave, d.id)
      if (!r.changes) return { error: 'DESCONHECIDO' }
      // A cópia guardada como prova numa denúncia continua na fila da administração.
      avisar(d.chave)
      return { ok: true }
    }
    const dados = { horas: d.horas, id: d.id }
    if (d.c !== undefined) { for (const i of pessoas()) if (codigo(i) === d.c) dados.i = i; if (dados.i === undefined) return { error: 'DESCONHECIDO' } }
    try { mudar((x) => core.socialModerar(x, d.op, dados, Date.now())) }
    catch (x) { if (/^[A-Z_]+$/.test(x.message)) return { error: x.message }; throw x }
    avisar(null, pessoas())
    return { ok: true }
  }

  // ---------- rotas ----------
  async function corpo(req, max) {
    const partes = []
    let n = 0
    for await (const p of req) {
      n += p.length
      // Continua lendo para poder responder, mas não guarda o excesso.
      if (n <= max) partes.push(p)
    }
    if (n > max) throw negar(413, 'GRANDE')
    return Buffer.concat(partes)
  }
  const json = async (req) => {
    const d = JSON.parse((await corpo(req, 4096)).toString('utf8'))
    if (!d || typeof d !== 'object' || Array.isArray(d)) throw negar(400, 'INVALID')
    return d
  }
  async function rota(req, res, { id: eu, privileged, send }) {
    const url = new URL(req.url, 'http://local'), caminho = url.pathname, m = req.method
    try {
      if (caminho === '/admin/social') {
        if (!privileged) return send(403, { error: 'FORBIDDEN' })
        return send(200, m === 'POST' ? moderar(await json(req)) : fila())
      }
      if (m === 'GET' && caminho === '/social/eu') return send(200, contatos(eu))
      if (m === 'GET' && caminho === '/social/perfil') {
        const c = url.searchParams.get('c'), i = url.searchParams.get('i')
        let alvo
        if (c === 'eu') alvo = eu
        else if (c !== null) alvo = codigo(eu) === c ? eu : conta(c, eu)
        else {
          alvo = /^\d{1,4}$/.test(i) ? naPosicao(eu, +i) : undefined
          if (alvo === undefined || !governante(alvo)) throw negar(400, 'INVALID')
        }
        return send(200, ficha(eu, alvo))
      }
      if (m === 'POST' && caminho === '/social/acao') return send(200, acao(eu, await json(req)))
      if (m === 'GET' && caminho === '/chat/resumo') return send(200, resumo(eu))
      if (m === 'GET' && caminho === '/chat/ler') {
        const desde = Number(url.searchParams.get('desde') || 0)
        if (!Number.isSafeInteger(desde) || desde < 0) throw negar(400, 'INVALID')
        return send(200, ler(eu, url.searchParams.get('canal'), desde))
      }
      if (m === 'POST' && caminho === '/chat/enviar') return send(200, enviar(eu, await json(req)))
      if (m === 'POST' && (caminho === '/chat/lido' || caminho === '/chat/silenciar')) {
        const d = await json(req), c = canalDe(eu, d.canal)
        if (caminho === '/chat/lido') {
          const teto = sql('SELECT MAX(id) n FROM mensagens WHERE canal=?').get(c.chave).n || 0
          if (!Number.isSafeInteger(d.id) || d.id < 0) throw negar(400, 'INVALID')
          const novo = Math.min(d.id, teto)
          if (novo > lidoDe(eu, c.chave)) mudar((x) => { (x.lidos[eu] ??= {})[c.chave] = novo })
        } else mudar((x) => { const s = (x.silenciados[eu] ??= {}); if (d.v === true) s[c.chave] = true; else delete s[c.chave] })
        return send(200, { ok: true })
      }
      if (caminho === '/foto' && (m === 'POST' || m === 'DELETE')) {
        let tipo = null, bytes = null
        if (m === 'POST') {
          const cru = await corpo(req, limites.foto.bytes)
          if (!core.perfilSocial(governante(eu).perfil)) return send(403, { error: 'IDADE' })
          try { ({ tipo, bytes } = core.fotoLimpar(new Uint8Array(cru))) }
          catch { return send(400, { error: 'FOTO' }) }
        }
        // A linha fica mesmo sem imagem: a versão nunca volta atrás e não reaproveita cache antigo.
        const v = (fotoLinha(eu)?.v || 0) + 1
        sql('INSERT OR REPLACE INTO fotos VALUES(?,?,?,?)').run(eu, v, tipo, bytes && Buffer.from(bytes))
        versoes.delete(eu)
        return send(200, { v, oculta: !!e.fotoOculta[eu] })
      }
      if (m === 'GET' && caminho.startsWith('/foto/')) {
        const c = caminho.slice(6), alvo = codigo(eu) === c ? eu : conta(c, eu)
        const f = fotoLinha(alvo)
        if (!f?.bytes || alvo !== eu && (core.socialBarrados(e, eu, alvo) || !perfil(eu, alvo).foto)) return send(404, {})
        res.writeHead(200, { 'Content-Type': f.tipo, 'Cache-Control': 'private, max-age=86400', Vary: 'Authorization', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'" })
        return res.end(f.bytes)
      }
      return send(404, {})
    } catch (x) {
      return send(x.status || 400, { error: x.erro || 'INVALID' })
    }
  }
  // Conta excluída: saem mensagens, foto e vínculos. Denúncias ficam para a moderação, que as vê só pelo código da cidade.
  function esquecer(i) {
    const chaves = sql('SELECT DISTINCT canal FROM mensagens WHERE autor=? OR canal LIKE ? OR canal LIKE ?').all(i, 'privado:' + i + ':%', 'privado:%:' + i).map((m) => m.canal)
    mudar((x) => {
      for (const campo of ['curtidas', 'bloqueios', 'silencio', 'silenciados', 'lidos', 'ingresso', 'fotoOculta']) delete x[campo][i]
      for (const campo of ['curtidas', 'bloqueios']) for (const k in x[campo]) x[campo][k] = x[campo][k].filter((n) => n !== i)
      for (const campo of ['amigos', 'pedidos']) for (const k in x[campo]) if (k.split(':').map(Number).includes(i)) delete x[campo][k]
    }, () => {
      sql('DELETE FROM mensagens WHERE autor=? OR canal LIKE ? OR canal LIKE ?').run(i, 'privado:' + i + ':%', 'privado:%:' + i)
      sql('DELETE FROM envios WHERE autor=?').run(i)
      sql('DELETE FROM fotos WHERE autor=?').run(i)
    })
    visto.delete(i); versoes.delete(i)
    for (const c of chaves) avisar(c)
  }
  const ingressar = (i) => mudar((x) => { x.ingresso[i] = Date.now() })
  // Só o servidor lê o canal. Nenhum identificador de mensagem vem do cliente.
  function conversa(eu,b) {
    const canal='alianca:'+b.region.clan
    const desde=Math.max(Math.floor(b.t/86400000)*86400000,b.region.joined-3600000)
    if(b.region.clan<0||b.region.diaChat===Math.floor(b.t/86400000))return false
    const linhas=sql('SELECT t,texto,resposta FROM mensagens WHERE canal=? AND autor=? AND t>=? AND apagada=0 ORDER BY id').all(canal,eu,desde-6*86400000)
    const citada=sql('SELECT autor,texto,apagada FROM mensagens WHERE canal=? AND id=? AND t>=?')
    const vistos=new Set()
    for(const m of linhas){
      const chave=m.texto.toLowerCase().replace(/[^\p{L}]/gu,'')
      if(vistos.has(chave))continue
      vistos.add(chave)
      if(m.t<desde||!m.resposta)continue
      const x=citada.get(canal,m.resposta,desde)
      if(chave.length>=16&&new Set(chave).size>=7&&x&&x.autor!==eu&&visivel(eu,x)&&x.texto.trim())return true
    }
    return false
  }
  return { conversa, rota, apresentacao, esquecer, ingressar, estado: () => e, codigo, contaDe: (c) => pessoas().find((i) => codigo(i) === c), visto: (i) => visto.set(i, Date.now()), fechar: () => db.close() }
}

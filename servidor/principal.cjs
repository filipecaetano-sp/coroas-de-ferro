'use strict'
// Servidor do reino online. Um processo, um reino. À frente dele fica quem cuida do HTTPS: o Caddy na mesma máquina (infra/Caddyfile)
// ou o roteador da hospedagem gerenciada (Render).
//   identidade.cjs  quem é a pessoa        mundo.cjs     fila, decisão e gravação
//   visao.cjs       o que ela pode saber   convivio.cjs  chat, perfil social e fotos
const http = require('node:http'), { WebSocketServer } = require('ws')
const core = require('./motor.cjs'), escrever = require('./registro.cjs'), criarLimite = require('./limites.cjs'), criarVisao = require('./visao.cjs')
const { diferenca } = criarVisao
// Dita em /saude: sem isto não dava para saber de fora se a implantação nova já respondia.
const VERSAO = require('./package.json').version

const PREVIA = { 'Access-Control-Allow-Methods': 'GET, POST, DELETE', 'Access-Control-Allow-Headers': 'authorization, content-type, x-vista, x-regiao, x-versao', 'Access-Control-Max-Age': '7200' }

module.exports = async function iniciar(config, opcoes = {}) {
  const { governors, REINO_FUNDADOR, codigoGovernador } = core
  let central = null
  // Todo erro registrado também aparece na central de administração.
  const registro = (nivel, evento, dados) => { escrever(nivel, evento, dados); if (nivel === 'erro') central?.erroServidor(evento, dados) }
  const banco = (opcoes.criarBanco || require('./banco.cjs'))(config)
  const identidade = require('./identidade.cjs')(config, opcoes)
  const contas = new Map(), donosVaga = new Map(), encerradas = new Map(), banidos = new Map(), papeis = new Map()
  const sockets = new WebSocketServer({ noServer: true, maxPayload: 8192, perMessageDeflate: false })
  let vivo = true, social = null, pronto = false, preparando = false, substituido = false
  const sair = opcoes.sair || ((codigo) => process.exit(codigo))

  // ---------- porta ----------
  // A porta abre antes de o mundo ser lido: quem acorda o serviço recebe "acordando" na hora, em vez de esperar sem resposta.
  const servidor = http.createServer({ maxHeaderSize: 16384, requestTimeout: 20000, headersTimeout: 10000, keepAliveTimeout: 65000 }, (req, res) => {
    if (!pronto) {
      if (preparando && req.url === '/saude') { res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end('{"ok":true,"acordando":true}') }
      const o = req.headers.origin
      res.writeHead(req.method === 'OPTIONS' && config.origens.has(o) ? 204 : 503, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'Retry-After': '3', Vary: 'Origin', ...(config.origens.has(o) ? { 'Access-Control-Allow-Origin': o, ...PREVIA } : {}) })
      return res.end(req.method === 'OPTIONS' ? undefined : '{"error":"ACORDANDO"}')
    }
    atender(req, res).catch((e) => falhou(req, res, e))
  })
  await new Promise((ok, no) => { servidor.once('error', no); servidor.listen(config.porta, config.escuta, () => { servidor.off('error', no); ok() }) })
  opcoes.aoAbrirPorta?.(servidor.address().port)
  registro('info', 'porta_aberta', { porta: servidor.address().port })
  // Outro processo assumiu o reino. Em máquina própria este encerra e o systemd não o religa (75). Na hospedagem gerenciada isso é
  // a troca de versão: sair faria a plataforma religar este e tomar o reino de volta. Ele fica quieto até ser desligado; se
  // ninguém o desligar, a versão nova não vingou e ele volta a assumir.
  function aoPerder(e) {
    if (opcoes.aoPerder) return opcoes.aoPerder(e)
    if (!config.gerenciado) return sair(75)
    substituido = true
    registro('info', 'substituido', {})
    for (const ws of sockets.clients) ws.close(1012)
    setTimeout(() => { if (vivo) sair(70) }, opcoes.esperaTroca ?? 180000).unref?.()
  }

  const mundo = require('./mundo.cjs')({ core, banco, config, registro, aoMudar, ...(opcoes.relogio ? { agora: opcoes.relogio } : {}), aoPerder, aoDefeito: (tipo, motivo) => central?.erroServidor('ordem_defeito', { rota: tipo, motivo }) })
  // Banco dormindo ou rede ainda subindo: insiste. Senha errada ou tabela ausente não é passageiro e encerra com o motivo.
  let dados
  for (let n = 0; !dados; n++) {
    try { dados = await mundo.abrir() } catch (e) {
      if (!banco.transitorio(e)) throw e
      if (n % 5 === 0) registro('erro', 'banco_sem_resposta', { codigo: e.code || 'rede', tentativa: n + 1 })
      await new Promise((r) => setTimeout(r, Math.min(10000, 500 * 2 ** Math.min(n, 5))))
    }
  }
  for (const v of dados.vagas) if (v.conta && !v.encerrada) { contas.set(v.conta, v.vaga); donosVaga.set(v.vaga, v.conta) }
  for (const s of dados.sessoes) encerradas.set(s.sessao, s.ate.getTime())
  for (const b of dados.banidos) banidos.set(b.conta, b.ate ? b.ate.getTime() : Infinity)
  for (const p of dados.papeis) papeis.set(p.conta, new Set([...(papeis.get(p.conta) || []), p.papel]))

  const nome = (i) => core.governors(mundo.mundo())[i]?.cityName || 'Reino ' + (i + 1)
  const visao = criarVisao({ core, mundo: mundo.mundo, social: { apresentacao: (a, b) => social.apresentacao(a, b) }, nome, alheias: marchaVista })
  social = require('./convivio.cjs')({
    core, dados, mundo: mundo.mundo, sockets, nomePadrao: (i) => core.governors(mundo.mundo())[i]?.human ? 'Governante ' + (i + 1) : nome(i),
    pessoas: () => [...donosVaga.keys()], ehPessoa: (i) => donosVaga.has(i), posicao: visao.posicao, naPosicao: visao.naPosicao,
    gravarLinhas: (l) => mundo.linhas(l),
    aoFalhar: (e) => { if (!vivo || substituido) return; registro('erro', 'convivio_perdido', { motivo: String(e.message).slice(0, 200) }); (opcoes.aoPerder || (() => sair(70)))(e) },
  })
  central = require('./central.cjs')({ config, banco, core, mundo, registro, sockets, contas, donosVaga, banidos, papeis, contaDe: social.contaDe, VERSAO, ...(opcoes.relogio ? { agora: opcoes.relogio } : {}), opcoes: opcoes.central })
  if (dados.inicial) await mundo.semear()
  // Daqui em diante banco e configuração estão certos: a plataforma pode dar o serviço por bom enquanto o tempo parado é posto em dia.
  preparando = true
  // Antes de pôr o tempo em dia: quem saiu do mapa não joga as horas em que o serviço dormiu.
  const retirados = await mundo.aposentarRivais()
  if (retirados) registro('info', 'rivais_retirados', { quantos: retirados })
  await mundo.recuperar()
  await social.descarregar()
  await central.conferir(true)

  // ---------- exclusão de conta ----------
  // Três passos que podem ser retomados: marcar no banco, desocupar a cidade, apagar a identidade. A queda no meio é resolvida na partida.
  async function excluir(conta) {
    await banco.pedirExclusao(conta)
    const vaga = contas.get(conta)
    if (vaga !== undefined) {
      desligar((ws) => ws.conta === conta)
      await mundo.desocupar(vaga, conta)
      contas.delete(conta); donosVaga.delete(vaga); vistas.delete(vaga)
      social.esquecer(vaga)
      await social.descarregar()
    }
    central.esquecer(conta)
    if (!await banco.apagarIdentidade(conta)) throw Error('IDENTIDADE')
    registro('info', 'conta_excluida', { vaga })
  }

  // ---------- região e avisos ----------
  const CELULA = 24, POR_EIXO = Math.ceil(core.size / CELULA)
  const regioes = require('./particoes.cjs').regiao(core, mundo.mundo)
  // Marcha de terceiros que cruza a parte do mapa que a pessoa está olhando: só posição e horário, sem dono da tropa nem tamanho.
  function marchaVista(j, b, regiao) {
    if (!regiao || !j.p || (j.kind !== 'out' && j.kind !== 'back')) return false
    const m = CELULA * 1.5, cx = (regiao[0] + .5) * CELULA, cy = (regiao[1] + .5) * CELULA, [ax, ay] = b.base, [bx, by] = j.p
    let lo = 0, hi = 1
    for (const [a, d, c] of [[ax, bx - ax, cx], [ay, by - ay, cy]]) {
      if (Math.abs(d) < 1e-9) { if (Math.abs(a - c) > m) return false; continue }
      const t1 = (c - m - a) / d, t2 = (c + m - a) / d
      lo = Math.max(lo, Math.min(t1, t2)); hi = Math.min(hi, Math.max(t1, t2))
      if (lo > hi) return false
    }
    return true
  }
  const pendentes = new Set()
  // Quem foi tocado sabe na hora; os demais, em lote, a cada poucos segundos.
  function aoMudar(mudadas) {
    if (!sockets.clients.size) return
    const w = mundo.mundo(), G = governors(w), alvos = new Set()
    let geral = false
    for (const e of mudadas) {
      if (e.dono >= 0) alvos.add(e.dono)
      if (e.tipo === 'march') { const p = e.corpo.job.p; const alvo = G.findIndex((g) => g.base[0] === p[0] && g.base[1] === p[1]); if (alvo >= 0) alvos.add(alvo) }
      if (e.tipo === 'alliance') G.forEach((g, i) => { if (g.region.clan === e.corpo.id) alvos.add(i) })
      if (!['queue', 'report'].includes(e.tipo)) geral = true
    }
    for (const ws of sockets.clients) if (ws.authenticated && ws.readyState === 1) { if (alvos.has(ws.actor)) ws.send(JSON.stringify({ seq: mundo.rev() })); else if (geral) pendentes.add(ws) }
  }
  const desligar = (quais, codigo = 4001) => { for (const ws of sockets.clients) if (ws.authenticated && quais(ws)) ws.close(codigo) }

  // ---------- estado ----------
  // Última vista enviada a cada conta e sessão, para mandar só a diferença. Perder isto custa apenas uma resposta inteira.
  const vistas = new Map(), VISTAS = 3
  // `relogio` vai em toda resposta: é por ele que o aparelho conta marchas e filas, nunca pela hora do próprio aparelho.
  const relogio = opcoes.relogio || Date.now
  function estado(vaga, sessao, marca, regiao, versao) {
    const porSessao = vistas.get(vaga) || vistas.set(vaga, new Map()).get(vaga), antes = porSessao.get(sessao)
    const s = visao.retrato(vaga, regiao, versao < 83)
    const d = diferenca(antes && antes.n === marca ? antes.partes : null, s), n = (antes?.n || 0) + 1 + (antes ? 0 : Math.floor(Math.random() * 1e6))
    porSessao.delete(sessao); porSessao.set(sessao, { n, partes: d.novas, em: Date.now() })
    if (porSessao.size > VISTAS) porSessao.delete(porSessao.keys().next().value)
    return { ...d.corpo, relogio: relogio(), ...(d.corpo.inteiro ? {} : { de: marca }), vista: n, seq: mundo.rev(), pagamentos: { ambiente: '', ligado: false }, papeis: [...(papeis.get(donosVaga.get(vaga)) || [])] }
  }

  // ---------- HTTP ----------
  const f = config.folga, porIp = criarLimite(20 * f, 80 * f), porConta = criarLimite(8 * f, 40 * f), porOrdem = criarLimite(4 * f, 20 * f), entradas = criarLimite(.05 * f, 6 * f), regiaoDe = (v) => {
    const m = /^(\d{1,2}),(\d{1,2})$/.exec(v || '')
    return m && +m[1] < POR_EIXO && +m[2] < POR_EIXO ? [+m[1], +m[2]] : null
  }
  const jogo = config.servirJogo ? require('./jogo.cjs')() : null
  const banido = (conta) => { const ate = banidos.get(conta); if (ate === undefined) return false; if (ate > Date.now()) return true; banidos.delete(conta); return false }
  async function quem(token) {
    const p = await identidade.conferir(token)
    return p && !encerradas.has(p.sessao) && p
  }
  async function lerJson(req, max = 4096) {
    let n = 0; const partes = []
    for await (const p of req) { n += p.length; if (n <= max) partes.push(p) }
    if (n > max) throw Object.assign(Error('GRANDE'), { status: 413 })
    const d = JSON.parse(Buffer.concat(partes).toString('utf8') || '{}')
    if (!d || typeof d !== 'object' || Array.isArray(d)) throw Error('INVALID')
    return d
  }
  const ipDe = (req) => {
    const direto = req.socket.remoteAddress || ''
    // No Render todo pedido passa pela borda da Cloudflare, que reescreve este cabeçalho. O x-forwarded-for lá aceita o que vier do cliente.
    if (config.gerenciado) return String(req.headers['cf-connecting-ip'] || direto).slice(0, 64)
    // O cabeçalho só vale quando quem fala é o proxy da própria máquina, e só o último salto, que é o que ele escreveu.
    return /^(::ffff:)?127\.|^::1$/.test(direto) ? String(req.headers['x-forwarded-for'] || direto).split(',').at(-1).trim().slice(0, 64) : direto
  }
  const resumoReino = () => ({ reino: config.reino, nome: config.nome, ambiente: config.ambiente, estado: donosVaga.size < config.vagas ? 'aberto' : 'cheio', vagas: config.vagas, ocupadas: donosVaga.size, conectados: new Set([...sockets.clients].filter((x) => x.authenticated).map((x) => x.actor)).size, versaoMinima: config.versaoMinima })

  async function atender(req, res) {
    const origem = req.headers.origin, permitida = origem !== undefined && config.origens.has(origem)
    const cors = permitida ? { 'Access-Control-Allow-Origin': origem, 'Access-Control-Expose-Headers': 'Retry-After', Vary: 'Origin' } : { Vary: 'Origin' }
    // Também vale para a foto, que é respondida fora daqui.
    for (const [k, v] of Object.entries(cors)) res.setHeader(k, v)
    const send = (status, corpo, extra = {}) => {
      if (res.headersSent) return
      const texto = JSON.stringify(corpo)
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', ...(status === 429 ? { 'Retry-After': '2' } : {}), ...extra })
      res.end(texto)
    }
    if (origem !== undefined && !permitida) return send(403, { error: 'ORIGEM' })
    if (req.method === 'OPTIONS') return res.writeHead(204, PREVIA).end()
    const url = new URL(req.url, 'http://local'), rota = url.pathname, m = req.method, chegou = performance.now()
    if (rota === '/saude') { const s = mundo.situacao(), ok = vivo && !s.parado && s.atrasoMs < 15000
      // A plataforma gerenciada religa quem responde mal, e religar não conserta banco fora do ar nem troca de versão.
      return send(ok || config.gerenciado && vivo && (substituido || !s.parado) ? 200 : 503, { ok, ...(substituido ? { substituido } : {}), versao: VERSAO, rev: s.rev, fila: s.fila, atrasoMs: s.atrasoMs }) }
    // Quem perdeu o reino não responde com memória velha.
    if (mundo.situacao().parado) return send(503, { error: 'ACORDANDO' }, { 'Retry-After': '3' })
    if (!porIp(ipDe(req))) return send(429, { error: 'AGUARDE' })
    if (rota === '/reino' && m === 'GET') return send(200, resumoReino())
    res.once('finish', () => central.medir(rota, performance.now() - chegou, res.statusCode))
    if (jogo && jogo(req, res)) return
    const versao = Number(req.headers['x-versao'] || 1e9)
    if (versao < config.versaoMinima) return send(426, { error: 'ATUALIZE' })
    // As fotos do chat são conferidas com cabeçalho também: nenhuma rota aceita credencial no endereço.
    const pessoa = await quem(req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7) : '')
    if (!pessoa) return send(401, { error: 'SESSAO' })
    const { conta, sessao } = pessoa
    if (!porConta(conta)) return send(429, { error: 'AGUARDE' })
    if (rota === '/conta/sair' && m === 'POST') {
      encerradas.set(sessao, pessoa.ate); await banco.encerrarSessao(sessao, pessoa.ate)
      desligar((ws) => ws.sessao === sessao)
      return send(200, { ok: true })
    }
    if (rota === '/conta/excluir' && m === 'POST') {
      const d = await lerJson(req)
      if (d.confirmacao !== 'EXCLUIR') return send(400, { error: 'CONFIRMACAO' })
      // Sessão antiga esquecida num aparelho não apaga a conta: é preciso ter entrado há pouco.
      if (!(Date.now() - pessoa.entrouEm < 600000)) return send(403, { error: 'ENTRE_DE_NOVO' })
      encerradas.set(sessao, pessoa.ate)
      await excluir(conta)
      return send(200, { ok: true })
    }
    if (banido(conta)) return send(403, { error: 'BANIDA', ate: Number.isFinite(banidos.get(conta)) ? banidos.get(conta) : null })
    if (rota === '/entrar' && m === 'POST') {
      let vaga = contas.get(conta), nova = false
      if (vaga === undefined) {
        if (donosVaga.size >= config.vagas) return send(409, { error: 'REINO_CHEIO' })
        if (!entradas(ipDe(req))) return send(429, { error: 'AGUARDE' })
        ;({ vaga, nova } = await abrirCidade(conta))
      }
      const cod = codigoGovernador(mundo.mundo().start, vaga)
      return send(200, { ok: true, nova, codigo: cod, ...resumoReino() })
    }
    const vaga = contas.get(conta)
    if (vaga === undefined) return send(409, { error: 'SEM_CIDADE' })
    social.visto(vaga)
    central.atividade(conta, versao)
    if (/^\/(central|relatos|diagnostico|convite|pesquisa|advertencia)(\/|$)/.test(rota)) return daCentral(res, send, () => central.rota(rota, { conta, vaga, versao, req, url, m, lerJson }))
    if (rota.startsWith('/admin/')) return administrar(rota, req, { conta, vaga, res, url, m, send })
    if (/^\/(social|chat|foto)(\/|$)/.test(rota)) return social.rota(req, res, { id: vaga, privileged: false, send })
    if (/^\/loja(\/|$)/.test(rota)) return send(403, { error: 'PAGAMENTOS_DESLIGADOS' })
    // Marcha ou fila que acabou de vencer: o mundo anda antes de responder, para ninguém ver "0s" parado.
    if (rota === '/state' && m === 'GET' && governors(mundo.mundo())[vaga]?.jobs.some((j) => j.end <= relogio())) await mundo.rodar().catch(() => {})
    if (rota === '/state' && m === 'GET') return send(200, estado(vaga, sessao, Number(req.headers['x-vista']) || 0, regiaoDe(req.headers['x-regiao']), versao))
    if (rota === '/regiao' && m === 'GET') {
      const v = (k) => /^\d{1,2}$/.test(url.searchParams.get(k) || '') ? Number(url.searchParams.get(k)) : NaN, d = regioes(v('x'), v('y'))
      return d ? send(200, { ...d, seq: mundo.rev() }) : send(400, { error: 'INVALID' })
    }
    if (rota.startsWith('/receipt/') && m === 'GET') {
      const id = rota.slice(9)
      return /^[-a-zA-Z0-9_]{1,90}$/.test(id) ? send(200, { r: await mundo.recibo(vaga, id) }) : send(400, { error: 'INVALID' })
    }
    if (rota === '/command' && m === 'POST') {
      if (!porOrdem(conta)) return send(429, { error: 'AGUARDE' })
      const c = await lerJson(req)
      if (typeof c.commandId !== 'string' || !/^[-a-zA-Z0-9_]{1,90}$/.test(c.commandId) || typeof c.type !== 'string') return send(400, { error: 'INVALID' })
      const r = await mundo.comando(vaga, c, social.conversa)
      return send(200, { r, ...estado(vaga, sessao, Number(req.headers['x-vista']) || 0, regiaoDe(req.headers['x-regiao']), versao) })
    }
    return send(404, { error: 'ROTA' })
  }
  // Dois pedidos de entrada ao mesmo tempo, da mesma conta, dividem uma só cidade.
  const abrindo = new Map()
  function abrirCidade(conta) {
    if (!abrindo.has(conta)) abrindo.set(conta, (async () => {
      if (!await banco.abrirConta(conta)) throw Object.assign(Error('CONTA'), { status: 403 })
      const vaga = await mundo.ingressar(conta)
      contas.set(conta, vaga); donosVaga.set(vaga, conta)
      social.ingressar(vaga); await social.descarregar()
      registro('info', 'cidade_fundada', { vaga })
      return { vaga, nova: true }
    })().finally(() => abrindo.delete(conta)))
    return abrindo.get(conta)
  }

  // Recusa com motivo conhecido volta como resposta; o resto segue para falhou().
  async function daCentral(res, send, fazer) {
    try { const r = await fazer(); if (r) send(200, r) } catch (e) { if (!e.negado) throw e; send(e.status, { error: e.message }) }
  }
  // ---------- administração ----------
  // Papel vem só da tabela jogo.papeis. Nenhuma rota cria recurso, tropa, nível ou tempo.
  //   moderador      /admin/social (chat e denúncias)
  //   administrador  também a central, o banimento e as medidas do servidor
  async function administrar(rota, req, { conta, vaga, res, url, m, send }) {
    await central.lerPapeis(5000)
    const meus = papeis.get(conta) || new Set()
    const moderador = meus.has('moderador') || meus.has('administrador'), administrador = meus.has('administrador')
    if (!moderador) return send(403, { error: 'FORBIDDEN' })
    if (rota === '/admin/social') {
      if (m !== 'POST') return social.rota(req, res, { id: vaga, privileged: true, send })
      const d = await lerJson(req), { Readable } = require('node:stream')
      await mundo.auditar({ ator: conta, acao: 'moderacao:' + String(d.op).slice(0, 40), alvo: String(d.c ?? d.id ?? '').slice(0, 60), detalhe: { op: d.op, c: d.c, id: d.id, chave: d.chave, horas: d.horas } })
      return social.rota(Object.assign(Readable.from([Buffer.from(JSON.stringify(d))]), { url: '/admin/social', method: 'POST', headers: {} }), res, { id: vaga, privileged: true, send })
    }
    if (!administrador) return send(403, { error: 'FORBIDDEN' })
    if (rota.startsWith('/admin/central/')) return daCentral(res, send, () => central.administrar(rota.slice(14), { conta, req, res, url, m, lerJson }))
    if (rota === '/admin/visao' && m === 'GET') return send(200, { ...resumoReino(), situacao: mundo.situacao(), medidas: { ...mundo.medidas }, memoria: process.memoryUsage().rss, ligadoHa: Math.round(process.uptime()) })
    if ((rota === '/admin/banir' || rota === '/admin/liberar') && m === 'POST') {
      const d = await lerJson(req), alvo = typeof d.c === 'string' ? social.contaDe(d.c) : undefined, outra = donosVaga.get(alvo)
      if (!outra) return send(404, { error: 'DESCONHECIDO' })
      if (outra === conta || papeis.get(outra)?.has('administrador')) return send(403, { error: 'FORBIDDEN' })
      if (rota === '/admin/liberar') {
        await banco.q('update jogo.banimentos set revogado_em=now() where conta=$1 and revogado_em is null', [outra])
        banidos.delete(outra)
      } else {
        if (typeof d.motivo !== 'string' || d.motivo.trim().length < 3 || d.motivo.length > 300 || !(d.horas === null || Number.isInteger(d.horas) && d.horas >= 1 && d.horas <= 87600)) return send(400, { error: 'INVALID' })
        const ate = d.horas === null ? null : Date.now() + d.horas * 3600000
        await banco.q('insert into jogo.banimentos(conta,motivo,ate,por) values($1,$2,$3,$4)', [outra, d.motivo.trim(), ate && new Date(ate), conta])
        banidos.set(outra, ate ?? Infinity)
        desligar((ws) => ws.conta === outra, 4003)
      }
      await mundo.auditar({ ator: conta, acao: rota.slice(7), alvo: d.c, detalhe: { horas: d.horas, motivo: d.motivo } })
      return send(200, { ok: true })
    }
    return send(404, { error: 'ROTA' })
  }

  function falhou(req, res, e) {
    const interno = e.message === 'PARADO' || e.message === 'CHEIO' || e.indisponivel || !(e instanceof SyntaxError) && !/^[A-Z_]+$/.test(e.message)
    if (interno && e.message !== 'PARADO') registro('erro', 'rota', { rota: req.url.split('?')[0].slice(0, 60), motivo: String(e.message).slice(0, 200) })
    if (res.headersSent) return res.destroy()
    res.writeHead(e.status || (interno ? 503 : 400), { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
    res.end(JSON.stringify({ error: interno ? 'OFFLINE' : e.message === 'CONTA' || e.message === 'REINO_CHEIO' || e.message === 'GRANDE' ? e.message : 'INVALID' }))
  }
  servidor.on('upgrade', (req, socket, cabeca) => {
    socket.on('error', () => socket.destroy())
    if (!pronto || substituido || !config.origens.has(req.headers.origin) || req.url !== '/events' || !porIp(ipDe(req)) || sockets.clients.size > config.vagas * 4 + 50) return socket.destroy()
    sockets.handleUpgrade(req, socket, cabeca, (ws) => {
      const prazo = setTimeout(() => ws.terminate(), 5000)
      ws.vivo = true
      ws.on('error', () => ws.terminate())
      ws.on('pong', () => (ws.vivo = true))
      // A primeira mensagem é o token; as seguintes são o token renovado, da mesma conta.
      // O token é renovado uma vez por hora: quem insiste está só gastando a conferência.
      const mensagem = criarLimite(.1, 6)
      ws.on('message', async (bruto) => {
        if (!mensagem('')) return ws.close(4008)
        const p = await quem(String(bruto)).catch(() => null), vaga = p && !banido(p.conta) ? contas.get(p.conta) : undefined
        clearTimeout(prazo)
        if (vaga === undefined || ws.conta && ws.conta !== p.conta) return ws.close(4001)
        const nova = !ws.authenticated
        Object.assign(ws, { authenticated: true, actor: vaga, conta: p.conta, sessao: p.sessao, ate: p.ate })
        const meus = [...sockets.clients].filter((x) => x.conta === p.conta && x !== ws)
        if (meus.length >= 4) meus[0].close(4002)
        ws.send(JSON.stringify({ seq: mundo.rev(), ...central.entrou(ws, nova) }))
      })
    })
  })

  const podar = () => banco.podar().then(() => central.podar()).catch((e) => registro('erro', 'poda', { motivo: String(e.message).slice(0, 200) }))
  let vazio = 0
  const relogios = [
    // O mundo anda sozinho: obra, estudo, treino, cura e marcha terminam com a pessoa desconectada.
    // Sem ninguém ligado basta de três em três segundos; ordem que chega nunca espera por isto.
    setInterval(() => { if (sockets.clients.size || ++vazio % 3 === 0) mundo.rodar().catch((e) => registro('erro', 'relogio', { motivo: String(e.message).slice(0, 200) })) }, 1000),
    setInterval(() => { for (const ws of pendentes) if (ws.readyState === 1) ws.send(JSON.stringify({ seq: mundo.rev() })); pendentes.clear() }, 8000),
    setInterval(() => {
      const t = Date.now()
      for (const ws of sockets.clients) { if (!ws.vivo || ws.authenticated && ws.ate < t) { ws.expirou = ws.vivo; ws.terminate() } else { ws.vivo = false; ws.ping() } }
      for (const [s, ate] of encerradas) if (ate < t) encerradas.delete(s)
      for (const m of vistas.values()) for (const [s, x] of m) if (t - x.em > 900000) m.delete(s)
    }, opcoes.pingMs ?? 30000),
    setInterval(podar, 3600000),
    // O serviço gratuito quase nunca passa uma hora acordado: sem esta, o banco só cresceria.
    setTimeout(podar, opcoes.podarMs ?? 180000),
    setInterval(() => { const s = mundo.situacao(), n = mundo.medidas; registro('info', 'medidas', { ...s, ...resumoReino(), ...n, memoriaMb: Math.round(process.memoryUsage().rss / 1048576) }) }, 300000),
  ]
  for (const r of relogios) r.unref?.()
  // Exclusões interrompidas terminam antes de atender alguém.
  for (const v of dados.vagas) if (v.excluir && !v.encerrada) await excluir(v.conta)
  // Conta que sumiu do Auth por fora (painel do Supabase): a cidade fica sem dono e é desocupada.
  for (const v of dados.vagas) if (!v.conta && !v.encerrada) { await mundo.desocupar(v.vaga, null); social.esquecer(v.vaga); await social.descarregar() }
  pronto = true
  if (config.publica.startsWith('https:')) await banco.publicar(config.publica, 'aberto', config.versaoMinima)
  registro('info', 'atendendo', { porta: servidor.address().port, ...resumoReino() })
  async function parar() {
    if (!vivo) return
    vivo = false
    for (const r of relogios) clearInterval(r)
    for (const ws of sockets.clients) ws.close(1012)
    servidor.close(); servidor.closeIdleConnections()
    await central.fechar()
    await mundo.parar()
    await banco.fechar()
    social.fechar(); servidor.closeAllConnections()
    registro('info', 'encerrado', {})
  }
  return { porta: servidor.address().port, parar, mundo, resumoReino }
}

if (require.main === module) {
  const erro = (e) => { registro('erro', 'fatal', { motivo: String(e?.message || e).slice(0, 300) }); process.exit(1) }
  process.on('unhandledRejection', erro)
  let config
  try { config = require('./config.cjs')() } catch (e) { erro(e) }
  module.exports(config).then((s) => { for (const sinal of ['SIGTERM', 'SIGINT']) process.on(sinal, () => s.parar().then(() => process.exit(0), erro)) }, erro)
}

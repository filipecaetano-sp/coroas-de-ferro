'use strict'
// Pagamentos dos Pacotes Reais no servidor de referência LOCAL. Só existe o ambiente de ENSAIO: nenhuma cobrança é feita.
// Catálogo, pedido, comprovante, carteira e entrega são etapas separadas:
//   1. abrir pedido    → o servidor lê preço e conteúdo do próprio catálogo; o cliente só diz qual pacote quer
//   2. pagar           → feito pelo provedor. Aqui, um provedor simulado emite um comprovante assinado
//   3. confirmar       → pelo cliente ou por aviso do provedor; a assinatura, o valor, a conta e o ambiente são conferidos
//   4. entregar        → moedas e itens entram na mesma transação de banco que marca o pedido como entregue
// Repetir qualquer etapa não repete o efeito. Todo movimento de moeda vai para uma tabela que só aceita acréscimo.
const crypto = require('node:crypto')
const VALIDADE = 30 * 60000, ABERTOS = 5

module.exports = function criarPagamentos({ core, db, modo, mundo, interno, jogadores }) {
  if (modo && modo !== 'ensaio' && modo !== 'producao') throw Error('COROAS_PAGAMENTOS aceita só "ensaio"')
  // Cobrança de verdade exige provedor oficial, credenciais fora do repositório e conferência no servidor dele. Nada disso existe aqui.
  if (modo === 'producao') throw Error('Pagamentos reais não estão habilitados: falta o provedor oficial da plataforma e as credenciais do servidor.')
  db.exec(`CREATE TABLE IF NOT EXISTS pay_meta(chave TEXT PRIMARY KEY, valor TEXT);
   CREATE TABLE IF NOT EXISTS pay_orders(id TEXT PRIMARY KEY, actor INTEGER, chave TEXT, pacote TEXT, centavos INTEGER, moedas INTEGER, catalogo TEXT, ambiente TEXT, provedor TEXT,
     estado TEXT, transacao TEXT UNIQUE, criado INTEGER, pago INTEGER, entregue INTEGER, estornado INTEGER, UNIQUE(actor,chave));
   CREATE TABLE IF NOT EXISTS pay_events(n INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, pedido TEXT, actor INTEGER, tipo TEXT, detalhe TEXT);
   CREATE TABLE IF NOT EXISTS wallet_moves(actor INTEGER, seq INTEGER, id TEXT, t INTEGER, tipo TEXT, origem TEXT, destino TEXT, ref TEXT, q INTEGER, saldo INTEGER, ambiente TEXT, PRIMARY KEY(actor,seq));
   CREATE TRIGGER IF NOT EXISTS wallet_sem_troca BEFORE UPDATE ON wallet_moves BEGIN SELECT RAISE(ABORT,'livro só aceita acréscimo'); END;
   CREATE TRIGGER IF NOT EXISTS wallet_sem_apagar BEFORE DELETE ON wallet_moves BEGIN SELECT RAISE(ABORT,'livro só aceita acréscimo'); END;
   CREATE TRIGGER IF NOT EXISTS eventos_sem_troca BEFORE UPDATE ON pay_events BEGIN SELECT RAISE(ABORT,'registro só aceita acréscimo'); END;
   CREATE TRIGGER IF NOT EXISTS eventos_sem_apagar BEFORE DELETE ON pay_events BEGIN SELECT RAISE(ABORT,'registro só aceita acréscimo'); END;`)
  const sql = (q) => db.prepare(q), meta = (k) => sql('SELECT valor FROM pay_meta WHERE chave=?').get(k)?.valor
  // O ambiente fica gravado no banco: um banco que já rodou em ensaio não abre como produção, nem o contrário.
  const ambiente = modo || 'ensaio'
  if (!meta('ambiente')) sql('INSERT INTO pay_meta VALUES(?,?)').run('ambiente', ambiente)
  if (meta('ambiente') !== ambiente) throw Error('Este banco é do ambiente ' + meta('ambiente') + ' e não pode mudar para ' + ambiente)
  const ligado = !!modo
  const evento = (pedido, actor, tipo, detalhe = '') => sql('INSERT INTO pay_events(t,pedido,actor,tipo,detalhe) VALUES(?,?,?,?,?)').run(Date.now(), pedido, actor, tipo, String(detalhe).slice(0, 200))
  const negar = (status, erro) => Object.assign(Error(erro), { status, erro })
  const pedidoDe = (id) => sql('SELECT * FROM pay_orders WHERE id=?').get(id)
  const publico = (p) => p && { id: p.id, pacote: p.pacote, centavos: p.centavos, moedas: p.moedas, estado: p.estado, criado: p.criado, entregue: p.entregue, estornado: p.estornado, ambiente: p.ambiente }

  // ---------- provedor simulado ----------
  // O segredo nasce com o processo e nunca vai para disco, registro ou cliente. Um provedor oficial entraria no mesmo lugar,
  // com `verificar` perguntando ao servidor dele.
  const segredo = crypto.randomBytes(32)
  const texto = (r) => [r.transacao, r.pedido, r.pacote, r.centavos, r.moeda, r.ambiente].join('|')
  const assinar = (r) => crypto.createHmac('sha256', segredo).update(texto(r)).digest('hex')
  const provedor = {
    nome: 'Provedor de ensaio',
    pagar(p) { const r = { transacao: 'ENSAIO-' + crypto.randomUUID(), pedido: p.id, pacote: p.pacote, centavos: p.centavos, moeda: 'BRL', ambiente: 'ensaio' }; return { ...r, assinatura: assinar(r) } },
    verificar(r) {
      if (!r || typeof r !== 'object' || typeof r.assinatura !== 'string' || !/^[0-9a-f]{64}$/.test(r.assinatura)) return false
      return crypto.timingSafeEqual(Buffer.from(assinar(r), 'hex'), Buffer.from(r.assinatura, 'hex'))
    },
  }

  // ---------- pedido ----------
  function expirar() {
    for (const p of sql("SELECT id,actor FROM pay_orders WHERE estado='aberto' AND criado<?").all(Date.now() - VALIDADE)) { sql("UPDATE pay_orders SET estado='expirado' WHERE id=?").run(p.id); evento(p.id, p.actor, 'expirado') }
  }
  function abrir(actor, corpo) {
    if (!ligado) throw negar(403, 'PAGAMENTO_DESLIGADO')
    const pacote = typeof corpo?.pacote === 'string' ? core.lojaPacote(corpo.pacote) : null
    if (!pacote || typeof corpo.chave !== 'string' || !/^[-a-zA-Z0-9_]{8,60}$/.test(corpo.chave)) throw negar(400, 'INVALID')
    expirar()
    const antigo = sql('SELECT * FROM pay_orders WHERE actor=? AND chave=?').get(actor, corpo.chave)
    if (antigo) { if (antigo.pacote !== pacote.id) throw negar(409, 'REUSED_ID'); return publico(antigo) }
    const s = core.governors(mundo())[actor], cabe = core.lojaPacoteCabe(s, pacote)
    if (!cabe.ok) throw negar(409, cabe.code)
    // Pedidos abertos ou pagos contam no limite do mês: não dá para abrir vários e pagar todos depois.
    const abertos = sql("SELECT pacote FROM pay_orders WHERE actor=? AND estado IN ('aberto','pago')").all(actor)
    if (abertos.filter((p) => p.pacote === pacote.id).length >= cabe.resta) throw negar(409, 'SHOP_LIMIT')
    if (abertos.length >= ABERTOS) throw negar(429, 'MUITOS_PEDIDOS')
    const id = 'PED-' + crypto.randomUUID()
    sql('INSERT INTO pay_orders VALUES(?,?,?,?,?,?,?,?,?,?,NULL,?,NULL,NULL,NULL)').run(id, actor, corpo.chave, pacote.id, pacote.centavos, pacote.moedas, core.LOJA_VERSAO, ambiente, provedor.nome, 'aberto', Date.now())
    evento(id, actor, 'aberto', pacote.id + ' ' + pacote.centavos)
    return publico(pedidoDe(id))
  }
  // Tela de pagamento do provedor simulado. Só o dono paga o próprio pedido; recusa também é um resultado possível.
  function pagarEnsaio(actor, corpo) {
    if (!ligado) throw negar(403, 'PAGAMENTO_DESLIGADO')
    expirar()
    const p = typeof corpo?.pedido === 'string' ? pedidoDe(corpo.pedido) : null
    if (!p || p.actor !== actor) throw negar(404, 'PEDIDO')
    if (p.estado !== 'aberto') throw negar(409, 'PEDIDO_' + p.estado.toUpperCase())
    if (corpo.resultado === 'recusado') { sql("UPDATE pay_orders SET estado='recusado' WHERE id=?").run(p.id); evento(p.id, actor, 'recusado'); return { recusado: true } }
    if (corpo.resultado !== 'aprovado') throw negar(400, 'INVALID')
    evento(p.id, actor, 'comprovante emitido')
    return { recibo: provedor.pagar(p) }
  }
  // Confirmação: mesma função para o cliente e para o aviso do provedor. `actor` indefinido = aviso, que já vem assinado.
  function confirmar(recibo, actor) {
    if (!ligado) throw negar(403, 'PAGAMENTO_DESLIGADO')
    if (!provedor.verificar(recibo)) { evento(String(recibo?.pedido || '').slice(0, 60), actor ?? -1, 'comprovante recusado'); throw negar(400, 'RECIBO') }
    const p = pedidoDe(recibo.pedido)
    if (!p || (actor !== undefined && p.actor !== actor)) throw negar(404, 'PEDIDO')
    if (recibo.pacote !== p.pacote || recibo.centavos !== p.centavos || recibo.ambiente !== p.ambiente) { evento(p.id, p.actor, 'comprovante não confere'); throw negar(400, 'RECIBO') }
    if (p.transacao && p.transacao !== recibo.transacao) { evento(p.id, p.actor, 'segundo pagamento', recibo.transacao); throw negar(409, 'PAGO_DUAS_VEZES') }
    if (p.estado === 'entregue' || p.estado === 'estornado') return { pedido: publico(p), repetido: true }
    // O pagamento fica gravado antes da entrega: se o servidor cair aqui, a conciliação entrega depois.
    if (!p.pago) { sql("UPDATE pay_orders SET estado='pago',transacao=?,pago=? WHERE id=?").run(recibo.transacao, Date.now(), p.id); evento(p.id, p.actor, 'pago', recibo.transacao) }
    return entregar(p.id)
  }
  function entregar(id) {
    const p = pedidoDe(id)
    if (!p?.pago || !['pago', 'entregue'].includes(p.estado)) throw negar(409, 'PEDIDO')
    let novo = false
    interno((candidato) => {
      const s = core.governors(candidato)[p.actor]
      novo = core.lojaEntregaPacote(s, { pedido: p.id, pacote: p.pacote, ambiente })
      if (pedidoDe(id).estado === 'pago') { sql("UPDATE pay_orders SET estado='entregue',entregue=? WHERE id=?").run(Date.now(), id); evento(id, p.actor, 'entregue', p.moedas + ' moedas') }
    })
    return { pedido: publico(pedidoDe(id)), repetido: !novo }
  }
  // ---------- administração ----------
  function reembolsar(id) {
    const p = typeof id === 'string' ? pedidoDe(id) : null
    if (!p) throw negar(404, 'PEDIDO')
    if (p.estado === 'estornado') return { pedido: publico(p), repetido: true }
    if (p.estado !== 'entregue' && p.estado !== 'pago') throw negar(409, 'PEDIDO')
    let detalhe = null
    if (p.estado === 'entregue') interno((candidato) => { detalhe = core.lojaEstornaPacote(core.governors(candidato)[p.actor], p.id); marcar() })
    else marcar()
    function marcar() { sql("UPDATE pay_orders SET estado='estornado',estornado=? WHERE id=?").run(Date.now(), p.id); evento(p.id, p.actor, 'estornado', detalhe ? JSON.stringify(detalhe) : 'antes da entrega') }
    return { pedido: publico(pedidoDe(p.id)), detalhe }
  }
  // Confere o banco contra as carteiras. Com `corrigir`, entrega o que foi pago e ficou pelo caminho; diferença de saldo nunca é
  // corrigida sozinha: aparece para investigação.
  function conciliar(corrigir = false) {
    expirar()
    const problemas = [], corrigidos = []
    for (const p of sql("SELECT * FROM pay_orders WHERE estado='pago'").all()) {
      if (!corrigir) problemas.push({ pedido: p.id, conta: p.actor, tipo: 'pago e não entregue' })
      else { entregar(p.id); corrigidos.push(p.id) }
    }
    for (let i = 0; i < jogadores; i++) {
      const c = core.governors(mundo())[i].carteira
      if (!c) continue
      const l = sql('SELECT COUNT(*) n,COALESCE(SUM(q),0) soma,COALESCE(MAX(seq),0) seq FROM wallet_moves WHERE actor=?').get(i)
      if (l.soma !== c.saldo) problemas.push({ conta: i, tipo: 'saldo diferente do livro', livro: l.soma, carteira: c.saldo })
      if (l.n !== l.seq || l.seq !== c.seq) problemas.push({ conta: i, tipo: 'lançamento faltando', livro: l.n, carteira: c.seq })
      const refs = new Map(sql("SELECT ref,COUNT(*) n,SUM(q) q FROM wallet_moves WHERE actor=? AND tipo='compra' GROUP BY ref").all(i).map((r) => [r.ref, r]))
      for (const p of sql("SELECT * FROM pay_orders WHERE actor=? AND entregue IS NOT NULL").all(i)) {
        const r = refs.get(p.id)
        if (!r || r.n !== 1 || r.q !== p.moedas) problemas.push({ pedido: p.id, conta: i, tipo: 'entrega não confere com o livro' })
        refs.delete(p.id)
      }
      for (const ref of refs.keys()) problemas.push({ pedido: ref, conta: i, tipo: 'crédito sem pedido' })
    }
    return { ambiente, problemas, corrigidos }
  }
  function resumo() {
    const t = (e) => sql('SELECT COUNT(*) n,COALESCE(SUM(centavos),0) centavos,COALESCE(SUM(moedas),0) moedas FROM pay_orders WHERE estado=?').get(e)
    return { ambiente, ligado, provedor: provedor.nome, totais: Object.fromEntries(['aberto', 'pago', 'entregue', 'recusado', 'expirado', 'estornado'].map((e) => [e, t(e)])),
      pedidos: sql('SELECT id,actor,pacote,centavos,moedas,estado,criado,entregue,estornado FROM pay_orders ORDER BY criado DESC,rowid DESC LIMIT 50').all(),
      eventos: sql('SELECT n,t,pedido,actor,tipo,detalhe FROM pay_events ORDER BY n DESC LIMIT 60').all(), conciliacao: conciliar() }
  }
  // Chamada dentro da transação do mundo, antes do COMMIT: o livro permanente anda junto com o saldo.
  function registrar(w) {
    for (let i = 0; i < jogadores; i++) {
      const c = core.governors(w)[i].carteira
      if (!c) continue
      const ultimo = sql('SELECT COALESCE(MAX(seq),0) n FROM wallet_moves WHERE actor=?').get(i).n
      if (c.seq <= ultimo) continue
      const por = sql('INSERT INTO wallet_moves VALUES(?,?,?,?,?,?,?,?,?,?,?)')
      for (const l of c.livro) if (l.n > ultimo) por.run(i, l.n, l.id, l.t, l.tipo, l.origem, l.destino, l.ref, l.q, l.saldo, c.ambiente)
    }
  }
  // Com servidor, o relógio é dele: a carteira deixa de ser "local" e entra no ambiente do banco.
  function preparar(w) { for (let i = 0; i < jogadores; i++) { const s = core.governors(w)[i]; if (s.carteira?.ambiente === 'local') core.carteiraAmbiente(s, ambiente) } }

  async function rota(req, res, { id, privileged, send, json }) {
    try {
      const u = new URL(req.url, 'http://local'), post = req.method === 'POST', r = u.pathname
      if (r === '/loja' && !post) return send(200, { ambiente, ligado, provedor: provedor.nome, pedidos: sql('SELECT * FROM pay_orders WHERE actor=? ORDER BY criado DESC,rowid DESC LIMIT 30').all(id).map(publico) })
      if (r === '/loja/pedido' && post) return send(200, { pedido: abrir(id, await json(req)) })
      if (r === '/loja/ensaio/pagar' && post) return send(200, pagarEnsaio(id, await json(req)))
      if (r === '/loja/confirmar' && post) return send(200, confirmar(await json(req), id))
      if (r === '/loja/livro' && !post) return send(200, { livro: sql('SELECT seq,id,t,tipo,origem,destino,ref,q,saldo FROM wallet_moves WHERE actor=? ORDER BY seq DESC LIMIT 200').all(id) })
      if (r.startsWith('/admin/loja')) {
        if (!privileged) return send(403, { error: 'FORBIDDEN' })
        if (r === '/admin/loja' && !post) return send(200, resumo())
        if (r === '/admin/loja/livro' && !post) { const a = Number(u.searchParams.get('conta')); return Number.isSafeInteger(a) ? send(200, { livro: sql('SELECT * FROM wallet_moves WHERE actor=? ORDER BY seq DESC LIMIT 500').all(a) }) : send(400, { error: 'INVALID' }) }
        if (r === '/admin/loja/reembolsar' && post) return send(200, reembolsar((await json(req))?.pedido))
        if (r === '/admin/loja/conciliar' && post) { await json(req); return send(200, conciliar(true)) }
      }
      return send(404, { error: 'INVALID' })
    } catch (e) {
      if (e.erro) return send(e.status, { error: e.erro })
      throw e
    }
  }
  // Aviso do provedor: não tem sessão de jogador; vale só pela assinatura. Responde igual para aviso repetido.
  async function aviso(req, send, json) {
    try { confirmar(await json(req)); return send(200, { ok: true }) } catch (e) { return send(e.status || 400, { error: e.erro || 'INVALID' }) }
  }
  return { ambiente, ligado, rota, aviso, registrar, preparar, conciliar, provedor }
}

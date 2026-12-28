'use strict'
// Chat, perfil social e fotos no reino online. As regras e as rotas são as de social.cjs, que trabalha sobre um SQLite em memória;
// gatilhos anotam cada linha tocada e a resposta só sai depois que essas linhas entram no PostgreSQL. Se a gravação for recusada
// de vez, a memória deixaria de valer: o processo encerra e recomeça do banco.
const { DatabaseSync } = require('node:sqlite'), criarSocial = require('./social.cjs')
const CHAVES = { mensagens: ['canal', 'id'], envios: ['autor', 'cid'], fotos: ['autor'] }
const CAMPOS = ['curtidas', 'amigos', 'pedidos', 'bloqueios', 'silencio', 'silenciados', 'lidos', 'ingresso', 'fotoOculta']
module.exports = function criarConvivio({ core, dados, mundo, gravarLinhas, aoFalhar, ...resto }) {
  const db = new DatabaseSync(':memory:')
  function semear() {
    const nova = { ...core.socialNovo(), denuncias: dados.denuncias, proxima: dados.denuncias.reduce((n, d) => Math.max(n, d.id + 1), 1) }
    for (const v of dados.vinculos) nova[v.campo][v.chave] = v.valor
    db.prepare('INSERT INTO estado VALUES(1,?)').run(JSON.stringify(nova))
    const m = db.prepare('INSERT INTO mensagens VALUES(?,?,?,?,?,?,?,?,?,?)'), e = db.prepare('INSERT INTO envios VALUES(?,?,?,?,?)'), f = db.prepare('INSERT INTO fotos VALUES(?,?,?,?)')
    for (const x of dados.mensagens) m.run(x.canal, x.id, x.autor, x.t, x.cid, x.pedido, x.texto, x.resposta, x.cartao, x.apagada)
    for (const x of dados.envios) e.run(x.autor, x.cid, x.pedido, x.canal, x.id)
    for (const x of dados.fotos) f.run(x.autor, x.v, x.tipo, x.bytes)
    db.exec('CREATE TABLE sujas(tabela TEXT, k1 TEXT, k2 TEXT, PRIMARY KEY(tabela,k1,k2))')
    for (const [t, ks] of Object.entries(CHAVES)) for (const [quando, linha] of [['INSERT', 'NEW'], ['UPDATE', 'NEW'], ['DELETE', 'OLD']])
      db.exec(`CREATE TRIGGER ${t}_${quando} AFTER ${quando} ON ${t} BEGIN INSERT OR IGNORE INTO sujas VALUES('${t}',${linha}.${ks[0]},${ks[1] ? linha + '.' + ks[1] : "''"}); END`)
  }
  const social = criarSocial({ core, banco: db, semear, mundo, ...resto })
  // O que já está no PostgreSQL, por campo e chave: a diferença é o que falta gravar.
  const gravado = new Map(dados.vinculos.map((v) => [v.campo + ' ' + v.chave, JSON.stringify(v.valor)])), denuncias = new Map(dados.denuncias.map((d) => [d.id, JSON.stringify(d)]))
  let conferido = null
  function colher() {
    const linhas = {}, poe = (t) => (linhas[t] ??= { grava: [], apaga: [] })
    for (const s of db.prepare('SELECT * FROM sujas').all()) {
      const ks = CHAVES[s.tabela], valores = [s.k1, s.k2].slice(0, ks.length).map((v, i) => /^(id|autor)$/.test(ks[i]) ? Number(v) : v)
      const r = db.prepare(`SELECT * FROM ${s.tabela} WHERE ${ks.map((k) => k + '=?').join(' AND ')}`).get(...valores)
      if (r) poe(s.tabela).grava.push(r.bytes ? { ...r, bytes: Buffer.from(r.bytes).toString('base64') } : { ...r })
      else poe(s.tabela).apaga.push(Object.fromEntries(ks.map((k, i) => [k, valores[i]])))
    }
    db.exec('DELETE FROM sujas')
    const e = social.estado()
    if (e !== conferido) {
      const vistos = new Set()
      for (const campo of CAMPOS) for (const [chave, valor] of Object.entries(e[campo])) {
        const k = campo + ' ' + chave, t = JSON.stringify(valor)
        vistos.add(k)
        if (gravado.get(k) !== t) { gravado.set(k, t); poe('vinculos').grava.push({ campo, chave, valor }) }
      }
      for (const k of gravado.keys()) if (!vistos.has(k)) { gravado.delete(k); const n = k.indexOf(' '); poe('vinculos').apaga.push({ campo: k.slice(0, n), chave: k.slice(n + 1) }) }
      const ids = new Set()
      for (const d of e.denuncias) { ids.add(d.id); const t = JSON.stringify(d); if (denuncias.get(d.id) !== t) { denuncias.set(d.id, t); poe('denuncias').grava.push(d) } }
      for (const id of denuncias.keys()) if (!ids.has(id)) { denuncias.delete(id); poe('denuncias').apaga.push({ id }) }
      conferido = e
    }
    return Object.keys(linhas).length ? linhas : null
  }
  // As linhas são colhidas na mesma volta em que mudaram e entram na fila do reino nessa ordem.
  let ultima = Promise.resolve()
  function descarregar() {
    const linhas = colher()
    if (linhas) { ultima = gravarLinhas(linhas); ultima.catch(aoFalhar) }
    return ultima
  }
  const rota = (req, res, ctx) => social.rota(req, res, { ...ctx, async send(status, corpo) {
    try { await descarregar() } catch { return ctx.send(503, { error: 'OFFLINE' }) }
    ctx.send(status, corpo)
  } })
  return { ...social, rota, descarregar, fechar: () => db.close() }
}

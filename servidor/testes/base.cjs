'use strict'
// Bancada dos testes do servidor online: um banco descartável, um emissor de identidade falso (mesmo formato do Supabase) e o servidor real.
// Precisa de um PostgreSQL local em que o usuário possa criar bancos: TESTE_PG=postgres://postgres@127.0.0.1:55432/postgres
const crypto = require('node:crypto'), http = require('node:http'), fs = require('node:fs'), path = require('node:path'), { Client } = require('pg'), WebSocket = require('ws')
const RAIZ = process.env.TESTE_PG || 'postgres://postgres@127.0.0.1:55432/postgres'
exports.espera = (ms) => new Promise((r) => setTimeout(r, ms))
exports.migracoes = path.join(__dirname, '../../supabase/migrations')

exports.novoBanco = async function (semAuth) {
  const nome = 'coroas_t_' + process.pid + '_' + crypto.randomBytes(3).toString('hex'), url = new URL(RAIZ)
  const raiz = new Client(RAIZ); await raiz.connect()
  await raiz.query('create database ' + nome)
  url.pathname = '/' + nome
  const dono = new Client(url.href); await dono.connect()
  for (const papel of ['anon', 'authenticated']) await dono.query(`do $$ begin if not exists (select 1 from pg_roles where rolname='${papel}') then create role ${papel} nologin; end if; end $$`)
  await dono.query('grant usage on schema public to anon, authenticated')
  if (!semAuth) await dono.query('create schema auth; create table auth.users(id uuid primary key, email text, email_confirmed_at timestamptz, is_anonymous boolean not null default false)')
  const migrar = async () => { for (const f of fs.readdirSync(exports.migracoes).sort()) await dono.query(fs.readFileSync(path.join(exports.migracoes, f), 'utf8')); await dono.query("alter role coroas_servidor login password 'so-de-teste'") }
  if (!semAuth) await migrar()
  const doServidor = new URL(url); doServidor.username = 'coroas_servidor'; doServidor.password = 'so-de-teste'
  return { nome, dono, url: doServidor.href, urlDono: url.href, migrar, async largar() { await dono.end(); await raiz.query(`drop database ${nome} with (force)`); await raiz.end() } }
}

// Emissor: assina ES256 e publica a chave como o Supabase faz.
exports.novoEmissor = async function (dono) {
  const par = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' }), kid = crypto.randomUUID()
  const jwk = { ...par.publicKey.export({ format: 'jwk' }), kid, alg: 'ES256', use: 'sig' }
  let leituras = 0
  const s = http.createServer((req, res) => { if (req.url === '/auth/v1/.well-known/jwks.json') { leituras++; res.end(JSON.stringify({ keys: [jwk] })) } else { res.statusCode = 404; res.end('{}') } })
  await new Promise((ok) => s.listen(0, '127.0.0.1', ok))
  const url = 'http://127.0.0.1:' + s.address().port, b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url')
  function token(conta, mais = {}, topo = {}, chave = par.privateKey) {
    const t = Math.floor(Date.now() / 1000), dados = b64({ alg: 'ES256', kid, typ: 'JWT', ...topo }) + '.' + b64({ iss: url + '/auth/v1', aud: 'authenticated', role: 'authenticated', sub: conta, session_id: crypto.randomUUID(), iat: t, exp: t + 3600, is_anonymous: false, amr: [{ method: 'oauth', timestamp: t }], ...mais })
    return dados + '.' + crypto.sign('sha256', Buffer.from(dados), { key: chave, dsaEncoding: 'ieee-p1363' }).toString('base64url')
  }
  async function pessoa(mais = {}) {
    const id = crypto.randomUUID()
    if (dono) await dono.query('insert into auth.users(id,email,email_confirmed_at) values($1,$2,$3)', [id, id + '@exemplo.invalid', mais.semConfirmar ? null : new Date()])
    return { id, token: token(id) }
  }
  return { url, token, pessoa, jwk, par, leituras: () => leituras, fechar: () => s.close() }
}
// Fio até o banco que pode ser cortado: `fora` recusa tudo; `mudo` deixa o pedido entrar e engole a resposta, como uma rede que cai na volta.
exports.novoFio = async function (url) {
  const net = require('node:net'), alvo = new URL(url), pares = new Set(), f = { modo: 'bom', cortes: 0 }
  const s = net.createServer((c) => {
    if (f.modo === 'fora') { f.cortes++; return c.destroy() }
    const d = net.connect(Number(alvo.port || 5432), alvo.hostname), par = { c, d }, fim = () => { c.destroy(); d.destroy(); pares.delete(par) }
    pares.add(par)
    for (const x of [c, d]) { x.on('error', fim); x.on('close', fim) }
    c.on('data', (b) => d.write(b))
    d.on('data', (b) => { if (f.modo === 'mudo') { f.cortes++; setTimeout(fim, 30) } else c.write(b) })
  })
  await new Promise((ok) => s.listen(0, '127.0.0.1', ok))
  const u = new URL(url); u.port = s.address().port
  return Object.assign(f, { url: u.href, derruba() { for (const p of pares) { p.c.destroy(); p.d.destroy() } }, fechar() { f.derruba(); s.close() } })
}
exports.ambiente = (banco, emissor, mais = {}) => require('../config.cjs')({ SUPABASE_URL: emissor.url, BANCO_URL: banco.url, PORTA: '0', LIMITE_VEZES: '1000', ...mais })

// Cliente mínimo: aplica as diferenças como o aplicativo.
exports.cliente = function (porta, token) {
  const c = {
    // Mudar a porta é reconectar a outro processo do servidor, começando sem estado.
    porta, religar(p) { c.porta = p; c.s = null; c.vista = 0 },
    token, s: null, vista: 0,
    async pede(rota, corpo, cab = {}) {
      const r = await fetch('http://127.0.0.1:' + c.porta + rota, { method: corpo === undefined ? 'GET' : 'POST', body: corpo === undefined ? undefined : JSON.stringify(corpo), headers: { ...(c.token ? { Authorization: 'Bearer ' + c.token } : {}), 'Content-Type': 'application/json', 'X-Vista': String(c.vista), ...cab } })
      const texto = await r.text()
      const d = texto ? JSON.parse(texto) : null
      if (d?.inteiro) c.s = d.s
      else if (d?.muda) { for (const k of d.sai) delete c.s[k]; Object.assign(c.s, d.muda); c.s.bots.length = d.total; for (const [i, b] of Object.entries(d.cidades)) c.s.bots[i] = b }
      if (d?.vista) c.vista = d.vista
      return { status: r.status, d, tamanho: texto.length, r }
    },
    entrar: () => c.pede('/entrar', {}),
    estado: (cab) => c.pede('/state', undefined, cab),
    ordem: (type, payload, mais = {}) => ({ commandId: crypto.randomUUID(), worldId: 'vale-01', expectedVersion: c.s.v, type, payload, ...mais }),
    async manda(type, payload, mais) { const x = await c.pede('/command', c.ordem(type, payload, mais)); return x.d.r || x.d },
    ouvir(origem = 'https://game.invalid', tk = c.token) {
      const ws = new WebSocket('ws://127.0.0.1:' + c.porta + '/events', { origin: origem }), m = []
      ws.on('open', () => ws.send(tk)); ws.on('message', (x) => m.push(JSON.parse(x))); ws.on('error', () => {})
      const fim = new Promise((r) => ws.on('close', (cod) => r(cod)))
      return { ws, m, fim }
    },
  }
  return c
}

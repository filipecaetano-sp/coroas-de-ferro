'use strict'
// Supabase Auth de verdade (binário `gotrue`), com caixa de correio e provedor externo falsos, no mesmo desenho do projeto real:
// ES256, PKCE, confirmação de e-mail, senha de 12, código de 8 números. GOTRUE aponta para o binário e GOTRUE_MIGRACOES para as migrações dele.
const crypto = require('node:crypto'), http = require('node:http'), net = require('node:net'), fs = require('node:fs'), path = require('node:path'), { spawn, execFileSync } = require('node:child_process'), { Client } = require('pg'), B = require('./base.cjs')
const BIN = process.env.GOTRUE, MIG = process.env.GOTRUE_MIGRACOES
exports.disponivel = !!(BIN && fs.existsSync(BIN) && MIG)
const ouvir = (s) => new Promise((ok) => s.listen(0, '127.0.0.1', () => ok(s.address().port)))
const livre = async () => { const s = net.createServer(), p = await ouvir(s); await new Promise((r) => s.close(r)); return p }

exports.novoAuth = async function ({ retornos = ['coroasdeferro://auth/callback'] } = {}) {
  const banco = await B.novoBanco(true), porta = await livre(), cartas = [], pessoas = { atual: null }
  await banco.dono.query(`do $$ begin if not exists (select 1 from pg_roles where rolname='supabase_auth_admin') then create role supabase_auth_admin noinherit createrole login password 'root'; end if;
    if not exists (select 1 from pg_roles where rolname='postgres_supabase') then create role postgres_supabase login createrole createdb bypassrls password 'x'; end if;
    if not exists (select 1 from pg_roles where rolname='postgres') then create role postgres; end if; end $$;
    create schema auth authorization supabase_auth_admin; grant create on database ${banco.nome} to supabase_auth_admin, postgres_supabase; grant create, usage on schema public to postgres_supabase; alter role supabase_auth_admin set search_path='auth'`)
  // correio
  const smtp = net.createServer((c) => {
    let dados = null, resto = ''
    c.write('220 teste\r\n'); c.on('error', () => {})
    c.on('data', (b) => { resto += b; for (let i; (i = resto.indexOf('\r\n')) >= 0;) { const l = resto.slice(0, i); resto = resto.slice(i + 2)
      if (dados !== null) { if (l === '.') { cartas.push(dados.replace(/=\n/g, '').replace(/=3D/g, '=')); dados = null; c.write('250 ok\r\n') } else dados += l + '\n'; continue }
      if (/^(EHLO|HELO)/i.test(l)) c.write('250 teste\r\n'); else if (/^DATA/i.test(l)) { dados = ''; c.write('354 vai\r\n') } else if (/^QUIT/i.test(l)) c.end('221 fim\r\n'); else c.write('250 ok\r\n') } })
  })
  const portaSmtp = await ouvir(smtp)
  // Provedor externo: página de escolha de conta que devolve o código, como o Google.
  const externo = http.createServer((q, r) => {
    const u = new URL(q.url, 'http://x')
    if (u.pathname.endsWith('/auth')) { const v = new URL(u.searchParams.get('redirect_uri')); v.searchParams.set('code', 'externo'); v.searchParams.set('state', u.searchParams.get('state')); r.setHeader('Content-Type', 'text/html'); return r.end('<title>Contas</title><a id="escolher" href="' + v.href.replace(/&/g, '&amp;') + '">Escolher conta</a><a id="negar" href="' + v.href.replace(/code=externo/, 'error=access_denied').replace(/&/g, '&amp;') + '">Cancelar</a>') }
    r.setHeader('Content-Type', 'application/json')
    if (u.pathname.endsWith('/token')) return r.end('{"access_token":"x","token_type":"bearer","expires_in":300}')
    r.end(JSON.stringify({ sub: crypto.createHash('sha1').update(pessoas.atual).digest('hex'), email: pessoas.atual, email_verified: true, name: 'Pessoa' }))
  })
  const portaExterno = await ouvir(externo)
  // Portão: o mesmo papel do Supabase na frente do Auth e da Data API.
  const portao = http.createServer(async (q, r) => {
    const u = new URL(q.url, 'http://x')
    r.setHeader('Access-Control-Allow-Origin', '*'); r.setHeader('Access-Control-Allow-Headers', 'authorization,apikey,content-type'); r.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT')
    if (q.method === 'OPTIONS') return r.writeHead(204).end()
    if (u.pathname.startsWith('/modelo/')) return r.end(fs.readFileSync(path.join(__dirname, '../../supabase/templates', path.basename(u.pathname))))
    if (u.pathname === '/rest/v1/reinos_publicos') { const c = new Client(banco.urlDono); await c.connect(); await c.query('set role anon'); const l = (await c.query('select id,nome,url,estado,ambiente,versao_minima from public.reinos_publicos').catch(() => ({ rows: [] }))).rows; await c.end(); r.setHeader('Content-Type', 'application/json'); return r.end(JSON.stringify(exports.reinos || l)) }
    const rota = q.url.replace(/^\/auth\/v1/, '').replace('provider=google', 'provider=keycloak'), corpo = []; for await (const p of q) corpo.push(p)
    const p = http.request({ host: '127.0.0.1', port: porta, path: rota, method: q.method, headers: q.headers }, (x) => { const h = { ...x.headers }; for (const k in h) if (k.startsWith('access-control')) delete h[k]; r.writeHead(x.statusCode, h); x.pipe(r) }); p.on('error', () => r.destroy()); p.end(Buffer.concat(corpo))
  })
  const portaPortao = await ouvir(portao), url = 'http://127.0.0.1:' + portaPortao, chave = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey.export({ format: 'jwk' })
  const urlAuth = new URL(banco.urlDono); urlAuth.username = 'supabase_auth_admin'; urlAuth.password = 'root'
  const env = { PATH: process.env.PATH, GOTRUE_JWT_SECRET: 'so-de-teste-so-de-teste-so-de-teste', GOTRUE_JWT_KEYS: JSON.stringify([{ ...chave, alg: 'ES256', kid: crypto.randomUUID(), key_ops: ['sign', 'verify'] }]), GOTRUE_JWT_ISSUER: url + '/auth/v1', GOTRUE_JWT_EXP: '3600', GOTRUE_JWT_AUD: 'authenticated', GOTRUE_JWT_DEFAULT_GROUP_NAME: 'authenticated', GOTRUE_JWT_VALIDMETHODS: 'ES256,HS256',
    GOTRUE_DB_DRIVER: 'postgres', DB_NAMESPACE: 'auth', DATABASE_URL: urlAuth.href + '?sslmode=disable', GOTRUE_DB_MIGRATIONS_PATH: MIG, API_EXTERNAL_URL: url + '/auth/v1', GOTRUE_API_HOST: '127.0.0.1', PORT: String(porta), GOTRUE_SITE_URL: 'http://localhost:3000', GOTRUE_URI_ALLOW_LIST: retornos.join(','), GOTRUE_LOG_LEVEL: 'error',
    GOTRUE_SMTP_HOST: '127.0.0.1', GOTRUE_SMTP_PORT: String(portaSmtp), GOTRUE_SMTP_MAX_FREQUENCY: '1s', GOTRUE_SMTP_ADMIN_EMAIL: 'jogo@exemplo.invalid', GOTRUE_MAILER_AUTOCONFIRM: 'false', GOTRUE_MAILER_OTP_LENGTH: '8', GOTRUE_MAILER_OTP_EXP: '600', GOTRUE_PASSWORD_MIN_LENGTH: '12',
    GOTRUE_MAILER_URLPATHS_CONFIRMATION: '/auth/v1/verify', GOTRUE_MAILER_URLPATHS_RECOVERY: '/auth/v1/verify', GOTRUE_MAILER_TEMPLATES_CONFIRMATION: url + '/modelo/confirmacao.html', GOTRUE_MAILER_TEMPLATES_RECOVERY: url + '/modelo/recuperacao.html',
    GOTRUE_EXTERNAL_EMAIL_ENABLED: 'true', GOTRUE_EXTERNAL_ANONYMOUS_USERS_ENABLED: 'false', GOTRUE_EXTERNAL_KEYCLOAK_ENABLED: 'true', GOTRUE_EXTERNAL_KEYCLOAK_CLIENT_ID: 'x', GOTRUE_EXTERNAL_KEYCLOAK_SECRET: 'x', GOTRUE_EXTERNAL_KEYCLOAK_REDIRECT_URI: url + '/auth/v1/callback', GOTRUE_EXTERNAL_KEYCLOAK_URL: 'http://127.0.0.1:' + portaExterno, GOTRUE_SECURITY_REFRESH_TOKEN_ROTATION_ENABLED: 'true', GOTRUE_SECURITY_REFRESH_TOKEN_REUSE_INTERVAL: '10', GOTRUE_RATE_LIMIT_EMAIL_SENT: '1000' }
  execFileSync(BIN, ['migrate'], { env, cwd: path.dirname(MIG), stdio: ['ignore', 'ignore', 'pipe'] })
  // A migração do jogo entra com os poderes que o `postgres` do Supabase tem: sem superusuário, dono só do que cria.
  await banco.dono.query('grant usage on schema auth to postgres_supabase; grant select, insert, update, delete, references on all tables in schema auth to postgres_supabase')
  const urlSb = new URL(banco.urlDono); urlSb.username = 'postgres_supabase'; urlSb.password = 'x'
  await banco.dono.query('do $$ begin if exists (select 1 from pg_roles where rolname=\'coroas_servidor\') then grant coroas_servidor to postgres_supabase with admin option; end if; end $$')
  const sb = new Client(urlSb.href); await sb.connect(); for (const f of fs.readdirSync(B.migracoes).sort()) await sb.query(fs.readFileSync(path.join(B.migracoes, f), 'utf8')); await sb.end()
  await banco.dono.query("alter role coroas_servidor login password 'so-de-teste'")
  const filho = spawn(BIN, ['serve'], { env, cwd: path.dirname(MIG), stdio: ['ignore', process.env.VERBOSO ? 'inherit' : 'ignore', 'inherit'] })
  for (let i = 0; ; i++) { try { if ((await fetch(url + '/auth/v1/health')).ok) break } catch {} if (i > 60) throw Error('Auth não subiu'); await B.espera(100) }
  return { url, banco, cartas, pessoas,
    async carta(antes) { for (let i = 0; i < 60; i++) { if (cartas.length > antes) { const t = cartas.at(-1); return { codigo: />(\d{8})</.exec(t)?.[1], endereco: /href="([^"]+)"/.exec(t)?.[1].replace(/&amp;/g, '&') } } await B.espera(50) } throw Error('nenhuma carta') },
    async fechar() { filho.kill(); smtp.close(); externo.close(); portao.close(); portao.closeAllConnections(); externo.closeAllConnections(); await banco.largar() } }
}

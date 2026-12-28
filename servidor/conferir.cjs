'use strict'
// Confere a instalação e diz, em linguagem simples, o que falta. Uso: node servidor/conferir.cjs (com as variáveis do servidor no ambiente)
const { X509Certificate } = require('node:crypto'), fs = require('node:fs')
module.exports = async function conferir(env = process.env, diz = console.log) {
  let ruim = 0, cfg
  const bom = (t) => diz('[certo]  ' + t), falta = (t) => { ruim++; diz('[falta]  ' + t) }
  try { cfg = require('./config.cjs')(env); bom('Configuração lida: ' + cfg.reino + ' (' + cfg.ambiente + '), até ' + cfg.vagas + ' cidades de jogadores.') } catch (e) { falta(e.message); return 1 }
  if (cfg.bancoCa) try { bom('Certificado do banco: ' + new X509Certificate(fs.readFileSync(cfg.bancoCa)).subject.split('CN=').at(-1)) } catch { falta('O arquivo de BANCO_CA não abriu.') }
  try {
    const r = await fetch(cfg.supabase + '/auth/v1/.well-known/jwks.json', { headers: cfg.chavePublica ? { apikey: cfg.chavePublica } : {}, signal: AbortSignal.timeout(10000) }), k = (await r.json()).keys || []
    if (k.some((x) => ['ES256', 'RS256', 'EdDSA'].includes(x.alg))) bom('Supabase Auth responde e assina com ' + k.map((x) => x.alg).join(', ') + '.')
    else if (cfg.chavePublica) bom('Supabase Auth responde. O projeto ainda usa a assinatura antiga: funciona, mas cada entrada consulta o Supabase. Para melhorar: Project Settings, JWT Keys, migrar para chaves assimétricas.')
    else falta('O projeto usa a assinatura antiga e falta SUPABASE_CHAVE_PUBLICA.')
  } catch { falta('O Supabase Auth não respondeu em ' + cfg.supabase + '. Confira SUPABASE_URL e a internet do servidor.') }
  const { Client } = require('pg'), local = /@(127\.0\.0\.1|localhost)[:/]/.test(cfg.banco)
  const c = new Client({ connectionString: cfg.banco, connectionTimeoutMillis: 10000, ...(local ? {} : { ssl: { rejectUnauthorized: true, ...(cfg.bancoCa ? { ca: fs.readFileSync(cfg.bancoCa, 'utf8') } : {}) } }) })
  try {
    await c.connect(); bom('Banco de dados conectado.')
    const t = (await c.query("select to_regprocedure('jogo.gravar(text,uuid,bigint,uuid,json)') is not null g, has_schema_privilege(current_user,'jogo','usage') u, current_user eu, (select rolsuper from pg_roles where rolname=current_user) s")).rows[0]
    if (!t.g) falta('As tabelas do jogo ainda não existem: aplique os arquivos de supabase/migrations.')
    else if (!t.u) falta('O usuário ' + t.eu + ' não alcança as tabelas do jogo.')
    else bom('Tabelas do jogo no lugar.')
    if (t.eu !== 'coroas_servidor') falta('O servidor deve usar o usuário coroas_servidor, e não ' + t.eu + ', que tem poderes demais.')
    if (t.g && t.u) { const r = (await c.query('select ambiente,rev,escritor is not null e,gravado_em from jogo.reinos where id=$1', [cfg.reino])).rows[0]; if (r && r.ambiente !== cfg.ambiente) falta('O reino ' + cfg.reino + ' já existe como ' + r.ambiente + '.'); else bom(r ? 'Reino já criado, revisão ' + r.rev + '.' : 'O reino será criado na primeira partida do servidor.') }
  } catch (e) {
    falta(e.code === '28P01' || /password|SASL/i.test(e.message) ? 'A senha do banco não confere. Repita o passo da senha do coroas_servidor.' : /self.signed|certificate/i.test(e.message) ? 'O certificado do banco não foi reconhecido. Confira BANCO_CA.' : 'O banco não respondeu (' + (e.code || e.message).slice(0, 80) + '). Confira BANCO_URL: use o endereço do Session pooler.')
  } finally { await c.end().catch(() => {}) }
  if (cfg.publica.startsWith('https:')) try { const r = await fetch(cfg.publica + '/saude', { signal: AbortSignal.timeout(10000) }); r.ok ? bom('O endereço público responde com cadeado: ' + cfg.publica) : falta('O endereço público respondeu ' + r.status + '. O serviço está ligado?') } catch { falta('O endereço público ainda não responde. Confira o DNS, as portas 80 e 443 e se o serviço está ligado.') }
  else falta('Falta URL_PUBLICA: sem ela o aplicativo não encontra o reino.')
  return ruim
}
if (require.main === module) module.exports().then((n) => { console.log(n ? '\n' + n + ' ponto(s) para resolver.' : '\nTudo certo.'); process.exit(n ? 1 : 0) })

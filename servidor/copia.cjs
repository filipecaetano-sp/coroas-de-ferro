'use strict'
// Cópia de segurança do esquema `jogo` e restauração. Não depende da versão do pg_dump instalado.
//   node servidor/copia.cjs gravar <pasta> [dias]      com BANCO_URL e BANCO_SENHA do servidor
//   node servidor/copia.cjs conferir <arquivo>
//   node servidor/copia.cjs restaurar <arquivo> [--substituir] [--aceitar-contas-ausentes]   com RESTAURAR_URL do dono do banco
// A identidade (e-mail, Google) mora no Supabase Auth e não entra aqui: a cópia guarda só o identificador da conta.
const fs = require('node:fs'), path = require('node:path'), zlib = require('node:zlib'), readline = require('node:readline'), { pipeline } = require('node:stream/promises'), { Readable } = require('node:stream'), { Client } = require('pg')
// Ordem das dependências entre as tabelas.
const TABELAS = ['contas', 'papeis', 'banimentos', 'sessoes_encerradas', 'reinos', 'vagas', 'entidades', 'cidades', 'recibos', 'operacoes', 'fluxos', 'mensagens', 'envios', 'fotos', 'vinculos', 'denuncias', 'auditoria',
  // Da migração da central. Cópia de um banco sem ela sai com estas vazias.
  ...['atividade', 'feedbacks', 'feedback_imagens', 'pesquisas', 'advertencias', 'avisos', 'ajustes', 'falhas']]
const liga = async (url, ca) => { const c = new Client({ connectionString: url, ...(/@(127\.0\.0\.1|localhost)[:/]/.test(url) ? {} : { ssl: { rejectUnauthorized: true, ...(ca ? { ca: fs.readFileSync(ca, 'utf8') } : {}) } }) }); await c.connect(); return c }

async function gravar({ url, ca, pasta, dias = 14, agora = new Date() }) {
  const c = await liga(url, ca)
  fs.mkdirSync(pasta, { recursive: true, mode: 0o700 })
  const nome = path.join(pasta, 'coroas-' + agora.toISOString().slice(0, 19).replace(/[:T]/g, '-') + '.jsonl.gz'), parcial = nome + '.parcial', contagem = {}
  try {
    // Uma fotografia só: todas as tabelas no mesmo instante, sem travar o jogo.
    await c.query('begin isolation level repeatable read read only')
    const existem = (await c.query("select relname from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='jogo' and relkind='r'")).rows.map((r) => r.relname), nova = existem.find((t) => !TABELAS.includes(t))
    if (nova) throw Error('Tabela fora da cópia: ' + nova)
    async function* linhas() {
      yield JSON.stringify({ formato: 1, em: agora.toISOString() }) + '\n'
      for (const t of TABELAS) {
        if (!existem.includes(t)) { contagem[t] = 0; continue }
        await c.query(`declare x cursor for select row_to_json(linha_)::text l from jogo.${t} linha_`); contagem[t] = 0
        for (;;) { const r = (await c.query('fetch 500 from x')).rows; if (!r.length) break; for (const { l } of r) { contagem[t]++; yield t + '\t' + l + '\n' } }
        await c.query('close x')
      }
      yield 'fim\t' + JSON.stringify(contagem) + '\n'
    }
    await pipeline(Readable.from(linhas()), zlib.createGzip({ level: 6 }), fs.createWriteStream(parcial, { mode: 0o600 }))
    await c.query('commit')
  } catch (e) { fs.rmSync(parcial, { force: true }); throw e } finally { await c.end() }
  await conferir(parcial)
  fs.renameSync(parcial, nome)
  // Só apaga as antigas depois de a nova estar conferida.
  for (const f of fs.readdirSync(pasta)) if (/^coroas-[\d-]{19}\.jsonl\.gz$/.test(f) && agora - fs.statSync(path.join(pasta, f)).mtime > dias * 86400000) fs.rmSync(path.join(pasta, f))
  return { arquivo: nome, contagem }
}
async function* ler(arquivo) {
  for await (const l of readline.createInterface({ input: fs.createReadStream(arquivo).pipe(zlib.createGunzip()), crlfDelay: Infinity })) yield l
}
async function conferir(arquivo) {
  let n = 0, fim = null; const vistas = {}
  for await (const l of ler(arquivo)) {
    if (!n++) { if (JSON.parse(l).formato !== 1) throw Error('Formato desconhecido'); continue }
    const i = l.indexOf('\t'), t = l.slice(0, i)
    if (t === 'fim') fim = JSON.parse(l.slice(i + 1)); else { if (!TABELAS.includes(t)) throw Error('Tabela desconhecida'); vistas[t] = (vistas[t] || 0) + 1 }
  }
  if (!fim || TABELAS.some((t) => (vistas[t] || 0) !== (fim[t] || 0))) throw Error('Cópia incompleta')
  return fim
}
async function restaurar({ url, ca, arquivo, substituir, aceitarAusentes }) {
  const contagem = await conferir(arquivo), c = await liga(url, ca)
  try {
    await c.query('begin')
    // Um relato pode apontar para outro que ainda vem na cópia.
    await c.query('set constraints all deferred')
    const tabelas = (await c.query("select relname from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='jogo' and relkind='r'")).rows.map((r) => r.relname)
    if (TABELAS.some((t) => contagem[t] && !tabelas.includes(t))) throw Error('Aplique antes todos os arquivos de supabase/migrations neste banco.')
    if (Number((await c.query('select count(*) n from jogo.reinos')).rows[0].n)) {
      if (!substituir) throw Error('O banco já tem um reino. Para trocar tudo pela cópia, repita com --substituir.')
      await c.query('truncate ' + tabelas.map((t) => 'jogo.' + t).join(',') + ' cascade')
    }
    let ausentes = 0, lote = [], atual = null
    const despeja = async () => {
      if (!lote.length) return
      const t = atual, dados = '[' + lote.join(',') + ']'; lote = []
      const fonte = `json_populate_recordset(null::jogo.${t}, $1::json) x`
      if (t === 'contas') { const r = await c.query(`insert into jogo.contas select x.* from ${fonte} where exists (select 1 from auth.users u where u.id=x.id)`, [dados]); ausentes += JSON.parse(dados).length - r.rowCount }
      else if (['papeis', 'banimentos', 'atividade', 'feedbacks', 'pesquisas', 'advertencias'].includes(t)) await c.query(`insert into jogo.${t} overriding system value select x.* from ${fonte} where exists (select 1 from jogo.contas u where u.id=x.conta)`, [dados])
      else if (t === 'feedback_imagens') await c.query(`insert into jogo.feedback_imagens select x.* from ${fonte} where exists (select 1 from jogo.feedbacks f where f.id=x.feedback)`, [dados])
      else if (t === 'vagas') await c.query(`insert into jogo.vagas select x.reino,x.vaga,(select id from jogo.contas u where u.id=x.conta),x.criada_em,x.encerrada_em from ${fonte}`, [dados])
      else await c.query(`insert into jogo.${t} overriding system value select x.* from ${fonte}`, [dados])
    }
    let primeira = true, tamanho = 0
    for await (const l of ler(arquivo)) {
      if (primeira) { primeira = false; continue }
      const i = l.indexOf('\t'), t = l.slice(0, i)
      if (t === 'fim') break
      if (t !== atual || lote.length >= 500 || tamanho > 4e6) { await despeja(); atual = t; tamanho = 0 }
      lote.push(l.slice(i + 1)); tamanho += l.length
    }
    await despeja()
    if (ausentes && !aceitarAusentes) throw Error(ausentes + ' conta(s) da cópia não existem neste projeto do Supabase. As cidades delas ficariam sem dono e seriam desocupadas. Restaure antes a identidade, ou repita com --aceitar-contas-ausentes.')
    for (const [t, k] of [['banimentos', 'id'], ['operacoes', 'n'], ['auditoria', 'n'], ...['feedbacks', 'advertencias', 'avisos'].filter((t) => tabelas.includes(t)).map((t) => [t, 'id'])]) await c.query(`select setval(pg_get_serial_sequence('jogo.${t}','${k}'), coalesce((select max(${k}) from jogo.${t}),0)+1, false)`)
    // Quem estiver ligado perde o direito de gravar: o servidor precisa partir de novo, já da cópia.
    await c.query('update jogo.reinos set escritor=null')
    await c.query('commit')
    return { contagem, ausentes }
  } catch (e) { await c.query('rollback').catch(() => {}); throw e } finally { await c.end() }
}
module.exports = { gravar, conferir, restaurar, TABELAS }
if (require.main === module) {
  const { conexao, certificado } = require('./config.cjs'), [op, alvo, ...resto] = process.argv.slice(2), env = process.env, precisa = (v) => { if (!env[v]) throw Error('Falta ' + v); return env[v] }
  const faz = { gravar: async () => gravar({ url: conexao(env), ca: certificado(env, env.BANCO_URL), pasta: alvo, dias: Number(resto[0] || 14) }), conferir: async () => conferir(alvo),
    restaurar: async () => restaurar({ url: precisa('RESTAURAR_URL'), ca: certificado(env, env.RESTAURAR_URL), arquivo: alvo, substituir: resto.includes('--substituir'), aceitarAusentes: resto.includes('--aceitar-contas-ausentes') }) }[op]
  if (!faz || !alvo) { console.error('Uso: copia.cjs gravar <pasta> [dias] | conferir <arquivo> | restaurar <arquivo> [--substituir]'); process.exit(2) }
  faz().then((r) => console.log(JSON.stringify(r)), (e) => { console.error('FALHOU: ' + e.message); process.exit(1) })
}

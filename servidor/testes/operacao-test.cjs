'use strict'
// Operação: senha SCRAM, conferência da instalação, processo real (partida, SIGTERM, queda), cópia e restauração.
const assert = require('node:assert/strict'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { spawn } = require('node:child_process'), { Client } = require('pg')
const B = require('./base.cjs'), copia = require('../copia.cjs'), conferir = require('../conferir.cjs')
const passo = (t) => console.log('ok ·', t)
;(async () => {
  const b = await B.novoBanco(), em = await B.novoEmissor(b.dono), pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'coroas-copia-')); let p
  const env = { SUPABASE_URL: em.url, BANCO_URL: b.url, PORTA: '0', REINO_NOME: 'Reino de teste' }
  const liga = (mais = {}) => new Promise((ok, no) => { const f = spawn(process.execPath, ['--no-warnings', path.join(__dirname, '../principal.cjs')], { env: { PATH: process.env.PATH, ...env, ...mais } }); let t = '', erro = ''; f.fim = new Promise((r) => f.on('exit', (c, s) => r(c ?? s))); f.stdout.on('data', (d) => { t += d; const l = t.split('\n').find((x) => x.includes('"atendendo"')); if (l) ok(Object.assign(f, { porta: JSON.parse(l).porta })) }); f.stderr.on('data', (d) => (erro += d)); f.fim.then((c) => no(Object.assign(Error('saiu ' + c + ' ' + erro), { codigo: c }))) })
  try {
    // senha
    const s = require('../senha.cjs')(); assert(!s.sql.includes(s.senha)); await b.dono.query('create role coroas_scram login'); try {
      await b.dono.query(s.sql.replace('coroas_servidor', 'coroas_scram')); assert.equal((await b.dono.query("select rolpassword p from pg_authid where rolname='coroas_scram'")).rows[0].p, /'(.*)'/.exec(s.sql)[1])
      const [, voltas, sal, guardada] = /\$(\d+):([^$]+)\$([^:]+):/.exec(s.sql); assert.equal(Number(voltas), 4096); assert.equal(Buffer.from(sal, 'base64').length, 16); assert.equal(Buffer.from(guardada, 'base64').length, 32)
    } finally { await b.dono.query('drop role coroas_scram') } passo('senha do servidor aceita pelo PostgreSQL já em resumo SCRAM')
    // conferência
    const falas = []; assert.equal(await conferir(env, (t) => falas.push(t)), 1, falas.join('\n')); assert(falas.some((t) => t.includes('Falta URL_PUBLICA'))); assert(falas.some((t) => t.includes('Tabelas do jogo no lugar')))
    falas.length = 0; assert(await conferir({ ...env, BANCO_URL: b.urlDono }, (t) => falas.push(t)) >= 2); assert(falas.some((t) => t.includes('poderes demais'))); assert.equal(await conferir({}, () => {}), 1); passo('conferência aponta o que falta em linguagem simples')
    // processo
    await assert.rejects(liga({ BANCO_URL: '' }), (e) => e.codigo === 1); p = await liga(); const eu = await em.pessoa(), c = B.cliente(p.porta, eu.token); await c.entrar(); await c.estado(); assert.equal((await c.manda('perfil', { op: 'editar', nome: 'Isaura', faixa: 'adulto' })).error, undefined); await c.pede('/chat/enviar', { canal: 'global', texto: 'Antes da queda', cid: 'a1' })
    p.kill('SIGKILL'); await p.fim; p = await liga(); c.religar(p.porta); await c.estado(); assert.equal(c.s.perfil.nome, 'Isaura'); p.kill('SIGTERM'); assert.equal(await p.fim, 0); passo('processo: configuração incompleta não parte, morte súbita não perde nada, SIGTERM encerra limpo')
    p = await liga(); const outro = await liga(); c.religar(p.porta); await c.estado(); await c.pede('/command', c.ordem('fav', { p: [1, 2] })).catch(() => {}); assert.equal(await p.fim, 75, 'o antigo sai com o código que o systemd não religa'); p = outro; passo('segundo servidor assume e o primeiro sai com código 75')
    // cópia
    const foto = async () => { const o = {}; for (const t of copia.TABELAS) o[t] = (await b.dono.query(`select row_to_json(linha_)::text l from jogo.${t} linha_`)).rows.map((r) => r.l).sort(); return o }
    p.kill('SIGTERM'); await p.fim; p = null; const { arquivo, contagem } = await copia.gravar({ url: b.url, pasta }), antes = await foto(); assert(contagem.entidades > 20 && contagem.mensagens === 1 && contagem.vagas === 1); assert.equal(fs.statSync(arquivo).mode & 0o777, 0o600)
    const conteudo = require('node:zlib').gunzipSync(fs.readFileSync(arquivo)).toString(); assert(!conteudo.includes('@exemplo.invalid'), 'a cópia não leva e-mail')
    const truncada = path.join(pasta, 'ruim.gz'); fs.writeFileSync(truncada, require('node:zlib').gzipSync(conteudo.split('\n').slice(0, -3).join('\n'))); await assert.rejects(copia.conferir(truncada), /incompleta/)
    await assert.rejects(copia.restaurar({ url: b.urlDono, arquivo }), /--substituir/); await b.dono.query("update jogo.entidades set corpo='{}'"); await copia.restaurar({ url: b.urlDono, arquivo, substituir: true })
    const depois = await foto(); for (const t of copia.TABELAS) if (t !== 'reinos') assert.deepEqual(depois[t], antes[t], t); p = await liga(); c.religar(p.porta); await c.estado(); assert.equal(c.s.perfil.nome, 'Isaura'); assert.deepEqual((await c.pede('/chat/ler?canal=global&desde=0')).d.msgs.map((m) => m.texto), ['Antes da queda']); p.kill('SIGTERM'); await p.fim; p = null
    await b.dono.query('delete from auth.users'); await assert.rejects(copia.restaurar({ url: b.urlDono, arquivo, substituir: true }), /não existem neste projeto/); assert.equal((await b.dono.query('select count(*)::int n from jogo.reinos')).rows[0].n, 1, 'restauração recusada não apaga nada')
    const velha = path.join(pasta, 'coroas-2020-01-01-00-00-00.jsonl.gz'); fs.writeFileSync(velha, 'x'); fs.utimesSync(velha, 1, 1); await copia.gravar({ url: b.url, pasta }); assert(!fs.existsSync(velha)); passo('cópia conferida, restauração idêntica em todas as tabelas, cópia truncada e contas ausentes recusadas')
    console.log('operação do servidor OK')
  } finally { p?.kill('SIGKILL'); em.fechar(); await b.largar(); fs.rmSync(pasta, { recursive: true, force: true }) }
})().catch((e) => { console.error(e); process.exit(1) })

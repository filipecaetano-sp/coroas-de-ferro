'use strict'
// Migração e regras do próprio PostgreSQL: quem lê, quem escreve, lote repetido, escritor antigo, cidade repetida, exclusão e auditoria.
const assert = require('node:assert/strict'), crypto = require('node:crypto'), { Client } = require('pg'), { novoBanco } = require('./base.cjs')
const u = () => crypto.randomUUID()
;(async () => {
  const b = await novoBanco(), srv = new Client(b.url)
  try {
    await srv.connect()
    const nega = (c, sql, v, cod) => assert.rejects(c.query(sql, v), (e) => { assert.equal(e.code, cod, sql + ' → ' + e.message); return true })
    // aplicativo (anon e authenticated) não enxerga nada do jogo
    const objetos = (await b.dono.query("select c.relname, c.relkind, c.relrowsecurity from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='jogo' and c.relkind in ('r','v')")).rows
    assert(objetos.length > 25); assert(objetos.filter((o) => o.relkind === 'r').every((o) => o.relrowsecurity), 'toda tabela tem RLS')
    for (const papel of ['anon', 'authenticated']) {
      await b.dono.query('set role ' + papel)
      for (const o of objetos) await nega(b.dono, 'select * from jogo.' + o.relname, [], '42501')
      await nega(b.dono, 'select jogo.gravar($1,$2,0,$2,$3)', ['reino-teste', u(), '{}'], '42501')
      await nega(b.dono, 'select jogo.apagar_identidade($1)', [u()], '42501')
      await nega(b.dono, 'select jogo.abrir_conta($1)', [u()], '42501')
      await nega(b.dono, "insert into public.reinos_publicos values('reino-x','Falso','https://mal.example','aberto','teste')", [], '42501')
      assert.equal((await b.dono.query('select * from public.reinos_publicos')).rows.length, 0)
      await b.dono.query('reset role')
    }
    const funcoes = (await b.dono.query("select p.proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='jogo' and (has_function_privilege('anon',p.oid,'execute') or has_function_privilege('authenticated',p.oid,'execute'))")).rows
    assert.deepEqual(funcoes, [])
    // servidor: grava, mas não concede papel, não apaga auditoria, não lê auth
    const A = u(), B = u(), R = 'reino-teste', assumir = (e) => srv.query('select jogo.assumir($1,$2,$3,$4,$5) rev', [R, 'Reino de teste', 'teste', e, 'r1']).then((x) => x.rows[0].rev)
    const grava = (e, de, lote, carga) => srv.query('select jogo.gravar($1,$2,$3,$4,$5) ok', [R, e, de, lote, JSON.stringify(carga)]).then((x) => x.rows[0].ok)
    assert.equal(await assumir(A), '0')
    const lote = u(), carga = { rev: 1, entidades: [{ id: 'player:0', tipo: 'player', dono: 0, corpo: { z: 1, a: [2] } }], cidades: [{ vaga: 0, x: 5, y: 6, castelo: 3, poder: 10, alianca: -1, humana: false }], recibos: [{ vaga: 13, comando: 'c1', resumo: 'x', resposta: { version: 1 } }], fluxos: [{ dia: 1, causa: 'build', m: -5, c: 0, p: 0, f: 0 }], operacoes: [{ t: 1, vaga: 13, comando: 'c1', tipo: 'build', resultado: 'OK' }] }
    assert.equal(await grava(A, 0, lote, carga), true)
    assert.equal(await grava(A, 0, lote, carga), false, 'mesmo lote não entra duas vezes')
    assert.equal((await srv.query('select madeira from jogo.fluxos')).rows[0].madeira, '-5')
    assert.equal((await srv.query('select corpo::text c from jogo.entidades')).rows[0].c, '{"z":1,"a":[2]}', 'ordem das chaves preservada')
    await nega(srv, 'select jogo.gravar($1,$2,0,$3,$4)', [R, A, u(), '{"rev":1}'], 'CF001')
    // duas cidades na mesma casa: o lote inteiro volta
    await nega(srv, 'select jogo.gravar($1,$2,1,$3,$4)', [R, A, u(), JSON.stringify({ rev: 2, entidades: [{ id: 'x', tipo: 'x', dono: 1, corpo: {} }], cidades: [{ vaga: 1, x: 5, y: 6, castelo: 3, poder: 10, alianca: -1, humana: false }] })], '23505')
    assert.equal((await srv.query("select count(*) n from jogo.entidades where id='x'")).rows[0].n, '0')
    assert.equal((await srv.query('select rev from jogo.reinos')).rows[0].rev, '1')
    // troca de escritor: o antigo perde
    assert.equal(await assumir(B), '1')
    await nega(srv, 'select jogo.gravar($1,$2,1,$3,$4)', [R, A, u(), '{"rev":2}'], 'CF001')
    assert.equal(await grava(B, 1, u(), { rev: 2, removidas: ['player:0'] }), true)
    await nega(srv, 'select jogo.gravar($1,$2,2,$3,$4)', [R, B, u(), '{"rev":1}'], 'CF002')
    await nega(srv, "select jogo.assumir('reino-teste','Reino','oficial',$1,'r1')", [u()], 'CF003')
    // contas
    const novo = async (conf, anon = false) => { const id = u(); await b.dono.query('insert into auth.users values($1,$2,$3,$4)', [id, 'a@exemplo.invalid', conf ? new Date() : null, anon]); return id }
    const abre = (id) => srv.query('select jogo.abrir_conta($1) ok', [id]).then((x) => x.rows[0].ok), c1 = await novo(true)
    assert.equal(await abre(c1), true); assert.equal(await abre(c1), true); assert.equal(await abre(await novo(false)), false, 'sem confirmar o e-mail não entra'); assert.equal(await abre(await novo(true, true)), false); assert.equal(await abre(u()), false)
    await nega(srv, 'select * from auth.users', [], '42501')
    await nega(srv, "insert into jogo.papeis values($1,'administrador')", [c1], '42501')
    await nega(srv, 'insert into jogo.contas(id) values($1)', [u()], '42501')
    await nega(srv, 'delete from jogo.contas', [], '42501')
    await nega(srv, 'delete from jogo.auditoria', [], '42501')
    await nega(b.dono, 'delete from jogo.auditoria', [], '42501')
    await nega(b.dono, "update jogo.auditoria set acao='x'", [], '42501')
    // vaga e exclusão
    await grava(B, 2, u(), { rev: 3, vagas: [{ vaga: 13, conta: c1 }] })
    await nega(srv, 'select jogo.gravar($1,$2,3,$3,$4)', [R, B, u(), JSON.stringify({ rev: 4, vagas: [{ vaga: 14, conta: c1 }] })], '23505')
    assert.equal((await srv.query('select jogo.apagar_identidade($1) ok', [c1])).rows[0].ok, false, 'sem pedido não apaga')
    await srv.query('update jogo.contas set exclusao_pedida_em=now() where id=$1', [c1])
    await grava(B, 3, u(), { rev: 4, encerradas: [13] })
    assert.equal((await srv.query('select jogo.apagar_identidade($1) ok', [c1])).rows[0].ok, true)
    assert.equal((await b.dono.query('select count(*) n from auth.users where id=$1', [c1])).rows[0].n, '0'); assert.equal((await srv.query('select count(*) n from jogo.contas where id=$1', [c1])).rows[0].n, '0')
    await srv.query('select jogo.podar($1)', [R])
    for (const v of objetos.filter((o) => o.relkind === 'v')) await srv.query('select * from jogo.' + v.relname)
    console.log('banco online OK: ' + objetos.length + ' objetos fechados ao aplicativo, lote único, escritor único, exclusão e auditoria')
  } finally { await srv.end().catch(() => {}); await b.largar() }
})().catch((e) => { console.error(e); process.exit(1) })

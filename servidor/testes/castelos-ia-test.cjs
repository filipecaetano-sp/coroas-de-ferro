'use strict'
// Castelos de IA no reino online, com o servidor e o PostgreSQL de verdade: retirada dos rivais de um reino já publicado e gestão pela Central.
const assert = require('node:assert/strict')
const B = require('./base.cjs'), core = require('../motor.cjs'), iniciar = require('../principal.cjs')
process.removeAllListeners('warning'); process.on('warning', () => {})
if (!process.env.VERBOSO) for (const f of [process.stdout, process.stderr]) { const w = f.write.bind(f); f.write = (x, ...r) => /^\{"em"/.test(x) ? true : w(x, ...r) }
const passo = (t) => console.log('ok ·', t), { governors } = core
;(async () => {
  const banco = await B.novoBanco(), emissor = await B.novoEmissor(banco.dono), linha = async (sql, v) => (await banco.dono.query(sql, v)).rows
  let s, adianto = 0; const contas = {}
  const ligar = async () => (s = await iniciar(B.ambiente(banco, emissor), { central: { esperaMs: 0, resumoMs: 0 }, relogio: () => Date.now() + adianto, aoPerder: () => {} }))
  const cli = async (nome) => { const p = contas[nome] ??= await emissor.pessoa(), c = B.cliente(s.porta, p.token); c.id = p.id; if (!p.entrou) { const r = await c.entrar(); assert.equal(r.status, 200); p.entrou = true } await c.estado(); return c }
  const mundo = () => s.mundo.mundo(), eu = (c) => governors(mundo()).find((g) => String(g.base) === String(c.s.base))
  try {
    // ---------- reino publicado antes desta versão ----------
    const aposenta = core.iaAposenta; core.iaAposenta = () => 0
    await ligar(); core.iaAposenta = aposenta
    let a = await cli('a'), b = await cli('b')
    const rival = a.s.bots.filter((q) => !q.human && q.seat >= 0)[0]
    assert.equal(governors(mundo()).filter((g) => !g.human && !g.fora).length, 13, 'o reino antigo tem os rivais')
    for (const c of [a, b]) assert.equal((await c.manda('fav', { p: [90, 90] })).error, undefined)
    assert.equal((await a.manda('build', { i: 1 })).error, undefined)
    const retrato = (c) => { const g = eu(c); return JSON.stringify([g.base, g.levels, g.fav, g.inventory, g.perfil, g.story, g.jobs.map((j) => [j.kind, j.i, j.end]), g.seat, g.start]) }, antes = [retrato(a), retrato(b)], bases = [a.s.base, b.s.base]
    await s.parar(); await ligar()
    a = await cli('a'); b = await cli('b')
    assert.deepEqual([a.s.base, b.s.base], bases, 'cada pessoa no mesmo lugar'); assert.deepEqual([retrato(a), retrato(b)], antes, 'cidade, obras, itens, perfil e tutorial iguais')
    assert.equal(governors(mundo()).filter((g) => !g.human && !g.fora).length, 0)
    const vistos = a.s.bots.filter((q) => !q.fora); assert.equal(vistos.length, 1, 'no aparelho só aparece a outra pessoa'); assert(vistos[0].human)
    assert(a.s.bots.filter((q) => q.fora).every((q) => q.base[0] === 9999), 'aplicativo antigo também não os acha no mapa')
    const antigo = await B.cliente(s.porta, a.token).pede('/state', undefined, { 'X-Versao': '82' }); assert.equal(antigo.status, 200); assert.equal(antigo.d.s.bots.length, a.s.bots.length)
    assert.equal((await a.manda('march', { p: rival.base, a: [1, 0, 0, 0], action: 'raid' })).error !== undefined, true, 'não há o que atacar no endereço antigo')
    assert.equal((await linha("select count(*)::int n from jogo.auditoria where acao='sistema:rivais_retirados' and alvo='13'"))[0].n, 1)
    const rev = s.mundo.rev(); await s.parar(); await ligar(); assert.equal((await linha("select count(*)::int n from jogo.auditoria where acao='sistema:rivais_retirados' and alvo='13'"))[0].n, 1, 'só uma vez'); assert(s.mundo.rev() >= rev)
    passo('reino publicado: os treze castelos da campanha saem uma vez só; as duas contas ficam idênticas; aplicativo 82 abre')

    // ---------- permissões e validação ----------
    a = await cli('a'); b = await cli('b'); const d = await cli('d')
    await linha("insert into jogo.papeis values($1,'administrador'),($2,'moderador')", [d.id, b.id]); adianto += 6000
    const ordem = (corpo, c = d) => c.pede('/admin/central/castelos', corpo), criar = { acao: 'criar', quantidade: 1, nivel: 5 }
    for (const c of [a, b]) { assert.equal((await c.pede('/admin/central/castelos')).status, 403); assert.equal((await ordem(criar, c)).status, 403) }
    assert.equal((await B.cliente(s.porta, '').pede('/admin/central/castelos')).status, 401)
    const inicial = await d.pede('/admin/central/castelos'); assert.equal(inicial.status, 200); assert.deepEqual(inicial.d.castelos, []); assert.equal(inicial.d.limite, core.RULES.reino.castelosIa)
    const vagaA = governors(mundo()).indexOf(eu(a)), v0 = s.mundo.rev()
    for (const x of [{}, { acao: 'zerar' }, { acao: 'criar' }, { ...criar, quantidade: 21 }, { ...criar, quantidade: 1.5 }, { ...criar, nivel: 31 }, { ...criar, nivel: 0 }, { ...criar, nivelAte: 4 }, { ...criar, perfil: 4 }, { ...criar, provincia: 10 }, { ...criar, p: [1] }, { ...criar, p: [-5, 3] }, { ...criar, p: [9999, 1] },
      { ...criar, quantidade: 2, p: [50, 50] }, { ...criar, nome: '<b>x</b>' }, { ...criar, quantidade: 2, nome: 'Dois Nomes' }, { acao: 'remover' }, { acao: 'remover', alvos: [] }, { acao: 'remover', alvos: ['1'] }, { acao: 'remover', alvos: [3, 3] }, { acao: 'configurar', alvos: [3] }])
      assert.equal((await ordem(x)).status, 400, JSON.stringify(x))
    // Cidade de pessoa, posição vazia e a do próprio administrador: recusadas pelo motor, sem mudar nada.
    for (const acao of ['remover', 'desativar', 'ativar', 'mover']) for (const alvo of [vagaA, 3, 5000]) assert.equal((await ordem({ acao, alvos: [alvo] })).status, 409, acao + ' ' + alvo)
    assert.equal((await ordem({ acao: 'configurar', alvos: [vagaA], nivel: 30 })).status, 409); assert.equal(governors(mundo()).filter((g) => g.ia).length, 0)
    assert.equal((await linha("select count(*)::int n from jogo.auditoria where acao like 'central:ia_%'"))[0].n, 0, 'recusa não vira registro')
    passo('permissões: só administrador; pedido malformado, cidade de pessoa e lugar vazio são recusados sem efeito')

    // ---------- ciclo de vida ----------
    let r = await ordem({ ...criar, quantidade: 12, nivel: 3, nivelAte: 12 }); assert.equal(r.status, 200, JSON.stringify(r.d)); assert.equal(r.d.feitos.length, 12); assert.equal(r.d.castelos.length, 12)
    assert(!r.d.feitos.includes(vagaA)); await a.estado(); assert.equal(a.s.bots.filter((q) => q.ia).length, 12, 'todos veem no mapa'); assert(a.s.bots.filter((q) => q.ia).every((q) => !('criado' in q.ia) && !q.army && !q.tech), 'sem tropa nem estudo à mostra')
    const [x, y, z] = r.d.castelos
    r = await ordem({ ...criar, nome: 'Dama do Lago', perfil: 0, provincia: 8 }); const lago = r.d.castelos.find((c) => c.nome === 'Dama do Lago'); assert.equal(lago.provincia, 8); assert.equal(lago.perfil, 0)
    assert.equal((await ordem({ ...criar, nome: 'dama do lago' })).d.error, 'NOME'); assert.equal((await ordem({ acao: 'mover', alvos: [x.i], p: a.s.base })).d.error, 'OCCUPIED')
    r = await ordem({ acao: 'desativar', alvos: [x.i, y.i] }); assert.equal(r.d.castelos.filter((c) => !c.ativo).length, 2); await a.estado(); assert.equal(a.s.bots.filter((q) => q.ia).length, 11)
    // Um alvo errado no meio derruba o lote inteiro.
    assert.equal((await ordem({ acao: 'remover', alvos: [z.i, vagaA] })).status, 409); assert.equal((await d.pede('/admin/central/castelos')).d.castelos.length, 13)
    await s.parar(); await ligar(); a = await cli('a'); b = await cli('b'); const e = await cli('d'); const manda = (c) => ordem(c, e)
    r = await e.pede('/admin/central/castelos'); assert.equal(r.d.castelos.length, 13, 'guardados no banco'); assert.equal(r.d.castelos.filter((c) => !c.ativo).length, 2); assert.deepEqual(r.d.castelos.find((c) => c.i === x.i).p, x.p)
    r = await manda({ acao: 'ativar', alvos: [x.i, y.i] }); assert(r.d.castelos.every((c) => c.ativo)); assert.deepEqual(r.d.castelos.find((c) => c.i === x.i).p, x.p, 'volta ao mesmo lugar')
    r = await manda({ acao: 'mover', alvos: [x.i, y.i], provincia: 4 }); assert(r.d.castelos.filter((c) => [x.i, y.i].includes(c.i)).every((c) => c.provincia === 4))
    r = await manda({ acao: 'configurar', alvos: [x.i, y.i], nivel: 9, perfil: 3 }); assert(r.d.castelos.filter((c) => [x.i, y.i].includes(c.i)).every((c) => c.castelo === 9 && c.perfil === 3))
    const meu = retrato(a), poder = r.d.castelos.reduce((n, c) => n + c.poder, 0); adianto += 20 * 3600000; await s.mundo.rodar(); await a.estado(); r = await e.pede('/admin/central/castelos')
    assert(r.d.castelos.reduce((n, c) => n + c.poder, 0) > poder, 'vivem no relógio do servidor'); assert.equal(JSON.parse(retrato(a))[0].join(), JSON.parse(meu)[0].join())
    assert.equal((await e.pede('/admin/central/resumo')).d.castelosIa, 13)
    r = await manda({ acao: 'remover', alvos: r.d.castelos.map((c) => c.i) }); assert.deepEqual(r.d.castelos, []); await a.estado(); assert.equal(a.s.bots.filter((q) => !q.fora).length, 2, 'ficam as três pessoas')
    const f = await cli('f'); assert(!r.d.feitos.includes(governors(mundo()).indexOf(eu(f))), 'conta nova nunca herda posição de IA')
    const diario = await linha("select acao,ator,detalhe from jogo.auditoria where acao like 'central:ia_%' order by n"); assert.deepEqual(diario.map((q) => q.acao.slice(11)), ['criar', 'criar', 'desativar', 'ativar', 'mover', 'configurar', 'remover']); assert(diario.every((q) => q.ator === d.id && Array.isArray(q.detalhe.lugares)))
    assert((await e.pede('/admin/central/ajustes')).d.acoes.some((q) => q.acao === 'central:ia_remover'))
    passo('gestão: criar, posicionar, configurar, mover, desativar, ativar e remover, um ou vários, com gravação, religamento e auditoria')
  } finally { await s?.parar().catch(() => {}); emissor.fechar(); await banco.largar() }
  process.exit(0)
})().catch((e) => { console.error(e); process.exit(1) })

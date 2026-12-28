'use strict'
// Cidade por territórios no reino online: a regra é do servidor, a conta da 0.76 é convertida sem perda, a expansão vale uma vez e
// sobrevive a queda, reconexão e reinício. PostgreSQL de verdade e contas no formato do Supabase.
const assert = require('node:assert/strict'), B = require('./base.cjs'), core = require('../motor.cjs'), iniciar = require('../principal.cjs')
const { governors, fromEntities, toEntities, sum } = core
const M = Function(require('node:fs').readFileSync(require('node:path').join(__dirname, '../../core.js'), 'utf8') + ';return{CITY_LOTS,REGIOES,lotUse,cityLot,slotsOf,placeFit,lotOwner,lotUnlocked,suggestParcel,names,CITY_LAYOUT_REVISION}')()
process.removeAllListeners('warning'); process.on('warning', () => {})
if (!process.env.VERBOSO) for (const f of [process.stdout, process.stderr]) { const w = f.write.bind(f); f.write = (x, ...r) => /^\{"em"/.test(x) ? true : w(x, ...r) }
let adianto = 0
const relogio = () => Date.now() + adianto, passo = (t) => console.log('ok ·', t)
;(async () => {
  const banco = await B.novoBanco(), emissor = await B.novoEmissor(banco.dono); let s
  const ligar = async () => { s = await iniciar(B.ambiente({ url: banco.url }, emissor), { relogio, aoPerder: () => {} }) }
  const cli = async () => { const p = await emissor.pessoa(), c = B.cliente(s.porta, p.token); assert.equal((await c.entrar()).status, 200); await c.estado(); c.vaga = governors(s.mundo.mundo()).findIndex((g) => String(g.base) === String(c.s.base)); return c }
  const minha = (c) => governors(s.mundo.mundo())[c.vaga]
  const prepara = async (f) => { const w = s.mundo.mundo(); f(w); assert(core.valid(w), 'bancada válida'); adianto += 1000; await s.mundo.rodar() }
  const manda = async (c, t, p) => { await c.estado(); const r = await c.manda(t, p); await c.estado(); return r.error }
  const avancar = async (min) => { for (let m = min; m > 0; m -= 60) { adianto += Math.min(m, 60) * 60000; await s.mundo.rodar() } }
  const doBanco = async () => fromEntities((await banco.dono.query('select id,tipo as type,dono as owner,corpo::text t from jogo.entidades')).rows.map((e) => ({ id: e.id, type: e.type, owner: e.owner, data: JSON.parse(e.t) })))
  const reinicia = async (...cs) => { await s.parar(); await ligar(); for (const c of cs) { c.religar(s.porta); await c.estado() } }
  try {
    await ligar(); const a = await cli(), b = await cli()
    const [, r2, r3] = M.REGIOES, lote = (regiao, i) => M.CITY_LOTS.find((l) => l.regiao === regiao && l.uso === M.lotUse(i)).id
    const rico = (g) => { g.r = [4e4, 4e4, 2e4, 2e4]; for (const k of [4]) g.levels[k] = g.levels[k] }
    // ---------- cidade nova e manipulação ----------
    {
      assert.equal(a.s.cityLayoutRevision, M.CITY_LAYOUT_REVISION); assert(a.s.layout.every((p) => !p || M.cityLot(p).regiao === 1))
      const antes = JSON.stringify([a.s.r, a.s.levels, a.s.layout])
      for (const l of [lote(2, 1), lote(3, 1), 57, 999, -3, '20', [20]]) assert.equal(await manda(a, 'build', { i: 1, lot: l }), 'PARCEL', 'lote ' + l)
      // O aparelho não informa nível, território nem cena: campos a mais não valem nada.
      for (const p of [{ i: 1, lot: lote(2, 1), regiao: 1, castelo: 10 }, { i: 1, lot: lote(3, 1), levels: [40], nevoaTeste: { nivel: 10 } }]) assert.equal(await manda(a, 'build', p), 'PARCEL')
      for (const [p, erro] of [[{ op: 'expansao', n: 2 }, 'REQUIREMENT'], [{ op: 'expansao', n: 3 }, 'REQUIREMENT'], [{ op: 'expansao' }, 'REQUIREMENT'], [{ op: 'expansao', n: '2' }, 'INVALID']]) assert.equal(await manda(a, 'story', p), erro)
      for (const n of [0, 2, 3]) assert.equal(await manda(a, 'admin', { target: 0, action: 'tutorial', n }), 'FORBIDDEN')
      assert.equal(JSON.stringify([a.s.r, a.s.levels, a.s.layout]).length, antes.length); assert.deepEqual([a.s.levels, a.s.layout], JSON.parse(antes).slice(1))
      assert.equal(await manda(a, 'build', { i: 1 }), undefined); assert.equal(M.cityLot(a.s.layout[1]).regiao, 1, 'sem lote na ordem, o servidor escolhe em chão aberto')
      await avancar(30); assert.equal(await manda(a, 'relocate', { i: 1, lot: lote(2, 1) }), 'PARCEL', 'mudança para a névoa')
      passo('manipulação: 17 ordens forjadas de lote, território, cena e ferramentas recusadas; a cidade não mudou')
    }
    // ---------- conta da 0.76 ----------
    {
      await avancar(30); await s.parar()
      const w = await doBanco(), g = governors(w)[a.vaga], fora = M.CITY_LOTS.filter((l) => l.id <= 48 && l.regiao === 2)
      g.levels[0] = 6; g.r = [900, 800, 70, 6]; let quantos = 0
      for (const i of [1, 5, 16, 3, 2, 4, 8]) { g.levels[i] ||= 1; const l = fora.find((l) => l.uso === M.lotUse(i) && !g.layout.includes(l.id)); if (l) { g.layout[i] = l.id; quantos++ } else g.layout[i] ||= M.CITY_LOTS.find((l) => l.id <= 48 && l.uso === M.lotUse(i) && !g.layout.includes(l.id)).id }
      for (const x of governors(w)) if (x.layout) x.cityLayoutRevision = 12
      delete g.story.regioes; g.story.versao = 2
      for (const e of toEntities(w)) await banco.dono.query('update jogo.entidades set corpo=$1 where id=$2', [JSON.stringify(e.data), e.id])
      assert(quantos >= 6, 'a bancada precisa de obras em chão que fechou: ' + quantos)
      const antes = structuredClone(g); await ligar(); for (const c of [a, b]) { c.religar(s.porta); await c.estado() }
      const d = minha(a); assert.deepEqual(d.levels, antes.levels); assert(d.r.every((n, k) => n >= antes.r[k])); assert.equal(sum(d.army), sum(antes.army))
      d.levels.forEach((n, i) => { if (n) { assert(d.layout[i] !== null); if (d.layout[i] > 0) assert.equal(M.cityLot(d.layout[i]).regiao, 1, M.names[i]) } })
      await avancar(5); const gravado = governors(await doBanco())[a.vaga]; assert.equal(gravado.cityLayoutRevision, M.CITY_LAYOUT_REVISION); assert.deepEqual(gravado.layout, d.layout)
      await reinicia(a, b); assert.deepEqual(minha(a).layout, d.layout, 'a segunda partida não mexe em nada')
      passo('conta da 0.76: ' + quantos + ' obras sob a névoa voltaram ao recinto, com níveis, tropas e recursos, e a planta nova ficou gravada')
    }
    // ---------- expansão ----------
    for (const [n, castelo] of [[r2.id, r2.castelo], [r3.id, r3.castelo]]) {
      await prepara((w) => { const g = governors(w)[a.vaga]; g.levels[0] = castelo - 1; for (const i of [1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 16]) { if (!g.levels[i]) g.layout[i] = i === 12 ? 0 : M.suggestParcel(g, i); g.levels[i] = castelo - 1 } rico(g) })
      const i = M.slotsOf(5).find((k) => !minha(a).levels[k]), alvo = lote(n, 5)
      assert.equal(await manda(a, 'build', { i, lot: alvo }) !== undefined, true, 'território ' + n + ' fechado')
      assert.equal(await manda(a, 'build', { i: 0 }), undefined, 'castelo ' + castelo); await avancar(60 * 14); await a.estado(); assert.equal(a.s.levels[0], castelo)
      const outro = B.cliente(s.porta, a.token); await outro.estado()
      // Queda antes de ver a cena: ela continua pendente. Dois aparelhos ao mesmo tempo: só um a conclui.
      await reinicia(a, outro); assert(!(a.s.story.regioes || []).includes(n))
      const r = await Promise.all([a, outro].map((c) => c.manda('story', { op: 'expansao', n }))); assert.equal(r.filter((x) => !x.error).length, 1, JSON.stringify(r))
      await reinicia(a, outro); for (const c of [a, outro]) assert(c.s.story.regioes.includes(n)); assert.equal(await manda(a, 'story', { op: 'expansao', n }), 'REQUIREMENT', 'uma vez por expansão')
      await prepara((w) => rico(governors(w)[a.vaga])); assert.equal(await manda(a, 'build', { i, lot: alvo }), undefined, 'chão liberado'); assert.equal(a.s.layout[i], alvo)
      await avancar(120); await reinicia(a, b); assert.equal(a.s.layout[i], alvo); assert.equal(a.s.levels[i], 1)
      assert.deepEqual(b.s.story.regioes || [], [], 'a expansão de uma conta não abre a cidade de outra')
    }
    passo('expansão nos castelos ' + r2.castelo + ' e ' + r3.castelo + ': servidor libera, cena vale uma vez entre dois aparelhos, tudo sobrevive ao reinício')
    console.log('território online OK')
  } finally { await s?.parar().catch(() => {}); emissor.fechar(); await banco.largar() }
})().catch((e) => { console.error(e); process.exit(1) })

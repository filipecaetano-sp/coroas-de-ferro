'use strict'
// Quatro contas no mesmo reino: as ordens que dependem de outra pessoa ou que nenhum outro teste do servidor manda, disputas no
// mesmo instante, ordens repetidas e fora de ordem, e o reinício no meio de tudo. PostgreSQL de verdade.
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path')
const B = require('./base.cjs'), core = require('../motor.cjs'), iniciar = require('../principal.cjs'), { permitidos } = require('../comandos.cjs')
const { governors, sum } = core
const K = Function(fs.readFileSync(path.join(__dirname, '../../core.js'), 'utf8') + `;return{placeFit,lotUse,dailyGoal,weeklyEvent,tile,nodeCapacity,distance,capital,contracts,LOJA_POR_ID,lojaPreco,lojaCabe,RULES,pactTerms,rankTable,RANKINGS,goalOf,demolitionBlock,town,addGear}`)()
process.removeAllListeners('warning'); process.on('warning', () => {})
if (!process.env.VERBOSO) for (const f of [process.stdout, process.stderr]) { const w = f.write.bind(f); f.write = (x, ...r) => /^\{"em"/.test(x) ? true : w(x, ...r) }
let adianto = 0
const relogio = () => Date.now() + adianto, passo = (t) => console.log('ok ·', t), usados = new Set(), falhas = []
// As que auditoria-test.cjs já manda; juntas, as duas listas têm de fechar com o que o servidor permite.
const naAuditoria = new Set([...fs.readFileSync(path.join(__dirname, 'auditoria-test.cjs'), 'utf8').matchAll(/faz\(\w+, '(\w+)'/g)].map((m) => m[1]))
;(async () => {
  const banco = await B.novoBanco(), emissor = await B.novoEmissor(banco.dono); let s
  const ligar = async () => { s = await iniciar(B.ambiente({ url: banco.url }, emissor), { relogio, aoPerder: () => {} }) }
  const G = () => governors(s.mundo.mundo()), eu = (c) => G()[c.vaga]
  const cli = async () => { const p = await emissor.pessoa(), c = B.cliente(s.porta, p.token); assert.equal((await c.entrar()).status, 200); await c.estado(); c.vaga = G().findIndex((g) => String(g.base) === String(c.s.base)); return c }
  const prepara = async (f) => { const w = s.mundo.mundo(); f(w); for (const g of governors(w)) g.v++; assert(core.valid(w), 'bancada válida: ' + f); adianto += 1000; await s.mundo.rodar() }
  const avancar = async (min) => { for (let m = min; m > 0; m -= 30) { adianto += Math.min(m, 30) * 60000; await s.mundo.rodar() } }
  // A ordem entra e o efeito aparece no estado que o servidor manda de volta.
  const faz = async (c, t, p, efeito) => {
    usados.add(t); await c.estado(); const antes = structuredClone(c.s), r = await c.manda(t, p); await c.estado()
    if (r.error) falhas.push(t + ' ' + JSON.stringify(p).slice(0, 100) + ': ' + r.error)
    else if (!efeito(c.s, antes)) falhas.push(t + ': sem efeito no estado')
    return r
  }
  const recusa = async (c, t, p, erro) => { await c.estado(); const r = await c.manda(t, p); if (r.error !== erro) falhas.push(t + ' devia dar ' + erro + ' e deu ' + (r.error || 'OK')) }
  const mudou = (k) => (d, a) => JSON.stringify(d[k]) !== JSON.stringify(a[k])
  const posicao = (c, o) => c.s.bots.findIndex((q) => String(q.base) === String(o.s.base)) + 1
  const livro = (g) => assert(g.r.every((n) => Number.isSafeInteger(n) && n >= 0), 'recurso negativo')
  const madura = (g) => {
    g.levels = g.levels.map(() => 20); g.levels[0] = 22; delete g.layout; core.ensureLayout(g)
    g.r = g.r.map(() => 3e6); g.army = [6000, 2000, 800, 200]; g.hurt = [0, 0, 0, 0]; g.region.shield = 0; g.region.peace = 0; g.region.joined = 0
    g.lordXP = 4e5; for (const m of ['mat1', 'mat2', 'mat3']) g.inventory[m] = 40; g.boost = 5
  }
  try {
    await ligar(); const a = await cli(), b = await cli(), c = await cli(), d = await cli(), todos = [a, b, c, d]
    await prepara(() => todos.forEach((x) => madura(eu(x))))
    // ---------- cidade ----------
    await avancar(180)
    await faz(a, 'collectUnit', { i: 1 }, (n, v) => sum(n.r) > sum(v.r))
    { const g = eu(a); let par; for (let i = 1; i < g.levels.length && !par; i++) for (let l = 1; l <= 56 && !par; l++) if (i !== 12 && g.levels[i] && l !== g.layout[i] && K.placeFit(g, i, l)) par = { i, lot: l }
      if (!par) { await prepara(() => { const k = g.levels.findLastIndex((n, i) => i > 13 && n); par = { i: 0, lot: g.layout[k] }; const i = g.levels.findIndex((n, q) => q > 0 && q !== 12 && q !== k && n && K.lotUse(q) === K.lotUse(k)); g.levels[k] = 0; g.layout[k] = null; par.i = i }) }
      await faz(a, 'relocate', par, (n) => n.layout[par.i] === par.lot) }
    { const i = eu(a).levels.findIndex((_, k) => k > 0 && !K.demolitionBlock(eu(a), k)); await faz(a, 'demolish', { i, n: 20, confirm: true }, mudou('jobs')); await recusa(a, 'demolish', { i: 0, n: 22, confirm: true }, 'DEMOLITION_BLOCKED') }
    await faz(b, 'build', { i: 5 }, mudou('jobs')); await faz(b, 'boost', { i: b.s.jobs.find((j) => j.kind === 'build').id }, (n, v) => n.boost < v.boost)
    await prepara(() => { const j = eu(b).jobs.find((j) => j.kind === 'build'); j.end = s.mundo.mundo().t + 4000 })
    await faz(b, 'finish', { i: b.s.jobs.find((j) => j.kind === 'build').id }, (n) => !n.jobs.some((j) => j.kind === 'build' && j.end > n.t)); await avancar(1); await b.estado(); assert.equal(b.s.levels[5], 21, 'obra entregue')
    await prepara(() => { const g = eu(b); g.r = [0, 0, 0, 0]; g.pending = [50, 40, 30, 20]; g.aid = 0; g.stock = [0, 0, 0, 0]; g.held = g.held.map(() => 0) })
    await faz(b, 'pending', {}, (n) => sum(n.pending) === 0 && sum(n.r) >= 140); await faz(b, 'aid', {}, (n, v) => sum(n.r) > sum(v.r)); await recusa(b, 'aid', {}, 'INVALID')
    await prepara(() => { eu(b).r = [3e6, 3e6, 3e6, 3e6]; eu(a).region.breach = 50; eu(a).region.xp = eu(a).region.xp.map(() => 5000); eu(a).tier = [2, 2, 2, 2]; eu(d).levels[0] = 40; eu(d).r = eu(d).r.map(() => 4e7) })
    await faz(a, 'skip', {}, (n) => n.skip === true); await faz(a, 'repair', {}, (n) => n.region.breach === 0); await faz(a, 'talent', { i: 0 }, (n, v) => n.region.talents[0] === v.region.talents[0] + 1)
    await faz(a, 'promote', { i: 0, n: 2 }, (n) => n.tier[0] === 3); await faz(a, 'specialize', { i: 1, n: 1 }, (n) => n.branch[1] === 1); await faz(d, 'legado', { i: 0 }, mudou('legado'))
    await faz(a, 'wishPaid', {}, mudou('inventory')); await faz(a, 'claimLord', {}, (n, v) => n.lordClaimed === v.lordClaimed + 1)
    await prepara(() => { const g = eu(a); g.activity.daily = g.activity.daily.map((_, i) => K.dailyGoal(g, i)); g.activity.weekly = K.weeklyEvent(g).goals[2] })
    await faz(a, 'claimDaily', { i: 0 }, mudou('inventory')); await recusa(a, 'claimDaily', { i: 0 }, 'REQUIREMENT'); await faz(a, 'claimWeekly', { i: 0 }, mudou('inventory')); await recusa(a, 'claimWeekly', { i: 0 }, 'REQUIREMENT')
    await prepara(() => { const g = eu(a); g.daily = { day: Math.floor(g.t / 86400000), castle: 20, base: {}, claimed: [] }; for (const k of ['treino', 'obras', 'pesquisa', 'coleta', 'vitorias', 'cura', 'abates']) g.stats[k] = 1e7 })
    { const k = K.contracts(eu(a)).findIndex((x) => !x.claimed && x.progress >= x.goal); await faz(a, 'contract', { i: k }, mudou('inventory')); await recusa(a, 'contract', { i: k }, 'REQUIREMENT') }
    passo('cidade: mudança, demolição, aceleração, entrega grátis, socorro, reparo, talento, promoção, legado, contratos e atividades, uma vez cada')
    // ---------- arsenal e loja ----------
    await prepara(() => { const g = eu(a); K.addGear(g, 0, 0, 0, 0); K.addGear(g, 1, 0, 0, 0) })
    { const [x, y] = a.s.gear?.items || (await a.estado(), a.s.gear.items)
      await faz(a, 'equip', { n: x.id }, (n) => n.gear.worn[0] === x.id); await faz(a, 'enhance', { n: x.id }, (n) => n.gear.items.find((q) => q.id === x.id).plus === 1); await faz(a, 'unequip', { i: 0 }, (n) => n.gear.worn[0] === 0)
      await faz(a, 'salvage', { n: y.id }, (n) => !n.gear.items.some((q) => q.id === y.id)); await recusa(a, 'salvage', { n: y.id }, 'REQUIREMENT'); await faz(a, 'combine', { item: 'mat1' }, (n, v) => n.inventory.mat2 === v.inventory.mat2 + 1) }
    { const g = eu(a), p = Object.values(K.LOJA_POR_ID).find((p) => { try { return K.lojaCabe(g, p).max > 0 && K.lojaPreco(g, p).preco > 0 } catch { return false } })
      const saldo = a.s.carteira?.saldo || 0, preco = K.lojaPreco(g, p).preco, r = (usados.add('loja'), await a.manda('loja', { op: 'comprar', produto: p.id, n: 1, preco })); await a.estado()
      if (preco > saldo ? r.error !== 'NO_COINS' : r.error) falhas.push('loja: ' + r.error)
      await recusa(a, 'loja', { op: 'comprar', produto: p.id, n: 1, preco: 1 }, preco === 1 ? 'NO_COINS' : 'PRICE'); await recusa(a, 'loja', { op: 'pacote', id: p.id }, 'INVALID'); assert((a.s.carteira?.saldo || 0) <= saldo) }
    passo('arsenal: equipar, aprimorar, desmanchar e fundir; loja: preço forjado e pacote sem pagamento recusados')
    // ---------- aliança ----------
    await faz(a, 'allyCreate', { name: 'Escudo do Norte', tag: 'EDN' }, (n) => n.region.clan >= 0); const clan = a.s.region.clan
    await b.estado(); await faz(b, 'allyRequest', { n: clan }, () => true); await faz(b, 'allyWithdraw', { n: clan }, (n) => !n.alliances.list[clan].requests.length)
    await faz(b, 'allyRequest', { n: clan }, () => true); await a.estado(); await faz(a, 'allyReject', { i: posicao(a, b) }, (n) => !n.alliances.list[clan].requests.length && n.region.clan === clan)
    await faz(a, 'allyInvite', { i: posicao(a, b) }, () => true); await faz(b, 'allyAnswer', { n: clan, accept: true }, (n) => n.region.clan === clan)
    await faz(a, 'allyOpen', {}, (n) => n.alliances.list[clan].open === true); await faz(c, 'join', { i: clan }, (n) => n.region.clan === clan); await faz(d, 'join', { i: clan }, (n) => n.region.clan === clan)
    await a.estado(); await faz(a, 'allyRole', { i: posicao(a, b) }, (n) => n.alliances.list[clan].officers.length === 1); await recusa(c, 'allyKick', { i: posicao(c, b) }, 'REQUIREMENT')
    await faz(a, 'allyTransfer', { i: posicao(a, b) }, (n) => n.alliances.list[clan].leader === posicao(a, b)); await b.estado(); assert.equal(b.s.alliances.list[clan].leader, 0, 'cada um se vê na posição 0')
    await faz(b, 'allyKick', { i: posicao(b, d) }, () => true); await d.estado(); assert.notEqual(d.s.region.clan, clan)
    await prepara(() => { eu(a).strategy.merit = 5000 }); await faz(a, 'allianceBuy', { i: 0, n: 1 }, (n, v) => n.strategy.merit < v.strategy.merit)
    await faz(c,'allyCouncil',{op:'doar',cla:clan,n:3},n=>n.alliances.list[clan].fundo[0]>0)
    await recusa(c,'allyCouncil',{op:'estudo',cla:clan,i:0},'FORBIDDEN')
    await faz(b,'allyCouncil',{op:'estudo',cla:clan,i:0},n=>n.alliances.list[clan].estudo.fim>n.t)
    await faz(c,'train',{i:0,n:10},mudou('jobs'))
    await b.estado()
    const iAjuda=posicao(b,c), fila=b.s.bots[iAjuda-1].region.filas.find(j=>j.kind==='train')
    const ajuda={op:'ajudar',cla:clan,i:iAjuda,fila:fila.id}
    await faz(b,'allyAid',ajuda,(n,v)=>n.strategy.merit===v.strategy.merit+2)
    await c.estado();assert(c.s.jobs.find(j=>j.id===fila.id).end<fila.end)
    await recusa(b,'allyAid',ajuda,'REQUIREMENT')
    await d.estado();assert(!d.s.alliances.list[clan].fundo)
    passo('tesouro reservado, pesquisa por líder, ajuda de outro jogador sem crédito repetido')
    // 0.79: aliado e vizinho do jogo são castelos de IA postos pela administração.
    await s.mundo.castelosIa(null, { acao: 'criar', quantidade: 12, nivel: 5, nivelAte: 9 }, () => ({ acao: 'ensaio:ia', alvo: 'castelos' }))
    let nb = 0; await prepara((w) => { const l = Object.values(w.alliances.list), livre = (i) => l.every((x) => x.leader !== i && !x.officers.includes(i)); nb = G().findIndex((g, i) => i > 0 && !g.human && !g.fora && livre(i)); const bot = G()[nb]; bot.region.clan = clan; bot.army = [900, 0, 0, 0]; bot.jobs = bot.jobs.filter((j) => !j.p); bot.estates.requests = [{ id: ++bot.id, end: s.mundo.mundo().t + 6e5 }] })
    await a.estado(); { const bot = G()[nb]; await faz(a, 'supply', { p: bot.base, i: bot.estates.requests[0]?.id }, (n, v) => n.estates.honor === v.estates.honor + 1); await faz(a, 'support', {}, (n, v) => n.region.support > v.region.support) }
    passo('aliança: recusa, desistência, convite, resposta, porta aberta, cargo, liderança, expulsão, loja, suprimento e reforço')
    // ---------- diplomacia e territórios ----------
    { const w = s.mundo.mundo(), rival = w.bots.find((q) => !q.human && !q.fora && q.region.clan !== clan && !K.pactTerms(w, eu(a), q).motivo)
      await a.estado(); const visto = a.s.bots.find((q) => String(q.base) === String(rival.base)); assert.deepEqual(visto.trato.pacto, K.pactTerms(w, eu(a), rival)); assert.equal(visto.trato.objetivo, K.goalOf(w, rival)); assert.equal(visto.army, undefined, 'tropa do rival não sai do servidor')
      await faz(a, 'pact', { p: rival.base }, (n) => n.estates.treaty?.until > n.t); await recusa(a, 'march', { p: rival.base, a: [50, 0, 0, 0], action: 'raid', confirm: true }, 'TREATY')
      // Reino do jogo só propõe pacto na campanha: online não há proposta a responder, nem forjada.
      usados.add('offer'); await recusa(c, 'offer', { p: rival.base, n: 1 }, 'OFFER_EXPIRED') }
    { let forte; for (let x = 20; x < 360 && !forte; x++) for (let y = 20; y < 360; y++) if (K.tile([x, y]).k === 5 && K.distance([x, y], a.s.base) > 40) { forte = [x, y]; break }
      await prepara((w) => { eu(a).estates.lands = [{ p: forte, rank: 1, since: w.t }]; eu(a).estates.tributes = [36e8, 36e8, 0, 0] }); await a.estado()
      await faz(a, 'fortify', { p: forte }, (n) => n.estates.lands[0].rank === 2); await faz(a, 'tax', {}, (n, v) => sum(n.r) > sum(v.r)); await recusa(b, 'fortify', { p: forte }, 'INVALID') }
    passo('diplomacia: condições do pacto calculadas no servidor sem revelar tropas; tributo e fortificação só do dono')
    // ---------- capital ----------
    const inicioTaca = async () => { const w = s.mundo.mundo(), falta = 3600000 - (w.t - w.cup.start); await avancar(falta / 60000 + 1); await a.estado() }
    await inicioTaca(); await prepara(() => { for (const x of todos) { eu(x).jobs = eu(x).jobs.filter((j) => !j.p); eu(x).army = [6000, 2000, 800, 200] } })
    await faz(a, 'signup', {}, (n) => n.cup.entries.includes(0)); await faz(b, 'signup', {}, (n) => n.cup.entries.length >= 2); await recusa(a, 'signup', {}, 'INVALID'); await avancar(16)
    await faz(a, 'march', { p: K.capital, a: [2000, 0, 0, 0], action: 'capital', post: 0, confirm: true }, mudou('jobs')); await avancar(12); await a.estado()
    if (a.s.jobs.some((j) => j.action === 'capital' && j.kind === 'hold')) await faz(a, 'capitalWithdraw', {}, (n) => !n.jobs.some((j) => j.action === 'capital' && j.kind === 'hold')); else falhas.push('capital: a tropa não chegou a ocupar')
    await inicioTaca(); await prepara((w) => { w.court = { holders: [a.vaga, -1, -1, -1, -1, -1, -1], influence: governors(w).map((_, i) => i === b.vaga ? 99 : 0), crownedAt: w.t }; governors(w).forEach((g, i) => { g.royalRole = w.court.holders.indexOf(i) }) })
    await faz(a, 'royalAppoint', { i: 2, p: b.s.base }, () => eu(b).royalRole === 2); await recusa(b, 'royalAppoint', { i: 3, p: a.s.base }, 'ROYAL')
    passo('capital: inscrição, investida, retirada e nomeação; quem não governa não nomeia')
    // ---------- ataque conjunto e desvio ----------
    await prepara(() => { for (const x of todos) { eu(x).jobs = eu(x).jobs.filter((j) => !j.p); eu(x).army = [6000, 2000, 800, 200]; eu(x).region.shield = 0; eu(x).region.peace = 0 } }); for (const x of todos) await x.estado()
    const reune = () => faz(a, 'rallyStart', { p: d.s.base, a: [1500, 0, 0, 0], n: K.RULES.salao.preparoMin.at(-1), confirm: true }, (n) => n.jobs.some((j) => j.action === 'rally' && j.rallyHost))
    await reune(); await faz(b, 'rallyJoin', { p: a.s.base, a: [800, 0, 0, 0], confirm: true }, (n) => n.jobs.some((j) => j.action === 'rally')); await recusa(d, 'rallyJoin', { p: a.s.base, a: [10, 0, 0, 0], confirm: true }, 'NOT_ALLY')
    await faz(b, 'rallyLeave', {}, (n) => n.jobs.every((j) => j.action !== 'rally' || j.kind === 'back' || j.end <= n.t)); await avancar(1); await b.estado(); assert(!b.s.jobs.some((j) => j.kind === 'hold'), 'a tropa volta para casa'); await faz(a, 'rallyCancel', {}, (n) => !n.jobs.some((j) => j.rallyHost))
    await avancar(240); await prepara(() => { eu(d).region.shield = 0; eu(d).region.peace = 0; eu(d).army = [100, 0, 0, 0] })
    await reune(); await faz(b, 'rallyJoin', { p: a.s.base, a: [800, 0, 0, 0], confirm: true }, (n) => n.jobs.some((j) => j.action === 'rally'))
    await s.parar(); await ligar(); for (const x of todos) { x.religar(s.porta); await x.estado() }
    assert(a.s.jobs.some((j) => j.rallyHost), 'a reunião sobrevive ao reinício'); await avancar(600); for (const x of todos) await x.estado()
    assert(a.s.mail.some((m) => /Ataque conjunto/.test(m.title)) && b.s.mail.some((m) => /Ataque conjunto/.test(m.title)), 'os dois recebem o relatório'); assert(d.s.mail.some((m) => m.defending), 'o defensor recebe o relatório')
    { const [x0, y0] = a.s.base, pontos = []; for (let r = 4; r < 60 && pontos.length < 3; r++) for (let x = x0 - r; x <= x0 + r; x++) { const p = [x, y0 + r]; if (x > 0 && x < 383 && p[1] < 383 && K.tile(p).k >= 0 && K.tile(p).k < 4 && K.nodeCapacity(p) > 0 && !K.town(s.mundo.mundo(), p)) pontos.push(p) }
      await faz(a, 'march', { p: pontos[0], a: [100, 0, 0, 0], action: 'gather' }, mudou('jobs')); const j = a.s.jobs.find((j) => j.action === 'gather')
      await faz(a, 'redirect', { i: j.id, p: pontos.at(-1), action: 'gather' }, (n) => n.jobs.some((q) => q.action === 'gather' && String(q.p) === String(pontos.at(-1))) && sum(n.army) + sum(n.jobs.filter((q) => q.p).map((q) => sum(q.a))) === sum(a.s.army) + sum(a.s.jobs.filter((q) => q.p).map((q) => sum(q.a)))) }
    passo('ataque conjunto: chamada, saída, cancelamento, reinício no meio e relatório para os três; desvio de marcha sem perder tropa')
    // ---------- no mesmo instante ----------
    await avancar(600); await prepara(() => { for (const x of todos) { eu(x).jobs = eu(x).jobs.filter((j) => !j.p); eu(x).army = [3000, 0, 0, 0]; eu(x).region.shield = 0; eu(x).region.peace = 0 } })
    {
      const w = s.mundo.mundo(), meio = [Math.round((a.s.base[0] + d.s.base[0]) / 2), Math.round((a.s.base[1] + d.s.base[1]) / 2)]; let ponto
      for (let r = 0; r < 60 && !ponto; r++) for (let x = meio[0] - r; x <= meio[0] + r && !ponto; x++) for (const y of [meio[1] - r, meio[1] + r]) { const p = [x, y]; if (x > 0 && y > 0 && x < 383 && y < 383 && K.tile(p).k >= 0 && K.tile(p).k < 4 && K.nodeCapacity(p) > 0 && !K.town(w, p)) { ponto = p; break } }
      for (const x of [a, d]) await x.estado()
      const rs = await Promise.all([a, d].map((x) => x.manda('march', { p: ponto, a: [500, 0, 0, 0], action: 'gather' }))); usados.add('march')
      assert(rs.every((r) => !r.error), 'as duas marchas saem: ' + JSON.stringify(rs.map((r) => r.error)))
      for (let n = 0; n < 240 && !G().some((g) => g.jobs.some((j) => j.kind === 'hold' && j.action === 'gather' && String(j.p) === String(ponto))); n++) await avancar(1)
      const donos = G().filter((g) => g.jobs.some((j) => j.kind === 'hold' && j.action === 'gather' && String(j.p) === String(ponto))); assert.equal(donos.length, 1, 'um só colhe no ponto')
      await avancar(900); for (const x of [a, d]) { await x.estado(); assert.equal(sum(x.s.army) + sum(x.s.hurt) + sum(x.s.dead || []) >= 2500, true, 'tropas voltam da disputa') }
      passo('disputa do mesmo ponto: as duas ordens entram, um só dono colhe, ninguém perde tropa à toa')
    }
    {
      // Duas contas atacam a mesma cidade no mesmo instante: o saque sai do estoque da vítima uma única vez.
      await prepara(() => { for (const x of todos) { eu(x).region.shield = 0; eu(x).region.peace = 0; eu(x).estates.treaty = null; eu(x).jobs = eu(x).jobs.filter((j) => !j.p) } for (const x of [a, b]) eu(x).army = [6000, 0, 0, 0]; eu(d).army = [0, 0, 0, 0]; eu(d).hurt = [0, 0, 0, 0] })
      for (const x of [a, b, d]) await x.estado()
      const rs = await Promise.all([a, b].map((x) => x.manda('march', { p: d.s.base, a: [3000, 0, 0, 0], action: 'raid', confirm: true }))); assert(rs.every((r) => !r.error), JSON.stringify(rs.map((r) => r.error)))
      await avancar(900); livro(eu(d)); for (const x of [a, b, d]) await x.estado()
      const vitorias = [a, b].map((x) => x.s.mail.find((m) => m.action === 'raid')), saque = vitorias.map((m) => sum(m?.loot || []))
      assert(vitorias.every(Boolean), 'os dois recebem relatório'); assert(saque.some((n) => n > 0), 'alguém trouxe saque'); assert.equal(saque.filter((n) => n > 0).length, 1, 'a trégua do primeiro ataque protege do segundo: ' + saque)
      passo('dois ataques à mesma cidade no mesmo instante: um saque só, o segundo encontra a trégua')
    }
    {
      // O mesmo toque enviado dez vezes, por dois aparelhos: um efeito.
      await prepara(() => { eu(a).army = [100, 0, 0, 0]; eu(a).r = [2e6, 2e6, 2e6, 2e6]; eu(a).jobs = [] }); await a.estado()
      const ordem = a.ordem('train', { i: 0, n: 10 }), outro = B.cliente(s.porta, a.token); const rs = await Promise.all(Array.from({ length: 10 }, (_, n) => (n % 2 ? a : outro).pede('/command', ordem)))
      assert(rs.every((r) => r.status === 200 && !r.d.r.error)); assert.equal(eu(a).jobs.filter((j) => j.kind === 'train').length, 1)
      // Vinte ordens diferentes sobre a mesma versão: entra uma, as outras são velhas.
      await a.estado(); const v = Array.from({ length: 20 }, () => a.ordem('trap', { n: 1 })), rv = await Promise.all(v.map((o) => a.pede('/command', o))); assert.equal(rv.filter((r) => !r.d.r.error).length, 1); assert.equal(rv.filter((r) => r.d.r.error === 'STALE_VERSION').length, 19)
      // Recibo que já saiu da memória, reenviado com a versão de agora: a resposta é a verdadeira e nada acontece de novo.
      for (let n = 0; n < 100; n++) { await a.estado(); await a.manda('fav', { p: [10 + n, 10] }) }
      await a.estado(); const total = a.s.fav.length, treino = eu(a).jobs.length, velha = await a.pede('/command', { ...ordem, expectedVersion: a.s.v }); assert.equal(velha.status, 200); assert.equal(velha.d.r.error, 'REUSED_ID')
      const igual = await a.pede('/command', ordem); assert.equal(igual.d.r.error, undefined, 'a mesma ordem devolve o recibo guardado'); assert.equal(eu(a).jobs.length, treino); await a.estado(); assert.equal(a.s.fav.length, total)
      passo('ordem repetida, vencida ou com identificador antigo: um efeito só e resposta certa')
    }
    {
      // Pedido malformado: recusa clara, o servidor segue e nada estranho vai para o banco.
      await a.estado(); for (const t of ['\u0000', 'constructor', '__proto__', 'x'.repeat(3000), '\ud800']) { const r = await a.pede('/command', a.ordem(t, {})); assert(r.status === 200 && r.d.r.error === 'INVALID', JSON.stringify(t).slice(0, 30) + ' ' + r.status) }
      await avancar(1); const tipos = (await banco.dono.query('select distinct tipo from jogo.operacoes')).rows.map((r) => r.tipo); assert(tipos.every((t) => permitidos.has(t) || t === 'desconhecida'), tipos.join())
      const o = a.ouvir(); await B.espera(300); for (let n = 0; n < 30; n++) try { o.ws.send('x'.repeat(200)) } catch {} assert([4001, 4008].includes(await o.fim))
      passo('pedidos malformados e conexão que insiste: recusados sem afetar ninguém')
    }
    // ---------- classificação ----------
    { await a.estado(); for (const k of K.RANKINGS) { const l = K.rankTable(a.s, k.id); assert(l.length > 1 && l.every((x) => Number.isFinite(x.value)), 'classificação ' + k.id) }
      const real = K.rankTable(s.mundo.mundo(), 'abates').map((x) => x.value), visto = K.rankTable(a.s, 'abates').map((x) => x.value); assert.deepEqual(visto, real, 'abates iguais aos do servidor')
      await faz(b, 'perfil', { op: 'privacidade', campo: 'numeros', valor: 'ninguem' }, () => true); await a.estado(); const q = a.s.bots.find((x) => String(x.base) === String(b.s.base)); assert.equal(q.reservado, true); assert.equal(q.aprox, undefined); assert.equal(q.stats, undefined); assert(!K.rankTable(a.s, 'forca').some((x) => x.b === q))
      const texto = JSON.stringify(a.s.bots); for (const x of [b, c, d]) assert(!texto.includes(x.id)); assert(!a.s.bots.some((x) => x.army || x.hurt || x.tech || x.r || x.inventory || x.mail || x.ledger)); passo('classificações certas para quem olha; quem escondeu os números fica de fora; nada privado sai')
      // O aplicativo anterior recebe as listas que esperava, sempre vazias.
      const v82 = await B.cliente(s.porta, a.token).pede('/state', undefined, { 'X-Versao': '82' }); assert(v82.d.s.bots.every((x) => sum(x.army) === 0 && sum(x.hurt) === 0 && x.tech.length === 0 && !x.r)) }
    await faz(c, 'allyLeave', {}, (n) => n.region.clan !== clan); for (const g of G()) livro(g)
    // ---------- reinício ----------
    { for (const x of todos) await x.estado(); const antes = todos.map((x) => structuredClone(x.s)); await s.parar(); await ligar(); assert(core.valid(s.mundo.mundo()))
      for (const [n, x] of todos.entries()) { x.religar(s.porta); await x.estado(); for (const k of ['levels', 'inventory', 'tech', 'gear', 'legado', 'fav', 'goals', 'tier', 'branch', 'layout', 'region', 'army', 'hurt']) assert.deepEqual(x.s[k], antes[n][k], k + ' depois do reinício') }
      passo('reinício final: as quatro contas continuam iguais') }
    const faltam = [...permitidos].filter((t) => !usados.has(t) && !naAuditoria.has(t)); assert.deepEqual(faltam, [], 'ordens que nenhum teste do servidor manda')
    assert.deepEqual(falhas, [], falhas.length + ' defeito(s):\n' + falhas.join('\n'))
    console.log('convivência online OK · ' + usados.size + ' ordens aqui, ' + permitidos.size + ' no total com a auditoria')
  } catch (e) { console.error(e.message.slice(0, 3000), e.stack.split('\n').filter((l) => /testes/.test(l)).slice(0, 3).join('\n')); if (falhas.length) console.error('antes disso:\n' + falhas.join('\n')); process.exitCode = 1 }
  finally { await s?.parar().catch(() => {}); emissor.fechar(); await banco.largar().catch(() => {}); setTimeout(() => process.exit(), 500).unref() }
})()

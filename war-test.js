const ok = require('node:assert/strict')
let old = migrate(JSON.parse(require('fs').readFileSync('legacy.json', 'utf8')))
ok(valid(old))
ok.equal(old.jobs.length, 2)
simulate(old, 130000)
ok(old.returned)
ok.equal(old.levels[1], 1)
ok.equal(sum(old.army) + sum(old.hurt), 20)
// Regra mudou na 0.62.0: a partida migrada recebe VIP 1 (produção +2%).
ok.equal(old.stock[0], 60 * 3600000 + Math.round(22000 * (1 + vipProducao(old))) * 120)
ok(valid(old))
function kingdoms() {
  let w = newWorld(0)
  for (let b of w.bots) b.next = 10000000
  return w
}
function soldiers(a) {
  return (
    sum(a.army) +
    sum(a.hurt) +
    sum(a.dead) +
    a.region.loan +
    sum(a.jobs.flatMap((j) => [...(j.a || []), ...(j.wounds || [])]))
  )
}
let w = kingdoms(),
  b = w.bots[0],
  raid = { action: 'raid', p: b.base, a: [40, 0, 0, 0] }
w.army[0] = 40
w.levels[3] = 1
b.army[0] = 6
b.levels[3] = 1
b.levels[12] = 1
b.levels[0] = 8 // só cidade estabelecida (castelo 8) pode ser saqueada: proteção de iniciante universal
b.r = [3065, 3000, 3060, 2950] // armazém nível 1 protege 3.000
ok.throws(() => act(w, 'march', raid), /SHIELD/)
ok.equal(w.army[0], 40)
act(w, 'march', { ...raid, confirm: true })
let eta = w.jobs[0].end
ok.equal(w.region.shield, 0)
// 0.68: nenhuma marcha desvia. O caminho gravado é a reta entre a origem e o destino.
ok.deepEqual(w.jobs[0].route.stops, [w.base, b.base])
simulate(w, eta)
ok.equal(w.mail[0].title, 'Cidade vencida')
ok.deepEqual(b.r, [3000, 3000, 3000, 2950])
ok.deepEqual(w.r, [1500, 1500, 600, 200])
ok.equal(hpWall(b), 80)
ok.equal(b.mail[0].title, 'Cidade saqueada')
simulate(w, eta * 2)
ok.deepEqual(w.r, [1565, 1500, 660, 200])
ok.equal(soldiers(w), 40)
ok.equal(soldiers(b), 6)
act(b, 'repair', {}, w)
ok.equal(hpWall(b), 100)
ok.throws(() => act(w, 'march', { ...raid, a: [1, 0, 0, 0] }), /PROTECTED/)
ok(valid(w))
let r = kingdoms()
act(r, 'join', { i: 0 })
act(r, 'give', {})
ok.throws(() => act(r, 'give', {}))
act(r, 'build', { i: 1 })
act(r, 'help', { i: 1 })
ok.equal(r.jobs[0].end, 1600)
ok.throws(() => act(r, 'help', { i: 1 }))
act(r, 'support', {})
let f = stationed(r, r)[0].b
ok.equal(f.army[0], 10)
simulate(r, 40000)
ok.equal(stationed(r, r)[0].j.kind, 'hold')
let enemy = r.bots[1]
ok.throws(() => act(enemy, 'march', { a: [20, 0, 0, 0], p: home, action: 'raid' }, r), /PROTECTED/)
r.region.shield = 0
r.levels[0] = 8 // o alvo precisa estar fora da proteção de iniciante
act(enemy, 'march', { a: [20, 0, 0, 0], p: home, action: 'raid' }, r)
simulate(r, 800000)
ok.equal(stationed(r, r).length, 0)
ok.equal(soldiers(f), 20)
ok.equal(soldiers(enemy), 20)
ok.equal(soldiers(r), 20)
ok(valid(r))
let targetPoint
for (let x = home[0]-10; x < home[0]+10; x++)
  for (let y = home[1]-10; y < home[1]+10; y++)
    if (tile([x, y]).k === 4 && !same([x, y], first) && tile([x, y]).l === 1) targetPoint = [x, y]
for (let recall of [true, false]) {
  let v = kingdoms()
  v.levels[0] = 2
  v.levels[3] = 1
  act(v, 'join', { i: 0 })
  act(v, 'march', { action: 'rally', a: [20, 0, 0, 0], p: targetPoint })
  let ally = town(v, v.jobs[0].partner)
  ok.equal(v.jobs[0].start, 15000)
  ok.equal(ally.army[0], 10)
  if (recall) act(v, 'recall', { i: 1 })
  simulate(v, 400000)
  ok.equal(soldiers(ally), 20)
  ok.equal(soldiers(v), 20)
  if (!recall) {
    ok.equal(v.mail[1].title, 'Vitória conjunta')
    ok.equal(ally.r[0] + v.r[0], 3130)
    ok.equal(v.region.xp[0], 10)
  } else ok.equal(ally.r[0] + v.r[0], 3000)
  ok(valid(v))
}
let u = newWorld(0)
simulate(u, day * 35) // rivais só saqueiam cidades estabelecidas (castelo 8+)
ok(valid(u))
ok(u.bots.some((b) => b.region.raids))
let y = kingdoms()
y.army[0] = 100
y.levels[0] = 3
y.levels[3] = 1
y.hurt[0] = 500 // hospital nível 1 lotado (500 leitos)
act(y, 'march', { p: targetPoint, a: [3, 0, 0, 0], action: 'attack' })
simulate(y, 400000)
ok.equal(y.hurt[0], 500)
ok.equal(y.dead[0], 3)
console.log('Regional rules OK')
let eventWorld = kingdoms(),
  challenger = eventWorld.bots[1]
act(eventWorld, 'signup', {})
act(challenger, 'signup', {}, eventWorld)
ok.throws(() => act(eventWorld, 'signup', {}))
simulate(eventWorld, registration)
let invade = { p: capital, action: 'capital', a: [2, 0, 0, 0] }
act(eventWorld, 'march', invade)
simulate(eventWorld, eventWorld.jobs.find(j=>j.action==="capital").end)
ok.equal(eventWorld.cup.owner, 0)
ok(valid(eventWorld))
act(challenger, 'march', { ...invade, a: [20, 0, 0, 0] }, eventWorld)
simulate(eventWorld, challenger.jobs.find(j=>j.action==="capital").end)
ok.equal(eventWorld.cup.owner, 2)
ok.equal(cupAttempts(eventWorld.cup,0),1) // Retrying is now permitted after cooldown and return.
simulate(eventWorld, finalBell)
ok.equal(eventWorld.cup.winner, 2)
let rewards = challenger.r.slice()
simulate(eventWorld, finalBell + 200000)
ok.deepEqual([0,2,3].map(k=>challenger.r[k]), [0,2,3].map(k=>rewards[k])) // comida cai com o consumo das tropas
ok(challenger.r[1] <= rewards[1])
ok.equal(challenger.boost, 6)
ok.equal(soldiers(eventWorld), 20)
ok.equal(soldiers(challenger), 20)
ok(valid(eventWorld))
simulate(eventWorld, cycle)
ok.equal(eventWorld.cup.owner, -1)
ok.equal(eventWorld.cup.entries.length, 0)
let tie = kingdoms()
tie.cup.entries = [3, 0]
tie.cup.totals[3] = tie.cup.totals[0] = 1000
settleCup(tie)
ok.equal(tie.cup.winner, 3)
console.log('Capital OK')

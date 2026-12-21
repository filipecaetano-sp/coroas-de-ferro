const ok = require('node:assert/strict')
let old = migrate(JSON.parse(require('fs').readFileSync('legacy2.json', 'utf8')))
ok(valid(old))
ok.equal(old.region.clan, 1)
simulate(old, 40000)
ok.equal(old.levels[1], 1)
ok.equal(old.schema, 3)
let w = newWorld(1000),
  p = legacyPoint([68,64])
for (let b of w.bots) b.next = 10000000
w.levels[0] = 2
w.levels[14] = 1
w.levels[3] = 1
w.army[0] = 60
act(w, 'march', { a: [40, 0, 0, 0], p, action: 'attack' })
let at = w.jobs[0].end
simulate(w, at)
ok.equal(owner(w, p), w)
ok.throws(() => act(w, 'march', { p, a: [2, 0, 0, 0], action: 'attack' }))
simulate(w, at + 1800000)
let prior = w.r.slice()
act(w, 'tax', {})
ok.deepEqual(
  w.r,
  prior.map((n, k) => n + [40, 30, 20, 10][k]),
)
ok.throws(() => act(w, 'tax', {}))
act(w, 'fortify', { p })
ok.equal(fortGuard(w, p)[0], 16)
let rival = w.bots[0]
act(w, 'pact', { p: rival.base })
ok.throws(() => act(rival, 'march', { p: home, action: 'raid', a: [2, 0, 0, 0] }, w), /TREATY/)
ok.throws(() => act(rival, 'march', { p, action: 'attack', a: [2, 0, 0, 0] }, w), /PROTECTED/)
simulate(w, at + 3600001)
act(w, 'join', { i: 1 })
rival.army[0] = 40
act(rival, 'march', { p, a: [40, 0, 0, 0], action: 'attack' }, w)
simulate(w, at + 3800000)
ok.equal(owner(w, p), rival)
ok.equal(w.estates.lands.length, 0)
let ally = w.bots[1]
askHelp(w, ally)
let support = { p: ally.base, i: ally.estates.requests[0].id }
act(w, 'supply', support)
ok.throws(() => act(w, 'supply', support))
ok.equal(w.estates.honor, 1)
ok(valid(w))
console.log('Frontier OK')

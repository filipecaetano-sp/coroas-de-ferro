const flags = ['Âmbar', 'Ébano', 'Granito', 'Aurora', 'Safira', 'Cedro', 'Argila', 'Marfim']
function fiefName(p) {
  return 'Forte de ' + flags[terrainHash(p[0], p[1]) % flags.length]
}
function estates() {
  return {
    lands: [] as any[],
    treaty: null as any,
    tributes: zero(),
    honor: 0,
    requests: [] as any[],
    notices: [] as any[],
    taken: 0,
  }
}
function owner(w, p) {
  return governors(w).find((b) => b.estates.lands.some((d) => same(d.p, p)))
}
function fortGuard(w, p) {
  let d = owner(w, p)?.estates.lands.find((v) => same(v.p, p))
  const regiao=regionInfo(p).guarda
  let a = guard(p).map(v=>Math.round(v*regiao))
  if (d) a[0] += d.rank * 6
  return a
}
function territoryLimit(b){return 1+Math.floor((b.levels[0]-1)/4)+Math.floor((b.levels[14]||0)/5)}
function fortifyCost(f){return [480,0,360,120].map(v=>Math.round(v*(1+.4*(tile(f.p).l-1))*(f.rank+1)**1.4))}
function fortYield(d) {
  let l = tile(d.p).l + d.rank
  return [80, 60, 40, 20].map((n) => n * l)
}
function taxes(b,t,legacy=false){
  let total = b.estates.tributes.slice()
  const rende=1+estudo(b,'tributos')
  for (let d of b.estates.lands)
    fortYield(d).forEach((v, k) => (total[k] += Math.min(Math.max(0,t-d.since),legacy?Infinity:ECONOMY.fortHours*3600000)*Math.floor(v*rende)))
  return total
}
function accrue(b, t) {
  b.estates.tributes = taxes(b, t)
  for (let d of b.estates.lands) d.since = t
}
function inform(b, t, kind, p) {
  b.estates.notices.unshift({ t, kind, p })
  b.estates.notices.length = Math.min(25, b.estates.notices.length)
  b.v++
}
function pact(a, b, t) {
  if(a.naps?.includes(b.region.clan))return true
  let x = a.estates.treaty
  return x && same(x.p, b.base) && x.until > t
}
function protectedFort(w, b, p) {
  let d = owner(w, p)
  return !!d && (b === d || allied(b, d) || pact(b, d, w.t))
}
function annex(w, b, j) {
  check(tile(j.p).k===5&&!capitalDistrict(j.p),'IMPERIAL_SHIELD')
  if(b.estates.lands.length>=territoryLimit(b))return false
  let old = owner(w, j.p)
  if (old) {
    accrue(old, w.t)
    old.estates.lands = old.estates.lands.filter((d) => !same(d.p, j.p))
    inform(old, w.t, 'Perda de território', j.p)
  }
  b.estates.lands.push({ p: j.p.slice(), since: w.t, rank: 0 })
  b.estates.taken++
  j.conquest = true
  inform(b, w.t, 'Conquista', j.p)
  return true
}
function askHelp(w, b) {
  if (b.region.clan < 0) return
  let e = b.estates
  e.requests = e.requests.filter((m) => m.end > b.t)
  if (e.requests.length || b.r[0] > cap(b) * 0.95) return
  e.requests.push({ id: ++b.id, end: b.t + 600000 })
}
function frontierOrder(w, b, type, i, p, n) {
  let e = b.estates,
    d = town(w, p)
  switch (type) {
    case 'tax': {
      accrue(b, b.t)
      let due = e.tributes.map((v) => Math.floor(v / 3600000))
      check(sum(due) > 0, 'EMPTY')
      due.forEach((v, i) => (e.tributes[i] -= v * 3600000))
      retiradaEstoque(b,'arrecadacao',due)
      credit(b, due, 'Renda dos territórios')
      break
    }
    case 'fortify': {
      let f = e.lands.find((f) => same(f.p, p))
      check(f && f.rank < 3)
      spend(b,fortifyCost(f),'Fortificação')
      accrue(b, b.t)
      f.rank++
      break
    }
    case 'offer': {
      check(n===0||n===1,'INVALID')
      answerOffer(w,b,p,n===1)
      break
    }
    case 'pact': {
      check(d && d !== b && !d.human && !allied(b, d) && b.levels[14] > 0, 'REQUIREMENT')
      check(![d, b].some((x) => x.estates.treaty?.until > w.t), 'TREATY')
      check(
        ![d, b].some((x) =>
          x.jobs.some(
            (j) => hostile(j.action) && j.kind === 'out' && same(j.p, x === b ? d.base : b.base),
          ),
        ),
        'TREATY',
      )
      const terms=pactTerms(w,b,d)
      check(!terms.motivo,'PACT_REFUSED')
      spend(b, terms.cost, 'Tratado')
      let until = w.t + 1800000 * b.levels[14]
      b.estates.treaty = { p: d.base, until }
      d.estates.treaty = { p: b.base, until }
      inform(d, w.t, 'Tratado de paz', b.base)
      break
    }
    case 'supply': {
      check(
        d && d !== b && allied(b, d) && d.estates.requests.some((x) => x.id === i && x.end > w.t),
        'EXPIRED',
      )
      let cost = [60, 40, 0, 0]
      spend(b, cost, 'Ajuda diplomática')
      credit(d, cost, 'Suprimentos aliados')
      d.estates.requests = d.estates.requests.filter((x) => x.id !== i)
      e.honor++
      b.boost = Math.min(itemLimit,b.boost+1)
      d.v++
      break
    }
    default:
      throw Error('INVALID')
  }
}
function validEstate(b) {
  const e = b.estates,
    n = (x) => Number.isSafeInteger(x) && x >= 0,
    point = (p) => Array.isArray(p) && p.length === 2 && p.every((v) => n(v) && v < size)
  return (
    !!e &&
    n(e.honor) &&
    n(e.taken) &&
    Array.isArray(e.tributes) &&
    e.tributes.length === 4 &&
    e.tributes.every(n) &&
    Array.isArray(e.lands) &&
    e.lands.every((d) => point(d.p) && tile(d.p).k === 5 && n(d.since) && n(d.rank) && d.rank <= 3) &&
    Array.isArray(e.requests) &&
    e.requests.every((m) => n(m.end) && n(m.id)) &&
    Array.isArray(e.notices) &&
    e.notices.every((m) => point(m.p) && n(m.t) && typeof m.kind === 'string') &&
    (!e.treaty || (point(e.treaty.p) && n(e.treaty.until)))
  )
}

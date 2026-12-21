// Logistics and regional rules, schema 2
const clans = ['Lobos do Norte', 'Sóis do Vale'],
  day = 86400000
function district(t) {
  return {
    xp: zero(),
    talents: zero(),
    gear: zero(),
    loan: 0,
    reserved: 0,
    shield: t + day,
    breach: 0,
    peace: 0,
    clan: -1,
    joined: 0,
    points: [0, 0],
    gift: 0,
    wins: 0,
    raids: 0,
    support: 0,
    dispatches: 0,
  }
}
function migrate(w) {
  if (w?.schema === 1 && Array.isArray(w.bots)) {
    for (let [i, b] of [w, ...w.bots].entries()) {
      if (b.schema !== 1) throw Error('SAVE')
      b.cup = season(b.start + Math.floor((b.t - b.start) / cycle) * cycle)
      if (b.t - b.cup.start >= finalBell) b.cup.done = true
      b.region = district(b.start)
      b.schema = 2
      if (i) {
        b.region.clan = (i - 1) % 2
        b.region.shield = 0
      }
    }
  }
  if (w?.schema === 2 && Array.isArray(w.bots)) {
    for (let b of [w, ...w.bots]) {
      if (b.schema !== 2 || b.levels.length !== 14) throw Error('SAVE')
      b.human = false
      b.levels.push(0, 0)
      b.estates = estates()
      b.schema = 3
    }
  }
  if(w && Array.isArray(w.bots)) {
  const missing=w.court===undefined
  for(const b of [w,...w.bots]) {
    if(b.cup&&b.cup.lastDispatch===undefined)b.cup.lastDispatch=Array(13).fill(0)
    if(b.cup&&b.cup.events===undefined)b.cup.events=[]
    if(b.imperialHistory===undefined){
      b.imperialHistory=[]
      // Reconstruct the last completed season only; never repeat rewards.
      if(b===w&&b.cup?.done)archiveCup(w)
    }
    if(b.court===undefined)b.court=courtState()
    if(b.royalRole===undefined)b.royalRole=-1
    if(b.stockCarry===undefined && Array.isArray(b.stock)){
      b.stockCarry=b.stock.map(v=>Math.round((v-Math.floor(v))*10))
      b.stock=b.stock.map((v,i)=>Math.floor(v)+Math.floor(b.stockCarry[i]/10))
      b.stockCarry=b.stockCarry.map(v=>v%10)
    }
    if(b.inventory===undefined)b.inventory={}
    if(b.audit===undefined)b.audit=[]
    if(b.dailyNext===undefined)b.dailyNext=b.t+day
    if(b.dailyStep===undefined)b.dailyStep=0
    if(b.strategy===undefined)b.strategy=strategyState(b.t)
    if(b.activity===undefined)b.activity=activityState(b.t,b.levels[0])
    else migrateActivity(b)
    if(b.lordXP===undefined)b.lordXP=legacyLordXP(b)
    if(b.lordClaimed===undefined)b.lordClaimed=0
    migrateCityLayout(b)
    ensureBeacon(b)
  }
  if(w.mapRevision===undefined)migrateRealmCoordinates(w)
  for(const b of [w,...w.bots])if(b.economyRevision===undefined){
    // Preserve every tribute already accrued at the saved timestamp. New accrual is bounded.
    b.estates.tributes=taxes(b,b.t,true);for(const f of b.estates.lands)f.since=b.t
    b.economyRevision=ECONOMY.revision
    if(w.pioneer&&b!==w&&!b.human)b.pioneer=true
  }
  if(missing&&w.cup.done&&w.cup.winner>=0)crownCourt(w,w.cup.winner)
  }
  return w
}
function segmentImperial(a,b){
  if(capitalDistrict(a)||capitalDistrict(b))return true
  const [cx,cy]=project(capital),[ax,ay]=project(a),[bx,by]=project(b)
  let lo=0,hi=1
  for(const [v,d,min,max] of [[ax-cx,bx-ax,imperialBounds.left,imperialBounds.right],[ay-cy,by-ay,imperialBounds.top,imperialBounds.bottom]]){
    if(!d){if(v<min||v>max)return false;continue}
    const t1=(min-v)/d,t2=(max-v)/d
    lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2))
    if(lo>hi)return false
  }
  return true
}
function detourImperial(stops){
  const [cx,cy]=project(capital),padding=240
  const corners=[[imperialBounds.left-padding,imperialBounds.top-padding],[imperialBounds.right+padding,imperialBounds.top-padding],[imperialBounds.left-padding,imperialBounds.bottom+padding],[imperialBounds.right+padding,imperialBounds.bottom+padding]].map(([x,y])=>inverse(cx+x,cy+y))
  const result=[stops[0]]
  for(let j=1;j<stops.length;j++){
    const a=stops[j-1],b=stops[j]
    if(!segmentImperial(a,b)||capitalDistrict(a)||capitalDistrict(b)){result.push(b);continue}
    const nodes=[a,b,...corners],dist=nodes.map(()=>Infinity),prev=nodes.map(()=>-1),seen=new Set()
    dist[0]=0
    for(let k=0;k<nodes.length;k++){
      const i=nodes.map((_,i)=>i).filter(i=>!seen.has(i)).sort((a,b)=>dist[a]-dist[b])[0]
      if(!Number.isFinite(dist[i]))break
      if(i===1)break
      seen.add(i)
      nodes.forEach((q,n)=>{if(!seen.has(n)&&n!==i&&!segmentImperial(nodes[i],q)){
        const d=dist[i]+distance(nodes[i],q)
        if(d<dist[n]){dist[n]=d;prev[n]=i}
      }})
    }
    let path=[],i=1
    if(prev[i]>=0){while(i>0){path.unshift(nodes[i]);i=prev[i]}result.push(...path)}
    else result.push(b)
  }
  return result
}
// Save migration: keep old terrain identity, including occupied forts. Forts
// eclipsed by the new district are moved to the nearest free same-level fort.
function migrateRealmCoordinates(w){
  const all=governors(w),relocated=new Map(),reserved=new Set()
  const oldCoord=p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isInteger(n)&&n>=0&&n<128)
  if(!all.every(b=>oldCoord(b.base)))throw Error('SAVE')
  const moved=p=>{if(!oldCoord(p))throw Error('SAVE');return legacyPoint(p)}
  for(const b of all)for(const f of b.estates.lands)reserved.add(String(moved(f.p)))
  for(const b of all)for(const f of b.estates.lands){
    const q=moved(f.p)
    if(tile(q).k===5)continue
    const level=1+terrainHash(...q)%5
    let replacement=null
    for(let r=1;r<=80&&!replacement;r++){
      const candidates=[]
      for(let x=q[0]-r;x<=q[0]+r;x++)for(let y=q[1]-r;y<=q[1]+r;y++){
        if(Math.max(Math.abs(x-q[0]),Math.abs(y-q[1]))!==r)continue
        const p=[x,y],t=tile(p)
        if(t.k===5&&t.l===level&&!reserved.has(String(p)))candidates.push(p)
      }
      candidates.sort((a,b)=>distance(a,q)-distance(b,q)||a[0]-b[0]||a[1]-b[1])
      replacement=candidates[0]
    }
    if(!replacement)throw Error('SAVE')
    relocated.set(String(f.p),replacement);reserved.add(String(replacement))
  }
  const location=p=>relocated.get(String(p))||moved(p)
  for(const b of all){
    if(b.mapRevision!==undefined)throw Error('SAVE') // all pre-revision cities migrate once
    b.base=moved(b.base)
    const oldFortNotices=[]
    for(const f of b.estates.lands){const old=f.p;f.p=location(old);if(relocated.has(String(old)))oldFortNotices.push(f.p)}
    if(b.estates.treaty)b.estates.treaty.p=moved(b.estates.treaty.p)
    b.estates.notices.forEach(n=>n.p=location(n.p))
    for(const p of oldFortNotices)inform(b,b.t,'Fortaleza realocada pela expansão imperial',p)
    b.fav=b.fav.map(p=>same(p,[64,64])?capital.slice():location(p)).filter((p,i,a)=>a.findIndex(o=>same(o,p))===i)
    const used={}
    for(const [key,t] of Object.entries(b.used)){
      const p=location(key.split(',').map(Number))
      if(!capitalDistrict(p))used[String(p)]=t
    }
    b.used=used
    for(const j of [...b.jobs,...b.mail]){
      if(j.partner)j.partner=moved(j.partner)
      if(j.previous)j.previous=String(moved(j.previous.split(',').map(Number)))
      if(j.p){j.p=j.action==='capital'?capital.slice():location(j.p)
        if(j.route)j.route=route(j.p,b.base)
      }
    }
    b.mapRevision=mapRevision;b.v++
  }
}
function route(p, base = home) {
  let stops = [base]
  if ((base[0] - riverX) * (p[0] - riverX) < 0) {
    let best = Infinity,
      y = 0,
      d = base[0] > riverX ? 1 : -1
    for (let n = 0; n < size; n += 6) {
      let cost = distance([riverX + d, n], base) + distance([riverX - d, n], p)
      if (cost < best) {
        y = n
        best = cost
      }
    }
    stops.push([riverX + d, y], [riverX - d, y])
  }
  stops.push(p)
  if(!capitalDistrict(p))stops=detourImperial(stops)
  let weight = [],
    len = 0
  for (let k = 1; k < stops.length; k++) {
    let a = stops[k - 1],
      b = stops[k],
      dist = distance(b, a),
      road = a[1] === b[1] && a[1] % 6 === 0
    let terrain = [0, 2, 3].includes(tile(b).k) ? 1.18 : 1
    len += dist
    weight.push(dist * (road && !same(p, first) ? 3 : 4) * terrain)
  }
  return { stops, weight, len }
}
function travel(p, a, base = home) {
  return Math.max(
    1,
    Math.ceil(sum(route(p, base).weight) / Math.min(...a.map((n, i) => (n ? stats[i][3] : 2)))),
  )
}
function town(w, p) {
  return [w, ...w.bots].find((b) => same(p, b.base))
}
let peerName = ''
function lord(p) {
  if (peerName && same(p, seats[0])) return peerName
  return same(p, home)
    ? peerName === 'Valedouro'
      ? 'Altamar'
      : 'Valedouro'
    : rivals[seats.findIndex((a) => same(a, p))] + ' · IA'
}
function allied(a, b) {
  return a.region.clan >= 0 && a.region.clan === b.region.clan
}
function safeUntil(b) {
  return Math.max(b.region.shield, b.region.peace)
}
function reserve(b) {
  return b.pioneer && b.levels[4]>=5 ? Math.floor(cap(b)*.45) : 250 * b.levels[4]
}
function hpWall(b) {
  return Math.max(0, 100 * b.levels[12] - b.region.breach)
}
function wallBonus(b) {
  return Math.ceil(hpWall(b) / 40)
}
function freeBeds(b) {
  return Math.max(
    0,
    beds(b) - b.region.reserved - sum(b.hurt) - sum(b.jobs.flatMap((j) => j.wounds || (j.kind==='heal'?j.a:[]))),
  )
}
function harm(b, a, left) {
  let free = freeBeds(b),
    w = zero(),
    loss = zero()
  for (let i = 0; i < 4; i++) {
    let n = a[i] - left[i]
    w[i] = Math.min(free, Math.ceil(0.75 * n))
    free -= w[i]
    loss[i] = n - w[i]
    b.dead[i] += loss[i]
  }
  return { w, loss }
}
function spend(b, d, cause) {
  check(
    d.every((v, i) => b.r[i] >= v),
    'INSUFFICIENT_RESOURCES',
  )
  book(
    b,
    d.map((v) => -v),
    cause,
  )
}
function repairCost(b) {
  let n = b.region.breach
  return [Math.ceil(n / 2), 0, Math.ceil(n / 3), 0]
}
function clanLevel(w, c) {
  return c < 0 ? 0 : Math.min(5, Math.floor(w.region.points[c] / 4))
}
function regionOrder(s, type, i, w) {
  let r = s.region,
    c = r.clan
  switch (type) {
    case 'talent':
      check(
        Number.isInteger(i) && i >= 0 && i < 3 && r.talents[i] < talentLimit(s) && r.xp[i] >= talentXP(1+r.talents[i]),
      )
      r.talents[i]++
      break
    case 'gear':
      check(Number.isInteger(i) && i >= 0 && i < 3 && !r.gear[i])
      spend(s, [80, 0, 0, 40], 'Equipamento')
      r.gear[i] = 1
      break
    case 'repair':
      check(r.breach > 0)
      spend(s, repairCost(s), 'Reparo')
      r.breach = 0
      break
    case 'join':
      check(
        [0, 1].includes(i) &&
          i !== c &&
          s.t >= r.joined &&
          !s.jobs.some((j) => j.p) &&
          !stationed(w, s).length,
      )
      r.clan = i
      r.joined = s.t + 3600000
      break
    case 'give':
      syncStrategy(s)
      check(c >= 0 && s.t >= r.gift && s.strategy.donations<6,'REQUIREMENT')
      check(s.strategy.merit<maxMerit,'STORE_LIMIT')
      spend(s, donationCost(s), 'Contribuição')
      w.region.points[c]=Math.min(20,w.region.points[c]+1)
      s.strategy.donations++;addMerit(s,donationMerit(s))
      r.gift = s.t + 900000
      break
    case 'help': {
      let j = s.jobs.find((m) => m.id === i)
      check(c >= 0 && j && !j.p && !j.helped && j.end > s.t)
      j.helped = true
      j.end -= Math.min(60000+Math.max(0,s.levels[14]-1)*30000, Math.ceil((j.end - s.t) * 0.2))
      advance(s, s.t, w)
      break
    }
    case 'support': {
      check(c >= 0 && s.t >= r.support && !stationed(w, s).length)
      let bot = w.bots
        .filter(
          (b) => b !== s && !b.human && allied(s, b) && b.army[0] >= 15 && !b.jobs.some((j) => j.p),
        )
        .sort((a, b) => distance(a.base, s.base) - distance(b.base, s.base))[0]
      check(bot, 'NO_ALLY')
      advance(bot, s.t, w)
      act(bot, 'march', { p: s.base, a: [10, 0, 0, 0], action: 'assist' }, w)
      r.support = s.t + 1800000
      break
    }
    default:
      throw Error('INVALID')
  }
}
function stationed(w, s) {
  return w.bots.flatMap((b) =>
    b.jobs
      .filter((j) => same(j.p, s.base) && j.action === 'assist' && j.kind !== 'back')
      .map((j) => ({ b, j })),
  )
}
function cityArrival(w, s, j) {
  let b = town(w, j.p),
    ms = travelDuration(j)
  j.original = j.a.slice()
  j.loot = zero()
  j.wounds = zero()
  j.loss = zero()
  if (j.action === 'assist' && b && allied(b, s)) {
    j.kind = 'hold'
    j.duration = ms
    j.start = s.t
    j.end = s.t + 600000
    s.jobs.push(j)
    return
  }
  if (
    !b ||
    j.action === 'assist' ||
    (j.action === 'raid' && (allied(s, b) || pact(s, b, s.t) || safeUntil(b) > s.t))
  ) {
    back(s, j, ms)
    report(s, j, 'Destino protegido · retirada')
    return
  }
  let aux = stationed(w, b).filter((x) => x.j.kind === 'hold')[0]
  j.guard = b.army.slice()
  if (aux) j.guard[0] += aux.j.a[0]
  j.fort = hpWall(b)
  j.protected = reserve(b)
  if (j.action === 'scout') {
    j.intel={castle:b.levels[0],formation:b.strategy.formation,defense:Math.round(defenseSkill(b)*1000)/1000,loot:b.r.map(v=>Math.max(0,v-reserve(b)))}
    back(s, j, ms)
    report(s, j, 'Espionagem concluída')
    return
  }
  let wall = wallBonus(b),
    bonus = attackSkill(s, j),
    defense = defenseSkill(b)
  let result = fight(j.a, j.guard, bonus, wall, defense,j.formation||0,b.strategy.formation)
  j.battle = { ...result, bonus, wall, defense, rules: 2 }
  let dmg = harm(s, j.a, result.left)
  j.loss = dmg.loss
  j.wounds = dmg.w
  j.a = result.left
  let left = result.enemy.slice()
  if (aux) {
    let n = aux.j.a[0],
      survive = Math.min(left[0], Math.round((left[0] * n) / j.guard[0]))
    left[0] -= survive
    let hits = harm(aux.b, aux.j.a, [survive, 0, 0, 0])
    aux.j.a[0] = survive
    aux.j.wounds[0] += hits.w[0]
    aux.j.loss[0] += hits.loss[0]
    j.supportLoss = n - survive
  }
  let defender = b.army.slice(),
    d = harm(b, defender, left)
  b.army = left
  d.w.forEach((v, k) => (b.hurt[k] += v))
  j.damage = Math.min(hpWall(b), Math.ceil(sum(j.original) / 2) + 15 * j.original[3])
  b.region.breach += j.damage
  if (result.win) {
    s.region.wins++
    let room = cargo(s, j)
    j.loot = b.r.map((n) => {
      let v = Math.min(Math.max(0, n - reserve(b)), room)
      room -= v
      return v
    })
    spend(b, j.loot, 'Saque por ' + lord(s.base))
  } else b.region.wins++
  if (!b.jobs.some((k) => k.q === officers[2])) b.region.xp[2] += 10
  b.region.peace = s.t + (b.pioneer && !s.human && s!==w && b.levels[0]>=5 ? 21600000 : 3600000)
  b.v++
  back(s, j, ms)
  report(s, j, result.win ? 'Cidade vencida' : 'Ataque repelido')
  report(
    b,
    {
      ...j,
      p: s.base,
      original: defender,
      a: left,
      guard: j.original,
      wounds: d.w,
      loss: d.loss,
      defending: true,
    },
    result.win ? 'Cidade saqueada' : 'Defesa vitoriosa',
  )
}
// Every castle begins with a small wooden beacon, even on imported saves.
// A pending legacy first construction is preserved; canceling it restores the
// starter beacon without consuming resources or granting duplicated XP.
function ensureBeacon(b){
 if(b.levels[13]||b.jobs.some(j=>j.kind==='build'&&j.i===13))return false
 if(b.layout){const p=suggestParcel(b,13);if(!p)throw Error('SAVE');b.layout[13]=p}
 b.levels[13]=1;b.v++;return true
}
const beaconMilestones=[
 [1,'Aviso de ataque e contagem regressiva'],
 [2,'Identidade do invasor'],
 [3,'Coordenadas de origem'],
 [4,'Estimativa de tropas'],
 [6,'Número exato de tropas'],
 [8,'Composição por classe'],
 [12,'Formação de combate'],
 [16,'Comandante da marcha'],
 [20,'Bônus ofensivo'],
 [24,'Duração total da marcha'],
 [28,'Estimativa de dano ao muro'],
 [32,'Nível do castelo inimigo'],
 [36,'Aliança do invasor'],
 [40,'Poder ofensivo estimado e avaliação do risco'],
]
function incomingRaids(state){
 return state.bots.flatMap(b=>b.jobs.filter(j=>j.kind==='out'&&j.action==='raid'&&same(j.p,state.base)&&j.end>state.t)
 .map(j=>({b,j,key:b.base.join(',')+':'+(j.id??j.start)}))).sort((a,b)=>a.j.end-b.j.end)
}
function beaconIntel(defender,b,j){
 const l=defender.levels[13]||1,amount=sum(j.a||zero()),result:any={eta:j.end,level:l}
 // Only facts known to this level are materialized. Server snapshots call
 // this function before serializing any military data to the player.
 if(l>=2)result.name=b.cityName||(b.human?(same(b.base,home)?'Valedouro':'Altamar'):lord(b.base))
 if(l>=3)result.origin=b.base.slice()
 if(l>=4&&l<6){const range=Math.max(10,Math.ceil(amount*.2/10)*10);result.range=[Math.max(1,Math.floor(amount/range)*range),Math.floor(amount/range)*range+range]}
 if(l>=6)result.total=amount
 if(l>=8)result.classes=(j.a||zero()).slice()
 if(l>=12)result.formation=formations[j.formation||0]?.name||formations[0].name
 if(l>=16)result.commander=officers.includes(j.q)?j.q:'Não identificado'
 if(l>=20&&b.tech&&b.region?.talents)result.bonus=Math.round(attackSkill(b,j)*100)
 if(l>=24)result.duration=Math.ceil(travelDuration(j)/1000)
 if(l>=28)result.wallRisk=Math.min(hpWall(defender),Math.ceil(amount/2)+15*(j.a?.[3]||0))
 if(l>=32)result.castle=b.levels[0]
 if(l>=36)result.clan=b.region.clan
 if(l>=40&&b.tech&&b.region?.talents){
  result.offense=Math.round((j.a||zero()).reduce((n,v,i)=>n+v*stats[i][0],0)*(1+attackSkill(b,j)))
  const defense=defender.army.reduce((n,v,i)=>n+v*stats[i][1],0)*(1+defenseSkill(defender))+hpWall(defender)
  result.risk=result.offense>defense*1.5?'Alto':result.offense>defense*.8?'Moderado':'Baixo'
 }
 return result
}
function botWar(w, b, i) {
  let phase = Math.floor((w.t - w.start) / 900000)
  if (b.region.breach && b.r[0] > 350 && b.r[2] > 200) act(b, 'repair', {}, w)
  if (
    phase > 0 &&
    phase % 4 === i % 4 &&
    b.region.clan>=0&&b.strategy.donations<6&&b.strategy.merit<maxMerit&&
    donationCost(b).every((v,k)=>b.r[k]>=v*3) &&
    w.region.points[b.region.clan] < 20 &&
    b.region.gift <= w.t
  )
    act(b, 'give', {}, w)
  if (i % 4 < 2 || phase < 2 || (phase + i) % 8 !== 0 || b.army[0] < 25 || !b.levels[3]) return false
  let cities = [w, ...w.bots].filter(
    (d) =>
      d !== b &&
      !pact(b, d, w.t) &&
      !allied(b, d) &&
      (b.levels[0]<5||d.levels[0]>=b.levels[0]-2) &&
      safeUntil(d) <= w.t &&
      distance(d.base, b.base) < 16,
  )
  if (!cities.length) return false
  let target = cities.sort((a, c) => distance(a.base, b.base) - distance(c.base, b.base))[0]
  if (cities.includes(w) && i === 2) target = w
  act(
    b,
    'march',
    {
      p: target.base,
      a: b.levels[0]<5?[Math.min(40, Math.floor(b.army[0] * 0.6)),0,0,0]:botMarchArmy(b,.45),
      formation:b.levels[0]<5?0:activeFormation(botMarchArmy(b,.45),1),
      action: 'raid',
      confirm: true,
    },
    w,
  )
  return true
}
const officers = ['Lia', 'Breno', 'Íris'],
  specialty = ['Ataque', 'Coleta', 'Defesa'],
  gear = ['Espada da Aurora', 'Arco do Explorador', 'Armadura do Vale']
function skill(b, index) {
  return 0.05 + 0.025 * Math.min(4,b.region.talents[index])+0.0125*Math.max(0,b.region.talents[index]-4) + 0.025 * b.region.gear[index]
}
function defenseSkill(b) {
  return royalDefense(b)+doctrineBonus(b.tech[2]) + (b.jobs.some((j) => j.q === officers[2]) ? 0 : skill(b, 2))
}
function attackSkill(b, j) {
  return royalAttack(b)+doctrineBonus(b.tech[2]) + (j.q === 'Lia' ? skill(b, 0) : 0)
}
function cargo(b, j) {
  return Math.floor(royalCargo(b)*loadArmy(j.a)*(1+.05*logisticsExtra(b.tech[0])) * (j.q === 'Breno' ? 1 + skill(b, 1) * 3 : 1))
}
function reservePartner(w, b) {
  check(b.region.clan >= 0 && b.levels[0] >= 2, 'REQUIREMENT')
  let friend = w.bots
    .filter(
      (m) =>
        m !== b &&
        !m.human &&
        allied(m, b) &&
        m.army[0] >= 15 &&
        !m.region.loan &&
        !m.jobs.some((j) => j.p),
    )
    .sort((a, c) => distance(a.base, b.base) - distance(c.base, b.base))[0]
  check(friend, 'NO_ALLY')
  return friend
}
function jointFight(w, b, j) {
  let ally = town(w, j.partner),
    all = j.a.slice()
  all[0] += j.assist
  let bonus = attackSkill(b, j),
    wall = tile(j.p).k === 5 ? 5 : 0,
    result = fight(all, j.guard, bonus, wall,0,j.formation||0)
  j.battle = { ...result, bonus, wall, rules: 2 }
  let theirs = Math.min(j.assist, Math.round((result.left[0] * j.assist) / all[0])),
    ours = result.left.slice()
  ours[0] -= theirs
  let myLoss = harm(b, j.a, ours),
    theirLoss = harm(ally, [j.assist, 0, 0, 0], [theirs, 0, 0, 0])
  j.loss = myLoss.loss
  j.wounds = myLoss.w
  j.a = ours
  j.fallen = j.assist - theirs
  j.assist = theirs
  j.allyWound = theirLoss.w[0]
  ally.region.loan = theirs + j.allyWound
  ally.region.reserved = j.allyWound
  if (!result.win) return 'Mobilização repelida'
  let room = cargo(b, j),
    other = theirs * stats[0][4],
    share = 10 / (sum(j.original) + 10),
    l = tile(j.p).l
  j.allyLoot = zero()
  j.loot = [130, 80, 45, 15].map((n, i) => {
    let total = Math.min(n * l, room + other),
      v = Math.max(total - room, Math.min(other, Math.floor(total * share)))
    j.allyLoot[i] = v
    other -= v
    room -= total - v
    return total - v
  })
  w.used[String(j.p)] = w.t + 300000
  return 'Vitória conjunta'
}
function restorePartner(w, j) {
  let ally = town(w, j.partner)
  ally.army[0] += j.assist
  ally.hurt[0] += j.allyWound || 0
  ally.region.loan = 0
  ally.region.reserved = 0
  if (j.allyLoot) credit(ally, j.allyLoot, 'Mobilização')
  ally.v++
}

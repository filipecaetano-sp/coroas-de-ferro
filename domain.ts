function initial(t: number) {
  return {
    bots: [] as any[],
    base: home,
    next: 0,
    start: t,
    human: false,
    schema: 3, mapRevision, economyRevision:ECONOMY.revision,
    estates: estates(),
    cup: season(t),
    court:courtState(), royalRole:-1, imperialHistory:[] as any[],
    region: district(t),
    v: 0,
    t,
    id: 0,
    r: [1500, 1500, 600, 200],
    levels: names.map((_, i) => +[0, 2, 4, 13].includes(i)),
    stock: zero(),
    stockCarry: zero(),
    army: [20, 0, 0, 0],
    hurt: zero(),
    dead: zero(),
    trained: 0,
    lordXP: 0, lordClaimed: 0,
    healed: 0,
    taken: false,
    won: false,
    returned: false,
    second: false,
    tech: [0, 0, 0],
    jobs: [] as any[],
    mail: [] as any[],
    ledger: [] as any[],
    used: {} as Record<string, number>,
    pending: zero(),
    boost: 4,
    inventory: {} as Record<string,number>,
    audit: [] as any[],
    dailyNext: t+day,
    dailyStep: 0,
    activity: activityState(t),
    strategy: strategyState(t),
    reward: 0,
    aid: 0,
    skip: false,
    fav: [] as number[][],
  }
}
type State = ReturnType<typeof initial> & { pioneer?: boolean; layout?: any[]; demolitionPeaks?: number[] }
// Progression constants share one economy between the local game and test server.
function storageAt(l){
  return l<=5 ? 2000+1000*l : l<=10 ? Math.floor(7000*1.55**(l-5)) :
    Math.floor(7000*1.55**5*(1+(l-10)/5)**2)
}
const cap = s => storageAt(s.levels[4]),
  beds = s => 20*s.levels[3]+Math.max(0,s.levels[3]-10)*15,
  rate10 = (s,i) => {
    const l=s.levels[[1,5,6,7][i]]
    return Math.round(l*(s.pioneer?[120,150,95,65]:[720,900,540,360])[i]*10*(1+economyBonus(s.tech[1]))*(1+Math.max(0,l-10)*ECONOMY.advancedProductionGrowth))
  },
  rate = (s,i) => rate10(s,i)/10
function accrueStock(s,end) {
  const elapsed=Math.max(0,end-s.t), ceiling=3600000*cap(s)
  s.stock=s.stock.map((value,i)=>{
    const r=rate10(s,i),carry=s.stockCarry[i]
    // Compare before multiplying, including very long periods offline.
    if(value>=ceiling||(r>0&&elapsed>=Math.ceil((10*(ceiling-value)-carry)/r))){s.stockCarry[i]=0;return ceiling}
    const increment=elapsed*r+carry
    s.stockCarry[i]=increment%10
    return value+Math.floor(increment/10)
  })
  s.t=end
  syncActivity(s)
  syncStrategy(s)
}
function lordXPFor(level){let n=Math.max(0,Math.min(LORD_MAX,level)-1);return 50*n*n+60*n}
function lordLevel(s){
  let lo=1,hi=LORD_MAX
  while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(lordXPFor(mid)<=s.lordXP)lo=mid;else hi=mid-1}
  return lo
}
function addLordXP(s,n){
  if(Number.isSafeInteger(n)&&n>0)s.lordXP=Math.min(lordXPFor(LORD_MAX),(s.lordXP||0)+n)
}
function buildXP(i,l){return i===0?100+40*l:40+12*l}
function researchXP(l){return 40+10*l}
function legacyLordXP(s){
  let xp=0
  for(let i=0;i<s.levels.length;i++)for(let l=1;l<=Math.min(MAX_LEVEL,s.levels[i]);l++)if(i||l>1)xp+=buildXP(i,l)
  for(const rank of s.tech)for(let l=1;l<=Math.min(MAX_LEVEL,rank);l++)xp+=researchXP(l)
  return Math.min(lordXPFor(LORD_MAX),xp+Math.min(30000,s.region.wins*40)+Math.min(20000,s.reward*40))
}
function lordPrize(level){
  const n=Math.max(1,Math.floor(level/5))
  return {wood500:n*n,food500:n*n,stone250:n*n,iron125:n*n,speed3600:n,...(level%10===0?{shield8:1}:{})}
}
function claimLord(s){
  const level=(s.lordClaimed+1)*5
  check(level<=lordLevel(s)&&level<=LORD_MAX,'REQUIREMENT')
  const prize=lordPrize(level)
  for(const [id,n] of Object.entries(prize))check(itemCount(s,id)+n<=itemLimit,'ITEM_LIMIT')
  for(const [id,n] of Object.entries(prize))modifyItem(s,id,n)
  s.lordClaimed++
}
function economyBonus(n){return ECONOMY.researchEconomyEarly*Math.min(10,n)+ECONOMY.researchEconomyLate*Math.max(0,n-10)}
function armyCapacity(s){
  const l=s.levels[0]
  return ECONOMY.armyBase+ECONOMY.armyCastleLinear*l+ECONOMY.armyCastleSquare*l*l+
    ECONOMY.armySchool*sum(schools.map(i=>s.levels[i]))+ECONOMY.armyAssembly*s.levels[15]
}
// A borrowed reinforcement belongs to its originating city; wounds reserved
// for the hospital are already represented by the loan or a returning march.
function armyCommitted(s){
  return sum(s.army)+sum(s.hurt)+s.region.loan+sum(s.jobs.filter(j=>j.p||j.kind==='train'||j.kind==='heal').flatMap(j=>[...(j.a||[]),...(j.wounds||[])]))
}
function armySpace(s){return Math.max(0,armyCapacity(s)-armyCommitted(s))}
function healMax(s){return Math.min(sum(s.hurt),Math.floor(s.r[1]/4))}
function healPlan(n){return {cost:[0,n*4,0,0],sec:n*2}}
function stockFullHours(s,i){
  const r=rate(s,i)
  return r>0?Math.max(0,(cap(s)-s.stock[i]/3600000)/r):Infinity
}
function funding(s,c){
  // Simulated financing by existing stock/reserve and further production.
  // If the resource cannot fit, it must be unlocked first, never "wait forever".
  const missing=c.map((v,k)=>Math.max(0,v-s.r[k]))
  const available=c.map((v,k)=>Math.max(0,Math.min(cap(s)-s.r[k],Math.floor(s.stock[k]/3600000)+Math.min(s.pending[k],cap(s)-s.r[k]))))
  const remaining=missing.map((v,k)=>Math.max(0,v-available[k]))
  const hours=c.map((v,k)=>v>cap(s)?Infinity:remaining[k]>0?(rate(s,k)>0?remaining[k]/rate(s,k):Infinity):0)
  return {missing,available,remaining,hours,eta:Math.max(...hours)}
}
function nextInvestment(s,target=0){
  const seen=new Set(),visit=i=>{
    if(seen.has(i)||s.levels[i]>=MAX_LEVEL)return null
    seen.add(i)
    const d=plan(s,i)
    if(s.jobs.some(j=>j.kind==='build'&&j.i===i))return {i,d,inProgress:true}
    for(const [b,n] of d.req)if(s.levels[b]<n){const x=visit(b);if(x)return x}
    return {i,d,inProgress:false}
  }
  return visit(target)
}
function aidPlan(s){
  const l=s.levels[0],scale=1+Math.floor(Math.max(0,l-5)/5)
  return [150,200,90,20].map((v,k)=>{
    const grant=v*scale
    return Math.max(0,Math.min(grant,grant*2-s.r[k]-Math.floor(s.stock[k]/3600000)-s.pending[k]))
  })
}
function aidTroops(s){return (!s.pioneer||s.levels[2])&&!armyCommitted(s)?Math.min(10,armySpace(s)):0}
function buildLimit(s){return s.levels[0]>=20?3:s.levels[0]>=10?2:1}
function freeBuildQueue(s){return ['build','build2','build3'].slice(0,buildLimit(s)).find(q=>!s.jobs.some(j=>j.q===q))}
// Controlled dismantling uses the existing construction queue. Actual level
// changes only at completion, and all requirements are checked again then.
function demolitionBlock(s,i,finishing=false){
  if(!Number.isInteger(i)||i<=0||i>=names.length||!s.levels[i])return 'Construção protegida ou inexistente.'
  if(s.levels[0]<3)return 'Disponível a partir do Castelo nível 3.'
  const l=s.levels[i],target=l-1
  if(!target&&[1,4,5,6,7,12,13].includes(i))return 'O último nível é necessário para a economia ou defesa.'
  if(!finishing&&s.jobs.some(j=>j.kind==='build'&&j.i===i))return 'Já existe uma obra neste edifício.'
  if(!finishing&&!freeBuildQueue(s))return 'Todas as filas de obra estão ocupadas.'
  if((i===3&&s.jobs.some(j=>j.kind==='heal'))||(i===8&&s.jobs.some(j=>j.kind==='tech'))||
    (schools.includes(i)&&s.jobs.some(j=>j.kind==='train'&&schools[j.i]===i)))return 'Conclua a atividade deste edifício primeiro.'
  const shadow={...s,levels:s.levels.slice()};shadow.levels[i]=target
  if(s.tech.some((n,k)=>n>researchLimit(shadow,k)))return 'Este nível é necessário para manter as pesquisas.'
  if(i===4&&(s.r.some(n=>n>cap(shadow))||s.stock.some(n=>n>3600000*cap(shadow))))return 'O estoque ultrapassaria a nova capacidade.'
  if(armyCapacity(shadow)<armyCapacity(s)&&armyCommitted(s)>armyCapacity(shadow))return 'O exército excederia a nova capacidade.'
  if(i===3&&beds(shadow)<sum(s.hurt)+s.region.reserved+sum(s.jobs.flatMap(j=>j.wounds||(j.kind==='heal'?j.a:[]))))return 'Não há leitos suficientes.'
  if(i===14&&s.estates.lands.length>territoryLimit(shadow))return 'O limite de territórios seria excedido.'
  if(i===12&&s.region.breach>100*target)return 'Repare o muro antes de reduzir seu nível.'
  // Retain the requirements of the current castle and every existing or
  // queued upgrade; compare before/after so imported starter layouts survive.
  for(let k=0;k<names.length;k++){
    if(k===i)continue
    const l0=s.levels[k],pending=s.jobs.some(j=>j.kind==='build'&&!j.demolition&&j.i===k)
    if(!l0&&!pending)continue
    for(const n of [...new Set([...(l0>(k===0?1:0)?[l0-1]:[]),...(pending?[l0]:[])])]){
      const before={...s,levels:s.levels.slice()},after={...shadow,levels:shadow.levels.slice()}
      before.levels[k]=after.levels[k]=n
      const old=plan(before,k).req.find(([b])=>b===i)?.[1]||0
      const req=plan(after,k).req.find(([b])=>b===i)?.[1]||0
      if(req>old)return names[k]+' depende deste nível.'
    }
  }
  return ''
}
function demolitionPlan(s,i){
  if(!Number.isInteger(i)||i<=0||i>=names.length||!s.levels[i])return {sec:0,target:0}
  const preview={...s,levels:s.levels.slice()};preview.levels[i]--
  return {target:preview.levels[i],sec:Math.max(15,Math.min(14400,Math.ceil(plan(preview,i).sec*.12)))}
}
function trainingLimit(s,u){return Math.min(1000,100+Math.max(0,s.levels[schools[u]]-5)*25)}
function marchLimit(s){return Math.min(3,1+s.tech[0])}
function doctrineBonus(n){return .05*Math.min(10,n)+.025*Math.max(0,n-10)}
function logisticsExtra(n){return Math.max(0,n-2)}
function castleRank(l){return l<=10?'Fundação':l<=20?'Expansão':l<=30?'Domínio':'Soberania '+(l-30)}
function talentLimit(s){return Math.min(TALENT_MAX,4+Math.floor(Math.max(0,s.levels[0]-5)/2))}
function talentXP(rank){return rank<=4?20*rank:80+30*(rank-4)*(rank-3)/2}
function collectable(s,i) {return Math.max(0,Math.min(Math.floor(s.stock[i]/3600000),cap(s)-s.r[i]))}
function compactHistory(s){ s.mail=s.mail.slice(0,200); s.ledger=s.ledger.slice(-300) }
function quest(s) {
  if (s.pioneer) return chapter(s)
  return [
    s.levels[1],
    s.taken,
    s.levels[0] >= 2,
    s.trained >= 10,
    s.won,
    s.returned,
    s.levels[3],
    s.healed || (s.returned && !sum(s.hurt) && !s.jobs.some((j) => j.kind === 'heal')),
    s.second,
  ].findIndex((x) => !x)
}
function lateCastleNeeds(n) {
  if(n<10)return [[12,n],[4,n],...([[[8,4],[1,4]],[[3,4],[5,5]],[[8,6],[6,6]],[[2,7],[7,7]],[[8,8],[11,7]]][n-5] || [])]
  // Rotate supporting institutions. Every five levels, economy and academy
  // must be close behind the castle; no circular dependency on the next castle.
  const groups=[[1,5],[6,7],[2,3],[9,10],[8,11,13,14,15]]
  const req=[[12,n],[4,n],...groups[(n-10)%5].map(i=>[i,n-1])]
  if(n%5===0)req.push([8,n-1],[1,n-2],[5,n-2],[6,n-2],[7,n-2])
  return [...new Map(req.map(([i,l])=>[i,[i,Math.max(l,...req.filter(x=>x[0]===i).map(x=>x[1]))]])).values()]
}
function lateFactor(n){return (1+(n-9)/5)**2}
function advancedPlan(s,i){
  const n=s.levels[i],base=costs[i],starter={1:[45,0,0,0],5:[65,0,0,0],6:[60,35,0,0],12:[110,75,45,0]}
  const c=i?(starter[i]||base).slice(0,4).map(v=>Math.round(v*1.85**4*1.5*1.55**4*lateFactor(n)*(1+(n-9)*ECONOMY.advancedCostGrowth*.6))):
    [6500,5800,4800,2300].map(v=>Math.round(v*1.52**4*lateFactor(n)*(1+(n-9)*ECONOMY.advancedCostGrowth)))
  const req=i?[[0,n+1]]:lateCastleNeeds(n)
  // Require sufficient storage for the order instead of displaying an impossible cost.
  if(i!==4){let l=0;while(l<MAX_LEVEL&&storageAt(l)<Math.max(...c))l++;if(l>0)req.push([4,l])}
  // Any paid resource can be sustainably produced, even after unbalanced early upgrades.
  for(const [k,j] of [1,5,6,7].entries())if(c[k]>0&&j!==i)req.push([j,1])
  return {cost:c,sec:Math.round((i?(72+Math.ceil((n-9)*([1,5,6,7].includes(i)?1:1.5))):168+Math.ceil((n-9)*7))*3600*(s.pioneer?1:Math.min(1,.045+.025*(n-10)))),
    req:[...new Map(req.map(([k,l])=>[k,[k,Math.max(l,...req.filter(x=>x[0]===k).map(x=>x[1]))]])).values()].filter(([k,l])=>s.levels[k]<l)}
}
function plan(s,i){
  const d=basePlan(s,i),req=d.req.slice()
  if(i!==4 && d.sec>0){let l=0;while(l<MAX_LEVEL&&storageAt(l)<Math.max(...d.cost))l++;if(s.levels[4]<l&&!req.some(x=>x[0]===4&&x[1]>=l))req.push([4,l])}
  return {...d,req,sec:royalTime(s,'build',d.sec)}
}
function basePlan(s, i) {
  if (s.levels[i]>=MAX_LEVEL) return {cost:zero(),sec:0,req:[]}
  if (s.levels[i]>=10) return advancedPlan(s,i)
  if (s.pioneer) return pioneerPlan(s, i)
  let n = s.levels[i],
    a = costs[i],
    e = i ? n : n - 1
  const c=a.slice(0,4).map(v=>Math.round(v*1.6**e)),req=(i?[[0,Math.max(n+1,a[5])]]:(n>=5?lateCastleNeeds(n):needs[n])||[]).map(x=>x.slice())
  if(i!==4){let l=0;while(l<MAX_LEVEL&&storageAt(l)<Math.max(...c))l++;if(l>0)req.push([4,l])}
  return {cost:c,sec:Math.round(a[4]*1.45**e),req:req.filter(([b,l])=>s.levels[b]<l)}
}
function researchLimit(s,i){return i===0?(s.levels[8]>=5?2+Math.floor(Math.max(0,s.levels[8]-10)/5):Math.min(1,s.levels[8])):s.levels[8]}
function techPlan(s,i){
  const rank=s.tech[i]
  if(!s.pioneer&&rank<10)return {cost:[90,100,40,10],sec:royalTime(s,'tech',24)}
  const factor=rank<10?1.45**rank:1.45**9*lateFactor(rank)
  const sec=rank<10?[600,1800,5400,10800,21600,43200,64800,86400,108000,129600][rank]:129600+(rank-9)*10800
  const cost=[90,100,40,10].map(v=>Math.round(v*factor));let storage=0;while(storage<MAX_LEVEL&&storageAt(storage)<Math.max(...cost))storage++;return {cost,sec:royalTime(s,'tech',sec),storage}
}
function rallyDelay(s){return Math.max(3,15-2*s.levels[15])}
function train(s, u, n) {
  return {
    cost: [5, 10, 0, 0].map(
      (_, i) =>
        [
          [5, 10, 0, 0],
          [8, 9, 0, 1],
          [9, 14, 0, 3],
          [14, 10, 4, 5],
        ][u][i] * n,
    ),
    sec: royalTime(s,'train',Math.ceil((n*(2+u)*(1+Math.max(0,s.levels[0]-5)*.5))/(1+.2*(s.levels[schools[u]]-1)))),
  }
}
function check(ok, code = 'INVALID') {
  if (!ok) throw Error(code)
}
function book(s, d, cause) {
  s.r = s.r.map((v, i) => v + d[i])
  s.ledger.push({ t: s.t, d, cause })
}
function credit(s, d, cause) {
  let a = d.map((v, i) => Math.min(v, cap(s) - s.r[i]))
  book(s, a, cause)
  a.forEach((v, i) => (s.pending[i] += d[i] - v))
}
function fight(a, b, bonus = 0, wall = 0, defense = 0, formation=0, defenderFormation=0) {
  const fs=[activeFormation(a,formation),activeFormation(b,defenderFormation)]
  let hp = [a, b].map((ar) => ar.map((n, i) => n * stats[i][2])),
    rounds = 0
  const count = (h) => h.map((v, i) => Math.ceil(v / stats[i][2]))
  while (rounds < 30 && hp.every((h) => sum(h) > 0)) {
    let next = hp.map((h) => h.slice())
    rounds++
    hp.forEach((h, k) =>
      count(h).forEach((n, i) => {
        if (!n) return
        let target = (i === 2 ? [1, 0, 2, 3] : [0, 2, 1, 3]).find((j) => hp[1 - k][j] > 0)
        let adv = [2, 0, 1, -1][i] === target || (i === 3 && wall && k === 0)
        let damage = Math.max(
          1,
          Math.floor(
            (n * stats[i][0] * (1 + (adv ? 0.2 : 0) + (k ? defense : bonus)) * 10 * formationDamage(fs[k],i,k?0:wall)*formationReceived(fs[1-k],target)) /
              (10 + stats[target][1] + (k || i === 3 ? 0 : wall)),
          ),
        )
        next[1 - k][target] = Math.max(0, next[1 - k][target] - damage)
      }),
    )
    hp = next
  }
  return { win: !sum(hp[1]) && sum(hp[0]) > 0, left: count(hp[0]), enemy: count(hp[1]), rounds, formation:fs[0], defenderFormation:fs[1] }
}
function guard(p) {
  let a = tile(p)
  return same(p, first) ? [8, 0, 0, 0] : [10 * a.l, 3 * a.l, a.l - 1, 0]
}
function distance(p, base = home) {
  return Math.hypot(p[0] - base[0], p[1] - base[1])
}
const loadArmy = (a) => sum(a.map((n, i) => n * stats[i][4]))
function report(s, j, title) {
  s.mail.unshift({ title, t: s.t, ...structuredClone(j) })
}
function back(s, j, ms) {
  j.kind = 'back'
  delete j.motionAt;delete j.motionFraction;delete j.travelDuration
  j.start = s.t
  j.end = s.t + ms
  s.jobs.push(j)
}
function finish(s, j, w = s) {
  let { i, kind, a, p } = j
  if(kind==='build'&&j.demolition){
    if(s.levels[i]!==j.from||demolitionBlock(s,i,true)){book(s,zero(),'Demolição interrompida · '+names[i]);return}
    if(!s.demolitionPeaks)s.demolitionPeaks=names.map(()=>0)
    s.demolitionPeaks[i]=Math.max(s.demolitionPeaks[i],s.levels[i])
    s.levels[i]--
    if(s.layout&&!s.levels[i])s.layout[i]=null
    book(s,zero(),'Demolição concluída · '+names[i]);return
  }
  if (kind === 'build') {
    const rebuilt=(s.demolitionPeaks?.[i]||0)>=s.levels[i]+1
    if (!rebuilt && i === 1 && !s.levels[1]) s.stock[0] += 60 * 3600000
    if (!rebuilt && s.pioneer && !s.levels[i] && [5, 6].includes(i))
      s.stock[i === 5 ? 1 : 2] += (i === 5 ? 115 : 55) * 3600000
    s.levels[i]++
    if(!rebuilt){addLordXP(s,buildXP(i,s.levels[i]));recordActivity(s,1,1)}
  }
  if (kind === 'tech') {s.tech[i]++;addLordXP(s,researchXP(s.tech[i]));recordActivity(s,3,1)}
  if (kind === 'train' || kind === 'heal') {
    a.forEach((n, k) => (s.army[k] += n))
    if (kind === 'train') {s.trained += a[0];recordActivity(s,2,sum(a))}
    else {s.healed += sum(a);recordActivity(s,2,sum(a))}
  }
  if (kind === 'hold') {
    back(s, j, j.duration)
    if(j.action==='gather')report(s,j,'Coleta realizada')
    return
  }
  if (kind === 'out') {
    if (j.action === 'capital') {
      contest(w, s, j)
      return
    }
    if (town(w,p)) {
      cityArrival(w, s, j)
      return
    }
    if(tile(p).k===6){j.original=a.slice();j.loot=zero();j.wounds=zero();j.loss=zero();back(s,j,travelDuration(j));report(s,j,'Distrito imperial · retirada segura');return}
    let special = same(p, first),
      target = tile(p),
      title = 'Exploração concluída',
      ms = travelDuration(j)
    j.loot = zero()
    j.wounds = zero()
    j.loss = zero()
    j.original = a.slice()
    j.guard = target.k === 5 ? fortGuard(w, p) : challengeGuard(p,j.challenge||0)
    if (special && s.human && !s.won && j.action === 'attack') delete w.used[String(p)]
    if (
      target.k === 5 &&
      j.action !== 'scout' &&
      (protectedFort(w, s, p) ||
        (j.previous !== undefined && j.previous !== String(owner(w, p)?.base || '')))
    )
      title = 'Bandeira alterada · retirada'
    else if (w.used[String(p)] > s.t && j.action !== 'scout') title = 'Local já ocupado ou esgotado'
    else if (j.action === 'rally') title = jointFight(w, s, j)
    else if (j.action === 'attack') {
      let bonus = attackSkill(s, j),
        wall = target.k === 5 ? 5 : 0
      let result = fight(a, j.guard, bonus, wall,0,j.formation||0)
      j.battle = { ...result, bonus, wall, rules: 1 }
      title = result.win ? 'Vitória' : 'Derrota'
      let space = freeBeds(s)
      a.forEach((n, k) => {
        let lost = n - result.left[k],
          w = special ? lost : Math.min(space, Math.ceil(0.75 * lost))
        space -= w
        j.wounds[k] = w
        j.loss[k] = lost - w
        s.dead[k] += lost - w
      })
      j.a = result.left
      if (result.win) {
        if (special) s.won = true
        let room = cargo(s, j)
        j.loot = (j.challenge?challengeLoot(j.challenge):[130,80,45,15].map(v=>v*target.l)).map((v) => {
          let n = Math.min(v, room)
          room -= n
          return n
        })
        w.used[String(p)] = s.t + (j.challenge?challengeCooldown(j.challenge):300000)
      }
    } else if (j.action === 'gather') {
      j.loot[target.k] = gatheringAmount(s,p,j)
      const harvest=gatheringSeconds(s,j.loot[target.k])*1000
      w.used[String(p)] = s.t + harvest + ms + 60000
      if(harvest){
        j.kind='hold';j.duration=ms;j.start=s.t;j.end=s.t+harvest
        delete j.motionAt;delete j.motionFraction;delete j.travelDuration
        s.jobs.push(j);return
      }
      title = 'Coleta realizada'
    }
    if (target.k === 5 && j.battle?.win) {
      title = annex(w,s,j)?'Fortaleza conquistada':'Vitória · limite de territórios'
    }
    back(s, j, ms)
    report(s, j, title)
  } else if (kind === 'back') {
    j.a.forEach((n, k) => {
      s.army[k] += n
      s.hurt[k] += j.wounds?.[k] || 0
    })
    if (j.partner) restorePartner(w, j)
    if (j.battle || sum(j.loot || zero())) s.region.xp[officers.indexOf(j.q)] = Math.min(Number.MAX_SAFE_INTEGER,s.region.xp[officers.indexOf(j.q)]+(j.battle?.win ? 10 : 5))
    if (j.loot) credit(s, j.loot, 'Retorno')
    if(j.frac===undefined && (j.guard||j.battle||sum(j.loot||zero())) && j.action!=='assist'){recordActivity(s,4,1);if(j.battle?.win)recordActivity(s,5,1);if(j.action==='gather'&&sum(j.loot||zero()))recordActivity(s,7,sum(j.loot))}
    if (j.battle?.win && itemCount(s,'xp20')<itemLimit) modifyItem(s,'xp20',1)
    challengeReward(s,j)
    if (same(p, first) && j.battle?.win) s.returned = true
    report(s, j, 'Retorno à cidade')
  }
}
function advance(s, t, w = s) {
  const tick = (end) => {
    accrueStock(s,end)
  }
  if (t < s.t) return
  const order = ['build', 'tech', 'train', 'heal', 'back', 'hold', 'out']
  s.jobs.sort((a, b) => a.end - b.end || order.indexOf(a.kind) - order.indexOf(b.kind) || a.id - b.id)
  while (s.jobs.length && s.jobs[0].end <= t) {
    let j = s.jobs.shift()
    tick(j.end)
    finish(s, j, w)
    s.v++
    s.jobs.sort((a, b) => a.end - b.end || order.indexOf(a.kind) - order.indexOf(b.kind) || a.id - b.id)
  }
  tick(t)
}
function act(s: State, type: string, { i, n, a, p, action, confirm, officer, lot, item, formation=0, challenge=0 }: any, w = s) {
  check(i === undefined || Number.isSafeInteger(i))
  if (p !== undefined)
    check(
      Array.isArray(p) && p.length === 2 && p.every((k) => Number.isInteger(k) && k >= 0 && k < size),
    )
  if (type === 'march') check(Array.isArray(a) && Array.isArray(p))
  if (['build', 'tech', 'train', 'gear', 'talent', 'join'].includes(type))
    check(i >= 0 && i < { build: names.length, tech: 3, train: 4, gear: 3, talent: 3, join: 2 }[type])
  const busy = (q) => s.jobs.some((j) => j.q === q)
  function add(kind, q, { cost, sec }, extra = {}) {
    check(!busy(q), 'QUEUE_BUSY')
    check(
      cost.every((v, k) => s.r[k] >= v),
      'INSUFFICIENT_RESOURCES',
    )
    book(
      s,
      cost.map((v) => -v),
      kind,
    )
    s.jobs.push({ kind, q, i, cost, id: ++s.id, start: s.t, end: s.t + 1000 * sec, ...extra })
  }
  switch (type) {
    case 'formation': check(validFormation(i),'INVALID');s.strategy.formation=i;break
    case 'allianceBuy': buyAlliance(s,i,n);break
    case 'royalAppoint': royalOrder(w,s,i,p,n);break
    case 'capitalWithdraw': withdrawCapital(w,s);break
    case 'useItem':
      applyItem(s,item,n,i,w)
      break
    case 'claimLord':
      claimLord(s)
      break
    case 'claimDaily':
    case 'claimWeekly':
      claimActivity(s,type==='claimWeekly',i)
      break
    case 'dailyItem':
      check(s.t>=s.dailyNext,'REQUIREMENT')
      modifyItem(s,dailyItems[s.dailyStep%dailyItems.length],1)
      s.dailyNext=s.t+day
      s.dailyStep=(s.dailyStep+1)%dailyItems.length
      break
    case 'tax':
    case 'fortify':
    case 'supply':
    case 'pact':
      frontierOrder(w, s, type, i, p, n)
      break
    case 'signup':
      signup(w, s)
      break
    case 'gear':
    case 'talent':
    case 'repair':
    case 'join':
    case 'support':
    case 'give':
    case 'help':
      regionOrder(s, type, i, w)
      if(['give','help','support'].includes(type))recordActivity(s,6,1)
      break
    case 'demolish': {
      check(confirm===true&&n===s.levels[i],'DEMOLITION_CONFIRM')
      check(!demolitionBlock(s,i),'DEMOLITION_BLOCKED')
      const d=demolitionPlan(s,i)
      add('build',freeBuildQueue(s),{cost:zero(),sec:d.sec},{demolition:true,from:s.levels[i]})
      break
    }
    case 'build': {
      check(Number.isInteger(i),'INVALID')
      let d = plan(s, i)
      check(s.levels[i] < MAX_LEVEL && !d.req.length, 'REQUIREMENT')
      const q=freeBuildQueue(s)
      check(q&&!s.jobs.some(j=>j.kind==='build'&&j.i===i),'QUEUE_BUSY')
      if (s.layout && !s.levels[i]) check(parcelFit(s, i, lot), 'PARCEL')
      add(type, q, d)
      if (s.layout && !s.levels[i]) s.layout[i] = [...lot]
      break
    }
    case 'relocate': {
      check(
        s.layout &&
          Number.isInteger(i) && i!==0 && i!==12 &&
          s.levels[i] &&
          !s.jobs.some((j) => j.kind === 'build' && j.i === i),
        'REQUIREMENT',
      )
      check(parcelFit(s, i, lot), 'PARCEL')
      s.layout[i] = [...lot]
      break
    }
    case 'train': {
      check(s.levels[schools[i]] && Number.isInteger(n) && n > 0 && n <= trainingLimit(s,i))
      check(n<=armySpace(s),'ARMY_CAPACITY')
      let troops = zero()
      troops[i] = n
      add(type, type + i, train(s, i, n), { a: troops })
      break
    }
    case 'tech': {
      check(s.tech[i] < researchLimit(s,i),'REQUIREMENT')
      const d=techPlan(s,i);check(s.levels[4]>=(d.storage||0),'REQUIREMENT')
      add(type,type,d)
      break
    }
    case 'heal': {
      check(s.levels[3]&&sum(s.hurt),'REQUIREMENT')
      const qty=n===undefined?healMax(s):n
      check(Number.isSafeInteger(qty)&&qty>0&&qty<=sum(s.hurt),'REQUIREMENT')
      check(qty<=healMax(s),'INSUFFICIENT_RESOURCES')
      let rest=qty
      const treated=s.hurt.map(v=>{const take=Math.min(v,rest);rest-=take;return take})
      add(type,type,healPlan(qty),{a:treated})
      s.hurt=s.hurt.map((v,k)=>v-treated[k])
      break
    }
    case 'collect': {
      check(i===undefined || (Number.isInteger(i)&&i>=0&&i<4))
      let d=s.stock.map((v,k)=>i===undefined||i===k?collectable(s,k):0)
      check(sum(d), 'EMPTY')
      book(s, d, 'Coleta')
      recordActivity(s,0,sum(d))
      if (d[0]) s.taken = true
      d.forEach((v, k) => (s.stock[k] -= v * 3600000))
      break
    }
    case 'cancel':
    case 'boost':
    case 'recall': {
      let j = s.jobs.find((m) => m.id === i)
      const harvesting=j?.kind==='hold'&&j.action==='gather'
      check(j && j.kind!=='back'&& (j.kind!=='hold'||harvesting&&type==='recall'))
      if (type === 'boost') {
        applyItem(s,'speed30',1,j.id,w)
        break
      }
      check((type === 'recall') === (j.kind === 'out'||harvesting))
      s.jobs.splice(s.jobs.indexOf(j), 1)
      if (s.layout && j.kind === 'build' && !s.levels[j.i]) s.layout[j.i] = null
      if (type === 'recall') {
        if(harvesting){j.loot=gatheredSoFar(j,s.t);back(s,j,j.duration);report(s,j,'Coleta parcial · retorno');break}
        let frac=marchProgress(j,s.t),dt=Math.ceil(travelDuration(j)*frac)
        j.frac = frac
        back(s, j, Math.max(1, dt))
        report(s, j, 'Retirada')
        if(j.action==='capital')cupEvent(w,'recall',position(w,s))
      } else {
        credit(
          s,
          j.cost.map((v) => Math.floor(v * ECONOMY.refundRate)),
          'Cancelamento',
        )
        if (j.kind === 'heal') j.a.forEach((v, k) => (s.hurt[k] += v))
      }
      if(j.kind==='build'&&j.i===13&&!s.levels[13])ensureBeacon(s)
      break
    }
    case 'march':
    case 'fav': {
      check(p.length === 2 && p.every((x) => Number.isInteger(x) && x >= 0 && x < size))
      if (type === 'fav') {
        let idx = s.fav.findIndex((m) => same(m, p))
        if (idx < 0) s.fav.push(p)
        else s.fav.splice(idx, 1)
        break
      }
      let k = tile(p).k
      check(validFormation(formation)&&challengeValid(s,p,challenge)&&(!challenge||action==='attack'),'INVALID')
      check(action!=='scout'||sum(a)===1,'REQUIREMENT')
      check(
        inRealm(p) && !same(s.base, p) &&
          a.length === 4 &&
          a.every((v, k) => Number.isInteger(v) && v >= 0 && v <= s.army[k]) &&
          sum(a) > 0 &&
          sum(a) <= 40 * s.levels[0],
      )
      let dest = town(w, p)
      check(k!==6||(action==='capital'&&same(p,capital)),'IMPERIAL_SHIELD')
      check(
        (action === 'capital' && same(p, capital)) ||
          (action === 'scout' && k!==6 && tile(p).name !== 'Rio') ||
          ((action === 'attack' || (action === 'rally' && (s === w || s.human) && !same(p, first))) &&
            [4, 5].includes(k)) ||
          (action === 'gather' && k >= 0 && k < 4) ||
          (dest && action === 'raid' && !allied(s, dest)) ||
          (dest && action === 'assist' && !s.human && s !== w && allied(s, dest)),
      )
      if (k === 5 && action !== 'scout') {
        check(!protectedFort(w,s,p)&&!(w.used[String(p)]>s.t),'PROTECTED')
        check(s.estates.lands.length<territoryLimit(s),'TERRITORY_CAPACITY')
      }
      if (action === 'raid') {
        check(!pact(s, dest, w.t), 'TREATY')
        check(safeUntil(dest) <= s.t, 'PROTECTED')
        check(s.t >= s.region.shield || confirm === true, 'SHIELD')
      }

      let q = officer ?? officers.find((x) => !busy(x))
      check(
        officers.includes(q) && !busy(q) && s.jobs.filter((j) => j.p).length < marchLimit(s),
        'QUEUE_BUSY',
      )
      let ally = action === 'rally' ? reservePartner(w, s) : null
      let sec = marchSeconds(w,s,p,a)
      if (action === 'capital') {
        check(canContend(w, s, sec), 'CUP')
        launchCapital(w,s)
      }
      add('out', q, { cost: zero(), sec }, { a, p, action, formation, challenge, route: route(p, s.base) })
      if (k === 5) s.jobs.at(-1).previous = String(owner(w, p)?.base || '')
      if (ally) {
        let j = s.jobs.at(-1)
        ally.army[0] -= 10
        ally.region.loan = 10
        j.partner = ally.base
        j.assist = 10
        let delay = 1000*rallyDelay(s)
        j.start += delay
        j.end += delay
      }
      if (action === 'raid') {
        s.region.shield = 0
        s.region.raids++
      }
      s.region.dispatches++
      a.forEach((v, k) => (s.army[k] -= v))
      if (s.returned) s.second = true
      break
    }
    case 'skip':
      s.skip = true
      break
    case 'reward':
      check(s.reward < (quest(s) < 0 ? (s.pioneer ? chapters : quests).length : quest(s)))
      s.reward++
      s.boost = Math.min(itemLimit,s.boost+1)
      rewardItem(s)
      credit(s, missionReward(s), 'Missão')
      addLordXP(s,s.reward>19?100:40)
      break
    case 'pending': {
      check(s.pending.some((v,k)=>v>0&&s.r[k]<cap(s)),'EMPTY')
      let d = s.pending
      s.pending = zero()
      credit(s, d, 'Carga')
      break
    }
    case 'aid': {
      check(s.t >= s.aid)
      const d=aidPlan(s),troops=aidTroops(s)
      check(sum(d)>0||troops>0,'EMPTY')
      s.aid=s.t+ECONOMY.aidCooldownHours*3600000
      if(sum(d))credit(s,d,'Socorro')
      if(troops)s.army[0]+=troops
      break
    }
    default:
      throw Error('INVALID')
  }
  s.v++
}
function missionReward(s,next=false){const r=s.reward+(next?1:0);return s.pioneer?(r<=19?[70,50,30,0]:[1500,1250,900,450].map(v=>v*(r-18))):[40,40,20,5]}
function power(s) {
  return s.publicPower ?? sum(s.levels) * 100 + (sum(s.army)+sum(s.hurt)+s.region.loan+sum(s.jobs.filter(j=>j.p||j.kind==='heal').flatMap(j=>[...(j.a||[]),...(j.wounds||[])]))) * 10 + sum(s.tech) * 70
}
function newWorld(t) {
  let s = initial(t)
  s.start = t
  s.bots = rivals.map((_, i) => {
    let b = initial(t)
    b.next = t + (i + 1) * 30000
    b.base = seats[i]
    b.region.shield = 0
    b.region.clan = i % 2
    return b
  })
  return s
}
// One decision per governor every 15 minutes. Only public targets, no tutorial attacks.
function turnBot(s, b, i) {
  let role = i % 4,
    rank = [1, 5, 6, 3, 0, 7, 8, 2, 4, 9, 12]
  if (role === 1) rank = [1, 3, 5, 6, 0, 2, 7, 8, 4, 12]
  if(b.levels[0]>=4)rank.push(10,11,13,14,15)
  if (!b.levels[1]) rank = [1]
  let send = (type, data = {}) => {
    try {
      act(b, type, data, s)
      return true
    } catch {
      return false
    }
  }
  askHelp(s,b)
  send('collect')
  if(b.pending.some((v,k)=>v>0&&b.r[k]<cap(b)))send('pending')
  if(taxes(b,b.t).some(v=>v>=3600000)&&b.r.some(v=>v<cap(b)*.8))send('tax')
  let reserveCost=zero()
  if(!busyBot(b,'build')){
    const target=nextInvestment(b)
    if(target&&!target.inProgress){
      reserveCost=target.d.cost
      if(!target.d.req.length)send('build',{i:target.i})
    }
    // If the current plan is blocked, develop the missing production instead
    // of spending the materials reserved for the target on random buildings.
    if(!busyBot(b,'build')&&target){
      const missing=target.d.cost.map((v,k)=>v>b.r[k]&&rate(b,k)===0?k:-1).filter(k=>k>=0)
      for(const k of missing){const producer=nextInvestment(b,[1,5,6,7][k]);if(producer&&!producer.inProgress&&!producer.d.req.length&&send('build',{i:producer.i}))break}
      if(!busyBot(b,'build')&&!sum(b.army)&&!b.levels[2])send('build',{i:2})
    }
    if(!target)for(const k of rank)if(b.levels[k]<b.levels[0]&&send('build',{i:k}))break
  }
  const afford=d=>d.cost.every((v,k)=>v<=Math.max(0,b.r[k]-reserveCost[k]))
  if(sum(b.hurt)&&b.levels[3]&&healMax(b))send('heal')
  if(b.levels[8]){const i=role===0?1:2;if(b.tech[i]<researchLimit(b,i)&&afford(techPlan(b,i)))send('tech',{i})}
  if(sum(b.army)<Math.max(role===1?120:60,b.levels[0]*25)){
    const ratio=role===2?[.45,.25,.25,.05]:role===3?[.5,.18,.12,.2]:[.6,.24,.12,.04]
    const options=b.levels[0]<5?[0]:[0,1,2,3].filter(u=>b.levels[schools[u]]).sort((u,v)=>(b.army[u]/ratio[u])-(b.army[v]/ratio[v]))
    for(const u of options){const n=Math.min(trainingLimit(b,u),armySpace(b),Math.max(10,Math.floor(b.levels[0]*2)))
      if(n>0&&afford(train(b,u,n))&&send('train',{i:u,n}))break}
    if(b.levels[0]>=5)b.strategy.formation=activeFormation(b.army,1)
  }
  if(!sum(b.army)&&!b.jobs.some(j=>j.p))send('aid')
  if (b.jobs.some((j) => j.p) || botCup(s, b, i) || botWar(s, b, i)) return
  let [x, y] = b.base,
    opts = []
  for (let dx = -7; dx <= 7; dx++)
    for (let dy = -7; dy <= 7; dy++) {
      let p = [x + dx, y + dy],
        { k, l } = tile(p)
      if (
        k === 5 &&
        role === 2 && b.estates.lands.length<territoryLimit(b) &&
        b.army[0] >= l * 23 &&
        b.levels[3] &&
        !protectedFort(s, b, p) &&
        !(s.used[String(p)] > s.t)
      ) {
        opts.push({ p, k, score: Math.hypot(dx, dy) - 10 })
        continue
      }
      if (k < 0 || k > 4 || same(p, first) || s.used[String(p)] > s.t) continue
      if (k === 4 && (role === 0 || role === 1 || l * 17 > b.army[0] || !b.levels[3])) continue
      let score =
        Math.hypot(dx, dy) +
        (k === 4 ? -6 : (b.r[k]+Math.floor(b.stock[k]/3600000))/cap(b)*12-(reserveCost[k]>b.r[k]?12:0)) +
        (hash(x + dx, y + dy, Math.floor(s.t / 900000)) % 5)
      opts.push({ score, p, k })
    }
  let pick = opts.sort((a, b) => a.score - b.score)[0]
  if (pick)
    send('march', {
      a: b.levels[0]>=5?botMarchArmy(b,.85):[Math.min(b.army[0], 40 * b.levels[0]), 0, 0, 0],
      formation: b.levels[0]>=5?activeFormation(botMarchArmy(b,.85),1):0,
      p: pick.p,
      action: pick.k >= 4 ? 'attack' : 'gather',
    })
}
function busyBot(b, q) {
  return b.jobs.some((j) => q==='build'?j.kind==='build':j.q===q)
}
function simulate(s, t) {
  if (t < s.t) return
  let bots = s.bots,
    all = [s, ...bots],
    limit = s.t + day
  // Prioritize completed upgrades, training and returns across the entire kingdom.
  const priority = ['build', 'tech', 'train', 'heal', 'back', 'hold', 'out']
  while (true) {
    let bell = wakeCup(s, limit)
    let at = Math.min(
      bell,
      ...all.flatMap((b) => b.jobs.map((j) => j.end)),
      ...bots.map((b) => (b.next <= limit ? b.next : Infinity)),
    )
    if (at > t) break
    for (let b of all) {
      accrueStock(b,at)
      if (b !== s) b.used = s.used
    }
    if (at === bell) {
      if (!s.cup.done) settleCup(s)
      else {
        s.cup = season(at)
        s.v++
      }
    }
    let due = all.flatMap((b, i) => b.jobs.filter((j) => j.end === at).map((j) => ({ b, j, i })))
    due.sort(
      (a, b) => priority.indexOf(a.j.kind) - priority.indexOf(b.j.kind) || a.i - b.i || a.j.id - b.j.id,
    )
    for (let { b, j } of due) {
      b.jobs.splice(b.jobs.indexOf(j), 1)
      finish(b, j, s)
      b.v++
    }
    for (let [i, b] of bots.entries()) {
      if (b.human) {
        b.used = {}
        continue
      }
      if (b.next === at) {
        turnBot(s, b, i)
        b.next += 900000
      }
      b.used = {}
      b.mail.length = Math.min(3, b.mail.length)
      b.ledger = b.ledger.slice(-8)
    }
  }
  advance(s, t)
  if (clockCapital(s) >= cycle) {
    s.cup = season(s.start + Math.floor((t - s.start) / cycle) * cycle)
    if (clockCapital(s) >= finalBell) s.cup.done = true
  }
  for (let b of bots) {
    if (b.human) advance(b,t,s)
    else {accrueStock(b,t);if(b.next<=t)b.next=t+900000}
  }
  for(const k of Object.keys(s.used))if(s.used[k]<=s.t)delete s.used[k]
}

function pioneerWorld(t) {
  const s: any = newWorld(t)
  s.pioneer = true
  for(const b of s.bots)b.pioneer=true
  s.levels = names.map((_, i) => +([0,13].includes(i)))
  s.army = zero()
  s.r = [200, 0, 0, 0]
  s.boost = 0
  s.inventory = {supplies:1}
  s.region.shield = t + day * 3
  return s
}
const chapters = [
  'Construa a serraria',
  'Recolha a madeira',
  'Plante a primeira fazenda',
  'Abra a pedreira',
  'Erga o muro',
  'Amplie o castelo para o nível 2',
  'Construa o quartel',
  'Treine 30 soldados de infantaria',
  'Construa o hospital',
  'Vença o primeiro acampamento',
  'Aguarde o retorno',
  'Amplie o castelo para o nível 3',
  'Amplie o castelo para o nível 4',
  'Erga o castelo real',
  'Fortaleça o castelo para o nível 6',
  'Funde a vila de pedra · nível 7',
  'Consolide a vila · nível 8',
  'Eleve o burgo · nível 9',
  'Conclua a era do burgo · nível 10',
  ...Array.from({length:30},(_,i)=>'Evolua o castelo para o nível '+(i+11)),
]
const guidance = [1,1,5,6,12,0,2,2,3,-1,-1,0,0,0,0,0,0,0,0,...Array(30).fill(0)]
function chapter(s) {
  let l = s.levels
  return [
    l[1],
    s.taken,
    l[5],
    l[6],
    l[12],
    l[0] >= 2,
    l[2],
    s.trained >= 30,
    l[3],
    s.won,
    s.returned,
    l[0] >= 3,
    l[0] >= 4,
    l[0] >= 5,
    ...Array.from({length:35},(_,i)=>l[0]>=i+6),
  ].findIndex((v) => !v)
}
function pioneerPlan(s, i) {
  const n = s.levels[i]
  const castleNeeds = [
    [],
    [
      [1, 1],
      [5, 1],
      [6, 1],
      [12, 1],
    ],
    [
      [12, 2],
      [1, 2],
      [2, 2],
      [3, 1],
      [4, 1],
    ],
    [
      [12, 3],
      [5, 3],
      [6, 3],
      [8, 2],
      [4, 2],
    ],
    [
      [12, 4],
      [4, 3],
      [10, 2],
      [8, 3],
      [7, 3],
    ],
  ]
  const starter = { 1: [45, 0, 0, 0], 5: [65, 0, 0, 0], 6: [60, 35, 0, 0], 12: [110, 75, 45, 0] }
  const build = [0, 20, 600, 900, 600, 60, 120, 1200, 1800, 1500, 2400, 3600, 300, 900, 1200, 1800]
  let req =
    i === 0
      ? (n>=5?lateCastleNeeds(n):castleNeeds[n]) || []
      : [[0, Math.max(n + 1, i === 12 ? 1 : [2, 3, 4].includes(i) ? 2 : costs[i][5])]]
  if (i === 5) req.push([1, 1])
  if (i === 6) req.push([5, 1])
  if (i === 12) req.push([6, 1])
  if (i === 10 || i === 11) req.push([7, 1])
  if(n>=5){
    return {
      req:req.filter(([k,l])=>s.levels[k]<l),
      cost:i?(starter[i]||costs[i]).slice(0,4).map(v=>Math.round(v*1.85**4*1.5*1.55**(n-5))):[6500,5800,4800,2300].map(v=>Math.round(v*1.52**(n-5))),
      sec:i?[18,26,38,54,72][n-5]*3600:[2,3,4,5,7][n-5]*86400
    }
  }
  return {
    req: req.filter(([k, l]) => s.levels[k] < l),
    cost: i
      ? (starter[i] || costs[i]).slice(0, 4).map((v) => Math.round(v * 1.85 ** n))
      : [
          [0, 0, 0, 0],
          [160, 120, 70, 0],
          [850, 740, 450, 0],
          [2400, 2000, 1500, 0],
          [4600, 4200, 3100, 1250],
        ][n] || zero(),
    sec: i ? [build[i], 3600, 10800, 21600, 43200][n] || 0 : [0, 900, 14400, 64800, 129600][n] || 0,
  }
}

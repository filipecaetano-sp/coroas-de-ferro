const cycle = 3600000,
  registration = 900000,
  finalBell = 2700000
const prize = [400, 400, 220, 100]
const capitalAttempts=3, capitalCooldown=90000, imperialHistoryLimit=8
const imperialEventTypes=['dispatch','occupy','defend','repel','withdraw','recall','crown']
function cupAttempts(c,i){return c.attempts.filter(n=>n===i).length}
function cupScore(w,i){const c=w.cup;return c.totals[i]+(c.owner===i?Math.max(0,Math.min(w.t,c.start+finalBell)-c.since):0)}
function cupEvent(w,type,actor,other=-1){
  w.cup.events.push({type,actor,other,t:w.t})
  w.cup.events=w.cup.events.slice(-40)
  w.v++
}
function seasonSummary(w){
  const c=w.cup
  return {start:c.start,winner:c.winner,entries:c.entries.slice(),totals:c.totals.slice()}
}
function archiveCup(w){
  if(!w.imperialHistory.some(r=>r.start===w.cup.start)){
    w.imperialHistory.unshift(seasonSummary(w))
    w.imperialHistory=w.imperialHistory.slice(0,imperialHistoryLimit)
  }
}
function cupStatus(w,b,seconds=0){
  const c=w.cup,i=position(w,b),elapsed=clockCapital(w)
  if(i<0||elapsed<registration||elapsed>=finalBell||c.done)return 'closed'
  if(!c.entries.includes(i))return 'unregistered'
  if(b.jobs.some(j=>j.action==='capital'&&j.p))return 'busy'
  if(cupAttempts(c,i)>=capitalAttempts)return 'limit'
  if(c.lastDispatch[i]&&w.t<c.lastDispatch[i]+capitalCooldown)return 'cooldown'
  if(c.owner>=0&&(c.owner===i||allied(b,governors(w)[c.owner])))return 'ally'
  if(elapsed+seconds*1000>=finalBell)return 'late'
  return 'ready'
}
function launchCapital(w,b){
  const i=position(w,b)
  w.cup.attempts.push(i)
  w.cup.lastDispatch[i]=w.t
  cupEvent(w,'dispatch',i)
}
function withdrawCapital(w,b){
  const c=w.cup,i=position(w,b),j=b.jobs.find(j=>j.action==='capital'&&j.kind==='hold')
  check(i>=0&&c.owner===i&&j&&!c.done&&clockCapital(w)<finalBell,'CUP')
  tally(w);c.owner=-1
  b.jobs.splice(b.jobs.indexOf(j),1)
  back(b,j,j.duration)
  report(b,j,'Capital · retirada estratégica')
  cupEvent(w,'withdraw',i)
}
function season(start) {
  return {
    start,
    entries: [] as number[],
    attempts: [] as number[],
    lastDispatch:Array(13).fill(0),events:[] as any[],
    totals: Array(13).fill(0),
    since: 0,
    owner: -1,
    winner: -1,
    done: false,
  }
}
function governors(w) {
  return [w, ...w.bots]
}
function position(w, b) {
  return governors(w).indexOf(b)
}
function clockCapital(w) {
  return w.t - w.cup.start
}
function capitalWarOpen(w){const e=clockCapital(w);return !w.cup.done&&e>=registration&&e<finalBell}
function signup(w, b) {
  let i = position(w, b),
    c = w.cup
  check(i >= 0 && clockCapital(w) < registration && !c.entries.includes(i))
  c.entries.push(i)
  w.v++
}
function canContend(w,b,seconds){return cupStatus(w,b,seconds)==='ready'}
function tally(w) {
  let c = w.cup
  if (c.owner >= 0) c.totals[c.owner] += Math.max(0, Math.min(w.t,c.start+finalBell) - c.since)
  c.since = w.t
}
function settleCup(w) {
  let c = w.cup
  if (c.done) return
  tally(w)
  c.done = true
  c.owner = -1
  let best = 0
  for (let id of c.entries)
    if (c.totals[id] > best) {
      best = c.totals[id]
      c.winner = id
    }
  if (c.winner >= 0) {
    let champion = governors(w)[c.winner]
    credit(champion, prize, 'Coroa de Valedouro')
    champion.boost = Math.min(itemLimit,champion.boost+2)
    champion.v++
    crownCourt(w,c.winner)
  }
  archiveCup(w)
  if(c.winner>=0)cupEvent(w,'crown',c.winner)
  w.v++
}
function contest(w, b, j) {
  let c = w.cup,
    i = position(w, b),
    holder = governors(w)[c.owner],
    ms = j.end - j.start
  j.original = j.a.slice()
  j.loot = zero()
  j.wounds = zero()
  j.loss = zero()
  if (c.done || (holder && allied(b, holder))) {
    back(b, j, ms)
    report(b, j, 'Capital aliada · retirada')
    return
  }
  if (holder) {
    let h = holder.jobs.find((k) => k.kind === 'hold' && k.action === 'capital')
    j.guard = h.a.slice()
    let bonus = attackSkill(b, j),
      defense = defenseSkill(holder),
      result = fight(j.a, h.a, bonus, 0, defense,j.formation||0,h.formation||0)
    let ours = harm(b, j.a, result.left),
      theirs = harm(holder, h.a, result.enemy)
    j.a = result.left
    j.loss = ours.loss
    j.wounds = ours.w
    h.a = result.enemy
    h.wounds = h.wounds.map((v, k) => v + theirs.w[k])
    h.loss = h.loss.map((v, k) => v + theirs.loss[k])
    j.battle = { ...result, bonus, defense, wall: 0, rules: 2 }
    holder.v++
    if (!sum(h.a)) {
      tally(w)
      c.owner = -1
      holder.jobs.splice(holder.jobs.indexOf(h), 1)
      back(holder, h, h.duration)
      report(holder, h, 'Capital perdida')
    } else {report(holder, h, 'Posição defendida');cupEvent(w,'defend',position(w,holder),i)}
    if (!result.win) {
      back(b, j, ms)
      report(b, j, 'Investida repelida')
      cupEvent(w,'repel',i,position(w,holder))
      return
    }
  }
  c.owner = i
  c.since = w.t
  w.v++
  j.kind = 'hold'
  j.start = w.t
  j.end = c.start + finalBell
  j.duration = ms
  j.release = j.end + ms
  b.jobs.push(j)
  report(b, j, 'Capital ocupada')
  cupEvent(w,'occupy',i,holder?position(w,holder):-1)
}
function botCup(w, b, i) {
  if (![2, 3, 6, 11].includes(i)) return false
  if (clockCapital(w) < registration) {
    if (!w.cup.entries.includes(i + 1)) signup(w, b)
    return false
  }
  let a = [Math.min(35, Math.floor(b.army[0] * 0.55)), 0, 0, 0]
  if (a[0] < 10 || !canContend(w, b, marchSeconds(w,b,capital,a))) return false
  act(b, 'march', { action: 'capital', p: capital, a }, w)
  return true
}

function wakeCup(w, limit) {
  if (!w.cup.done) return w.cup.start + finalBell
  return w.cup.start + cycle <= limit ? w.cup.start + cycle : Infinity
}

// The imperial council is a public in-game institution, never an admin role.
const royalRoles = [
  {name:'Rei',bonus:'+5% ataque e defesa'},
  {name:'Ministro de viagens',bonus:'−10% tempo de marcha'},
  {name:'Comandante militar',bonus:'−10% tempo de treinamento'},
  {name:'Mestre das Obras',bonus:'−10% tempo de construção'},
  {name:'Ministro de pesquisas',bonus:'−10% tempo de pesquisa'},
  {name:'Ministro de recursos',bonus:'+10% capacidade de carga'},
  {name:'Ministro da defesa',bonus:'+5% defesa'},
]
function courtState(){return {holders:Array(royalRoles.length).fill(-1),influence:Array(13).fill(0),crownedAt:0}}
function royalInfluence(b,held=0){return Math.min(Number.MAX_SAFE_INTEGER,power(b)+100*b.region.wins+250*b.estates.lands.length+2*Math.floor(held/1000))}
function royalTie(w,i){const p=governors(w)[i].base;return same(p,home)?0:1+seats.findIndex(x=>same(x,p))}
function courtRank(w){return w.court.influence.map((v,i)=>({i,v})).sort((a,b)=>b.v-a.v||royalTie(w,a.i)-royalTie(w,b.i)).map(x=>x.i)}
function courtCandidates(w){return courtRank(w).filter(i=>i!==w.court.holders[0]).slice(0,8)}
function syncCourt(w){governors(w).forEach((b,i)=>{let role=w.court.holders.indexOf(i);if(b.royalRole!==role){b.royalRole=role;b.v++}})}
function crownCourt(w,winner){
  w.court={holders:[winner,...Array(6).fill(-1)],influence:governors(w).map((b,i)=>royalInfluence(b,w.cup.totals[i])),crownedAt:w.t}
  w.court.holders=[winner,...courtCandidates(w).slice(0,6)]
  syncCourt(w)
}
function royalActive(s){const phase=(s.t-s.start)%cycle;return phase<registration||phase>=finalBell}
function royalTime(s,kind,sec){return sec>0&&royalActive(s)&&s.royalRole===({march:1,train:2,build:3,tech:4}[kind])?Math.max(1,Math.ceil(sec*.9)):sec}
function royalAttack(s){return royalActive(s)&&s.royalRole===0?.05:0}
function royalDefense(s){return royalActive(s)&&[0,6].includes(s.royalRole)?.05:0}
function royalCargo(s){return royalActive(s)&&s.royalRole===5?1.1:1}
function marchSeconds(w,b,p,a){return royalTime(b,'march',Math.ceil(travel(p,a,b.base)*(1-clanLevel(w,b.region.clan)*.03)/(1+.03*logisticsExtra(b.tech[0]))))}
function royalCanAppoint(w,actor,role){
  const h=w.court.holders
  return Number.isInteger(role)&&role>0&&role<h.length&&royalActive(w)&&(actor===h[0]||(role>1&&actor===h[1]))&&actor>=0
}
function royalOrder(w,b,role,p,n){
  let actor=position(w,b),h=w.court.holders
  check(royalCanAppoint(w,actor,role),'ROYAL')
  if(n===-1)h[role]=-1
  else{
    check(Array.isArray(p),'ROYAL')
    let target=position(w,town(w,p)),previous=h.indexOf(target)
    check(courtCandidates(w).includes(target)&&(previous!==1||actor===h[0]),'ROYAL')
    if(previous>0)h[previous]=-1
    h[role]=target
  }
  syncCourt(w)
  w.v++
}
function validCourt(s,bot){
  const c=s.court,nat=n=>Number.isSafeInteger(n)&&n>=0
  if(!c||!Array.isArray(c.holders)||c.holders.length!==royalRoles.length||!c.holders.every(n=>Number.isInteger(n)&&n>=-1&&n<13)
    ||!Array.isArray(c.influence)||c.influence.length!==13||!c.influence.every(nat)||!nat(c.crownedAt)||c.crownedAt>s.t
    ||!Number.isInteger(s.royalRole)||s.royalRole < -1||s.royalRole>=royalRoles.length)return false
  const taken=c.holders.filter(n=>n>=0)
  if(new Set(taken).size!==taken.length||c.holders[0]<0&&taken.length)return false
  if(!bot&&!governors(s).every((b,i)=>b.royalRole===c.holders.indexOf(i)))return false
  if(!bot&&c.holders[0]>=0&&!c.holders.slice(1).every(i=>i<0||courtCandidates(s).includes(i)))return false
  return true
}

function validImperial(s){
  const c=s.cup, nat=n=>Number.isSafeInteger(n)&&n>=0, id=n=>Number.isInteger(n)&&n>=0&&n<13
  if(!Array.isArray(c.lastDispatch)||c.lastDispatch.length!==13||!c.lastDispatch.every(n=>nat(n)&&n<=s.t)
    ||!Array.isArray(c.events)||c.events.length>40||!c.events.every(e=>e&&imperialEventTypes.includes(e.type)&&id(e.actor)&&(id(e.other)||e.other===-1)&&nat(e.t)&&e.t>=c.start&&e.t<=s.t)
    ||!Array.isArray(s.imperialHistory)||s.imperialHistory.length>imperialHistoryLimit)return false
  if(new Set(c.entries).size!==c.entries.length||!c.entries.every(id)||!c.attempts.every(i=>id(i)&&c.entries.includes(i))||c.entries.some(i=>cupAttempts(c,i)>capitalAttempts))return false
  return new Set(s.imperialHistory.map(h=>h.start)).size===s.imperialHistory.length&&s.imperialHistory.every(h=>h&&nat(h.start)&&h.start<=s.t&&(id(h.winner)||h.winner===-1)&&Array.isArray(h.entries)&&new Set(h.entries).size===h.entries.length&&h.entries.every(id)&&Array.isArray(h.totals)&&h.totals.length===13&&h.totals.every(nat))
}

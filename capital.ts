const cycle = 3600000,
  registration = 900000,
  finalBell = 2700000
const prize = [400, 400, 220, 100]
const capitalAttempts=3, capitalCooldown=90000, imperialHistoryLimit=8
const imperialEventTypes=['dispatch','occupy','defend','repel','withdraw','recall','crown']
function cupAttempts(c,i){return c.attempts.filter(n=>n===i).length}
// Postos em disputa: 0 é o trono, 1 e 2 são as torres que o flanqueiam.
const capitalPosts=['Trono','Torre Norte','Torre Sul']
const towerState=()=>[{owner:-1,since:0},{owner:-1,since:0}]
const postOwner=(c,post)=>post?c.towers?.[post-1]?.owner??-1:c.owner
function setPostOwner(w,post,owner){
  const c=w.cup
  if(!post){c.owner=owner;c.since=w.t}
  else{c.towers??=towerState();c.towers[post-1]={owner,since:w.t}}
}
const garrisonJobs=(w,post)=>governors(w).flatMap((b,i)=>b.jobs.filter(j=>j.action==='capital'&&j.kind==='hold'&&(j.post||0)===post).map(j=>({b,j,i})))
  .sort((x,y)=>Number(y.i===postOwner(w.cup,post))-Number(x.i===postOwner(w.cup,post)))
const towerCount=(w,b)=>[1,2].filter(p=>{const o=postOwner(w.cup,p);return o>=0&&(governors(w)[o]===b||allied(b,governors(w)[o]))}).length
const running=(w,since)=>Math.max(0,Math.min(w.t,w.cup.start+finalBell)-since)
function cupScore(w,i){const c=w.cup
  return c.totals[i]+(c.owner===i?running(w,c.since):0)+(c.towers||[]).reduce((n,t)=>n+(t.owner===i?Math.floor(running(w,t.since)*RULES.capital.pontosTorre):0),0)}
// Campeão repetido pontua menos: a coroa anterior nunca torna a próxima disputa impossível.
function championFatigue(w,i){
  let seguidas=0
  for(const r of w.imperialHistory){if(r.start===w.cup.start)continue;if(r.winner!==i)break;seguidas++}
  return Math.max(RULES.capital.fadigaMinima,1-RULES.capital.fadigaPorCoroa*seguidas)
}
function cupEvent(w,type,actor,other=-1,post=0){
  w.cup.events.push({type,actor,other,t:w.t,...(post?{post}:{})})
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
    const todos=governors(w);for(const i of w.cup.entries)if(todos[i])bump(todos[i],'copas',1)
    if(todos[w.cup.winner])bump(todos[w.cup.winner],'coroas',1)
  }
}
function cupStatus(w,b,seconds=0,post=0){
  const c=w.cup,i=position(w,b),elapsed=clockCapital(w)
  if(i<0||elapsed<registration||elapsed>=finalBell||c.done)return 'closed'
  if(!c.entries.includes(i))return 'unregistered'
  if(b.jobs.some(j=>(j.action==='capital'||j.capital)&&j.p))return 'busy'
  if(cupAttempts(c,i)>=capitalAttempts)return 'limit'
  if(c.lastDispatch[i]&&w.t<c.lastDispatch[i]+capitalCooldown)return 'cooldown'
  const owner=postOwner(c,post),amigo=owner>=0&&allied(b,governors(w)[owner])
  if(owner===i)return 'ally'
  if(elapsed+seconds*1000>=finalBell)return 'late'
  return amigo?'reinforce':'ready'
}
function launchCapital(w,b){
  const i=position(w,b)
  w.cup.attempts.push(i)
  w.cup.lastDispatch[i]=w.t
  cupEvent(w,'dispatch',i)
}
// Retira a guarnição própria. Se quem sai é o ocupante, o posto passa ao primeiro reforço que ficar.
function withdrawCapital(w,b){
  const c=w.cup,i=position(w,b),j=b.jobs.find(j=>j.action==='capital'&&j.kind==='hold')
  check(i>=0&&j&&!c.done&&clockCapital(w)<finalBell,'CUP')
  const post=j.post||0
  tally(w)
  b.jobs.splice(b.jobs.indexOf(j),1)
  if(postOwner(c,post)===i)setPostOwner(w,post,garrisonJobs(w,post)[0]?.i??-1)
  back(b,j,j.duration)
  report(b,j,'Capital · retirada estratégica')
  cupEvent(w,'withdraw',i)
}
// `lugares`: quantos governadores o reino tem. A campanha local segue com treze; o reino online cresce com os ingressos.
function season(start, lugares = REINO_FUNDADOR) {
  return {
    start,
    entries: [] as number[],
    attempts: [] as number[],
    lastDispatch:Array(lugares).fill(0),events:[] as any[],
    totals: Array(lugares).fill(0),
    since: 0,
    owner: -1,
    towers: towerState(),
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
function canContend(w,b,seconds,post=0){return ['ready','reinforce'].includes(cupStatus(w,b,seconds,post))}
function tally(w) {
  let c = w.cup
  if (c.owner >= 0) c.totals[c.owner] += running(w,c.since)
  c.since = w.t
  for(const t of c.towers||[]){if(t.owner>=0)c.totals[t.owner]+=Math.floor(running(w,t.since)*RULES.capital.pontosTorre);t.since=w.t}
}
function settleCup(w) {
  let c = w.cup
  if (c.done) return
  tally(w)
  c.done = true
  c.owner = -1
  for(const t of c.towers||[])t.owner=-1
  let best = 0
  for (let id of c.entries){
    const pontos=Math.floor(c.totals[id]*championFatigue(w,id))
    if (pontos > best) {
      best = pontos
      c.winner = id
    }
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
// Chegada à capital. `escort` são os participantes de um ataque conjunto que acompanham o líder.
function contest(w, b, j, escort: {b:any,j:any}[] = []) {
  const c = w.cup, i = position(w, b), post = j.post||0, ms = travelDuration(j)
  const atk=[{b,j},...escort]
  for(const x of atk){x.j.original=x.j.original&&x.j!==j?x.j.original:x.j.a.slice();x.j.loot=zero();x.j.wounds=zero();x.j.loss=zero()}
  const dur=x=>x.j===j?ms:x.j.duration
  const retreat=(title)=>{for(const x of atk){delete x.j.capital;delete x.j.rally;delete x.j.host;x.j.action='capital';back(x.b, x.j, dur(x));report(x.b, x.j, title)}}
  const settle=(support)=>{for(const x of atk){
    const h=x.j
    delete h.rally;delete h.host;delete h.rallyHost;delete h.capital
    Object.assign(h,{action:'capital',kind:'hold',post,support:support||x.j!==j,p:capital.slice(),start:w.t,end:c.start+finalBell,duration:dur(x),release:c.start+finalBell+dur(x)})
    if(!x.b.jobs.includes(h))x.b.jobs.push(h)
  }}
  // Quem está em reunião continua na fila própria até aqui: sai para ser recolocado conforme o resultado.
  for(const x of escort)if(x.b.jobs.includes(x.j))x.b.jobs.splice(x.b.jobs.indexOf(x.j),1)
  if(c.done){retreat('Capital encerrada · retirada');return}
  tally(w)
  let owner=postOwner(c,post),holder=governors(w)[owner]
  if(holder&&allied(b,holder)){settle(true);report(b,j,capitalPosts[post]+' reforçado');w.v++;return}
  if (holder&&owner!==i) {
    const def=garrisonJobs(w,post)
    const soma=list=>[0,1,2,3].map(u=>list.reduce((n,x)=>n+x.j.a[u],0))
    const total=soma(atk),guard=soma(def)
    for(const x of atk)x.j.guard=guard.slice()
    const h=def[0].j
    let bonus = attackSkill(b, j)+(post?0:RULES.capital.bonusTorre*towerCount(w,b)),
      defense = defenseSkill(holder,b.t),
      result = fight(total, guard, bonus, 0, defense,j.formation||0,h.formation||0,rallyKit(atk),rallyKit(def))
    const mine=shareLosses(atk.map(x=>x.j.a),result.left),theirs=shareLosses(def.map(x=>x.j.a),result.enemy)
    honrar(w,b,holder,sum(guard)-sum(result.enemy));honrar(w,holder,b,sum(total)-sum(result.left))
    atk.forEach((x,k)=>{const d=harm(x.b,x.j.a,mine[k]);x.j.a=mine[k];x.j.wounds=d.w;x.j.loss=d.loss;x.j.battle={ ...result, bonus, defense, wall: 0, rules: 2 }})
    def.forEach((x,k)=>{const d=harm(x.b,x.j.a,theirs[k]);x.j.a=theirs[k];x.j.wounds=(x.j.wounds||zero()).map((v,u)=>v+d.w[u]);x.j.loss=(x.j.loss||zero()).map((v,u)=>v+d.loss[u]);x.b.v++})
    for(const x of def)if(!sum(x.j.a)){x.b.jobs.splice(x.b.jobs.indexOf(x.j),1);back(x.b,x.j,x.j.duration);report(x.b,x.j,'Capital perdida')}
      else report(x.b,x.j,'Posição defendida')
    const vivos=garrisonJobs(w,post)
    if(vivos.length){
      setPostOwner(w,post,vivos.some(x=>x.i===owner)?owner:vivos[0].i)
      cupEvent(w,'defend',owner,i,post);cupEvent(w,'repel',i,owner,post)
      retreat('Investida repelida');return
    }
    setPostOwner(w,post,-1)
    if(!result.win){cupEvent(w,'repel',i,owner,post);retreat('Investida repelida');return}
  }
  setPostOwner(w,post,i)
  w.v++
  settle(false)
  for(const x of atk)report(x.b, x.j, capitalPosts[post]+(post?' tomada':' ocupado'))
  cupEvent(w,'occupy',i,holder&&owner!==i?owner:-1,post)
}
function botCup(w, b, i) {
  // Rodízio: um terço dos rivais se prepara para cada disputa, para o trono não ficar sempre com os mesmos.
  const turno=Math.floor(w.cup.start/cycle)
  if ((i+turno)%3) return false
  if (clockCapital(w) < registration) {
    if (!w.cup.entries.includes(i + 1)) signup(w, b)
    return false
  }
  // A disputa do trono não pode consumir o exército: só entra quem está recomposto.
  if(recovering(b)||sum(b.army)<armyGoal(b,i)*.8)return false
  // Contingente proporcional ao castelo, com variação por disputa (antes: sempre 35 soldados).
  const forca=35+b.levels[0]*8+hash(i,turno,7)%(b.levels[0]*4+1)
  let a = [Math.min(forca, Math.floor(b.army[0] * 0.55), marchSize(b)), 0, 0, 0]
  if (a[0] < 10) return false
  // Alguns governantes preferem as torres; os demais vão ao trono, reforçando-o se for de um aliado.
  const preferido=[0,0,1,2][hash(i,turno,3)%4],sec=marchSeconds(w,b,capital,a)
  const post=[preferido,0,1,2].find(p=>canContend(w,b,sec,p))
  if(post===undefined)return false
  act(b, 'march', { action: 'capital', p: capital, a, post }, w)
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
function courtState(lugares=REINO_FUNDADOR){return {holders:Array(royalRoles.length).fill(-1),influence:Array(lugares).fill(0),crownedAt:0}}
function royalInfluence(b,held=0){return Math.min(Number.MAX_SAFE_INTEGER,power(b)+100*b.region.wins+250*b.estates.lands.length+2*Math.floor(held/1000))}
function royalTie(w,i){return 1+seatOf(governors(w)[i])}
function courtRank(w){return w.court.influence.map((v,i)=>({i,v})).sort((a,b)=>b.v-a.v||royalTie(w,a.i)-royalTie(w,b.i)).map(x=>x.i)}
function courtCandidates(w){return courtRank(w).filter(i=>i!==w.court.holders[0]).slice(0,8)}
function syncCourt(w){governors(w).forEach((b,i)=>{let role=w.court.holders.indexOf(i);if(b.royalRole!==role){b.royalRole=role;b.v++}})}
function crownCourt(w,winner){
  w.court={holders:[winner,...Array(6).fill(-1)],influence:governors(w).map((b,i)=>royalInfluence(b,w.cup.totals[i])),crownedAt:w.t}
  w.court.holders=[winner,...courtCandidates(w).slice(0,6)]
  syncCourt(w)
}
function royalActive(s){const phase=(s.t-s.start)%cycle;return phase<registration||phase>=finalBell}
function royalTime(s,kind,sec){return modifierTime(s,kind,sec)}
function royalAttack(s){return royalActive(s)&&s.royalRole===0?.05:0}
function royalDefense(s){return royalActive(s)&&[0,6].includes(s.royalRole)?.05:0}
function royalCargo(s){return royalActive(s)&&s.royalRole===5?1.1:1}
// Espionagem usa o ritmo do batedor montado, não o da classe enviada.
function marchSeconds(w,b,p,a,de=b.base,acao=''){return royalTime(b,'march',Math.ceil((acao==='scout'?travel(p,a,de,RULES.rota.batedor):travel(p,a,de))*(1-clanLevel(w,b.region.clan)*.03)/(1+.03*logisticsExtra(b.tech[0]))))}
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
  const c=s.court,nat=n=>Number.isSafeInteger(n)&&n>=0,lugares=bot?c?.influence?.length:governors(s).length
  if(!c||!Array.isArray(c.holders)||c.holders.length!==royalRoles.length||!lugaresOk(lugares)||!c.holders.every(n=>Number.isInteger(n)&&n>=-1&&n<lugares)
    ||!Array.isArray(c.influence)||c.influence.length!==lugares||!c.influence.every(nat)||!nat(c.crownedAt)||c.crownedAt>s.t
    ||!Number.isInteger(s.royalRole)||s.royalRole < -1||s.royalRole>=royalRoles.length)return false
  const taken=c.holders.filter(n=>n>=0)
  if(new Set(taken).size!==taken.length||c.holders[0]<0&&taken.length)return false
  if(!bot&&!governors(s).every((b,i)=>b.royalRole===c.holders.indexOf(i)))return false
  if(!bot&&c.holders[0]>=0&&!c.holders.slice(1).every(i=>i<0||courtCandidates(s).includes(i)))return false
  return true
}

function validImperial(s,bot=false){
  const c=s.cup, nat=n=>Number.isSafeInteger(n)&&n>=0,lugares=bot?c?.totals?.length:governors(s).length, id=n=>Number.isInteger(n)&&n>=0&&n<lugares
  if(!lugaresOk(lugares))return false
  if(!Array.isArray(c.lastDispatch)||c.lastDispatch.length!==lugares||!c.lastDispatch.every(n=>nat(n)&&n<=s.t)
    ||!Array.isArray(c.events)||c.events.length>40||!c.events.every(e=>e&&imperialEventTypes.includes(e.type)&&id(e.actor)&&(id(e.other)||e.other===-1)&&nat(e.t)&&e.t>=c.start&&e.t<=s.t&&(e.post===undefined||e.post===1||e.post===2))
    ||!Array.isArray(s.imperialHistory)||s.imperialHistory.length>imperialHistoryLimit)return false
  if(new Set(c.entries).size!==c.entries.length||!c.entries.every(id)||!c.attempts.every(i=>id(i)&&c.entries.includes(i))||c.entries.some(i=>cupAttempts(c,i)>capitalAttempts))return false
  return new Set(s.imperialHistory.map(h=>h.start)).size===s.imperialHistory.length&&s.imperialHistory.every(h=>h&&nat(h.start)&&h.start<=s.t&&(id(h.winner)||h.winner===-1)&&Array.isArray(h.entries)&&new Set(h.entries).size===h.entries.length&&h.entries.every(id)&&Array.isArray(h.totals)&&h.totals.length===lugares&&h.totals.every(nat))
}

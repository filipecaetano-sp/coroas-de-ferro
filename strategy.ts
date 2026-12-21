// Original tactical and alliance rules. All rewards and choices are authoritative.
const formations=[
  {name:'Equilibrada',desc:'Sem requisitos ou modificadores. Adequada a qualquer exército.',unit:-1,ratio:0},
  {name:'Muralha de escudos',desc:'Com pelo menos 35% de infantaria: infantaria recebe 15% menos dano; arqueiros causam 8% mais dano.',unit:0,ratio:.35},
  {name:'Investida montada',desc:'Com pelo menos 25% de cavalaria: cavaleiros causam 18% mais dano; infantaria causa 5% menos dano.',unit:2,ratio:.25},
  {name:'Linha de cerco',desc:'Com pelo menos 15% de máquinas de cerco: cerco causa 20% mais dano contra muros; máquinas recebem 10% mais dano.',unit:3,ratio:.15}
]
function validFormation(i){return Number.isInteger(i)&&i>=0&&i<formations.length}
function activeFormation(a,i){const f=formations[i];return f&&sum(a)>0&&(i===0||a[f.unit]>=sum(a)*f.ratio)?i:0}
function formationDamage(f,i,wall){return f===1&&i===1?1.08:f===2&&i===2?1.18:f===2&&i===0?.95:f===3&&i===3&&wall>0?1.2:1}
function formationReceived(f,i){return f===1&&i===0?.85:f===3&&i===3?1.1:1}
const allianceStore=[
  {id:'supplies',price:12,limit:4,level:1},
  {id:'speed300',price:15,limit:4,level:1},
  {id:'medkit',price:15,limit:3,level:1},
  {id:'shield1',price:24,limit:2,level:2},
  {id:'wood2500',price:40,limit:2,level:5},
  {id:'food2500',price:40,limit:2,level:5},
  {id:'stone1250',price:40,limit:2,level:5},
  {id:'iron625',price:40,limit:2,level:5},
  {id:'campaignChest',price:75,limit:1,level:10},
  {id:'speed28800',price:120,limit:1,level:15},
  {id:'shield24',price:180,limit:1,level:20}
]
const maxMerit=5000
function strategyState(t){return {formation:0,merit:0,day:periodDay(t),donations:0,campaignRewards:0,bought:allianceStore.map(()=>0),victories:0,best:0}}
function syncStrategy(s){
  if(s.strategy.day!==periodDay(s.t)){s.strategy.day=periodDay(s.t);s.strategy.donations=0;s.strategy.campaignRewards=0;s.strategy.bought=allianceStore.map(()=>0)}
}
function validStrategy(s){
  const a=s.strategy,nat=n=>Number.isSafeInteger(n)&&n>=0
  return !!a&&validFormation(a.formation)&&nat(a.merit)&&a.merit<=maxMerit&&a.day===periodDay(s.t)&&nat(a.donations)&&a.donations<=6&&nat(a.campaignRewards)&&a.campaignRewards<=8&&Array.isArray(a.bought)&&a.bought.length===allianceStore.length&&a.bought.every((n,i)=>nat(n)&&n<=allianceStore[i].limit)&&nat(a.victories)&&nat(a.best)&&a.best<=MAX_LEVEL
}
function donationCost(s){
  const scale=1+Math.floor((s.levels[0]-1)/5)
  return [50*scale,50*scale,15*scale,0]
}
function donationMerit(s){return 12+2*Math.floor((s.levels[0]-1)/5)}
function addMerit(s,n){s.strategy.merit=Math.min(maxMerit,s.strategy.merit+n)}
function storeAvailability(s,i){
  const d=allianceStore[i]
  if(!d||s.region.clan<0||s.levels[0]<d.level)return 0
  return Math.max(0,Math.min(d.limit-s.strategy.bought[i],Math.floor(s.strategy.merit/d.price),itemLimit-itemCount(s,d.id)))
}
function buyAlliance(s,i,n){
  check(Number.isInteger(i)&&Number.isSafeInteger(n)&&n>0,'INVALID')
  syncStrategy(s)
  check(n<=storeAvailability(s,i),'STORE_LIMIT')
  const d=allianceStore[i];modifyItem(s,d.id,n);s.strategy.merit-=d.price*n;s.strategy.bought[i]+=n
}
// Campaign challenges build on actual camps. Difficulty is opt-in, never changes
// map IDs or tutorial targets. Rank R allows a near-full castle march to compete.
function challengeMax(s,p){return tile(p).k===4&&!same(p,first)&&s.levels[0]>=5?Math.min(MAX_LEVEL,s.levels[0]):0}
function challengeValid(s,p,n){return Number.isInteger(n)&&(n===0||n>=5&&n<=challengeMax(s,p))}
function challengeGuard(p,n){
  if(!n)return guard(p)
  const lvl=tile(p).l,scale=1+(lvl-1)*.045
  return [Math.round(12*n*scale),Math.round(5*n*scale),Math.round(3*n*scale),Math.round(n*scale)]
}
function challengeLoot(n){return [165,125,80,40].map(v=>Math.round(v*n*(1+(n-5)*.025)))}
function challengeCooldown(n){return Math.min(3600000,300000+60000*n)}
function challengeReward(s,j){
  if(!j.challenge||!j.battle?.win)return
  s.strategy.victories=Math.min(Number.MAX_SAFE_INTEGER,s.strategy.victories+1)
  s.strategy.best=Math.max(s.strategy.best,j.challenge)
  if(s.strategy.campaignRewards>=8)return
  s.strategy.campaignRewards++
  addLordXP(s,25+12*j.challenge)
  if(s.region.clan>=0)addMerit(s,Math.min(30,4+Math.floor(j.challenge/2)))
  // Deterministic reward; bounded by the site's cooldown and item storage.
  const id=j.challenge>=20?'campaignChest':j.challenge>=10?'military':'xp20'
  if(itemCount(s,id)<itemLimit)modifyItem(s,id,1)
}

function botMarchArmy(b,fraction){
  const limit=Math.min(b.levels[0]*40,Math.max(1,Math.floor(sum(b.army)*fraction))),a=zero(),total=sum(b.army)
  if(!total)return a
  for(let i=0;i<4;i++)a[i]=Math.min(b.army[i],Math.floor(limit*b.army[i]/total))
  let rest=limit-sum(a)
  for(let i=0;i<4&&rest>0;i++){const n=Math.min(rest,b.army[i]-a[i]);a[i]+=n;rest-=n}
  return a
}

// Early tutorial gathering stays quick; established kingdoms harvest in stages.
function gatheringSeconds(s,n){return s.levels[0]<5||n<=0?0:Math.min(600,Math.max(10,Math.ceil(n/(5+Math.max(0,s.tech[0]-2)*2))))}
function gatheringAmount(s,p,j){return Math.min(cargo(s,j),Math.round(tile(p).l*160*(1+Math.max(0,s.levels[0]-10)*.10)))}
function gatheredSoFar(j,t){const fraction=Math.max(0,Math.min(1,(t-j.start)/Math.max(1,j.end-j.start)));return j.loot.map(n=>Math.floor(n*fraction))}

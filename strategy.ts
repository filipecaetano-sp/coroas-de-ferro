// Original tactical and alliance rules. All rewards and choices are authoritative.
const formations=[
  {name:'Equilibrada',desc:'Sem requisitos ou modificadores. Adequada a qualquer exército.',unit:-1,ratio:0},
  {name:'Muralha de escudos',desc:'Com pelo menos 35% de infantaria: infantaria recebe 6% menos dano; cavaleiros causam 8% menos dano. Segura investidas.',unit:0,ratio:.35},
  {name:'Investida montada',desc:'Com pelo menos 25% de cavalaria: cavaleiros causam 10% mais dano e recebem 5% mais; infantaria causa 5% menos dano.',unit:2,ratio:.25},
  {name:'Linha de cerco',desc:'Com pelo menos 15% de máquinas de cerco: cerco causa 20% mais dano contra muros; máquinas recebem 10% mais dano.',unit:3,ratio:.15},
  {name:'Chuva de flechas',desc:'Com pelo menos 40% de arqueiros, eles causam 9% mais dano e recebem 8% mais. A cavalaria de escolta causa 6% menos dano.',unit:1,ratio:RULES.combate.arqueiros.minimo}
]
function validFormation(i){return Number.isInteger(i)&&i>=0&&i<formations.length}
function activeFormation(a,i){const f=formations[i];return f&&sum(a)>0&&(i===0||a[f.unit]>=sum(a)*f.ratio)?i:0}
function formationDamage(f,i,wall){return f===4&&i===1?1+RULES.combate.arqueiros.ataque:f===4&&i===2?1-RULES.combate.arqueiros.cavalaria:f===1&&i===2?.92:f===2&&i===2?1.1:f===2&&i===0?.95:f===3&&i===3&&wall>0?1.2:1}
function formationReceived(f,i){return f===4&&i===1?1+RULES.combate.arqueiros.exposicao:f===1&&i===0?.94:f===2&&i===2?1.05:f===3&&i===3?1.1:1}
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
  {id:'shield24',price:180,limit:1,level:20},
  {id:'buffProd8',price:30,limit:1,level:3},
  {id:'buffDef4',price:35,limit:1,level:6},
  {id:'buffAtk1',price:35,limit:1,level:8},
  {id:'tpRandom',price:40,limit:1,level:4},
  {id:'tpAlliance',price:45,limit:1,level:5},
  {id:'tpTarget',price:120,limit:1,level:10},
  // A lista de compras do dia é guardada por posição: oferta nova entra sempre no fim.
  {id:'march25',price:20,limit:3,level:3}
]
const maxMerit=5000
function strategyState(t){return {formation:0,merit:0,day:periodDay(t),donations:0,campaignRewards:0,bought:allianceStore.map(()=>0),victories:0,best:0}}
function syncStrategy(s){
  if(s.strategy.day!==periodDay(s.t)){s.strategy.day=periodDay(s.t);s.strategy.donations=0;s.strategy.campaignRewards=0;s.strategy.bought=allianceStore.map(()=>0)}
  // Saves de antes de uma oferta nova chegam com a lista mais curta.
  while(s.strategy.bought.length<allianceStore.length)s.strategy.bought.push(0)
}
function validStrategy(s){
  const a=s.strategy,nat=n=>Number.isSafeInteger(n)&&n>=0
  return !!a&&validFormation(a.formation)&&nat(a.merit)&&a.merit<=maxMerit&&a.day===periodDay(s.t)&&nat(a.donations)&&a.donations<=conselhoCfg.doacoes&&nat(a.campaignRewards)&&a.campaignRewards<=8&&Array.isArray(a.bought)&&a.bought.length<=allianceStore.length&&a.bought.every((n,i)=>nat(n)&&n<=allianceStore[i].limit)&&nat(a.victories)&&nat(a.best)&&a.best<=MAX_LEVEL
}
function donationCost(s){
  const scale=1+Math.floor((s.levels[0]-1)/5)
  return [50*scale,50*scale,15*scale,0]
}
function donationMerit(s){return 12+2*Math.floor((s.levels[0]-1)/5)}
function addMerit(s,n,evento='doacao'){
  const ganho=Math.min(maxMerit-s.strategy.merit,n)
  s.strategy.merit+=ganho
  registrarValor(s,'merito',evento,ganho)
}
function storeAvailability(s,i){
  const d=allianceStore[i]
  if(!d||s.region.clan<0||s.levels[0]<d.level)return 0
  return Math.max(0,Math.min(d.limit-(s.strategy.bought[i]||0),Math.floor(s.strategy.merit/d.price),itemLimit-itemCount(s,d.id)))
}
function buyAlliance(s,i,n){
  check(Number.isInteger(i)&&Number.isSafeInteger(n)&&n>0,'INVALID')
  syncStrategy(s)
  check(n<=storeAvailability(s,i),'STORE_LIMIT')
  const d=allianceStore[i];modifyItem(s,d.id,n);s.strategy.merit-=d.price*n;s.strategy.bought[i]+=n
  registrarValor(s,'merito','loja-'+d.id,-d.price*n)
}
// Campaign challenges build on actual camps. Difficulty is opt-in, never changes
// map IDs or tutorial targets. Rank R allows a near-full castle march to compete.
function challengeMax(s,p){return tile(p).k===4&&!same(p,first)&&s.levels[0]>=5?Math.min(MAX_LEVEL,s.levels[0]):0}
function challengeValid(s,p,n){return Number.isInteger(n)&&(n===0||n>=5&&n<=challengeMax(s,p))}
function challengeGuard(p,n,quem:any=null){
  const regiao=regionInfo(p).guarda
  // O primeiro acampamento de cada governante é o mesmo em toda província: o tutorial promete que dez soldados bastam.
  if(!n&&postoFacil(quem,p))return guard(p,quem)
  if(!n)return guard(p,quem).map(v=>Math.round(v*regiao))
  const lvl=tile(p).l,scale=1+(lvl-1)*.045
  return [12,3.4,3,1].map(v=>Math.round(v*n*scale*regiao))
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
  if(s.region.clan>=0)addMerit(s,Math.min(30,4+Math.floor(j.challenge/2)),'campanha')
  // Deterministic reward; bounded by the site's cooldown and item storage.
  const id=j.challenge>=20?'campaignChest':j.challenge>=10?'military':'xp20'
  if(itemCount(s,id)<itemLimit)modifyItem(s,id,1)
}

function botMarchArmy(b,fraction){
  const limit=Math.min(marchSize(b),Math.max(1,Math.floor(sum(b.army)*fraction))),a=zero(),total=sum(b.army)
  if(!total)return a
  for(let i=0;i<4;i++)a[i]=Math.min(b.army[i],Math.floor(limit*b.army[i]/total))
  let rest=limit-sum(a)
  for(let i=0;i<4&&rest>0;i++){const n=Math.min(rest,b.army[i]-a[i]);a[i]+=n;rest-=n}
  return a
}

// Early tutorial gathering stays quick; established kingdoms harvest in stages.

// ---------- Mapa vivo: pontos de coleta com estoque finito (regra Coroas, estimada) ----------
// Um ponto comporta várias viagens e se recupera por completo em duas horas.
const WORLD={regenMs:RULES.mundo.regeneracaoMs}
const capacidadeTerreno=({k,l})=>RULES.mundo.estoque[k]?.[l-1]||0
const nodeCapacity=p=>capacidadeTerreno(tile(p))
function nodeStock(w,p,t){
  return estoqueJazida(w,String(p),t,nodeCapacity(p))
}
function estoqueJazida(w,chave,t,cap){
  const n=w.veins?.[chave]
  return n?Math.min(cap,n.left+Math.floor(cap*Math.max(0,t-n.t)/WORLD.regenMs)):cap
}
// Quantidade positiva retira do ponto; negativa devolve o que a marcha não chegou a coletar.
function drawNode(w,p,amount,t){
  const antes=nodeStock(w,p,t),left=Math.max(0,Math.min(nodeCapacity(p),antes-amount))
  w.veins={...(w.veins||{}),[String(p)]:{left,t}}
  return antes-left
}
function pruneNodes(w){
  for(const k of Object.keys(w.veins||{}))if(nodeStock(w,k.split(',').map(Number),w.t)>=nodeCapacity(k.split(',').map(Number)))delete w.veins[k]
}
const TARGET_TYPES=['Madeira','Comida','Pedra','Ferro','Acampamento','Fortaleza','Rival']
// Alvos disponíveis mais próximos da cidade, por tipo e nível (0 = qualquer).
function findTargets(s,type,level=0,limit=6){
  const [x,y]=s.base,out=[]
  if(type===6)return s.bots.filter(b=>noMapa(b)&&(!level||b.levels[0]===level)).map(b=>({p:b.base.slice(),level:b.levels[0],d:distance(b.base,s.base)})).sort((a,b)=>a.d-b.d).slice(0,limit)
  // Índice por células (busca.ts); empate de distância segue a ordem das colunas.
  for(const {p,k,l} of pontosEntre(x-40,y-40,x+40,y+40)){
    if(k!==type||(level&&l!==level)||same(p,first)||s.used[String(p)]>s.t||type<4&&nodeStock(s,p,s.t)<1)continue
    out.push({p:p.slice(),level:l,d:Math.hypot(p[0]-x,p[1]-y),stock:type<4?nodeStock(s,p,s.t):undefined})
  }
  return out.sort((a,b)=>a.d-b.d||a.p[0]-b.p[0]||a.p[1]-b.p[1]).slice(0,limit)
}

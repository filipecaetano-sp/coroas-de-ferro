// Degraus de tropa e registro militar único.
// Cada classe tem um degrau (1–10): vale para todas as tropas daquela classe. A escola da classe libera
// os degraus; promover custa recursos e só é possível com a classe inteira em casa e sem treino em curso.
// Os níveis de liberação seguem a referência; multiplicadores e custos são estimados (não são dados do CoK).
const TIER_LEVELS=[1,4,7,10,13,16,19,22,26,30]
const MAX_TIER=TIER_LEVELS.length
const BASE_TIERS=[1,1,1,1]
const tierPower=t=>1+.12*((t||1)-1)
const tierPrice=t=>RULES.tropa.precoDegrau[(t||1)-1]??RULES.tropa.precoDegrau.at(-1)
const tierUnlocked=l=>TIER_LEVELS.filter(x=>x<=l).length
const tierOf=(s,u)=>s.tier?.[u]||1
// Especializações (subclasses): infantaria, arqueiros e cavalaria; cerco não tem na referência.
// Multiplicadores [ataque, defesa, vida] e a liberação na escola 7 são estimados.
const BRANCH_LEVEL=7
const BRANCHES=[
  [{nome:'Sem especialização',m:[1,1,1]},{nome:'Guardas',m:[.9,1.2,1.05]},{nome:'Espadachins',m:[1.12,.85,1]}],
  [{nome:'Sem especialização',m:[1,1,1]},{nome:'Arqueiros longos',m:[1.1,1,.92]},{nome:'Besteiros',m:[.95,1.15,1.03]}],
  [{nome:'Sem especialização',m:[1,1,1]},{nome:'Cavaleiros de choque',m:[1.1,.9,1]},{nome:'Arqueiros a cavalo',m:[1.04,1.1,.92]}],
]
const branchOf=(s,u)=>s.branch?.[u]||0
// Conjunto de combate de um reino. Uma lista simples de degraus (relatórios antigos) também é aceita.
const combatKit=s=>({tier:(s.tier||BASE_TIERS).slice(),branch:(s.branch||[0,0,0]).slice(),mast:[0,1,2,3].map(u=>s.tech?.[10+u]||0),est:[0,1,2,3].map(u=>[estudo(s,'ataque'+u),u<3?estudo(s,'resistencia'+u):0])})
function kitPower(kit,u,stat){
  const tier=Array.isArray(kit)?kit:kit?.tier,branch=Array.isArray(kit)?0:kit?.branch?.[u]||0
  const mast=stat===1||Array.isArray(kit)?1:1+RULES.maestria.porNivel*(kit?.mast?.[u]||0)   // maestria: ataque e vida
  const est=Array.isArray(kit)?0:kit?.est?.[u]?.[stat?1:0]||0   // estudos da classe: ataque, e defesa com vida
  return tierPower(tier?.[u])*(BRANCHES[u]?.[branch]?.m[stat]??1)*mast*(1+est)
}
const unitStats=(s,u)=>[0,1,2].map(k=>Math.round(stats[u][k]*kitPower(combatKit(s),u,k)*10)/10)
// Registro único: onde está cada tropa de uma classe.
function militaryLedger(s){
  return [0,1,2,3].map(u=>{
    let queued=0,away=0,healing=0
    for(const j of s.jobs){
      if(j.kind==='train')queued+=j.a?.[u]||0
      else if(j.kind==='heal')healing+=j.a?.[u]||0
      else if(j.p){away+=j.a?.[u]||0;healing+=j.wounds?.[u]||0}
    }
    const home=s.army[u],hurt=s.hurt[u]+healing
    return {u,tier:tierOf(s,u),home,away,hurt,queued,total:home+away+hurt+queued,dead:s.dead[u]}
  })
}
function promotionPlan(s,u){
  const tier=tierOf(s,u),level=s.levels[schools[u]]||0,owned=militaryLedger(s)[u].total
  const need=tier<MAX_TIER?TIER_LEVELS[tier]:0
  const cost=tier<MAX_TIER?payable(s,TRAIN_COST[u]).map(v=>Math.ceil(v*(owned+50)*Math.max(.5*tier,tierPrice(tier+1)-tierPrice(tier)))):zero()
  const busy=classBusy(s,u)
  const block=tier>=MAX_TIER?'Degrau máximo':level<need?'Requer '+names[schools[u]]+' '+need:busy?'Aguarde treino, cura e marchas desta classe':''
  return {tier,next:tier<MAX_TIER?tier+1:tier,need,cost,block}
}
function classBusy(s,u){return s.jobs.some(j=>(j.a?.[u]||0)>0||(j.wounds?.[u]||0)>0)}
function branchPlan(s,u,b){
  const level=s.levels[schools[u]]||0,owned=militaryLedger(s)[u].total
  const cost=payable(s,TRAIN_COST[u]).map(v=>Math.ceil(v*(owned+50)*.4*tierOf(s,u)))
  const block=!BRANCHES[u]?.[b]||!b?'Especialização inexistente':b===branchOf(s,u)?'Em uso':level<BRANCH_LEVEL?'Requer '+names[schools[u]]+' '+BRANCH_LEVEL:classBusy(s,u)?'Aguarde treino, cura e marchas desta classe':''
  return {cost,block}
}

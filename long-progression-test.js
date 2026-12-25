const assert=require('node:assert/strict')
// Player-directed simulation: all prerequisite structures and resource costs
// are paid by in-game production. No admin resources, acceleration or purchases.
const s=pioneerWorld(100000)
ensureLayout(s)
const milestones=[],start=s.t;let steps=0
const part=()=>{s.bots.forEach(b=>{b.next=s.t+900000});assert(valid(s))}
function gather(){
 if(s.stock.some((v,k)=>collectable(s,k)>0))act(s,'collect',{})
}
function timeTo(t){advance(s,t);part()}
function raise(i,n,path=[]){
 while(s.levels[i]<n){
  assert(!path.includes(i),'cyclic requirements '+[...path,i])
  // Jogador realista: constrói todas as unidades produtoras liberadas e as mantém próximas do castelo.
  if(i===0)for(let p=1;p<names.length;p++){const k=[1,5,6,7].indexOf(typeOf(p)),alvo=s.levels[0];if(k>=0&&s.levels[0]>=(UNLOCKS[p]?.nivel||1)&&s.levels[p]<alvo&&(s.levels[p]||lotRoom(s,p).cabe))raise(p,alvo,[...path,i])}
  let d=plan(s,i)
  for(const [k,l] of d.req)raise(k,l,[...path,i])
  plan(s,i).cost.forEach((c,k)=>{if(c>s.r[k]&&rate(s,k)===0)raise([1,5,6,7][k],1,[...path,i])})
  d=plan(s,i);assert.equal(d.req.length,0,'requirements unresolved '+i)
  assert(d.cost.every(v=>v<=cap(s)),'unaffordable at warehouse: '+i+' '+s.levels[i])
  assert.ok(d.sec>0)
  gather()
  while(!d.cost.every((v,k)=>s.r[k]>=v)){
   const delay=Math.max(...d.cost.map((v,k)=>v>s.r[k]?Math.ceil((v-s.r[k])*3600000/rate(s,k)):0))
   assert(Number.isFinite(delay)&&delay>0,'resource production missing')
   timeTo(s.t+delay+100);gather()
  }
  const xp=s.lordXP
  act(s,'build',{i,lot:s.levels[i]?undefined:suggestParcel(s,i)})
  assert.equal(s.lordXP,xp,'No XP before successful completion')
  const end=s.jobs.find(j=>j.kind==='build').end
  timeTo(end)
  assert(s.lordXP>=xp)
  steps++
  assert(steps<=MAX_LEVEL*names.length)
  if(i===0&&([2,5,10,15,20,25,30,35,40].includes(s.levels[0]))){
   milestones.push({castle:s.levels[0],days:Number(((s.t-start)/day).toFixed(2)),lord:lordLevel(s),upgrades:steps})
  }
 }
}
raise(0,MAX_LEVEL)
assert.equal(s.levels[0],40)
assert.throws(()=>act(s,'build',{i:0}))
assert(milestones.at(-1).days>365)
// Pior caso: uma única fila por vez (o ritmo com as filas paralelas é medido em balance-test.cjs).
assert(milestones.at(-1).days<5475,'quinze anos em fila única não é aceitável')
const actual=structuredClone(s)
// Sobe tudo o que os 48 lotes comportam: as 14 estruturas únicas e 34 unidades repetíveis, com ao menos uma de cada tipo.
for(let i=1;i<names.length;i++)if(s.levels[i]||lotRoom(s,i).cabe)raise(i,MAX_LEVEL)
assert.equal(s.levels.filter(v=>v===MAX_LEVEL).length,50);assert.equal(sum(s.levels),MAX_LEVEL*50);assert(valid(s));for(const t of Object.keys(UNIT_UNLOCKS))assert(unitCount(s,+t)>0)
const lote=trainingLimit(s,0),semTenda={...s,levels:s.levels.map((v,i)=>typeOf(i)===TENDA?0:v)};assert(lote>trainingLimit(semTenda,0),'tendas militares aumentam o lote')
assert.equal(talentLimit(s),20)
assert.equal(researchLimit(s,0),8)
assert.equal(researchLimit(s,1),40)
for(let i=0;i<3;i++){
 let prev=0
 for(let r=0;r<researchLimit(s,i);r++){
  s.tech[i]=r;const p=techPlan(s,i)
  assert(p.sec>=prev&&p.sec>0,'research time');assert(p.cost.every(v=>v<=cap(s)));prev=p.sec
 }
}
s.tech=research.map((_,i)=>[8,40,40][i]||0)
assert.equal(marchLimit(s),3)
s.r=Array(4).fill(cap(s));act(s,'train',{i:0,n:lote});assert.throws(()=>act(s,'train',{i:1,n:lote+1}))
const xp=s.lordXP
s.region.xp[0]=talentXP(20)
for(let i=0;i<20;i++)act(s,'talent',{i:0})
assert.equal(s.region.talents[0],20);assert.throws(()=>act(s,'talent',{i:0}))
while(s.lordClaimed<Math.floor(lordLevel(s)/5))act(s,'claimLord',{})
assert.throws(()=>act(s,'claimLord',{}))
const old=newWorld(100000);for(const b of governors(old)){delete b.lordXP;delete b.lordClaimed}
migrate(old);assert(valid(old));assert.equal(old.lordClaimed,0)
const a=structuredClone(actual);a.lordXP=lordXPFor(LORD_MAX);assert.equal(lordLevel(a),100)
a.lordClaimed=21;assert(!valid(a))
a.lordClaimed=0;timeTo(s.t+day*365*5);assert(s.stock.every(Number.isSafeInteger))
console.log(JSON.stringify(milestones));console.log('40 castle levels and all building levels reached with production, 100 lord levels, 20 talents, upgrades, batches, safe storage and rewards validated.')

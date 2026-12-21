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
  let d=plan(s,i)
  for(const [k,l] of d.req)raise(k,l,[...path,i])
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
assert(milestones.at(-1).days<3650,'ten years of mandatory sequential waits is not acceptable')
assert.equal(s.levels[4],39)
const actual=structuredClone(s)
for(let i=1;i<names.length;i++)raise(i,MAX_LEVEL)
assert.equal(sum(s.levels),MAX_LEVEL*names.length)
assert.equal(trainingLimit(s,0),975)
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
s.tech=[8,40,40]
assert.equal(marchLimit(s),3)
s.r=Array(4).fill(cap(s));act(s,'train',{i:0,n:975});assert.throws(()=>act(s,'train',{i:1,n:976}))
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
console.log(JSON.stringify(milestones));console.log('40 castle levels and all 640 building levels reached with production, 100 lord levels, 20 talents, upgrades, batches, safe storage and rewards validated.')

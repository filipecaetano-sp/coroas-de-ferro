const assert=require('node:assert/strict')
// Simulate the real queue scheduler starting at a valid level 10 settlement.
let w=pioneerWorld(100000)
w.levels=names.map((_,i)=>i<16?10:0);delete w.layout;ensureLayout(w)
w.r=Array(4).fill(cap(w));let start=w.t,iterations=0
function refresh(t){advance(w,t);w.bots.forEach(b=>b.next=w.t+900000)}
// 0.65: o castelo também exige tenda e salão, que ficam fora das 16 primeiras estruturas.
const exigidas=new Set(Array.from({length:MAX_LEVEL},(_,l)=>castleNeeds(l+1).map(x=>slotsOf(x[0])[0])).flat())
const target=names.map((_,i)=>i<16||exigidas.has(i)?MAX_LEVEL:0)
const checkpoints=[]
while(w.levels[0]<MAX_LEVEL){
 assert(++iterations<10000,'Scheduler stuck')
 if(w.stock.some((v,k)=>collectable(w,k)>0))act(w,'collect',{})
 // Prioritize castle, then its actual requirements, economy and other buildings.
 const req=plan(w,0).req.flatMap(x=>[...plan(w,x[0]).req.map(y=>y[0]),x[0]]).filter(i=>i)
 const ranked=[...new Set([0,...req,4,1,5,6,7,12,8,...names.map((_,i)=>i).slice(0,16)])]
 let available=ranked.filter(i=>w.levels[i]<target[i]&&!w.jobs.some(j=>j.kind==='build'&&j.i===i))
 let ordered=available.map(i=>[i,plan(w,i)]).filter(([,d])=>!d.req.length)
 while(freeBuildQueue(w)){
  const next=ordered.find(([i,d])=>!w.jobs.some(j=>j.kind==='build'&&j.i===i)&&d.cost.every((v,k)=>v<=w.r[k]))
  if(!next)break
  act(w,'build',{i:next[0],lot:w.levels[next[0]]?undefined:suggestParcel(w,next[0])})
  assert(valid(w),'queue candidate invalid')
 }
 let before=w.levels[0],nextFinish=Math.min(...w.jobs.map(j=>j.end))
 let nextResource=freeBuildQueue(w)?Math.min(...ordered.map(([i,d])=>{
  if(w.jobs.some(j=>j.kind==='build'&&j.i===i))return Infinity
  const wait=Math.max(...d.cost.map((v,k)=>v>w.r[k]?Math.ceil(Math.max(0,(v-w.r[k])*3600000-w.stock[k])/rate(w,k)):0))
  return wait>0?w.t+wait+1:Infinity
 })):Infinity
 const t=Math.min(nextFinish,nextResource)
 assert(Number.isFinite(t)&&t>w.t,'No schedulable upgrade')
 refresh(t)
 if(w.levels[0]>before&&w.levels[0]%5===0)checkpoints.push({castle:w.levels[0],days:Math.round((w.t-start)/day)})
}
assert(w.levels[0]===MAX_LEVEL)
assert(buildLimit(w)===3)
assert((w.t-start)/day<1400)
console.log('Parallel, castle 10→40 from fully developed level 10, no accelerations:',JSON.stringify(checkpoints))
let q=pioneerWorld(0);q.levels=names.map((_,i)=>i<16?20:0);q.levels[0]=21;q.r=Array(4).fill(cap(q))
for(const i of [1,5,6])act(q,'build',{i})
assert.equal(q.jobs.length,3)
assert.deepEqual(q.jobs.map(j=>j.q),['build','build2','build3'])
assert.throws(()=>act(q,'build',{i:7}),/QUEUE_BUSY/)
assert.throws(()=>act(q,'build',{i:1}),/QUEUE_BUSY/)
act(q,'cancel',{i:q.jobs[1].id});act(q,'build',{i:7})
assert.equal(q.jobs.length,3);assert(valid(q))
console.log('Three independent queues, duplicate/overflow rejection, cancellation and reuse OK')

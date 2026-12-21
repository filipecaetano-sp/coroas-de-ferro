const assert=require('node:assert/strict')
function stateForDemo(){
 const w=pioneerWorld(100000); w.levels=[3,2,2,2,3,2,2,1,1,1,1,1,2,1,1,1]
 w.tech=[0,0,0];w.r=[1200,1000,800,500];w.stock=zero();w.army=[10,0,0,0];w.hurt=zero()
 w.jobs=[];delete w.layout;ensureLayout(w);assert.ok(valid(w));return w
}
let w=stateForDemo()
assert(demolitionBlock(w,0)); assert(demolitionBlock(w,13)); assert(demolitionBlock(w,7));assert(!demolitionBlock(w,14),demolitionBlock(w,14))
const demoInitial=structuredClone(w),pos=w.layout[14].slice(),xp=w.lordXP,resources=w.r.slice()
const request=(type,payload)=>({commandId:type+'-'+w.v,worldId:'vale-01',expectedVersion:w.v,type,payload})
assert.equal(decide(w,request('demolish',{i:14,n:1}),null).error,'DEMOLITION_CONFIRM')
const c=request('demolish',{i:14,n:1,confirm:true}),r=decide(w,c,null)
assert.equal(r.error,undefined);assert.ok(valid(w));assert.equal(w.levels[14],1);assert.deepEqual(w.layout[14],pos)
assert.equal(w.jobs.length,1);const j=w.jobs[0];assert(j.demolition);assert.equal(j.from,1);assert.deepEqual(j.cost,zero())
assert.equal(decide(w,c,r),r);assert.equal(w.jobs.length,1)
assert.throws(()=>act(w,'relocate',{i:14,lot:pos}),/REQUIREMENT/)
assert.throws(()=>act(w,'demolish',{i:14,n:1,confirm:true}),/DEMOLITION_BLOCKED/)
act(w,'cancel',{i:j.id});assert.equal(w.levels[14],1);assert.deepEqual(w.layout[14],pos);assert.deepEqual(w.r,resources)
act(w,'demolish',{i:14,n:1,confirm:true})
const end=w.jobs[0].end;simulate(w,end)
assert.equal(w.levels[14],0);assert.equal(w.layout[14],null);assert.equal(w.demolitionPeaks[14],1);assert.equal(w.lordXP,xp);assert.ok(valid(w))
const after=structuredClone(w);assert.ok(valid(migrate(after)))
const cost=plan(w,14);assert.equal(cost.req.length,0);w.r=w.r.map((v,k)=>Math.max(v,cost.cost[k]));const newLot=suggestParcel(w,14);assert(newLot)
act(w,'build',{i:14,lot:newLot});simulate(w,w.jobs[0].end)
assert.equal(w.levels[14],1);assert.equal(w.lordXP,xp);assert.ok(valid(w))
w=stateForDemo();w.levels[2]=3
assert(!demolitionBlock(w,2),demolitionBlock(w,2))
act(w,'demolish',{i:2,n:3,confirm:true});simulate(w,w.jobs[0].end);assert.equal(w.levels[2],2);assert.ok(valid(w));assert(w.layout[2])
// Cancel on newly invalid hospital capacity, preserving state and the parcel.
w=stateForDemo();assert(!demolitionBlock(w,3),demolitionBlock(w,3))
act(w,'demolish',{i:3,n:2,confirm:true});w.hurt=[30,0,0,0]
simulate(w,w.jobs[0].end);assert.equal(w.levels[3],2);assert.ok(valid(w));assert(w.ledger.at(-1).cause.includes('interrompida'))
w=stateForDemo();w.tech=[1,1,0];assert(demolitionBlock(w,8).includes('pesquisa'))
w=stateForDemo();w.r[0]=cap(w);assert(demolitionBlock(w,4).includes('estoque'))
// Old saves, wrong confirmation and tampered job remain rejected.
assert.ok(valid(migrate(demoInitial)))
w=stateForDemo();act(w,'demolish',{i:14,n:1,confirm:true});w.jobs[0].from=2;assert.equal(valid(w),false)
console.log('Demolition: confirmation, queue, cancellation, offline completion, parcel clearance, downgrade, cap and research safety, no repeat XP, stale confirmation and save validation OK')

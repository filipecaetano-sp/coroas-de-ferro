const assert=require('node:assert/strict')
const state=pioneerWorld(100000)
ensureLayout(state)
assert.equal(sum(state.levels),2);assert.equal(state.levels[13],1)
assert.equal(sum(state.army),0)
assert.throws(()=>act(state,'build',{i:0}))
function gather(){
 if(state.stock.some((n,k)=>n>=3600000&&state.r[k]<cap(state)))act(state,'collect',{})
}
function raise(i,n){
 while(state.levels[i]<n){
 const d=plan(state,i)
 for(let [k,m] of d.req)raise(k,m)
 d.cost.forEach((c,k)=>{if(c>state.r[k]&&rate(state,k)===0)raise([1,5,6,7][k],1)})
 gather()
 for(let tries=0;!d.cost.every((v,k)=>v<=state.r[k])&&tries<30;tries++){
 let delay=Math.max(0,...d.cost.map((v,k)=>v>state.r[k]?Math.ceil((v-state.r[k])*3600000/rate(state,k)):0))
 assert.ok(Number.isFinite(delay),'missing resource '+i)
 simulate(state,state.t+delay+100)
 gather()
 }
 assert.ok(d.cost.every((v,k)=>v<=state.r[k]),"cost unreachable "+i+" "+state.levels[i]);
 act(state,'build',{i,lot:state.levels[i]?undefined:suggestParcel(state,i)})
 let end=state.jobs.find(j=>j.kind==='build').end
 simulate(state,end-1)
 assert.equal(state.jobs.length,1)
 simulate(state,end)
 assert.ok(valid(state),'save '+i)
 if(!i)console.log('Castle',state.levels[0],(state.t-state.start)/3600000)
 }
}
raise(0,10)
assert.ok(state.t-state.start>20*day)
assert.equal(state.levels[0],10)
assert.ok(plan(state,0).sec>0)
const full = structuredClone(state)
full.levels=names.map(()=>MAX_LEVEL)
assert.equal(rallyDelay(full),3)
assert.equal(researchLimit(full,0),8)
for(let i=1;i<names.length;i++)for(let n=0;n<MAX_LEVEL;n++){
 full.levels[i]=n
 const d=plan(full,i)
 assert.ok(d.sec>0&&Number.isFinite(d.sec))
 assert.ok(d.cost.every(v=>Number.isSafeInteger(v)&&v>=0&&v<=cap(full)))
 full.levels[i]=MAX_LEVEL
}
console.log('Progression to level 10, late architecture and limits OK')

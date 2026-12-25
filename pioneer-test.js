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
 let delay=Math.max(0,...d.cost.map((v,k)=>v>state.r[k]?Math.ceil((v-state.r[k])*3600000/rate(state,k)):0))
 assert.ok(Number.isFinite(delay),'missing resource '+i)
 simulate(state,state.t+delay+100)
 gather()
 act(state,'build',{i,lot:state.levels[i]?undefined:suggestParcel(state,i)})
 let end=state.jobs.find(j=>j.kind==='build').end
 simulate(state,end-1)
 assert.equal(state.jobs.length,1)
 simulate(state,end)
 assert.ok(valid(state),'save '+i)
 if(!i)console.log('Castle',state.levels[0],(state.t-state.start)/3600000)
 }
}
raise(0,5)
assert.ok(state.t-state.start>day) // início acessível: castelo 5 em pouco mais de um dia

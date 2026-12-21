const assert=require('node:assert/strict')
const w=newWorld(0)
assert.equal(size,512)
assert.deepEqual(capital,[256,256])
assert.equal(imperialWidth,1600)
assert.equal(worldZoomMax,4.5)
assert.ok(worldZoomMin<=.005)
let reserved=0
for(let x=0;x<size;x++)for(let y=0;y<size;y++){
  const p=[x,y]
  if(capitalDistrict(p)){reserved++;assert.equal(tile(p).k,6)}
}
assert.ok(reserved>500)
assert.ok(governors(w).every(b=>!capitalDistrict(b.base)))
assert.ok(!capitalDistrict(first)&&!capitalDistrict(starterWood))
assert.equal(tile([-1,0]).k,9)
assert.equal(tile([size,0]).k,9)
assert.equal(tile(starterWood).k,0)
const resources=w.r.slice(),army=w.army.slice()
for(const action of ['gather','attack','raid','scout','rally','assist'])
  assert.throws(()=>act(w,'march',{p:capital,action,a:[1,0,0,0]}),/IMPERIAL_SHIELD/)
assert.throws(()=>act(w,'march',{p:[capital[0]+1,capital[1]],action:'capital',a:[1,0,0,0]}),/IMPERIAL_SHIELD/)
assert.throws(()=>act(w,'march',{p:capital,action:'capital',a:[1,0,0,0]}),/CUP/)
assert.deepEqual(w.r,resources);assert.deepEqual(w.army,army)
let pairs=[[[230,230],[280,280]],[[230,280],[280,230]],[[240,255],[280,256]],[[280,255],[230,256]],[[255,230],[256,280]]]
for(const [a,b] of pairs){
  assert.ok(!capitalDistrict(a)&&!capitalDistrict(b))
  assert.ok(segmentImperial(a,b))
  const r=route(b,a)
  assert.ok(r.stops.length>2)
  assert.ok(r.stops.slice(1).every((p,i)=>!segmentImperial(r.stops[i],p)))
}
for(let i=0;i<512;i+=17)for(let j=0;j<512;j+=19){
  const p=[i,j]
  assert.deepEqual(inverse(...project(p)),p)
}
w.bots.forEach(b=>b.next=day*3)
act(w,'signup',{})
simulate(w,registration)
act(w,'march',{p:capital,action:'capital',a:[5,0,0,0]})
simulate(w,w.jobs.find(j=>j.p).end)
assert.equal(w.cup.owner,0)
assert.ok(valid(w))
act(w,'capitalWithdraw',{})
simulate(w,w.jobs.find(j=>j.p).end)
assert.deepEqual(w.army,army)
console.log('Realm:',reserved,'reserved tiles, 512×512, true center, active protection, route detours, bounds, authorized imperial war and troop conservation OK')

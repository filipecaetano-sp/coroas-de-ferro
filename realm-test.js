const assert=require('node:assert/strict')
const w=newWorld(0)
assert.equal(size,768)
assert.deepEqual(capital,[384,384])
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
// A reta passa por cima do distrito imperial: o caminho nunca dobra (regra da 0.68).
let pairs=[[[230,230],[280,280]],[[230,280],[280,230]],[[240,255],[280,256]],[[280,255],[230,256]],[[255,230],[256,280]]].map(q=>q.map(p=>p.map(v=>v+128)))
for(const [a,b] of pairs){
  assert.ok(!capitalDistrict(a)&&!capitalDistrict(b))
  let cruza=false;for(let q=0;q<=1;q+=.02)cruza||=capitalDistrict(a.map((v,i)=>Math.round(v+(b[i]-v)*q)));assert.ok(cruza)
  const r=route(b,a)
  assert.deepEqual(r.stops,[a,b]);assert.equal(r.len,distance(a,b))
}
for(let i=0;i<size;i+=17)for(let j=0;j<size;j+=19){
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
console.log('Realm:',reserved,'reserved tiles, 768×768, true center, active protection, straight routes, bounds, authorized imperial war and troop conservation OK')

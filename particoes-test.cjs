'use strict'
// A simulação deve preservar o mundo original até COMMIT, inclusive em caso de recusa.
const assert=require('node:assert/strict'),fs=require('node:fs')
const p=require('./servidor/particoes.cjs')
const core=Function(fs.readFileSync('core.js','utf8')+';return {wakeCup,chefeSino,governors,simulate,newWorld,act,valid,compactHistory,ensureLayout,day}')()
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.freeze(x);Object.values(x).forEach(freeze)}return x}
const m={intervalos:0,mundos:0,privadas:0},clone=structuredClone
const w=core.newWorld(core.day*10-15000)
for(const g of core.governors(w)){
  g.human=true;g.r=[1e8,1e8,1e8,1e8];g.levels[0]=40;g.levels[1]=5;g.levels[2]=10;g.levels[3]=8;g.levels[4]=10
  g.hurt=[2,0,0,0]
}
core.simulate(w,w.t) // Processa a primeira aparição dos chefes antes da janela sem eventos.
freeze(w)
function intervalo(w,dt){
  const t=w.t+dt,b=clone(w),c=p.avanco(core,freeze(w),t,clone,m)
  for(const u of [b,c]){core.simulate(u,t);core.governors(u).forEach(core.compactHistory);core.valid(u)}
  assert.deepEqual(c,b)
  return c
}
for(const dt of [0,100,15001,86400000,86400000*8])intervalo(w,dt)
for(const id of [0,1])for(const [tipo,payload] of Object.entries({
  formation:{i:4},legado:{i:1},fav:{p:[1,2]},collect:{},collectUnit:{i:1},train:{i:0,n:1},tech:{i:0},heal:{a:[1,0,0,0]},trap:{n:1},wish:{i:1},wishPaid:{i:1},march:{},give:{}
})){
  const b=clone(w),c=p.candidato(w,id,tipo,clone,m)
  const ordem=u=>{try{core.act(core.governors(u)[id],tipo,payload,u);return core.valid(u)}catch(e){if(e instanceof TypeError)throw e;return e.message}}
  assert.equal(ordem(c),ordem(b),tipo)
  assert.deepEqual(c,b,tipo)
  const fila=core.governors(c)[id].jobs[0]
  if(fila){intervalo(c,100);intervalo(c,fila.end-c.t)}
}
assert.ok(m.intervalos>=3&&m.mundos>=4&&m.privadas>=20)
console.log('Partições equivalentes à cópia integral com mundo congelado',m)

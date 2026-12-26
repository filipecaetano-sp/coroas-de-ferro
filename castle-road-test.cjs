const fs=require('node:fs'),vm=require('node:vm'),A=require('node:assert/strict')
const c=vm.createContext({console,structuredClone,assert:A})
const art=fs.readFileSync('art.js','utf8')
vm.runInContext(fs.readFileSync('core.js','utf8')+'\n'+fs.readFileSync('out/geography.js','utf8')+'\n'+fs.readFileSync('setores.js','utf8')+'\nlet s=newWorld(100000),z=1;\n'+art.slice(art.indexOf('let visibleNature='),art.indexOf('function kingdom() {')),c)
const run=x=>vm.runInContext(x,c)
run('assert.ok(addDevCastle(capital,5).error);assert.ok(addDevCastle('+JSON.stringify(require('./assets/geografia/locais.json').features.find(f=>/^mountain_/.test(f[2])).slice(0,2))+',5).error);assert.ok(addDevCastle(home,5).error)')
const result=run(`(()=>{
 const chosen=[]
 for(const [u,v] of [[404,403],[384,398],[333,406],[100,100],[660,640]]){
  let selected=null
  for(let radius=1;radius<=5&&!selected;radius++)for(let a=-radius;a<=radius&&!selected;a++)for(let b=-radius;b<=radius&&!selected;b++){
   if(Math.max(Math.abs(a),Math.abs(b))!==radius)continue
   const p=[u+a,v+b];if(tile(p).k!==7||capitalDistrict(p))continue
   const [x,y]=project(p);if(roadAt(x,y,65)||natureAt(x,y))continue
   const r=addDevCastle(p,5)
   if(r.path)selected={p,route:r.path}
  }
  assert.ok(selected,'no site near '+[u,v]);chosen.push(selected)
 }
 const roads=syncCastleRoads();assert.equal(roads.length,5)
 for(const road of roads){
  const end=road.p.slice(-2),near=roadNearest(end,staticRoadSegments(...end,80))
  assert.ok(near.dist<.03,'not connected: '+near.dist)
  assert.ok(road.p.every(Number.isFinite));assert.ok(road.length>=0)
  const other=localCastleObstacles(road.castle,previewCastles().map(c=>c.p)).clear
  for(let i=2;i<road.p.length;i+=2)assert.ok(other(road.p.slice(i-2,i),road.p.slice(i,i+2)),'road intersects obstacle')
 }
 assert.equal(syncCastleRoads(),roads)
 // Incoming governor at a non-legacy location automatically gets its road.
 const p=chosen[0].p;previewCastles().splice(0,1);savePreviewCastles();s.bots[0].base=p
 assert.ok(syncCastleRoads().some(r=>same(r.castle,p)))
 // Removing preview castles invalidates the cache, does not leave ghost paths.
 previewCastles().splice(0);savePreviewCastles();assert.equal(syncCastleRoads().length,1)
 s.bots[0].base=seats[0];assert.equal(syncCastleRoads().length,0)
 return chosen.map(c=>c.p)
})()`)
console.log('Automatic castle connections: 5 regions, exact road junctions, blocked placements, cache reuse, incoming base and cleanup OK',JSON.stringify(result))

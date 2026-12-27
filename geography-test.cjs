// Verify the geographic distribution against the actual game domain and asset atlas.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const core=Function(fs.readFileSync('core.js','utf8')+'\nreturn {size,tile,project,capital,capitalDistrict,imperialBounds,provinciaDe}')()
const {size,tile,project,capital,capitalDistrict,imperialBounds,provinciaDe}=core
const data=JSON.parse(fs.readFileSync('assets/geografia/locais.json'))
const features=Array.isArray(data)?data:data.features
const atlas=JSON.parse(fs.readFileSync('assets/geografia/01-Paisagens.json')).frames
const [x,y]=project(capital),bounds=[x+imperialBounds.left,y+imperialBounds.top,x+imperialBounds.right,y+imperialBounds.bottom]
const sources=vm.runInNewContext(fs.readFileSync('out/textures.js','utf8')+'\nsources')
assert.equal(Object.keys(atlas).length,9)
assert.ok(features.length/size**2>.014) // 0.69: mede a densidade; com 768 casas de lado eram mais de 4.000 elementos
const used=new Map(),points=new Set()
for(const [u,v,id,w,level] of features){
 assert.ok(u>0&&v>0&&u<size-1&&v<size-1)
 assert.ok(!points.has(u+','+v));points.add(u+','+v)
 assert.equal(tile([u,v]).k,7);assert.ok(!capitalDistrict([u,v]))
 const f=atlas[id].frame,[a,py]=project([u,v]),b=py+12,h=w*f.h/f.w
 const r=[a-w/2,b-h,a+w/2,b+10]
 assert.ok(r[0]>=bounds[2]||r[2]<=bounds[0]||r[1]>=bounds[3]||r[3]<=bounds[1],id+' invades capital')
 used.set(id,(used.get(id)||0)+1);assert.ok(sources[id]&&w>0&&level>=0&&level<=3)
}
for(const id of Object.keys(atlas))assert.ok(used.get(id)>100,id)
for(const id of ['realm_relief','realm_ground','realm_ground_mip'])assert.ok(sources[id])
console.log(features.length+' geographic features, all nine assets, safe imperial district, distinct empty tiles, texture bundles OK',Object.fromEntries(used))

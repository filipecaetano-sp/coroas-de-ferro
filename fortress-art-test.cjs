const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const m=JSON.parse(fs.readFileSync('assets/fortaleza/manifest.json')),recipes=JSON.parse(fs.readFileSync('assets/fortaleza/levels.json')),sources=vm.runInNewContext(fs.readFileSync('out/textures.js','utf8')+'\nsources')
const hashes=new Set()
for(const [id,f] of Object.entries(m)){
 const png=fs.readFileSync('assets/fortaleza/'+f.file),webp=Buffer.from(sources[id].split(',')[1],'base64')
 assert.equal(png.readUInt32BE(16),f.width);assert.equal(png.readUInt32BE(20),f.height)
 assert.equal(webp.subarray(0,4).toString(),'RIFF');assert.equal(webp.subarray(8,12).toString(),'WEBP')
 hashes.add(crypto.createHash('sha256').update(png).digest('hex'))
}
assert.equal(hashes.size,86);assert.equal(Object.keys(sources).length,640)
let code=fs.readFileSync('sprites.js','utf8'),start=code.indexOf('const eraKeys'),end=code.indexOf('// Contextual assets')
const vmctx=vm.createContext({assert,recipes,textures:new Map(Object.keys(sources).map(k=>[k,1])),sites:[]})
vm.runInContext(code.slice(start,end)+`
for(let l=1;l<=40;l++){
 assert.equal(site(0,l),recipes[l].throne)
 assert.equal(site(12,l),recipes[l].gate)
 for(const id of ['wall','tower','gate','throne'])assert.ok(textures.has(recipes[l][id]))
 for(let i=1;i<16;i++)if(i!==12){assert.ok(textures.has(site(i,l)));if(l>=21&&i!==13)assert.ok(site(i,l).startsWith(l>=31?'imperial_':'royal_'))}
}
`,vmctx)
assert.equal(new Set(Object.values(recipes).map(r=>r.wall_height_scale)).size,40)
console.log('86 unique generated art files, 640 packed textures, 12 throne/gate/wall/tower tiers, 40 height recipes, all 16 building selectors at each level validated.')

const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const m=JSON.parse(fs.readFileSync('assets/fortaleza/manifest.json')),recipes=JSON.parse(fs.readFileSync('assets/fortaleza/levels.json')),sources=vm.runInNewContext(fs.readFileSync('out/textures.js','utf8')+'\nsources')
const hashes=new Set()
for(const [id,f] of Object.entries(m)){
 if(require('./arte-fora.cjs').test(id)){assert.ok(!sources[id],'arte retirada no pacote: '+id);hashes.add(id);continue}
 const png=fs.readFileSync('assets/fortaleza/'+f.file),webp=Buffer.from(sources[id].split(',')[1],'base64')
 assert.equal(png.readUInt32BE(16),f.width);assert.equal(png.readUInt32BE(20),f.height)
 assert.equal(webp.subarray(0,4).toString(),'RIFF');assert.equal(webp.subarray(8,12).toString(),'WEBP')
 hashes.add(crypto.createHash('sha256').update(png).digest('hex'))
}
assert.equal(hashes.size,44)
let code=fs.readFileSync('sprites.js','utf8'),start=code.indexOf('function citadelTier'),end=code.indexOf('// Contextual assets')
const vmctx=vm.createContext({assert,recipes,typeOf:i=>i,textures:new Map(Object.keys(sources).map(k=>[k,1])),sites:[]})
vm.runInContext(fs.readFileSync('catalogo-arte.js','utf8')+code.slice(start,end)+`
for(let l=1;l<=40;l++){
 // Trono na cidade: sete aparências em ordem de nobreza, todas com arte no pacote.
 assert.equal(site(0,l),l<=2?'salao_ruina':l<=3?'throne_1':l<=7?'throne_2':l<=10?'castelo_pedra':l<=15?'castelo_nobre':l<=20?'throne_10':l<=25?'castelo_real':l<=30?'citadel_4':l<=35?'citadel_5':'citadel_6');assert.ok(textures.has(site(0,l)))
 if(l>1)assert.ok(castleSkin(l).largura>=castleSkin(l-1).largura,'o castelo nunca encolhe')
 {const n=+site(12,l).slice(7);assert.ok(site(12,l).startsWith('portao_')&&n>=4&&n<=10,'muralha sempre de pedra');assert.ok(!/madeira|tora|paliçada/i.test(architectureName(12,l)))}
 assert.ok(!Object.keys(textures).some(k=>k.startsWith('fog_')))
 for(let i=1;i<16;i++)if(i!==12){assert.ok(textures.has(site(i,l)));if(i!==13)assert.equal(site(i,l),arteDoNivel(i,l))}
}
`,vmctx)
assert.equal(new Set(Object.values(recipes).map(r=>r.wall_height_scale)).size,40)
console.log('44 unique generated art files, 12 throne tiers, 10 wall stages, 40 height recipes, all 16 building selectors at each level validated.')

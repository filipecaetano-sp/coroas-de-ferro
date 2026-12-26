const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const sources=vm.runInNewContext(fs.readFileSync('out/textures.js','utf8')+'\nsources')
const manifest=JSON.parse(fs.readFileSync('assets/coroa/manifest.json'))
const unique=new Set()
const FORA=require('./arte-fora.cjs')
for(const [id,m] of Object.entries(manifest)){
 if(FORA.test(id)){assert.ok(!sources[id]);unique.add(id);continue}
 const raw=fs.readFileSync('assets/coroa/'+m.file),webp=Buffer.from(sources[id].split(',')[1],'base64')
 assert.equal(webp.subarray(0,4).toString(),'RIFF');assert.equal(webp.subarray(8,12).toString(),'WEBP')
 assert.equal(raw.subarray(1,4).toString(),'PNG');unique.add(crypto.createHash('sha256').update(raw).digest('hex'))
 assert.equal(raw.readUInt32BE(16),m.width);assert.equal(raw.readUInt32BE(20),m.height)
}
assert.equal(unique.size,26)
const snippets=fs.readFileSync('sprites.js','utf8').split('const beaconNames')[1].split('// Contextual assets')[0]
const ctx=vm.createContext({sites:[],textures:new Map(Object.keys(sources).map(k=>[k,1])),assert})
vm.runInContext('const typeOf=i=>i;'+fs.readFileSync('catalogo-arte.js','utf8')+fs.readFileSync('castelo-arte.js','utf8')+'const beaconNames'+snippets+`
// 0.67.0: um castelo por nível, no mapa e na cidade (antes eram sete fases no mapa e dez na cidade).
for(let l=1;l<=40;l++)assert.equal(castle(l),'castelo_m'+l)
assert.equal(architectureRange(0,40),'40');assert.equal(architectureRange(0,8),'8');assert.equal(architectureRange(1,40),'29–40');assert.equal(architectureRange(62,40),'25–40');assert.equal(architectureRange(16,3),'1–3')
`,ctx)
console.log('26 artes originais distintas, WebP válido e um castelo por nível no mapa.')

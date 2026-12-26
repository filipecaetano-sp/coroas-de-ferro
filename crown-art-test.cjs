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
const snippets=fs.readFileSync('sprites.js','utf8').split('function citadelTier')[1].split('// Contextual assets')[0]
const ctx=vm.createContext({sites:[],textures:new Map(Object.keys(sources).map(k=>[k,1])),assert})
vm.runInContext('const typeOf=i=>i;'+fs.readFileSync('catalogo-arte.js','utf8')+'function citadelTier'+snippets+`
for(const [l,t] of [[1,0],[3,0],[4,1],[6,1],[7,2],[9,2],[10,3],[12,3],[13,4],[20,4],[21,5],[30,5],[31,6],[40,6]])assert.equal(castle(l),'citadel_'+t)
assert.equal(architectureRange(0,40),'36–40');assert.equal(architectureRange(0,8),'8–10');assert.equal(architectureRange(1,40),'29–40');assert.equal(architectureRange(62,40),'25–40');assert.equal(architectureRange(16,3),'1–3')
`,ctx)
console.log('26 artes originais distintas, WebP válido e seis fases de castelo nos 40 níveis.')

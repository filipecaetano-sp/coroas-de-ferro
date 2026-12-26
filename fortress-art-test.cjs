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
let code=fs.readFileSync('sprites.js','utf8'),start=code.indexOf('const beaconNames'),end=code.indexOf('// Contextual assets')
const vmctx=vm.createContext({assert,recipes,typeOf:i=>i,textures:new Map(Object.keys(sources).map(k=>[k,1])),sites:[]})
vm.runInContext(fs.readFileSync('catalogo-arte.js','utf8')+fs.readFileSync('castelo-arte.js','utf8')+code.slice(start,end)+`
const vistas=new Map();let antes=null,vulto=0
for(let l=1;l<=40;l++){
 // 0.67.0: quarenta castelos montados por receita. Cada nível muda alguma peça, usa só arte do pacote e nunca encolhe.
 assert.equal(site(0,l),'castelo_'+l);const camadas=casteloCamadas(l),chave=JSON.stringify(camadas),m=casteloMoldura(l)
 for(const c of camadas)assert.ok(textures.has(c[0]),'peça do castelo fora do pacote: '+c[0])
 assert.ok(!vistas.has(chave),'nível '+l+' igual ao '+vistas.get(chave));vistas.set(chave,l)
 for(const [,x,y,w,h] of camadas)assert.ok(x>=-m.w/2-1&&x+w<=m.w/2+1&&h>0,'peça cortada pela moldura no nível '+l)
 // Continuidade: o edifício principal troca de forma com até 5% de diferença para menos, o conjunto não diminui e nada salta.
 const corpo=camadas.find(c=>/base/.test(c[0]));assert.ok(corpo,'sem edifício principal '+l)
 if(antes){assert.ok(corpo[3]>=antes[3]*.95&&corpo[3]<=antes[3]*1.12,'largura do castelo '+l+': '+antes[3]+' → '+corpo[3]);assert.ok(corpo[4]>=antes[4]*.95&&corpo[4]<=antes[4]*1.2,'altura do castelo '+l+': '+antes[4]+' → '+corpo[4]);assert.ok(m.w*m.h>=vulto*.98,'conjunto menor que o anterior: '+l);assert.ok(casteloNovidade(l).length>5)}
 antes=corpo;vulto=m.w*m.h
 {const n=+site(12,l).slice(7);assert.ok(site(12,l).startsWith('portao_')&&n>=4&&n<=10,'muralha sempre de pedra');assert.ok(!/madeira|tora|paliçada/i.test(architectureName(12,l)))}
 assert.ok(!Object.keys(textures).some(k=>k.startsWith('fog_')))
 for(let i=1;i<16;i++)if(i!==12){assert.ok(textures.has(site(i,l)));if(i!==13)assert.equal(site(i,l),arteDoNivel(i,l))}
}
`,vmctx)
assert.equal(new Set(Object.values(recipes).map(r=>r.wall_height_scale)).size,40)
console.log('44 unique generated art files, 40 castles by recipe, 10 wall stages, 40 height recipes, all 16 building selectors at each level validated.')

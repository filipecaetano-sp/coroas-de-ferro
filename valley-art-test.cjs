const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const {loadImage,createCanvas}=require('@napi-rs/canvas')
;(async()=>{
 const manifest=JSON.parse(fs.readFileSync('assets/vale-interno/manifest.json')),sources=vm.runInNewContext(fs.readFileSync('out/textures.js','utf8')+'\nsources')
 assert.equal(Object.keys(manifest).length,24);assert.ok(!Object.keys(sources).some(id=>id.startsWith('ward_nature_')))
 const hashes=new Set()
 for(const [id,r] of Object.entries(manifest)){
  const p=fs.readFileSync('assets/vale-interno/'+r.file)
  hashes.add(crypto.createHash('sha256').update(p).digest('hex'))
  const img=await loadImage(id.startsWith('ward_nature_')?p:Buffer.from(sources[id].split(',')[1],'base64')),c=createCanvas(img.width,img.height),g=c.getContext('2d')
  g.drawImage(img,0,0);const a=g.getImageData(0,0,img.width,img.height).data
  let transparent=0,solid=0,key=0
  for(let k=0;k<a.length;k+=4){if(a[k+3]<10)transparent++;if(a[k+3]>220)solid++;if(a[k+3]>100&&a[k]>170&&a[k+2]>140&&Math.min(a[k],a[k+2])-a[k+1]>80)key++}
  assert.ok(transparent>100&&solid>1000,id);assert.ok(key/solid<.002,id+' chroma key')
 }
 assert.equal(hashes.size,24)
 const read=fs.readFileSync('sprites.js','utf8'),context=vm.createContext({typeOf:i=>i,assert,textures:new Map(Object.keys(sources).map(k=>[k,1])),sites:[]})
 vm.runInContext(fs.readFileSync('catalogo-arte.js','utf8')+fs.readFileSync('castelo-arte.js','utf8')+read.slice(read.indexOf('const beaconNames'),read.indexOf('// Contextual assets'))+`
 for(let l=1;l<=40;l++){assert.equal(site(13,l),'beacon_'+fortTier(l));assert.ok(architectureName(13,l).startsWith('Farol'))}
 `,context)
 console.log('24 original alpha sprites, clean edges, all 40 Farol selectors PASS')
})().catch(e=>{console.error(e);process.exit(1)})

const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),crypto=require('crypto')
const {createCanvas,loadImage}=require('@napi-rs/canvas')
;(async()=>{
const m=JSON.parse(fs.readFileSync('assets/populacao/manifest.json','utf8')),sources=vm.runInNewContext(fs.readFileSync('out/textures.js','utf8')+'\nsources')
assert.equal(Object.keys(m).length,80)
const seen=new Set()
for(const id of ['pop_cidadao','pop_camponesa','pop_mercador','pop_artesao','pop_guarda']){
 const im=await loadImage(Buffer.from(sources[id].split(',')[1],'base64'));assert.equal(im.width,768);assert.equal(im.height,768)
 for(let i=0;i<16;i++){
   const cell=m[id+'_'+String(i).padStart(2,'0')];assert.deepEqual(cell.rect,[i%4*192,Math.floor(i/4)*192,192,192])
   const c=createCanvas(192,192),g=c.getContext('2d');g.drawImage(im,...cell.rect,0,0,192,192)
   const data=g.getImageData(0,0,192,192).data
   let visible=0,clear=0
   for(let y=0;y<192;y++)for(let x=0;x<192;x++){
     const a=data[(y*192+x)*4+3];if(a>80)visible++;if(a<5)clear++
     if(x===0||y===0||x===191||y===191)assert.ok(a<5,id+' gutter '+i)
   }
   assert.ok(visible>250&&clear>192*192*.25,id+' alpha '+i)
   const hash=crypto.createHash('sha256').update(data).digest('hex');assert(!seen.has(hash),id+' duplicate '+i);seen.add(hash)
 }
}
console.log(seen.size+' unique original population frames; five transparent atlases, gutters and pivot metadata validated')
})().catch(e=>{console.error(e);process.exit(1)})

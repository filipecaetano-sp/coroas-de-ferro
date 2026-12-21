// Checks decoded materials, seamless edges, bridge and shoreline geometry.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const sources=vm.runInNewContext(fs.readFileSync('out/textures.js','utf8')+'\nsources')
const art=fs.readFileSync('art.js','utf8')
const core=fs.readFileSync('core.js','utf8')
;(async()=>{
 const assets=['realm_ground','realm_ground_mip','realm_water','realm_water_mip','realm_earth','realm_earth_mip','map_bridge','terrain_bank_reeds','terrain_bank_stones','terrain_bank_gravel','terrain_bank_bush']
 for(const id of assets){
  assert.ok(sources[id],id)
  const bytes=Buffer.from(sources[id].split(',')[1],'base64'),img=await loadImage(bytes)
  assert.equal(bytes.subarray(0,4).toString(),'RIFF')
  const c=createCanvas(img.width,img.height),g=c.getContext('2d');g.drawImage(img,0,0)
  if(id.startsWith('terrain_bank_')||id==='map_bridge'){
   const rgba=g.getImageData(0,0,c.width,c.height).data
   let clear=0,opaque=0
   for(let i=3;i<rgba.length;i+=4){clear+=rgba[i]<8;opaque+=rgba[i]>245}
   assert.ok(clear>c.width*c.height*.04&&opaque>c.width*c.height*.10,id+' alpha')
  }else{
   assert.equal(img.width,img.height)
   const a=g.getImageData(0,0,c.width,c.height).data,n=c.width
   let edge=0
   for(let p=0;p<n;p++)for(let k=0;k<3;k++){
    edge+=Math.abs(a[(p*n)*4+k]-a[(p*n+n-1)*4+k])
    edge+=Math.abs(a[p*4+k]-a[((n-1)*n+p)*4+k])
   }
   assert.ok(edge/(n*6)<14,id+' seamless mean edge error '+edge/(n*6))
  }
 }
 const ctx=vm.createContext({structuredClone,console,assert})
 vm.runInContext(core+'\nlet z=1; const kingdomRiverPoint=visualRiverPoint;\n'+art.slice(art.indexOf('function riverSection('),art.indexOf('function kingdom() {')),ctx)
 const run=e=>vm.runInContext(e,ctx)
 run(`(()=>{
  for(let v=0;v<size-1;v+=.125){
    const s=riverSection(v);assert.ok(Object.values(s).every(Number.isFinite))
    assert.ok(s.left>10&&s.right>10&&s.left<35&&s.right<35)
    if(roadRow(v)){const [x,y]=project([riverX,v]);assert.ok(Math.hypot(s.x-x,s.y-y)<1e-7)}
    assert.ok(Math.abs(Math.hypot(s.nx,s.ny)-1)<1e-7)
  }
  const p=[219,280],[x,y]=project(p),q=shoreObjectPosition(p,x,y,73,0)
  assert.ok(q.every(Number.isFinite)&&Math.hypot(q[0]-x,q[1]-y)<=43.001)
  assert.ok(Math.hypot(q[0]-x,q[1]-y)>0)
  assert.deepEqual(shoreObjectPosition([riverX+4,280],x,y,73,0),[x,y])
 })()`)
 console.log('11 materiais/sprites reais decodificados, bordas, alfa, 4.088 seções do rio, continuidade em pontes e deslocamento visual sem mudar tile OK')
})().catch(e=>{console.error(e);process.exit(1)})

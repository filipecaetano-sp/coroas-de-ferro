// Checks decoded materials and seamless edges.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const sources=vm.runInNewContext(fs.readFileSync('out/textures.js','utf8')+'\nsources')
;(async()=>{
 const assets=['realm_ground','realm_ground_mip','realm_earth','realm_earth_mip']
 for(const id of assets){
  assert.ok(sources[id],id)
  const bytes=Buffer.from(sources[id].split(',')[1],'base64'),img=await loadImage(bytes)
  assert.equal(bytes.subarray(0,4).toString(),'RIFF')
  const c=createCanvas(img.width,img.height),g=c.getContext('2d');g.drawImage(img,0,0)
  {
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
 console.log('4 materiais do chão decodificados, com emenda sem costura. O rio, a ponte e as margens saíram do reino na 0.68.')
})().catch(e=>{console.error(e);process.exit(1)})

// Independent verification of the generated road centerlines and atlas.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const c=Function(fs.readFileSync('core.js','utf8')+'\nreturn {size,project,capital,imperialBounds,riverX,visualRiverPoint}')()
const {size,project,capital,imperialBounds,riverX}=c
const data=require('./assets/estradas/redes.json')
assert.equal(data.stats.townLinks,13)
assert.equal(data.stats.bridges,86)
assert.ok(data.crossings.every(([v,n])=>v%6===0&&n===2))
assert.equal(data.stats.components.length,2,'one land network on each bank')
assert.ok(data.stats.localLinks>900&&data.stats.props>500&&data.stats.counts.every(x=>x>100))
const [cx,cy]=project(capital),r=imperialBounds,grid=new Map()
function buckets(a,b,c,d){const out=[];for(let i=Math.floor(a/320);i<=Math.floor(c/320);i++)for(let j=Math.floor(b/320);j<=Math.floor(d/320);j++)out.push(i+','+j);return out}
function add(a,b,c,d,id){const box=[a-9,b-9,c+9,d+9,id];for(const key of buckets(...box.slice(0,4))){if(!grid.has(key))grid.set(key,[]);grid.get(key).push(box)}}
add(cx+r.left,cy+r.top,cx+r.right,cy+r.bottom,'capital')
const meta=require('./assets/geografia/01-Paisagens.json').frames
for(const [u,v,id,w] of require('./assets/geografia/locais.json').features){
 const [x,y0]=project([u,v]),y=y0+12,f=meta[id].frame
 add(x-w/2,y-w*f.h/f.w,x+w/2,y+8,id)
}
let segments=0,waterNear=0
for(const [type,p] of data.paths){
 assert.ok(type>=0&&type<=2&&p.length>=4&&p.length%2===0&&p.every(Number.isFinite))
 for(let j=2;j<p.length;j+=2){
  const a=p.slice(j-2,j),b=p.slice(j,j+2),dx=b[0]-a[0],dy=b[1]-a[1],n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/3))
  if(!dx&&!dy)continue
  for(const key of buckets(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])))for(const r of grid.get(key)||[]){
   // Segment clipping, independent of the planner implementation.
   let lo=0,hi=1
   for(const [s,d,l,h] of [[a[0],dx,r[0],r[2]],[a[1],dy,r[1],r[3]]]){
    if(!d){if(s<l||s>h)lo=2;continue}
    lo=Math.max(lo,Math.min((l-s)/d,(h-s)/d));hi=Math.min(hi,Math.max((l-s)/d,(h-s)/d))
   }
   assert.ok(lo>hi,'road crosses '+r[4]+' near '+a.join(','))
  }
  for(let i=0;i<=n;i++){
   const x=a[0]+dx*i/n,y=a[1]+dy*i/n,u=x/160+y/80,v=y/80-x/160
   assert.ok(u>=-.01&&v>=-.01&&u<=size-.99&&v<=size-.99,'road outside world')
   if(Math.abs(u-riverX)<1.6){
    let d=Infinity;for(let q=-7;q<=7;q++){const [rx,ry]=c.visualRiverPoint(v+q*.1);d=Math.min(d,Math.hypot(x-rx,y-ry))}
    if(d<24){const [bx,by]=project([riverX,Math.round(v/6)*6]);assert.ok(Math.hypot(x-bx,y-by)<75,'road in water beyond bridge '+[u,v]);waterNear++}
   }
  }
  segments++
 }
}
const assets=vm.runInNewContext(fs.readFileSync('out/textures.js','utf8')+'\nsources')
;(async()=>{
 for(const id of ['realm_road_paving','realm_road_paving_mip','terrain_road_sign','terrain_road_milestone','terrain_road_wall','terrain_road_cart']){
  const im=await loadImage(Buffer.from(assets[id].split(',')[1],'base64')),canvas=createCanvas(im.width,im.height),g=canvas.getContext('2d');g.drawImage(im,0,0)
  const a=g.getImageData(0,0,im.width,im.height).data
  if(id.startsWith('terrain_road_')){let clear=0,opaque=0;for(let i=3;i<a.length;i+=4){clear+=a[i]<10;opaque+=a[i]>240}assert.ok(clear>im.width*im.height*.04&&opaque>im.width*im.height*.08,id)}
  else{assert.equal(im.width,im.height);let sum=0;for(let i=0;i<im.width;i++)for(let k=0;k<3;k++){sum+=Math.abs(a[i*4+k]-a[((im.height-1)*im.width+i)*4+k]);sum+=Math.abs(a[i*im.width*4+k]-a[(i*im.width+im.width-1)*4+k])}assert.ok(sum/(im.width*6)<18,id)}
 }
 console.log('Roads:',data.stats.paths,'chains;',segments,'segments clear of all scenery and capital;',data.stats.bridges,'two-sided bridgeheads;',data.stats.townLinks,'cities;',data.stats.localLinks,'settlements;',data.stats.props,'props;',waterNear,'bridge water-edge samples; 6 WebP assets decoded.')
})().catch(e=>{console.error(e);process.exit(1)})

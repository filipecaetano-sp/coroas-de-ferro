// Offline scenery planner. Uses the exact existing logical tile map and its
// projected geometry. Nothing in this plan changes a saved target or route.
const fs=require('node:fs'),{execFileSync}=require('node:child_process')
const c=Function(fs.readFileSync('core.js','utf8')+'\nreturn {size,tile,project,inverse,capital,imperialBounds,capitalDistrict,terrainHash,riverX,roadRow,home,first,seats,hash,visualRiverPoint}')()
const {size,tile,project,inverse,capital,imperialBounds,capitalDistrict,terrainHash,riverX,roadRow,home,seats,hash,visualRiverPoint}=c
const meta=JSON.parse(fs.readFileSync('assets/geografia/01-Paisagens.json'))
const specs={
 hill_rock:[215,.58,1],hill_double:[228,.48,1],
 mountain_middle:[350,.59,2],mountain_ridge:[390,.51,2],
 mountain_alpine:[520,.64,3],mountain_massif:[610,.61,3],
 forest_grove:[178,.74,0],lake_alpine:[215,.60,0],wetland_stream:[205,.65,0]
}
const masks={}
for(const [id,entry] of Object.entries(meta.frames)){
 const {x,y,w,h}=entry.frame
 specs[id][1]=h/w
 masks[id]=execFileSync('convert',['assets/geografia/01-Paisagens.png','-crop',w+'x'+h+'+'+x+'+'+y,'+repage','-alpha','extract','-resize','24x24!','-threshold','40%','-depth','8','gray:-'])
}
function maskOverlap(id,bb,object){
 if(!intersects(bb,object))return false
 const w=bb[2]-bb[0],h=bb[3]-bb[1]
 const x0=Math.max(0,Math.floor((object[0]-bb[0])*24/w)),x1=Math.min(23,Math.floor((object[2]-bb[0])*24/w))
 const y0=Math.max(0,Math.floor((object[1]-bb[1])*24/h)),y1=Math.min(23,Math.floor((object[3]-bb[1])*24/h))
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(masks[id][y*24+x]>0)return true
 return false
}
const [cx,cy]=project(capital)
const district=[cx+imperialBounds.left,cy+imperialBounds.top,cx+imperialBounds.right,cy+imperialBounds.bottom]
const kind=new Int8Array(size*size),visualTiles=new Uint8Array(size*size)
for(let x=0;x<size;x++)for(let y=0;y<size;y++){const {k,l}=tile([x,y]);kind[x*size+y]=k;visualTiles[x*size+y]=(k+1)|(l<<4)}
const intersects=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1]
const bounds=(x,y,w,h)=>[x-w/2,y-w*h,x+w/2,y+10]
function limits(bb){
 const cs=[inverse(bb[0],bb[1]),inverse(bb[2],bb[1]),inverse(bb[0],bb[3]),inverse(bb[2],bb[3])]
 return [Math.max(0,Math.min(...cs.map(p=>p[0]))-2),Math.min(size-1,Math.max(...cs.map(p=>p[0]))+2),Math.max(0,Math.min(...cs.map(p=>p[1]))-2),Math.min(size-1,Math.max(...cs.map(p=>p[1]))+2)]
}
const grid=new Map(),accepted=[]
function buckets(bb){
 const a=[];for(let x=Math.floor(bb[0]/640);x<=Math.floor(bb[2]/640);x++)for(let y=Math.floor(bb[1]/640);y<=Math.floor(bb[3]/640);y++)a.push(x+','+y)
 return a
}
function candidate(p,id,scale=1){
 const [u,v]=p
 if(u<2||v<2||u>=size-2||v>=size-2||kind[u*size+v]!==7||u===riverX||roadRow(v))return null
 const [w0,h,level]=specs[id],w=Math.round(w0*scale),[x,py]=project(p),y=py+12
 const bb=bounds(x,y,w,h)
 const safety=[bb[0]-14,bb[1]-14,bb[2]+14,bb[3]+14]
 if(intersects(safety,district))return null
 // All gameplay objects have a generous sprite extent. Avoid overlaying a
 // resource tile, camp, city, fort or bridge, even with the mountain peak.
 const [x0,x1,y0,y1]=limits(safety)
 for(let a=x0;a<=x1;a++)for(let b=y0;b<=y1;b++){
   const k=kind[a*size+b]
   // Preserve the visible river channel, including the new variable banks.
   if(a===riverX)for(const t of [-.4,0,.4]){
     const [rx,ry]=visualRiverPoint(b+t)
     if(maskOverlap(id,bb,[rx-34,ry-34,rx+34,ry+34]))return null
   }
   // Water should not cover an existing road. Check each road segment
   // against the actual alpha footprint, including road width and bend.
   if((id==='lake_alpine'||id==='wetland_stream')&&roadRow(b)){
    for(const t of [-.4,0,.4]){
     const [rx,ry]=project([a+t,b])
     if(maskOverlap(id,bb,[rx-15,ry-15,rx+15,ry+15]))return null
    }
   }
   if((k>=0&&k<=5)||k===-1||k===8||(a===riverX&&roadRow(b))){
    const [sx,sy]=project([a,b]),critical=k===-1||k===8||k===5
    // Engineering reserve: both bridgeheads need an unbroken land corridor.
    if(a===riverX&&roadRow(b)&&intersects(safety,[sx-132,sy-78,sx+132,sy+78]))return null
    const object=critical?[sx-70,sy-95,sx+70,sy+26]:a===riverX&&roadRow(b)?[sx-74,sy-65,sx+74,sy+60]:[sx-42,sy-53,sx+42,sy+21]
    if(critical?intersects(safety,object):maskOverlap(id,bb,object))return null
   }
 }
 for(const k of buckets(safety))for(const other of grid.get(k)||[])
  if(intersects(safety,other))return null
 return {p,id,w,h,level,x,y,bb:safety}
}
function add(f){
 accepted.push([f.p[0],f.p[1],f.id,f.w,f.level])
 for(const k of buckets(f.bb)){if(!grid.has(k))grid.set(k,[]);grid.get(k).push(f.bb)}
}
function noise(x,y,s,salt){
 const a=x/s,b=y/s,i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,t=u*u*(3-2*u),r=v*v*(3-2*v)
 const h=(x,y)=>hash(x,y,salt)/4294967295
 return (h(i,j)*(1-t)+h(i+1,j)*t)*(1-r)+(h(i,j+1)*(1-t)+h(i+1,j+1)*t)*r
}
const height=(x,y)=>noise(x,y,85,511)*.57+noise(x,y,26,1103)*.28+noise(x,y,9,883)*.15
const wet=(x,y)=>noise(x,y,64,811)*.65+noise(x,y,17,1401)*.35
// Search a whole region deterministically for large ranges; prefer mountains
// on high terrain. The small rare safe windows are discovered in build-time.
function placeBlock(bx,by,step,ids){
 const choices=[]
 for(let x=bx+1;x<Math.min(size-2,bx+step-1);x++)for(let y=by+1;y<Math.min(size-2,by+step-1);y++)
   if(kind[x*size+y]===7&&!roadRow(y)&&x!==riverX)choices.push({p:[x,y],score:terrainHash(x,y)})
 choices.sort((a,b)=>a.score-b.score)
 for(const [id,scale] of ids)for(const q of choices){const f=candidate(q.p,id,scale);if(f){add(f);return true}}
 return false
}
// Art-directed landmarks around the capital and starter valley, placed only
// in verified clear terrain. The visual field remains completely empty inside.
function landmark(origin,dx,dy,ids,r=15){
 const [a,b]=project(origin),p=inverse(a+dx,b+dy),choices=[]
 for(let x=Math.max(2,p[0]-r);x<=Math.min(size-3,p[0]+r);x++)for(let y=Math.max(2,p[1]-r);y<=Math.min(size-3,p[1]+r);y++){
  const [u,v]=project([x,y]);choices.push({p:[x,y],score:(u-a-dx)**2+(v-b-dy)**2})
 }
 choices.sort((a,b)=>a.score-b.score)
 for(const [id,scale] of ids)for(const q of choices){const f=candidate(q.p,id,scale);if(f){add(f);return true}}
 return false
}
landmark(capital,-670,-1780,[['mountain_massif',1],['mountain_massif',.83],['mountain_massif',.72],['mountain_massif',.65],['mountain_ridge',1]])
landmark(capital,680,-1760,[['mountain_alpine',1],['mountain_alpine',.83],['mountain_alpine',.72],['mountain_alpine',.65],['mountain_middle',1]])
landmark(capital,-830,1250,[['mountain_middle',1],['mountain_middle',.87],['hill_rock',1.1]],10)
landmark(capital,870,1320,[['mountain_ridge',1],['mountain_ridge',.85],['hill_double',1.1]],10)
landmark(capital,-1700,-600,[['lake_alpine',1],['wetland_stream',1],['forest_grove',1]],10)
landmark(capital,1700,200,[['forest_grove',1.2],['hill_rock',1]],10)
landmark(home,-650,-550,[['mountain_middle',1],['mountain_middle',.8],['hill_rock',1]],9)
landmark(home,650,450,[['lake_alpine',1],['forest_grove',1]],9)
for(let x=0;x<size;x+=18)for(let y=0;y<size;y+=18){
 const h=height(x+9,y+9),hsh=terrainHash(x,y)
 if(h>.35||hsh%4===0){
   const al=h>.52?'mountain_alpine':'mountain_massif'
   placeBlock(x,y,18,[[al,1],[al,.83],[al,.71],[hsh%2?'mountain_ridge':'mountain_middle',1.05]])
 }
}
for(let x=0;x<size;x+=8)for(let y=0;y<size;y+=8){
 const h=height(x+4,y+4),m=wet(x+4,y+4),r=terrainHash(x,y)
 let ids
 if(h>.57)ids=[[r%2?'mountain_middle':'mountain_ridge',.92],[r%2?'hill_rock':'hill_double',1],[ 'forest_grove',.8]]
 else if(m>.56&&h<.53)ids=[[r%2?'lake_alpine':'wetland_stream',1],['forest_grove',1],['hill_double',.8]]
 else if(m>.47)ids=[['forest_grove',1.05],['hill_double',.95],['hill_rock',.95]]
 else ids=[[r%2?'hill_rock':'hill_double',1.12],['forest_grove',.92]]
 placeBlock(x,y,8,ids)
}
accepted.sort((a,b)=>(a[0]+a[1])-(b[0]+b[1])||a[0]-b[0])
const counts={}
for(const f of accepted)counts[f[2]]=(counts[f[2]]||0)+1
if(!Object.keys(specs).every(k=>counts[k]>5))throw Error('Insufficient geographic diversity: '+JSON.stringify(counts))
const stats={count:accepted.length,counts,largest:Math.max(...accepted.map(f=>f[3]))}
fs.writeFileSync('assets/geografia/locais.json',JSON.stringify({meta:stats,features:accepted}))
fs.mkdirSync('out',{recursive:true});fs.writeFileSync('out/geography.js','const realmFeatures='+JSON.stringify(accepted)+';\nconst realmTileCode='+JSON.stringify(Buffer.from(visualTiles).toString('base64'))+';')
console.log('Geography:',stats)

function defaultCamera(){return [[-55,-35,.88],[...project(home),1]]}
function readCamera(){
  const fallback=defaultCamera()
  try{
    let c=JSON.parse(localStorage.parcelCamera||'null')
    if(!Array.isArray(c)||c.length!==2||!c.every(a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)))return fallback
    if(localStorage.parcelCameraRevision!==String(mapRevision)){
      const p=inverse(c[1][0],c[1][1])
      if(Math.abs(p[0]-64)+Math.abs(p[1]-64)<8)c[1]=[...project(capital),.25]
      else if(p.every(n=>n>=0&&n<128)){
        const [x,y]=project(legacyOffset);c[1][0]+=x;c[1][1]+=y
      }else c[1]=fallback[1]
    }
    c[0][2]=Math.max(.08,Math.min(4.5,c[0][2]))
    c[1][2]=Math.max(worldZoomMin,Math.min(worldZoomMax,c[1][2]))
    const [x,y]=clampRealmPoint(c[1][0],c[1][1])
    c[1][0]=x;c[1][1]=y
    return c
  }catch{return fallback}
}
function clampRealmPoint(x,y){
  return project([x/160+y/80,y/80-x/160].map(v=>Math.max(0,Math.min(size-1,v))))
}
const cv = document.querySelector('#scene'),
  mapStatic=document.querySelector('#world-layer'),mapLabels=document.querySelector('#map-labels'),
  pi = Math.PI
const sceneContext=cv.getContext('2d'),mapContext=mapStatic.getContext('2d',{alpha:false}),labelContext=mapLabels.getContext('2d')
let g = sceneContext,
  cacheKey = '',
  baseMap = document.createElement('canvas'),
  labels = []
let W,
  H,
  dpr,
  world = 0,
  cams = readCamera(),
  time = 0,
  s,
  low =
    localStorage.low === undefined
      ? matchMedia('(prefers-reduced-motion: reduce)').matches
      : localStorage.low === '1',
  focusId = 1
let graphicMode=['auto','high','eco'].includes(localStorage.graphics)?localStorage.graphics:'auto',adaptiveDpr=2
function graphicRatio(w,h){
  const ratio=graphicMode==='high'?2:graphicMode==='eco'?1.25:adaptiveDpr
  const budget=graphicMode==='high'?2600000:graphicMode==='eco'?950000:1650000
  return Math.max(.75,Math.min(devicePixelRatio||1,ratio,Math.sqrt(budget/Math.max(1,w*h))))
}
function setGraphicMode(mode){
  if(!['auto','high','eco'].includes(mode))return
  graphicMode=mode;adaptiveDpr=2;localStorage.graphics=mode;resize();render()
}
function resize() {
  W = innerWidth
  H = innerHeight
  dpr=graphicRatio(W,H)
  const w=Math.max(1,Math.round(W*dpr)),h=Math.max(1,Math.round(H*dpr))
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;mapLabels.width=w;mapLabels.height=h;cacheKey=''}

}
resize()
onresize = resize
function poly(c, ...a) {
  g.fillStyle = c
  g.beginPath()
  for (let i = 0; i < a.length; i += 2) g.lineTo(a[i], a[i + 1])
  g.closePath()
  g.fill()
}
function path(c, w, ...a) {
  g.strokeStyle = c
  g.lineWidth = w
  g.lineJoin = g.lineCap = 'round'
  g.beginPath()
  for (let i = 0; i < a.length; i += 2) g.lineTo(a[i], a[i + 1])
  g.stroke()
}
function oval(c, x, y, w, h = w) {
  g.fillStyle = c
  g.beginPath()
  g.ellipse(x, y, w, h, 0, 0, 7)
  g.fill()
}
function rect(c, x, y, w, h) {
  g.fillStyle = c
  g.fillRect(x, y, w, h)
}
function at(x, y, z, fn) {
  g.save()
  g.translate(x, y)
  g.scale(z, z)
  fn()
  g.restore()
}
const dark = '#263740',
  gold = '#f5cc74',
  shadow = '#16292d65'
function flag(x, y, z = 1) {
  at(x, y, z, () => {
    let d = low ? 0 : Math.sin(time / 300 + x) * 3
    rect('#593821', -1, -29, 2, 33)
    oval(gold, 0, -30, 2)
    poly('#821832', 0, -28, 12, -26 + d, 29, -28 + d, 23, -20, 29, -14 + d, 12, -12 + d, 0, -15)
    poly('#c03a44', 0, -28, 12, -26 + d, 12, -12 + d, 0, -15)
    poly(gold, 7, -24, 10, -21, 7, -18, 4, -21)
  })
}
// Aerial meadow material with a seamless fine-scale texture plus distant relief.
let reliefTerrain=null,grassDetail=null,realmMiniImage=''
const terrainPatterns=new WeakMap()
function landscape(){
  if(reliefTerrain)return
  reliefTerrain=textures.get('realm_relief')
  grassDetail=textures.get('realm_ground')
  realmMiniImage=sources.realm_minimap
  if(typeof document.documentElement!=='undefined')document.documentElement.style.setProperty('--realm-minimap','url("'+textures.get('realm_minimap').src+'")')
}
function terrainPattern(img){
  let m=terrainPatterns.get(g);if(!m){m=new Map();terrainPatterns.set(g,m)}
  if(!m.has(img))m.set(img,g.createPattern(img,'repeat'))
  return m.get(img)
}
function grass(){
  if(!reliefTerrain)landscape()
  const [x,y]=cams[world],rw=W/z/2,rh=H/z/2
  rect('#293d39',x-rw-10,y-rh-10,rw*2+20,rh*2+20)
  g.save();g.transform(80,40,-80,40,0,0)
  g.imageSmoothingQuality='low'
  g.drawImage(reliefTerrain,-.5,-.5,size,size);g.restore()
  // The detailed grass is a coherent surface in world space, not stretched
  // to the entire kingdom. A lower mip prevents distant grass from shimmering.
  if(z<=.009)return
  const img=z<.42?textures.get('realm_ground_mip'):grassDetail
  if(!img)return
  g.save()
  const interior=[-1,1].every(dx=>[-1,1].every(dy=>{
    const u=x+dx*(rw+26),v=y+dy*(rh+26),a=u/160+v/80,b=v/80-u/160
    return a>-.5&&b>-.5&&a<size-.5&&b<size-.5
  }))
  if(!interior){
    g.beginPath()
    const corners=[[-.5,-.5],[size-.5,-.5],[size-.5,size-.5],[-.5,size-.5]].map(project)
    corners.forEach(([u,v],i)=>i?g.lineTo(u,v):g.moveTo(u,v));g.closePath();g.clip()
  }
  g.globalAlpha=z<.035?.13+z*3.2:z<.13?.29+z*3.7:.68
  // One constant world-space texture period: no oversized macro blades,
  // no texture resizing/pop when crossing ordinary zoom thresholds.
  const period=640,scale=period/img.width,pat=terrainPattern(img)
  if(pat){
    g.save();g.scale(scale,scale);g.fillStyle=pat;g.fillRect((x-rw-25)/scale,(y-rh-25)/scale,(rw*2+50)/scale,(rh*2+50)/scale);g.restore()
    // A second, much finer world-space material gently becomes visible at
    // close zoom. It adds crisp micro-detail without stretching grass blades.
    if(z>.8&&grassDetail){
      const d=210/grassDetail.width,detail=terrainPattern(grassDetail)
      if(detail){
        g.globalAlpha=.23*Math.min(1,(z-.8)/.9)
        g.scale(d,d);g.fillStyle=detail
        g.fillRect((x-rw-25)/d,(y-rh-25)/d,(rw*2+50)/d,(rh*2+50)/d)
      }
    }
  }
  g.restore()
}
function lane(a, b, w = 17) {
  const [x, y] = a,
    [u, v] = b
  for (const [color, scale] of [
    ['#57482c55', 1.42],
    ['#b89963', 1.12],
    ['#d1b47f', 1],
    ['#dbbf8e', 0.62],
  ])
    path(color, w * scale, x, y, u, v)
  let count = Math.hypot(u - x, v - y) / 2
  for (let i = 0; i < count; i++) {
    let h = hash(i, x + y),
      f = i / count
    oval(
      i % 2 ? '#fff7c04a' : '#6f532d38',
      x + f * (u - x) + (h % w) - w / 2,
      y + f * (v - y) + ((h >> 12) & 7) - 4,
      1 + (h % 3),
      1.05,
    )
  }
}
function rampart(x, y, u, v) {
  let n = Math.ceil(Math.abs(x - u) / 79)
  for (let i = 0; i < n; i++) {
    let f = (i + 0.5) / n
    stamp(
      'muralha_reta',
      x + (u - x) * f,
      y + (v - y) * f + 23,
      (Math.abs(x - u) / n) * 1.18,
      (x - u) * (y - v) < 0,
      0.87,
    )
  }
}
function closedShape(points){
  g.moveTo(...points[0]);for(const p of points.slice(1))g.lineTo(...p);g.closePath()
}
const curtainPoints=cityOutline.map(p=>parcelPoint(...p))
let fortressBoundsCache=null
function fortressBounds(){
 if(!fortressBoundsCache){
  const xs=curtainPoints.map(p=>p[0]),ys=curtainPoints.map(p=>p[1])
  const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys)
  fortressBoundsCache={minX,maxX,minY,maxY,cx:(minX+maxX)/2,cy:(minY+maxY)/2,w:maxX-minX,h:maxY-minY}
 }
 return fortressBoundsCache
}
const wardStream=Array.from({length:(gridCount+140)*2+1},(_,i)=>{const v=i/2-70;return {v,u:cityStreamU(v),w:cityStreamHalf(v)}})
function streamShape(extra){
 return [...wardStream.map(p=>parcelPoint(p.u-p.w-extra,p.v)),...wardStream.slice().reverse().map(p=>parcelPoint(p.u+p.w+extra,p.v))]
}
const streamBanks=streamShape(.6),streamShallows=streamShape(.21),streamWater=streamShape(0)
function wardFill(points,color){g.beginPath();closedShape(points);g.fillStyle=color;g.fill()}
function clearing(){
 const img=textures.get('Vale');renderedArt.add('Vale')
 if(!s.layout){g.fillStyle='#263622';g.fillRect(-5000,-5000,10000,10000);g.drawImage(img,-525,-787.5,1050,1575);return}
 const [cx,cy]=cams[0],rx=W/Math.max(.025,z)/2+140,ry=H/Math.max(.025,z)/2+140
 g.fillStyle=pavingPattern('realm_ground',760)||'#52633a';g.fillRect(cx-rx,cy-ry,rx*2,ry*2)
 // Large organic terrain color variations. Ground does not end at the walls.
 for(let u=0;u<=gridCount;u+=12)for(let v=0;v<=gridCount;v+=12){
  const h=hash(u,v,109),[x,y]=parcelPoint(u+((h>>>8)%9-4),v+((h>>>16)%9-4))
  const r=220+h%130;if(!onCamera(x,y,r))continue
  const grad=g.createRadialGradient(x,y,18,x,y,r)
  grad.addColorStop(0,h%3===0?'#a09a5155':h%3===1?'#233f274f':'#64764432');grad.addColorStop(1,'#48623400')
  g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2)
 }
 // Perimeter foundation is rendered organically inside drawFortressLayer()
 // to avoid artificial geometric stripes beneath the curtain walls.
 // Continuous meandering tributary, with layered banks and textured water.
 wardFill(streamBanks,'#72714a');wardFill(streamShallows,'#54928b')
 wardFill(streamWater,pavingPattern('realm_water',180)||'#32757d')
 g.save();g.beginPath();closedShape(streamWater);g.clip()
 for(let i=4;i<wardStream.length-5;i+=7){
  const p=wardStream[i],q=wardStream[i+4],h=hash(i,18),off=(h%11/11-.5)*p.w
  const a=parcelPoint(p.u+off,p.v),b=parcelPoint(q.u+off,q.v)
  if(!onCamera(...a,90))continue
  path('#b8e1cf60',2.4,...a,...b);path('#e4e9d45a',1,...parcelPoint(p.u-p.w*.82,p.v),...parcelPoint(q.u-q.w*.76,q.v))
 }
 g.restore()
 const [px,py]=parcelPoint(...cityPond)
 if(textures.has('ward_nature_8'))stamp('ward_nature_8',px,py+46,185)
 else{oval('#596e42',px,93,56);oval('#4b8a83',px,78,43)}
}
function drawWardWaterMotion(){
 if(low||!s.layout||z<.18)return
 const t=time/1900
 g.save();g.beginPath();closedShape(streamWater);g.clip();g.lineCap='round'
 for(let i=0;i<19;i++){
  const v=((i*7.3+t*.9)%gridCount),u=cityStreamU(v)+Math.sin(i*3.7)*cityStreamHalf(v)*.56
  if(!cityVisible(u,v,s.levels[0]))continue
  const a=parcelPoint(u,v),b=parcelPoint(u+.08,v+.67)
  if(onCamera(...a,45))path('rgba(209,235,219,'+(.12+.18*(.5+.5*Math.sin(t+i)))+')',1.4,...a,...b)
 }
 g.restore()
}
function drawWardBridges(){
 for(const v of cityBridges){
  const [x,y]=parcelPoint(cityStreamU(v),v)
  if(!onCamera(x,y,95))continue
  const id='ward_nature_'+(s.levels[0]>=12?10:9)
  if(textures.has(id))stamp(id,x,y+22,132)
  else if(textures.has('ponte'))stamp('ponte',x,y+22,132)
 }
}
// Tree groves, rock ridges and reeds are anchored to terrain. Decoration
// yields to real building parcels and pedestrian routes when a ward opens.
function drawWardNature(){
 if(!s.layout)return
 const occupied=new Set(),roads=new Set()
 for(let i=0;i<s.layout.length;i++)if(s.layout[i]&&parcelActive(s,i))for(const p of parcelCells(i,s.layout[i]))occupied.add(p.join(','))
 for(const r of [...villageRoutes.values(),...villagePromenades])for(const p of r)roads.add(parcelInverse(...p).map(Math.floor).join(','))
 const isFree=(u,v,margin)=>{for(let a=-margin;a<=margin;a++)for(let b=-margin;b<=margin;b++)if(occupied.has((u+a)+','+(v+b))||roads.has((u+a)+','+(v+b)))return false;return true}
 const items=[]
 for(let u=-14;u<gridCount+14;u+=5)for(let v=-14;v<gridCount+14;v+=5){
  const h=hash(u,v,393),a=u+h%3,b=v+((h>>>8)%3),outside=!pointInCity(a,b)
  if(cityWater(a,b)||((a-cityPond[0])/4.2)**2+((b-cityPond[1])/3.5)**2<1)continue
  const subU=a+(((h>>>16)%7)-3)*.12,subV=b+(((h>>>20)%7)-3)*.12
  const [x,y]=parcelPoint(subU,subV),nearWall=cityInside(a,b)===false&&pointInCity(a,b)
  if(!onCamera(x,y,270)||nearWall)continue
  // Exterior is a wooded landscape, interior is deliberately more open.
  if(outside?(h%5===0||Math.sin(a*.10+Math.sin(b*.09)*3)+Math.cos(b*.12)<-.85):(h%7>2||!isFree(a,b,2)))continue
  // Keep a narrow unwooded maintenance strip both sides of the masonry.
  if(![[a-2,b],[a+2,b],[a,b-2],[a,b+2]].every(([p,q])=>pointInCity(p,q)===!outside))continue
  const key=outside?(h%11===3?6:h%7===3?5:h%4+1):h%6===0?5:h%6===1?7:h%4+1
  const w=outside?(key===6?250+h%95:155+h%115):(key<=4?118+h%92:90+h%56)
  items.push({x,y,key,w,flip:!!(h&8),alpha:.90+((h>>>11)%11)*.01})
 }
 // Riparian foliage and small gravel/reed clusters, not placed across crossings.
 for(let v=2;v<gridCount;v+=3){
  if(cityBridges.some(b=>Math.abs(v-b)<3))continue
  const h=hash(v,893),a=cityStreamU(v)+(h%2?1:-1)*(cityStreamHalf(v)+1.4)
  const [x,y]=parcelPoint(a,v)
  if(!onCamera(x,y,110)||!isFree(Math.floor(a),Math.floor(v),1))continue
  items.push({x,y,key:h%3===0?12:h%3===1?5:7,w:66+h%44,flip:!!(h&4),alpha:.94})
 }
 items.sort((a,b)=>a.y-b.y)
 for(const p of items){
  const id='ward_nature_'+p.key
  const fallback=p.key<=4?'forest_grove':p.key===6?'mountain_ridge':p.key===5?'terrain_pedras_musgo':'terrain_arbustos_baixos'
  if(p.key<=4){
   oval('#23371632',p.x+p.w*.02,p.y-p.w*.02,p.w*.50,p.w*.17)
   oval('#111c0c40',p.x+p.w*.11,p.y-p.w*.03,p.w*.42,p.w*.13)
  }
  g.save()
  if(p.alpha&&p.alpha<1)g.globalAlpha=p.alpha
  if(textures.has(id))stamp(id,p.x,p.y,p.w,p.flip)
  else if(textures.has(fallback))stamp(fallback,p.x,p.y,p.w,p.flip)
  if(p.key<=4&&textures.has('terrain_capim_baixo')&&(Math.round(p.x)%3===0)){
   g.globalAlpha=.55;stamp('terrain_capim_baixo',p.x-p.w*.26,p.y+4,26,!p.flip)
  }
  g.restore()
 }
}
let fortressCache={key:'',back:[],front:[]},fogState={district:-1,from:0,to:0,at:0},fortressStats={wallParts:0,fogBanks:0}
function fortressParts(){
 const wlv=s.levels[12],job=s.jobs.find(j=>j.kind==='build'&&j.i===12)
 const visualLevel=job&&constructionPhase(job)>=2?Math.max(1,wlv+(job.demolition?-1:1)):Math.max(1,wlv)
 const key=String(visualLevel)
 if(key===fortressCache.key)return fortressCache
 const tier=fortTier(visualLevel),walls=[],towers=[],frontGate=cityGatePoint()
 const towerW=148
 const gateW=260
 const cornerMap=new Map()
 for(let side=0;side<cityOutline.length;side++){
  const A=cityOutline[side],B=cityOutline[(side+1)%cityOutline.length],du=B[0]-A[0],dv=B[1]-A[1],len=Math.hypot(du,dv),front=du<0||dv>0
  const atGateA=same(A,gateCorner),atGateB=same(B,gateCorner)
  const num=Math.max(1,Math.ceil(len/8))
  const projectedX=Math.abs((du-dv)*cellX/len)
  const projectedY=Math.abs((du+dv)*cellY/len)
  const projectedScale=Math.max(1,Math.hypot(projectedX,projectedY))
  const towerInset=towerW*.40/projectedScale
  const gateGap=gateW*.48/projectedScale
  // Add corner and intermediate towers exactly once per position.
  for(let k=0;k<num;k++){
   const f=k/num,u=A[0]+du*f,v=A[1]+dv*f,[x,y]=parcelPoint(u,v)
   if(Math.hypot(x-frontGate[0],y-frontGate[1])<135)continue
   const cKey=Math.round(u*10)+','+Math.round(v*10)
   const previous=cityOutline[(side-1+cityOutline.length)%cityOutline.length],cornerFront=(previous[0]>A[0]||previous[1]<A[1])
   const isFront=front||(k===0&&cornerFront)
   if(cornerMap.has(cKey)){
    if(isFront)cornerMap.get(cKey).front=true
    continue
   }
   const tw={id:'tower_'+tier,x,y:y+14,sortY:y+32,w:towerW,flip:false,stretch:1.32,front:isFront,wall:false}
   cornerMap.set(cKey,tw);towers.push(tw)
  }
  // Build wall spans strictly between adjacent towers/gate, inset so walls
  // terminate cleanly at tower flanks instead of piercing through them.
  for(let k=0;k<num;k++){
   const f0=k/num,f1=(k+1)/num
   const d0=len*f0,d1=len*f1
   const inset0=(atGateA&&k===0)?gateGap:towerInset
   const inset1=(atGateB&&k===num-1)?gateGap:towerInset
   const s0=d0+inset0,s1=d1-inset1,span=s1-s0
   if(span<.35)continue
   const count=Math.max(1,Math.ceil(span/2.6))
   for(let m=0;m<count;m++){
    const f=(s0+span*(m+.5)/count)/len,[x,y]=parcelPoint(A[0]+du*f,A[1]+dv*f)
    const dx=(du-dv)*cellX*span/len/count,dy=(du+dv)*cellY*span/len/count
    const baseY=y+Math.abs(dy)*.44+16
    walls.push({id:'wall_'+tier,x,y:baseY,sortY:baseY,w:Math.max(40,Math.abs(dx)*1.04),flip:dx*dy<0,stretch:1.95,front,wall:true})
   }
  }
 }
 const [gx,gy]=frontGate,gate={id:'gate_'+tier,x:gx,y:gy+18,sortY:gy+40,w:gateW,flip:false,stretch:1.28,front:true,gate:true,wall:false}
 const parts=[...walls,...towers,gate].sort((a,b)=>(a.sortY-b.sortY)||(Number(b.wall)-Number(a.wall)))
 fortressCache={key,back:parts.filter(p=>!p.front),front:parts.filter(p=>p.front)}
 return fortressCache
}
function drawFortressLayer(front,interactive=true){
 if(!s.layout)return
 for(const p of fortressParts()[front?'front':'back']){
  if(!onCamera(p.x,p.y,Math.max(130,p.w*1.8)))continue
  const id=textures.has(p.id)?p.id:p.gate?site(12,Math.max(1,s.levels[12])):p.wall?'muralha_reta':'muralha_canto'
  if(!textures.has(id))continue
  if(interactive){
   // Natural soft contact shadow and occasional grounded moss/pebble tuft at masonry feet.
   oval('#121a0d38',p.x+p.w*.05,p.y-2,p.w*.44,p.w*.11)
   if(!p.wall&&!p.gate&&textures.has('terrain_pedras_musgo')){
    g.save();g.globalAlpha=.48;stamp('terrain_pedras_musgo',p.x-p.w*.22,p.y+3,28,false);g.restore()
   }
  }
  const h=stamp(id,p.x,p.y,p.w,p.flip,p.stretch)
  if(interactive){fortressStats.wallParts++;hitSprites.push([...screen(p.x,p.y),p.w*z,h*z,id,()=>buildingUI(12)])}
  if(p.gate&&s.region.breach>0&&textures.has('workfx_rubble_stone'))stamp(s.levels[12]<4?'workfx_rubble_wood':'workfx_rubble_stone',p.x+p.w*.38,p.y+5,p.w*.33)
 }
}
function fogPolygon(radius){
 const points=[]
 for(let k=0;k<96;k++){
  const a=k*Math.PI*2/96,r=radius*(1+.11*Math.sin(3*a+.65)+.065*Math.cos(5*a-1)+.045*Math.sin(8*a+.3))
  points.push(parcelPoint(cityMid+Math.cos(a)*r,cityMid-1+Math.sin(a)*r))
 }
 return points
}
let wardFogCanvas=null,wardFogKey='',wardFogCount=0
function drawDistrictFog(clock=time){
 fortressStats.fogBanks=0
 if(!s.layout||s.levels[0]>=40){wardFogKey='';fogState.district=-1;return}
 const current=cityDistrict(s.levels[0]),r=cityRevealRadius(s.levels[0]),t=low?0:clock
 if(fogState.district!==current){const last=fogState.district;fogState={district:current,from:last<0||current<last?r:fogState.to,to:r,at:t}}
 const q=low?1:Math.max(0,Math.min(1,(t-fogState.at)/1600)),radius=fogState.from+(fogState.to-fogState.from)*(q*q*(3-2*q))
 const [cx,cy]=cams[0],rx=W/Math.max(.025,z)/2+120,ry=H/Math.max(.025,z)/2+120
 const x0=cx-rx,y0=cy-ry,ww=2*rx,hh=2*ry
 if([[x0,y0],[x0+ww,y0],[x0,y0+hh],[x0+ww,y0+hh]].every(p=>cityMeasure(...parcelInverse(...p))<radius-4))return
 // One reusable compositing layer. Erase the surveyed center gradually rather
 // than painting distinct hard bands or an opaque exterior background.
 const main=g,matrix=g.getTransform(),fullW=g.canvas.width,fullH=g.canvas.height,scale=low?.42:.56,width=Math.ceil(fullW*scale),height=Math.ceil(fullH*scale)
 const transform={a:matrix.a*scale,b:matrix.b*scale,c:matrix.c*scale,d:matrix.d*scale,e:matrix.e*scale,f:matrix.f*scale}
 const key=[current,low?1:Math.floor(t/140),radius.toFixed(2),width,height,matrix.a,matrix.d,matrix.e,matrix.f].join(',')
 if(wardFogCanvas&&key===wardFogKey){main.save();main.resetTransform();main.drawImage(wardFogCanvas,0,0,fullW,fullH);main.restore();drawDistrictBoundary(radius,current);fortressStats.fogBanks=wardFogCount;drawFortressLayer(false,false);return}
 wardFogKey=key
 if(!wardFogCanvas)wardFogCanvas=document.createElement('canvas')
 if(wardFogCanvas.width!==width||wardFogCanvas.height!==height){wardFogCanvas.width=width;wardFogCanvas.height=height}
 g=wardFogCanvas.getContext('2d');g.resetTransform();g.clearRect(0,0,width,height);g.setTransform(transform.a,transform.b,transform.c,transform.d,transform.e,transform.f)
 g.save();g.beginPath();closedShape(curtainPoints);g.clip()
 // Soft atmospheric veil (never a flat opaque slab).
 g.fillStyle='#b8c5be38';g.fillRect(x0,y0,ww,hh)
 const step=Math.max(150,Math.max(ww,hh)/(low?7:10)),span=step*2.35
 const u0=Math.floor(x0/step)-1,u1=Math.ceil((x0+ww)/step),v0=Math.floor(y0/step)-1,v1=Math.ceil((y0+hh)/step)
 let drawn=0
 for(let v=v0;v<=v1;v++)for(let u=u0;u<=u1;u++){
  const [gx,gy]=parcelInverse(u*step,v*step)
  if(cityMeasure(gx,gy)<radius-10||!pointInCity(gx,gy)&&![[gx-10,gy],[gx+10,gy],[gx,gy-10],[gx,gy+10]].some(p=>pointInCity(...p)))continue
  const h=((u*73856093^v*19349663)>>>0),img=textures.get('fog_'+(h%6+1))
  if(!img||drawn>=(low?48:110))continue
  const drift=low?0:Math.sin(t/7200+h%17)*step*.24,x=u*step+drift+((h>>>5)%13-6)*step*.065,y=v*step+((h>>>12)%15-7)*step*.058+(low?0:Math.cos(t/8800+h%9)*step*.12)
  g.globalAlpha=.36+(h%7)*.058
  const w=span*(.82+(h%7)*.065),hgt=span*(.72+((h>>>9)%7)*.052)
  g.drawImage(img,x-w/2,y-hgt/2,w,hgt);drawn++
 }
 g.globalAlpha=1;g.restore()
 // Single smooth blurred cutout instead of concentric polygon rings.
 g.save();g.resetTransform();g.globalCompositeOperation='destination-out';g.fillStyle='#000'
 const maskPoints=r=>fogPolygon(r).map(([x,y])=>[transform.a*x+transform.c*y+transform.e,transform.b*x+transform.d*y+transform.f])
 const blurPx=Math.max(8,Math.round(18*scale))
 g.filter='blur('+blurPx+'px)'
 g.globalAlpha=1;g.beginPath();closedShape(maskPoints(radius+1.1));g.fill()
 g.filter='none'
 g.beginPath();closedShape(maskPoints(Math.max(1,radius-1.3)));g.fill();g.restore()
 g=main;g.save();g.resetTransform();g.drawImage(wardFogCanvas,0,0,fullW,fullH);g.restore()
 drawDistrictBoundary(radius,current)
 wardFogCount=drawn;fortressStats.fogBanks=drawn;drawFortressLayer(false,false)
}
function drawDistrictBoundary(radius,current){
 if(typeof cityRevealThresholds==='undefined'||current>=15)return
 const invZ=1/Math.max(.08,z)
 g.save();g.beginPath();closedShape(curtainPoints);g.clip();g.lineJoin='round';g.lineCap='round'
 // Continuous, ultra-subtle topographic contour lines for ALL locked expansions (zero barcode dashing).
 g.setLineDash([])
 for(let d=current;d<cityRevealThresholds.length-1;d++){
  const r=d===current?radius+.2:cityRevealThresholds[d]
  if(d>current&&r<=radius+.5)continue
  const isCurrent=d===current
  g.beginPath();closedShape(fogPolygon(r))
  g.strokeStyle=isCurrent?'rgba(255,244,208,0.66)':'rgba(255,248,226,0.42)'
  g.lineWidth=(isCurrent?2.2:1.5)*invZ;g.stroke()
  g.strokeStyle=isCurrent?'rgba(28,42,30,0.52)':'rgba(34,48,42,0.35)'
  g.lineWidth=(isCurrent?2.4:1.35)*invZ;g.stroke()
 }
 g.restore()
}
function footpath(x, y, u, v) {
  g.save()
  g.lineCap = 'round'
  for (let width of [24, 18, 12, 6]) {
    g.beginPath()
    g.moveTo(x, y)
    g.bezierCurveTo(x - 15, (y + v) / 2, u + 16, (y + v) / 2, u, v)
    g.strokeStyle = '#b18b5538'
    g.lineWidth = width
    g.stroke()
  }
  g.restore()
}
function roadNetwork() {
  const l = s.levels
  for (let i of [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 14])
    if (l[i]) {
      let [x, y] = plots[i]
      footpath(0, y + 43, x, y - 14)
    }
  if (l[1]) footpath(0, l[0] === 1 ? -28 : -176, 0, l[5] ? 460 : 117)
  if (l[12])
    for (let side of [-1, 1]) {
      for (let [x, y, u, v] of [
        [0, -314, side * 320, -154],
        [side * 45, 206, side * 315, 71],
      ]) {
        if (l[12] >= 5) rampart(x, y, u, v)
        else
          for (let i = 0; i <= 57; i++) {
            let a = x + ((u - x) * i) / 57,
              b = y + ((v - y) * i) / 57
            poly('#4b301c', a - 3, b, a - 3, b - 17, a, b - 23, a + 3, b - 17, a + 3, b + 3)
            path('#ae7a41', 2, a - 2, b - 17, a - 2, b - 2)
          }
      }
      if (l[12] >= 5) stamp('muralha_canto', side * 297, 99, 106)
      if (l[13]) stamp(site(13,l[13]), side * 292, -108, 61)
    }
  if (l[0] >= 3) place('ponte', 325, 368, 122)
}
function legacyTownStatic() {
  clearing()
  roadNetwork()
  for (let [id, x, y, w, open] of civic) {
    if (s.levels[0] < { mercado: 2, taverna: 3, ferraria: 4 }[id]) continue
    id = eraSprite(id, s.levels[0], id)
    let h = place(id, x, y, w)
    hitSprites.push([...screen(x, y), w * z, h * z, id, open])
  }
  let order = plots
    .map(([x, y], i) => ({ x, y: i === 0 && s.levels[0] === 1 ? -25 : y, i }))
    .filter(({ i }) => s.levels[i] || s.jobs.some((j) => j.kind === 'build' && j.i === i))
    .sort((a, b) => a.y - b.y)
  for (let { x, y, i } of order) {
    const l = s.levels[i],
      job = s.jobs.find((j) => j.kind === 'build' && j.i === i),
      planned = !l,
      id = job ? constructionStage(job,l) : cityBuildingArt(i,l)
    let width =
      i === 0
        ? [300, 300, 300, 310, 310, 320][Math.min(l,5)]
        : [0, 138, 148, 127, 136, 130, 132, 111, 112, 109, 120, 119, 94, 66, 115, 120][i] *
          (1 + Math.max(0, l - 1) * 0.025)
    let h = 0
    if (planned) {
      poly('#4a3e27b0', x - 65, y - 17, x, y - 47, x + 65, y - 17, x, y + 12)
      poly('#b59358', x - 60, y - 17, x, y - 43, x + 60, y - 17, x, y + 9)
      g.save()
      g.globalAlpha = job ? 1 : 0.53
      h = stamp(id, x, y, width)
      g.restore()
    } else {
      g.save()
      g.shadowColor = '#271900a0'
      g.shadowBlur = 9 * z * dpr
      g.shadowOffsetX = 5 * z * dpr
      g.shadowOffsetY = 6 * z * dpr
      h = place(id, x, y, width)
      g.restore()
    }
    if(job)constructionEquipment(job,l,x,y,width)
    else if(i===12&&s.region.breach)stamp(l<3?'workfx_rubble_wood':'workfx_rubble_stone',x+width*.3,y+4,width*.26)
    let open = () => buildingUI(i),
      [cx, cy] = screen(x, y + 7)
    hitSprites.push([...screen(x, y), width * z, h * z, id, open])
    overlay.push(() => {
      let active = i === focusId,
        short = i === 12 && l <= 2 ? 'Muro' : z < 0.75 && i === 15 ? 'Reunião' : names[i],
        title = job ? (job.demolition?'Desmontar · ':'⚒ ') + secs(job.end - s.t) : (planned ? '+ ' : '') + short + (l ? ' · ' + l : '')
      if (cx < 0 || cx > W) return
      g.font = 'bold ' + (z < 0.72 ? 11 : 13) + 'px system-ui'
      let margin = Math.ceil(g.measureText(title).width / 2) + 13,
        bx = Math.min(W - margin, Math.max(margin, cx))
      if (!job && !active) {
        g.save()
        g.font = 'bold ' + (z < 0.72 ? 12 : 14) + 'px Georgia,serif'
        g.textAlign = 'center'
        g.lineWidth = 3
        g.strokeStyle = '#21190ddb'
        g.strokeText(title, bx, cy + 5)
        g.fillStyle = '#fff2c9'
        g.fillText(title, bx, cy + 5)
        g.restore()
        hitLabels.push([bx, cy, margin * 2, open])
        return
      }
      let w = banner(
        bx,
        cy,
        title,
        active ? 'hot' : planned ? 'empty' : i === 0 ? 'mine' : 'plain',
        z < 0.72 ? 11 : 13,
      )
      hitLabels.push([bx, cy, w, open])
    })
  }
}
function townStatic() {
  if (!s.layout) return legacyTownStatic()
  clearing()
  let built = names.map((_, i) => i).filter((i) => s.layout[i] && parcelActive(s, i))
  rebuildRoutes()
  drawWardNature()
  scenicTracks()
  drawWardBridges()
  fortressStats.wallParts=0
  drawFortressLayer(false)
  drawGrid()
  const order = built.map((i) => [i, buildingPosition(s, i)]).sort((a, b) => a[1][1] - b[1][1])
  for (let [i, [x, y]] of order) {
    if(i===12||placement?.move && placement.i === i) continue
    const l = s.levels[i],
      job = s.jobs.find((j) => j.kind === 'build' && j.i === i),
      id = job?constructionStage(job,l):cityBuildingArt(i,l||1),
      w = parcelWidth(i)
    g.save()
    g.globalAlpha = 1
    const h = place(id, x, y, w)
    g.restore()
    if (job) {
      const [u, v] = s.layout[i]
      if(showGrid)drawParcel(u, v, parcelSizes[i], '#d4aa1d12', '#f1d485b0', 1.6)
      constructionEquipment(job,l,x,y,w)
    } else if(!showGrid&&!placement){
      if(i===12&&s.region.breach)stamp(l<3?'workfx_rubble_wood':'workfx_rubble_stone',x+w*.3,y+4,w*.26)
      // Small decorative assets remain within the occupied building footprint.
      if(i===0&&l>=2)stamp('prop_flag',x-w*.39,y-2,Math.max(16,w*.15))
      if(i===0&&l>=3)stamp('prop_lantern',x+w*.34,y+6,w*.14)
      if([1,4,5,7].includes(i)&&l>=2)stamp('prop_crates',x+w*.32,y+3,w*.20)
      if(l>=8&&l%2===0)stamp('prop_lantern',x-w*.31,y+4,w*.12)
      if(l>=16&&l%4>=2)stamp('prop_flag',x+w*.32,y-1,w*.155)
    }
    let open = () => buildingUI(i),
      [cx, cy] = screen(x, y + 10)
    hitSprites.push([...screen(x, y), w * z, h * z, id, open])
    overlay.push(() => {
      if(placement||cx<12||cx>W-12||cy<65||cy>H-76)return
      const showNames=localStorage.iconLabels==='1',active=i===focusId
      if(job){
        const title=secs(job.end-s.t),medal=textures.get('medal_build'),w=banner(cx,cy,title,'hot',11)
        const openJob=()=>window.job(job.id),speedUp=()=>bag(job.id)
        if(medal)g.drawImage(medal,cx-w/2-18,cy-12,24,24)
        hitLabels.push([cx,cy,w+24,openJob])
        const bar=Math.min(92,Math.max(w+8,54)),f=workFraction(job),by=cy+12
        g.save()
        g.fillStyle='#1b2217ee';g.strokeStyle='#c7aa6a99';g.lineWidth=1
        g.beginPath();g.roundRect(cx-bar/2,by,bar,6,3);g.fill();g.stroke()
        if(f>0){
          g.fillStyle='#e2b955';g.beginPath();g.roundRect(cx-bar/2+1,by+1,Math.max(4,(bar-2)*f),4,2);g.fill()
        }
        const bx=cx+bar/2+13,bc=cy+2
        g.beginPath();g.arc(bx,bc,10,0,2*Math.PI);g.fillStyle='#573b1eee';g.fill();g.strokeStyle='#f9dea0';g.lineWidth=1.2;g.stroke()
        g.fillStyle='#ffe78a';g.font='bold 11px system-ui';g.textAlign='center';g.fillText('⚡',bx,bc+4)
        if(z>=.55){
          const phaseText=workLabel(job)
          g.font='bold 10px system-ui';g.lineWidth=2.5;g.strokeStyle='#151d14e6'
          g.strokeText(phaseText,cx,by+17);g.fillStyle='#f3e8c4';g.fillText(phaseText,cx,by+17)
        }
        g.restore()
        hitLabels.push([bx,bc,26,speedUp])
        return
      }
      if(showNames){
        const label=(i===15?'Reunião':i===13?'Farol':names[i])+' · '+l
        const w=banner(cx,cy,label,active?'hot':'plain',11);hitLabels.push([cx,cy,w,open]);return
      }
      // Level seals are deliberately small: building art remains the tap target.
      const text=String(l),r=active?14:10
      g.save()
      g.beginPath();g.arc(cx,cy,r,0,2*Math.PI);g.fillStyle=active?'#7e5827ee':'#15251cdd';g.fill()
      g.strokeStyle=active?'#f9dea0':'#c0a971';g.lineWidth=active?2:1;g.stroke()
      g.fillStyle='#fff0c0';g.font='bold '+(active?13:11)+'px Georgia,serif';g.textAlign='center';g.fillText(text,cx,cy+4)
      if(i===13&&typeof invasionList==='function'&&invasionList().length&&textures.has('medal_army')){
        const d=27+Math.sin(time/330)*2;g.drawImage(textures.get('medal_army'),cx-d/2,cy-r-d-4,d,d)
        hitLabels.push([cx,cy-r-d/2-4,36,()=>defense()])
      }else if(active&&textures.has('medal_build')){
        const icon=textures.get('medal_build'),d=31+Math.sin(time/420)*1.6
        g.drawImage(icon,cx-d/2,cy-r-d-3,d,d)
        hitLabels.push([cx,cy-r-d/2-3,36,open])
      }
      g.restore();hitLabels.push([cx,cy,Math.max(30,r*2),open])
    })
  }
  const gateJob=s.jobs.find(j=>j.kind==='build'&&j.i===12)
  if(gateJob){const [x,y]=cityGatePoint(s.levels[0]);constructionEquipment(gateJob,s.levels[12],x,y,158);overlay.push(()=>{const [cx,cy]=screen(x,y+19);if(cx>0&&cx<W&&cy>60&&cy<H-60){const w=banner(cx,cy,secs(gateJob.end-s.t),'hot',11),bar=Math.min(92,Math.max(w+8,54)),f=workFraction(gateJob),by=cy+12;g.save();g.fillStyle='#1b2217ee';g.strokeStyle='#c7aa6a99';g.lineWidth=1;g.beginPath();g.roundRect(cx-bar/2,by,bar,6,3);g.fill();g.stroke();if(f>0){g.fillStyle='#e2b955';g.beginPath();g.roundRect(cx-bar/2+1,by+1,Math.max(4,(bar-2)*f),4,2);g.fill()}const bx=cx+bar/2+13,bc=cy+2;g.beginPath();g.arc(bx,bc,10,0,2*Math.PI);g.fillStyle='#573b1eee';g.fill();g.strokeStyle='#f9dea0';g.lineWidth=1.2;g.stroke();g.fillStyle='#ffe78a';g.font='bold 11px system-ui';g.textAlign='center';g.fillText('⚡',bx,bc+4);if(z>=.55){const phaseText=workLabel(gateJob);g.font='bold 10px system-ui';g.lineWidth=2.5;g.strokeStyle='#151d14e6';g.strokeText(phaseText,cx,by+17);g.fillStyle='#f3e8c4';g.fillText(phaseText,cx,by+17)}g.restore();hitLabels.push([cx,cy,w,()=>job(gateJob.id)]);hitLabels.push([bx,bc,26,()=>bag(gateJob.id)])}})}
  drawFortressLayer(true)
  if(!gateJob)overlay.push(()=>{const [x,y]=cityGatePoint(s.levels[0]),[cx,cy]=screen(x,y+20);if(placement||cx<15||cx>W-15||cy<55||cy>H-65)return;g.save();g.beginPath();g.arc(cx,cy,11,0,2*Math.PI);g.fillStyle='#18291ddd';g.fill();g.strokeStyle='#c6ad74';g.stroke();g.fillStyle='#fff0c0';g.font='bold 11px Georgia';g.textAlign='center';g.fillText(s.levels[12]||'+',cx,cy+4);g.restore();hitLabels.push([cx,cy,30,()=>buildingUI(12)])})
}
function activity() {
  villageMotion()
  for (let j of s.jobs.filter((j) => j.p && j.start <= s.t)) {
    let f = workFraction(j)
    if (j.kind === 'back') f = 1 - f
    const [x, y] = buildingPosition(s, 0)
    spriteActor(marchArt(j), x + Math.sin(f * Math.PI) * 16, y + 35 + 220 * f, 40, j.kind==='back', j.id)
  }
}
let overlay = [],
  z
function screen(x, y) {
  let [cx, cy] = cams[world]
  return [W / 2 + (x - cx) * z, H / 2 + (y - cy) * z]
}
let visibleNature=[],realmBaking=false,realmBakedMarkers=[],realmBlockers=[],realmBlockerKey='',realmBlockerAt=0
let realmTileBytes=null
function realmTile(p){
  if(!realmTileBytes&&typeof realmTileCode==='string'&&typeof atob==='function')realmTileBytes=atob(realmTileCode)
  if(!realmTileBytes){const t=tile(p);return (t.k===-1||t.k===8)&&!town(s,p)?{k:7,l:0,name:'Terreno livre'}:t}
  const code=realmTileBytes.charCodeAt(p[0]*size+p[1]),k=(code&15)-1,l=code>>4
  // Player and AI names may change; query live domain for these targets.
  if(k===-1||k===8)return town(s,p)?tile(p):{k:7,l:0,name:'Terreno livre'}
  if(k===6||k===9)return tile(p)
  return {k,l,name:['Floresta','Plantação de trigo','Pedreira','Mina de ferro','Acampamento','Fortaleza'][k]||'Terreno livre'}
}

const natureGrid=new Map(),natureEntries=[]
function initNatureIndex(){
  if(natureEntries.length)return
  for(const [u,v,id,w,level] of realmFeatures){
    const [x,y0]=project([u,v]),f={u,v,id,w,level,x,y:y0+12,index:natureEntries.length}
    natureEntries.push(f)
    const l=Math.floor((x-w*.7)/640),r=Math.floor((x+w*.7)/640),t=Math.floor((f.y-w*.92)/640),b=Math.floor((f.y+35)/640)
    for(let i=l;i<=r;i++)for(let j=t;j<=b;j++){const key=i+','+j;if(!natureGrid.has(key))natureGrid.set(key,[]);natureGrid.get(key).push(f)}
  }
}
function natureForView(cx,cy,r,b,strategic=false){
  initNatureIndex()
  const far=z<.045,veryFar=z<.014,regions=new Set(),list=[],hits=new Set()
  // A full-world overview reads the compact array once. At normal zoom the
  // spatial index touches only the features inside nearby grid buckets.
  const gridArea=(Math.ceil(r/640)*2+1)*(Math.ceil(b/640)*2+1)
  let candidates=natureEntries
  if(gridArea<1200){
    for(let i=Math.floor((cx-r-650)/640);i<=Math.floor((cx+r+650)/640);i++)
      for(let j=Math.floor((cy-b-650)/640);j<=Math.floor((cy+b+650)/640);j++)
        for(const f of natureGrid.get(i+','+j)||[])hits.add(f)
    candidates=Array.from(hits).sort((a,b)=>a.index-b.index)
  }
  for(const f of candidates){
    const {u,v,id,w,level,x,y}=f
    if(Math.abs(x-cx)>r+w*.65||y<cy-b-40||y-w*.85>cy+b)continue
    if(strategic&&far){
      if(veryFar&&level<3)continue
      if(!veryFar&&level<2&&id!=='lake_alpine'&&id!=='forest_grove')continue
      const key=Math.floor(u/(veryFar?26:12))+','+Math.floor(v/(veryFar?26:12))
      if(regions.has(key))continue
      regions.add(key)
    }
    list.push({...f,w:far?Math.max(w,Math.min(w*(veryFar?2.6:1.8),(veryFar?8:6)/z)):w})
  }
  return list
}
function natureAt(x,y){
  return (natureGrid.get(Math.floor(x/640)+','+Math.floor(y/640))||[]).some(f=>Math.abs(x-f.x)<f.w*.57&&y<f.y+30&&y>f.y-f.w*.78)
}
const terrainDecor=['capim_baixo','samambaias','flores_brancas','trevo_flor_amarela','pedras_musgo','rochas_plana','grama_solo','folhas_secas','sub_bosque','flores_vermelhas','tapete_musgo','solo_gasto','urze','arbustos_baixos','piso_rochoso','ramos_folhas']
function groundDecor(x,y,h){
  const key='terrain_'+terrainDecor[(h>>>9)%terrainDecor.length]
  stamp(key,x+(h%15)-7,y+10,40+(h>>>17)%35)
}
function drawNature(list){
  visibleNature=list
  // All feature silhouettes use reserved empty visual footprints and are
  // painted behind gameplay markers; no feature intercepts tile selection.
  for(const f of list)stamp(f.id,f.x,f.y,f.w)
}
// Variable-width ribbon, sampled in world coordinates. Width and irregular
// banks are deterministic; water and gravel are seamless original materials.
function riverSection(v){
  const [x,y]=kingdomRiverPoint(v),a=kingdomRiverPoint(v-.04),b=kingdomRiverPoint(v+.04)
  const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1
  const pinch=Math.min(1,Math.abs(v-Math.round(v/6)*6)*1.7)
  const half=19.5+pinch*(2.4*Math.sin(v*1.27)+2.3*Math.sin(v*.37+2)+1.1*Math.sin(v*4.1))
  return {v,x,y,nx:-dy/len,ny:dx/len,left:half+pinch*1.8*Math.sin(v*2.71),right:half+pinch*1.9*Math.cos(v*2.2)}
}
function riverEdge(s,side,extra=0){
  const d=(side>0?s.left:s.right)+extra
  return [s.x+s.nx*d*side,s.y+s.ny*d*side]
}
function riverOutline(rows,extra=0){
  const bank=(r,side)=>extra?extra*Math.max(.14,.71+.51*Math.sin(r.v*5.1+side)+.31*Math.cos(r.v*1.7-side)+.12*Math.sin(r.v*19.1)):0
  return [...rows.map(r=>riverEdge(r,1,bank(r,1))),...rows.slice().reverse().map(r=>riverEdge(r,-1,bank(r,-1)))]
}
function paintMaterialRegions(polygons,color,id,period,alpha=1){
  if(!polygons.length)return
  // Construct the union directly in texture-space. Filling the existing
  // shape with a CanvasPattern avoids clipping and repainting the whole view.
  const img=typeof textures!=='undefined'?textures.get(id):null
  const pat=img?terrainPattern(img):null,unit=pat?period/img.width:1
  g.save();if(unit!==1)g.scale(unit,unit)
  g.beginPath()
  for(const points of polygons){
    if(points.length<3)continue
    for(let i=0;i<points.length;i++){
      const [x,y]=points[i];i?g.lineTo(x/unit,y/unit):g.moveTo(x/unit,y/unit)
    }
    g.closePath()
  }
  g.fillStyle=color;g.fill()
  if(pat){g.globalAlpha=alpha;g.fillStyle=pat;g.fill()}
  g.restore()
}
function paintMaterial(points,color,id,period,alpha=1){
  if(points.length>2)paintMaterialRegions([points],color,id,period,alpha)
}
// A river tile may curve toward an adjacent resource. Shift only its visual
// footprint away from the wet bank, keeping the same tile, route, and action.
function shoreObjectPosition(p,x,y,w,h){
  if(Math.abs(p[0]-riverX)>2)return [x,y]
  let closest=null,dist=Infinity
  for(let n=-8;n<=8;n++){
    const r=riverSection(p[1]+n*.16),d=Math.hypot(x-r.x,y+12-r.y)
    if(d<dist){dist=d;closest=r}
  }
  const side=p[0]===riverX?(h&1?1:-1):p[0]>riverX?-1:1
  const sideDist=side*((x-closest.x)*closest.nx+(y+12-closest.y)*closest.ny)
  const footprint=Math.hypot(w*.44*closest.nx,w*.16*closest.ny)
  const clearance=(side===1?closest.left:closest.right)+7+footprint
  const delta=Math.max(0,Math.min(p[0]===riverX?82:43,Math.max(clearance,p[0]===riverX?65:0)-sideDist))
  return [x+closest.nx*side*delta,y+closest.ny*side*delta]
}
const bankDecals=['terrain_bank_reeds','terrain_bank_stones','terrain_bank_gravel','terrain_bank_bush']
function paintRiverBanks(a,b){
  if(z<.25)return
  // Half-tile sampling, clustered by a stable hash. Clumps of reeds, pebbles
  // and wet soil relieve the mechanical edge without painting over crossings.
  for(let k=Math.max(2,Math.ceil(a*2));k<=Math.min((size-2)*2,b*2);k++){
    const h=terrainHash(riverX*3+17,k),v=k*.5+.07+((h>>>8)%25)/100
    if(Math.abs(v-Math.round(v/6)*6)<.80)continue
    for(const side of [-1,1]){
      const q=side===-1?h:h>>>6
      if(q%5>2)continue
      const r=riverSection(v+side*.045),[x,y]=riverEdge(r,side,4+(q>>>12)%6)
      const id=bankDecals[(q>>>3)%4],w=(id==='terrain_bank_reeds'?13:17)+(q>>>17)%10
      stamp(id,x,y+w*.17,w,!!(q&1))
    }
  }
}
function drawKingdomRiver(overview=false){
  const [a,b]=visibleRiverRange(220)
  if(a>=b)return
  if(overview){
    // The strategic map uses a single natural blue-green channel, avoiding
    // high-frequency texture and thousands of individual shore decorations.
    const channel=Array.from({length:b-a+1},(_,i)=>kingdomRiverPoint(a+i)).flat()
    path('#3e6056',Math.max(46,.95/z),...channel)
    path('#447f80',Math.max(36,.67/z),...channel)
    return
  }
  const count=Math.ceil((b-a)/(z>=.9?.12:z>=.30?.2:.35)),rows=Array.from({length:count+1},(_,i)=>riverSection(a+(b-a)*i/count))
  // Soft terrain contact, gravel banks, and a deep textured channel.
  paintMaterial(riverOutline(rows,10),'rgba(48,66,35,.14)',null,1)
  paintMaterial(riverOutline(rows,6.8),'rgba(104,111,70,.34)',null,1)
  paintMaterial(riverOutline(rows,4.8),'#95886a',z<.5?'realm_earth_mip':'realm_earth',110,.79)
  paintMaterial(riverOutline(rows),'#164e52',z<.5?'realm_water_mip':'realm_water',145,1)
  paintRiverBanks(a,b)
}
// Build a read-only spatial index once. Geometry is generated at build time;
// scene cache, pan and zoom never run a pathfinding algorithm.
const roadIndex=new Map(),roadEntries=[],roadPropIndex=new Map()
const roadWidths=[7.4,13.4,19.6]
function roadBucket(x,y){return Math.floor(x/640)+','+Math.floor(y/640)}
function initRoadIndex(){
  if(roadEntries.length)return
  for(const [type,p] of realmRoads){
    const f={type,p,index:roadEntries.length},keys=new Set()
    roadEntries.push(f)
    for(let j=2;j<p.length;j+=2){
      const x0=Math.floor((Math.min(p[j-2],p[j])-70)/640),x1=Math.floor((Math.max(p[j-2],p[j])+70)/640)
      const y0=Math.floor((Math.min(p[j-1],p[j+1])-70)/640),y1=Math.floor((Math.max(p[j-1],p[j+1])+70)/640)
      for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)keys.add(x+','+y)
    }
    for(const k of keys){if(!roadIndex.has(k))roadIndex.set(k,[]);roadIndex.get(k).push(f)}
  }
  for(const p of realmRoadProps){const k=roadBucket(p[1],p[2]);if(!roadPropIndex.has(k))roadPropIndex.set(k,[]);roadPropIndex.get(k).push(p)}
}
// Runtime castle connections. The global network stays immutable. Only new
// addresses are planned, with a bounded local graph and a cached result.
let devPreviewCastles=[],devPreviewCampaign=null,devMapEpoch=0,castleRoadKey=null,castleRoadEntries=[],activeExtraCastles=[]
const knownCastleSeats=[home,...seats].map(String)
function previewCastles(){
  if(typeof s==='undefined'||typeof window!=='undefined'&&window.testServer)return []
  if(devPreviewCampaign!==s.start){
    devPreviewCampaign=s.start;devPreviewCastles=[]
    if(typeof localStorage!=='undefined')try{
      const v=JSON.parse(localStorage.getItem('devCastlePreview')||'null')
      if(v?.start===s.start&&Array.isArray(v.castles))devPreviewCastles=v.castles.filter(c=>inRealm(c.p)&&Number.isSafeInteger(c.level)&&c.level>=1&&c.level<=MAX_LEVEL).slice(0,12)
    }catch{}
  }
  return devPreviewCastles
}
function savePreviewCastles(){
  devMapEpoch++;castleRoadKey=null
  if(typeof localStorage!=='undefined')try{localStorage.setItem('devCastlePreview',JSON.stringify({start:devPreviewCampaign,castles:devPreviewCastles}))}catch{}
}
function newCastleAddresses(){
  return [...governors(s).filter(b=>!knownCastleSeats.includes(String(b.base))).map(b=>({p:b.base,level:b.levels[0],name:b.cityName||'Castelo',gov:b})),...previewCastles().map(c=>({...c,test:true,name:'Castelo de teste'}))]
}
function segmentRect(a,b,r){
  let lo=0,hi=1
  for(let i=0;i<2;i++){const d=b[i]-a[i];if(Math.abs(d)<1e-8){if(a[i]<r[i]||a[i]>r[i+2])return false;continue}
    lo=Math.max(lo,Math.min((r[i]-a[i])/d,(r[i+2]-a[i])/d));hi=Math.min(hi,Math.max((r[i]-a[i])/d,(r[i+2]-a[i])/d));if(lo>hi)return false}
  return true
}
function staticRoadSegments(x,y,radius=120){
  initRoadIndex()
  const seen=new Set(),out=[]
  for(let i=Math.floor((x-radius)/640);i<=Math.floor((x+radius)/640);i++)for(let j=Math.floor((y-radius)/640);j<=Math.floor((y+radius)/640);j++)
    for(const f of roadIndex.get(i+','+j)||[])if(!seen.has(f)){seen.add(f);const p=f.p
      for(let i=2;i<p.length;i+=2)if(Math.min(p[i-2],p[i])<=x+radius&&Math.max(p[i-2],p[i])>=x-radius&&Math.min(p[i-1],p[i+1])<=y+radius&&Math.max(p[i-1],p[i+1])>=y-radius)out.push([p.slice(i-2,i),p.slice(i,i+2),f.type])
    }
  return out
}
function roadNearest(p,segments){
  let best=null,dist=Infinity
  for(const [a,b,type] of segments){const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1))),q=[a[0]+t*dx,a[1]+t*dy],d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<dist){dist=d;best=q}}
  return {p:best,dist}
}
const landscapeRatios={hill_rock:268/463,mountain_middle:300/508,mountain_alpine:330/519,hill_double:222/464,mountain_ridge:270/533,mountain_massif:323/530,forest_grove:351/479,lake_alpine:296/490,wetland_stream:350/535}
function localCastleObstacles(p,others,radius=15){
  initNatureIndex()
  const [x,y]=project(p),boxes=[],index=new Map(),key=(x,y)=>Math.floor(x/240)+','+Math.floor(y/240)
  function add(a,b,c,d){const r=[a,b,c,d];boxes.push(r)
    for(let i=Math.floor(a/240);i<=Math.floor(c/240);i++)for(let j=Math.floor(b/240);j<=Math.floor(d/240);j++){const k=i+','+j;if(!index.has(k))index.set(k,[]);index.get(k).push(r)}
  }
  const [cx,cy]=project(capital),q=imperialBounds
  // Avoid indexing the huge royal district unless it can be encountered.
  if(Math.abs(x-cx)<radius*160+1800&&Math.abs(y-cy)<radius*80+1800)add(cx+q.left-10,cy+q.top-10,cx+q.right+10,cy+q.bottom+10)
  const nature=new Set()
  for(let i=Math.floor((x-radius*160-700)/640);i<=Math.floor((x+radius*160+700)/640);i++)for(let j=Math.floor((y-radius*80-700)/640);j<=Math.floor((y+radius*80+700)/640);j++)
    for(const f of natureGrid.get(i+','+j)||[])nature.add(f)
  for(const f of nature)add(f.x-f.w/2-12,f.y-f.w*landscapeRatios[f.id]-12,f.x+f.w/2+12,f.y+20)
  for(let u=Math.max(0,p[0]-radius-3);u<=Math.min(size-1,p[0]+radius+3);u++)for(let v=Math.max(0,p[1]-radius-3);v<=Math.min(size-1,p[1]+radius+3);v++){
    if(same([u,v],p))continue
    const {k}=tile([u,v]);if(k!==-1&&k!==8&&(k<0||k>5))continue
    const h=terrainHash(u,v),w=k===-1?140:k===8?98:[78,72,73,75,92,96][k];let [a,b]=project([u,v])
    if(k>=0&&k<=4){a+=(h%19)-9;b+=((h>>>13)%11)-5}
    ;[a,b]=shoreObjectPosition([u,v],a,b,w,h)
    add(a-w*.46-10,b-w*.32-10,a+w*.46+10,b+33)
  }
  for(const o of others)if(!same(o,p)){const [a,b]=project(o);if(Math.abs(a-x)<radius*160+150&&Math.abs(b-y)<radius*80+150)add(a-62,b-80,a+62,b+30)}
  function clear(a,b){
    // All routes stay on their own bank. Existing bridges are used by the
    // global network, never draw a new crossing across the water.
    for(const [x,y] of [a,b]){const u=x/160+y/80,v=y/80-x/160;if(u<0||v<0||u>size-1||v>size-1||Math.abs(u-riverX)<1.5||Math.sign(u-riverX)!==Math.sign(p[0]-riverX))return false}
    for(let i=Math.floor(Math.min(a[0],b[0])/240);i<=Math.floor(Math.max(a[0],b[0])/240);i++)for(let j=Math.floor(Math.min(a[1],b[1])/240);j<=Math.floor(Math.max(a[1],b[1])/240);j++)
      for(const r of index.get(i+','+j)||[])if(segmentRect(a,b,r))return false
    return true
  }
  return {boxes,clear,add}
}
function castleRoadPlan(p,others=[],placement=false){
  if(!inRealm(p)||capitalDistrict(p)||Math.abs(p[0]-riverX)<2)return {error:'Escolha um terreno fora do rio e da área protegida.'}
  if(placement&&(tile(p).k!==7||others.some(q=>same(p,q))))return {error:'Este terreno já está ocupado.'}
  const [x,y]=project(p),ctx=localCastleObstacles(p,others),rect=[x-61,y-77,x+61,y+31]
  if(placement){
    syncCastleRoads()
    if(castleRoadEntries.some(({p})=>{for(let i=2;i<p.length;i+=2)if(segmentRect(p.slice(i-2,i),p.slice(i,i+2),rect))return true;return false}))return {error:'O castelo ficaria sobre uma estrada de acesso.'}
    if(ctx.boxes.some(r=>r[0]<rect[2]&&r[2]>rect[0]&&r[1]<rect[3]&&r[3]>rect[1]))return {error:'O castelo ficaria sobre uma paisagem ou construção.'}
    if(staticRoadSegments(x,y,150).some(([a,b])=>segmentRect(a,b,[x-65,y-44,x+65,y+35])))return {error:'As construções precisam ficar ao lado das estradas.'}
  }
  // Block the footprint while finding the entrance. The last few pixels
  // are tucked beneath the castle sprite, not into the next obstacle.
  const origins=[[x,y+40],[x-68,y+13],[x+68,y+13]]
  const ends=[[x,y+19],[x-48,y+13],[x+48,y+13]]
  ctx.add(x-54,y-45,x+54,y+32)
  const side=Math.sign(p[0]-riverX),N=size*2-1,uid=(u,v)=>u*N+v,pt=i=>project([Math.floor(i/N)/2,(i%N)/2])
  let best=null
  for(let a=0;a<origins.length;a++){
    const anchor=origins[a]
    if(!ctx.clear(anchor,anchor))continue
    const near=roadNearest(anchor,staticRoadSegments(...anchor,120))
    if(near.p&&near.dist<95&&ctx.clear(anchor,near.p))return {path:[...ends[a],...anchor,...near.p],length:Math.round(near.dist),entrance:a}
    const u0=p[0]*2,v0=p[1]*2,open=[],cost=new Map(),parents=new Map(),initial=new Set()
    const push=(id,d,prev)=>{if(cost.has(id)&&cost.get(id)<=d)return;cost.set(id,d);parents.set(id,prev);open.push([id,d])}
    for(let du=-3;du<=3;du++)for(let dv=-3;dv<=3;dv++){const u=u0+du,v=v0+dv;if(u<0||u>=N||v<0||v>=N)continue;const id=uid(u,v),q=pt(id);if(ctx.clear(anchor,q)){push(id,Math.hypot(q[0]-anchor[0],q[1]-anchor[1]),-1);initial.add(id)}}
    let visits=0
    while(open.length&&visits++<2400){
      open.sort((a,b)=>b[1]-a[1]);const [id,d]=open.pop();if(d!==cost.get(id))continue
      if(best&&d>=best.length)break
      const u=Math.floor(id/N),v=id%N,q=pt(id),near=roadNearest(q,staticRoadSegments(...q,85))
      if(near.p&&near.dist<76&&ctx.clear(q,near.p)){
        const nodes=[];for(let at=id;at!==-1;at=parents.get(at))nodes.push(pt(at))
        nodes.reverse()
        const raw=[anchor,...nodes,near.p],simple=[raw[0]]
        for(let i=0;i<raw.length-1;){let j=raw.length-1;while(j>i+1&&!ctx.clear(raw[i],raw[j]))j--;simple.push(raw[j]);i=j}
        const smooth=[simple[0]]
        for(let i=1;i<simple.length-1;i++){const a=simple[i-1],b=simple[i],c=simple[i+1],la=Math.hypot(a[0]-b[0],a[1]-b[1]),lc=Math.hypot(c[0]-b[0],c[1]-b[1]),cut=Math.min(22,la*.23,lc*.23)
          if(cut<2){smooth.push(b);continue}
          const v=a.map((x,j)=>b[j]+(x-b[j])*cut/la),w=c.map((x,j)=>b[j]+(x-b[j])*cut/lc),curve=[v]
          for(let j=1;j<=5;j++){const t=j/5;curve.push(v.map((x,k)=>(1-t)**2*x+2*t*(1-t)*b[k]+t*t*w[k]))}
          if(curve.every((q,j)=>ctx.clear(j?curve[j-1]:smooth.at(-1),q)))smooth.push(...curve);else smooth.push(b)
        }
        smooth.push(simple.at(-1))
        const rounded=smooth.every((q,i)=>i===0||ctx.clear(smooth[i-1],q))?smooth:simple
        const path=[...ends[a],...rounded.flat().map(v=>Math.round(v*100)/100)],length=Math.round(d+near.dist)
        if(!best||length<best.length)best={path,length,entrance:a}
        break
      }
      for(const [du,dv] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){
        const uu=u+du,vv=v+dv;if(uu<0||uu>=N||vv<0||vv>=N||Math.abs(uu-u0)>28||Math.abs(vv-v0)>28||Math.sign(uu/2-riverX)!==side)continue
        const n=uid(uu,vv),b=pt(n);if(ctx.clear(q,b))push(n,d+Math.hypot(b[0]-q[0],b[1]-q[1]),id)
      }
    }
  }
  return best||{error:'Não foi possível conectar este terreno à rede. Escolha outro local.'}
}
function syncCastleRoads(){
  const addresses=newCastleAddresses(),key=addresses.map(c=>String(c.p)).sort().join('|')
  if(castleRoadKey===key){activeExtraCastles=addresses;return castleRoadEntries}
  castleRoadKey=key;castleRoadEntries=[];activeExtraCastles=addresses
  const positions=addresses.map(c=>c.p)
  for(const c of addresses){const result=castleRoadPlan(c.p,positions,false);if(result.path)castleRoadEntries.push({type:1,p:result.path,castle:c.p,length:result.length})}
  return castleRoadEntries
}
function addDevCastle(p,level=5){
  const list=previewCastles();if(list.length>=12)return {error:'Limite de 12 castelos de teste.'}
  if(!Number.isSafeInteger(level)||level<1||level>MAX_LEVEL)return {error:'Escolha um nível entre 1 e '+MAX_LEVEL+'.'}
  const result=castleRoadPlan(p,newCastleAddresses().map(c=>c.p),true)
  if(result.error)return result
  list.push({p:p.slice(),level});savePreviewCastles();return result
}
function nearNewCastle(x,y){
  return activeExtraCastles.some(c=>{const [a,b]=project(c.p);return Math.abs(x-a)<68&&y>b-80&&y<b+35})
}
function drawNewCastles(markers,cx,cy,r,b,overview=false){
  for(const c of newCastleAddresses()){
    if(overview&&!c.test)continue
    const [x,y]=project(c.p);if(Math.abs(x-cx)>r||Math.abs(y-cy)>b)continue
    if(z<.06){oval('#d4b275',x,y,3/z,2/z);continue}
    const id=castle(c.level),w=98,h=stamp(id,x,y+19,w),open=c.test?()=>devCastleInfo(c.p):()=>same(c.p,s.base)?switchMap(0):cityTarget(c.p)
    hitSprites.push([...screen(x,y+19),w*z,h*z,id,open])
    if(z>=.16){const [u,v]=screen(x,y+26);markers.push({u,v,open,style:c.test?'mine':'enemy',title:c.name,priority:3,badgeArt:'medal_city',level:c.level})}
  }
}
function roadsForView(cx,cy,r,b,minType){
  initRoadIndex()
  const l=Math.floor((cx-r)/640),t=Math.floor((cy-b)/640),right=Math.floor((cx+r)/640),bottom=Math.floor((cy+b)/640)
  const extra=syncCastleRoads().filter(f=>f.type>=minType&&f.p.some((v,i)=>i>=2&&i%2===0&&Math.min(v,f.p[i-2])<=cx+r&&Math.max(v,f.p[i-2])>=cx-r&&Math.min(f.p[i+1],f.p[i-1])<=cy+b&&Math.max(f.p[i+1],f.p[i-1])>=cy-b))
  if((right-l+1)*(bottom-t+1)>1800)return roadEntries.filter(f=>f.type>=minType).concat(extra)
  const found=new Set()
  for(let x=l;x<=right;x++)for(let y=t;y<=bottom;y++)for(const f of roadIndex.get(x+','+y)||[])if(f.type>=minType)found.add(f)
  return Array.from(found).concat(extra)
}
function roadAt(x,y,pad=23){
  initRoadIndex()
  for(const {type,p} of [...(roadIndex.get(roadBucket(x,y))||[]),...castleRoadEntries])for(let i=2;i<p.length;i+=2){
    const ax=p[i-2],ay=p[i-1],dx=p[i]-ax,dy=p[i+1]-ay,d=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)))
    if(Math.hypot(x-ax-d*dx,y-ay-d*dy)<pad+roadWidths[type]/2)return true
  }
  return false
}
function strokeRoads(list,type,color,width,id=null,period=110,alpha=1){
  const img=typeof textures!=='undefined'?textures.get(id):null,pat=img?terrainPattern(img):null,unit=pat?period/img.width:1
  g.save();if(unit!==1)g.scale(unit,unit)
  g.beginPath()
  for(const f of list){
    if(f.type!==type)continue
    const p=f.p;g.moveTo(p[0]/unit,p[1]/unit)
    for(let i=2;i<p.length;i+=2)g.lineTo(p[i]/unit,p[i+1]/unit)
  }
  g.lineCap='round';g.lineJoin='round';g.lineWidth=width/unit
  g.strokeStyle=color;g.stroke()
  if(pat){g.strokeStyle=pat;g.globalAlpha=alpha;g.stroke()}
  g.restore()
}
function drawRoadNetwork(cx,cy,r,b,overview=false){
  // At distant zoom preserve recognizable main arteries without a dense web.
  if(overview&&z<.018)return
  const minType=overview?(z<.05?1:0):0,list=roadsForView(cx,cy,r,b,minType)
  if(overview){
    for(let type=minType;type<3;type++)strokeRoads(list,type,type===2?'rgba(190,165,115,.73)':type===1?'rgba(166,145,105,.55)':'rgba(151,129,88,.32)',Math.max(roadWidths[type],(type===2?.85:type===1?.52:.38)/z))
    if(z>=.018){const [a,b0]=visibleRiverRange(180);for(let v=Math.ceil(a/6)*6;v<=b0;v+=6){const [x,y]=project([riverX,v]);path('#ad9875',Math.max(10,.8/z),x-48,y-24,x+48,y+24)}}
    return
  }
  // One continuous outline for each class, then lower to higher material
  // priority so junctions read as naturally joining roads instead of strips.
  for(let type=minType;type<3;type++)strokeRoads(list,type,'rgba(45,64,32,.12)',roadWidths[type]+12)
  for(let type=minType;type<3;type++)strokeRoads(list,type,'rgba(76,77,45,.19)',roadWidths[type]+6)
  for(let type=minType;type<3;type++)strokeRoads(list,type,'rgba(149,132,91,.42)',roadWidths[type]+2.7)
  for(let type=minType;type<3;type++){
    const id=type===2?(z<.5?'realm_road_paving_mip':'realm_road_paving'):(z<.5?'realm_earth_mip':'realm_earth')
    strokeRoads(list,type,['#8f7e54','#ad936b','#b1a28b'][type],roadWidths[type],id,type===2?92:110,type===0?.66:.96)
  }
  // Every existing legal crossing remains a bridge.
  const [a,b0]=visibleRiverRange(180)
  for(let v=Math.ceil(a/6)*6;v<=b0;v+=6){
    const [x,y]=project([riverX,v]);stamp('map_bridge',x,y+49,132,false,1.08)
  }
}
function drawRoadProps(cx,cy,r,b){
  if(z<.48)return
  initRoadIndex()
  for(let x=Math.floor((cx-r)/640);x<=Math.floor((cx+r)/640);x++)for(let y=Math.floor((cy-b)/640);y<=Math.floor((cy+b)/640);y++)
    for(const [id,px,py,w] of roadPropIndex.get(x+','+y)||[])if(Math.abs(px-cx)<r&&Math.abs(py-cy)<b&&!nearNewCastle(px,py)&&!castleRoadEntries.some(f=>{for(let i=2;i<f.p.length;i+=2)if(segmentRect(f.p.slice(i-2,i),f.p.slice(i,i+2),[px-w/2-7,py-w/3-7,px+w/2+7,py+10]))return true;return false}))stamp(id,px,py,w)
}
function kingdom() {
  let [cx,cy]=cams[1],r=W/2/z+200,b=H/2/z+240
  const corners=[inverse(cx-r,cy-b),inverse(cx+r,cy-b),inverse(cx-r,cy+b),inverse(cx+r,cy+b)]
  const range=k=>[Math.max(0,Math.min(...corners.map(c=>c[k]))),Math.min(size-1,Math.max(...corners.map(c=>c[k])))]
  const [x0,x1]=range(0),[y0,y1]=range(1)
  if(z<.13||(x1-x0+1)*(y1-y0+1)>(realmBaking?22000:12500))return kingdomOverview()
  grass()
  drawKingdomRiver()
  const items=[],markers=[]
  // Strict realm bounds, no out-of-range chunks, no scenery in the protected district.
  for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){
    const p=[x,y],[u,v]=project(p)
    if(Math.abs(u-cx)>r||Math.abs(v-cy)>b||capitalDistrict(p))continue
    const {k,l,name}=realmTile(p),h=terrainHash(x,y),empty=k!==5&&s.used[p]>s.t
    if(k===6||k===9)continue
    items.push({x:u,y:v,p,k,l,name,h,empty})
  }
  drawRoadNetwork(cx,cy,r,b)
  const features=natureForView(cx,cy,r,b)
  drawNature(features)
  drawRoadProps(cx,cy,r,b)
  items
    .sort((a, b) => a.y - b.y)
    .forEach(({ x, y, p, k, l, name, h, empty }) => {
      if(k>=0&&k<=4){x+=(h%19)-9;y+=((h>>>13)%11)-5}
      if((k>=0&&k<=5)||k===-1||k===8){
        const footprint=k===-1?140:k===8?98:[78,72,73,75,92,96][k]
        ;[x,y]=shoreObjectPosition(p,x,y,footprint,h)
      }
      let [u,v]=screen(x,y+23)
      if (empty) {
        // Depleted fields and mines retain their resource identity; ruins
        // represent only a cleared hostile camp.
        if(k>=0&&k<4){g.save();g.globalAlpha=.48;place(worldArt(k,1),x,y+13,57);g.restore()}
        else place('map_ruins',x,y+13,67)
        return
      }
      if (k === 7) {
        if(p[0]!==riverX&&!roadAt(x,y)&&!natureAt(x,y)&&!nearNewCastle(x,y)){
          if(h%7<(z<.24?1:2))place(h%8===0?'map_rock':h%7===0?'prop_bush':h%3===0?'carvalho':'pinheiros',x,y+8,31+(h%36))
          else if(z>=.34&&h%11<3||z>=.18&&h%11===0)groundDecor(x,y,h)
        }
        return
      }
      let id = worldArt(k,l),
        w = [78, 72, 73, 75, 92, 96, 128][k],
        style = 'plain'
      if (k === -1 || k === 8) {
        let t = town(s,p),me=t===s
        if(!t)return
        id = castle(t.levels[0])
        w = me ? 140 : 98
        style = me ? 'mine' : allied(s, t) ? 'ally' : 'enemy'
        name = me ? s.cityName || 'Valedouro' : (allied(s, t) ? '◆ ' : '⚔ ') + (t.cityName||name)
      }
      if (k === 5) {
        let t = owner(s, p)
        name = t === s ? '⚑ Meu forte' : 'Forte'
        style = t === s ? 'mine' : t && allied(s, t) ? 'ally' : 'enemy'
        if (t === s) id = 'castelo_pedra'
      }
      if (k === 4) style = 'enemy'
      if (k === 6) style = 'mine'
      if (style !== 'plain') {
        const col={enemy:'rgba(192,127,91,.23)',mine:'rgba(255,211,110,.58)',ally:'rgba(105,219,205,.34)'}[style]
        g.save()
        g.beginPath();g.ellipse(x,y+13,w*.60,w*.18,0,0,Math.PI*2)
        g.fillStyle=style==='enemy'?'rgba(126,67,38,.10)':style==='mine'?'rgba(227,187,82,.08)':'rgba(91,196,179,.08)'
        g.fill();g.strokeStyle=col;g.lineWidth=1.65;g.stroke();g.restore()
      }
      let height = place(id, x, y + 19, w)
      if(k===-1||k===8){const t=town(s,p);if(t?.region.shield>s.t)peaceDome(x,y+19,w,height)}
      let open = () => target(p)
      hitSprites.push([...screen(x, y + 19), w * z, height * z, id, open])
      if (
        z >= 0.72 ||
        k === -1 ||
        same(first, p) ||
        k === 6 ||
        style === 'mine' ||
        (k === 8 && z > 0.55)
      )
        markers.push({
          u,
          v,
          open,
          style,
          title: name + (k >= 0 && k !== 8 ? ' ' + l : ''),badgeArt:k===-1?'medal_city':k===8?'medal_alliance':k===5?'medal_target':k===4?'medal_army':null,level:k===-1||k===8?town(s,p)?.levels[0]:l,
          priority: k === -1 ? 4 : same(first, p) ? 3 : style === 'mine' ? 2 : k >= 4 ? 1 : 0,
        })
    })
  drawNewCastles(markers,cx,cy,r,b)
  drawImperialCapital(markers,cx,cy,r,b)
  paintKingdomLabels(markers)
}
function visibleRiverRange(margin=160){
  const [cx,cy]=cams[1],r=W/2/z+margin,b=H/2/z+margin
  // Since the river is x=riverX, use projected horizontal AND vertical ranges.
  const a=Math.max(0,Math.floor(Math.max(riverX-(cx+r)/80,(cy-b)/40-riverX))-1)
  const q=Math.min(size-1,Math.ceil(Math.min(riverX-(cx-r)/80,(cy+b)/40-riverX))+1)
  return [a,q]
}
function peaceDome(x,y,w,h){
  if(z<.16)return
  const rx=w*.58,ry=Math.max(w*.44,h*1.02),cy=y-w*.10
  g.save();g.beginPath();g.ellipse(x,cy,rx,ry,0,Math.PI,2*Math.PI);g.lineTo(x+rx,cy);g.closePath()
  const glass=g.createLinearGradient(x,cy-ry,x,cy)
  glass.addColorStop(0,'#8ce9ff65');glass.addColorStop(.30,'#76ddff22');glass.addColorStop(1,'#4da8e004')
  g.fillStyle=glass;g.fill()
  g.beginPath();g.ellipse(x,cy,rx,ry,0,Math.PI,2*Math.PI);g.strokeStyle='#a5eaffb0';g.lineWidth=1.4;g.stroke();g.restore()
}
function drawImperialCapital(markers,cx,cy,r,b){
  const [px,py]=project(capital),baseY=py+imperialBaseOffset,sh=imperialShield
  if(Math.abs(px-cx)>r+sh.rx||py+sh.cy+sh.ry<cy-b||py+sh.cy-sh.ry>cy+b)return
  const active=capitalWarOpen(s),holder=s.cup.owner,protectedNow=!active
  const color=protectedNow?'99,220,255':'255,187,81'
  // Independently drawn magical dome; light enough for all castle details.
  oval('rgba('+color+',.09)',px,py+sh.cy,sh.rx,sh.ry)
  const height=stamp('imperial_capital',px,baseY,imperialWidth)
  const open=()=>capitalUI()
  hitSprites.push([...screen(px,baseY),imperialWidth*z,height*z,'imperial_capital',open])
  // Tiny overview markers retain a usable touch target via the label.
  if(z>=.02){
    g.save()
    const edge=g.createRadialGradient(px,py+sh.cy,sh.rx*.16,px,py+sh.cy,sh.rx)
    edge.addColorStop(0,'rgba('+color+',.018)')
    edge.addColorStop(.66,'rgba('+color+',.04)')
    edge.addColorStop(.91,'rgba('+color+',.12)')
    edge.addColorStop(1,'rgba('+color+',.32)')
    g.beginPath();g.ellipse(px,py+sh.cy,sh.rx,sh.ry,0,0,2*Math.PI)
    g.fillStyle=edge;g.fill()
    g.strokeStyle='rgba('+color+',.76)';g.lineWidth=Math.max(3,2/z);g.stroke()
    g.beginPath();g.ellipse(px,py+sh.cy,sh.rx-18,sh.ry-13,0,Math.PI,Math.PI*2)
    g.strokeStyle='rgba(221,249,255,.48)';g.lineWidth=Math.max(2,1/z);g.stroke()
    g.restore()
  }else{
    oval('rgba('+color+',.9)',px,py,4/z,3/z)
  }
  const [u,v]=screen(px,py+sh.cy+sh.ry+30)
  let label=protectedNow?'Capital · protegida':holder===0?'Capital · suas tropas':holder<0?'Capital · em disputa':'Capital · ocupada'
  if(z<.045)label='Capital Imperial'
  markers.push({u,v,open,style:active&&holder!==0?'enemy':'mine',title:label,priority:6,badgeArt:'medal_crown',level:null})
}
function kingdomOverview(){
  const [cx,cy]=cams[1],r=W/2/z+200,b=H/2/z+240
  grass()
  drawKingdomRiver(true)
  drawRoadNetwork(cx,cy,r,b,true)
  drawNature(natureForView(cx,cy,r,b,true))
  // Strategic zoom retains a sparse set of actual resource/camp silhouettes;
  // no random fake targets or full-detail scan of all 262,144 positions.
  if(z>=.055){
    const cs=[inverse(cx-r,cy-b),inverse(cx+r,cy-b),inverse(cx-r,cy+b),inverse(cx+r,cy+b)]
    const step=Math.max(3,Math.ceil(.29/z))
    const span=k=>[Math.max(0,Math.ceil(Math.min(...cs.map(p=>p[k]))/step)*step),Math.min(size-1,Math.max(...cs.map(p=>p[k])))]
    const [x0,x1]=span(0),[y0,y1]=span(1)
    for(let u=x0;u<=x1;u+=step)for(let v=y0;v<=y1;v+=step){
      const [x,y]=project([u,v])
      if(Math.abs(x-cx)>r||Math.abs(y-cy)>b||capitalDistrict([u,v])||s.used[[u,v]]>s.t)continue
      const {k,l}=realmTile([u,v])
      if(k<0||k>4)continue
      const w=Math.max(72,Math.min(104,5/z))
      stamp(worldArt(k,l),x,y+13,w)
    }
  }
  const markers=[]
  for(const gov of governors(s)){
    const [x,y]=project(gov.base)
    if(Math.abs(x-cx)>r||Math.abs(y-cy)>b)continue
    const me=gov===s,style=me?'mine':allied(s,gov)?'ally':'enemy',ink=me?'#ffdc74':style==='ally'?'#7cdbdb':'#dc8268'
    if(z>=.06){const id=castle(gov.levels[0]),w=me?140:98,h=stamp(id,x,y+19,w);if(gov.region.shield>s.t)peaceDome(x,y+19,w,h);hitSprites.push([...screen(x,y+19),w*z,h*z,id,()=>target(gov.base)])}
    else oval(ink,x,y,Math.max(3/z,60),Math.max(2/z,30))
    if(me||z>=.065){const [u,v]=screen(x,y+Math.max(30,8/z));markers.push({u,v,open:()=>target(gov.base),style,title:me?s.cityName||'Valedouro':gov.cityName||lord(gov.base),priority:me?4:2,badgeArt:'medal_city',level:gov.levels[0]})}
  }
  for(const gov of governors(s))for(const fort of gov.estates.lands){
    const [x,y]=project(fort.p)
    if(capitalDistrict(fort.p)||Math.abs(x-cx)>r||Math.abs(y-cy)>b)continue
    const ink=gov===s?'#efce70':allied(s,gov)?'#80d8cc':'#a77151'
    if(z>=.045)poly(ink,x-40,y,x,y-24,x+40,y,x,y+24)
    else if(gov===s)oval(ink,x,y,2/z,1.5/z)
  }
  drawNewCastles(markers,cx,cy,r,b,true)
  drawImperialCapital(markers,cx,cy,r,b)
  paintKingdomLabels(markers)
}
function paintKingdomLabels(markers){
  if(realmBaking){realmBakedMarkers=markers;return}
  const occupied = []
  const now=typeof performance==='object'?performance.now():Date.now(),blockerKey=W+','+H+','+(typeof lastHud==='string'?lastHud:'')
  if(blockerKey!==realmBlockerKey||now-realmBlockerAt>180){
    realmBlockerKey=blockerKey;realmBlockerAt=now
    realmBlockers=Array.from(document.querySelectorAll('header,footer,#region button,#tasks button'),el=>el.getBoundingClientRect())
  }
  const blockers=realmBlockers
  markers
    .sort((a, b) => b.priority - a.priority)
    .forEach(({ u, v, open, title, style,badgeArt,level }) => {
      const namesVisible=localStorage.iconLabels==='1',showIcon=!namesVisible&&!!badgeArt
      const display=namesVisible?title:level==null?'':String(level)
      let width=namesVisible?title.length*(z<.8?6.8:7.7)+19:showIcon?(display?45:28):24
      if(!namesVisible&&!showIcon&&!display)return
      if (
        u - width / 2 < 2 ||
        u + width / 2 > W - 2 ||
        v < 12 ||
        v > H - 12 ||
        blockers.some(
          (r) =>
            u + width / 2 > r.left - 2 &&
            u - width / 2 < r.right + 2 &&
            v + 13 > r.top &&
            v - 13 < r.bottom,
        )
      )
        return
      if (occupied.some(([a, b, w]) => Math.abs(u - a) < (width + w) / 2 && Math.abs(v - b) < 24)) return
      occupied.push([u, v, width])
      overlay.push(() => {
        if(namesVisible){const w=banner(u,v,title,style,z<.8?11:12);hitLabels.push([u,v,w,open]);return}
        const medal=showIcon&&textures.get(badgeArt)
        if(display){
          const x=u+(medal?9:0),w=banner(x,v,display,style,11)
          if(medal)g.drawImage(medal,u-width/2-1,v-13,26,26)
          hitLabels.push([u,v,width,open])
        }else if(medal){g.drawImage(medal,u-14,v-14,28,28);hitLabels.push([u,v,30,open])}
      })
    })
}
function convoys() {
  for (let b of [s, ...s.bots])
    for (let j of b.jobs.filter((m) => m.p)) {
      if (j.kind === 'hold') {
        if(j.action==='gather'&&z>=.16){const [u,v]=project(j.p),[cx,cy]=cams[1];if(Math.abs(u-cx)<W/2/z+60&&Math.abs(v-cy)<H/2/z+60){const fraction=Math.max(0,Math.min(1,(s.t-j.start)/Math.max(1,j.end-j.start)));oval('rgba(16,40,35,.8)',u,v+35,21,6);g.save();g.fillStyle='#dfbe6a';g.fillRect(u-17,v+33,34*fraction,4);g.restore()}}
        continue
      }
      if(s.t < j.start)continue
      let r = j.route || { stops: [b.base, j.p], weight: [1] },
        pts = r.stops.map((p) => project(p))
      const [cx,cy]=cams[1],rx=W/2/z+100,ry=H/2/z+100
      if(pts.every(p=>p[0]<cx-rx)||pts.every(p=>p[0]>cx+rx)||pts.every(p=>p[1]<cy-ry)||pts.every(p=>p[1]>cy+ry))continue
      let f=marchProgress(j,s.t+Math.max(0,time-confirmedAt))
      if (j.kind === 'back') f = (1 - f) * (j.frac ?? 1)
      let left = f * sum(r.weight),
        idx = 0
      while (idx < r.weight.length - 1 && left >= r.weight[idx]) left -= r.weight[idx++]
      let u = Math.min(1, left / (r.weight[idx] || 1)),
        [x, y] = pts[idx],
        [x2, y2] = pts[idx + 1]
      x += (x2 - x) * u
      y += (y2 - y) * u
      let ink = j.action === 'raid' ? '#ff7356' : j.action === 'assist' ? '#64fff4' : '#fff4b5'
      if(z<.13){path(ink,Math.max(4,1/z),...pts.flat());oval(ink,x,y,3/z,2/z);continue}
      path('#34273266', 7, ...pts.flat())
      g.setLineDash([5, 9])
      g.lineDashOffset = low ? 0 : -(time / 60) % 14
      path(ink, 4, ...pts.flat())
      g.setLineDash([])
      g.lineDashOffset = 0
      oval(dark, x, y, 15, 8)
      oval(ink, x, y, 10, 5)
      const col=marchArt(j),
        dir=j.kind==='back'?x2>=pts[idx][0]:x2<pts[idx][0],
        step=low?0:Math.abs(Math.sin(time/110+j.id))*1.5
      const width=col==='march_supply'||col==='march_siege'||col==='march_cavalry'?54:col==='march_scout'?31:45
      const count=j.a&&sum(j.a)>=90&&!['scout','gather','assist'].includes(j.action)?2:1
      for(let k=count-1;k>=0;k--){
        const xx=x+(dir?1:-1)*k*24,yy=y+k*7
        ground(xx,yy,width*.8)
        stamp(col,xx,yy+2-step,width,dir)
      }
      flag(x - 17, y - 22, 0.7)
    }
}

// Preserve rAF timestamps and avoid accumulating rounding error when a
// 60fps render budget is sampled on a 90/120Hz screen.
let cityFrameDue=0,cityFrameInterval=0
function cityFrameReady(t,eco){
  const interval=1000/(eco?30:60)
  if(!cityFrameDue||cityFrameInterval!==interval||t-cityFrameDue>250){
    cityFrameDue=t+interval;cityFrameInterval=interval;return true
  }
  if(t+.65<cityFrameDue)return false
  cityFrameDue+=interval
  if(cityFrameDue<=t)cityFrameDue=t+interval
  return true
}
let sceneFrames = 0,
  scenePaintMs = 0
function draw(t) {
  requestAnimationFrame(draw)
  if(!s||!artReady||document.hidden)return
  if(world){drawRealmFrame(t);return}
  if(mapStatic.style.display!=='none'){mapStatic.style.display='none';mapLabels.style.display='none'}
  if(!cityFrameReady(t,low))return
  const frameStarted = performance.now()
  time = t
  if (!world){
    if(camAnim){
      const q=Math.min(1,Math.max(0,(t-camAnim.start)/camAnim.dur)),ease=1-Math.pow(1-q,3)
      cams[0]=[camAnim.fx+(camAnim.x-camAnim.fx)*ease,camAnim.fy+(camAnim.y-camAnim.fy)*ease,camAnim.fz+(camAnim.z-camAnim.fz)*ease]
      if(q>=1){camAnim=null;saveCam()}
    }
    clampTownCamera()
  }
  z = scaleNow()
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.save()
  g.translate(W / 2, H / 2)
  g.scale(z, z)
  g.translate(-cams[world][0], -cams[world][1])
  const key=[W,H,dpr,z,...cams[0],...s.levels,s.region.clan,s.region.breach,
    JSON.stringify([s.layout,showGrid,placement?.i,placement?.move]),
    ...s.jobs.filter(j=>j.kind==='build').map(j=>j.id+'-'+j.end+'-'+constructionPhase(j)+'-'+constructionStage(j,s.levels[j.i]))].join()
  if (key !== cacheKey) {
    let main = g
    overlay = []
    hitSprites = []
    if (baseMap.width !== cv.width || baseMap.height !== cv.height) {
      baseMap.width = cv.width
      baseMap.height = cv.height
    }
    g = baseMap.getContext('2d')
    g.resetTransform()
    g.clearRect(0, 0, cv.width, cv.height)
    g.setTransform(main.getTransform())
    g.imageSmoothingQuality = 'medium'
    townStatic()
    labels = overlay
    cacheKey = key
    g = main
  }
  g.save()
  g.resetTransform()
  g.drawImage(baseMap, 0, 0)
  g.restore()
  activity()
  drawWardWaterMotion()
  sceneLighting()
  drawWeather()
  drawBursts()
  drawPreview()
  drawDistrictFog()
  drawFortressLayer(true,false)
  g.restore()
  hitLabels = []
  labels.forEach((f) => f())
  sceneFrames++
  scenePaintMs += performance.now() - frameStarted
}
let camAnim=null
function animateTownCamera(x,y,zoomTarget,dur=260){
  if(low||world){camAnim=null;cams[0]=[x,y,zoomTarget];clampTownCamera();saveCam();return}
  const c=cams[0]
  camAnim={fx:c[0],fy:c[1],fz:c[2],x,y,z:zoomTarget,start:performance.now(),dur}
}
function townBaseScale() {
  return Math.max(W / terrainW, H / terrainH, Math.min(W / 700, H / 1000, 1.3))
}
function townMinZoom() {
  const fb=fortressBounds()
  const byWidth=(W-12)/(fb.w*.94)
  const byHeight=(H-150)/(fb.h*1.62)
  const minScale=Math.max(byWidth,byHeight)
  return Math.max(.08,Math.min(1,minScale/townBaseScale()))
}
function clampTownCamera() {
  let c = cams[0]
  const minZ=townMinZoom(),fb=fortressBounds()
  c[2] = Math.max(minZ, Math.min(4.5, c[2]))
  let scale = townBaseScale() * c[2],
    marginX=160,marginY=140,
    halfW=Math.max(0,(fb.w/2+marginX)-W/(2*scale)),
    halfH=Math.max(0,(fb.h/2+marginY)-H/(2*scale))
  c[0] = Math.max(fb.cx-halfW, Math.min(fb.cx+halfW, c[0]))
  c[1] = Math.max(fb.cy-halfH, Math.min(fb.cy+halfH, c[1]))
}
function scaleNow() {
  return cams[world][2] * (world ? 1 : townBaseScale())
}
requestAnimationFrame(draw)

// Decoration and motion stay separate from the economy and save game.
let villageRoutes = new Map(),
  villageRouteKey = '',
  villagePromenades = [],
  populationRoutes = [],
  villageDistricts=[],
  waterRows = null,
  sceneBirth = performance.now(),
  visualBursts = []
let cinematicLight = localStorage.light !== '0',
  weatherEnabled = localStorage.weather !== '0'
const motionStats = { workers: 0, smoke: 0, water: 0, birds: 0, build: 0, carts: 0, bursts: 0, rain: 0, workDust: 0, population: 0, pedestrians: 0, crowdCandidates: 0 }
const sat = (x) => Math.max(0, Math.min(1, x))
function onCamera(x, y, margin = 90) {
  const [cx, cy] = cams[world]
  return Math.abs(x - cx) <= W / 2 / z + margin && Math.abs(y - cy) <= H / 2 / z + margin
}
function realTime() {
  return Math.min(s.t + Math.max(0, performance.now() - confirmedAt), s.t + 1000)
}
function workFraction(j) {
  return sat((realTime() - j.start) / Math.max(1, j.end - j.start))
}
function phaseLight() {
  if (low || !cinematicLight) return 0
  // Visual cycle only. Starts at daylight; no impact on production.
  let t = (((time - sceneBirth) % 260000) + 260000) % 260000
  return Math.pow(Math.max(0, Math.sin((t / 260000) * Math.PI * 2 - Math.PI / 2)), 2)
}
function freeParcels() {
  const cells = new Set()
  for (let u = 0; u < gridCount; u++)
    for (let v = 0; v < gridCount; v++) if (cityWalkable(u, v,s.levels[0])) cells.add(u + ',' + v)
  if (s.layout)
    for (let i = 0; i < s.layout.length; i++)
      if (s.layout[i] && parcelActive(s, i))
        for (let p of parcelCells(i, s.layout[i])) cells.delete(p.join(','))
  return cells
}
function pathFrom(start, end, free) {
  const a = start.join(','),
    b = end.join(','),
    q = [start],
    prev = new Map([[a, null]])
  for (let index = 0; index < q.length; index++) {
    let [u, v] = q[index],
      key = u + ',' + v
    if (key === b) {
      const nodes = []
      for (let k = b; k !== null; k = prev.get(k)) nodes.push(k.split(',').map(Number))
      return nodes.reverse().map(([x, y]) => parcelPoint(x + 0.5, y + 0.5))
    }
    for (let p of [
      [u - 1, v],
      [u + 1, v],
      [u, v - 1],
      [u, v + 1],
    ]) {
      let k = p.join(',')
      if (free.has(k) && !prev.has(k)) {
        prev.set(k, key)
        q.push(p)
      }
    }
  }
  return []
}
function routeTree(start,free){
  const a=start.join(','),q=[start],prev=new Map([[a,null]]),dist=new Map([[a,0]])
  for(let k=0;k<q.length;k++){
    const [u,v]=q[k],key=u+','+v,d=dist.get(key)+1
    for(const p of [[u-1,v],[u+1,v],[u,v-1],[u,v+1]]){
      const key2=p.join(',')
      if(free.has(key2)&&!prev.has(key2)){prev.set(key2,key);dist.set(key2,d);q.push(p)}
    }
  }
  return {prev,dist}
}
function treeRoute(tree,end){
  let k=end.join(',');if(!tree.prev.has(k))return []
  const points=[]
  for(;k!==null;k=tree.prev.get(k)){const [x,y]=k.split(',').map(Number);points.push(parcelPoint(x+.5,y+.5))}
  return points.reverse()
}
function entrances(i, free) {
  const [u, v] = s.layout[i],
    n = parcelSizes[i],
    options = []
  for (let k = 0; k < n; k++)
    for (let p of [
      [u + n, v + k],
      [u + k, v + n],
      [u - 1, v + k],
      [u + k, v - 1],
    ])
      if (free.has(p.join(','))) options.push(p)
  return options.sort((a, b) => b[0] + b[1] - a[0] - a[1])
}
// The population is presentation-only, independent from resource/army saves.
function residentCount(level){
  const l=Math.max(1,Math.min(40,Math.floor(Number(level)||1)))
  return 6+Math.round(3194*((l-1)/39)**2.1)
}
function rebuildRoutes() {
  if (!s.layout) {
    villageRoutes = new Map()
    villagePromenades = []
    populationRoutes = []
    villageDistricts=[]
    villageRouteKey=''
    return
  }
  const key = JSON.stringify([
    s.layout,s.levels.map(l=>l>0),s.levels[0],
    s.jobs.filter(j=>j.kind==='build').map(j=>j.i),
  ])
  if (key === villageRouteKey) return
  villageRouteKey = key
  villageRoutes = new Map()
  villagePromenades = []
  populationRoutes = []
  villageDistricts=[]
  const free = freeParcels(), starts = entrances(0, free)
  if (!starts.length) return
  const trees=starts.slice(0,3).map(a=>routeTree(a,free))
  for (let i=1;i<s.layout.length;i++) if(i!==12&&s.layout[i]&&parcelActive(s,i)){
    const ends=entrances(i,free)
    let best=null
    for(const tree of trees)for(const b of ends.slice(0,3)){
      const p=treeRoute(tree,b)
      if(p.length>1&&(!best||p.length<best.length))best=p
    }
    if(best)villageRoutes.set(i,best)
  }
  // Small village stroll near the gate; larger settlements gain routes
  // reaching other parts of the walkable valley, never through a parcel.
  const gate=starts[0],lv=s.levels[0],freeCells=[...free].map(k=>k.split(',').map(Number))
  const entrance=freeCells.filter(p=>trees[0].prev.has(p.join(','))).sort((a,b)=>Math.hypot(a[0]-gateCorner[0],a[1]-gateCorner[1])-Math.hypot(b[0]-gateCorner[0],b[1]-gateCorner[1]))[0],gateRoad=entrance?treeRoute(trees[0],entrance):[]
  if(gateRoad.length>=3&&cityVisible(...gateCorner,lv))villagePromenades.push(gateRoad)
  const promenadeTargets=lv<5?[[gate[0]+2,gate[1]+1]]:lv<10?[[gate[0]+3,gate[1]+2],[gate[0]-3,gate[1]+4]]:[]
  if(lv>=10){
    // One civic destination per expansion, alternating sectors of the ward.
    // First two are inside the initial precinct and remain there on upgrades.
    promenadeTargets.push([cityMid-9,cityMid+8],[cityMid+9,cityMid-8])
    const directions=[[-1,0],[0,-1],[1,0],[0,1],[-1,-1],[1,1],[-1,1],[1,-1]]
    for(let k=1;k<=cityDistrict(lv);k++){
      const r=cityRadius(10+k*2)-4,[du,dv]=directions[(k-1)%directions.length]
      const a=du*r,b=dv*r
      promenadeTargets.push([cityMid+a,cityMid+b])
    }
  }
  for(const target of promenadeTargets){
    const candidates=freeCells.filter(p=>p.join(',')!==gate.join(',')).sort((a,b)=>Math.abs(a[0]-target[0])+Math.abs(a[1]-target[1])-Math.abs(b[0]-target[0])-Math.abs(b[1]-target[1]))
    let route=null
    for(const end of candidates.slice(0,7)){
      const r=treeRoute(trees[0],end)
      if(r.length>=3){route=r;break}
    }
    if(route&&!villagePromenades.some(p=>p.at(-1).join(',')===route.at(-1).join(','))){
      villagePromenades.push(route)
      if(lv>=10)villageDistricts.push({point:route.at(-1),key:villageDistricts.length})
    }
  }
  if(lv>=10){
    const ends=[...villageRoutes.values()].map(r=>r.at(-1)),paired=new Set()
    for(let i=0;i<ends.length&&villagePromenades.length<12;i++){
      const a=ends[i],near=ends.map((b,k)=>[b,k,Math.hypot(a[0]-b[0],a[1]-b[1])]).filter(([,k,d])=>k!==i&&d>50&&d<320).sort((a,b)=>a[2]-b[2])[0]
      if(!near)continue
      const [b,k]=near,key=[i,k].sort().join(',')
      if(paired.has(key))continue
      paired.add(key)
      const p=pathFrom(parcelInverse(...a).map(Math.floor),parcelInverse(...b).map(Math.floor),free)
      if(p.length>=3)villagePromenades.push(p)
    }
  }
  if(!villageRoutes.size&&!villagePromenades.length){
    for(const cell of freeCells){const r=treeRoute(trees[0],cell);if(r.length>1){villagePromenades.push(r);break}}
  }
  populationRoutes=[...villageRoutes.values(),...villagePromenades].map(compileCrowdRoute).filter(r=>r.length>0)
}
// Cached stone patterns, clipped to free terrain/parcel geometry. No texture
// uploads or new surfaces per animation frame.
const pavingTiles=new Map()
function pavingPattern(id,size){
  if(!textures.has(id))return null
  const key=id+':'+size
  if(!pavingTiles.has(key)){
    const c=document.createElement('canvas');c.width=size;c.height=Math.round(size*.70)
    const k=c.getContext('2d');k.drawImage(textures.get(id),0,0,c.width,c.height);pavingTiles.set(key,c)
  }
  return g.createPattern(pavingTiles.get(key),'repeat')
}
function drawTownPaving(){
  if(!s.layout||!textures.has('plaza_stone')||s.levels[0]<3)return
  const cells=new Set(),level=s.levels[0]
  for(let i=0;i<s.layout.length;i++)if(i!==12&&s.layout[i]&&parcelActive(s,i)){
    const [u,v]=s.layout[i],n=parcelSizes[i],pad=i===0?1:level>=10?1:0
    for(let a=u-pad;a<u+n+pad;a++)for(let b=v-pad;b<v+n+pad;b++){
      if(parcelGround(a,b,s.levels[0])&&(!pad||a>=u&&a<u+n||b>=v&&b<v+n))cells.add(a+','+b)
    }
  }
  g.save()
  g.beginPath()
  for(const key of cells){
    const [u,v]=key.split(',').map(Number),points=[[u,v],[u+1,v],[u+1,v+1],[u,v+1]].map(p=>parcelPoint(...p))
    g.moveTo(...points[0]);for(const p of points.slice(1))g.lineTo(...p);g.closePath()
  }
  g.fillStyle=pavingPattern('plaza_stone',145)||'#9b957d'
  g.globalAlpha=.94;g.fill();g.globalAlpha=1
  // Only outside edges receive the stone curb; no visible individual tile grid.
  g.lineCap='round';g.lineJoin='round'
  for(const [color,width] of [['#413f2d70',8],['#bdb699',2.8]]){
    g.beginPath();g.lineWidth=width;g.strokeStyle=color
    for(const key of cells){
      const [u,v]=key.split(',').map(Number)
      for(const [du,dv,p,q] of [[0,-1,[u,v],[u+1,v]],[1,0,[u+1,v],[u+1,v+1]],[0,1,[u+1,v+1],[u,v+1]],[-1,0,[u,v+1],[u,v]]])
        if(!cells.has((u+du)+','+(v+dv))){g.moveTo(...parcelPoint(...p));g.lineTo(...parcelPoint(...q))}
    }
    g.stroke()
  }
  g.restore()
}
function track(points,stone){
  if(points.length<2)return
  const advanced=s.levels[0]>=3,width=s.levels[0]>=10?30:22
  const layers=advanced&&stone?[['#433e2b88',width+7],['#b2a68b',width+2],[stone,width]]:[['#544b2d55',19],['#b69c655c',15],['#c8b58088',11]]
  g.save();g.lineJoin='round';g.lineCap='round'
  for(const [color,w] of layers){
    g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(...points[0])
    for(let i=1;i<points.length-1;i++){const [x,y]=points[i],[nx,ny]=points[i+1];g.quadraticCurveTo(x,y,(x+nx)/2,(y+ny)/2)}
    g.lineTo(...points.at(-1));g.stroke()
  }
  g.restore()
}
function drawDistrictLandmarks(){
  if(!s.layout||showGrid||placement||s.levels[0]<10)return
  const lvl=s.levels[0],occupied=new Set(),roadCells=new Set(),decor=new Set()
  for(let i=0;i<s.layout.length;i++)if(s.layout[i]&&parcelActive(s,i))for(const p of parcelCells(i,s.layout[i]))occupied.add(p.join(','))
  for(const r of [...villageRoutes.values(),...villagePromenades])for(const p of r)roadCells.add(parcelInverse(...p).map(Math.floor).join(','))
  const keys=['mercado','taverna','ferraria','capela']
  const available=(u,v)=>parcelGround(u,v,lvl)&&!occupied.has(u+','+v)&&!roadCells.has(u+','+v)&&!decor.has(u+','+v)&&[[u-1,v],[u+1,v],[u,v-1],[u,v+1]].every(p=>!occupied.has(p.join(','))&&!decor.has(p.join(',')))
  // These are removable environmental landmarks, not economy buildings.
  // New or moved real buildings always win and clear any conflicting decor.
  for(const {point:[x,y],key} of villageDistricts){
    if(!onCamera(x,y,180))continue
    g.save();g.beginPath();g.ellipse(x,y,34,21,0,0,Math.PI*2);g.fillStyle=pavingPattern('plaza_stone',132)||'#afa18b';g.fill();g.lineWidth=2;g.strokeStyle='#c6bba1';g.stroke();g.restore()
    const [u,v]=parcelInverse(x,y).map(Math.floor),opts=[[2,0],[-2,0],[0,2],[0,-2],[2,2],[-2,-2]]
    let placed=0
    for(let k=0;k<opts.length&&placed<(lvl>=25?3:2);k++){
      const [du,dv]=opts[(k+key)%opts.length],a=u+du,b=v+dv
      if(!available(a,b))continue
      const base=keys[(key+placed)%keys.length],advanced=(lvl>=31?'imperial_':'royal_')+base
      const id=lvl>=21&&textures.has(advanced)?advanced:eraSprite(base,lvl,base)
      if(!textures.has(id))continue
      const [px,py]=parcelPoint(a+.5,b+.5)
      // Reserve decorative spacing only for this frame, never in a save.
      if(placed===0&&Math.hypot(px-x,py-y)>20)track([[x,y],[px,py]],pavingPattern('plaza_cobble',96))
      place(id,px,py,70+Math.min(25,lvl*.55));decor.add(a+','+b);placed++
    }
    if(textures.has('prop_lantern'))stamp('prop_lantern',x+17,y+9,22)
  }
}
function districtGreenery(){
  if(!s.layout||showGrid||placement)return
  const {lo,hi}=cityBounds(s.levels[0]),used=new Set()
  for(let i=0;i<s.layout.length;i++)if(s.layout[i]&&parcelActive(s,i))for(const p of parcelCells(i,s.layout[i]))used.add(p.join(','))
  const routes=new Set()
  for(const r of [...villageRoutes.values(),...villagePromenades])for(const p of r){const a=parcelInverse(...p).map(Math.floor);routes.add(a.join(','))}
  const flora=['terrain_arbustos_baixos','terrain_flores_brancas','terrain_capim_baixo','terrain_pedras_musgo','terrain_samambaias','terrain_trevo_flor_amarela']
  let count=0
  for(let u=lo+2;u<hi-2;u+=3)for(let v=lo+2;v<hi-2;v+=3){
    const hash=terrainHash(u,v);if(!parcelGround(u,v,s.levels[0])||hash%7>1||used.has(u+','+v)||routes.has(u+','+v))continue
    const [x,y]=parcelPoint(u+.5,v+.5);if(!onCamera(x,y,50))continue
    if([...used].some(k=>{const [a,b]=k.split(',').map(Number);return Math.abs(a-u)<=1&&Math.abs(b-v)<=1}))continue
    const id=flora[hash%flora.length];if(textures.has(id)&&count++<100)stamp(id,x,y,32+hash%19)
  }
}
function smoothOrganicRoad(pts,seed){
  if(pts.length<3)return pts.map(p=>p.slice())
  let cur=pts.map(p=>p.slice())
  for(let pass=0;pass<2;pass++){
    const next=[cur[0]]
    for(let i=0;i<cur.length-1;i++){
      const a=cur[i],b=cur[i+1]
      if(i>0)next.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25])
      if(i<cur.length-2)next.push([a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])
    }
    next.push(cur.at(-1))
    cur=next
  }
  for(let i=1;i<cur.length-1;i++){
    const [x,y]=cur[i]
    const phase=i*.38+seed*.7
    cur[i]=[x+Math.sin(phase)*1.6,y+Math.cos(phase*1.1)*.9]
  }
  return cur
}
function roadRibbonPolygon(pts,baseHalfW,seed){
  const left=[],right=[]
  for(let i=0;i<pts.length;i++){
    const prev=pts[Math.max(0,i-1)],next=pts[Math.min(pts.length-1,i+1)]
    const dx=next[0]-prev[0],dy=next[1]-prev[1],len=Math.hypot(dx,dy)||1
    const nx=-dy/len,ny=dx/len
    const swell=.90+Math.sin(i*.42+seed*.3)*.12+Math.cos(i*.19-seed*.5)*.08
    const lw=baseHalfW*(swell+Math.sin(i*.55+seed)*.09)
    const rw=baseHalfW*(swell+Math.cos(i*.48+seed*.9)*.09)
    left.push([pts[i][0]+nx*lw,pts[i][1]+ny*lw])
    right.push([pts[i][0]-nx*rw,pts[i][1]-ny*rw])
  }
  return [...left,...right.reverse()]
}
function traceRibbonPath(poly){
  if(poly.length<3)return
  g.moveTo(...poly[0])
  for(let i=1;i<poly.length;i++)g.lineTo(...poly[i])
  g.closePath()
}
let dirtRoadTile=null
function dirtRoadPattern(){
  if(!dirtRoadTile){
    const c=document.createElement('canvas');c.width=192;c.height=192
    const k=c.getContext('2d')
    if(textures.has('realm_earth')){
      k.drawImage(textures.get('realm_earth'),0,0,192,192)
    }else{
      k.fillStyle='#6c5434';k.fillRect(0,0,192,192)
    }
    // Warm medieval compacted soil tint and organic dark/light earth mottling.
    k.fillStyle='rgba(74,52,28,0.28)';k.fillRect(0,0,192,192)
    for(let i=0;i<36;i++){
      const h=hash(i,77,409),x=h%192,y=(h>>>8)%192,r=9+((h>>>16)%22)
      const grad=k.createRadialGradient(x,y,1,x,y,r)
      const tone=i%3===0?'rgba(56,39,20,0.24)':i%3===1?'rgba(148,118,74,0.20)':'rgba(44,48,26,0.16)'
      grad.addColorStop(0,tone);grad.addColorStop(1,'rgba(0,0,0,0)')
      k.fillStyle=grad;k.fillRect(x-r,y-r,r*2,r*2)
    }
    // Fine grit and tiny embedded pebbles.
    for(let i=0;i<90;i++){
      const h=hash(i,313,907),x=h%192,y=(h>>>8)%192
      k.fillStyle=i%4===0?'rgba(176,154,116,0.34)':'rgba(42,30,16,0.34)'
      k.beginPath();k.ellipse(x,y,1+(i%2)*.9,.7+(i%3)*.3,0,0,Math.PI*2);k.fill()
    }
    dirtRoadTile=c
  }
  return g.createPattern(dirtRoadTile,'repeat')
}
function scenicTracks(){
  rebuildRoutes()
  drawTownPaving()
  // Avoid dead-end promenade stubs in early settlements that already have building routes.
  const keepProm=villagePromenades.filter((r,idx)=>r.length>=4&&(idx===0&&cityVisible(...gateCorner,s.levels[0])||s.levels[0]>=10||!villageRoutes.size))
  const rawRoutes=keepProm.map(r=>r.slice())
  // Join lanes to actual building entrances rather than leaving orphan ends.
  for(const [i,r] of villageRoutes){
    if(r.length<2)continue
    const [x,y]=buildingPosition(s,i),[tx,ty]=buildingPosition(s,0)
    const head=r[0],tail=r.at(-1),ext=[]
    if(Math.hypot(tx-head[0],ty-head[1])>2)ext.push([tx,ty])
    ext.push(...r)
    if(Math.hypot(x-tail[0],y-tail[1])>2)ext.push([x,y])
    rawRoutes.push(ext)
  }
  if(cityVisible(...gateCorner,s.levels[0])&&villagePromenades[0]?.length){
    const r=villagePromenades[0],gp=cityGatePoint(s.levels[0])
    if(Math.hypot(r.at(-1)[0]-gp[0],r.at(-1)[1]-gp[1])<180)rawRoutes.push([r.at(-1),gp])
  }
  const routes=rawRoutes.map((r,ri)=>smoothOrganicRoad(r,311+ri*29))
  const advanced=s.levels[0]>=3
  const earthPat=dirtRoadPattern()
  const stonePat=advanced?pavingPattern('plaza_cobble',96):null
  const baseHalf=s.levels[0]>=10?16.5:13.5
  const surfacePat=stonePat||earthPat
  g.save();g.lineCap='round';g.lineJoin='round'
  // 1) Soft feathered grass->earth blend (multiple translucent passes eliminate hard edges).
  for(const [scale,alpha,color] of [[1.82,.16,'#333f1e'],[1.46,.22,'#4a3e24'],[1.22,.28,'#5b4728']]){
    g.beginPath()
    for(let ri=0;ri<routes.length;ri++)traceRibbonPath(roadRibbonPolygon(routes[ri],baseHalf*scale,701+ri*19))
    g.save();g.globalAlpha=alpha;g.fillStyle=color;g.fill();g.restore()
  }
  // 2) Main textured medieval dirt / worn cobble bed
  g.beginPath()
  for(let ri=0;ri<routes.length;ri++)traceRibbonPath(roadRibbonPolygon(routes[ri],baseHalf*1.04,911+ri*19))
  g.fillStyle=stonePat?'#8d8066':'#6e5534';g.fill()
  if(surfacePat){g.save();g.globalAlpha=stonePat?.90:.96;g.fillStyle=surfacePat;g.fill();g.restore()}
  // 3) Subtle compacted center crown using textured overlay
  g.beginPath()
  for(let ri=0;ri<routes.length;ri++)traceRibbonPath(roadRibbonPolygon(routes[ri],baseHalf*.58,997+ri*19))
  g.fillStyle=stonePat?'#c4b79b22':'#9e815434';g.fill()
  // 4) Softly blended yards at building entrances and route junctions
  const junctions=[]
  for(const r of rawRoutes){if(r.length>=2){junctions.push(r[0]);junctions.push(r.at(-1))}}
  for(const [jx,jy] of junctions){
    if(!onCamera(jx,jy,75))continue
    g.save()
    g.beginPath();g.ellipse(jx,jy,baseHalf*1.58,baseHalf*1.02,0,0,Math.PI*2)
    g.fillStyle='#4a3e2438';g.fill()
    g.beginPath();g.ellipse(jx,jy,baseHalf*1.18,baseHalf*.76,0,0,Math.PI*2)
    g.fillStyle=surfacePat||'#6e5534';g.globalAlpha=.88;g.fill()
    g.restore()
  }
  // 5) Realistic paired cart wheel ruts with subtle displaced-earth highlight
  for(let ri=0;ri<routes.length;ri++){
    const r=routes[ri],rutOff=stonePat?4.9:3.8
    for(const side of [-1,1]){
      g.beginPath()
      for(let i=0;i<r.length;i++){
        const prev=r[Math.max(0,i-1)],next=r[Math.min(r.length-1,i+1)]
        const dx=next[0]-prev[0],dy=next[1]-prev[1],len=Math.hypot(dx,dy)||1
        const rx=r[i][0]+(-dy/len)*rutOff*side,ry=r[i][1]+(dx/len)*rutOff*side
        if(i===0)g.moveTo(rx,ry);else g.lineTo(rx,ry)
      }
      g.strokeStyle=stonePat?'#362f1f2b':'#3b2b1652';g.lineWidth=1.9;g.stroke()
      g.strokeStyle='#b89c6a2b';g.lineWidth=.9;g.stroke()
    }
  }
  // 6) Grass tufts, worn dirt decals, and pebbles breaking up road edges
  const vergeProps=['terrain_solo_gasto','terrain_capim_baixo','terrain_pedras_musgo']
  for(let ri=0;ri<routes.length;ri++){
    const r=routes[ri]
    for(let i=1;i<r.length;i++){
      const [ax,ay]=r[i-1],[bx,by]=r[i],dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy)
      if(len<4||!onCamera((ax+bx)/2,(ay+by)/2,65))continue
      const nx=-dy/len,ny=dx/len,h=hash(Math.round(ax),Math.round(ay),1201+ri)
      if(h%2===0){
        const side=h&1?1:-1,edge=baseHalf*(.90+((h>>>5)%5)*.13)
        const px=ax+dx*.5+nx*side*edge,py=ay+dy*.5+ny*side*edge
        const prop=vergeProps[(h>>>9)%vergeProps.length]
        if(textures.has(prop)){
          g.save();g.globalAlpha=.68;stamp(prop,px,py+5,14+(h%12),!!(h&4));g.restore()
        }else{oval('#5d513978',px,py,1.8,1.1);oval('#3847225e',px+nx*side*2.2,py+ny*side*2.2,2.2,1.2)}
      }
      if(h%4===0){
        const px=ax+dx*.4+nx*((h%9)-4),py=ay+dy*.4+ny*((h%5)-2)
        oval(h%2?'#4f3d2666':'#cbb68f58',px,py,1.4+(h%2)*.6,.9)
      }
    }
  }
  g.restore()
  drawDistrictLandmarks()
  districtGreenery()
}
function initWater() {
  if (waterRows) return
  waterRows = []
  const c = document.createElement('canvas')
  c.width = 160
  c.height = 240
  const ctx = c.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(textures.get('Vale'), 0, 0, c.width, c.height)
  const data = ctx.getImageData(0, 0, c.width, c.height).data
  for (let y = 0; y < c.height; y++) {
    let selected = []
    for (let x = 110; x < c.width; x++) {
      let a = (y * c.width + x) * 4,
        r = data[a],
        gr = data[a + 1],
        b = data[a + 2]
      if (b > r * 1.23 && gr > r * 1.3 && b > 52) selected.push(x)
    }
    let median = selected[Math.floor(selected.length / 2)]
    waterRows.push(
      selected.length >= 2
        ? {
            x: ((median + 0.5) / c.width) * terrainW - terrainW / 2,
            width: Math.min(
              15,
              Math.max(3, (((selected.at(-1) - selected[0]) * terrainW) / c.width) * 0.27),
            ),
          }
        : null,
    )
  }
}
function riverFlow() {
  if (low) return
  initWater()
  for (let n = 0; n < 62; n++) {
    const row = (((time / 65 + n * 37.79) % waterRows.length) + waterRows.length) % waterRows.length,
      i = Math.floor(row),
      a = waterRows[i],
      b = waterRows[Math.min(i + 1, waterRows.length - 1)]
    if (!a || !b) continue
    const f = row - i,
      shift = Math.sin(n * 13.7) * Math.min(a.width, b.width),
      x = a.x + (b.x - a.x) * f + shift,
      y = (row / 240) * terrainH - terrainH / 2
    if (!onCamera(x, y, 16)) continue
    const fade = 0.08 + 0.25 * Math.pow(Math.sin(n * 5 + time / 900), 2)
    g.strokeStyle = 'rgba(218,252,255,' + fade + ')'
    g.lineWidth = 1.2
    g.lineCap = 'round'
    g.beginPath()
    g.moveTo(x - 2, y - 5)
    g.quadraticCurveTo(x + 1, y, x + 3, y + 7)
    g.stroke()
    motionStats.water++
  }
}
const radialSprites = new Map()
function radialTexture(rgb) {
  if (radialSprites.has(rgb)) return radialSprites.get(rgb)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 96
  const ctx = canvas.getContext('2d'),
    gr = ctx.createRadialGradient(48, 48, 0, 48, 48, 48)
  gr.addColorStop(0, 'rgba(' + rgb + ',1)')
  gr.addColorStop(0.45, 'rgba(' + rgb + ',.44)')
  gr.addColorStop(1, 'rgba(' + rgb + ',0)')
  ctx.fillStyle = gr
  ctx.fillRect(0, 0, 96, 96)
  radialSprites.set(rgb, canvas)
  return canvas
}
function smokeAt(x, y, n) {
  if(low||z<.55||!onCamera(x,y,100))return
  for(let k=0;k<2;k++){
    const f=mod1(time/4800+k*.5+n*.13)
    drawDustFrame(12+(n+k)%4,x+f*24,y-f*44,12+f*23,Math.sin(f*Math.PI)*.38,k%2===1)
    motionStats.smoke++
  }
}
function glow(x, y, r, color, strength) {
  if (strength <= 0) return
  g.save()
  g.globalAlpha = strength
  g.drawImage(radialTexture(color), x - r, y - r, r * 2, r * 2)
  g.restore()
}
function torch(x, y, k, night) {
  if (!onCamera(x, y, 30)) return
  const f = low ? 0 : Math.sin(time / 160 + k) * 1.8
  path('#604128', 2.2, x, y, x, y - 12)
  glow(x, y - 13, 21, '255,169,54', 0.12 + night * 0.24)
  oval('#aa4a20', x, y - 14, 2.7, 4.6)
  oval('#ffae3d', x + f * 0.3, y - 15, 1.8, 3.3)
  oval('#fff3a1', x, y - 13, 1, 2)
}
function spriteActor(id, x, y, w, mirror, k, frame = 0) {
  if (!onCamera(x, y, 35)) return
  // Actors passing behind a building are occluded by its alpha silhouette.
  const [a, b] = screen(x, y)
  for (let [sx, sy, sw, sh, art] of hitSprites) {
    if (b >= sy - 2 || Math.abs(a - sx) > sw / 2 || b < sy - sh || !masks.has(art)) continue
    let u = Math.floor(((a - sx) / sw + 0.5) * 64),
      v = Math.floor((1 + (b - sy) / sh) * 64)
    if (u >= 0 && u < 64 && v >= 0 && v < 64 && masks.get(art)[(u + v * 64) * 4 + 3] > 85) return
  }
  if(id==='motion_hammer'||id==='motion_pickcarry'||id.startsWith('pop_')){
    // The atlas's anatomical pivot is invariant. No whole-body rocking or
    // alpha crossfade between human poses (which would create double limbs).
    if(!id.startsWith('pop_')||z>=.75)oval('#23251736',x+2,y,w*.22,w*.065)
    drawWorkerFrame(id,frame,x,y,w,mirror)
    if(id.startsWith('pop_'))motionStats.pedestrians++
    else motionStats.workers++
    return
  }
  const isCart=id==='carroca'||id.startsWith('workfx_cart')
  if(isCart){
    const moving=typeof frame==='number'?frame>0:!low
    const bob=moving?Math.abs(Math.sin((typeof frame==='number'?frame:time/140)*Math.PI))*1.1:0
    oval('#2325174a',x+2,y,w*.48,w*.14)
    g.save()
    g.translate(x,y-bob)
    stamp(id,0,0,w,mirror)
    g.restore()
    motionStats.carts++
    return
  }
  const cycle = low || /^works_(mason|carpenter)_|^workfx_(pick|hammer)/.test(id) ? 0 : Math.sin(time / 92 + k * 2.7)
  oval('#23251745', x + 4, y, w * 0.54, w * 0.16)
  g.save()
  g.translate(x, y - Math.abs(cycle) * 1.8)
  g.rotate(cycle * 0.035)
  stamp(id, 0, 0, w, mirror)
  g.restore()
  motionStats.workers++
}
function walkPath(points, phase) {
  if (points.length === 1) return [...points[0], false]
  let lens = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]))
  let total = lens.reduce((a, b) => a + b, 0) || 1,
    cycle = (((phase / total) % 2) + 2) % 2,
    going = cycle < 1,
    dist = (going ? cycle : 2 - cycle) * total,
    i = 0
  while (i < lens.length - 1 && dist > lens[i]) dist -= lens[i++]
  const [ax, ay] = points[i],
    [bx, by] = points[i + 1],
    f = dist / Math.max(1, lens[i])
  return [ax + (bx - ax) * f, ay + (by - ay) * f, bx > ax === going]
}
// Original hand-authored sprite sequences. Frame weights encode anticipation,
// fast impact, follow-through and recovery. All clocks are milliseconds.
const hammerEnds=[.07,.14,.21,.28,.35,.42,.49,.55,.59,.63,.67,.71,.78,.85,.92,1]
const pickEnds=[.12,.25,.40,.53,.61,.69,.82,1]
const mod1=n=>((n%1)+1)%1
function motionIndex(phase,ends){
  const n=ends.findIndex(end=>phase<end)
  return n<0?ends.length-1:n
}
function workerClip(role,clock,offset,eco,finishing=false){
  const phase=mod1(clock/(role==='pick'?1420:1180)+offset)
  const id=role==='pick'?'motion_pickcarry':'motion_hammer'
  const frame=eco||finishing?0:motionIndex(phase,role==='pick'?pickEnds:hammerEnds)
  return {id,frame,phase,impact:role==='pick'?.61:.67}
}
function drawWorkerFrame(id,frame,x,y,w,mirror=false){
  const im=textures.get(id),cw=im.width/4,ch=im.height/4
  const h=w*ch/cw
  const sx=(frame%4)*cw,sy=Math.floor(frame/4)*ch
  g.save()
  if(mirror){g.translate(2*x,0);g.scale(-1,1)}
  // The compiler registers every cell at (50%, 93.75%) by the feet.
  g.drawImage(im,sx,sy,cw,ch,x-w*.5,y-h*.9375,w,h)
  g.restore()
  renderedArt.add(id)
}
function drawDustFrame(frame,x,y,w,alpha,flip=false){
  const im=textures.get('motion_dust'),cw=im.width/4,ch=im.height/4
  const h=w*ch/cw
  if(alpha<.012||w*z<5)return
  g.save()
  g.globalAlpha*=sat(alpha)
  if(flip){g.translate(2*x,0);g.scale(-1,1)}
  g.drawImage(im,(frame%4)*cw,Math.floor(frame/4)*ch,cw,ch,x-w/2,y-h*.86,w,h)
  g.restore()
  renderedArt.add('motion_dust')
  motionStats.workDust=(motionStats.workDust||0)+1
}
// A worksite emits one short, low dust burst, then stays completely clear.
// No continuous fog, accumulated particles, or off-screen simulation.
function workDustWindow(j,phase,clock=time){
  const demolition=j.demolition&&phase===1
  const period=5300+(j.i%5)*260+(phase===3?900:0)
  const duration=phase===3?820:demolition?1500:1180
  const elapsed=((clock+j.i*857)%period+period)%period
  return {elapsed,duration,period,active:elapsed<duration}
}
function workCloud(j,x,y,w,phase,clock=time){
  if(low)return
  const window=workDustWindow(j,phase,clock)
  if(!window.active)return
  const close=z>=.65,finishing=phase===3,removing=j.demolition&&phase===1
  const count=finishing?1:close?(removing?3:2):1
  for(let k=0;k<count;k++){
    const q=(window.elapsed-k*100)/(window.duration-k*100)
    if(q<=0||q>=1)continue
    const idx=(j.i*7+k*3)%4
    // Mostly ground-hugging debris; a second compact billow on dismantling.
    const frame=finishing?12+idx:k===2?idx:8+idx
    const width=w*(.28+.51*q)*(removing?1.13:finishing?.68:1)
    const drift=(k%2?1:-1)*w*.10+w*.12*q
    const fade=Math.sin(q*Math.PI)**1.6
    drawDustFrame(frame,x+drift,y-w*(.045+.12*q),width,fade*(removing?.68:.58),idx%2===1)
  }
}
let workPhaseMotion=new Map()
function animateConstruction(j,x,y,w,actors){
  const phase=constructionPhase(j),[material,machine,trade,count]=constructionPlans[j.i]
  if(j.id!==undefined){
    const id=constructionStage(j,s.levels[j.i]),prev=workPhaseMotion.get(j.id)
    let state=prev
    if(!prev||prev.phase!==phase){
      state={phase,id,last:time,at:time,previous:prev&&time-prev.last<1500?prev.id:null}
      workPhaseMotion.set(j.id,state)
    } else state.last=time
    const f=sat((time-state.at)/900)
    if(!low&&state.previous&&f<1&&workDustWindow(j,phase).active){
      // Dust masks the stage swap without double-image ghosting of buildings.
      drawDustFrame(j.i%4,x,y-w*.18,w*(.36+.30*f),Math.sin(f*Math.PI)*.45)
    }
  }
  // Move the suspended load against the cached static crane rig.
  if(s.levels[j.i]&&machine==='crane'&&(j.demolition?phase===0||phase===1:phase===1||phase===2)){
    const rig=textures.get('works_crane_empty'),load=textures.get('works_crane_load'),
      cw=w*(j.demolition?.30:.35),ch=cw*rig.height/rig.width,rx=x-w*(j.demolition?.32:.31)-cw/2,ry=y-(j.demolition?2:w*.025)-ch,
      pulleyX=rx+cw*.85,pulleyY=ry+ch*.25,travel=low?.48:(.48+Math.sin(time/950+j.i)*.16),
      lw=cw*(load.width/rig.width),lh=lw*load.height/load.width,ly=ry+ch*travel
    path('#775b36',Math.max(.7,cw*.019),pulleyX,pulleyY,pulleyX,ly+1)
    g.drawImage(load,rx+cw*.716,ly,lw,lh)
    renderedArt.add('works_crane_load')
  }
  workCloud(j,x,y,w,phase)
  const n=phase===3||low?1:Math.min(count,z<.65?1:3)
  const t=low?0:time
  for(let k=0;k<n;k++){
    const role=(j.demolition||phase===0||trade==='mason')?(k===1?'hammer':'pick'):'hammer'
    const clip=workerClip(role,t,k*.37+j.i*.173,low,phase===3)
    const px=x+w*[-.29,.29,.015][k],py=y+5+k*5
    // Constant scale throughout each action; the artwork provides articulation.
    const width=Math.min(59,Math.max(35,w*.33))
    actors.push({id:clip.id,frame:clip.frame,x:px,y:py,width,mirror:k===1,offset:k+j.i})
    if(!low&&z>=.65&&phase<3&&workDustWindow(j,phase).active){
      const q=(clip.phase-clip.impact)/.27
      if(q>=0&&q<1){
        const strength=Math.sin(q*Math.PI)*.6
        const dx=k===1?-1:1
        drawDustFrame(8+(j.i+k)%4,px+dx*width*.23,py-width*.12,width*(.30+.35*q),strength*.75)
        // A small count of chips, not circles standing in for smoke.
        for(let m=0;m<3;m++){
          const spark=!j.demolition&&j.i===11&&material==='wood'
          oval(spark?'rgba(255,190,71,'+(.70*(1-q))+')':'rgba(172,145,97,'+(.7*(1-q))+')',
            px+dx*(width*.22+q*(5+m*4)),py-4-Math.sin(q*Math.PI)*(5+m*3),.8)
        }
      }
    }
  }
  if(!low&&phase<3&&z>=.65){
    const cycleMs=7200,trip=mod1(t/cycleMs+j.i*.113),pause=.11
    const returning=trip>=.5,leg=returning?(trip-.5)*2:trip*2
    const moving=leg>pause&&leg<1-pause
    const v=leg<=pause?0:leg>=1-pause?1:(leg-pause)/(1-2*pause)
    const u=returning?1-(v*v*(3-2*v)):(v*v*(3-2*v))
    const span=w*.78,distTravelled=(returning?1-u:u)*span
    const cx=x-span/2+span*u,cy=y+15+Math.sin(u*Math.PI)*3.5
    const bw=Math.min(54,w*.37)
    if(!j.demolition&&material==='wood'){
      const frame=moving?8+Math.floor(mod1(distTravelled/26)*8):8
      actors.push({id:'motion_pickcarry',frame,x:cx,y:cy,width:Math.min(54,Math.max(37,w*.30)),mirror:returning,offset:j.i})
    } else {
      const id=j.demolition&&returning?'workfx_cart_empty':'workfx_cart'+(moving?Math.floor(distTravelled/9)%2:0)
      actors.push({id,frame:moving?distTravelled/11:0,x:cx,y:cy,width:Math.min(bw,33*textures.get(id).width/textures.get(id).height),mirror:returning,offset:j.i})
    }
  }
}
// A deterministic, analytical crowd. Every resident has a unique route,
// identity, pace and phase, including residents not drawn this frame.
// Bounded visible sampling avoids running thousands of pathfinders each frame.
const populationArt=['pop_cidadao','pop_camponesa','pop_mercador','pop_artesao','pop_guarda']
function compileCrowdRoute(points){
  const pts=points.filter((p,i)=>!i||p[0]!==points[i-1][0]||p[1]!==points[i-1][1])
  let length=0
  const segments=[]
  for(let i=1;i<pts.length;i++){
    const [x,y]=pts[i-1],[xx,yy]=pts[i],len=Math.hypot(xx-x,yy-y)
    if(!len)continue
    segments.push({x,y,dx:(xx-x)/len,dy:(yy-y)/len,len,start:length})
    length+=len
  }
  return {points:pts,segments,length,bounds:[Math.min(...pts.map(p=>p[0])),Math.min(...pts.map(p=>p[1])),Math.max(...pts.map(p=>p[0])),Math.max(...pts.map(p=>p[1]))]}
}
function crowdHash(n){n=Math.imul(n^n>>>16,0x45d9f3b);n=Math.imul(n^n>>>16,0x45d9f3b);return ((n^n>>>16)>>>0)/4294967296}
function crowdAllocation(routes,total){
  const length=routes.reduce((n,r)=>n+r.length,0)
  let cumulative=0,used=0
  return routes.map((r,index)=>{
    cumulative+=r.length
    const boundary=index===routes.length-1?total:Math.round(total*cumulative/Math.max(1,length))
    const count=boundary-used;used=boundary
    return {route:r,index,count}
  })
}
function crowdPose(route,index,person,clock,eco){
  const seed=(index+1)*100003+person*101
  const speed=13+crowdHash(seed+4)*10,stopA=.7+crowdHash(seed+11)*1.3,stopB=.6+crowdHash(seed+7)*1.4
  const travel=route.length/speed,period=2*travel+stopA+stopB
  const t=(mod1(person*.61803398875+crowdHash(index+17)+(eco?0:clock/1000/period)))*period
  const away=t>=travel+stopB,rest=(t>=travel&&t<travel+stopB)||t>=2*travel+stopB
  const d=away?Math.max(0,route.length-(t-travel-stopB)*speed):Math.min(route.length,t*speed)
  let lo=0,hi=route.segments.length-1
  while(lo<hi){const m=(lo+hi+1)>>1;if(route.segments[m].start<=d)lo=m;else hi=m-1}
  const seg=route.segments[lo],local=Math.min(seg.len,Math.max(0,d-seg.start))
  const lane=(crowdHash(seed+13)*2-1)*3.6,dx=seg.dx*(away?-1:1),dy=seg.dy*(away?-1:1)
  const x=seg.x+seg.dx*local-seg.dy*lane,y=seg.y+seg.dy*local+seg.dx*lane
  const variety=crowdHash(seed+23),role=variety<.34?0:variety<.63?1:variety<.79?2:variety<.94||s.levels[0]<3?3:4
  const id=populationArt[role],stride=11.5+crowdHash(seed+37)*3
  const gait=mod1((away?route.length-d:d)/stride)
  const rear=dy<-.06
  // Eight forward walk poses, four rear poses, four quiet gesture poses.
  const idlePhase=mod1((eco?0:clock/850)+crowdHash(seed+47))
  const frame=eco?12:rest?12+Math.min(3,Math.floor(idlePhase*4)):rear?8+Math.floor(gait*4):Math.floor(gait*8)
  return {id,frame,x,y,mirror:dx<0,width:30+crowdHash(seed+91)*5,offset:seed,rest,rear,person,index}
}
function crowdVisible(route){
  const [cx,cy]=cams[world],mx=W/(2*z)+40,my=H/(2*z)+40,b=route.bounds
  return b[0]<=cx+mx&&b[2]>=cx-mx&&b[1]<=cy+my&&b[3]>=cy-my
}
function crowdBudget(eco,zoom){
  // Mobile-friendly hard ceilings plus less detail in overview/reduced mode.
  return eco?45:zoom<.52?85:zoom<.85?140:200
}
function populateVillage(actors,clock=time){
  const count=residentCount(s.levels[0])
  motionStats.population=count
  motionStats.crowdCandidates=0
  // Legacy layout fallback is limited to a short gate path.
  let routes=populationRoutes
  if(!routes.length&&!s.layout){
    const [x,y]=buildingPosition(s,0)
    routes=[compileCrowdRoute([[x-30,y+25],[x+30,y+31],[x+42,y+45]])]
  }
  if(!routes.length)return
  const all=crowdAllocation(routes,count),visible=all.filter(r=>r.count&&crowdVisible(r.route))
  const total=visible.reduce((v,r)=>v+r.count,0)
  const budget=Math.min(total,crowdBudget(low,z))
  let cumulative=0,used=0
  for(const entry of visible){
    const {route,index,count}=entry
    cumulative+=count
    const end=Math.round(budget*cumulative/Math.max(1,total)),n=end-used;used=end
    // Stable low-discrepancy prefix: lowering detail does not redistribute
    // positions of retained residents or sync their walking loops.
    for(let person=0;person<n;person++){
      const a=crowdPose(route,index,person,clock,low)
      motionStats.crowdCandidates++
      if(onCamera(a.x,a.y,32))actors.push(a)
    }
  }
}
function villageMotion() {
  motionStats.pedestrians =
    motionStats.workDust =
    motionStats.workers =
    motionStats.carts =
    motionStats.smoke =
    motionStats.water =
    motionStats.birds =
    motionStats.build =
      0
  const [cx, cy] = buildingPosition(s, 0)
  const night = phaseLight()
  if(!s.layout)riverFlow()
  const actorList = []
  function person(id, points, offset, width, speed = 16) {
    const [x, y, mirror] = walkPath(points, (low ? 0 : (time / 1000) * speed) + offset)
    actorList.push({ id, x, y, mirror, width, offset })
  }
  const porch = [
    [cx - 30, cy + 23],
    [cx + 28, cy + 31],
    [cx + 40, cy + 48],
    [cx - 26, cy + 47],
  ]
  populateVillage(actorList)
  // Carts still use the same safe supply routes; regular pedestrians now
  // use full sprite cycles instead of the former rocking single images.
  for(const [i,points] of villageRoutes)
    if(!low&&s.levels[i]&&[1,4,5,6,7].includes(i)&&points.length>3)
      person('carroca',points,65*i,33,23)
  for(const id of workPhaseMotion.keys())if(!s.jobs.some(j=>j.id===id&&j.kind==='build'))workPhaseMotion.delete(id)
  for (const j of s.jobs) {
    if(j.kind!=='build'||(placement?.move&&placement.i===j.i))continue
    const [x,y]=buildingPosition(s,j.i)
    const w=s.layout?parcelWidth(j.i):100
    if(!onCamera(x,y,Math.max(100,w*.85)))continue
    animateConstruction(j,x,y,w,actorList)
    motionStats.build++
  }
  for (let i of [0, 1, 4, 7, 11])
    if (s.levels[i]&&!s.jobs.some(j=>j.kind==='build'&&j.i===i)) {
      const [x, y] = buildingPosition(s, i)
      const w = s.layout ? parcelWidth(i) : 100,
        id = site(i, s.levels[i]),
        tex = textures.get(id)
      smokeAt(x - w * 0.17, y - ((w * tex.height) / tex.width) * 0.57, i)
    }
  if (s.levels[0] >= 1) {
    torch(cx - 26, cy + 7, 1, night)
    torch(cx + 27, cy + 9, 2, night)
  }
  for (let i = 0; i < Math.min(5, s.army[0] + s.army[2]); i++) {
    const id = i >= s.army[0] ? 'cavalaria' : 'infantaria'
    if(id==='cavalaria')person(id,porch,30+i*19,29,15)
    else{const a=crowdPose(compileCrowdRoute(porch),90,i,time,low);actorList.push({...a,id:'pop_guarda',width:35})}
  }
  for (let a of actorList.sort((a, b) => a.y - b.y))
    spriteActor(a.id, a.x, a.y, a.width, a.mirror, a.offset, a.frame)
  if (!low) {
    // Distant birds fly in a loose formation across the valley.
    for (let k = 0; k < 5; k++) {
      const t = (time / 80 + k * 21) % 900,
        x = -450 + t,
        y = -380 + Math.sin(t / 100 + k * 0.7) * 32 + k * 13
      if (!onCamera(x, y, 20)) continue
      const flap = 3 * Math.sin(time / 85 + k)
      path('#34422db0', 1.3, x - 5, y + flap, x, y, x + 5, y + flap)
      motionStats.birds++
    }
    for (let k = 0; k < 23; k++) {
      const x = ((k * 107) % 550) - 275 + 18 * Math.sin(time / 1950 + k),
        y = 410 - ((time / 64 + k * 61) % 800)
      if (onCamera(x, y, 10))
        oval(
          'rgba(255,237,179,' + (0.12 + 0.17 * night + 0.08 * Math.sin(time / 800 + k)) + ')',
          x,
          y,
          1.2,
        )
    }
  }
}
let lightFilm = null,
  lightFilmKey = ''
function sceneLighting() {
  if (world || placement) return
  const night = phaseLight()
  g.save()
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  if (!low && cinematicLight) {
    g.fillStyle = 'rgba(18,34,62,' + night * 0.23 + ')'
    g.fillRect(0, 0, W, H)
    const x = ((time / 32) % (W * 2)) - W * 0.3,
      y = H * 0.3 + 40 * Math.sin(time / 8000),
      r = Math.max(W, H) * 0.59
    glow(x, y, r, '21,38,33', 0.105)
  }
  const key = W + ',' + H
  if (!lightFilm || lightFilmKey !== key) {
    lightFilm = document.createElement('canvas')
    lightFilm.width = Math.ceil(W / 2)
    lightFilm.height = Math.ceil(H / 2)
    lightFilmKey = key
    const ctx = lightFilm.getContext('2d')
    ctx.scale(0.5, 0.5)
    const haze = ctx.createLinearGradient(0, 0, W, H)
    haze.addColorStop(0, 'rgba(255,230,165,.085)')
    haze.addColorStop(0.55, 'rgba(255,230,165,0)')
    haze.addColorStop(1, 'rgba(15,33,21,.13)')
    ctx.fillStyle = haze
    ctx.fillRect(0, 0, W, H)
    const vignette = ctx.createRadialGradient(
      W * 0.48,
      H * 0.47,
      Math.min(W, H) * 0.34,
      W * 0.48,
      H * 0.47,
      Math.hypot(W, H) * 0.61,
    )
    vignette.addColorStop(0, '#00000000')
    vignette.addColorStop(1, '#101d1b56')
    ctx.fillStyle = vignette
    ctx.fillRect(0, 0, W, H)
  }
  g.globalAlpha = 1 - 0.35 * night
  g.drawImage(lightFilm, 0, 0, W, H)
  g.restore()
}
function newVisualEvent(old, next) {
  if (!old) return
  const completed = next.levels.map((l, i) => (l > old.levels[i] ? i : -1)).filter((i) => i >= 0)
  const now=performance.now()
  const removed=next.levels.map((l,i)=>l<old.levels[i]?i:-1).filter(i=>i>=0)
  for(const i of removed)visualBursts.push({kind:'demolished',i,pos:buildingPosition(old,i),cleared:!next.levels[i],t:now})
  if(removed.length)toast(removed.length===1?names[removed[0]]+' · demolição concluída':'Demolições concluídas')
  for(const j of old.jobs.filter(j=>j.kind==='build'&&!next.jobs.some(n=>n.id===j.id))){
    if(!j.demolition&&!old.levels[j.i]&&!next.levels[j.i])visualBursts.push({kind:'cleanup',i:j.i,pos:buildingPosition(old,j.i),cleared:true,t:now})
    if(j.demolition&&j.end<=next.t&&next.levels[j.i]===old.levels[j.i])toast('Demolição interrompida · requisitos alterados')
  }
  if(next.region.breach<old.region.breach&&next.levels[12])visualBursts.push({kind:'repair',i:12,t:now})
  if(next.region.breach>old.region.breach&&next.levels[12])visualBursts.push({kind:'damage',i:12,t:now})
  if (completed.length) {
    for (let i of completed) visualBursts.push({ kind: 'complete', i, t: performance.now() })
    toast(
      completed.length === 1
        ? names[completed[0]] + ' · obra concluída'
        : completed.length + ' obras concluídas',
    )
    sound([330, 440, 554, 659])
  }
}
function collectVisual(amounts) {
  for (let [k, n] of amounts.entries())
    if (n > 0) visualBursts.push({ kind: 'collect', i: [1, 5, 6, 7][k], value: n, t: performance.now() })
}
function drawBursts() {
  visualBursts = visualBursts.filter((b) => time - b.t < 2100)
  motionStats.bursts = visualBursts.length
  if (world || placement) return
  for (let b of visualBursts) {
    const f = sat((time - b.t) / 2100),
      [x, y] = b.pos||buildingPosition(s, b.i)
    if (!onCamera(x, y, 70)) continue
    g.save()
    g.globalAlpha = 1 - f
    if (b.kind === 'complete') {
      const rad = 15 + (1 - Math.pow(1 - f, 3)) * 65
      g.lineWidth = 2
      g.strokeStyle = '#ffe4a1'
      g.beginPath()
      g.ellipse(x, y - 6, rad, rad * 0.45, 0, 0, 2 * Math.PI)
      g.stroke()
      for (let k = 0; k < 14 && !low; k++) {
        let a = (k * Math.PI * 2) / 14
        oval('#ffe9a4', x + Math.cos(a) * rad, y - 10 + Math.sin(a) * rad * 0.45 - f * 25, 1.7)
      }
    } else if(['demolished','cleanup','repair','damage'].includes(b.kind)){
      // Cleared soil fades back to the existing terrain. Do not mask a new
      // structure if the plot was immediately reused.
      const occupied=s.levels.some((l,i)=>parcelActive(s,i)&&Math.hypot(...buildingPosition(s,i).map((v,k)=>v-[x,y][k]))<45)
      if(b.cleared&&!occupied)stamp('workfx_ground',x,y,parcelWidth(b.i)*.86)
      if(b.kind==='repair'&&!low){
        const pose=workerClip('hammer',time,.27,false)
        drawWorkerFrame(pose.id,pose.frame,x+parcelWidth(12)*.29,y+6,48)
      }
      if(!low)for(let k=0;k<3;k++){
        const w=parcelWidth(b.i)
        drawDustFrame((k*4+b.i)%16,x+(k-1)*w*.18,y-w*.10-f*w*.30,
          w*(.45+f*.60),Math.sin(f*Math.PI)*.71,k%2!==0)
      }
    } else stamp(materials[[1, 5, 6, 7].indexOf(b.i)], x - 22, y - 18 - f * 48, 19)
    g.font = 'bold 17px Georgia'
    g.textAlign = 'center'
    g.lineWidth = 3
    g.strokeStyle = '#203324'
    g.fillStyle = '#ffeab0'
    const title = b.kind === 'complete' ? '✓ Concluído' : b.kind==='demolished'?'Desmontagem concluída':b.kind==='cleanup'?'Terreno liberado':b.kind==='repair'?'Muralha reparada':b.kind==='damage'?'Muralha danificada':'+' + b.value
    g.strokeText(title, x, y - 26 - f * 48)
    g.fillText(title, x, y - 26 - f * 48)
    g.restore()
  }
}

function rainAmount() {
  if (low || !weatherEnabled) return 0
  const q = (((time - sceneBirth) % 210000) + 210000) % 210000
  return Math.min(sat((q - 155000) / 8000), sat((195000 - q) / 9000))
}
function drawWeather() {
  motionStats.rain = 0
  if (placement) return
  const amt = rainAmount()
  if (amt <= 0) return
  g.save()
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.fillStyle = 'rgba(35,55,70,' + amt * 0.15 + ')'
  g.fillRect(0, 0, W, H)
  const count = Math.min(140, Math.round((W * H) / 4200))
  g.lineWidth = 0.7
  for (let group = 0; group < 5; group++) {
    g.strokeStyle = 'rgba(196,224,233,' + amt * (0.15 + group * 0.05) + ')'
    g.beginPath()
    for (let i = group; i < count; i += 5) {
      const x = ((i * 137.5 + time * 0.072) % (W + 45)) - 20,
        y = ((i * 83.79 + time * (0.4 + (i % 3) * 0.04)) % (H + 30)) - 12
      g.moveTo(x, y)
      g.lineTo(x + 6, y + 16 + (i % 4) * 3)
      motionStats.rain++
    }
    g.stroke()
  }
  g.restore()
}
function kingdomRiverPoint(v) {
  return visualRiverPoint(v)
}
function kingdomWaterMotion() {
  if(low)return
  const [a,b]=visibleRiverRange(40)
  for(let k=a;k<=b;k++){
    const f=(time/(3700+(k%5)*340)+k*.618)%1,v=k+f
    if(Math.abs(v-Math.round(v/6)*6)<.65)continue
    const [x,y]=kingdomRiverPoint(v),[u,w]=kingdomRiverPoint(v+.10)
    if(!onCamera(x,y,20))continue
    // Small glints drifting within the water; no long uniform stripes.
    const len=Math.hypot(u-x,w-y)||1,nx=-(w-y)/len,ny=(u-x)/len
    const side=4*Math.sin(k*2.39),alpha=Math.sin(f*Math.PI)*.23
    path('rgba(201,239,226,'+alpha+')',.75,x+nx*side,y+ny*side,u+nx*(side+1),w+ny*(side+1))
  }
}

// Small ambient motions anchored to actual illustrated lakes and forests.
// Disabled by the existing reduced-motion option; never affects saved state.
function kingdomNatureMotion(){
  if(low||z<.18||!visibleNature.length)return
  const water=visibleNature.filter(f=>f.id==='lake_alpine'||f.id==='wetland_stream').slice(0,8)
  for(const f of water){
    const cy=f.y-f.w*.26
    for(let k=0;k<3;k++){
      const a=((time*.00023+k*.37+f.u*.11)%1),alpha=Math.sin(a*Math.PI)*.36
      const x=f.x-f.w*.19+k*f.w*.16+Math.sin(a*6.28)*6,y=cy+(k%2)*f.w*.07
      path('rgba(186,244,236,'+alpha+')',Math.max(1,1/z*.35),x-8,y,x+8,y)
    }
  }
  const peaks=visibleNature.filter(f=>f.level>=2||f.id==='forest_grove').slice(0,5)
  for(let i=0;i<peaks.length;i++){
    const f=peaks[i],period=(time*.000045+i*.23+f.u*.017)%1
    const x=f.x-f.w*.55+period*f.w*1.1,y=f.y-f.w*.64-Math.sin(period*Math.PI)*22
    const fold=3+Math.sin(time*.014+i)*2
    path('rgba(35,48,39,.52)',Math.max(.7,1/z*.25),x-8,y-fold,x,y,x+8,y-fold)
  }
}

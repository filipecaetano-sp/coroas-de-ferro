// Enquadramento inicial: castelo no terço de cima, praça, escadarias e primeiros bairros abaixo.
const TOWN_ZOOM=1,CITY_CAMERA=12
// O reino online e a campanha do aparelho são mundos diferentes: cada um guarda o próprio enquadramento.
const camChave=typeof onlineAtivo!=='undefined'&&onlineAtivo?'parcelCameraReino'+contaMarca:'parcelCamera'
function defaultCamera(){return [[-30,-400,TOWN_ZOOM],[...project(home),1]]}
function readCamera(){
  const fallback=defaultCamera()
  try{
    let c=JSON.parse(localStorage[camChave]||'null')
    if(!Array.isArray(c)||c.length!==2||!c.every(a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)))return fallback
    if(localStorage.parcelCameraRevision!==String(mapRevision)){
      const p=inverse(c[1][0],c[1][1])
      // O reino mudou de tamanho em volta da capital (512 → 768 → 384): a câmera continua sobre o mesmo lugar.
      const passo={2:mapaDesloca-192,3:-192}[localStorage.parcelCameraRevision]
      if(passo){const [x,y]=project([passo,passo]);c[1][0]+=x;c[1][1]+=y}
      else if(Math.abs(p[0]-64)+Math.abs(p[1]-64)<8)c[1]=[...project(capital),.25]
      else if(p.every(n=>n>=0&&n<128)){
        const [x,y]=project(legacyOffset);c[1][0]+=x;c[1][1]+=y
      }else c[1]=fallback[1]
    }
    // A planta mudou: um enquadramento gravado sobre a cidade antiga não vale mais.
    if(localStorage.cityCamera!==String(CITY_CAMERA))c[0]=fallback[0]
    c[0][2]=Math.max(.06,Math.min(4.5,c[0][2]))
    c[1][2]=Math.max(worldZoomMin,Math.min(worldZoomMax,c[1][2]))
    const [x,y]=clampRealmPoint(c[1][0],c[1][1])
    c[1][0]=x;c[1][1]=y
    return c
  }catch{return fallback}
}
function clampRealmPoint(x,y){
  return project([x/160+y/80,y/80-x/160].map(v=>Math.max(0,Math.min(size-1,v))))
}
// Até onde o centro da câmera do reino pode ir. A folga encolhe junto com o zoom e chega a zero com o reino inteiro na tela:
// afastar até o fim leva ao meio aos poucos, sem o salto que havia ao tocar no limite.
function camLimita(c){
  const [x,y]=clampRealmPoint(c[0],c[1]),[mx,my]=project([(size-1)/2,(size-1)/2]),k=Math.max(0,1-realmFitZoom()/c[2]),a=size*80*k,b=size*40*k
  c[0]=Math.max(mx-a,Math.min(mx+a,x));c[1]=Math.max(my-b,Math.min(my+b,y));return c
}
const cv = document.querySelector('#scene'),
  mapStatic=document.querySelector('#world-layer'),mapLabels=document.querySelector('#map-labels'),
  pi = Math.PI
const sceneContext=cv.getContext('2d'),mapContext=mapStatic.getContext('2d',{alpha:false}),labelContext=mapLabels.getContext('2d')
let g = sceneContext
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
let graphicMode=['auto','ultra','high','medium','eco'].includes(localStorage.graphics)?localStorage.graphics:'auto',adaptiveDpr=2
function graphicRatio(w,h){
  const ratio=graphicMode==='ultra'?2.5:graphicMode==='high'?2:graphicMode==='medium'?1.5:graphicMode==='eco'?1.25:adaptiveDpr
  const budget=graphicMode==='ultra'?3400000:graphicMode==='high'?2600000:graphicMode==='medium'?1300000:graphicMode==='eco'?950000:1650000
  return Math.max(.75,Math.min(devicePixelRatio||1,ratio,Math.sqrt(budget/Math.max(1,w*h))))
}
function setGraphicMode(mode){
  if(!['auto','ultra','high','medium','eco'].includes(mode))return
  graphicMode=mode;adaptiveDpr=2;vidaCorte=vidaAtraso=0;vidaEspera=120000;localStorage.graphics=mode;resize();render()
}
// Cena parada: uma tela opaca cobre o jogo inteiro (Central Administrativa). Os laços de desenho soltam o quadro em vez de girar à
// toa, e as camadas saem da composição por CSS (body.na-central). A partida, a conexão e os avisos continuam.
let cenaParada=false,cenaRedim=false
const cenaFila=new Set()
// Telas do jogo continuam recebendo dados e atualizando os relógios.
let cenaCoberta=false,cenaDigitando=false
// O Android redimensiona a WebView várias vezes enquanto o teclado desliza.
// Mantém o último quadro e aplica somente o tamanho final ao voltar ao jogo.
function cenaTeclado(ativo){
  if(cenaDigitando===ativo)return
  cenaDigitando=ativo
  if(!ativo&&!cenaParada&&!cenaCoberta)retomaCena()
}
const cenaEspera=f=>(cenaParada||((cenaCoberta||cenaDigitando)&&f===draw))&&!!cenaFila.add(f)
function cobreCena(sim){
  if(cenaCoberta===sim)return
  cenaCoberta=sim
  if(!sim&&!cenaParada)retomaCena()
}
function cenaPausa(sim){
  if(cenaParada===sim)return
  cenaParada=sim;document.body.classList.toggle('na-central',sim)
  if(!sim&&!cenaCoberta)retomaCena()
}
function retomaCena(){
  if(cenaRedim){cenaRedim=false;resize()}
  lastHud='';if(s)hud()
  for(const f of cenaFila)requestAnimationFrame(f)
  cenaFila.clear()
}
function resize() {
  // Com a cena coberta (o teclado abriu, por exemplo), refazer as telas da cidade espera ela voltar.
  if(cenaParada||cenaCoberta||cenaDigitando){cenaRedim=true;return}
  W = innerWidth
  H = innerHeight
  dpr=graphicRatio(W,H)
  const w=Math.max(1,Math.round(W*dpr)),h=Math.max(1,Math.round(H*dpr))
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;mapLabels.width=w;mapLabels.height=h}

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
// Identidade de cada reino no mapa: estandarte fincado ao lado da cidade ou da coluna e brasão na etiqueta.
function mapaEstandarte(b,x,y,w){
  if(!b||z<.16)return
  const im=estandarteTela(brasaoDe(s,b),z*w>90?128:72),h=w*.62
  if(!im)return
  rect('#4a3018',x-1.1,y-h*1.02,2.2,h*1.02);g.drawImage(im,x-h*.5,y-h*1.16,h,h)
  const vivo=visualVe(b).estandarte;if(vivo&&z>=.24)visualEstandarte(vivo,x-h*.5,y-h*1.16,h,time,b.seat||0)
}
const mapaBrasao=b=>b&&brasaoTela(brasaoDe(s,b),72)||'medal_city'
// Aerial meadow material with a seamless fine-scale texture plus distant relief.
let reliefTerrain=null,grassDetail=null
const terrainPatterns=new WeakMap()
function landscape(){
  if(reliefTerrain)return
  reliefTerrain=textures.get('realm_relief')
  grassDetail=textures.get('realm_ground')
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
let overlay = [],
  z
function screen(x, y) {
  let [cx, cy] = cams[world]
  return [W / 2 + (x - cx) * z, H / 2 + (y - cy) * z]
}
let visibleNature=[],realmBaking=false,realmBakedMarkers=[],realmBlockers=[],realmBlockerKey='',realmBlockerAt=0
// Casa do terreno sem dono nem nome, calculada na primeira vez que aparece e lembrada em um byte.
let realmTileBytes=null
function realmTile(p){
  realmTileBytes??=new Uint8Array(size*size)
  const i=p[0]*size+p[1];let code=realmTileBytes[i]
  if(!code){const t=tile(p);code=(t.k+2)|(t.l<<4)|(t.marco?128:0);realmTileBytes[i]=code}
  const k=(code&15)-2,l=code>>4&7
  // Player and AI names may change; query live domain for these targets.
  if(k===-1||k===8)return town(s,p)?tile(p):{k:7,l:0,name:'Terreno livre'}
  if(k===6||k===9||code&128)return tile(p)
  return {k,l,name:['Floresta','Plantação de trigo','Pedreira','Mina de ferro','Acampamento','Fortaleza'][k]||'Terreno livre'}
}

const natureGrid=new Map(),natureEntries=[]
function natureForView(cx,cy,r,b,strategic=false){
  setoresVista(cx,cy,r,b)
  const far=z<.045,veryFar=z<.014,regions=new Set(),list=[],hits=new Set()
  // A full-world overview reads the compact array once. At normal zoom the
  // spatial index touches only the features inside nearby grid buckets.
  const gridArea=(Math.ceil(r/640)*2+1)*(Math.ceil(b/640)*2+1)
  let candidates=natureEntries
  if(gridArea<1200){
    for(let i=Math.floor((cx-r-650)/640);i<=Math.floor((cx+r+650)/640);i++)
      for(let j=Math.floor((cy-b-650)/640);j<=Math.floor((cy+b+650)/640);j++)
        for(const f of natureGrid.get(i+','+j)||[])hits.add(f)
    candidates=Array.from(hits)
  }
  for(const f of candidates){
    const {u,v,id,w,level,x,y}=f
    if(Math.abs(x-cx)>r+w*.65||y<cy-b-40||y-w*.85>cy+b)continue
    if(strategic&&far){
      if(veryFar&&(level<3||z<.0055&&f.index%2))continue // reino inteiro na tela: cada serra mede um ou dois pontos
      if(!veryFar&&level<2&&id!=='lake_alpine'&&id!=='forest_grove')continue
      const key=Math.floor(u/(veryFar?26:12))+','+Math.floor(v/(veryFar?26:12))
      if(regions.has(key))continue
      regions.add(key)
    }
    list.push({...f,w:far?Math.max(w,Math.min(w*(veryFar?2.6:1.8),(veryFar?8:6)/z)):w})
  }
  // Setores abrem em qualquer ordem: a pintura segue a profundidade, não a chegada.
  return list.sort((a,b)=>a.y-b.y||a.x-b.x)
}
function natureAt(x,y){
  setoresVista(x,y,0,0)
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
// O traçado das estradas é gerado na montagem e entra no índice por setor (setores.js): nem a tela nem o zoom calculam caminho.
const roadIndex=new Map(),roadEntries=[],roadPropIndex=new Map(),roadNodes=new Set()
const roadWidths=[7.4,13.4,19.6]
function roadBucket(x,y){return Math.floor(x/640)+','+Math.floor(y/640)}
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
  return [...governors(s).filter(b=>noMapa(b)&&!knownCastleSeats.includes(String(b.base))).map(b=>({p:b.base,level:b.levels[0],name:b.cityName||'Castelo',gov:b})),...previewCastles().map(c=>({...c,test:true,name:'Castelo de teste'}))]
}
function segmentRect(a,b,r){
  let lo=0,hi=1
  for(let i=0;i<2;i++){const d=b[i]-a[i];if(Math.abs(d)<1e-8){if(a[i]<r[i]||a[i]>r[i+2])return false;continue}
    lo=Math.max(lo,Math.min((r[i]-a[i])/d,(r[i+2]-a[i])/d));hi=Math.min(hi,Math.max((r[i]-a[i])/d,(r[i+2]-a[i])/d));if(lo>hi)return false}
  return true
}
function staticRoadSegments(x,y,radius=120){
  setoresVista(x,y,radius,radius)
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
  const [x,y]=project(p),boxes=[],index=new Map(),key=(x,y)=>Math.floor(x/240)+','+Math.floor(y/240)
  setoresVista(x,y,radius*160,radius*80)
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
    add(a-w*.46-10,b-w*.32-10,a+w*.46+10,b+33)
  }
  for(const o of others)if(!same(o,p)){const [a,b]=project(o);if(Math.abs(a-x)<radius*160+150&&Math.abs(b-y)<radius*80+150)add(a-62,b-80,a+62,b+30)}
  function clear(a,b){
    for(const [x,y] of [a,b]){const u=x/160+y/80,v=y/80-x/160;if(u<0||v<0||u>size-1||v>size-1)return false}
    for(let i=Math.floor(Math.min(a[0],b[0])/240);i<=Math.floor(Math.max(a[0],b[0])/240);i++)for(let j=Math.floor(Math.min(a[1],b[1])/240);j<=Math.floor(Math.max(a[1],b[1])/240);j++)
      for(const r of index.get(i+','+j)||[])if(segmentRect(a,b,r))return false
    return true
  }
  return {boxes,clear,add}
}
function castleRoadPlan(p,others=[],placement=false){
  if(!inRealm(p)||capitalDistrict(p))return {error:'Escolha um terreno fora da área protegida.'}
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
  const N=size*2-1,uid=(u,v)=>u*N+v,pt=i=>project([Math.floor(i/N)/2,(i%N)/2])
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
        const uu=u+du,vv=v+dv;if(uu<0||uu>=N||vv<0||vv>=N||Math.abs(uu-u0)>28||Math.abs(vv-v0)>28)continue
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
    const id=castle(c.level),w=98,h=c.test?stamp(id,x,y+19,w):casteloNoMapa(governors(s).find(b=>same(b.base,c.p))||s,id,x,y+19,w),open=c.test?()=>devCastleInfo(c.p):()=>same(c.p,s.base)?switchMap(0):cityTarget(c.p)
    hitSprites.push([...screen(x,y+19),w*z,h*z,id,open])
    if(z>=.16){const [u,v]=screen(x,y+26);markers.push({u,v,open,style:c.test?'mine':'enemy',title:c.name,priority:3,badgeArt:'medal_city',level:c.level})}
  }
}
function roadsForView(cx,cy,r,b,minType){
  setoresVista(cx,cy,r,b)
  const l=Math.floor((cx-r)/640),t=Math.floor((cy-b)/640),right=Math.floor((cx+r)/640),bottom=Math.floor((cy+b)/640)
  const extra=syncCastleRoads().filter(f=>f.type>=minType&&f.p.some((v,i)=>i>=2&&i%2===0&&Math.min(v,f.p[i-2])<=cx+r&&Math.max(v,f.p[i-2])>=cx-r&&Math.min(f.p[i+1],f.p[i-1])<=cy+b&&Math.max(f.p[i+1],f.p[i-1])>=cy-b))
  if((right-l+1)*(bottom-t+1)>1800)return roadEntries.filter(f=>f.type>=minType).concat(extra)
  const found=new Set()
  for(let x=l;x<=right;x++)for(let y=t;y<=bottom;y++)for(const f of roadIndex.get(x+','+y)||[])if(f.type>=minType)found.add(f)
  return Array.from(found).concat(extra)
}
function roadAt(x,y,pad=23){
  setoresVista(x,y,0,0)
  for(const {type,p} of [...(roadIndex.get(roadBucket(x,y))||[]),...castleRoadEntries])for(let i=2;i<p.length;i+=2){
    const ax=p[i-2],ay=p[i-1],dx=p[i]-ax,dy=p[i+1]-ay,d=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)))
    if(Math.hypot(x-ax-d*dx,y-ay-d*dy)<pad+roadWidths[type]/2)return true
  }
  return false
}
function strokeRoads(list,type,color,width){
  g.beginPath()
  for(const f of list){
    if(f.type!==type)continue
    const p=roadShape(f).p;g.moveTo(p[0],p[1])
    for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1])
  }
  g.lineCap='round';g.lineJoin='round';g.lineWidth=width;g.strokeStyle=color;g.stroke()
}
// Largura visual da terra batida (inclui a borda irregular) por categoria.
const trailWidths=[11.5,17,23]
// Traçado desenhado: reamostrado, com cantos suavizados e leve sinuosidade.
// O desvio depende só da posição no mundo, então junções continuam unidas.
// A lógica do jogo (roadAt, marchas) segue usando o traçado original.
const roadShapes=new WeakMap()
function roadShape(f){
  let sh=roadShapes.get(f);if(sh)return sh
  const src=f.p,pts=[[src[0],src[1]]],fixed=new Set()
  for(let i=2;i<src.length;i+=2){
    const ax=src[i-2],ay=src[i-1],n=Math.max(1,Math.ceil(Math.hypot(src[i]-ax,src[i+1]-ay)/17))
    for(let k=1;k<=n;k++)pts.push([ax+(src[i]-ax)*k/n,ay+(src[i+1]-ay)*k/n])
    // Pontos onde outra estrada começa ou termina não se movem na suavização.
    if(roadNodes.has(src[i]+','+src[i+1]))fixed.add(pts.length-1)
  }
  for(let pass=0;pass<6;pass++){
    let [px,py]=pts[0]
    for(let i=1;i<pts.length-1;i++){
      const [x,y]=pts[i],nx=pts[i+1];if(!fixed.has(i))pts[i]=[(px+2*x+nx[0])/4,(py+2*y+nx[1])/4];px=x;py=y
    }
  }
  const p=[],box=[Infinity,Infinity,-Infinity,-Infinity]
  for(const [x,y] of pts){
    const u=x+3*Math.sin(y/41+x/97)+1.2*Math.sin(y/17),v=y+2.4*Math.sin(x/53-y/89)+.9*Math.sin(x/21)
    p.push(u,v);box[0]=Math.min(box[0],u);box[1]=Math.min(box[1],v);box[2]=Math.max(box[2],u);box[3]=Math.max(box[3],v)
  }
  sh={p,box};roadShapes.set(f,sh);return sh
}
// Traçado da fita sem os pontos que ninguém distingue: trechos seguidos viram um só enquanto a curva se afasta menos de `folga` da corda.
// De longe a repintura caía de milhares de fatias de poucos pixels, metade do custo do chão, para uma fração delas.
const roadCordas=new Map([.4,.8,1.3].map(v=>[v,new WeakMap()]))
function roadCorda(f){
  const folga=z<.3?1.3:z<.6?.8:.4,guarda=roadCordas.get(folga);let q=guarda.get(f);if(q)return q
  const {p}=roadShape(f);q=[p[0],p[1]]
  for(let a=0,b=2;b<p.length;b+=2){
    const c=b+2,dx=p[c]-p[a],dy=p[c+1]-p[a+1],len=Math.hypot(dx,dy)
    let reta=c<p.length&&len<140
    for(let i=a+2;reta&&i<c;i+=2)reta=Math.abs((p[i]-p[a])*dy-(p[i+1]-p[a+1])*dx)<=folga*len
    if(!reta){q.push(p[b],p[b+1]);a=b}
  }
  guarda.set(f,q);return q
}
// Fita texturizada: fatias da textura acompanham o comprimento da estrada.
function ribbonRoad(f,img,width,view){
  const {box}=roadShape(f)
  if(box[2]<view[0]||box[0]>view[2]||box[3]<view[1]||box[1]>view[3])return
  const p=roadCorda(f),tw=img.width,th=img.height,scale=width/th*1.35,seed=Math.abs(Math.round(f.p[0]*7+f.p[1]*13))
  let sx=seed%tw
  const flip=seed&1?-1:1
  for(let i=2;i<p.length;i+=2){
    const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y,len=Math.hypot(dx,dy)
    if(len<.01)continue
    const src=len/scale
    if(Math.max(x,p[i])>=view[0]&&Math.min(x,p[i])<=view[2]&&Math.max(y,p[i+1])>=view[1]&&Math.min(y,p[i+1])<=view[3]){
      const cos=dx/len,sin=dy/len,ext=width*.09
      g.save();g.transform(cos,sin,-sin*flip,cos*flip,x,y)
      for(let done=0,at=sx;done<src-.01;){
        const take=Math.min(src-done,tw-at),x0=done*scale
        g.drawImage(img,at,0,take,th,x0-ext,-width/2,take*scale+2*ext,width)
        done+=take;at=0
      }
      g.restore()
    }
    sx=(sx+src)%tw
  }
}
function roadTexture(id){return typeof textures!=='undefined'?textures.get(z<.6?id+'_mip':id):null}
function drawRoadNodes(list,view){
  const img=roadTexture('realm_trail_node');if(!img)return
  const nodes=new Map()
  for(const f of list){
    const {p}=roadShape(f),w=trailWidths[f.type]
    for(const i of [0,p.length-2]){
      const x=p[i],y=p[i+1];if(x<view[0]||x>view[2]||y<view[1]||y>view[3])continue
      const k=Math.round(x/6)+','+Math.round(y/6);if(!nodes.has(k)||nodes.get(k)[2]<w)nodes.set(k,[x,y,w])
    }
  }
  for(const [x,y,w] of nodes.values())g.drawImage(img,x-w*.8,y-w*.56,w*1.6,w*1.12)
}
function drawRoadNetwork(cx,cy,r,b,overview=false){
  // At distant zoom preserve recognizable main arteries without a dense web.
  if(overview&&z<.018)return
  const minType=overview?(z<.05?1:0):0,list=roadsForView(cx,cy,r,b,minType)
  const trail=roadTexture('realm_trail'),core=roadTexture('realm_trail_core')
  if(overview||z<.2||!trail||!core){
    // De longe: um traço de terra com orla suave, sem custo por fatia.
    for(let type=minType;type<3;type++){
      const w=Math.max(trailWidths[type]*.78,[.55,.8,1.25][type]/z)
      strokeRoads(list,type,['rgba(92,88,52,.16)','rgba(92,86,52,.22)','rgba(92,84,52,.28)'][type],w*1.6)
      strokeRoads(list,type,['rgba(152,125,82,.50)','rgba(164,134,89,.72)','rgba(176,144,96,.88)'][type],w)
    }
    if(overview)return
  }else{
    const view=[cx-r-40,cy-b-40,cx+r+40,cy+b+40]
    // Orla de terra pisada sobre a grama, depois as fitas e por último o
    // miolo, que funde cruzamentos e bifurcações sem bordas sobrepostas.
    for(let type=minType;type<3;type++)strokeRoads(list,type,'rgba(84,82,44,.13)',trailWidths[type]*1.45)
    for(let type=minType;type<3;type++)strokeRoads(list,type,'rgba(126,104,62,.20)',trailWidths[type]*1.08)
    for(let type=minType;type<3;type++)for(const f of list)if(f.type===type)ribbonRoad(f,trail,trailWidths[type],view)
    drawRoadNodes(list,view)
    for(let type=minType;type<3;type++)for(const f of list)if(f.type===type)ribbonRoad(f,core,trailWidths[type],view)
  }
}
function drawRoadProps(cx,cy,r,b){
  if(z<.48)return
  setoresVista(cx,cy,r,b)
  for(let x=Math.floor((cx-r)/640);x<=Math.floor((cx+r)/640);x++)for(let y=Math.floor((cy-b)/640);y<=Math.floor((cy+b)/640);y++)
    for(const [id,px,py,w] of roadPropIndex.get(x+','+y)||[])if(Math.abs(px-cx)<r&&Math.abs(py-cy)<b&&!nearNewCastle(px,py)&&!castleRoadEntries.some(f=>{for(let i=2;i<f.p.length;i+=2)if(segmentRect(f.p.slice(i-2,i),f.p.slice(i,i+2),[px-w/2-7,py-w/3-7,px+w/2+7,py+10]))return true;return false}))stamp(id,px,py,w)
}
// A cor e as margens pertencem à jazida, antes da estrada e da copa. Quatro pequenas
// manchas reutilizáveis, sem gradientes por célula e sem desenhar fora da vista próxima.
const leitosColeta=[]
function leitoColeta(k){
  if(leitosColeta[k])return leitosColeta[k]
  const a=document.createElement('canvas');a.width=192;a.height=96
  const c=a.getContext('2d'),tom=['29,58,29','173,121,40','137,127,101','72,57,45'][k]
  c.translate(96,48);c.scale(1,.5)
  const q=c.createRadialGradient(0,0,8,0,0,93)
  for(const [x,f] of [[0,.72],[.42,.55],[.72,.21],[1,0]])q.addColorStop(x,'rgba('+tom+','+f+')')
  c.fillStyle=q;c.fillRect(-96,-96,192,192)
  if(k===1){
    // Sulcos isométricos nas franjas do campo.
    c.lineWidth=2.3
    for(let i=-3;i<=3;i++){
      const u=i*6
      c.strokeStyle='rgba(102,66,17,.42)';c.beginPath();c.moveTo(u-42,u+42);c.lineTo(u+42,u-42);c.stroke()
      c.strokeStyle='rgba(247,199,84,.54)';c.beginPath();c.moveTo(u-40,u+44);c.lineTo(u+44,u-40);c.stroke()
    }
  }
  leitosColeta[k]=a;return a
}
const margensColeta=[['sub_bosque','samambaias'],['capim_baixo','trevo_flor_amarela'],['piso_rochoso','rochas_plana'],['solo_gasto','pedras_musgo']]
function soloDosPontos(itens){
  if(z<.24)return
  for(const {k,x,y,h,l,empty} of itens){
    if(!(k>=0&&k<4))continue
    const w=138+l*11,u=x+h%19-9,v=y+((h>>>13)%11)-5
    g.drawImage(leitoColeta(k),u-w/2,v-w*.23,w,w*.5)
    if(z<.42||empty)continue
    const lado=h&1?1:-1
    stamp('terrain_'+margensColeta[k][0],u+lado*33,v+17,66,!!(h&2),.75)
    stamp('terrain_'+margensColeta[k][1],u-lado*34,v+4,45,!!(h&4),.84)
  }
}
function kingdom() {
  let [cx,cy]=cams[1],r=W/2/z+200,b=H/2/z+240
  const corners=[inverse(cx-r,cy-b),inverse(cx+r,cy-b),inverse(cx-r,cy+b),inverse(cx+r,cy+b)]
  const range=k=>[Math.max(0,Math.min(...corners.map(c=>c[k]))),Math.min(size-1,Math.max(...corners.map(c=>c[k])))]
  const [x0,x1]=range(0),[y0,y1]=range(1)
  if(z<.13||(x1-x0+1)*(y1-y0+1)>(realmBaking?22000:12500))return kingdomOverview()
  grass()
  provinciaChao(cx,cy,r,b)
  pintaDominios()
  const items=[],markers=[],criaturas=typeof cacaParaPintar==='function'?cacaParaPintar(x0,y0,x1,y1):[],covas=new Set(criaturas.map(m=>String(m.p)))
  if(z>=.18)for(const c of covisVencidos(x0,y0,x1,y1)){const [x,y]=cacaPe(c);if(Math.abs(x-cx)<=r+120&&Math.abs(y-cy)<=b+160)items.push({x,y,resto:c})}
  for(const m of criaturas){const [x,y]=cacaPe(m);if(Math.abs(x-cx)<=r+120&&Math.abs(y-cy)<=b+160)items.push({x,y,m})}
  const ocupados=new Map()
  for(const b of governors(s))for(const j of b.jobs)if(j.kind==='hold'&&j.action==='gather')ocupados.set(String(j.p),b)
  // Strict realm bounds, no out-of-range chunks, no scenery in the protected district.
  for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){
    const p=[x,y],[u,v]=project(p)
    if(Math.abs(u-cx)>r||Math.abs(v-cy)>b||capitalDistrict(p))continue
    const {k,l,name}=realmTile(p),h=terrainHash(x,y),empty=k<4?k>=0&&nodeStock(s,p,s.t)<50&&!ocupados.has(String(p)):k!==5&&s.used[p]>s.t
    if(k===6||k===9||k===7&&covas.has(x+','+y))continue
    items.push({x:u,y:v,p,k,l,name,h,empty})
  }
  soloDosPontos(items)
  drawRoadNetwork(cx,cy,r,b)
  provinciaDivisas(cx,cy,r,b)
  const features=natureForView(cx,cy,r,b)
  drawNature(features)
  drawRoadProps(cx,cy,r,b)
  items
    .sort((a, b) => a.y - b.y)
    .forEach(({ x, y, p, k, l, name, h, empty, m, resto }) => {
      if(m){cacaPinta(m,x,y);return}
      if(resto){covilVencidoPinta(resto,x,y);return}
      if(k>=0&&k<=4){x+=(h%19)-9;y+=((h>>>13)%11)-5}
      let [u,v]=screen(x,y+23)
      if (empty) {
        // Depleted fields and mines retain their resource identity; ruins
        // represent only a cleared hostile camp.
        if(k>=0&&k<4){g.save();g.globalAlpha=.48;place(worldArt(k,1),x,y+13,57);g.restore()}
        else place('map_ruins',x,y+13,67)
        return
      }
      if (k === 7) {
        const marco=marcoEm(...p);if(marco){marcoPinta(marco,x,y);if(z>=.3)markers.push({u,v,open:()=>marcoUI(marco),style:'plain',title:marco.nome,badgeArt:null,level:null,priority:marco.sede?3:1,nome:true});return}
        if(!roadAt(x,y)&&!natureAt(x,y)&&!nearNewCastle(x,y)){
          if(h%7<(z<.24?1:2))place(h%8===0?'map_rock':h%7===0?'prop_bush':h%3===0?'carvalho':'pinheiros',x,y+8,31+(h%36))
          else if(z>=.34&&h%11<3||z>=.18&&h%11===0)groundDecor(x,y,h)
        }
        return
      }
      let id = worldArt(k,l),
        w = [78, 72, 73, 75, 92, 96, 128][k],
        style = 'plain'
      if(k>=0&&k<4){
        // Um entreposto nos veios ricos. A mesma variante permanece durante gestos e recargas.
        const oficina=l>=2&&(h>>>5)%5<Math.min(3,l-1)
        if(oficina)id='map_'+['wood','food','stone','iron'][k]+'_4'
        w=Math.round(w*(.91+.043*Math.min(6,l)))+(oficina?8:0)
        const b=ocupados.get(String(p))
        if(b){
          style=b===s?'mine':allied(s,b)?'ally':'enemy'
          name+=(b===s?' · Coleta':style==='ally'?' · Aliado':' · Ocupado')
        }
      }
      if (k === -1 || k === 8) {
        let t = town(s,p),me=t===s
        if(!t)return
        id = castle(t.levels[0])
        w = me ? 140 : 98
        style = me ? 'mine' : allied(s, t) ? 'ally' : 'enemy'
        name = me ? s.cityName || 'Valedouro' : (allied(s, t) ? '◆ ' : '⚔ ') + (t.cityName||lordOf(t))
      }
      if (k === 5) {
        let t = owner(s, p)
        name = t === s ? '⚑ Meu forte' : 'Forte'
        style = t === s ? 'mine' : t && allied(s, t) ? 'ally' : 'enemy'
        if (t === s) id = 'castelo_m9'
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
      let height = k===-1||k===8 ? casteloNoMapa(town(s,p),id,x,y+19,w) : ACAMPA_ARTE[id] ? acampamentoPinta(id,x,y+19,w,p) : place(id, x, y + 19, w)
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
          tinta:k===8||k===-1?tintaMapa(town(s,p)):null,title: name + (k >= 0 && k !== 8 ? ' ' + l : ''),badgeArt:k===-1||k===8?mapaBrasao(town(s,p)):k===5?'medal_target':k===4?'medal_army':null,level:k===-1||k===8?town(s,p)?.levels[0]:l,
          priority: k === -1 ? 4 : same(first, p) ? 3 : style === 'mine' ? 2 : k >= 4 ? 1 : 0,
        })
    })
  drawNewCastles(markers,cx,cy,r,b)
  drawImperialCapital(markers,cx,cy,r,b)
  pintaTorres(markers)
  paintKingdomLabels(markers)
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
  provinciaChao(cx,cy,r,b)
  pintaDominios()
  drawRoadNetwork(cx,cy,r,b,true)
  drawNature(natureForView(cx,cy,r,b,true))
  provinciaDivisas(cx,cy,r,b)
  if(z>=.02)for(const m of MARCOS)if(m.sede){const [x,y]=project(m.p);if(Math.abs(x-cx)<r&&Math.abs(y-cy)<b)marcoPinta(m,x,y)}
  // Strategic zoom retains a sparse set of actual resource/camp silhouettes;
  // no random fake targets or full-detail scan of the whole realm.
  if(z>=.055){
    const cs=[inverse(cx-r,cy-b),inverse(cx+r,cy-b),inverse(cx-r,cy+b),inverse(cx+r,cy+b)]
    const step=Math.max(3,Math.ceil(.29/z))
    const span=k=>[Math.max(0,Math.ceil(Math.min(...cs.map(p=>p[k]))/step)*step),Math.min(size-1,Math.max(...cs.map(p=>p[k])))]
    const [x0,x1]=span(0),[y0,y1]=span(1)
    for(let u=x0;u<=x1;u+=step)for(let v=y0;v<=y1;v+=step){
      const [x,y]=project([u,v])
      if(Math.abs(x-cx)>r||Math.abs(y-cy)>b||capitalDistrict([u,v]))continue
      const {k,l}=realmTile([u,v])
      if(k<0||k>4||k===4&&s.used[[u,v]]>s.t)continue
      const w=Math.max(72,Math.min(104,5/z))
      stamp(worldArt(k,l),x,y+13,w)
    }
  }
  const markers=[]
  for(const gov of governors(s)){
    const [x,y]=project(gov.base)
    if(Math.abs(x-cx)>r||Math.abs(y-cy)>b)continue
    const me=gov===s,style=me?'mine':allied(s,gov)?'ally':'enemy',ink=me?'#ffdc74':style==='ally'?'#7cdbdb':'#dc8268'
    if(z>=.06){const id=castle(gov.levels[0]),w=me?140:98,h=casteloNoMapa(gov,id,x,y+19,w);hitSprites.push([...screen(x,y+19),w*z,h*z,id,()=>target(gov.base)])}
    else oval(ink,x,y,Math.max(3/z,60),Math.max(2/z,30))
    if(me||z>=.065){const [u,v]=screen(x,y+Math.max(30,8/z));markers.push({u,v,open:()=>target(gov.base),style,tinta:tintaMapa(gov),title:me?s.cityName||'Valedouro':gov.cityName||lordOf(gov),priority:me?4:2,badgeArt:mapaBrasao(gov),level:gov.levels[0]})}
  }
  for(const gov of governors(s))for(const fort of gov.estates.lands){
    const [x,y]=project(fort.p)
    if(capitalDistrict(fort.p)||Math.abs(x-cx)>r||Math.abs(y-cy)>b)continue
    const ink=gov===s?'#efce70':allied(s,gov)?'#80d8cc':'#a77151'
    if(z>=.045)poly(ink,x-40,y,x,y-24,x+40,y,x,y+24)
    else if(gov===s)oval(ink,x,y,2/z,1.5/z)
  }
  chefesNoPanorama(markers,cx,cy,r,b)
  drawNewCastles(markers,cx,cy,r,b,true)
  drawImperialCapital(markers,cx,cy,r,b)
  pintaTorres(markers)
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
  const blockers=realmBlockers,longe=z<.03,nomes=typeof provinciaCaixas==='function'?provinciaCaixas(cams[1][0],cams[1][1],z):[]
  markers
    .sort((a, b) => b.priority - a.priority)
    .forEach(({ u, v, open, title, style,badgeArt,level,nome,tinta }) => {
      // Com o reino inteiro na tela ficam só os símbolos, e nenhum deles sobre o nome de uma província.
      const namesVisible=!longe&&(nome||localStorage.iconLabels==='1'),showIcon=!namesVisible&&!!badgeArt
      const display=longe?'':namesVisible?title:level==null?'':String(level),lado=longe?20:28
      const n=nomes.find(([a,b,w,h])=>Math.abs(u-a)<w/2+lado*.4&&Math.abs(v-b)<h/2+lado*.4);if(n)v=n[1]+n[3]/2+lado*.55
      let width=namesVisible?title.length*(z<.8?6.8:7.7)+19:showIcon?(display?45:lado):24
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
      if (occupied.some(([a, b, w]) => Math.abs(u - a) < (width + w) / 2 && Math.abs(v - b) < (longe?15:24))) return
      occupied.push([u, v, width])
      overlay.push(() => {
        if(namesVisible){const w=banner(u,v,title,style,z<.8?11:12,tinta);hitLabels.push([u,v,w,open]);return}
        const medal=showIcon&&(typeof badgeArt==='string'?textures.get(badgeArt):badgeArt)
        if(display){
          const x=u+(medal?9:0),w=banner(x,v,display,style,11)
          if(medal)g.drawImage(medal,u-width/2-1,v-13,26,26)
          hitLabels.push([u,v,width,open])
        }else if(medal){g.drawImage(medal,u-lado/2,v-lado/2,lado,lado);hitLabels.push([u,v,30,open])}
      })
    })
}

// Uma superfície por torre no fundo em cache do reino.
function tintaMapa(b){return b?.region.tinta&&b.region.clan>=0?corDaCasa(allianceOf(s,b.region.clan)):null}
function pintaDominios(){
  const r=conselhoCfg.raio+.5
  for(const {a,o} of torresCasa(s)){
    if(o.fim>s.t)continue
    const [x,y]=o.p,cor=corDaCasa(a)
    g.save();g.beginPath()
    for(const [u,v] of [[-r,-r],[r,-r],[r,r],[-r,r]])g.lineTo(...project([x+u,y+v]))
    g.closePath();g.fillStyle=cor+'38';g.fill();g.strokeStyle=cor+'cc';g.lineWidth=1.6/z;g.stroke();g.restore()
  }
}
function pintaTorres(markers){
  for(const {a,o} of torresCasa(s)){
    const [x,y]=project(o.p),[u,v]=screen(x,y),tam=Math.min(146,Math.max(62,39/z))
    if(u< -80||v< -80||u>W+80||v>H+100)continue
    g.save();g.fillStyle=corDaCasa(a);g.beginPath();g.ellipse(x,y,tam*.38,tam*.17,0,0,Math.PI*2);g.fill()
    const img=textures.get('paragem_torre')
    if(o.fim>s.t)g.globalAlpha=.65
    if(img)g.drawImage(img,x-tam*.34,y-tam*.88,tam*.68,tam)
    g.restore()
    markers.push({u,v:v+12,open:()=>casaPosto(o.p),style:'mine',title:'['+a.tag+'] '+(o.fim>s.t?'Obra':'Torre'),nome:true,tinta:corDaCasa(a),priority:5,badgeArt:'medal_city'})
  }
}

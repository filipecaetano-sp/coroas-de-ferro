// Realm renderer: a bounded, overscanned static scene cache plus an independent
// transparent dynamic layer. Camera gestures reproject the cached bitmap;
// only newly exposed land, appreciable zoom changes or game-state changes
// rebuild the expensive terrain/sprite scene. No giant world-sized canvas.
let realmCache=null,realmViewKey='',realmContentState=null,realmContentKey='',realmContentVersion=-1,realmContentTime=-1
let realmDevEpoch=-1
let realmCameraAt=0,realmCameraKey='',realmDynamicAt=0,realmOverlayDirty=true,realmWasVisible=false,realmOverlayVisible=false,realmUploadedBake=-1
const realmMetrics={bakes:0,reuses:0,presents:0,overlayFrames:0,bakeMs:0,lastBakeMs:0,cachePixels:0}
function realmSurface(w,h){
  // Modern Android WebView uses OffscreenCanvas when available. A normal
  // detached canvas is the fully functional fallback, not a second engine.
  try{if(typeof OffscreenCanvas==='function'){const c=new OffscreenCanvas(w,h);if(c.getContext('2d',{alpha:false}))return c}}catch{}
  const c=document.createElement('canvas');c.width=w;c.height=h;return c
}
function realmContentSignature(){
  if(realmContentState===s&&realmContentVersion===s.v&&realmContentTime===s.t&&realmDevEpoch===devMapEpoch)return realmContentKey
  realmContentState=s;realmContentVersion=s.v;realmContentTime=s.t;realmDevEpoch=devMapEpoch
  realmContentKey=[
    devMapEpoch,s.cityName,brasaoChave(brasaoDe(s,s)),s.base,typeof peerName==='undefined'?'':peerName,s.region.clan,capitalWarOpen(s),s.cup.owner,
    ...governors(s).map(b=>[b.base,b.region.clan,b.region.shield>s.t,b.levels[0],b.estates.lands.map(d=>d.p.join('_')).join('-')]),
    ...Object.keys(s.used).filter(k=>s.used[k]>s.t).sort(),'c',typeof cacaAssina==='function'?cacaAssina():'',casteloAssina(),'v',...Object.keys(s.veins||{}).filter(k=>nodeStock(s,k.split(',').map(Number),s.t)<50).sort()
  ].join('|')
  return realmContentKey
}
function realmLOD(scale){return scale<.014?0:scale<.045?1:scale<.13?2:3}
function realmDetail(scale){return [realmLOD(scale),scale>=.05,scale>=.055,scale>=.06,scale>=.18,scale>=.24,scale>=.25,scale>=.29,scale>=.34,scale>=.42,scale>=.50,scale>=.55,scale>=.80,scale>=.72].join(',')}
function realmCacheFits(c,cx,cy,scale,w,h){
  if(!c)return false
  const x=(cx-c.cx)*c.scale+c.w/2,y=(cy-c.cy)*c.scale+c.h/2
  const rw=w*c.scale/scale/2,rh=h*c.scale/scale/2
  return x-rw>=-.01&&y-rh>=-.01&&x+rw<=c.w+.01&&y+rh<=c.h+.01
}
function realmBake(cx,cy,scale,content,rascunho=false){
  const start=performance.now(),oldW=W,oldH=H,oldZ=z,oldG=g,oldCam=cams[1]
  // At tactical zoom, reserve 25% of the viewport on each edge. At full
  // kingdom scale the entire map is already in view; an overscan is wasteful.
  const overscan=scale<.014?1.02:scale<.24&&scale>=.13?1.32:1.50
  const w=Math.ceil(W*overscan),h=Math.ceil(H*overscan)
  // Durante o gesto, em aparelho lento, a cena sai em rascunho (menos pontos, mesma composição); parado o dedo, volta nítida.
  const cheio=Math.max(.65,Math.min(dpr,Math.sqrt(3600000/(w*h)))),ratio=rascunho?Math.max(.65,cheio*.62):cheio
  const pw=Math.max(1,Math.ceil(w*ratio)),ph=Math.max(1,Math.ceil(h*ratio))
  const canvas=realmCache?.canvas||realmSurface(pw,ph)
  if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph}
  const context=canvas.getContext('2d',{alpha:false}),rx=pw/w,ry=ph/h
  try{
    W=w;H=h;z=scale;cams[1]=[cx,cy,scale];g=context
    g.setTransform(rx,0,0,ry,0,0);g.translate(w/2,h/2);g.scale(scale,scale);g.translate(-cx,-cy)
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='low'
    hitSprites=[];overlay=[];realmBakedMarkers=[];realmBaking=true
    casteloPintados=[]
    kingdom()
    realmCache={canvas,cx,cy,scale,w,h,rx,ry,content,rascunho,detail:realmDetail(scale),lod:realmLOD(scale),
      criaturas:typeof cacaPintadas==='object'?cacaPintadas:[],castelos:casteloPintados,hits:hitSprites.slice(),markers:realmBakedMarkers.slice(),nature:visibleNature.slice()}
    realmMetrics.bakes++;realmMetrics.cachePixels=pw*ph
  }finally{
    realmBaking=false;W=oldW;H=oldH;z=oldZ;cams[1]=oldCam;g=oldG
    const ms=performance.now()-start;realmMetrics.lastBakeMs=ms;realmMetrics.bakeMs+=ms
  }
  return realmCache
}
function realmEnsureCache(t,cx,cy,scale,content,settled){
  const c=realmCache,ratio=c?scale/c.scale:1
  const needs=!c||c.content!==content||c.lod!==realmLOD(scale)||!realmCacheFits(c,cx,cy,scale,W,H)
    ||ratio>1.38||ratio<.79
    ||settled&&(c.rascunho||Math.abs(ratio-1)>.075||c.detail!==realmDetail(scale))
    ||!c.rascunho&&Math.abs(c.rx-Math.min(dpr,Math.sqrt(3600000/(c.w*c.h))))>.22
  if(needs)return realmBake(cx,cy,scale,content,!!c&&!settled&&c.content===content&&realmPeso>(Math.abs(ratio-1)>.075?45:90))
  realmMetrics.reuses++;return c
}
function realmReproject(c,cx,cy,scale){
  const f=scale/c.scale,shiftX=W/2+(c.cx-cx)*scale-c.w*f/2,shiftY=H/2+(c.cy-cy)*scale-c.h*f/2
  hitSprites=[]
  for(const [a,b,w,h,id,open] of c.hits){
    const x=shiftX+a*f,y=shiftY+b*f,ww=w*f,hh=h*f
    if(x+ww/2<0||x-ww/2>W||y<0||y-hh>H)continue
    hitSprites.push([x,y,ww,hh,id,open])
  }
  return c.markers.map(m=>({...m,u:shiftX+m.u*f,v:shiftY+m.v*f}))
}
function realmPresent(c,cx,cy,scale){
  // Upload the overscanned static canvas ONCE per bake. CSS transform moves
  // the existing composited surface during pan/pinch, avoiding a full-frame
  // Canvas drawImage copy at each pointer event. Labels retain their own
  // fixed-size viewport canvas and precise interactive hit boxes.
  const factor=scale/c.scale,shiftX=W/2+(c.cx-cx)*scale-c.w*factor/2,shiftY=H/2+(c.cy-cy)*scale-c.h*factor/2
  if(realmUploadedBake!==realmMetrics.bakes||mapStatic.width!==c.canvas.width||mapStatic.height!==c.canvas.height){
    if(mapStatic.width!==c.canvas.width)mapStatic.width=c.canvas.width
    if(mapStatic.height!==c.canvas.height)mapStatic.height=c.canvas.height
    mapContext.setTransform(1,0,0,1,0,0);mapContext.drawImage(c.canvas,0,0)
    mapStatic.style.width=c.w+'px';mapStatic.style.height=c.h+'px'
    realmUploadedBake=realmMetrics.bakes
  }
  mapStatic.style.transform='translate3d('+shiftX+'px,'+shiftY+'px,0) scale('+factor+')'
  const main=g;g=labelContext
  g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,mapLabels.width,mapLabels.height)
  g.setTransform(dpr,0,0,dpr,0,0)
  overlay=[];hitLabels=[]
  paintKingdomLabels(realmReproject(c,cx,cy,scale))
  for(const label of overlay)label()
  provinciaRotulos(cx,cy,scale)
  const rw=W/2/scale,rh=H/2/scale
  visibleNature=c.nature.filter(f=>Math.abs(f.x-cx)<rw+f.w*.6&&f.y>cy-rh-40&&f.y-f.w*.8<cy+rh)
  g=main;realmMetrics.presents++
  // Só a primeira apresentação obriga a camada viva; durante o gesto ela segue o próprio ritmo e a câmera por transformação.
  if(!realmOverlayVisible)realmOverlayDirty=true
}
// Quanto custou a última repintura nítida: só aparelho que sente o custo recebe rascunho durante o gesto.
let realmPeso=0
let realmVivoMs=0,realmVivoCam=null,realmFrameTime=0,realmSlow=0,realmLastAdapt=0
function realmAdapt(t,changing,elapsed){
  if(graphicMode!=='auto')return
  const dt=realmFrameTime?t-realmFrameTime:16.7
  // Sustained missed frame intervals matter even if the compositor, rather
  // than JavaScript, is the bottleneck. Ignore background/suspended frames.
  if(changing)realmSlow=dt>24&&dt<150?Math.min(60,realmSlow+1):Math.max(0,realmSlow-1)
  if(!changing&&t-realmCameraAt>160&&realmSlow>=12&&t-realmLastAdapt>1800&&adaptiveDpr>1.25){
    adaptiveDpr=Math.max(1.25,adaptiveDpr-.25);realmLastAdapt=t;realmSlow=0
    resize();realmViewKey=''
  }else if(!changing&&t-realmCameraAt>600)realmSlow=0
}
function drawRealmFrame(t){
  const start=performance.now(),bakesAntes=realmMetrics.bakes
  const switched=!realmWasVisible||mapStatic.style.display==='none'
  if(switched){mapStatic.style.display='block';mapLabels.style.display='block';realmWasVisible=true;realmViewKey='';realmOverlayDirty=true;realmOverlayVisible=true;realmDynamicAt=0}
  z=scaleNow();const [cx,cy]=cams[1],camKey=[cx,cy,z,W,H,dpr].join(',')
  const cameraChanged=camKey!==realmCameraKey
  if(cameraChanged){realmCameraKey=camKey;realmCameraAt=t}
  const settled=t-realmCameraAt>180,content=realmContentSignature()
  // Cache validation/presentation only for changes; idle frames skip all
  // terrain work, label layout, hit testing rebuilds and full-surface blits.
  const old=realmCache
  if(cameraChanged||switched||!old||old.content!==content||settled&&old&&(old.rascunho||Math.abs(z/old.scale-1)>.075||old.detail!==realmDetail(z))){
    const c=realmEnsureCache(t,cx,cy,z,content,settled)
    const viewKey=camKey+'|'+content+'|'+realmMetrics.bakes
    if(viewKey!==realmViewKey||switched){realmPresent(c,cx,cy,z);realmViewKey=viewKey}
  }
  // Marcha em movimento ou acampamento de coleta à vista: os dois são desenhados na camada viva.
  const vivo=j=>j.p&&(j.kind!=='hold'||j.action==='gather'&&coletaNaTela(j.p)),hasConvoys=!!(s.jobs.some(vivo)||s.bots.some(b=>b.jobs.some(vivo)))
  // Criaturas, covis e castelos continuam vivos durante o arraste; água e copas esperam o gesto acabar.
  const natureza=!low&&settled&&z>=.18&&visibleNature.length>0,vivos=!!realmCache?.criaturas.length,castelos=!!realmCache?.castelos.length
  const animated=natureza||hasConvoys||vivos||castelos
  // Com a câmera em movimento a camada viva é redesenhada mais espaçada: entre um desenho e outro ela acompanha o gesto.
  const interval=settled?realmVivoMs>13?50:33:Math.min(180,Math.max(50,realmVivoMs*6))
  // When dragging, reserve the animation budget for navigation. March paths
  // remain visible; decorative water and birds resume when the gesture ends.
  if(!animated&&!realmOverlayVisible){realmOverlayDirty=false}
  // Gesto largo: a camada viva não cobre mais a tela e precisa ser refeita já.
  if(cameraChanged&&animated&&realmVivoCam){const [ox,oy,oz]=realmVivoCam,k=z/oz;if(k<.84||k>1.3||Math.abs(ox-cx)*z>W*.2||Math.abs(oy-cy)*z>H*.2)realmOverlayDirty=true}
  if(realmOverlayDirty||(animated&&t-realmDynamicAt>=interval)||realmOverlayVisible&&!animated){
    time=t;g=sceneContext;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height)
    g.setTransform(dpr,0,0,dpr,0,0);g.save();g.translate(W/2,H/2);g.scale(z,z);g.translate(-cx,-cy)
    const inicio=performance.now();animaConta.figuras=animaConta.efeitos=0
    if(natureza)kingdomNatureMotion()
    const nivel=ANIMA_NIVEIS[animaNivel()]
    if(hasConvoys)marchasLinhas()
    if(castelos)castelosVivos(t,realmCache.castelos,{n:nivel.tropas,fx:nivel.efeitos})
    if(vivos)criaturasVivas(t,realmCache.criaturas,{n:nivel.bichos,fx:nivel.efeitos})
    if(hasConvoys)convoys()
    const gasto=performance.now()-inicio;realmVivoMs+=(gasto-realmVivoMs)*.1;animaRitmo(t,gasto);animaLimpa()
    realmVivoCam=[cx,cy,z];if(cv.style.transform)cv.style.transform=''
    g.restore();realmDynamicAt=t;realmOverlayDirty=false;realmOverlayVisible=animated;realmMetrics.overlayFrames++
  }
  else if(cameraChanged&&realmVivoCam&&realmOverlayVisible){
    // Entre dois quadros vivos, a camada acompanha a câmera por transformação: nada escorrega sobre o chão.
    const [ox,oy,oz]=realmVivoCam,k=z/oz;cv.style.transform='matrix('+k+',0,0,'+k+','+((ox-cx)*z)+','+((oy-cy)*z)+')'
  }
  const elapsed=performance.now()-start
  if(bakesAntes!==realmMetrics.bakes&&!realmCache.rascunho)realmPeso=elapsed
  if(cameraChanged||switched||elapsed>.4){sceneFrames++;scenePaintMs+=elapsed}
  realmAdapt(t,cameraChanged,elapsed);realmFrameTime=t
}

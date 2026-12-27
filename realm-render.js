// Realm renderer: a bounded, overscanned static scene cache plus an independent
// transparent dynamic layer. Camera gestures reproject the cached bitmap;
// only newly exposed land, appreciable zoom changes or game-state changes
// rebuild the expensive terrain/sprite scene. No giant world-sized canvas.
let realmCache=null,realmViewKey='',realmContentState=null,realmContentKey='',realmContentVersion=-1,realmContentTime=-1
let realmDevEpoch=-1
let realmCameraAt=0,realmCameraKey='',realmDynamicAt=0,realmOverlayDirty=true,realmWasVisible=false,realmOverlayVisible=false,realmUploadedBake=-1
// ---------- câmera única do quadro ----------
// Câmera presa ao pixel da tela enquanto a escala é a da pintura: chão, figuras e rótulos andam em passos iguais e a imagem não
// cintila ao arrastar. Durante o zoom vale a posição exata. A câmera guardada (`cams`) nunca é arredondada, então nada se perde.
function camAlinhada(c,k,pintada){
  if(!pintada||Math.abs(k/pintada-1)>1e-6)return c
  const px=(meio,v)=>(meio-Math.round((meio-v*k)*dpr)/dpr)/k
  return [px(W/2,c[0]),px(H/2,c[1]),c[2]]
}
// Leva a camada viva do enquadramento em que foi desenhada (`de`) para o atual. A origem é o canto da tela, na cidade e no reino.
function camVivaPosa(de,x,y,k){
  const f=k/de[2];cv.style.transform='matrix('+f+',0,0,'+f+','+(W/2-x*k-(W/2-de[0]*de[2])*f)+','+(H/2-y*k-(H/2-de[1]*de[2])*f)+')'
}
// Tela nova ou volta da cidade: a camada viva precisa ser refeita antes de aparecer.
function camRepinta(){realmVivoCam=null;realmOverlayDirty=true}
// Reino parado: só pede o quadro que vai desenhar. Em tela de 120 Hz eram 120 composições por segundo para 30 desenhos.
function realmDescanso(t){
  if(!realmWasVisible||points.size||camGlide||camSegue||t-realmCameraAt<260||realmOverlayDirty)return 0
  return realmDynamicAt+(realmOverlayVisible?realmParado():120)-t-9
}
const realmParado=()=>low?110:graphicMode==='eco'?66:realmVivoMs>13?50:33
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
    ...governors(s).map(b=>[b.seat,brasaoChave(brasaoDe(s,b)),visualVe(b).estandarte,b.base,b.region.clan,b.region.shield>s.t,b.levels[0],b.estates.lands.map(d=>d.p.join('_')).join('-')]),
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
// ---------- profundidade ----------
// O mapa parado é uma pintura só; tropas e criaturas andam numa camada por cima. Para quem está atrás de um acampamento, castelo,
// árvore ou monte não aparecer por cima dele, cada objeto de pé fica anotado na pintura, com a linha em que toca o chão. Vale o pé:
// acima dessa linha a figura está atrás e perde o que o objeto cobre; abaixo dela, está na frente. Nada disso muda rota nem tempo.
let mapaSolidos=[],mapaRecortes=0
const SOLIDO_CHAO=/^(terrain_(?!road_(cart|sign))|covilp_|fx_|works?_?ground)/,SOLIDO_AGUA=/^lake_/
function mapaSolido(id,img,x,y,w,h,mirror){
  if(SOLIDO_CHAO.test(id)||w<9)return
  const agua=SOLIDO_AGUA.test(id);mapaSolidos.push({id,img,x,y,w,h,mirror,agua,pe:agua?-1e9:y-w*.14})
}
// Base no chão: meia largura e a faixa de altura que o objeto ocupa. O desenho é alto; o que barra o passo é só a base.
const solidoBase=o=>o.agua?[o.w*.46,o.y-o.h*.94,o.y-o.h*.04]:[o.w*.36,o.y-o.w*.32,o.y+2]
const solidoSeu=(o,c)=>Math.abs(o.x-c.cx)<1&&Math.abs(o.y-c.cy)<1||Math.abs(o.x-c.x)<1&&Math.abs(o.y-c.y)<1
function mapaPisa(x,y,meia,c,l){return l.some(o=>{if(solidoSeu(o,c))return false;const [a,b,d]=solidoBase(o);return y>b&&y<d&&Math.abs(o.x-x)<a+meia})}
// Até onde dá para andar para os lados a partir de um ponto sem entrar na base de ninguém.
function mapaFolga(x,y,meia,quer,c,l){
  let f=quer;for(const o of l){if(solidoSeu(o,c))continue;const [a,b,d]=solidoBase(o);if(y+quer*.35<b||y-quer*.35>d)continue;f=Math.min(f,Math.abs(o.x-x)-a-meia)}
  return f<14?0:Math.round(f)
}
// Conta feita uma vez por pintura: passeio da criatura, lugar dos companheiros e da ronda do covil.
function mapaFolgas(c,l){
  if(c.resto)return
  if(c.m&&!c.covil){
    c.folga=mapaFolga(c.x,c.y,c.w*.26,c.chefe?26:46,c,l)
    c.bando=(BANDO[c.m.e]||[]).map(([dx,dy,e])=>{for(const lado of [dx,-dx]){const X=c.x+lado*c.w,Y=c.y+dy;if(!mapaPisa(X,Y,c.w*e*.24,c,l))return {dx:lado,folga:mapaFolga(X,Y,c.w*e*.24,30,c,l)}}return null})
  }
  const v=c.lar&&(c.covil||c.acampa)&&COVIL_VIDA[c.lar]?.ronda
  if(v)c.ronda=v.map(([,x,y,alc])=>{const X=c.cx+x*c.cw,Y=c.cy+y*c.cw/126,w=c.cw*.12;return mapaPisa(X,Y,w,c,l)?null:mapaFolga(X,Y,w,alc*c.cw/126,c,l)})
}
// Contorno grosseiro de um desenho (24 por 24 casas): diz, sem recortar nada, se há tinta dele sobre um pedaço da tela.
const solidoTinta=new WeakMap();let tintaG=null
function solidoContorno(im){
  let m=solidoTinta.get(im);if(m)return m
  if(!tintaG){const c=document.createElement('canvas');c.width=c.height=24;tintaG=c.getContext('2d',{willReadFrequently:true});tintaG.imageSmoothingQuality='medium'}
  tintaG.clearRect(0,0,24,24);tintaG.drawImage(im,0,0,24,24);const d=tintaG.getImageData(0,0,24,24).data;m=new Uint8Array(576);for(let i=0;i<576;i++)m[i]=d[i*4+3]>6?1:0
  solidoTinta.set(im,m);return m
}
function solidoCobre(o,im,a,c,b,d){
  const x0=o.x-o.w/2,y0=o.y-o.h,casa=(v,t)=>Math.max(0,Math.min(23,Math.floor(v/t*24)));let i0=casa(a-x0,o.w),i1=casa(b-x0,o.w);const j0=casa(c-y0,o.h),j1=casa(d-y0,o.h),m=solidoContorno(im)
  if(o.mirror)[i0,i1]=[23-i1,23-i0]
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(m[j*24+i])return true
  return false
}
// Folhas de recorte em quatro tamanhos: a figura pequena não paga pela tela de um chefe.
const atrasTelas=new Map()
function atrasFolha(lado){
  const n=[128,256,512,902].find(v=>v>=lado)||902;let q=atrasTelas.get(n);if(!q){const c=document.createElement('canvas');c.width=c.height=n;q=c.getContext('2d');atrasTelas.set(n,q)}return q
}
function mapaAtras(x,y,w,h,pinta){
  const l=z>=.24&&realmCache?.solidos;if(!l||typeof document==='undefined'||mapaRecortes>=ANIMA_NIVEIS[animaNivel()].recortes)return pinta()
  const a=x-w/2,b=x+w/2,c=y-h,k=z*dpr;let frente=null
  for(const o of l)if(o.pe>y+1&&o.x-o.w/2<b&&o.x+o.w/2>a&&o.y-o.h<y&&o.y>c){const im=o.img||casteloVivoTela(o.castelo.l,0,0,o.w*k);if(im&&solidoCobre(o,im,x-w*.42,y-h*.9,x+w*.42,y+2))(frente||=[]).push(o,im)}
  if(!frente)return pinta()
  mapaRecortes++
  const cw=Math.min(900,Math.ceil(w*k)+2),ch=Math.min(900,Math.ceil((h+8)*k)+2)
  const main=g,q=atrasFolha(Math.max(cw,ch));q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.clearRect(0,0,cw,ch);q.save();q.beginPath();q.rect(0,0,cw,ch);q.clip();q.setTransform(k,0,0,k,-a*k,-c*k)
  g=q;let r;try{r=pinta()}finally{g=main}
  q.globalCompositeOperation='destination-out'
  for(let i=0;i<frente.length;i+=2){
    const o=frente[i];if(o.mirror){q.save();q.translate(2*o.x,0);q.scale(-1,1)}
    q.drawImage(frente[i+1],o.x-o.w/2,o.y-o.h,o.w,o.h);if(o.mirror)q.restore()
  }
  q.restore();g.drawImage(q.canvas,0,0,cw,ch,a,c,cw/k,ch/k);return r
}
function realmBake(cx,cy,scale,content,rascunho=false){
  ;[cx,cy]=camAlinhada([cx,cy,scale],scale,scale)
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
    casteloPintados=[];mapaSolidos=[]
    kingdom()
    const criaturas=typeof cacaPintadas==='object'?cacaPintadas:[],solidos=mapaSolidos
    for(const c of casteloPintados)solidos.push({castelo:c,x:c.x,y:c.y,w:c.w,h:c.h,pe:c.y-c.w*.14})
    for(const c of criaturas)mapaFolgas(c,solidos)
    realmCache={canvas,cx,cy,scale,w,h,rx,ry,content,rascunho,detail:realmDetail(scale),lod:realmLOD(scale),
      criaturas,solidos,castelos:casteloPintados,hits:hitSprites.slice(),markers:realmBakedMarkers.slice(),nature:visibleNature.slice()}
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
    ||settled&&(c.rascunho||Math.abs(ratio-1)>.004||c.detail!==realmDetail(scale))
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
  criaturasPlacas(c.criaturas,cx,cy,scale)
  provinciaRotulos(cx,cy,scale)
  const rw=W/2/scale,rh=H/2/scale
  visibleNature=c.nature.filter(f=>Math.abs(f.x-cx)<rw+f.w*.6&&f.y>cy-rh-40&&f.y-f.w*.8<cy+rh)
  g=main;realmMetrics.presents++
  // Só a primeira apresentação obriga a camada viva; durante o gesto ela segue o próprio ritmo e a câmera por transformação.
  if(!realmOverlayVisible)realmOverlayDirty=true
}
// Quanto custou a última repintura nítida: só aparelho que sente o custo recebe rascunho durante o gesto.
let realmPeso=0
let realmTela='',realmLutas='',realmVivoMs=0,realmVivoCam=null,realmFrameTime=0,realmSlow=0,realmLastAdapt=0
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
  z=scaleNow();const livre=cams[1];cams[1]=camAlinhada(livre,z,realmCache?.scale)
  try{realmQuadro(t,start,bakesAntes,switched)}finally{cams[1]=livre}
}
function realmQuadro(t,start,bakesAntes,switched){
  const [cx,cy]=cams[1],camKey=[cx,cy,z,W,H,dpr].join(','),tela=cv.width+','+cv.height
  if(tela!==realmTela){realmTela=tela;camRepinta()}
  const cameraChanged=camKey!==realmCameraKey
  if(cameraChanged){realmCameraKey=camKey;realmCameraAt=t}
  const settled=t-realmCameraAt>180,lutas=typeof cacaLutas==='function'?cacaLutas(cacaAgora()).map(([,j])=>j.alvo.id).join():'',content=realmContentSignature()
  // Cache validation/presentation only for changes; idle frames skip all
  // terrain work, label layout, hit testing rebuilds and full-surface blits.
  const old=realmCache
  if(cameraChanged||switched||!old||old.content!==content||settled&&old&&(old.rascunho||Math.abs(z/old.scale-1)>.004||old.detail!==realmDetail(z))||lutas!==realmLutas){
    realmLutas=lutas

    const c=realmEnsureCache(t,cx,cy,z,content,settled)
    const viewKey=camKey+'|'+content+'|'+realmMetrics.bakes
    if(viewKey!==realmViewKey||switched){realmPresent(c,cx,cy,z);realmViewKey=viewKey}
  }
  // Marcha em movimento ou acampamento de coleta à vista: os dois são desenhados na camada viva.
  const vivo=j=>j.p&&(j.kind!=='hold'||j.action==='gather'&&coletaNaTela(j.p)),hasConvoys=!!(s.jobs.some(vivo)||s.bots.some(b=>b.jobs.some(vivo)))
  // Criaturas, covis e castelos continuam vivos durante o arraste; água e copas esperam o gesto acabar.
  const natureza=!low&&settled&&z>=.18&&visibleNature.length>0,vivos=!!realmCache?.criaturas.length,castelos=!!realmCache?.castelos.length
  const foco=typeof buscaFoco!=='undefined'&&!!buscaFoco;if(!hasConvoys)marchasDoQuadro=[]
  const prova=visualAtivo()   // prévia da loja, ou chegada ainda tocando depois que a marcha acabou
  const animated=natureza||hasConvoys||vivos||castelos||foco||prova
  // Com a câmera em movimento a camada viva sai em todo quadro quando o aparelho dá conta; senão, mais espaçada, e entre um
  // desenho e outro ela acompanha o gesto pela mesma câmera do chão.
  const interval=settled?realmParado():realmVivoMs<4?0:Math.min(110,Math.max(34,realmVivoMs*4))
  // When dragging, reserve the animation budget for navigation. March paths
  // remain visible; decorative water and birds resume when the gesture ends.
  if(!animated&&!realmOverlayVisible){realmOverlayDirty=false}
  // Gesto largo: a camada viva não cobre mais a tela e precisa ser refeita já.
  if(cameraChanged&&animated&&realmVivoCam&&t-realmDynamicAt>=realmVivoMs*2){const [ox,oy,oz]=realmVivoCam,k=z/oz;if(k<.94||k>1.14||Math.abs(ox-cx)*z>W*.05||Math.abs(oy-cy)*z>H*.05)realmOverlayDirty=true}
  if(realmOverlayDirty||(animated&&t-realmDynamicAt>=interval)||realmOverlayVisible&&!animated){
    time=t;g=sceneContext;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height)
    g.setTransform(dpr,0,0,dpr,0,0);g.save();g.translate(W/2,H/2);g.scale(z,z);g.translate(-cx,-cy)
    const inicio=performance.now();animaConta.figuras=animaConta.efeitos=mapaRecortes=0
    if(natureza)kingdomNatureMotion()
    const nivel=ANIMA_NIVEIS[animaNivel()]
    if(hasConvoys||prova)marchasLinhas()
    if(foco)buscaDestaque()
    if(castelos)castelosVivos(t,realmCache.castelos,{n:nivel.tropas,fx:nivel.efeitos})
    if(vivos)criaturasVivas(t,realmCache.criaturas,{n:nivel.bichos,fx:nivel.efeitos})
    if(hasConvoys||prova)convoys()
    if(settled&&z>.34&&!low&&graphicMode!=='eco'&&localStorage.fxr!=='1'){
      g.save();g.setTransform(dpr,0,0,dpr,0,0)
      nightTint();drawWeather();g.restore()
    }
    const gasto=performance.now()-inicio;realmVivoMs+=(gasto-realmVivoMs)*.1;animaRitmo(t,gasto);animaLimpa()
    realmVivoCam=[cx,cy,z];if(cv.style.transform)cv.style.transform=''
    g.restore();realmDynamicAt=t;realmOverlayDirty=false;realmOverlayVisible=animated;realmMetrics.overlayFrames++
  }
  else if(cameraChanged&&realmVivoCam&&realmOverlayVisible){
    // Entre dois quadros vivos, a camada acompanha a câmera por transformação: nada escorrega sobre o chão.
    camVivaPosa(realmVivoCam,cx,cy,z)
  }
  const elapsed=performance.now()-start
  if(bakesAntes!==realmMetrics.bakes&&!realmCache.rascunho)realmPeso=elapsed
  if(cameraChanged||switched||elapsed>.4){sceneFrames++;scenePaintMs+=elapsed}
  realmAdapt(t,cameraChanged,elapsed);realmFrameTime=t
}

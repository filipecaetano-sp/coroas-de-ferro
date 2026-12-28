// Cidade: pintura permanente (assets/cidade) + construções, guardadas em ladrilhos prontos.
// A tela tem duas camadas: #city (parada, só muda com a câmera ou com uma obra) e #scene (gente,
// água, fogo e avisos). Arrastar não redesenha nada: apenas copia ladrilhos.
const [CITY_X,CITY_Y,CITY_W,CITY_H]=CITY_PLAN.quadro,TILE_COLS=5,TILE_ROWS=6,TILE_W=CITY_W/TILE_COLS,TILE_H=CITY_H/TILE_ROWS
const cityCanvas=document.querySelector('#city-layer'),cityContext=cityCanvas.getContext('2d',{alpha:false})
// ---------- geometria ----------
// [x, y do mundo, profundidade u+v]: a profundidade decide o que passa na frente do quê.
const pathPoint=p=>[...parcelPoint(p[0],p[1],p[2]),p[0]+p[1]]
function lotCenter(id){const l=cityLot(id);return parcelPoint(l.u,l.v,l.h)}
const buildingSpot=buildingPosition
function lotAt(x,y,folga=1){
  let melhor=null,d=folga
  for(const l of CITY_LOTS){const [cx,cy]=parcelPoint(l.u,l.v,l.h),q=Math.abs(x-cx)/(l.n*cellX)+Math.abs(y-cy)/(l.n*cellY);if(q<=d){d=q;melhor=l.id}}
  return melhor
}
// Faces da muralha: duas alas que se encontram na torre da frente.
function onWall(x,y){const b=CITY_PLAN.muro.u*2*cellY-Math.abs(x)*cellY/cellX;return y>b-CITY_PLAN.muro.parapeito-38&&y<b+88}
const worldPoint=(x,y)=>[cams[0][0]+(x-W/2)/z,cams[0][1]+(y-H/2)/z]
function lotShape(id,k=1){const l=cityLot(id),[x,y]=lotCenter(id),a=l.n*cellX*k,b=l.n*cellY*k,c=.72;return [[x-a*(1-c/2),y-b*c/2],[x-a*c/2,y-b*(1-c/2)],[x+a*c/2,y-b*(1-c/2)],[x+a*(1-c/2),y-b*c/2],[x+a*(1-c/2),y+b*c/2],[x+a*c/2,y+b*(1-c/2)],[x-a*c/2,y+b*(1-c/2)],[x-a*(1-c/2),y+b*c/2]]}
function traceShape(pts){g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);g.closePath()}
// ---------- medidas das construções ----------
const TYPE_WIDTH=[300,136,178,142,134,150,142,118,172,132,142,176,150,108,136,140,132]
function parcelWidth(i){return i===0?castleSkin(Math.max(1,s.levels[0])).largura:TYPE_WIDTH[typeOf(i)]||138}
// Retângulo desenhado de uma arte sobre o lote (peças modeladas guardam a origem no canto de trás de um lote de 2 células).
function artBox(id,i,lote=s.layout?.[i]){
  const m=typeof ARQ!=='undefined'&&ARQ[id],l=cityLot(lote)
  if(m&&l){const [cx,cy]=lotCenter(lote),k=l.n/2;return [cx+(m[2]+m[0]/2)*k,cy-2*cellY*k+(m[3]+m[1])*k,m[0]*k]}
  const [x,y]=l?parcelPoint(l.u+l.n*.30,l.v+l.n*.30,l.h):buildingPosition(s,i),skin=i===0?castleSkin(Math.max(1,s.levels[0])):null
  // O castelo se apoia pelo eixo da entrada, não pelo meio da imagem.
  if(i===0)return [casteloApoioX(Number(/^castelo_(\d+)$/.exec(id)?.[1])||Math.max(1,s.levels[0])),y+(skin?.id===id?skin.pe:0),parcelWidth(0)]
  return [x,y+(skin&&skin.id===id?skin.pe:0),parcelWidth(i)]
}
const artHeight=(id,w)=>{const t=textures.get(id);return t?w*t.height/t.width:0}
// ---------- cena parada ----------
// ---------- reconstrução ----------
// A cidade começa em ruínas e volta por etapas, conforme o nível real do castelo (nada a gravar no save). Cada etapa troca só os
// ladrilhos que mudam: cidade_e{etapa}_{linha}_{coluna}; o que não muda, e a última etapa inteira, é a cidade pronta.
// decor: espaços decorativos já refeitos · fogos/panos: índices de CITY_LIVE acesos · guardas/rondas: postos já ocupados (null = todos)
// pecas: braseiros que a pintura da etapa ainda não tem e que entram como peça própria. Nenhuma chama acende sem suporte (cena-viva-test.py).
const ETAPAS_CIDADE=[
  {ate:3,nome:'Fortaleza abandonada',decor:[7,12,13],fogos:[],fogueira:[-1.5,-3.4,112,1.5],panos:[],guardas:[4,5,6,7],rondas:[6,7],fonte:false},
  {ate:7,nome:'Primeiros reparos',decor:[4,6,7,11,12,13],fogos:[7,8,9,11,12,13],pecas:[7,8,9,11,12,13],panos:[7,8],guardas:[2,3,4,5,6,7,8,9,10],rondas:[6,7,8,9],fonte:true},
  {ate:10,nome:'Pedra refeita',decor:null,fogos:null,panos:[7,8,12,13,14,15,16,17,18,19],guardas:null,rondas:null,fonte:true},
  {ate:99,nome:'Cidade restaurada',decor:null,fogos:null,panos:null,guardas:null,rondas:null,fonte:true},
]
const cityStage=()=>ETAPAS_CIDADE.findIndex(e=>Math.max(1,s?.levels?.[0]||1)<=e.ate)
// A pintura de fundo e os pontos de fogo continuam casados. As peças de primeiro plano
// avançam em marcos próprios, sem ocupar lotes ou alterar a posição das construções.
const REFORMA_DECOR={1:16,2:20,3:8,5:32,8:12,9:24,10:28}
const etapaTem=(campo,n)=>{
  const v=ETAPAS_CIDADE[cityStage()][campo]
  if(v&&!v.includes(n))return false
  return campo!=='decor'||(s.levels[0]||1)>=(REFORMA_DECOR[n]||1)
}
const cityFundo=(r,c,e=cityStage())=>textures.get('cidade_e'+e+'_'+r+'_'+c)||textures.get('cidade_'+r+'_'+c)
const cityGeral=(e=cityStage())=>textures.get('cidade_e'+e+'_geral')||textures.get('cidade_geral')
let cityItems=[],cityKey='',cityState=null,cityAt=0,cityTiles=[],cityMoved=true,cityBakes=0,chosenLot=null,lotPick=null
function cadeado(){
  if(!cadeado.img&&typeof padlock==='function'&&typeof Image==='function'){
    const im=new Image();im.onload=()=>{cityKey=''};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(padlock().replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="96" height="112" '));cadeado.img=im
  }
  return cadeado.img?.complete&&cadeado.img.naturalWidth?cadeado.img:null
}
// Placa de nível: ferro escuro com filete de bronze, presa à quina da frente do lote; "+n" conta os anexos do mesmo lote.
// Cada texto é pintado uma vez e depois só copiado.
const placas=new Map()
function placaArte(nivel,anexos){
  const id=nivel+'/'+anexos+'/'+dpr;let c=placas.get(id);if(c)return c
  if(placas.size>90)placas.clear()
  const t=String(nivel),w=t.length>1?15:12,X=w+2,L=X+w+(anexos?24:3),A=28,k=dpr*1.1,main=g;c=document.createElement('canvas');c.width=Math.ceil(L*k);c.height=Math.ceil(A*k);c.quadro=[X,L,A];g=c.getContext('2d');g.setTransform(k,0,0,k,X*k,12*k)
  const forma=e=>{g.beginPath();g.moveTo(-w+e,-10+e);g.lineTo(w-e,-10+e);g.lineTo(w-e,3.5);g.lineTo(0,12-e*1.3);g.lineTo(-w+e,3.5);g.closePath()}
  g.translate(1,1.8);forma(0);g.fillStyle='rgba(0,0,0,.42)';g.fill();g.translate(-1,-1.8)
  const o=g.createLinearGradient(0,-10,0,12);o.addColorStop(0,'#e7c27a');o.addColorStop(.5,'#a67c3b');o.addColorStop(1,'#6a4818');forma(0);g.fillStyle=o;g.fill()
  const f=g.createLinearGradient(0,-9,0,11);f.addColorStop(0,'#43352a');f.addColorStop(1,'#1c150f');forma(1.7);g.fillStyle=f;g.fill()
  g.font='bold 14.5px "Coroas Serifa",Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(0,0,0,.8)';g.fillText(t,0,-.6);g.fillStyle='#ffecbf';g.fillText(t,0,-1.5)
  if(anexos){g.beginPath();g.roundRect(w+2,-8.5,19,13,4);g.fillStyle='#8d6a35';g.fill();g.beginPath();g.roundRect(w+3,-7.5,17,11,3);g.fillStyle='#261d14';g.fill();g.fillStyle='#ecd39a';g.font='bold 10px "Coroas Serifa",Georgia,serif';g.fillText('+'+anexos,w+11.5,-1.6)}
  g=main;placas.set(id,c);return c
}
// As letras do jogo chegam junto da página, mas só ficam prontas depois do primeiro quadro: o que já foi pintado é refeito.
if(typeof document!=='undefined'&&document.fonts?.load)Promise.all(['700 14px "Coroas Serifa"','700 14px "Coroas Texto"'].map(f=>document.fonts.load(f))).then(()=>{placas.clear();cityKey=''}).catch(()=>{})
// Chamada em pixels de tela: de longe a placa não encolhe a ponto de sumir, de perto não cresce sobre o prédio.
// Placas de nível: pintadas com a cidade, em tamanho constante na tela e por cima dos ladrilhos prontos.
function cityPlates(c,k,ox,oy){
  if(z<.30)return
  const e=Math.max(.72,Math.min(1.12,z))*dpr
  for(const p of cityItems){
    if(p.placa===undefined)continue
    const x=p.x*k+ox,y=p.y*k+oy;if(x<-60||y<-40||x>c.canvas.width+60||y>c.canvas.height+40)continue
    const im=placaArte(p.nivel,p.anexos),[X,L,A]=im.quadro;c.drawImage(im,Math.round(x-X*e),Math.round(y-12*e),L*e,A*e)
  }
}
// Marca discreta de um lote vazio: o terreno preparado já está na pintura; o toque mostra o que cabe ali.
function lotSeal(x,y,travado){
  g.save();g.translate(x,y)
  if(travado){const im=cadeado();g.globalAlpha=.46;if(im)g.drawImage(im,-7,-10,14,16.4);g.restore();return}
  g.globalAlpha=.80;g.beginPath();g.arc(0,0,7.4,0,7);g.fillStyle='rgba(38,31,21,.55)';g.fill();g.lineWidth=1;g.strokeStyle='rgba(214,182,122,.75)';g.stroke()
  g.strokeStyle='#ecd9a8';g.lineWidth=1.7;g.lineCap='round';g.beginPath();g.moveTo(-3.4,0);g.lineTo(3.4,0);g.moveTo(0,-3.4);g.lineTo(0,3.4);g.stroke();g.restore()
}
// Acesso do lote ocupado até a rua: lajes gastas no chão de pedra, terra batida nos bairros.
function lotAccess(id){
  const [,u,v,pu,pv]=CITY_PLAN.portas[id-1],l=cityLot(id),a=parcelPoint(u,v,l.h),b=parcelPoint(pu,pv,l.h);if(Math.hypot(a[0]-b[0],a[1]-b[1])<6)return
  g.save();g.lineCap='round';for(const [c,w] of l.uso==='produtivo'?[['rgba(120,92,56,.32)',26],['rgba(160,128,82,.55)',17],['rgba(190,160,110,.35)',8]]:[['rgba(90,84,66,.22)',28],['rgba(196,186,160,.42)',18]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}
  g.restore()
}
// Peças altas dos espaços decorativos: entram na mesma ordem de profundidade das construções. Sem lote, sem toque, sem bônus.
const DECOR_ITEMS=CITY_DECOR.filter(d=>CITY_DECOR_ART[d.id]).map(d=>{const [x,y,w,h]=CITY_DECOR_ART[d.id],id='decor_'+d.id,[,py]=parcelPoint(d.u,d.v,d.h);return {decor:d.id,art:id,x:x+w/2,y:y+h,w,h,prof:d.u+d.v+.2,ordem:py,caixa:[x,y,x+w,y+h],chave:id,pinta(){g.drawImage(textures.get(id),x,y,w,h)}}})
function buildCityItems(){
  const praca=pracaItem(),itens=[...DECOR_ITEMS.filter(d=>etapaTem('decor',d.decor)),...(praca?[praca]:[])],obra=new Map(s.jobs.filter(j=>j.kind==='build').map(j=>[j.i,j])),dono=new Map()
  for(let i=0;i<names.length;i++)if(i!==12&&parcelActive(s,i)&&s.layout[i]!==null&&s.layout[i]>=0)dono.set(i?s.layout[i]:0,i)
  const poe=(i,lote)=>{
    const l=s.levels[i],job=obra.get(i),muda=!i&&!!casteloObra,art=job?constructionStage(job,l):cityBuildingArt(i,l||1),[x,y,w]=artBox(art,i),h=artHeight(art,w),movendo=placement?.move&&placement.i===i,dano=i||job||muda?0:casteloGrau(casteloEstado(s))
    const [px,py]=lote?lotCenter(lote):[x,y],n=lote?cityLot(lote).n:5
    const lt=cityLot(lote);itens.push({i,art,x,y,w,h,prof:lt?lt.u+lt.v+lt.n*.42:CITY_PLAN.castelo.u+CITY_PLAN.castelo.v+3.4,ordem:lote?py:y,caixa:[x-w*.72,y-h-w*.3,x+w*.78,y+46],chave:[art,Math.round(x),Math.round(y),Math.round(w),l,job?constructionPhase(job)+(job.demolition?'d':'o'):'',movendo,muda,dano].join(),
      abrir:()=>typeof selectBuilding==='function'?selectBuilding(i):buildingUI(i),
      acesso:lote,pinta(){
        if(movendo||muda)return
        if(dano){ground(x,y,w);g.drawImage(casteloFerido(l,dano),x-w/2,y-h,w,h)}
        else if(typeof ARQ!=='undefined'&&ARQ[art])stamp(art,x,y,w);else place(art,x,y,w)
        if(job)constructionEquipment(job,l,x,y,w)
        else if(!ARQ[art]&&[1,4,5].includes(typeOf(i))&&l>=2)stamp('prop_crates',x+w*.34,y+3,w*.18)
      }})
    // Placa em item próprio, desenhada ao pintar a cidade (cityPlates).
    if(l&&!job&&!movendo){const [a,b]=i?[px+n*cellX*.44,py+n*cellY*.50]:[ESCADARIA_X+182,y-52],ax=annexesOf(s,i).length;itens.push({placa:i,nivel:l,anexos:ax,x:a,y:b,w:0,h:0,ordem:1e4+b,caixa:[0,0,0,0],chave:'n'+l+'/'+ax+Math.round(a),pinta(){}})}
  }
  if(dono.has(0))poe(0,0)
  for(const l of CITY_LOTS){
    if(dono.has(l.id)){poe(dono.get(l.id),l.id);continue}
    const travado=s.levels[0]<l.nivel,[x,y]=lotCenter(l.id);if(placement)continue
    itens.push({vazio:l.id,x,y,w:0,h:0,ordem:y,caixa:[x-20,y-22,x+20,y+20],chave:'v'+l.id+travado+!!cadeado(),pinta(){lotSeal(x,y,travado)}})
  }
  // Portão: nível, obra e estragos.
  const [x,y]=cityGatePoint(),job=obra.get(12),nivel=s.levels[12],quebra=s.region.breach>0&&nivel>0
  itens.push({i:12,portao:true,x,y,w:0,h:0,ordem:y+200,caixa:[x-150,y-190,x+170,y+120],chave:['p',nivel,job?constructionPhase(job):'',quebra].join(),pinta(){
    if(quebra){stamp('workfx_rubble_stone',x+46,y+64,74);stamp('workfx_rubble_stone',x-74,y+96,52,true)}
    if(job)constructionEquipment(job,Math.max(1,nivel),x-6,y+30,190)
  }})
  itens.push({placa:12,nivel:nivel||'+',anexos:0,x:x-20,y:y-70,w:0,h:0,ordem:1e4+y,caixa:[0,0,0,0],chave:'n12/'+nivel,pinta(){}})
  itens.sort((a,b)=>a.ordem-b.ordem);return itens
}
function syncCity(t){
  if(cityState===s&&t-cityAt<500&&cityKey)return
  cityState=s;cityAt=t
  const itens=buildCityItems(),etapa=cityStage(),key='e'+etapa+'|'+itens.map(k=>k.chave).join('|')
  if(key===cityKey){cityItems.forEach((k,n)=>{k.abrir=itens[n].abrir});return}
  cityKey=key;cityItems=itens;cityMoved=true;rebuildRoutes();depthDue=true
  if(!cityTiles.length)for(let r=0;r<TILE_ROWS;r++)for(let c=0;c<TILE_COLS;c++)cityTiles.push({r,c,x:CITY_X+c*TILE_W,y:CITY_Y+r*TILE_H,cv:null,res:0,chave:null,sig:''})
  for(const q of cityTiles){q.itens=itens.filter(k=>k.caixa[0]<q.x+TILE_W&&k.caixa[2]>q.x&&k.caixa[1]<q.y+TILE_H&&k.caixa[3]>q.y||k.acesso&&k.i&&tocaAcesso(k.acesso,q));q.sig=(textures.has('cidade_e'+etapa+'_'+q.r+'_'+q.c)?'e'+etapa+'|':'')+q.itens.map(k=>k.chave).join('|')}
}
function tocaAcesso(id,q){const [,u,v,pu,pv]=CITY_PLAN.portas[id-1],h=cityLot(id).h,a=parcelPoint(u,v,h),b=parcelPoint(pu,pv,h);return Math.min(a[0],b[0])-16<q.x+TILE_W&&Math.max(a[0],b[0])+16>q.x&&Math.min(a[1],b[1])-16<q.y+TILE_H&&Math.max(a[1],b[1])+16>q.y}
// ---------- profundidade ----------
// Mapa da pintura (muros, torres, árvores, parapeitos) somado às silhuetas das construções e das peças decorativas.
// Cada ponto guarda a profundidade do que se ergue ali; 0 é chão livre. Gente, panos e chamas consultam o mesmo mapa.
let depthBase=null,depthMap=null,depthKey=''
const DEPTH_W=1680,DEPTH_H=1860,DEPTH_E=DEPTH_W/CITY_W,depthCode=d=>Math.max(1,Math.min(255,Math.round((d+32)*4))),silhouettes=new Map()
// Leitura aos poucos, depois que a cidade já apareceu: uma faixa por quadro, para não atrasar a abertura.
let depthStage=0,depthDue=true
function depthStep(){
  const q=12,h=DEPTH_H/q
  if(depthStage<q){
    const im=textures.get('cidade_prof');if(!im?.naturalWidth)return
    if(!depthStep.c){depthStep.c=document.createElement('canvas');depthStep.c.width=DEPTH_W;depthStep.c.height=h;depthBase=new Uint8Array(DEPTH_W*DEPTH_H)}
    const x=depthStep.c.getContext('2d',{willReadFrequently:true});x.clearRect(0,0,DEPTH_W,h);x.drawImage(im,0,-depthStage*h);const d=x.getImageData(0,0,DEPTH_W,h).data
    for(let i=0,o=depthStage*h*DEPTH_W;i<d.length;i+=4,o++)depthBase[o]=d[i]
    if(++depthStage===q){depthStep.c=null;depthKey='';URL.revokeObjectURL(im.src);textures.set('cidade_prof',{width:DEPTH_W,height:DEPTH_H})}
    return
  }
  rebuildDepth()
}
// Silhueta de uma arte no tamanho do mapa, guardada por desenho e largura.
function silhouette(art,w,h){
  const key=art+'/'+Math.round(w);let m=silhouettes.get(key);if(m)return m
  const a=Math.max(1,Math.round(w*DEPTH_E)),b=Math.max(1,Math.round(h*DEPTH_E)),c=document.createElement('canvas');c.width=a;c.height=b;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(textures.get(art),0,0,a,b)
  const d=x.getImageData(0,0,a,b).data,bits=new Uint8Array(a*b);for(let i=0;i<bits.length;i++)bits[i]=d[i*4+3]>110?1:0
  if(silhouettes.size>160)silhouettes.delete(silhouettes.keys().next().value);m={a,b,bits};silhouettes.set(key,m);return m
}
// Refaz o mapa quando a cidade muda; silhuetas novas são medidas em parcelas de poucos milissegundos.
function rebuildDepth(){
  if(depthStage<12)return
  const alvo=cityItems.filter(k=>k.prof&&textures.get(k.art)?.naturalWidth),key=alvo.map(k=>k.art+Math.round(k.x)+Math.round(k.y)+Math.round(k.w)).join();if(key===depthKey)return
  const t=performance.now();for(const k of alvo)if(!silhouettes.has(k.art+'/'+Math.round(k.w))){silhouette(k.art,k.w,k.h);if(performance.now()-t>3)return}
  depthKey=key;const mapa=depthMap||new Uint8Array(DEPTH_W*DEPTH_H);mapa.set(depthBase)
  for(const k of alvo){
    const {a,b,bits}=silhouette(k.art,k.w,k.h),x0=Math.round((k.x-k.w/2-CITY_X)*DEPTH_E),y0=Math.round((k.y-k.h-CITY_Y)*DEPTH_E),n=depthCode(k.prof)
    for(let y=0;y<b;y++){const yy=y0+y;if(yy<0||yy>=DEPTH_H)continue;for(let x=0;x<a;x++){const xx=x0+x;if(bits[y*a+x]&&xx>=0&&xx<DEPTH_W){const o=yy*DEPTH_W+xx;if(mapa[o]<n)mapa[o]=n}}}
  }
  depthMap=mapa
}
const depthReady=()=>depthKey===cityItems.filter(k=>k.prof&&textures.get(k.art)?.naturalWidth).map(k=>k.art+Math.round(k.x)+Math.round(k.y)+Math.round(k.w)).join()
// Quanto de um retângulo do mundo está atrás de alguma coisa (0 a 1).
function hiddenPart(x,y,w,h,d){
  if(!depthMap)return 0
  const n=depthCode(d+.4),x0=Math.max(0,Math.round((x-CITY_X)*DEPTH_E)),y0=Math.max(0,Math.round((y-CITY_Y)*DEPTH_E)),x1=Math.min(DEPTH_W,Math.round((x+w-CITY_X)*DEPTH_E)),y1=Math.min(DEPTH_H,Math.round((y+h-CITY_Y)*DEPTH_E));let q=0
  for(let b=y0;b<y1;b++)for(let a=x0,o=b*DEPTH_W+x0;a<x1;a++,o++)if(depthMap[o]>n)q++
  return q/Math.max(1,(x1-x0)*(y1-y0))
}
// Desenha pinta() dentro do retângulo e apaga o que fica atrás de muros, torres, árvores ou construções.
const cutCanvas=document.createElement('canvas'),cutMask=document.createElement('canvas'),cutContext=cutCanvas.getContext('2d'),cutMaskContext=cutMask.getContext('2d')
// Recorte exato só quando se vê de perto e a cena está parada; de longe ou em movimento, a figura aparece ou some inteira.
let cenaAgil=false
// Peça que não sai do lugar (chama, pano) passa uma chave em `fixo`: a máscara é guardada e o recorte vale sempre, em qualquer zoom e gesto.
let cutFixos=new Map(),cutFixosDe=null
function drawBehind(x,y,w,h,d,pinta,corpo=[x,y,w,h],oculto=hiddenPart(...corpo,d),fixo=null){
  if(oculto<(fixo?.02:.10)){pinta();return true}
  if(oculto>.90||!fixo&&(cenaAgil||z<.62)&&oculto>.45)return false
  if(!fixo&&(cenaAgil||z<.62)){pinta();return true}
  const k=z*dpr,cw=Math.min(700,Math.ceil(w*k)+2),ch=Math.min(700,Math.ceil(h*k)+2),a=Math.max(1,Math.round(w*DEPTH_E)),b=Math.max(1,Math.round(h*DEPTH_E)),n=depthCode(d+.4),x0=Math.round((x-CITY_X)*DEPTH_E),y0=Math.round((y-CITY_Y)*DEPTH_E)
  if(cutCanvas.width<cw||cutCanvas.height<ch){cutCanvas.width=Math.max(cutCanvas.width,cw);cutCanvas.height=Math.max(cutCanvas.height,ch)}
  if(fixo&&cutFixosDe!==depthKey){cutFixos.clear();cutFixosDe=depthKey}
  let mascara=fixo&&cutFixos.get(fixo),lapis=cutMaskContext
  if(!mascara){
  if(fixo){mascara=document.createElement('canvas');mascara.width=a;mascara.height=b;lapis=mascara.getContext('2d');cutFixos.set(fixo,mascara)}
  else{mascara=cutMask;if(cutMask.width<a+2||cutMask.height<b+2){cutMask.width=Math.max(cutMask.width,a+2);cutMask.height=Math.max(cutMask.height,b+2)}}
  const im=lapis.createImageData(a,b),q=im.data;for(let j=0;j<b;j++)for(let i=0;i<a;i++){const yy=y0+j,xx=x0+i;if(yy>=0&&yy<DEPTH_H&&xx>=0&&xx<DEPTH_W&&depthMap[yy*DEPTH_W+xx]>n)q[(j*a+i)*4+3]=255}
  lapis.putImageData(im,0,0)
  }
  const main=g,c=cutContext;c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.clearRect(0,0,cw,ch);c.setTransform(k,0,0,k,-x*k,-y*k)
  g=c;try{pinta()}finally{g=main}
  c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='destination-out';c.imageSmoothingEnabled=true;c.drawImage(mascara,0,0,a,b,0,0,w*k,h*k);c.globalCompositeOperation='source-over'
  g.drawImage(cutCanvas,0,0,cw,ch,x,y,cw/k,ch/k);return true
}
const cityBaseRes=()=>(graphicMode==='high'||graphicMode==='ultra')?1.5:graphicMode==='medium'?1:graphicMode==='eco'?.8:1.25
function bakeTile(q,res){
  const inicio=performance.now(),w=Math.round(TILE_W*res),h=Math.round(TILE_H*res)
  if(!q.cv)q.cv=document.createElement('canvas')
  if(q.cv.width!==w||q.cv.height!==h){q.cv.width=w;q.cv.height=h}
  const main=g,c=q.cv.getContext('2d',{alpha:false});g=c
  try{
    c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium'
    const fundo=cityFundo(q.r,q.c);c.drawImage(fundo,0,0,w,h)
    c.setTransform(w/TILE_W,0,0,h/TILE_H,-q.x*w/TILE_W,-q.y*h/TILE_H)
    if(!placement)for(const k of q.itens)if(k.acesso)lotAccess(k.acesso)
    for(const k of q.itens)k.pinta()
  }finally{g=main}
  q.res=res;q.chave=q.sig;cityBakes++;cityMoved=true
  return performance.now()-inicio
}
const tileVisible=(q,m=0,k=z)=>{const [x,y]=cams[0],a=W/2/k+m,b=H/2/k+m;return q.x<x+a&&q.x+TILE_W>x-a&&q.y<y+b&&q.y+TILE_H>y-b}
// Poucos ladrilhos por quadro: primeiro os que estão à vista, depois os vizinhos, por fim os demais.
function bakeCity(t){
  const base=cityBaseRes(),parado=t-camMovedAt>160,fino=parado?Math.min(2.5,Math.max(base,z*dpr)):base
  let gasto=0,feitos=0
  const passa=(lista,res)=>{for(const q of lista){if(feitos&&gasto>9)return;gasto+=bakeTile(q,typeof res==='function'?res(q):res);feitos++}}
  const vis=cityTiles.filter(q=>tileVisible(q))
  passa(vis.filter(q=>q.chave!==q.sig),q=>Math.max(base,Math.min(q.res,2.5)))
  if(feitos)return
  if(parado){
    passa(vis.filter(q=>q.res<fino*.8),fino);if(feitos)return
    passa(cityTiles.filter(q=>q.chave!==q.sig&&tileVisible(q,260)),base);if(feitos)return
    passa(cityTiles.filter(q=>q.chave!==q.sig||q.res>base*1.01&&!tileVisible(q,120)||q.res<base*.99).slice(0,1),base)
  }
}
// A tela da cidade é maior que a janela: a sobra (margem) deixa o arraste correr só por transformação, sem repintar nada.
// Repinta quando a janela sai da área pintada, quando a escala se afasta demais ou quando algum ladrilho mudou.
let cityPintura=null,cityRumo=[0,0]
const cityMargem=()=>Math.round(Math.min(90,W*.17)*dpr)
function cityAjusta(){
  const m=cityMargem(),w=cv.width+2*m,h=cv.height+2*m;if(cityCanvas.width===w&&cityCanvas.height===h)return
  cityCanvas.width=w;cityCanvas.height=h;cityCanvas.style.width=w/dpr+'px';cityCanvas.style.height=h/dpr+'px';cityPintura=null;lastCam='';sceneCam=null
}
// Posição da pintura para a câmera atual, em pixels da tela: escala e deslocamento.
function cityLugar(){
  const p=cityPintura,k=z*dpr,f=k/p.k;return [f,(W/2-cams[0][0]*z)*dpr-p.ox*f,(H/2-cams[0][1]*z)*dpr-p.oy*f]
}
function cityCobre(folga=0){
  if(!cityPintura)return false
  const [f,x,y]=cityLugar();return f>.87&&f<1.15&&x<=-folga&&y<=-folga&&x+cityCanvas.width*f>=cv.width+folga&&y+cityCanvas.height*f>=cv.height+folga
}
function cityPosa(){const [f,x,y]=cityLugar();cityCanvas.style.transform='translate3d('+(x/dpr).toFixed(3)+'px,'+(y/dpr).toFixed(3)+'px,0) scale('+f.toFixed(5)+')'}
function paintCity(){
  // A sobra vai quase toda para o lado em que a câmera corre.
  const m=cityMargem(),n=Math.hypot(...cityRumo),d=v=>n>.4?Math.round(v/n*m*.7):0
  const c=cityContext,k=z*dpr,ox=Math.round((W/2-cams[0][0]*z)*dpr)+m-d(cityRumo[0]),oy=Math.round((H/2-cams[0][1]*z)*dpr)+m-d(cityRumo[1]),geral=cityGeral(),w=cityCanvas.width,h=cityCanvas.height
  c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='low'
  for(const q of cityTiles){
    // Bordas em pixel inteiro: vizinhos compartilham a mesma linha, sem emenda.
    const x0=Math.round(q.x*k+ox),y0=Math.round(q.y*k+oy),x1=Math.round((q.x+TILE_W)*k+ox),y1=Math.round((q.y+TILE_H)*k+oy)
    if(x0>=w||y0>=h||x1<=0||y1<=0)continue
    if(q.chave!==null)c.drawImage(q.cv,x0,y0,x1-x0,y1-y0)
    else{const a=geral.width/TILE_COLS,b=geral.height/TILE_ROWS;c.drawImage(geral,q.c*a,q.r*b,a,b,x0,y0,x1-x0,y1-y0)}
  }
  cityPlates(c,k,ox,oy);cityPintura={k,ox,oy};cityPinturas++
}
let cityPinturas=0
// ---------- toque ----------
// Construção sob um ponto do mundo: primeiro o desenho (respeita a transparência), depois o lote e, por fim, a muralha.
function predioNoPonto(x,y){
  for(let n=cityItems.length-1;n>=0;n--){
    const k=cityItems[n];if(!k.art||k.decor||x<k.x-k.w/2||x>k.x+k.w/2||y>k.y||y<k.y-k.h)continue
    const u=Math.floor(((x-k.x)/k.w+.5)*64),v=Math.floor((1+(y-k.y)/k.h)*64)
    if((maskOf(k.art)?.[(Math.min(63,u)+Math.min(63,v)*64)*4+3]??255)>44)return k.i
  }
  const id=lotAt(x,y,1.12);if(id){const i=lotOwner(s,id);return i>=0?i:null}
  const [gx,gy]=cityGatePoint();return onWall(x,y)||Math.abs(x-gx)<95&&y>gy-150&&y<gy+90?12:null
}
function pickCity(sx,sy){
  const [x,y]=worldPoint(sx,sy),i=predioNoPonto(x,y)
  if(i!==null)return ()=>typeof selectBuilding==='function'?selectBuilding(i):buildingUI(i)
  const id=lotAt(x,y,1.12);if(id)return ()=>openLot(id)
}
function openLot(id){
  lotPick={id,at:performance.now()}
  if(lotUnlocked(id,s.levels[0])){chosenLot=id;construction(id)}
}
function drawLotPick(){
  if(!lotPick||placement)return
  const {id,at}=lotPick,l=cityLot(id);if(!l||performance.now()-at>4200&&!panel){lotPick=null;return}
  const livre=lotUnlocked(id,s.levels[0]);traceShape(lotShape(id,1.02));g.fillStyle=livre?'rgba(255,226,150,.13)':'rgba(30,22,14,.22)';g.fill();g.lineWidth=5/Math.max(.6,z);g.strokeStyle='rgba(30,20,8,.4)';g.stroke();g.lineWidth=2.4/Math.max(.6,z);g.strokeStyle=livre?'#ffdf93':'#d3ab66';g.stroke()
  if(!livre)overlay.push(()=>{const [cx,cy]=screen(...lotCenter(id)),texto=(l.uso==='produtivo'?'Produção e tendas':'Estrutura principal')+' · Castelo nível '+l.nivel;g.save();g.font='bold 14px "Coroas Serifa",Georgia,serif';const w=g.measureText(texto).width+46,x=Math.max(8,Math.min(W-w-8,cx-w/2)),y=Math.max(120,cy-58*Math.max(.7,z)-24)
    g.fillStyle='#211a10f0';g.beginPath();g.roundRect(x,y,w,32,5);g.fill();g.strokeStyle='#c39a57';g.lineWidth=1.4;g.stroke();const im=cadeado();if(im)g.drawImage(im,x+9,y+4,20,24);g.fillStyle='#fff0c6';g.textBaseline='middle';g.textAlign='left';g.fillText(texto,x+35,y+17);g.restore()})
}
// ---------- avisos sobre as construções ----------
// Cada barra é pintada uma vez por segundo numa figura pequena; por quadro só há a cópia.
const barCache=new Map()
function workBar(cx,cy,job,arte='medal_build'){
  const texto=secs(job.end-s.t),f=Math.round(workFraction(job)*60)/60,key=job.id+'/'+job.kind;let b=barCache.get(key)
  if(!b||b.texto!==texto||b.f!==f||b.dpr!==dpr){
    if(barCache.size>24)barCache.clear()
    const cv2=b?.cv||document.createElement('canvas'),c=cv2.getContext('2d');c.font='bold 11px "Coroas Serifa",Georgia,serif';const w=Math.max(64,Math.ceil(c.measureText(texto).width)+30),lw=w+30,lh=30
    cv2.width=Math.ceil(lw*dpr);cv2.height=Math.ceil(lh*dpr);c.setTransform(dpr,0,0,dpr,0,0);const x=24,y=8
    c.fillStyle='rgba(0,0,0,.35)';c.fillRect(x-1,y+1,w+4,18);c.fillStyle='#8a662f';c.fillRect(x-1.5,y-1.5,w+3,17);c.fillStyle='#0f0d09';c.fillRect(x,y,w,14)
    const o=c.createLinearGradient(0,y,0,y+14);o.addColorStop(0,'#d99a3c');o.addColorStop(.5,'#8d5517');o.addColorStop(1,'#5c330b');c.fillStyle=o;c.fillRect(x,y,w*f,14);c.fillStyle='rgba(255,240,190,.16)';c.fillRect(x,y,w,4)
    c.font='bold 11px "Coroas Serifa",Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=3;c.strokeStyle='#120c05';c.strokeText(texto,x+w/2+5,y+7.5);c.fillStyle='#fff0c4';c.fillText(texto,x+w/2+5,y+7.5)
    const m=textures.get(arte);if(m)c.drawImage(m,2,1,28,28*m.height/m.width);b={cv:cv2,texto,f,dpr,w:lw,h:lh};barCache.set(key,b)
  }
  g.drawImage(b.cv,cx-b.w/2,cy-b.h/2,b.w,b.h);return b.w
}
const sealCache=new Map()
function resourceSeal(id){
  const key=id+dpr;let c=sealCache.get(key);if(c)return c
  c=document.createElement('canvas');c.width=c.height=Math.ceil(52*dpr);const k=c.getContext('2d');k.setTransform(dpr,0,0,dpr,26*dpr,22*dpr)
  k.shadowColor='rgba(0,0,0,.6)';k.shadowBlur=5*dpr;k.beginPath();k.moveTo(-6,14);k.lineTo(0,24);k.lineTo(6,14);k.fillStyle='#8a662f';k.fill();k.beginPath();k.arc(0,0,18,0,7);k.fill();k.shadowBlur=0
  const l=k.createRadialGradient(-5,-7,2,0,0,17);l.addColorStop(0,'#5d6a4c');l.addColorStop(1,'#1c2318');k.beginPath();k.arc(0,0,15,0,7);k.fillStyle=l;k.fill();k.lineWidth=1.2;k.strokeStyle='#e6c176';k.stroke()
  const a=textures.get(id);if(a)k.drawImage(a,-12,-12,24,24*a.height/a.width);sealCache.set(key,c);return c
}
// Filas em andamento aparecem no prédio responsável.
function jobHome(j){return j.kind==='train'?[schools[j.i],soldiers[j.i]]:j.kind==='tech'?[8,'medal_book']:j.kind==='heal'?[slotsOf(3).find(i=>s.levels[i]>0),'item_medkit']:j.kind==='trap'?[12,'medal_target']:j.kind==='forge'?[FERRARIA,'item_build900']:null}
// O lote sugerido só muda quando a cidade muda.
let focusMemo=['',null]
function focusLot(){const key=focusId+'/'+s.levels[0]+'/'+cityKey.length+'/'+(s.layout||[]).join();if(focusMemo[0]!==key)focusMemo=[key,suggestParcel(s,focusId)];return focusMemo[1]}
function cityLabels(){
  const nomes=localStorage.iconLabels==='1',visivel=(cx,cy)=>cx>16&&cx<W-16&&cy>70&&cy<H-90
  const barra=(i,j,arte,sobe=0)=>{if(i===undefined||!s.levels[i]&&j.kind!=='build')return;const [x,y]=buildingSpot(s,i),[cx,cy]=screen(x,y+(i===12?-20:14)-sobe);if(visivel(cx,cy))hitLabels.push([cx,cy,workBar(cx,cy,j,arte),()=>j.kind==='build'?(typeof selectBuilding==='function'?selectBuilding(i):buildingUI(i)):job(j.id)])}
  for(const j of s.jobs){if(j.kind==='build'){if(typeof obraBotoes==='undefined'||!obraBotoes.has(j.id)&&!obraFechando.has(j.id))barra(j.i,j,'medal_build')}else{const h=jobHome(j);if(h&&j.start<=s.t)barra(h[0],j,h[1])}}
  if(placement)return
  if(nomes)for(const k of cityItems){if(k.i===undefined||!s.levels[k.i])continue;const [cx,cy]=screen(k.x,k.y+18);if(!visivel(cx,cy)||z<.42)continue;const w=banner(cx,cy,(k.i===15?'Reunião':names[k.i])+' · '+s.levels[k.i],k.i===focusId?'hot':'plain',11);hitLabels.push([cx,cy,w,k.abrir])}
  // Colheita pronta: um selo por recurso, na primeira unidade que produz.
  if(z>=.34)[1,5,6,7].forEach((i,k)=>{if(!s.levels[i]||collectable(s,k)<20)return;const [x,y]=buildingSpot(s,i),[cx,cy]=screen(x,y-88),by=cy+(low?0:Math.sin(time/300+k)*3);if(!visivel(cx,by))return;g.drawImage(resourceSeal(materials[k]),cx-26,by-22,52,52);hitLabels.push([cx,by,44,()=>cmd('collect',{i:k})])})
  // Vigia: marcha inimiga a caminho.
  if(s.levels[13]&&typeof invasionList==='function'&&invasionList().length&&textures.has('medal_army')){const [x,y]=buildingSpot(s,13),[cx,cy]=screen(x,y-120),d=28+Math.sin(time/330)*2;if(visivel(cx,cy)){g.drawImage(textures.get('medal_army'),cx-d/2,cy-d/2,d,d);hitLabels.push([cx,cy,38,()=>defense()])}}
  // Objetivo atual ainda não erguido: martelo sobre o lote sugerido.
  if(focusId>0&&!s.levels[focusId]&&!s.jobs.some(j=>j.kind==='build')&&!castleLock(s,focusId)&&focusId!==12){const id=focusLot();if(id){const [cx,cy]=screen(...lotCenter(id)),p=low?0:.5+.5*Math.sin(time/320),d=25+p*2,m=textures.get('medal_build');if(m&&visivel(cx,cy)){g.globalAlpha=.92;g.drawImage(m,cx-d/2,cy-d/2-4-p*2,d,d);g.globalAlpha=1;hitLabels.push([cx,cy-4,40,()=>{chosenLot=id;buildingUI(focusId)}])}}}
}
// ---------- vida: fogo, água, panos, tropas ----------
// Todos os efeitos saem de uma folha só (cidade_fx); cada ponto tem fase própria e nada é desenhado fora da tela.
function fxDraw(id,quadro,x,y,w,h,espelho=false){
  let [sx,sy,fw,fh,n,c]=CITY_FX[id],q=((quadro%n)+n)%n,im=liveArt('cidade_fx');if(!im)return
  // Panos nas cores do brasão do jogador: mesma grade de quadros, em folha própria.
  if(PANO_MARCA[id]){const p=panosDaCidade();if(p){im=p[id];sx=sy=0}}
  else if(id==='chama'||id==='chama2'){const p=luzFolha(id);if(p){im=p;sx=sy=0}}
  if(espelho){g.save();g.translate(2*x+w,0);g.scale(-1,1)}
  g.drawImage(im,sx+(q%c)*fw,sy+Math.floor(q/c)*fh,fw,fh,x,y,w,h);if(espelho)g.restore()
}
const fase=n=>mod1(n*.61803398875+.13)
// Chamas e panos não saem do lugar: quanto cada um está encoberto só é medido quando a cidade muda.
let fixos=new Map(),fixosKey=null
function fixedHidden(id,...r){if(fixosKey!==depthKey){fixos=new Map();fixosKey=depthKey}let v=fixos.get(id);if(v===undefined){v=hiddenPart(...r);if(depthMap)fixos.set(id,v)}return v}
// Chama presa ao braseiro ou à fogueira: clarão no piso, halo, língua de fogo com passagem suave entre quadros e leve inclinação do vento.
// `pe` é a altura do suporte até o chão, em px do mundo. O recorte por paredes e construções vale em qualquer zoom.
const BRASEIRO_ARTE=[-18.4,-10.9,36,44,1.05]   // assets/cidade/portao.json: canto e tamanho a partir da boca do fogo, na escala 1,05
function flame(x,y,e,k,night,d,pe=17.6*e,chave='f'+k){
  if(!onCamera(x,y,70))return
  const w=25*e,h=37.5*e,passo=time/72+k*5.3,t=low?4:Math.floor(passo),meio=low?0:passo-t,treme=low?0:.5+.28*Math.sin(time/210+k*2.1)+.22*Math.sin(time/83+k),cor=luzDaCidade()||'255,150,56'
  const q=fixedHidden(chave,x-w*.25,y-h*.55,w*.5,h*.5,d);if(q>.5)return
  if(z>.3){
    // Luz que o fogo joga no chão em volta do pé: elipse deitada, mais forte à noite.
    const r=(40+34*night)*e*(1+.05*treme);g.globalAlpha=.10+.05*treme+night*.30;g.drawImage(radialTexture(cor),x-r,y+pe-r*.52,r*2,r*1.04);g.globalAlpha=1
    glow(x,y-h*.28,(30+4*treme)*e,cor,.14+night*.30+.05*treme)
  }
  if(z>.5&&!cenaAgil){const n=vidaNivel().brasas;if(n)brasas(x,y,e,k,n)}
  const nome=k%2?'chama':'chama2',espelho=k%4>1,X=x-w/2,Y=y-h*.94,pende=low?0:(vento()*.10+.05*Math.sin(time/470+k*1.7)),folga=h*.18
  drawBehind(X-folga,Y,w+folga*2,h,d,()=>{
    g.save();g.transform(1,0,-pende,1,pende*y,0);fxDraw(nome,t,X,Y,w,h,espelho)
    if(meio>.02&&z>.5){g.globalAlpha=meio;fxDraw(nome,t+1,X,Y,w,h,espelho)}
    g.restore()
  },null,fixedHidden(chave+'r',X-folga,Y,w+folga*2,h,d),chave)
}
// Braseiro como peça: mesma figura da pintura, com sombra no chão e escondido pelo que estiver na frente.
function braseiroPeca(x,y,e,n,d){
  const im=textures.get('cidade_braseiro');if(!(im?.naturalWidth||im?.width)||!onCamera(x,y,50))return
  const [a,b,l,h,base]=BRASEIRO_ARTE,k=e/base,X=x+a*k,Y=y+b*k,L=l*k,A=h*k
  drawBehind(X,Y,L,A,d,()=>{oval('rgba(24,22,16,.34)',x+5*k,y+19*k,15*k,6*k);g.drawImage(im,X,Y,L,A)},null,fixedHidden('b'+n,X,Y,L,A,d),'b'+n)
}
// Pano ao vento: 12 quadros; ritmo e amplitude aparente variam de um mastro para outro.
function cloth([u,v,h,tipo,e],n){
  const [x,y]=parcelPoint(u,v,h),[x0,y0,w,a]=CITY_CLOTH['pano'+tipo];if(!onCamera(x,y,80))return
  const passo=tipo===1?86:118,quadro=low?2:Math.floor(time/(passo*(1+.22*fase(n)))+fase(n+7)*12),X=x+x0*e,Y=y+y0*e,L=w*e,A=a*e
  drawBehind(X,Y,L,A,u+v+.3,()=>fxDraw('pano'+tipo,quadro,X,Y,L,A),null,fixedHidden('p'+n,X+L*.2,Y+A*.1,L*.6,A*.7,u+v+.3),'p'+n)
}
function waterfalls(){
  CITY_FALLS.forEach(([x,y,w,h,px,py,larg],n)=>{
    if(!onCamera(x+w/2,y+h/2,Math.max(w,h)/2+40))return
    fxDraw('queda'+n,Math.floor(time/62+n*5),x,y,w,h)
    // batida na lagoa: espuma que ferve e anéis que se afastam
    g.save();for(let i=0;i<2;i++){const f=mod1(time/(2600+n*340)+i/2),r=larg*(.75+f*1.15);g.globalAlpha=.30*Math.sin(f*Math.PI)*(1-f*.4);fxDraw('anel',0,px-r/2,py-r*.30+6,r,r*.60)}
    const a=larg*1.35;g.globalAlpha=.85;fxDraw('espuma',Math.floor(time/105+n*3),px-a/2,py-a*.30,a,a*.46);g.restore();motionStats.water+=3
  })
}
function cityWater(){
  if(low||z<.26)return
  waterfalls();g.save()
  // Ondulações curtas que nascem, andam um pouco e somem; margens que respiram.
  CITY_LIVE.ondas.forEach(([x,y,r],n)=>{if(z<.42&&n%2||!onCamera(x,y,r))return;const T=5200+3600*fase(n),f=mod1(time/T+fase(n+3)),a=Math.sin(f*Math.PI);if(a<.06)return;const w=r*2.1,h=w*.36;g.globalAlpha=.40*a;fxDraw('onda',n+Math.floor(time/T+fase(n+3)),x-w/2+(f-.5)*10*(n%2?1:-1),y-h/2+(f-.5)*3,w,h,n%3===1);motionStats.water++})
  CITY_LIVE.margens.forEach(([x,y,dir,lado],n)=>{if(z<.42&&n%2||!onCamera(x,y,40))return;const f=.5+.5*Math.sin(time/(1300+500*fase(n))+n);g.globalAlpha=.16+.30*f;fxDraw('margem',n,x-22,y-16.5+lado*(1.5+2.2*(1-f)),44,33,dir<0);motionStats.water++})
  const f=CITY_PLAN.fonte,[x,y]=parcelPoint(f.u,f.v,f.h);if(ETAPAS_CIDADE[cityStage()].fonte&&onCamera(x,y,110)){for(let i=0;i<(cenaAgil?0:2);i++){const q=mod1(time/2300+i*.5);g.globalAlpha=.32*Math.sin(q*Math.PI);const r=52+q*58;fxDraw('anel',0,x-r/2,y-12-r*.30,r,r*.60)}g.globalAlpha=.88;fxDraw('fonte',Math.floor(time/80),x-80,y-85,160,130)}
  g.restore()
}
// Postos e rondas (células do plano e altura): conferidos por cidade-test.py contra o mapa de profundidade e o piso.
const CITY_GUARDS=[[-10.93,-11.35,232],[-12.85,-9.43,232],[-7.0,-7.55,112],[-9.05,-5.5,112],[3.3,-1.95,112],[2.4,1.4,112],[11.4,-1.5,0],[11.4,.78,0],[23.7,-1.05,-3],[23.7,.55,-3],[-16.0,-.95,112],[21.35,22.60,76],[21.95,10.55,76],[-7.85,21.95,76]]
// Sentinelas no caminho da muralha, duplas na praça e na avenida, e o treino no pátio das armas: trajetos curtos.
const CITY_PATROLS=[[[20.95,4.6,28],[20.95,9.0,28]],[[20.95,12.4,28],[20.95,19.8,28]],[[19.6,20.95,28],[9.0,20.95,28]],[[6.5,20.95,28],[-5.6,20.95,28]],[[-9.9,20.95,28],[-19.6,20.95,28]],[[20.95,-4.6,28],[20.95,-13.0,28]],
 [[-6.4,-4.2,112],[-4.3,-1.2,112],[.75,-.55,112]],[[8.2,-.25,0],[12.6,-.25,0]],[[-15.6,6.2,112],[-12.4,6.4,112]],[[-12.2,4.2,112],[-14.6,3.9,112]]]
const PATROL_ROUTES=CITY_PATROLS.map(p=>p.map(pathPoint))
function activity(){
  const atores=[]
  vidaStats.fumaca=vidaStats.brasas=vidaStats.oficios=0;vidaPaisagem(vidaNivel())
  const etapa=ETAPAS_CIDADE[cityStage()];if(etapa.fogueira){const [u,v,h,e]=etapa.fogueira,[x,y]=parcelPoint(u,v,h);atores.push({s:u+v+.1,pinta:()=>flame(x,y,e,3,night(),u+v,2,'fogueira')})}
  CITY_LIVE.fogos.forEach(([u,v,h,e],n)=>{if(!etapaTem('fogos',n))return;const [x,y]=parcelPoint(u,v,h);if(etapa.pecas?.includes(n))atores.push({s:u+v+.08,pinta:()=>braseiroPeca(x,y,e,n,u+v)});atores.push({s:u+v+.1,pinta:()=>flame(x,y,e,n,night(),u+v)})})
  portaoVeste(atores)
  CITY_LIVE.panos.forEach((p,n)=>etapaTem('panos',n)&&atores.push({s:p[0]+p[1],pinta:()=>cloth(p,n)}))
  villageMotion(atores)
}
// ---------- câmera ----------
function townBaseScale(){return Math.max(cityCover(),Math.min(W/740,H/1150,1.1))}
const cityCover=()=>Math.max(W/CITY_W,H/CITY_H)
// Menor zoom: a pintura cobre a tela inteira, sem nenhuma área vazia. Maior: até onde a arte aguenta.
function cityFitZoom(){return cityCover()/townBaseScale()}
const CITY_ZOOM_MAX=1.95
// Enquadramento inicial em qualquer proporção de tela: o castelo logo abaixo do topo, a cidade descendo até a base.
function townHome(){
  const k=townBaseScale()*TOWN_ZOOM,arte=s?castleSkin(s.levels[0]):null,topo=buildingPosition(s||{},0)[1]-(arte?artHeight(arte.id,arte.largura)||arte.largura*.8:300)
  // O alto do castelo logo abaixo da barra de recursos; a cidade ocupa o resto da tela.
  return [-24,topo-Math.min(172,H*.19)/k+H/2/k,TOWN_ZOOM]
}
let camFresh=localStorage.cityCamera!==String(CITY_CAMERA);if(camFresh)cams[0]=townHome()
let camGlide=null,camInertia=null
function glideTo(x,y,zoomTo=cams[0][2],ms=380){
  camInertia=null
  if(low||typeof performance==='undefined'){cams[0]=[x,y,zoomTo];clampTownCamera();return}
  camGlide={mundo:0,from:cams[0].slice(),to:[x,y,zoomTo],at:performance.now(),ms};acordaQuadro()
}
// Deslize da câmera do lado em que se está (cidade ou reino). Longe demais, salta para perto e desliza só o trecho final:
// atravessar o reino inteiro em movimento obrigaria a repintar o chão a cada quadro.
function camDesliza(to,ms=420,manter=false){
  if(!world)return glideTo(to[0],to[1],to[2],ms)
  camInertia=null;if(!manter)camSegue=null
  if(low){cams[1]=camLimita(to.slice());queueRealmCoordinates();saveCam();acordaQuadro();return}
  const k=Math.min(cams[1][2],to[2]),dx=to[0]-cams[1][0],dy=to[1]-cams[1][1],n=Math.hypot(dx/W,dy/H)*k,limite=1.15
  const from=n>limite?[to[0]-dx*.55/n,to[1]-dy*.55/n,to[2]]:cams[1].slice()
  cams[1]=from.slice();camGlide={mundo:1,from,to:to.slice(),at:performance.now(),ms};acordaQuadro()
}
// Câmera presa a uma marcha: { dono, id }. Qualquer toque no mapa solta (stopCamera).
let camSegue=null
function stopCamera(){camGlide=null;camInertia=null;if(camSegue){camSegue=null;if(typeof marchaFaixa==='function')marchaFaixa()}}
function stepRealmCamera(){
  if(camGlide?.mundo===1){
    const n=performance.now(),f=Math.min(1,(n-camGlide.at)/camGlide.ms),e=1-Math.pow(1-f,3),{from,to}=camGlide
    cams[1]=camLimita([from[0]+(to[0]-from[0])*e,from[1]+(to[1]-from[1])*e,from[2]*Math.pow(to[2]/from[2],e)]);queueRealmCoordinates();if(f>=1){camGlide=null;saveCam()}
  }else if(camSegue&&!points.size){
    const p=typeof marchaVistaPonto==='function'&&marchaVistaPonto(camSegue)
    if(!p){camSegue=null;if(typeof marchaFaixa==='function')marchaFaixa();return}
    const [x,y]=project(p);if(Math.abs(x-cams[1][0])+Math.abs(y-cams[1][1])>.05){cams[1]=camLimita([x,y,cams[1][2]]);queueRealmCoordinates()}
  }
}
function stepTownCamera(){
  const n=performance.now()
  if(camGlide?.mundo===1)camGlide=null
  if(camGlide){const f=Math.min(1,(n-camGlide.at)/camGlide.ms),e=1-Math.pow(1-f,3),{from,to}=camGlide
    cams[0]=[from[0]+(to[0]-from[0])*e,from[1]+(to[1]-from[1])*e,from[2]*Math.pow(to[2]/from[2],e)];if(f>=1){camGlide=null;saveCam()}}
  else if(camInertia){const d=Math.min(48,n-camInertia.at);camInertia.at=n;const k=scaleNow();cams[0][0]-=camInertia.vx*d/k;cams[0][1]-=camInertia.vy*d/k
    const a=Math.exp(-d/210);camInertia.vx*=a;camInertia.vy*=a;if(Math.hypot(camInertia.vx,camInertia.vy)<.02){camInertia=null;saveCam()}}
}
function clampTownCamera(){
  const c=cams[0];c[2]=Math.max(cityFitZoom(),Math.min(CITY_ZOOM_MAX,c[2]))
  const k=townBaseScale()*c[2],a=W/2/k,b=H/2/k
  c[0]=Math.max(CITY_X+a,Math.min(CITY_X+CITY_W-a,c[0]));c[1]=Math.max(CITY_Y+b,Math.min(CITY_Y+CITY_H-b,c[1]))
}
function scaleNow(){return cams[world][2]*(world?1:townBaseScale())}
// ---------- quadro ----------
// Preserva o ritmo do requestAnimationFrame e evita acumular erro em telas de 90/120 Hz.
let cityFrameDue=0,cityFrameInterval=0
function cityFrameReady(t,fps){
  const interval=1000/fps
  if(!cityFrameDue||cityFrameInterval!==interval||t-cityFrameDue>250){cityFrameDue=t+interval;cityFrameInterval=interval;return true}
  if(t+.65<cityFrameDue)return false
  cityFrameDue+=interval;if(cityFrameDue<=t)cityFrameDue=t+interval
  return true
}
let sceneFrames=0,sceneCam=null,sceneSkip=0,sceneLive=0,scenePaintMs=0,camMovedAt=-1e9,lastCam='',townFrameAt=0,townSlow=0,townAdaptAt=0
// Mede o intervalo real entre quadros durante o arraste e reduz a resolução interna se o aparelho não acompanha.
function townAdapt(t,agil){
  const dt=t-townFrameAt;townFrameAt=t
  if(agil&&dt<150)townSlow=dt>25?Math.min(60,townSlow+1):Math.max(0,townSlow-.5)
  if(graphicMode!=='auto')return
  if(!agil&&t-camMovedAt>800)vidaRitmo(t,dt,cityFrameInterval)
  if(!agil&&townSlow>=14&&t-townAdaptAt>2500&&adaptiveDpr>1.25){adaptiveDpr=Math.max(1.25,adaptiveDpr-.25);townAdaptAt=t;townSlow=0;resize()}
}
// Com a cidade parada só pede ao navegador o quadro que vai desenhar: cada pedido, mesmo descartado, custa uma composição
// inteira (em tela de 120 Hz seriam 120 por segundo para desenhar 30). Toque ou câmera em movimento acordam o laço na hora.
let quadroTimer=0
function proximoQuadro(t){
  if(!world&&!cenaAgil&&!placement&&cityFrameDue&&Math.abs(t-cityFrameDue)<=250){
    const espera=(t+.65<cityFrameDue?cityFrameDue:cityFrameDue+cityFrameInterval)-t-9
    if(espera>8){quadroTimer=setTimeout(()=>{quadroTimer=0;requestAnimationFrame(draw)},espera);return}
  }
  else if(world&&!quadroTimer){const espera=realmDescanso(t);if(espera>8){quadroTimer=setTimeout(()=>{quadroTimer=0;requestAnimationFrame(draw)},espera);return}}
  requestAnimationFrame(draw)
}
function acordaQuadro(){if(quadroTimer){clearTimeout(quadroTimer);quadroTimer=0;requestAnimationFrame(draw)}}
if(typeof addEventListener==='function')addEventListener('pointerdown',acordaQuadro,{capture:true,passive:true})
// Memória por mundo: 25 s depois de sair de um lado, o jogo solta o que só ele usa. Ida e volta rápida não refaz nada.
// No mapa saem os ladrilhos da cidade fora da última vista (a vista volta pronta); na cidade, as telas do reino e as folhas de animação.
let mundoDe=0,mundoDesde=0,mundoSolto=true
function mundoMemoria(t){
  if(world!==mundoDe){mundoDe=world;mundoDesde=t;mundoSolto=false}
  if(mundoSolto||t-mundoDesde<25000)return
  mundoSolto=true
  if(world)for(const q of cityTiles){if(q.cv&&!tileVisible(q,160,cams[0][2])){q.cv.width=q.cv.height=0;q.cv=null;q.chave=null;q.res=0}}
  else{animaLimpa(t,true);realmCache=null;mapStatic.width=mapStatic.height=0;worldMipTrim(0);realmContentState=null}
}
function draw(t){
  proximoQuadro(t)
  if(!s||!artReady||document.hidden)return
  mundoMemoria(t);time=t;luzDoMundo()
  if(world){
    if(typeof ancorasQuadro==='function')ancorasQuadro(t)
    // A transformação da camada viva só é desfeita ao chegar da cidade ou quando ela é redesenhada: apagá-la em todo quadro
    // devolvia castelos, criaturas e fogo ao enquadramento antigo sempre que o dedo ficava um quadro sem andar.
    if(sceneCam){sceneCam=null;camRepinta();if(cv.style.transform)cv.style.transform=''}
    if(cityCanvas.style.display!=='none')cityCanvas.style.display='none'
    stepRealmCamera();drawRealmFrame(t);return
  }
  if(cityCanvas.style.display==='none'){cityCanvas.style.display='';lastCam=''}
  if(mapStatic.style.display!=='none'){mapStatic.style.display='none';mapLabels.style.display='none'}
  const agil=points.size>0||!!camGlide||!!camInertia||t-camMovedAt<200;cenaAgil=agil;if(agil||placement)acordaQuadro()
  // Em movimento acompanha a tela (60, 90 ou 120 Hz): o quadro só transforma camadas prontas. O limite vale para a cena parada.
  if(agil||placement)cityFrameDue=0;else if(!cityFrameReady(t,low?12:(graphicMode==='high'||graphicMode==='ultra')?60:30))return
  const inicio=performance.now();time=t
  // Primeiro quadro com a partida aberta: enquadra pelo castelo que o jogador tem.
  if(camFresh){camFresh=false;cams[0]=townHome()}
  stepTownCamera();clampTownCamera();z=scaleNow()
  cityAjusta()
  // Todas as camadas deste quadro usam a mesma câmera, já presa ao pixel da tela.
  const livre=cams[0];cams[0]=camAlinhada(livre,z,cityPintura?cityPintura.k/dpr:z)
  try{cidadeQuadro(t,agil,inicio)}finally{cams[0]=livre}
}
function cidadeQuadro(t,agil,inicio){
  const cam=cams[0][0]+','+cams[0][1]+','+z;let moveu=false
  if(cam!==lastCam){if(lastCam){camMovedAt=t;const [x,y]=lastCam.split(',').map(Number);cityRumo=[(cams[0][0]-x)*z*dpr,(cams[0][1]-y)*z*dpr]}lastCam=cam;moveu=true}
  if(typeof ancorasQuadro==='function')ancorasQuadro(t)
  syncCity(t);bakeCity(t);if(depthDue&&sceneFrames>5&&!agil){depthStep();if(depthStage===12&&depthKey&&depthReady())depthDue=false}
  // Parado: devolve a nitidez exata depois de um zoom e recentra a sobra para o próximo gesto.
  if(!agil&&cityPintura&&(cityPintura.k!==z*dpr||t-camMovedAt>420&&!cityCobre(cityMargem()*.45))){cityRumo=[0,0];cityMoved=true}
  const repinta=cityMoved||!cityCobre();if(repinta){paintCity();cityMoved=false}
  if(repinta||moveu)cityPosa()
  // Em movimento, a camada viva é redesenhada um quadro sim, outro não (um em três se o aparelho atrasa) e nunca no mesmo quadro
  // em que a cidade foi repintada; no intervalo ela só acompanha a câmera (transformação). Zoom largo redesenha já, para a borda não ficar vazia.
  if(agil&&!placement&&sceneCam&&Math.abs(z/sceneCam[2]-1.03)<.08&&((sceneSkip=(sceneSkip+1)%(townSlow>8?3:2))||repinta&&performance.now()-sceneLive<60)){
    camVivaPosa(sceneCam,cams[0][0],cams[0][1],z)
    sceneFrames++;scenePaintMs+=performance.now()-inicio;townAdapt(t,agil);return
  }
  if(cv.style.transform)cv.style.transform='';sceneCam=[cams[0][0],cams[0][1],z];sceneLive=performance.now()
  g=sceneContext;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height)
  const k=dpr*z;g.setTransform(k,0,0,k,(W/2-cams[0][0]*z)*dpr,(H/2-cams[0][1]*z)*dpr)
  overlay=[];hitLabels=[]
  // O primeiro quadro mostra a cidade; gente, água e fogo entram logo em seguida.
  if(!placement&&sceneFrames>1){cityWater();activity();}
  drawBursts();drawPreview();drawLotPick()
  g.setTransform(dpr,0,0,dpr,0,0);luzDaCena();drawWeather()
  if(typeof ring==='undefined'||!ring)cityLabels()
  for(const f of overlay)f()
  if(typeof placeRing==='function')placeRing()
  if(!placement&&sceneFrames>1)vozesQuadro(t)
  sceneFrames++;scenePaintMs+=performance.now()-inicio;townAdapt(t,agil)
}
requestAnimationFrame(draw)

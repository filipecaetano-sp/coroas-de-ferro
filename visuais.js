// Aparências da Loja Real em cena: cor do título, fundo do perfil, estandarte vivo, rastro de marcha, chegada, fogo, portão e praça.
// Só desenho: nada aqui muda número do jogo. O que está equipado vem de visualDe(b), o mesmo para mim e para os outros reinos.
// Prévia da loja: por alguns segundos a peça aparece só na minha tela, sem equipar nem gravar nada.
let visualProva=null
const visualVe=b=>visualProva&&b===s?{...visualDe(b),[visualProva.campo]:visualProva.id}:visualDe(b)
function visualTesta(grupo,id){
  const campo=LOJA_CAMPO[grupo],cena=cosmeticoCena(grupo);if(!campo||!cena)return
  closeAll();visualProva={campo,id,grupo,ate:time+14000,t0:0};cityKey='';cityState=null;$('#prova')?.remove()
  if(cena==='cidade'){if(world)switchMap(0);const [x,y]=grupo==='portoes'?cityGatePoint():grupo==='pracas'?parcelPoint(...PRACA_PONTO):parcelPoint(-5,-3,112);glideTo(x,y-(grupo==='pracas'?20:40),grupo==='luzes'?1.1:1.9)}
  else{if(!world)switchMap(1);center(s.base)}
  const el=document.createElement('div');el.id='prova';el.innerHTML='<span><b>Prévia</b>'+esc(perfilItem(grupo,id).nome)+'</span><button type="button" onclick="visualProvaFim()">Encerrar</button>';document.body.append(el)
}
function visualProvaFim(){visualProva=null;cityKey='';cityState=null;$('#prova')?.remove()}
// Ligar as molduras da loja ao brilho de prestigio.js: comum e rara ficam paradas; épica, lendária e imperial têm graus próprios.
BRILHO_GRAU.push({per:6400,metal:.5,pedra:.55,ouro:3},{per:4300,metal:.8,pedra:1,ouro:6,aura:.35},{per:3200,metal:1,pedra:1,ouro:11,aura:.8})
for(const c of LOJA_COSMETICOS)if(c.grupo==='molduras'){const n={epica:7,lendaria:8,imperial:9}[c.raridade];if(n)BRILHO_ARTE[c.arte]=n}
Object.assign(BRILHO_ARTE,{moldura_cidadela:2,moldura_caravana:2,moldura_presas:2,moldura_auroras:3,moldura_marcos:3,moldura_lider:3,moldura_arena:3,moldura_prosperidade:4,moldura_campeao:8,moldura_trono:9})
// Partículas e halo de cada tema: [cor da partícula, cor do halo, desce em vez de subir].
const BRILHO_TEMA={moldura_chamas:['255,150,60','255,110,40'],moldura_dragao:['255,120,70','255,90,50'],moldura_obsidiana:['255,140,60','255,120,50'],moldura_gelo:['200,235,255','150,205,255',1],moldura_inverno:['225,244,255','170,215,255',1],
  moldura_tempestade:['170,220,255','130,180,255'],moldura_eclipse:['206,160,255','170,110,255'],moldura_mare:['140,225,255','110,190,255'],moldura_floresta:['180,240,150','150,220,120'],moldura_diamantes:['240,250,255','214,236,255'],
  moldura_esmeraldas:['160,255,190','120,240,160'],moldura_rubis:['255,170,160','255,120,110'],moldura_safiras:['170,205,255','130,175,255'],moldura_vitral:['255,220,170','255,200,150']}
// Pedras que respiram, nos cantos e lados onde a arte as tem.
{const cantos=(cor,a=.15,r=.03)=>[[cor,a,a,r],[cor,1-a,a,r],[cor,a,1-a,r],[cor,1-a,1-a,r]]
 Object.assign(BRILHO_PEDRAS,{moldura_rubis:cantos('r'),moldura_esmeraldas:cantos('e'),moldura_safiras:cantos('s'),moldura_diamantes:cantos('d'),moldura_coroareal:[...cantos('s'),['s',.5,.86,.035]],moldura_solimperial:cantos('o'),moldura_ouroimperial:cantos('r'),moldura_eclipse:cantos('v'),
   moldura_trono:cantos('r'),moldura_chamas:cantos('o'),moldura_vitral:cantos('o')});Object.assign(BRILHO_COR,{e:'150,255,180',d:'226,244,255',v:'205,150,255'})}

// ---------- texto e perfil ----------
const VISUAL_TITULOS=['prata','esmeralda','safira','rubi','ouro','bronze','aurora']
const tituloHtml=(titulo,visual,tag='small',cls='')=>titulo?'<'+tag+' class="'+cls+'">'+(VISUAL_TITULOS.includes(visual?.corTitulo)?'<span class="tc tc-'+visual.corTitulo+'">'+esc(titulo)+'</span>':esc(titulo))+'</'+tag+'>':''
const fundoUrl=v=>{const f=v?.fundo&&perfilItem('fundos',v.fundo);return f&&textures.get(f.arte)?.src||''}
const fundoEstilo=v=>{const u=fundoUrl(v);return u?';--fundo:url('+u+')':''}

// ---------- partículas pequenas, desenhadas uma vez cada ----------
const visualSelos=new Map()
function visualSelo(tipo){
  let c=visualSelos.get(tipo);if(c)return c
  c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d');x.translate(16,16)
  const luz=(cor,r)=>{const q=x.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,'rgba('+cor+',1)');q.addColorStop(.35,'rgba('+cor+',.75)');q.addColorStop(1,'rgba('+cor+',0)');x.fillStyle=q;x.fillRect(-16,-16,32,32)}
  if(tipo.startsWith('folha')){x.fillStyle={folha0:'#d9822b',folha1:'#b3431d',folha2:'#e3b341'}[tipo];x.beginPath();x.moveTo(-13,0);x.quadraticCurveTo(-3,-10,13,0);x.quadraticCurveTo(-3,10,-13,0);x.fill();x.strokeStyle='#5b2a10';x.lineWidth=1.6;x.beginPath();x.moveTo(-14,0);x.lineTo(10,0);x.stroke()}
  else if(tipo==='petala'){x.fillStyle='#f39ab0';x.beginPath();x.moveTo(-11,2);x.bezierCurveTo(-8,-12,10,-10,12,1);x.bezierCurveTo(6,9,-6,10,-11,2);x.fill();x.fillStyle='#fbd3dc88';x.beginPath();x.ellipse(1,-2,6,3,0,0,7);x.fill()}
  else if(tipo==='floco'){x.strokeStyle='#f2fbff';x.lineWidth=2.2;x.lineCap='round';for(let i=0;i<3;i++){x.rotate(Math.PI/3);x.beginPath();x.moveTo(-12,0);x.lineTo(12,0);x.stroke();for(const l of [-1,1]){x.beginPath();x.moveTo(l*12,0);x.moveTo(l*7,0);x.lineTo(l*11,-4);x.moveTo(l*7,0);x.lineTo(l*11,4);x.stroke()}}}
  else if(tipo==='estrela'){luz('255,226,140',14);x.fillStyle='#fff6d2';x.beginPath();x.moveTo(-13,0);x.quadraticCurveTo(0,0,0,-13);x.quadraticCurveTo(0,0,13,0);x.quadraticCurveTo(0,0,0,13);x.quadraticCurveTo(0,0,-13,0);x.fill()}
  else luz('255,150,60',13)
  visualSelos.set(tipo,c);return c
}
const VISUAL_TIPOS={folhas:['folha0','folha1','folha2'],brasas:['brasa'],neve:['floco'],ouro:['estrela'],geada:['floco'],real:['estrela'],petalas:['petala']}
function visualGrao(tipo,x,y,r,a,gira=0){
  if(a<=.03||r<.5)return
  const c=visualSelo(tipo);g.globalAlpha=Math.min(1,a)
  if(gira){g.save();g.translate(x,y);g.rotate(gira);g.drawImage(c,-r,-r,r*2,r*2);g.restore()}else g.drawImage(c,x-r,y-r,r*2,r*2)
}
// Rastro da marcha: sai do meio da coluna e fica para trás. Quantidade segue o nível de animação do aparelho.
function visualRastro(b,j,x,y,dx,dy){
  const tipos=VISUAL_TIPOS[visualVe(b).marcha];if(!tipos||z<.2)return
  const n=low||localStorage.fxr==='1'?0:graphicMode==='ultra'?32:animaNivel()>1?26:animaNivel()>0?15:7,q=Math.hypot(dx,dy*2)||1,ux=dx/q,uy=dy/q,brasa=tipos[0]==='brasa',brilho=tipos[0]==='estrela',ga=g.globalAlpha
  for(let i=0;i<n;i++){
    const s_=animaSorte(j.id||1,i+40),q_=animaSorte(7,i),t=time/(2600+s_*1700)+s_*9,f=t%1,tras=-14+q_*96+f*70,lado=(s_-.5)*62+Math.sin(s_*40+f*5)*9+f*f*vento()*18,alto=brasa?6+f*46:46-f*46
    visualGrao(tipos[i%tipos.length],x-ux*tras-uy*2*lado,y-uy*tras+ux*lado*.5-alto,(brasa?4.2:brilho?6.4:6)*(1-f*f*.65),Math.min(1,f*9)*(1-f*f),brasa||brilho?0:f*6+s_*7)
  }
  g.globalAlpha=ga
}
// Estandarte vivo: acabamento por cima do pano, em mapa e cartão.
function visualEstandarte(tipo,x,y,l,t,sem=0,c=g){
  if(!tipo||l<14)return
  const antes=g;g=c;g.save()
  if(tipo==='franja'||tipo==='real'){
    // Franja de ouro presa à barra: cordões curtos que balançam.
    g.strokeStyle='#f1cd74';g.lineWidth=Math.max(.8,l*.022);for(let i=0;i<9;i++){const p=i/8,X=x+l*(.2+.6*p),Y=y+l*(.80+.10*(1-Math.abs(p-.5)*2)),b=Math.sin(t/420+i*.7+sem)*l*.012;g.beginPath();g.moveTo(X,Y);g.lineTo(X+b,Y+l*.085);g.stroke()}
    g.fillStyle='#ffe6a0';for(const k of [.14,.86]){g.beginPath();g.arc(x+l*k,y+l*.13,l*.035,0,7);g.fill()}
  }
  const tipos=VISUAL_TIPOS[tipo]
  if(tipos&&!low){const n=l>60?7:4;for(let i=0;i<n;i++){const s_=animaSorte(91+sem,i),f=(t/(2100+900*s_)+s_*5)%1,lado=i%2?1:-1,sobe=tipo==='brasas'
    visualGrao(tipos[0],x+l*(.5+lado*(.34+.12*s_)+Math.sin(f*6+i)*.03),y+l*(sobe?.95-f*.95:.02+f*.95),l*(sobe?.035:.05),Math.sin(f*Math.PI),tipo==='geada'?f*3:0)}}
  g.restore();g=antes
}
// ---------- chegada de tropa ----------
// Marca o fim da marcha enquanto ela ainda está na tela; o efeito toca uma vez no ponto de destino.
const chegadas=new Map(),CHEGADA_MS=1900
// Prévia no mapa: uma coluna de demonstração cruza diante da minha cidade e chega; não é marcha de verdade.
function visualProvaMapa(){
  if(!visualProva||!world)return;if(time>visualProva.ate)return visualProvaFim()
  const [x,y]=project(s.base),v=visualProva,ciclo=5200,f=(time%ciclo)/ciclo,a=[x-230,y+196],b=[x-40,y+150],p=Math.min(1,f/.68),X=a[0]+(b[0]-a[0])*p,Y=a[1]+(b[1]-a[1])*p,j={id:991,kind:'out',action:'attack',a:[400,120,60,0],start:0,end:1e9,p:s.base}
  if(v.campo==='chegada'){if(f<.68)marchaColuna(s,j,X,Y,b[0]-a[0],b[1]-a[1],60,{n:14,fx:0},null);else chegadaPinta(v.id,b[0],b[1],(f-.68)/.32,1)}
  else{marchaColuna(s,j,X,Y,b[0]-a[0],b[1]-a[1],60,{n:14,fx:0},null);if(v.campo==='marcha')visualRastro(s,j,X,Y,b[0]-a[0],b[1]-a[1])}
}
function visualChegada(b,j,ate,resta){
  const tipo=visualVe(b).chegada;if(!tipo||resta>900||j.kind==='hold')return
  const k=(b.seat??-1)+'.'+j.id+'.'+j.kind;if(chegadas.has(k))return
  if(chegadas.size>30)for(const [q,c] of chegadas)if(time-c.t>9000)chegadas.delete(q)
  chegadas.set(k,{tipo,x:ate[0],y:ate[1],t:time+resta})
}
const visualAtivo=()=>{if(visualProva)return true;for(const c of chegadas.values())if(time-c.t<CHEGADA_MS)return true;return false}
function visualChegadas(){
  visualProvaMapa()
  if(!chegadas.size)return
  for(const [k,c] of chegadas){const e=time-c.t;if(e>9000){chegadas.delete(k);continue}if(e>=0&&e<CHEGADA_MS)chegadaPinta(c.tipo,c.x,c.y,e/CHEGADA_MS,1)}
}
function chegadaPinta(tipo,x,y,f,e){
  const some=f<.75?1:(1-f)/.25,abre=1-(1-Math.min(1,f*2.4))**3
  g.save();g.translate(x,y);g.scale(e,e)
  if(tipo==='clarins'){
    // Os clarins sobem e tocam: três ondas saem deles, com centelhas.
    const im=textures.get('chegada_clarins'),l=(34+42*abre)*(1+.05*Math.sin(f*34)*some);g.globalAlpha=some;if(im?.naturalWidth)g.drawImage(im,-l/2,-62-l/2,l,l)
    g.strokeStyle='#ffe3a0';for(let i=0;i<3;i++){const q=(f*2.2+i/3)%1;for(const d of [-1,1]){g.globalAlpha=(1-q)*.75*some;g.lineWidth=2.6*(1-q)+.5;g.beginPath();g.arc(d*20,-78,12+q*44,d>0?-1.05:Math.PI-.25,d>0?.25:Math.PI+1.05);g.stroke()}}
    for(let i=0;i<7;i++){const a=-Math.PI*(.1+.8*i/6),r=44+46*abre;visualGrao('estrela',Math.cos(a)*r,-62+Math.sin(a)*r*.8,4,some*(.5+.5*Math.sin(f*20+i*2)))}
  }else if(tipo==='petalas'){
    for(let i=0;i<18;i++){const s_=animaSorte(17,i),a=s_*6.28,r=(24+60*animaSorte(5,i))*abre;visualGrao('petala',Math.cos(a)*r+Math.sin(f*7+i)*5,Math.sin(a)*r*.5-60*(1-f)*(.5+s_)+4,4.6,some,f*7+i)}
  }else if(tipo==='relampago'){
    const forte=f<.06||f>.12&&f<.2||f>.3&&f<.34?1:.0;g.globalCompositeOperation='lighter'
    if(forte){g.strokeStyle='#dff1ff';g.lineJoin='miter';for(const [l,a] of [[7,.35],[2.6,1]]){g.globalAlpha=a;g.lineWidth=l;g.beginPath();g.moveTo(18,-190);g.lineTo(-8,-128);g.lineTo(9,-122);g.lineTo(-12,-64);g.lineTo(5,-58);g.lineTo(0,0);g.stroke()}}
    for(let i=0;i<2;i++){const q=Math.min(1,f*1.5+i*.18);g.globalAlpha=(1-q)*.8;g.strokeStyle='#a9d8ff';g.lineWidth=3*(1-q)+.6;g.beginPath();g.ellipse(0,0,18+q*82,(18+q*82)*.42,0,0,7);g.stroke()}
  }else if(tipo==='coroa'){
    const im=textures.get('chegada_coroa'),l=30+50*abre;g.globalAlpha=some;if(im?.naturalWidth)g.drawImage(im,-l/2,-74-l/2-10*f,l,l)
    for(let i=0;i<8;i++){const a=i/8*6.28+f;visualGrao('estrela',Math.cos(a)*(34+34*abre),-74+Math.sin(a)*(30+26*abre),4.5,some*.9)}
  }
  g.restore()
}
// ---------- cidade ----------
// Fogo colorido: cópia das duas chamas da folha de efeitos, tingida uma vez por cor.
const LUZ_CORES={azul:'92,160,255',verde:'92,235,140',rubra:'255,74,54',violeta:'190,110,255',diamante:'206,234,255'}
let luzCor='',luzTelas=null
const luzDaCidade=()=>LUZ_CORES[visualVe(s).luz]||''
function luzFolha(id){
  const cor=luzDaCidade();if(!cor){luzCor='';luzTelas=null;return null}
  if(cor!==luzCor){luzCor=cor;luzTelas={}}
  if(luzTelas[id])return luzTelas[id]
  const im=liveArt('cidade_fx');if(!im)return null
  const [sx,sy,fw,fh,n,col]=CITY_FX[id],w=fw*col,h=fh*Math.ceil(n/col),c=heraldicaTela(w,h),x=c.getContext('2d',{willReadFrequently:true}),alvo=cor.split(',').map(Number)
  x.drawImage(im,sx,sy,w,h,0,0,w,h);const d=x.getImageData(0,0,w,h),p=d.data
  // Miolo claro continua claro; o que era laranja vira a cor escolhida, com a mesma luz.
  for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const M=Math.max(p[i],p[i+1],p[i+2]),m=Math.min(p[i],p[i+1],p[i+2]),v=M/255,q=M?1-(M-m)/M:0,b=q*q;for(let k=0;k<3;k++)p[i+k]=Math.min(255,(alvo[k]*(1-b)+255*b)*(.28+.8*v))}
  x.putImageData(d,0,0);return luzTelas[id]=c
}
// Portão: medidas tiradas da pintura. O arco tem centro em (11,5; −45,8) a partir do ponto do portão e o plano da parede sobe .62 por unidade.
function portaoVeste(atores){
  const tipo=visualVe(s).portao;if(!tipo||z<.3)return
  const [gx,gy]=cityGatePoint();if(!onCamera(gx,gy-40,90))return
  atores.push({s:CITY_PLAN.portao?.u!==undefined?CITY_PLAN.portao.u+CITY_PLAN.portao.v-3:18,pinta(){
    const t=low?0:time,cor=luzDaCidade()||'255,186,92';g.save();g.transform(1,-.62,0,1,gx+11.5,gy-45.8)
    if(tipo==='real'){
      g.lineWidth=4.4;g.strokeStyle='#6d4a16';g.beginPath();g.arc(0,0,29.5,Math.PI,0);g.lineTo(29.5,26);g.moveTo(-29.5,0);g.lineTo(-29.5,30);g.stroke();g.lineWidth=2.4;g.strokeStyle='#c99a3f';g.stroke();g.lineWidth=.8;g.strokeStyle='#ffe9a8';g.stroke()
      for(let i=0;i<7;i++){const a=Math.PI*(1+(i+.5)/7);g.fillStyle=['#d23b3b','#3f7bd9','#38a35a'][i%3];g.beginPath();g.arc(Math.cos(a)*29.5,Math.sin(a)*29.5,1.9,0,7);g.fill()}
    }
    if(tipo==='panos'||tipo==='real'){
      const im=estandarteTela(brasaoDe(s,s),128);if(im)for(const l of [-1,1]){const b=Math.sin(t/900+l)*.035;g.save();g.translate(l*17,-16);g.transform(1,0,b,1,0,0);g.drawImage(im,-13,-5,26,42);g.restore()}
    }
    if(tipo==='lanternas'||tipo==='real'){
      const n=5,p=i=>{const u=i/(n-1)*2-1;return [u*27,-7+(1-u*u)*9]};g.strokeStyle='#2b1c0d';g.lineWidth=.9;g.beginPath();for(let i=0;i<=16;i++){const u=i/8-1;g[i?'lineTo':'moveTo'](u*27,-7+(1-u*u)*9)}g.stroke()
      for(let i=0;i<n;i++){const [x,y]=p(i),q=.75+.25*Math.sin(t/330+i*1.9);g.fillStyle='#2b1c0d';g.fillRect(x-1.6,y,3.2,1.4);g.fillStyle='rgba('+cor+',.95)';g.beginPath();g.ellipse(x,y+4.2,2.3,3,0,0,7);g.fill();g.fillStyle='#fff3d0';g.beginPath();g.ellipse(x,y+4.4,1,1.5,0,0,7);g.fill();glow(x,y+4.2,(9+6*night())*q+4,cor,.32+.34*night())}
    }
    if(tipo==='real'){const im=brasaoTela(brasaoDe(s,s),96);glow(0,-36,24,'255,214,120',.22+.12*Math.sin(t/900));if(im)g.drawImage(im,-9,-46,18,18)}
    g.restore()
  }})
}
// Monumento da praça: fica no mosaico do terraço, longe de rua, lote e ronda (medido no plano). Entra na profundidade das construções.
const PRACA_PONTO=[-2.25,.25,112]
function pracaItem(){
  const id=visualVe(s).praca,arte=id&&perfilItem('pracas',id)?.arte,im=arte&&textures.get(arte);if(!im?.naturalWidth)return null
  const [u,v,h]=PRACA_PONTO,[x,y]=parcelPoint(u,v,h),w=Math.min(id==='fonte'?116:112,135*im.naturalWidth/im.naturalHeight),a=w*im.naturalHeight/im.naturalWidth,X=x-w/2,Y=y+w*.2-a
  return {decor:'praca',art:arte,x,y:y+w*.2,w,h:a,prof:u+v+.4,ordem:y,caixa:[X,Y,X+w,Y+a],chave:arte,pinta(){g.drawImage(im,X,Y,w,a)}}
}
// ---------- estandarte vivo nos cartões ----------
// O pano do cartão continua uma imagem; o acabamento vai numa tela por cima, animada só enquanto está visível.
const estandarteVivoHtml=(b,vivo,cls='')=>vivo?'<span class="es-vivo '+cls+'" data-vivo="'+esc(vivo)+'">'+estandarteImg(b)+'<canvas width="200" height="200" aria-hidden="true"></canvas></span>':estandarteImg(b,cls)
let estandarteEm=0
function estandartesCartao(t){
  if(cenaEspera(estandartesCartao))return
  requestAnimationFrame(estandartesCartao);if(document.hidden||t-estandarteEm<60)return;estandarteEm=t
  for(const e of document.querySelectorAll('.es-vivo')){
    if(low&&e.dataset.pronto)continue
    const r=e.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight)continue
    const c=e.lastChild.getContext('2d');c.clearRect(0,0,200,200);visualEstandarte(e.dataset.vivo,20,20,160,low?0:t,3,c);e.dataset.pronto=1
  }
}
requestAnimationFrame(estandartesCartao)

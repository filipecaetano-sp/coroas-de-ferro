# -*- coding: utf-8 -*-
"""Compõe os wallpapers de carregamento e as ilustrações do prólogo a partir da arte própria do projeto.

Uso: python ferramentas/arte-narrativa.py [--so loading_1,prologo_2]
Saída: assets/narrativa/<id>.webp, assets/narrativa/splash.webp e narrativa-arte.js (entra no build).
Só exige Playwright com Chromium. Sorteios com semente fixa: a mesma entrada dá a mesma pintura.
"""
import base64, pathlib, sys
from playwright.sync_api import sync_playwright

RAIZ = pathlib.Path(__file__).resolve().parent.parent
SAIDA = RAIZ / 'assets' / 'narrativa'
IDS = ['loading_1', 'loading_2', 'loading_3', 'prologo_1', 'prologo_2', 'prologo_3', 'prologo_4']


def url(caminho, tipo):
    return 'data:image/%s;base64,%s' % (tipo, base64.b64encode((RAIZ / caminho).read_bytes()).decode())


def fontes():
    f = {'capital': url('assets/CapitalImperial.png', 'png'), 'vale': url('assets/Vale.png', 'png'),
         'castelos': url('assets/01-Castelos.png', 'png'), 'pioneiro': url('assets/Pioneiro.png', 'png')}
    for n in ('02-Producao', '03-Militares', '04-Civicos', '06-Comercio'):
        f[n] = url('assets/%s.png' % n, 'png')
    for r in range(6):
        for c in range(5):
            f['t%d_%d' % (r, c)] = url('assets/cidade/frames/cidade_%d_%d.webp' % (r, c), 'webp')
    return f


PINTOR = r"""
const W=720,H=1280,IM={}
async function carregar(f){for(const [k,v] of Object.entries(f)){const i=new Image();i.src=v;await i.decode();IM[k]=i}}
function tela(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
let semente=1
function rnd(){semente=(semente+0x6D2B79F5)|0;let t=Math.imul(semente^semente>>>15,1|semente);t=(t+Math.imul(t^t>>>7,61|t))^t;return((t^t>>>14)>>>0)/4294967296}
function ruido(seed){const h=(x,y)=>{let n=(x*374761393+y*668265263+seed*982451653)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296}
  const v=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,u=a*a*(3-2*a),w=b*b*(3-2*b);return h(i,j)*(1-u)*(1-w)+h(i+1,j)*u*(1-w)+h(i,j+1)*(1-u)*w+h(i+1,j+1)*u*w}
  return (x,y,o=5)=>{let s=0,a=.5,f=1,t=0;for(let k=0;k<o;k++){s+=a*v(x*f,y*f);t+=a;a*=.52;f*=2.03}return s/t}}
function degrade(g,y0,y1,paradas,x0=0,x1=0){const d=g.createLinearGradient(x0,y0,x1,y1);for(const [p,c] of paradas)d.addColorStop(p,c);return d}
function ceu(g,paradas,h=H){g.fillStyle=degrade(g,0,h,paradas);g.fillRect(0,0,W,H)}
// Nuvens/fumaça: ruído numa tela pequena, ampliado; cor clara do lado da luz (esquerda).
function nuvens(g,o){const {y=0,h=600,cor=[255,224,190],sombra=[110,90,120],alfa=.8,corte=.5,sx=3.2,sy=7,seed=3,suave=.28}=o
  const w=240,a=Math.ceil(h/3),c=tela(w,a),k=c.getContext('2d'),d=k.createImageData(w,a),n=ruido(seed)
  for(let j=0;j<a;j++)for(let i=0;i<w;i++){const u=i/w*sx,v=j/a*sy,warp=n(u*2,v*2,3)*.9,p=n(u+warp,v+warp,6),q=Math.max(0,Math.min(1,(p-corte)/suave))
    const luz=Math.max(0,Math.min(1,.5+(p-n(u+warp-.12,v+warp-.10,6))*5)),borda=Math.min(1,Math.min(j,a-j)/(a*.22)),p4=(j*w+i)*4
    for(let m=0;m<3;m++)d.data[p4+m]=sombra[m]+(cor[m]-sombra[m])*luz
    d.data[p4+3]=255*q*alfa*borda}
  k.putImageData(d,0,0);g.drawImage(c,0,y,W,h)}
function brilho(g,x,y,r,cor,alfa=1,modo='screen'){g.save();g.globalCompositeOperation=modo;const d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,'rgba('+cor+','+alfa+')');d.addColorStop(.35,'rgba('+cor+','+alfa*.38+')');d.addColorStop(1,'rgba('+cor+',0)');g.fillStyle=d;g.fillRect(x-r,y-r,r*2,r*2);g.restore()}
function raios(g,x,y,cor,alfa,n=14,abre=[.15,1.45],len=1500){g.save();g.globalCompositeOperation='screen'
  for(let i=0;i<n;i++){const a=abre[0]+(abre[1]-abre[0])*(i+rnd()*.8)/n,w=.012+rnd()*.035,d=g.createRadialGradient(x,y,30,x,y,len);d.addColorStop(0,'rgba('+cor+','+alfa*(.5+rnd())+')');d.addColorStop(1,'rgba('+cor+',0)');g.fillStyle=d;g.beginPath();g.moveTo(x,y);g.arc(x,y,len,a-w,a+w);g.fill()}g.restore()}
// Cordilheira com perspectiva aérea; a crista recebe um fio de luz do lado esquerdo.
function serra(g,o){const {y,amp,topo,base,seed=1,escala=3,luz=null,h=H-y}=o,n=ruido(seed),pts=[]
  for(let x=-4;x<=W+4;x+=3){const u=x/W*escala;pts.push([x,y-amp*Math.pow(n(u,0,6),1.6)*2.1+amp*.35*n(u*4,3,3)])}
  g.beginPath();g.moveTo(-4,H);for(const p of pts)g.lineTo(...p);g.lineTo(W+4,H);g.closePath();g.fillStyle=degrade(g,y-amp,y+h*.6,[[0,topo],[1,base]]);g.fill()
  if(luz){g.lineWidth=2.4;g.lineCap='round';for(let i=1;i<pts.length;i++){const [a,b]=pts[i-1],[c,d]=pts[i];if(d<b){g.strokeStyle='rgba('+luz+','+Math.min(.55,(b-d)/5)+')';g.beginPath();g.moveTo(a,b+1);g.lineTo(c,d+1);g.stroke()}}}}
function pinheiros(g,y,amp,cor,n,h0,h1,seed){semente=seed;const nz=ruido(seed);for(let i=0;i<n;i++){const x=rnd()*W,base=y-amp*nz(x/W*3,1,4)+rnd()*16,h=h0+rnd()*(h1-h0);g.fillStyle=cor;for(let k=0;k<4;k++){const t=base-h+k*h*.2,l=h*(.09+k*.055);g.beginPath();g.moveTo(x,t);g.lineTo(x+l,t+h*.34);g.lineTo(x-l,t+h*.34);g.fill()}}}
function nevoa(g,y,h,cor,alfa,seed=9){const w=180,a=60,c=tela(w,a),k=c.getContext('2d'),d=k.createImageData(w,a),n=ruido(seed),rgb=cor.split(',').map(Number)
  for(let j=0;j<a;j++)for(let i=0;i<w;i++){const p=(j*w+i)*4,env=Math.pow(Math.sin(Math.PI*j/(a-1)),1.6),q=Math.max(0,n(i/w*4,j/a*3,5)*1.9-.45);d.data[p]=rgb[0];d.data[p+1]=rgb[1];d.data[p+2]=rgb[2];d.data[p+3]=255*Math.min(1,env*q*alfa)}
  k.putImageData(d,0,0);g.drawImage(c,-40,y,W+80,h)}
function tom(g,cor,modo,alfa=1){g.save();g.globalCompositeOperation=modo;g.globalAlpha=alfa;g.fillStyle=cor;g.fillRect(0,0,W,H);g.restore()}
function vinheta(g,forca=.78){const d=g.createRadialGradient(W/2,H*.46,H*.22,W/2,H*.5,H*.68);d.addColorStop(0,'rgba(8,5,3,0)');d.addColorStop(1,'rgba(8,5,3,'+forca+')');g.fillStyle=d;g.fillRect(0,0,W,H)
  g.fillStyle=degrade(g,H*.66,H,[[0,'rgba(10,7,4,0)'],[1,'rgba(10,7,4,.86)']]);g.fillRect(0,H*.66,W,H*.34)
  g.fillStyle=degrade(g,0,H*.2,[[0,'rgba(10,7,4,.6)'],[1,'rgba(10,7,4,0)']]);g.fillRect(0,0,W,H*.2)}
function fagulhas(g,n,y0,y1,cor,seed){semente=seed;g.save();g.globalCompositeOperation='screen';for(let i=0;i<n;i++){const x=rnd()*W,y=y0+rnd()*(y1-y0),r=.5+rnd()*rnd()*2.6;brilho(g,x,y,r*4,cor,.55);g.fillStyle='rgba('+cor+','+(.4+rnd()*.5)+')';g.beginPath();g.ellipse(x,y,r*.7,r*1.4,.5,0,7);g.fill()}g.restore()}
function aves(g,x,y,n,seed,cor){semente=seed;g.strokeStyle=cor;g.lineWidth=1.8;g.lineCap='round';for(let i=0;i<n;i++){const a=x+rnd()*150-75,b=y+rnd()*70-35,r=3+rnd()*6;g.beginPath();g.moveTo(a-r,b-r*.2);g.quadraticCurveTo(a-r*.4,b-r*.6,a,b);g.quadraticCurveTo(a+r*.4,b-r*.6,a+r,b-r*.2);g.stroke()}}
// Capital sem o fundo de estúdio: preenchimento a partir das bordas enquanto a variação entre vizinhos for lisa.
let capitalSolta
function capital(){if(capitalSolta)return capitalSolta
  const i=IM.capital,w=i.width,h=i.height,c=tela(w,h),k=c.getContext('2d',{willReadFrequently:true});k.drawImage(i,0,0)
  const d=k.getImageData(0,0,w,h),p=d.data,fora=new Uint8Array(w*h),fila=[]
  for(let x=0;x<w;x++)fila.push(x,(h-1)*w+x);for(let y=0;y<h;y++)fila.push(y*w,y*w+w-1)
  for(const q of fila)fora[q]=1
  while(fila.length){const q=fila.pop(),x=q%w,y=q/w|0
    for(const v of [x>0?q-1:-1,x<w-1?q+1:-1,y>0?q-w:-1,y<h-1?q+w:-1]){if(v<0||fora[v])continue
      const a=q*4,b=v*4,dif=Math.abs(p[a]-p[b])+Math.abs(p[a+1]-p[b+1])+Math.abs(p[a+2]-p[b+2])
      const frio=p[b+2]>p[b]+14,claro=p[b]+p[b+1]+p[b+2]>470
      if(dif<=13&&!frio&&!claro){fora[v]=1;fila.push(v)}}}
  for(let q=0;q<w*h;q++)if(fora[q])p[q*4+3]=0
  // Borda amaciada em um pixel.
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const q=y*w+x;if(!fora[q]){const n=fora[q-1]+fora[q+1]+fora[q-w]+fora[q+w];if(n)p[q*4+3]=255-n*48}}
  k.putImageData(d,0,0)
  // Abertura morfológica (3 px): tira os fiapos do fundo que sobram soltos em volta das torres.
  const passo=(origem,op)=>{const t=tela(w,h),x=t.getContext('2d');x.drawImage(origem,0,0);x.globalCompositeOperation=op;for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)if(a*a+b*b<=10&&(a||b))x.drawImage(origem,a,b);return t}
  const nucleo=passo(passo(c,'destination-in'),'source-over');k.globalCompositeOperation='destination-in';k.drawImage(nucleo,0,0);k.globalCompositeOperation='source-over';return capitalSolta=c}
let cidadeInteira
function cidade(){if(cidadeInteira)return cidadeInteira;const w=IM.t0_0.width,h=IM.t0_0.height,c=tela(w*5,h*6),k=c.getContext('2d');for(let r=0;r<6;r++)for(let q=0;q<5;q++)k.drawImage(IM['t'+r+'_'+q],q*w,r*h);return cidadeInteira=c}
// Cidade habitada: o castelo e algumas construções nos lotes da própria planta (lotes.ts: célula 32x20).
const OBRAS=[['02-Producao',38,42,544,545],['02-Producao',680,22,536,567],['02-Producao',27,664,564,562],['03-Militares',29,52,575,547],['03-Militares',26,679,578,525],['04-Civicos',21,6,562,569],['04-Civicos',654,6,583,568],['06-Comercio',679,100,530,438],['06-Comercio',45,661,537,540],['06-Comercio',669,667,544,535]]
const LOTES=[[2.5,-16.6,112],[-18.7,-2.8,112],[-11.6,-2.8,112],[2.5,-10.2,112],[-15.2,-2.8,112],[2.5,-5.2,112],[-1.2,2.7,112],[-18.7,2.5,112],[-4.9,-16.6,112],[6.6,-10.1,72],[10.3,-10.9,72],[-12.6,12.4,72],[-7.7,10.2,48],[-4.9,10.2,48],[-7.7,13.1,48],[-4.9,13.1,48],[-2.7,6.65,48],[.1,6.65,48]]
let habitada
function cidadeViva(){if(habitada)return habitada;const c=tela(cidade().width,cidade().height),g=c.getContext('2d'),k=c.width/2240;g.imageSmoothingQuality='high';g.drawImage(cidade(),0,0)
  const em=(u,v,h)=>[((u-v)*32+1120)*k,((u+v)*20-h+1340)*k]
  const pecas=LOTES.map(([u,v,h],i)=>{const o=OBRAS[i%OBRAS.length];return [em(u+.9,v+.9,h),recorte(IM[o[0]],o.slice(1)),(i<12?168:136)*k]})
  pecas.push([em(-15+1.6,-13.5+1.6,232),recorte(IM.castelos,CASTELO.nobre),390*k])
  pecas.sort((a,b)=>a[0][1]-b[0][1]);for(const [[x,y],img,w] of pecas)figura(g,img,x,y,w,{amb:'rgba(60,40,30,.12)',luz:'rgba(255,200,120,.22)',sombra:.6})
  return habitada=c}
const CASTELO={madeira:[92,130,446,412],pedra:[691,45,500,492],nobre:[54,669,516,525]}
function recorte(img,[x,y,w,h]){const c=tela(w,h);c.getContext('2d').drawImage(img,x,y,w,h,0,0,w,h);return c}
// Figura integrada à cena: tonalizada pelo ambiente, luz de contorno à esquerda e sombra de contato.
function figura(g,img,x,y,w,{amb='rgba(30,30,60,.3)',luz='rgba(255,190,110,.5)',sombra=.55}={}){
  const h=w*img.height/img.width,c=tela(Math.ceil(w),Math.ceil(h)),k=c.getContext('2d');k.imageSmoothingQuality='high';k.drawImage(img,0,0,w,h)
  k.globalCompositeOperation='source-atop';k.fillStyle=amb;k.fillRect(0,0,w,h)
  k.fillStyle=degrade(k,0,0,[[0,luz],[.55,'rgba(255,190,110,0)']],0,w);k.fillRect(0,0,w,h)
  k.fillStyle=degrade(k,h*.62,h,[[0,'rgba(15,10,8,0)'],[1,'rgba(15,10,8,.5)']]);k.fillRect(0,0,w,h)
  if(sombra){g.save();g.translate(x+w*.04,y-h*.06);g.scale(1,.24);const d=g.createRadialGradient(0,0,0,0,0,w*.6);d.addColorStop(0,'rgba(5,3,2,'+sombra+')');d.addColorStop(1,'rgba(5,3,2,0)');g.fillStyle=d;g.beginPath();g.arc(0,0,w*.6,0,7);g.fill();g.restore()}
  g.drawImage(c,x-w/2,y-h)}
// Hoste em silhueta: lanças, elmos e escudos desfocados pela distância (sem rostos).
function hoste(g,y,n,h,cor,seed){semente=seed;g.save();g.fillStyle=cor;g.strokeStyle=cor;for(let i=0;i<n;i++){const x=rnd()*W,b=y+rnd()*h*.35,a=h*(.8+rnd()*.4),inc=(rnd()-.5)*.22
  g.save();g.translate(x,b);g.rotate(inc);g.lineWidth=a*.02;g.beginPath();g.moveTo(a*.16,-a*.1);g.lineTo(a*.2,-a*1.25-rnd()*a*.3);g.stroke()
  g.beginPath();g.moveTo(-a*.2,a*.2);g.quadraticCurveTo(-a*.2,-a*.38,0,-a*.4);g.quadraticCurveTo(a*.2,-a*.38,a*.2,a*.2);g.fill();g.beginPath();g.arc(0,-a*.48,a*.1,0,7);g.fill();g.beginPath();g.moveTo(-a*.1,-a*.52);g.quadraticCurveTo(0,-a*.68,a*.1,-a*.52);g.fill();g.restore()}
  g.fillRect(0,y+h*.3,W,H);g.restore()}
const CENAS={
 // Amanhecer sobre a capital da antiga coroa.
 loading_1(g){semente=11
  ceu(g,[[0,'#16203a'],[.2,'#4a4a66'],[.34,'#b9785a'],[.43,'#f4c27c'],[.52,'#c99a72'],[1,'#20241c']])
  nuvens(g,{y:20,h:560,cor:[255,196,140],sombra:[72,58,90],alfa:.9,corte:.47,seed:5})
  brilho(g,80,500,520,'255,206,130',.95);raios(g,60,470,'255,214,150',.10,16,[-.55,.9])
  serra(g,{y:585,amp:120,topo:'#8a6a72',base:'#b98f78',seed:2,escala:2.6,luz:'255,214,160'});nevoa(g,500,190,'245,196,150',.75,4)
  serra(g,{y:660,amp:95,topo:'#4c4550',base:'#7a6658',seed:8,escala:3.4,luz:'255,196,130'});nevoa(g,590,170,'226,182,146',.7,12)
  serra(g,{y:760,amp:70,topo:'#2c3128',base:'#171a14',seed:15,escala:4});pinheiros(g,762,66,'#1c221a',260,18,48,3)
  const c=capital(),w=900,h=w*c.height/c.width,x=(W-w)/2,y=470
  g.save();g.translate(W/2,y+h*.93);g.scale(1,.2);const d=g.createRadialGradient(0,0,60,0,0,470);d.addColorStop(0,'rgba(8,6,3,.85)');d.addColorStop(1,'rgba(8,6,3,0)');g.fillStyle=d;g.beginPath();g.arc(0,0,470,0,7);g.fill();g.restore()
  const t=tela(w,h),k=t.getContext('2d');k.imageSmoothingQuality='high';k.drawImage(c,0,0,w,h);k.globalCompositeOperation='source-atop'
  k.fillStyle=degrade(k,0,0,[[0,'rgba(255,170,80,.34)'],[.45,'rgba(255,180,100,.05)'],[1,'rgba(30,25,60,.5)']],0,w);k.fillRect(0,0,w,h)
  k.fillStyle=degrade(k,0,h,[[0,'rgba(240,190,150,.22)'],[.4,'rgba(240,190,150,0)'],[.75,'rgba(10,8,5,0)'],[1,'rgba(10,8,5,.55)']]);k.fillRect(0,0,w,h);g.drawImage(t,x,y)
  nevoa(g,930,190,'190,160,130',.6,21);serra(g,{y:1190,amp:110,topo:'#141710',base:'#090a07',seed:33,escala:2.2,luz:'190,130,70'});pinheiros(g,1190,105,'#0c0f0a',120,50,120,7)
  aves(g,500,330,9,5,'rgba(40,28,30,.8)');brilho(g,120,520,300,'255,220,160',.3);fagulhas(g,46,500,1100,'255,200,120',8);vinheta(g,.62)},
 // A cidade do jogador, vista do alto ao amanhecer, com névoa nas quedas.
 loading_2(g){semente=21;const c=cidadeViva(),k=c.width/2240,cx=(-175+1120)*k,cy=(-640+1340)*k,lw=1060*k,lh=lw*H/W
  g.imageSmoothingQuality='high';g.drawImage(c,cx-lw/2,cy-lh*.46,lw,lh,0,0,W,H)
  tom(g,'#ffb566','soft-light',.6);tom(g,degrade(g,0,H,[[0,'#8d86b0'],[.45,'#ffffff'],[1,'#7d7296']]),'multiply',.55)
  g.fillStyle=degrade(g,0,300,[[0,'rgba(34,32,56,.95)'],[.4,'rgba(150,104,100,.62)'],[.7,'rgba(236,180,128,.28)'],[1,'rgba(236,180,128,0)']]);g.fillRect(0,0,W,300)
  nuvens(g,{y:-20,h:330,cor:[255,206,150],sombra:[66,54,86],alfa:.85,corte:.48,seed:17});nevoa(g,110,200,'246,204,160',.7,31)
  brilho(g,30,200,620,'255,198,120',.75);raios(g,0,140,'255,214,150',.13,15,[.2,1.35]);nevoa(g,520,210,'226,214,206',.34,41);nevoa(g,860,260,'196,188,200',.44,55)
  aves(g,520,300,8,9,'rgba(38,26,24,.75)');fagulhas(g,30,300,1000,'255,214,150',12);vinheta(g,.7)},
 // Vigília: o castelo sob a lua.
 loading_3(g){semente=31
  ceu(g,[[0,'#070b18'],[.3,'#152341'],[.5,'#32476a'],[.62,'#4a5874'],[1,'#0a0d14']])
  for(let i=0;i<230;i++){g.fillStyle='rgba(230,236,255,'+rnd()*.75+')';const r=rnd()<.05?1.8:.9;g.fillRect(rnd()*W,rnd()*560,r,r)}
  brilho(g,150,230,330,'170,196,255',.55);g.fillStyle='#e9eefc';g.beginPath();g.arc(150,230,46,0,7);g.fill()
  g.save();g.beginPath();g.arc(150,230,46,0,7);g.clip();const n=ruido(6);for(let y=184;y<276;y+=2)for(let x=104;x<196;x+=2){const v=n(x/22,y/22,4);if(v>.52){g.fillStyle='rgba(120,132,170,'+(v-.52)*1.7+')';g.fillRect(x,y,2,2)}}g.restore()
  nuvens(g,{y:110,h:480,cor:[150,170,214],sombra:[22,30,54],alfa:.85,corte:.5,sy:9,seed:23})
  serra(g,{y:680,amp:170,topo:'#2d3d5e',base:'#41506c',seed:42,escala:2,luz:'170,200,255'});nevoa(g,590,210,'120,146,190',.8,2)
  serra(g,{y:800,amp:120,topo:'#18223a',base:'#232e46',seed:44,escala:3,luz:'130,160,220'});pinheiros(g,800,100,'#111a2a',180,20,54,9);nevoa(g,720,190,'106,130,176',.65,14)
  // Promontório rochoso.
  g.beginPath();g.moveTo(-10,1100);g.bezierCurveTo(90,1000,120,880,200,850);g.lineTo(540,842);g.bezierCurveTo(620,880,640,1010,740,1060);g.lineTo(740,H);g.lineTo(-10,H);g.closePath();g.fillStyle=degrade(g,840,1150,[[0,'#27261f'],[1,'#090a0c']]);g.fill()
  g.save();g.clip();const r=ruido(77);for(let y=840;y<1180;y+=4)for(let x=0;x<W;x+=4){const v=r(x/46,y/120,5);if(v>.55){g.fillStyle='rgba(122,140,184,'+(v-.55)*.9+')';g.fillRect(x,y,4,4)}else if(v<.42){g.fillStyle='rgba(0,0,0,'+(.42-v)*1.6+')';g.fillRect(x,y,4,4)}}g.restore()
  figura(g,recorte(IM.castelos,CASTELO.nobre),368,912,540,{amb:'rgba(24,36,78,.55)',luz:'rgba(150,185,255,.34)',sombra:.7})
  semente=5;for(const [x,y,s] of [[318,830,1],[424,832,1],[368,800,.8],[270,760,.6],[470,764,.6],[368,665,.5],[210,812,.55],[522,815,.55]]){brilho(g,x,y,62*s,'255,150,50',.85);brilho(g,x,y,12*s,'255,226,160',1)}
  brilho(g,368,860,230,'255,140,50',.2);nevoa(g,880,210,'96,118,166',.55,27)
  serra(g,{y:1180,amp:90,topo:'#0a0d14',base:'#050609',seed:61,escala:2.4});pinheiros(g,1185,85,'#06080d',130,60,150,13)
  fagulhas(g,34,660,1150,'255,170,80',4);vinheta(g,.66)},
 // I. A coroa unida: o palácio sob a luz de ouro.
 prologo_1(g){semente=41
  ceu(g,[[0,'#31222a'],[.2,'#93603e'],[.36,'#f2c77e'],[.5,'#e7b373'],[1,'#2a1c10']])
  nuvens(g,{y:-10,h:520,cor:[255,224,160],sombra:[118,76,62],alfa:.85,corte:.46,seed:51})
  brilho(g,360,330,520,'255,220,140',.9);raios(g,360,340,'255,230,170',.12,22,[-3.3,.2],900)
  serra(g,{y:640,amp:110,topo:'#a0764e',base:'#c59a68',seed:53,escala:2.4,luz:'255,230,170'});nevoa(g,540,200,'250,214,150',.8,6)
  const c=capital(),sx=320,sw=896,w=880,h=w*c.height/sw,t=tela(w,h),k=t.getContext('2d');k.imageSmoothingQuality='high';k.drawImage(c,sx,0,sw,c.height,0,0,w,h)
  k.globalCompositeOperation='source-atop';k.fillStyle=degrade(k,0,0,[[0,'rgba(255,180,60,.42)'],[.5,'rgba(255,200,110,.1)'],[1,'rgba(70,30,20,.45)']],0,w);k.fillRect(0,0,w,h)
  k.fillStyle=degrade(k,0,h,[[0,'rgba(255,215,150,.15)'],[.6,'rgba(0,0,0,0)'],[.95,'rgba(30,16,6,.8)']]);k.fillRect(0,0,w,h)
  g.drawImage(t,(W-w)/2,330);nevoa(g,890,260,'226,176,110',.65,18)
  serra(g,{y:1170,amp:80,topo:'#2c1c0e',base:'#120b05',seed:57,escala:2.5,luz:'240,180,90'});aves(g,190,250,10,15,'rgba(70,40,24,.85)');fagulhas(g,70,200,1100,'255,214,130',16);vinheta(g,.62)},
 // II. A queda: capital em chamas e a hoste às portas.
 prologo_2(g){semente=51
  ceu(g,[[0,'#0e0807'],[.22,'#3a1610'],[.4,'#a2391a'],[.5,'#d46a24'],[1,'#0c0605']])
  nuvens(g,{y:-30,h:640,cor:[212,92,44],sombra:[24,12,12],alfa:1,corte:.42,seed:63,sy:8})
  brilho(g,150,600,520,'255,110,30',.75)
  serra(g,{y:660,amp:110,topo:'#3a150e',base:'#62220f',seed:65,escala:2.6,luz:'255,130,50'});nevoa(g,560,190,'210,84,34',.6,8)
  const c=capital(),w=940,h=w*c.height/c.width,t=tela(w,h),k=t.getContext('2d');k.imageSmoothingQuality='high';k.drawImage(c,0,0,w,h)
  k.globalCompositeOperation='source-atop';k.fillStyle='rgba(46,12,8,.62)';k.fillRect(0,0,w,h);k.fillStyle=degrade(k,0,0,[[0,'rgba(255,100,20,.55)'],[.5,'rgba(255,90,20,.08)'],[1,'rgba(0,0,0,.45)']],0,w);k.fillRect(0,0,w,h);g.drawImage(t,(W-w)/2,420)
  const focos=[[190,760,1.1],[282,690,.8],[455,672,.9],[540,790,1.2],[372,610,.7],[130,840,.8],[600,875,.7],[330,860,.6]]
  for(const [x,y,s] of focos){brilho(g,x,y,150*s,'255,100,20',.8)
    // Labaredas em camadas desfocadas (só na pintura, nunca no jogo): base branca, pontas rubras.
    g.save();g.globalCompositeOperation='screen'
    for(const [n,alt,larg,cor,blur] of [[16,44,9,'200,50,10',5],[12,30,7,'255,120,20',3],[8,17,5,'255,214,120',2]]){g.filter='blur('+blur+'px)';for(let i=0;i<n;i++){const px=x+(rnd()-.5)*54*s,hh=alt*(.5+rnd())*s,l=larg*(.5+rnd()*.7)*s,py=y+(rnd()-.5)*12*s,inc=(rnd()-.2)*hh*.55;g.fillStyle='rgba('+cor+','+(.4+rnd()*.4)+')';g.beginPath();g.moveTo(px-l,py);g.bezierCurveTo(px-l*1.3,py-hh*.45,px+inc*.2,py-hh*.55,px+inc,py-hh);g.bezierCurveTo(px+inc*.3+l*.4,py-hh*.55,px+l*1.3,py-hh*.35,px+l,py);g.quadraticCurveTo(px,py+l*.7,px-l,py);g.fill()}}
    g.restore()}
  // Colunas de fumaça.
  for(const [x,y,s] of focos.slice(0,6)){for(let i=0;i<34;i++){const f=i/34,px=x+f*f*200*s+(rnd()-.5)*40*(1+f*3),py=y-40-f*520*s,r=(14+f*78)*s,d=g.createRadialGradient(px-r*.25,py+r*.2,0,px,py,r);d.addColorStop(0,'rgba('+(f<.25?'96,40,22':'34,22,22')+','+(.42*(1-f*.7))+')');d.addColorStop(1,'rgba(20,12,12,0)');g.fillStyle=d;g.beginPath();g.arc(px,py,r,0,7);g.fill()}}
  nevoa(g,900,220,'150,62,30',.6,29)
  hoste(g,1050,60,80,'#2a0f09',71);hoste(g,1150,40,135,'#0e0504',73);
  fagulhas(g,150,120,1200,'255,150,60',19);vinheta(g,.66)},
 // III. O vale esquecido: um salão de madeira, fumaça e uma fogueira.
 prologo_3(g){semente=61
  ceu(g,[[0,'#141a2c'],[.24,'#3d4766'],[.38,'#a77b73'],[.46,'#d9a079'],[1,'#10140e']])
  nuvens(g,{y:0,h:500,cor:[240,178,140],sombra:[52,56,86],alfa:.85,corte:.5,seed:81})
  brilho(g,110,520,400,'255,180,110',.65)
  serra(g,{y:560,amp:180,topo:'#4d506e',base:'#746a76',seed:83,escala:2,luz:'255,196,150'});nevoa(g,500,190,'200,166,160',.8,3)
  serra(g,{y:660,amp:110,topo:'#2e3742',base:'#3d463f',seed:87,escala:3,luz:'230,170,120'});pinheiros(g,664,92,'#222c2a',240,20,58,17)
  // Chão do vale em perspectiva, tirado da pintura do vale.
  const v=IM.vale;for(let i=0;i<150;i++){const f=i/150,y=660+f*f*360+f*260,hh=(660+(f+1/150)**2*360+(f+1/150)*260)-y+1.5,w=W*(1.05+f*1.4);g.drawImage(v,v.width*.1,330+f*760,v.width*.66,6,(W-w)/2,y,w,hh)}
  g.fillStyle=degrade(g,650,H,[[0,'rgba(64,62,82,.9)'],[.22,'rgba(38,46,34,.38)'],[1,'rgba(6,9,5,.86)']]);g.fillRect(0,650,W,H-650)
  nevoa(g,640,150,'176,160,160',.85,39)
  pinheiros(g,790,30,'#141c14',26,55,120,23);g.fillStyle=degrade(g,650,830,[[0,'rgba(120,104,110,0)'],[1,'rgba(120,104,110,.22)']]);g.fillRect(0,720,W,110)
  figura(g,recorte(IM.castelos,CASTELO.madeira),420,905,390,{amb:'rgba(40,40,74,.42)',luz:'rgba(255,174,100,.42)',sombra:.75})
  brilho(g,422,860,90,'255,160,60',.75)
  for(let i=0;i<30;i++){const f=i/30,px=452+f*f*150+(rnd()-.5)*16,py=632-f*340,r=8+f*48,d=g.createRadialGradient(px,py,0,px,py,r);d.addColorStop(0,'rgba(196,178,180,'+.26*(1-f)+')');d.addColorStop(1,'rgba(196,178,180,0)');g.fillStyle=d;g.beginPath();g.arc(px,py,r,0,7);g.fill()}
  figura(g,IM.pioneiro,230,985,128,{amb:'rgba(30,30,60,.45)',luz:'rgba(255,170,80,.6)',sombra:.6})
  brilho(g,168,978,190,'255,140,40',.7);for(let i=0;i<14;i++){const x=168+(rnd()-.5)*30,hh=16+rnd()*34;g.fillStyle='rgba(255,'+(130+rnd()*110|0)+',40,.75)';g.beginPath();g.moveTo(x-7,986);g.quadraticCurveTo(x-4,986-hh*.5,x+(rnd()-.5)*8,986-hh);g.quadraticCurveTo(x+8,986-hh*.4,x+7,986);g.fill()}
  g.strokeStyle='#1d1008';g.lineWidth=7;g.lineCap='round';g.beginPath();g.moveTo(144,994);g.lineTo(194,982);g.moveTo(146,981);g.lineTo(192,996);g.stroke()
  serra(g,{y:1210,amp:100,topo:'#0b100a',base:'#050704',seed:91,escala:2});pinheiros(g,1220,96,'#070b07',90,90,200,29)
  aves(g,530,300,7,21,'rgba(26,22,34,.8)');fagulhas(g,30,760,1010,'255,180,90',23);vinheta(g,.66)},
 // IV. A nova coroa: o castelo renasce ao nascer do sol.
 prologo_4(g){semente=71
  ceu(g,[[0,'#1b2440'],[.24,'#5c5a7a'],[.4,'#e29a62'],[.5,'#ffd08a'],[1,'#1d160e']])
  nuvens(g,{y:-10,h:540,cor:[255,206,140],sombra:[62,56,92],alfa:.92,corte:.48,seed:101})
  brilho(g,250,590,560,'255,214,130',1);raios(g,250,600,'255,224,160',.15,24,[-3.14,0],1000);brilho(g,250,590,90,'255,244,214',1)
  serra(g,{y:660,amp:130,topo:'#8a6468',base:'#b0806a',seed:103,escala:2.2,luz:'255,224,170'});nevoa(g,570,190,'255,204,146',.8,5)
  serra(g,{y:750,amp:90,topo:'#4a3c44',base:'#66503e',seed:107,escala:3.2,luz:'255,200,130'});nevoa(g,680,150,'240,190,140',.7,9)
  // A própria cidade aos pés do castelo, mergulhada na névoa.
  const c=cidadeViva(),k=c.width/2240,t=tela(W,560),q=t.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(c,(-700+1120)*k,(-500+1340)*k,1400*k,1400*k*560/W*.99,0,0,W,560)
  q.globalCompositeOperation='source-atop';q.fillStyle='rgba(70,36,38,.45)';q.fillRect(0,0,W,560);q.globalCompositeOperation='destination-in';q.fillStyle=degrade(q,0,200,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,1)']]);q.fillRect(0,0,W,560);g.drawImage(t,0,740)
  nevoa(g,750,210,'255,196,140',.85,47)
  figura(g,recorte(IM.castelos,CASTELO.pedra),374,975,520,{amb:'rgba(64,30,40,.3)',luz:'rgba(255,200,110,.55)',sombra:.7})
  nevoa(g,930,220,'226,160,120',.55,53)
  aves(g,530,330,11,31,'rgba(60,34,30,.85)');fagulhas(g,80,300,1150,'255,214,140',29);vinheta(g,.6)},
}
async function pintar(id,q){const c=tela(W,H),g=c.getContext('2d');g.imageSmoothingQuality='high';CENAS[id](g);return c.toDataURL('image/webp',q)}
async function miniatura(src,w,h,q){const i=new Image();i.src=src;await i.decode();const c=tela(w,h),g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,w,h);return c.toDataURL('image/webp',q)}
"""


def main():
    so = sys.argv[sys.argv.index('--so') + 1].split(',') if '--so' in sys.argv else IDS
    SAIDA.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as pw:
        b = pw.chromium.launch()
        p = b.new_page()
        erros = []
        p.on('pageerror', lambda e: erros.append(str(e)))
        p.set_content('<meta charset="utf-8"><script>' + PINTOR + '</script>')
        p.evaluate('f=>carregar(f)', fontes())
        for i in so:
            dados = p.evaluate('([i,q])=>pintar(i,q)', [i, 0.66])
            (SAIDA / (i + '.webp')).write_bytes(base64.b64decode(dados.split(',')[1]))
            print('[arte] %s.webp %d KB' % (i, (SAIDA / (i + '.webp')).stat().st_size // 1024))
        splash = p.evaluate('s=>miniatura(s,270,480,.55)', url('assets/narrativa/loading_1.webp', 'webp'))
        (SAIDA / 'splash.webp').write_bytes(base64.b64decode(splash.split(',')[1]))
        b.close()
        if erros:
            sys.exit('\n'.join(erros))
    linhas = ['// GERADO por ferramentas/arte-narrativa.py: não editar.', 'const NARRATIVE_ART={']
    linhas += ["  %s:'%s'," % (i, url('assets/narrativa/%s.webp' % i, 'webp')) for i in IDS]
    # Retratos exclusivos, quando existirem, entram sozinhos (ver docs/NARRATIVA_ARTE.md).
    linhas += ["  %s:'%s'," % (f.stem, url('assets/narrativa/' + f.name, 'webp')) for f in sorted(SAIDA.glob('retrato_*.webp'))]
    linhas.append('}')
    (RAIZ / 'narrativa-arte.js').write_text('\n'.join(linhas) + '\n', encoding='utf-8', newline='\n')
    total = sum(f.stat().st_size for f in SAIDA.glob('*.webp'))
    print('[arte] total %d KB · splash %d KB' % (total // 1024, (SAIDA / 'splash.webp').stat().st_size // 1024))


if __name__ == '__main__':
    main()

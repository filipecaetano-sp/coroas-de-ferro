// Motor de animação do reino: criaturas, tropas, carroças e efeitos tocam folhas de quadros pelo mesmo caminho.
// Cada entidade é uma função do relógio e de uma semente própria (ritmo, atraso e roteiro diferentes); nada é guardado por
// partícula. As folhas são decodificadas fora da linha principal quando alguém entra na tela e soltas quando ninguém as usa.
const animaDados=typeof ANIMA_DADOS!=='undefined'?ANIMA_DADOS:{criaturas:{},unidades:{},efeitos:{},covis:{}}
// Níveis: 0 baixa (tudo parado), 1 média, 2 alta. bichos/tropas: figuras por quadro; efeitos: fogo, fumaça e faíscas por quadro;
// folhas: memória máxima de folhas abertas, em megabytes.
const ANIMA_NIVEIS=[{bichos:0,bando:0,tropas:14,efeitos:0,folhas:40,recortes:10},{bichos:12,bando:1,tropas:26,efeitos:14,folhas:84,recortes:16},{bichos:26,bando:2,tropas:46,efeitos:34,folhas:140,recortes:32}]
let animaCorte=0,animaLento=0,animaVolta=0
function animaNivel(){
  if(low||graphicMode==='eco')return 0
  const n=graphicMode==='medium'||localStorage.fxr==='1'?1:2
  return Math.max(graphicMode==='high'?1:0,n-animaCorte)
}
// Automático: se a camada viva custa caro por alguns segundos, desce um nível; tenta de novo depois de um minuto e meio.
function animaRitmo(t,ms){
  if(graphicMode!=='auto')return
  if(animaCorte&&t>animaVolta){animaCorte--;animaLento=0;animaVolta=t+90000;return}
  animaLento=ms>11?animaLento+1:Math.max(0,animaLento-.25)
  if(animaLento>40&&animaCorte<2){animaCorte++;animaLento=0;animaVolta=t+90000}
}
const animaFolhas=new Map(),animaConta={figuras:0,efeitos:0,folhas:0,mb:0}
function animaFolha(id){
  let f=animaFolhas.get(id)
  if(!f){
    const img=typeof textures!=='undefined'?textures.get(id):null;if(!img){if(typeof artePrimeiro==='function')artePrimeiro(id);return null}if(!img.complete||!img.naturalWidth)return null
    f={bmp:null,uso:0,mb:img.naturalWidth*img.naturalHeight*4/1048576};animaFolhas.set(id,f)
    const pronto=b=>{if(animaFolhas.get(id)!==f){b.close?.();return}f.bmp=b;realmOverlayDirty=true}
    if(typeof createImageBitmap==='function')createImageBitmap(img.folha||img).then(pronto,()=>pronto(img))
    else img.decode?img.decode().then(()=>pronto(img),()=>pronto(img)):pronto(img)
  }
  f.uso=performance.now();return f.bmp
}
let animaFaxina=0
function animaLimpa(agora=performance.now(),tudo=false){
  if(!tudo&&agora-animaFaxina<2500)return
  animaFaxina=agora
  let mb=0;for(const f of animaFolhas.values())mb+=f.mb
  const teto=ANIMA_NIVEIS[animaNivel()].folhas
  for(const [id,f] of [...animaFolhas].sort((a,b)=>a[1].uso-b[1].uso)){if(!tudo&&(mb<=teto&&agora-f.uso<45000||agora-f.uso<4000))continue;f.bmp?.close?.();animaFolhas.delete(id);mb-=f.mb}
  if(typeof tintasLimpa==='function')tintasLimpa(agora,tudo)
  animaConta.folhas=animaFolhas.size;animaConta.mb=Math.round(mb)
}
if(typeof document!=='undefined')document.addEventListener?.('visibilitychange',()=>{if(document.hidden)animaLimpa(performance.now(),true)})

// ---------- quadros ----------
const animaSorte=(s,k)=>{const x=Math.sin(s*12.9898+k*78.233)*43758.5453;return x-Math.floor(x)}
// Quadro de uma sequência no instante ms; quem não repete devolve -1 quando termina.
function animaQuadro(faixa,ms,repete=true){
  const [,n,d]=faixa
  if(typeof d==='number'){const k=Math.floor(ms/d);return repete?(k%n+n)%n:k>=n?-1:Math.max(0,k)}
  let k=0,r=ms;const total=animaDura(faixa);if(repete)r=((ms%total)+total)%total;else if(ms>=total)return -1
  while(k<n-1&&r>=d[k])r-=d[k++];return k
}
const animaDura=([,n,d])=>typeof d==='number'?n*d:d.reduce((a,b)=>a+b,0)
const animaAte=([,,d],k)=>typeof d==='number'?k*d:d.slice(0,k).reduce((a,b)=>a+b,0)
// Desenha um quadro de criatura com os pés em (x,y); w é a largura da figura em repouso, em unidades do mundo.
function bichoPinta(arte,nome,quadro,x,y,w,vira=false,alfa=1){
  const d=animaDados.criaturas[arte],b=d&&animaFolha('bicho_'+arte);if(!b||quadro<0)return 0
  const q=d.quadros[d.anima[nome][0]+quadro],k=w/d.corpo[0],a=g.globalAlpha
  if(alfa<1)g.globalAlpha=a*alfa
  if(vira){g.save();g.translate(x,0);g.scale(-1,1);g.drawImage(b,q[0],q[1],q[2],q[3],q[4]*k,y+q[5]*k,q[2]*k,q[3]*k);g.restore()}
  else g.drawImage(b,q[0],q[1],q[2],q[3],x+q[4]*k,y+q[5]*k,q[2]*k,q[3]*k)
  if(alfa<1)g.globalAlpha=a
  animaConta.figuras++;return d.corpo[1]*k
}
// Passagem entre dois estados: o quadro novo surge por cima do que terminou, por um instante.
const ANIMA_FUSAO=130
function bichoCena(arte,c,x,y,w){
  if(c.antes&&c.idade<ANIMA_FUSAO)bichoPinta(arte,c.antes[0],c.antes[1],x,y,w,c.vira)
  return bichoPinta(arte,c.nome,c.quadro,x,y,w,c.vira,c.antes&&c.idade<ANIMA_FUSAO?Math.max(.15,c.idade/ANIMA_FUSAO):1)
}
// Roteiro de quem está solto no mapa: respira, faz o gesto próprio, caminha até um ponto perto e volta. Tudo sai da semente e do relógio.
const animaRoteiros=new Map()
function bichoRoteiro(sem,arte,w,alcance){
  const chave=sem+'|'+arte+'|'+alcance;let r=animaRoteiros.get(chave);if(r)return r
  const d=animaDados.criaturas[arte],s=k=>animaSorte(sem,k),ritmo=.84+.34*s(1),par=animaDura(d.anima.parado)/ritmo,ges=animaDura(d.anima.especial)/ritmo,and=animaDura(d.anima.andar)/ritmo,k=w/d.corpo[0]
  const ida=alcance>0?Math.max(1,Math.round(alcance*(.55+.45*s(5))/(d.passo*k))):0,px=ida*d.passo*k,rumo=s(6)<.5?-1:1,sobe=(s(7)-.5)*.7,partes=[]
  const soma=(nome,ms,de,ate,vira)=>partes.push({nome,ms,de,ate,vira})
  let olha=rumo>0
  soma('parado',par*(1+Math.floor(s(2)*2)),0,0,olha);soma('especial',ges,0,0,olha);soma('parado',par*(1+Math.floor(s(3)*2)),0,0,olha)
  if(ida){soma('andar',and*ida,0,1,olha);soma('parado',par*(1+Math.floor(s(4)*2)),1,1,olha);if(s(8)<.6)soma('especial',ges,1,1,olha);soma('andar',and*ida,1,0,!olha);soma('parado',par,0,0,!olha)}
  r={partes,total:partes.reduce((a,p)=>a+p.ms,0),px:px*rumo,sobe,ritmo,atraso:s(9)};if(animaRoteiros.size>400)animaRoteiros.clear();animaRoteiros.set(chave,r);return r
}
function bichoVida(sem,arte,t,w,alcance=0){
  const r=bichoRoteiro(sem,arte,w,alcance),d=animaDados.criaturas[arte];let m=(t+r.atraso*r.total)%r.total,i=0
  while(i<r.partes.length-1&&m>=r.partes[i].ms)m-=r.partes[i++].ms
  const p=r.partes[i],a=r.partes[(i+r.partes.length-1)%r.partes.length],u=p.de+(p.ate-p.de)*(.5-.5*Math.cos(Math.PI*m/p.ms)),fa=d.anima[a.nome]
  return {nome:p.nome,quadro:animaQuadro(d.anima[p.nome],m*r.ritmo),idade:m,vira:p.vira,dx:r.px*u,dy:r.px*u*r.sobe,antes:a.nome!==p.nome&&a.vira===p.vira?[a.nome,fa[1]-1]:null}
}

// ---------- efeitos ----------
// idade em ms: fogo e anel repetem; poeira, explosão, faíscas e estilhaços tocam uma vez e somem. Devolve falso quando acabou.
function fxPinta(nome,idade,x,y,escala=1,alfa=1,vira=false){
  const e=animaDados.efeitos[nome],b=e&&animaFolha('fx_reino');if(!b||idade<0)return false
  const n=e.q.length,k=Math.floor(idade/e.ms);if(!e.laco&&k>=n)return false
  const [u,v]=e.q[e.laco?k%n:k],w=e.w*escala,h=e.h*escala,a=g.globalAlpha,x0=x-w*e.ax,y0=y-h*e.ay
  if(alfa<1)g.globalAlpha=a*alfa
  if(vira){g.save();g.translate(2*x,0);g.scale(-1,1)}
  g.drawImage(b,u,v,e.w,e.h,x0,y0,w,h)
  if(vira)g.restore()
  if(alfa<1)g.globalAlpha=a
  animaConta.efeitos++;return true
}
const fxDura=nome=>animaDados.efeitos[nome].q.length*animaDados.efeitos[nome].ms
// Luz quente em volta de fogo e metal em brasa: uma mancha pronta, somada ao chão. A intensidade treme com o fogo.
const animaLuzes={}
function fxLuz(x,y,r,cor='255,150,60',forca=.5){
  const c=animaLuzes[cor]??=(()=>{const c=document.createElement('canvas');c.width=c.height=96;const q=c.getContext('2d'),o=q.createRadialGradient(48,48,0,48,48,48);o.addColorStop(0,'rgba('+cor+',.85)');o.addColorStop(.35,'rgba('+cor+',.34)');o.addColorStop(1,'rgba('+cor+',0)');q.fillStyle=o;q.fillRect(0,0,96,96);return c})()
  const a=g.globalAlpha,m=g.globalCompositeOperation;g.globalCompositeOperation='lighter';g.globalAlpha=a*Math.max(0,Math.min(1,forca));g.drawImage(c,x-r,y-r*.62,r*2,r*1.24);g.globalAlpha=a;g.globalCompositeOperation=m
}
const fxTreme=(t,s)=>.8+.12*Math.sin(t/97+s*7)+.08*Math.sin(t/41+s*13)
function fxFogueira(t,s,x,y,k,luz=true){
  if(luz)fxLuz(x,y-6*k,74*k,'255,148,58',.42*fxTreme(t,s))
  return fxPinta('fogo',t+s*977,x,y,.42*k)
}
// Coluna de fumaça com as baforadas da cidade. tom: 0 clara, 1 escura.
const fumosEscuros=[]
function fumoEscuro(n){return fumosEscuros[n]??=(()=>{const b=tufo(n),c=document.createElement('canvas');c.width=b.width;c.height=b.height;const q=c.getContext('2d');q.drawImage(b,0,0);q.globalCompositeOperation='source-atop';q.fillStyle='rgba(28,24,24,.80)';q.fillRect(0,0,c.width,c.height);return c})()}
function fxFumaca(t,s,x,y,k=1,tom=0,forca=1,n=6){
  const dura=3600,a0=g.globalAlpha,vento_=vento()
  for(let i=0;i<n;i++){
    const u=((t/dura+i/n+animaSorte(s,i)*.1+s*.37)%1+1)%1,r=(9+30*u)*k,px=x+(10*u+26*u*u)*k*vento_+Math.sin(t/900+i*2+s)*3*k*u,py=y-(74*u+8*u*u)*k
    g.globalAlpha=a0*forca*Math.min(1,u*7)*(1-u)**1.25*(tom?.82:.55);const c=tom?fumoEscuro((i+s*3&3)):tufo((i+s*3&3));g.drawImage(c,px-r,py-r,r*2,r*2)
  }
  g.globalAlpha=a0;animaConta.efeitos++
}

// Brilho de prestígio: metal que reflete, pedras que cintilam, louros, coroa e aura nos emblemas VIP, molduras e títulos.
// Uma tela transparente por cima de cada desenho; sem ela, o desenho parado continua inteiro. Nada aqui dá vantagem.
// VIP, poder militar e nível do castelo têm sinais diferentes: escudo com coroa, placa de espada e brasão do reino.
// Pedras: [cor, x, y, raio] em fração do desenho. s safira, r rubi, o ponta de ouro.
const BRILHO_PEDRAS={
  vip_4:[['o',.5,.17,.03]],vip_5:[['s',.493,.922,.034],['s',.33,.19,.026],['s',.66,.19,.026],['s',.075,.565,.026],['s',.925,.565,.026]],
  vip_6:[['s',.493,.922,.036],['s',.37,.19,.03],['s',.61,.19,.03],['s',.10,.60,.022],['s',.90,.60,.022]],
  vip_7:[['r',.50,.225,.032],['r',.894,.566,.030],['r',.106,.566,.030],['r',.30,.245,.018],['r',.70,.245,.018]],
  vip_8:[['r',.495,.22,.036],['r',.508,.925,.028],['r',.15,.60,.024],['r',.85,.60,.024],['r',.30,.25,.018],['r',.69,.25,.018]],
  vip_9:[['s',.506,.232,.032],['s',.511,.901,.03],['s',.075,.54,.024],['s',.925,.54,.024],['s',.27,.25,.018],['s',.74,.25,.018]],
  vip_10:[['s',.505,.228,.036],['s',.505,.88,.036],['s',.30,.25,.020],['s',.71,.25,.020],['o',.5,.03,.03],['o',.17,.10,.022],['o',.83,.10,.022]],
  moldura_prata:[['r',.168,.168,.02],['r',.826,.168,.02],['r',.167,.826,.02],['r',.826,.824,.02]],
  moldura_ouro:[['o',.5,.03,.02],['o',.14,.14,.02],['o',.86,.14,.02],['o',.14,.86,.02],['o',.86,.86,.02]],
  moldura_louros:[['r',.167,.168,.021],['r',.826,.169,.021],['r',.168,.826,.021],['r',.825,.824,.021]],
  moldura_imperial:[['s',.17,.17,.024],['s',.17,.828,.024],['s',.828,.828,.024],['s',.828,.169,.024],['o',.5,.03,.022]],
  titulo_duque:[['r',.42,.331,.02],['r',.6,.331,.02]],titulo_conde:[['r',.5,.589,.024]],
}
// Por grau: intervalo do reflexo (ms), força do metal, brilho das pedras, partículas, aura, louros e coroa viva.
const BRILHO_GRAU=[{per:9000,metal:.34},{per:7000,metal:.42},{per:5600,metal:.62},{per:4600,metal:.74,pedra:.8},{per:4000,metal:.85,pedra:1,ouro:5},{per:3600,metal:.95,pedra:1,ouro:7,aura:.55,louro:1},{per:3000,metal:1,pedra:1,ouro:11,aura:1,louro:1,coroa:1}]
const BRILHO_ARTE={vip_1:0,vip_2:1,vip_3:2,vip_4:2,vip_5:3,vip_6:3,vip_7:4,vip_8:4,vip_9:5,vip_10:6,moldura_bronze:1,moldura_prata:3,moldura_ouro:3,moldura_louros:4,moldura_imperial:5,moldura_muralha:1,moldura_cacador:2,moldura_colheita:3,moldura_erudito:3,
  titulo_restaurador:1,titulo_castelao:1,titulo_desbravador:1,titulo_patrono:1,titulo_marechal:2,titulo_conde:2,titulo_duque:3,titulo_coroado:4}
// A moldura de ferro, com que todo reino começa, é parada de propósito: fica fora desta lista.
// As molduras foram afinadas por ferramentas/molduras-finas.py: a mesma conta leva cada pedra ao lugar novo.
const molduraFina=v=>{const u=Math.min(v,1-v),f=u<=.07?u:u<.175?.07+(u-.07)*.7:.1435+(u-.175)*(.3565/.325);return v<.5?f:1-f}
const BRILHO_COR={s:'150,196,255',r:'255,132,120',o:'255,232,164'}
let brilhoFonte=null,brilhoVivos=[],brilhoBusca=0,brilhoTmp=null
const brilhoMascaras=new Map()
// Máscara do metal: o esmalte do escudo fica de fora, e o relevo claro reflete mais do que a sombra.
function brilhoMascara(id,w,h){
  const k=id+'|'+w+'|'+h;let m=brilhoMascaras.get(k);if(m)return m
  const im=textures.get(id);if(!im?.naturalWidth)return null
  m=document.createElement('canvas');m.width=w;m.height=h;const c=m.getContext('2d',{willReadFrequently:true});c.drawImage(im,0,0,w,h)
  const d=c.getImageData(0,0,w,h),a=d.data
  for(let i=0;i<a.length;i+=4){
    const r=a[i],g=a[i+1],b=a[i+2],l=(r*.3+g*.59+b*.11)/255,esmalte=Math.max(0,Math.min(1,(r/(g+1)-1.7)/.5),b>r*1.3?Math.min(1,(b/(r+1)-1.3)/.4):0)
    a[i]=255;a[i+1]=250;a[i+2]=228;a[i+3]=a[i+3]*(1-esmalte)*Math.min(1,.10+l*1.35)
  }
  c.putImageData(d,0,0);if(brilhoMascaras.size>40)brilhoMascaras.delete(brilhoMascaras.keys().next().value);brilhoMascaras.set(k,m);return m
}
function brilhoEstrela(g,x,y,r,cor,a){
  if(a<=.02||r<.4)return
  g.globalAlpha=Math.min(1,a);g.fillStyle='rgb('+cor+')'
  g.beginPath();g.moveTo(x-r,y);g.quadraticCurveTo(x,y,x,y-r);g.quadraticCurveTo(x,y,x+r,y);g.quadraticCurveTo(x,y,x,y+r);g.quadraticCurveTo(x,y,x-r,y);g.fill();g.globalAlpha=1
}
function brilhoLuz(g,x,y,r,cor,a){
  if(a<=.02)return
  const c=g.createRadialGradient(x,y,0,x,y,r);c.addColorStop(0,'rgba('+cor+','+Math.min(1,a)+')');c.addColorStop(1,'rgba('+cor+',0)');g.fillStyle=c;g.fillRect(x-r,y-r,r*2,r*2)
}
// Aura por trás: luz quente e raios lentos.
function brilhoAura(g,id,t,x,y,w,h,forca=1){
  const n=BRILHO_ARTE[id],G=BRILHO_GRAU[n],cx=x+w/2,cy=y+h*.52;if(!G.aura||w<=30)return
  g.save();brilhoLuz(g,cx,cy,w*.92,BRILHO_TEMA[id]?.[1]||(n>5?'255,198,92':'255,212,130'),(.34+.08*Math.sin(t/1400))*G.aura*forca)
  g.translate(cx,cy);g.rotate(t/16000)
  const raios=n>5?16:12,R=w*.86
  for(let i=0;i<raios;i++){
    g.rotate(6.2832/raios);const a=(.13+.09*Math.sin(t/900+i*2.1))*G.aura*forca,c=g.createLinearGradient(0,0,0,-R)
    c.addColorStop(.35,'rgba(255,226,150,'+a+')');c.addColorStop(1,'rgba(255,226,150,0)');g.fillStyle=c;g.beginPath();g.moveTo(-w*.02,0);g.lineTo(-w*.075,-R);g.lineTo(w*.075,-R);g.lineTo(w*.02,0);g.fill()
  }
  g.restore()
}
// Desenha o brilho de uma arte na caixa (x,y,w,h) da tela. t em ms; forca reduz tudo (cerimônia, entrada).
function brilhoPinta(g,id,t,x,y,w,h,sem=0,forca=1,cena=false){
  const n=BRILHO_ARTE[id];if(n===undefined||w<8)return
  const G=BRILHO_GRAU[n],T=BRILHO_TEMA[id],im=textures.get(id),pedras=BRILHO_PEDRAS[id]||[],vip=id.startsWith('vip_'),mold=id.startsWith('moldura_'),cx=x+w/2,cy=y+h*.52
  // A aura fica atrás: o próprio desenho recorta a frente.
  if(G.aura&&w>30&&!cena){brilhoAura(g,id,t,x,y,w,h,forca);g.save();g.globalCompositeOperation='destination-out';g.drawImage(im,x,y,w,h);if(id.startsWith('moldura_'))g.fillRect(x+w*.145,y+h*.145,w*.71,h*.71);g.restore()}
  // Coroa viva: respira presa ao aro, sem abrir fresta.
  if(G.coroa&&w>40){const c=.285,e=1+.022*(1+Math.sin(t/1100))*forca,W=im.naturalWidth,H=im.naturalHeight;g.drawImage(im,0,0,W,H*c,cx-w*e/2,y+h*c-h*c*e,w*e,h*c*e)}
  // Reflexo que corre pelo metal, inclinado; os graus altos têm um segundo fio de luz logo atrás.
  const pw=Math.max(8,Math.round(w*(g.canvas.brilhoK||1))),ph=Math.max(8,Math.round(h*(g.canvas.brilhoK||1))),p=((t+sem*1370)%G.per)/1500
  if(p<1.25&&!G.parado){
    const m=brilhoMascara(id,pw,ph)
    if(m){
      const T=brilhoTmp||=document.createElement('canvas'),q=T.getContext('2d');if(T.width<pw||T.height<ph){T.width=Math.max(T.width,pw);T.height=Math.max(T.height,ph)}
      q.globalCompositeOperation='source-over';q.clearRect(0,0,pw,ph);const faixa=(f,l,a)=>{const X=(f*1.7-.35)*pw,c=q.createLinearGradient(X-l*pw,0,X+l*pw,l*pw*.7);c.addColorStop(0,'rgba(255,255,255,0)');c.addColorStop(.5,'rgba(255,255,255,'+a+')');c.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=c;q.fillRect(0,0,pw,ph)}
      faixa(p,.20,G.metal*forca);if(n>3)faixa(p-.22,.07,G.metal*.8*forca)
      q.globalCompositeOperation='destination-in';q.drawImage(m,0,0);g.save();g.globalCompositeOperation='lighter';g.drawImage(T,0,0,pw,ph,x,y,w,h);g.restore()
    }
  }
  g.save();g.globalCompositeOperation='lighter'
  // Pedras: luz de dentro que respira e, de vez em quando, uma cintilação.
  if(G.pedra||pedras.length)pedras.forEach(([cor,a,b,r],i)=>{const X=x+(mold?molduraFina(a):a)*w,Y=y+(mold?molduraFina(b):b)*h,s_=Math.max(0,Math.sin(t/(1300+i*140)+i*1.9+sem)),pisca=s_**10,f=(G.pedra||.5)*forca;brilhoLuz(g,X,Y,Math.max(2.5,r*w*2.3),BRILHO_COR[cor],(.26+.40*s_)*f);if(w>34)brilhoEstrela(g,X-r*w*.25,Y-r*w*.3,r*w*3.1*pisca,'255,255,255',.9*pisca*f)})
  // Louros: a luz sobe folha a folha, dos dois lados.
  if(G.louro&&vip&&w>34){const f=((t+sem*900)%2600)/1700;if(f<1)for(const l of [-1,1])for(let i=0;i<3;i++){const u=f-i*.07;if(u<0)continue;const a=2.62-u*1.72,X=cx+l*Math.sin(a)*w*.44,Y=y+h*.60-Math.cos(a)*h*.30;brilhoLuz(g,X,Y,w*.10,'255,238,170',(.62-i*.17)*Math.sin(u*Math.PI)*forca)}}
  // Partículas nobres que sobem em volta.
  if(G.ouro&&w>44)for(let i=0;i<G.ouro;i++){const per=3200+i*370,f=((t+i*811+sem*300)%per)/per,a=i*2.399,X=cx+(i%2?1:-1)*w*(.45+.13*Math.abs(Math.sin(i*5))+.03*Math.sin(f*7+a)),Y=y+h*(T?.[2]?.02+f*1.0:1.02-f*1.0);brilhoEstrela(g,X,Y,w*(.018+.012*(i%3))*Math.sin(f*3.1416)*1.6,T?.[0]||'255,228,150',Math.sin(f*3.1416)*.95*forca)}
  g.restore()
}
// ---------- quem está na tela ----------
function brilhoId(img){
  if(!brilhoFonte){brilhoFonte=new Map();for(const id of Object.keys(BRILHO_ARTE)){const im=textures.get(id);if(im)brilhoFonte.set(im.src,id)}}
  return brilhoFonte.get(img.src)
}
function brilhoVeste(){
  brilhoVivos=brilhoVivos.filter(b=>b.c.isConnected&&b.el.isConnected&&(b.el.dataset.brilho===b.id||(b.c.remove(),false)))
  for(const el of document.querySelectorAll('.vip-arte:not(.zero):not(.apagado)>img,img.retrato-moldura,.pf-titulo img,img[data-titulo-arte]')){
    // Retratos repetidos no histórico usam a arte estática. Não decodificar a
    // URL nem criar uma camada de animação para cada mensagem ou menu fechado.
    if(el.closest('#chatGaveta,[hidden]'))continue
    const id=brilhoId(el)
    if(BRILHO_ARTE[id]===undefined||el.dataset.brilho===id&&brilhoVivos.some(b=>b.el===el))continue
    if(el.closest('.inativo,.parado-vip'))continue
    const c=document.createElement('canvas');c.className='brilho';c.setAttribute('aria-hidden','true');el.dataset.brilho=id;el.after(c)
    brilhoVivos.push({c,el,id,hud:!!el.closest('.governor-avatar'),sem:brilhoVivos.length*1.7%7,w:0,vis:false})
  }
  for(const b of brilhoVivos){
    const r=b.el.getBoundingClientRect(),w=b.el.offsetWidth,h=b.el.offsetHeight;b.vis=w>0&&r.bottom>-20&&r.top<innerHeight+20&&r.right>0&&r.left<innerWidth
    if(b.vis&&(w!==b.w||h!==b.h||b.x!==b.el.offsetLeft||b.y!==b.el.offsetTop)){
      const M=Math.max(w,h)*.30,k=Math.min(2.4,devicePixelRatio||1),im=textures.get(b.id)
      b.w=w;b.h=h;b.x=b.el.offsetLeft;b.y=b.el.offsetTop;b.m=M;b.k=k
      // Desenho encaixado (contain) dentro da caixa.
      if(im?.naturalWidth){const e=Math.min(w/im.naturalWidth,h/im.naturalHeight);b.iw=im.naturalWidth*e;b.ih=im.naturalHeight*e}else{b.iw=w;b.ih=h}
      Object.assign(b.c.style,{left:b.x-M+'px',top:b.y-M+'px',width:w+M*2+'px',height:h+M*2+'px'});b.c.width=Math.round((w+M*2)*k);b.c.height=Math.round((h+M*2)*k);b.c.brilhoK=k
    }
  }
}
let brilhoAntes=0
function brilhoQuadro(t){
  if(cenaEspera(brilhoQuadro))return
  requestAnimationFrame(brilhoQuadro)
  if(document.hidden||cenaDigitando||t-brilhoAntes<42||window.introAtiva)return
  brilhoAntes=t
  if(fxReduzido()){if(brilhoVivos.length){for(const b of brilhoVivos){b.c.remove();delete b.el.dataset.brilho}brilhoVivos=[]}return}
  if(t-brilhoBusca>320){brilhoBusca=t;brilhoVeste()}
  const teto=animaNivel()>1?14:6;let n=0
  for(const b of brilhoVivos){
    if(!b.vis||!b.w||n++>=teto)continue
    const g=b.c.getContext('2d');g.setTransform(b.k,0,0,b.k,0,0);g.clearRect(0,0,b.w+b.m*2,b.h+b.m*2)
    brilhoPinta(g,b.id,t,b.m+(b.w-b.iw)/2,b.m+(b.h-b.ih)/2,b.iw,b.ih,b.sem)
    if(b.hud)brilhoAro(g,b,t)
  }
}
// Retrato do alto da tela: além do brilho próprio da moldura, uma luz corre pelo contorno.
function brilhoAro(g,b,t){
  const n=BRILHO_ARTE[b.id],cor=n<1?'205,214,222':n<2?'240,190,130':b.id==='moldura_prata'?'232,242,252':'255,226,140',w=b.w,h=b.h,x=b.m+4,y=b.m+4,P=2*(w-8+h-8),f=((t%(5200-n*420))/(5200-n*420))*1.35
  const ponto=q=>{q=((q%1)+1)%1*P;const a=w-8,c=h-8;return q<a?[x+q,y]:q<a+c?[x+a,y+q-a]:q<a*2+c?[x+a-(q-a-c),y+c]:[x,y+c-(q-a*2-c)]}
  g.save();g.globalCompositeOperation='lighter'
  if(f<1)for(const o of n>3?[0,.5]:[0])for(let i=0;i<9;i++){const [X,Y]=ponto(f+o-i*.012);brilhoLuz(g,X,Y,7-i*.5,cor,(.5+n*.07)*(1-i/9)*Math.sin(Math.min(1,f)*Math.PI))}
  if(n>=3)for(const [i,[X,Y]] of [[x+2,y+2],[x+w-10,y+2],[x+2,y+h-10],[x+w-10,y+h-10]].entries()){const q=Math.max(0,Math.sin(t/1500+i*1.7))**12;brilhoEstrela(g,X,Y,6.5*q,n>4?'190,214,255':'255,244,210',q)}
  g.restore()
}
requestAnimationFrame(brilhoQuadro)

// ---------- subida de nível VIP ----------
// O escudo antigo racha e se desfaz; o novo desce, bate e acende pedra por pedra. Tocar em qualquer lugar pula para o fim.
function vipForja(c,antes,n,pronto){
  const g=c.getContext('2d'),k=Math.min(2.4,devicePixelRatio||1),W=300,H=300;c.width=W*k;c.height=H*k;c.brilhoK=k
  const velho=textures.get('vip_'+Math.max(1,Math.min(10,antes))),id='vip_'+Math.max(1,Math.min(10,n)),novo=textures.get(id),x=W/2,y=H/2+6,inicio=performance.now(),caco=[]
  let pulo=0,bateu=false,fim=false,acesas=0
  for(let i=0;i<16;i++){const a=i/16*6.283,b=a+6.283/16;caco.push({a,b,v:120+(i*47%90),r:(i%5-2)*2.4,m:(a+b)/2})}
  const caixa=(im,e)=>{const h=190*e,w=h*im.naturalWidth/im.naturalHeight;return [x-w/2,y-h/2,w,h]}
  const som=q=>tocar(q)
  c.pular=()=>{pulo||=performance.now()}
  const quadro=agora=>{
    if(!c.isConnected)return
    let t=agora-inicio;if(pulo)t=Math.max(t,2600);g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,W,H)
    if(t<620){ // racha
      const f=t/620,[a,b,w,h]=caixa(velho,1);g.save();g.translate(Math.sin(t/16)*f*3.4,Math.cos(t/19)*f*2.2);g.drawImage(velho,a,b,w,h);g.globalCompositeOperation='lighter'
      brilhoLuz(g,x,y,40+f*110,'255,206,110',f*.9);g.strokeStyle='rgba(255,242,200,'+f+')';g.lineWidth=1+f*2;for(const q of caco){const R=f*96;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(q.a+.12)*R*.5,y+Math.sin(q.a+.12)*R*.5);g.lineTo(x+Math.cos(q.a)*R,y+Math.sin(q.a)*R);g.stroke()}g.restore()
    }else if(t<1300){ // estilhaça
      const f=(t-620)/680,[a,b,w,h]=caixa(velho,1);if(f<.98)for(const q of caco){g.save();g.globalAlpha=1-f;g.translate(Math.cos(q.m)*q.v*f,Math.sin(q.m)*q.v*f+130*f*f);g.translate(x,y);g.rotate(q.r*f);g.translate(-x,-y);g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(q.a)*170,y+Math.sin(q.a)*170);g.lineTo(x+Math.cos(q.b)*170,y+Math.sin(q.b)*170);g.closePath();g.clip();g.drawImage(velho,a,b,w,h);g.restore()}
      g.save();g.globalCompositeOperation='lighter';brilhoLuz(g,x,y,150,'255,236,186',(1-f)*1);g.restore()
    }
    if(t>900){ // o novo desce e bate
      const f=Math.min(1,(t-900)/420),q=f*f*f,e=1.9-.9*q,[a,b,w,h]=caixa(novo,e)
      if(f<1){g.save();g.globalAlpha=Math.min(1,f*1.6);g.drawImage(novo,a,b-60*(1-q),w,h);g.restore()}
      else{
        if(!bateu){bateu=true;som('evolucao');vibrar(45);if(!pulo){const r=c.getBoundingClientRect();fxParticulas(r.x+r.width/2,r.y+r.height*.56,46)}}
        const u=t-1320,s_=1+.05*Math.exp(-u/90)*Math.cos(u/38),[A,B,w2,h2]=caixa(novo,s_)
        if(u<700){g.save();g.globalCompositeOperation='lighter';g.strokeStyle='rgba(255,226,150,'+(1-u/700)+')';g.lineWidth=5*(1-u/700)+.5;g.beginPath();g.ellipse(x,y+70,30+u*.26,(30+u*.26)*.42,0,0,7);g.stroke();g.restore()}
        const luz=Math.min(1,Math.max(0,(u-250)/1100));brilhoLuz(g,x,y,w2*.95,'255,210,128',.24*luz);brilhoAura(g,id,agora,A,B,w2,h2,luz);g.drawImage(novo,A,B,w2,h2);brilhoPinta(g,id,agora,A,B,w2,h2,0,luz,true)
        // Pedras acendem uma a uma.
        const ps=BRILHO_PEDRAS[id]||[];ps.forEach(([cor,px,py],i)=>{const v=u-350-i*150;if(v>0&&v<520){if(acesas<=i){acesas=i+1;if(!pulo)som('toque')}g.save();g.globalCompositeOperation='lighter';brilhoLuz(g,A+px*w2,B+py*h2,34,BRILHO_COR[cor],1-v/520);brilhoEstrela(g,A+px*w2,B+py*h2,30*Math.sin(v/520*Math.PI),'255,255,255',1);g.restore()}})
        g.save();g.font='800 '+Math.round(h2*.30)+'px "Coroas Serifa",Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.shadowColor='#1a0506';g.shadowBlur=6;g.fillStyle='#ffe9b4';g.fillText(n,x,B+h2*.565);g.restore()
        if(u>1000&&!fim){fim=true;pronto?.()}
      }
    }
    requestAnimationFrame(quadro)
  }
  requestAnimationFrame(quadro)
}
// ---------- poder militar ----------
// A placa de poder muda de metal com a força do reino: ferro, bronze, prata, ouro e imperial. É leitura, não regra.
const PODER_GRAUS=[0,20000,80000,300000,1200000]
const poderGrau=p=>PODER_GRAUS.findLastIndex(v=>p>=v)

// Castelos vivos no mapa: bandeiras ao vento, chaminés, tochas, janelas, sentinelas, ronda, comércio, obra, cerco, incêndio e reparo.
// Tudo é lido do estado do reino (nível, muralha, última investida, marchas); nada aqui muda regra. Pontos em décimos de cada peça.
const CAST_PONTOS={
  base_1:{chamine:[[7.45,.6]],luz:[[4.6,6.9,1.4]],porta:null,ameia:[[1.2,7.5,3.0,8.3]],teto:[[5.6,3.0],[3.6,3.2]]},
  base_4:{chamine:[[6.2,2.0]],luz:[[3.1,3.5,.8],[5.75,6.4,1.0],[7.3,5.6,.8]],porta:[3.42,7.95,1.05,1.75],ameia:[[4.6,8.1,6.3,8.9]],teto:[[5.0,3.0],[7.3,1.3]]},
  base_8:{chamine:[[6.7,.45]],luz:[[5.6,5.3,.9],[6.75,5.6,.8],[7.1,5.65,.7]],porta:[3.1,8.3,1.25,2.05],ameia:[[3.9,6.4,5.6,7.1],[.9,5.7,2.0,6.1]],teto:[[5.2,3.0],[3.6,3.4]]},
  base_11:{chamine:[[4.85,.5]],luz:[[4.0,2.9,.8],[4.1,4.8,1.0],[6.75,2.7,.6],[6.85,4.4,.6]],porta:[4.0,8.65,1.5,1.85],ameia:[[2.9,6.3,4.9,6.5],[7.6,6.0,9.2,5.1]],teto:[[6.2,2.4],[4.0,1.9]]},
  base_16:{chamine:[[6.95,2.9]],luz:[[4.55,3.2,1.0],[4.7,4.75,1.0],[6.55,3.0,.7],[6.65,4.6,.6]],porta:[4.05,8.8,1.4,1.6],ameia:[[2.4,6.6,5.0,6.9]],teto:[[5.6,2.6],[1.8,4.4],[8.2,4.6]],ouro:[[5.58,.5],[1.8,2.2],[8.2,2.4],[4.45,1.9]]},
  base_21:{chamine:[[3.55,3.6]],luz:[[3.15,5.95,.8],[3.72,6.05,.8],[5.9,3.5,.9],[7.8,3.4,.7],[3.6,4.0,.8]],porta:[3.65,8.8,1.35,1.55],ameia:[[2.5,6.6,5.0,7.0],[7.3,6.6,8.7,6.0]],teto:[[6.4,1.6],[3.4,4.4],[6.2,5.5]],ouro:[[6.85,.4],[5.4,1.4],[8.3,1.5],[6.15,4.2],[2.55,2.6]]},
  base_26:{chamine:[[8.05,4.6]],luz:[[4.5,3.4,1.0],[4.55,4.85,1.1],[3.9,6.65,.8],[4.7,6.65,.8],[7.5,6.2,.8],[8.3,6.1,.8]],porta:[3.75,8.85,1.35,1.6],ameia:[[2.2,6.8,5.2,7.1],[7.6,6.8,9.0,6.0]],teto:[[5.2,2.6],[7.4,5.0],[6.3,6.0]],ouro:[[5.95,.4],[4.5,2.1],[7.55,1.7],[2.5,2.0],[6.27,5.0],[1.27,4.8]]},
  base_31:{chamine:[[7.7,3.4]],luz:[[4.4,3.0,1.0],[4.5,4.45,1.1],[3.35,6.0,.8],[4.4,6.05,.8],[6.2,5.7,.8],[7.0,5.45,.8],[7.7,5.25,.8],[2.7,4.7,.6]],porta:[3.35,8.8,1.3,1.6],ameia:[[2.1,6.6,4.6,6.9],[6.6,7.2,8.6,6.1]],teto:[[5.6,2.6],[7.4,4.2],[5.5,5.8]],ouro:[[5.47,.4],[4.5,1.7],[7.1,1.9],[2.7,2.0],[5.45,4.6],[1.35,4.7]]},
  base_36:{chamine:[],luz:[[4.8,3.5,1.3],[4.4,4.8,1.0],[2.35,7.2,.9],[2.95,7.2,.9],[6.05,7.3,.8],[6.45,7.3,.8],[6.7,4.9,.9],[7.9,5.5,.8]],porta:[4.5,7.3,1.15,1.6],ameia:[[.9,5.5,1.9,5.6],[6.6,6.1,7.9,6.3]],teto:[[5.5,2.0],[7.0,4.0],[1.6,4.9],[7.1,5.4]],ouro:[[5.45,.4],[7.4,1.6],[3.05,2.0],[1.55,3.5],[4.35,5.2],[8.45,2.8],[2.65,7.6],[4.7,7.9]]},
  abrigo:{luz:[[6.6,6.6,1.0]],teto:[[5.8,3.2]]},andaime:{posto:[[4.8,4.6]],teto:[[4.8,1.6]]},ardosia:{luz:[[2.8,6.6,.8]],teto:[[5.0,3.2]],ouro:[[5.05,.7]]},bastiao:{posto:[[4.6,2.7]],luz:[[2.4,5.6,.7]],teto:[[5.0,2.2]]},
  casa:{chamine:[[7.4,1.0]],luz:[[5.5,5.6,.9],[7.4,5.0,.9],[6.9,3.3,.8]],teto:[[5.4,3.0]]},gotica:{luz:[[5.0,5.9,1.4],[2.8,6.0,.8]],teto:[[5.0,3.4]],ouro:[[5.0,1.0],[1.9,3.6],[7.9,3.6]]},madeira:{posto:[[5.0,3.7]],luz:[[5.0,3.6,.8]],teto:[[5.0,2.0]]},bandeira:{},estandarte:{ouro:[[2.0,.9]]},
}
const FOGO=RULES.cerco
// Estado da muralha para o desenho: grau visível (0 a 3), chama de 0 a 1 (só em cidade vencida), cerco em curso e reparo recente.
function casteloEstado(b){
  const r=b.region,grau=cercoGrau(b),estrago=[0,.16,.44,.82][grau],desde=r.queda?s.t-r.queda:Infinity,arde=desde>=0&&desde<FOGO.fogoMs?1-desde/FOGO.fogoMs:0
  return {estrago,grau,arde:arde*Math.min(1,.45+estrago*.75),golpe:r.golpe?s.t-r.golpe:Infinity,caiu:!!r.queda&&r.queda===r.golpe,reparo:r.reparo&&s.t-r.reparo<FOGO.obraMs&&s.t>=r.reparo?1-(s.t-r.reparo)/FOGO.obraMs:0,obra:b.jobs.some(j=>j.kind==='build'&&j.i===0)}
}
const casteloGrau=e=>e.grau

// ---------- composição com panos e estragos ----------
const castVivos=new Map()
let castVivosMb=0
const CAST_LARGURAS=[96,160,256,384],CAST_MS=115
// Peça com o pano no quadro q; sem folha pronta vale a pintura parada.
function castPeca(c,id,q,x,y,w,h){
  const nome=id.slice(5),d=animaDados.panos?.[nome],im=textures.get(id),b=d&&q>=0?animaFolha('castp_'+nome):null
  if(!b){c.drawImage(im,x,y,w,h);return !d||q<0}
  const kx=w/d.w,ky=h/d.h
  // O pano em repouso é recortado por fora das caixas; dentro delas entra o quadro inteiro.
  c.save();c.beginPath();c.rect(x-2,y-2,w+4,h+4);for(const [a,e,l,m] of d.caixas)c.rect(x+(a+.6)*kx,y+(e+.6)*ky,(l-1.2)*kx,(m-1.2)*ky);c.clip('evenodd');c.drawImage(im,x,y,w,h);c.restore()
  for(const [a,e,l,m,u] of d.caixas)c.drawImage(b,u,q*d.alto,l,m,x+a*kx,y+e*ky,l*kx,m*ky);return true
}
// Fuligem e rombos: escurece o que já está pintado e arranca pedaços do alto das torres. Sempre igual para o mesmo nível e grau.
function castQueima(c,l,grau,k,m){
  const cam=casteloCamadas(l);c.save();let n=0
  for(const [id,x,y,w,h,lugar] of cam){
    const nome=id.slice(5),p=CAST_PONTOS[nome];if(!p?.teto)continue
    const X=(x-m.x)*k,Y=(y-m.y)*k,W=w*k,H=h*k,alvo=lugar==='salao'||grau>1&&(n+l)%2===0||grau>2;n++;if(!alvo)continue
    // Rombo: dente irregular no alto da torre ou no telhado.
    if(grau>1&&lugar!=='salao'&&/^torre|^ponta/.test(lugar)){
      c.globalCompositeOperation='destination-out';c.beginPath();const corte=Y+H*(grau>2?.36:.27),pas=7;c.moveTo(X-4,Y-4);c.lineTo(X+W+4,Y-4)
      for(let i=pas;i>=0;i--)c.lineTo(X+W*i/pas+(i===pas?4:i?0:-4),corte+(animaSorte(l*7+n,i)-.5)*H*.13);c.closePath();c.fill()
    }else if(grau>1&&lugar==='salao')for(const [i,[tx,ty]] of p.teto.slice(0,grau-1).entries()){
      const r=W*(.045+.02*grau);c.globalCompositeOperation='source-atop';c.fillStyle='rgba(18,12,9,.86)';c.beginPath();for(let a=0;a<9;a++){const q=r*(.7+.6*animaSorte(l+i*5,a));c[a?'lineTo':'moveTo'](X+tx/10*W+Math.cos(a/9*6.283)*q,Y+ty/10*H+Math.sin(a/9*6.283)*q*.7)}c.closePath();c.fill()
      c.strokeStyle='rgba(74,45,24,.95)';c.lineWidth=Math.max(1,W*.008);for(let v=-1;v<2;v++){c.beginPath();c.moveTo(X+tx/10*W+v*r*.5-r*.3,Y+ty/10*H-r*.45);c.lineTo(X+tx/10*W+v*r*.5+r*.2,Y+ty/10*H+r*.45);c.stroke()}
    }
    // Língua de fuligem que desce a partir do fogo e lambe a parede.
    c.globalCompositeOperation='source-atop'
    for(const [tx,ty] of p.teto){const cx=X+tx/10*W,cy=Y+ty/10*H,r=W*(grau>2?.42:grau>1?.32:.20),o=c.createRadialGradient(cx,cy,r*.08,cx,cy,r);o.addColorStop(0,'rgba(14,10,9,'+(.42+.14*grau)+')');o.addColorStop(.55,'rgba(20,14,11,'+(.18+.09*grau)+')');o.addColorStop(1,'rgba(20,14,11,0)');c.fillStyle=o;c.fillRect(cx-r,cy-r,r*2,r*2)}
    if(p.porta&&grau>1){const [a,b,e,f]=p.porta,px=X+(a-e/2)/10*W,py=Y+(b-f)/10*H,pw=e/10*W,ph=f/10*H;c.fillStyle='rgba(12,8,6,.55)';c.beginPath();c.ellipse(px+pw*.62,py+ph*.52,pw*.30,ph*.34,.3,0,7);c.fill();c.strokeStyle='rgba(8,5,4,.8)';c.lineWidth=Math.max(1,W*.006);c.beginPath();c.moveTo(px+pw*.15,py+ph*.2);c.lineTo(px+pw*.7,py+ph*.9);c.moveTo(px+pw*.85,py+ph*.25);c.lineTo(px+pw*.35,py+ph*.95);c.stroke()}
    // Marcas de impacto na pedra.
    for(let i=0;i<grau*(lugar==='salao'?4:2);i++){const a=X+W*(.12+.76*animaSorte(l+n,i+20)),e=Y+H*(.52+.36*animaSorte(l+n,i+40)),r=W*(.012+.014*animaSorte(n,i));c.fillStyle='rgba(24,18,14,.62)';c.beginPath();c.ellipse(a,e,r*1.4,r,0,0,7);c.fill()}
  }
  c.restore()
}
// Castelo inteiro num quadro do vento, no tamanho que a tela pede; guardado enquanto alguém o olha.
function casteloVivoTela(l,grau,q,largura){
  l=casteloNivel(l);const w=CAST_LARGURAS.find(v=>v>=largura)||CAST_LARGURAS.at(-1),id=l+'|'+grau+'|'+q+'|'+w;let e=castVivos.get(id);if(e){e.uso=performance.now();return e.c}
  const m=casteloMoldura(l),k=w/m.w,c=document.createElement('canvas');c.width=w;c.height=Math.round(m.h*k)
  const x=c.getContext('2d');x.imageSmoothingQuality='high';let certo=true
  for(const [arte,a,b,pw,ph,lugar] of casteloCamadas(l)){
    const px=(a-m.x)*k,py=(b-m.y)*k,W=pw*k,H=ph*k,mastro=/^mastro/.test(lugar)
    if(lugar!=='salao'){x.fillStyle='rgba(22,18,10,.24)';x.beginPath();x.ellipse(px+W*(mastro?.13:.52),py+H-3*k,W*(mastro?.15:.44),W*(mastro?.05:.13),0,0,7);x.fill()}
    if(grau>1&&mastro&&(l+a|0)%2)continue                                       // estandarte derrubado
    certo=castPeca(x,arte,q,px,py,W,H)&&certo
  }
  if(grau)castQueima(x,l,grau,k,m)
  if(!certo)return c
  castVivosMb+=w*c.height*4/1048576
  if(castVivosMb>(w>256?44:30))for(const [i,v] of [...castVivos].sort((a,b)=>a[1].uso-b[1].uso)){if(castVivosMb<22)break;castVivos.delete(i);castVivosMb-=v.c.width*v.c.height*4/1048576}
  castVivos.set(id,{c,uso:performance.now()});return c
}
if(typeof document!=='undefined')document.addEventListener?.('visibilitychange',()=>{if(document.hidden){castVivos.clear();castVivosMb=0}})

// ---------- no mapa ----------
let casteloPintados=[]
const casteloVivo=()=>typeof cacaViva==='function'&&cacaViva()&&!!animaDados.panos
// Chamado pela pintura do reino: com a vida ligada, só a sombra fica no chão e o castelo passa à camada viva.
function casteloNoMapa(gov,id,x,y,w){
  const l=gov.levels[0],e=casteloEstado(gov),grau=casteloGrau(e)
  if(casteloVivo()&&z>=.16){const m=casteloMoldura(l),h=w*m.h/m.w;ground(x,y,w);casteloPintados.push({gov,seat:gov===s?-1:seatOf(gov),l,x,y,w,h,me:gov===s});return h}
  ground(x,y,w);const h=grau?(()=>{const c=casteloVivoTela(l,grau,-1,Math.min(256,w*z*dpr)),h=w*c.height/c.width;g.drawImage(c,x-w/2,y-h,w,h);renderedArt.add(id);return h})():stamp(id,x,y,w)
  mapaEstandarte(gov,x-w*.52,y+2,w*(gov===s?.60:.74));if(gov.region.shield>s.t)peaceDome(x,y,w,h);return h
}
const casteloAssina=()=>governors(s).map(b=>casteloVivo()?0:casteloGrau(casteloEstado(b))).join('')
// Ponto de uma peça em coordenadas do mapa.
const castMapa=(c,peca,px,py)=>{const [,x,y,w,h]=peca,k=c.w/c.m.w;return [c.x+(x+px/10*w)*k,c.y-(c.m.h-(y-c.m.y+py/10*h))*k]}
function castelosVivos(t,lista,vista){
  const [cx,cy]=cams[1],rx=W/2/z,ry=H/2/z
  for(const c of [...lista].sort((a,b)=>a.y-b.y)){
    if(Math.abs(c.x-cx)>rx+c.w||c.y<cy-ry-40||c.y>cy+ry+c.h+30)continue
    // A cena sobrevive à substituição do mundo por um recibo ou snapshot.
    const atual=c.me?s:s.bots.find(b=>b.seat===c.seat) || s.bots[c.seat]
    if(!atual||!same(atual.base,c.gov.base))continue
    c.gov=atual
    c.m??=casteloMoldura(c.l);c.sem??=(c.gov.base[0]*31+c.gov.base[1]*17)%997
    casteloCena(c,t,vista)
  }
}
// Abertura do portão: quem parte ou chega faz as folhas se abrirem por alguns segundos.
function casteloPortao(gov){
  let a=0;for(const j of gov.jobs){if(!j.p||j.kind==='hold')continue;const sai=j.kind==='out'?s.t-j.start:Infinity,chega=j.kind==='back'?j.end-s.t:Infinity,m=Math.min(sai>=0?sai:Infinity,chega>=0?chega:Infinity);if(m<6000)a=Math.max(a,m<4200?1:(6000-m)/1800)}
  return a
}
function casteloCena(c,t,vista){
  const {gov,l,x,y,w,m,sem,me}=c,e=casteloEstado(gov),grau=casteloGrau(e),q=low?0:Math.floor(t/CAST_MS+sem)%10,k=w/m.w,cam=c.cam||=casteloCamadas(l),pontos=c.pontos||=cam.map(p=>[p,CAST_PONTOS[p[0].slice(5)]||{}]),perto=z>=.30,fx=()=>vista.fx-->0
  const treme=e.golpe<FOGO.cenaMs&&!low?Math.sin(t/23)*Math.max(0,1-(e.golpe%1100)/380)*1.1:0,h=c.h
  if(e.golpe<FOGO.cenaMs){const a=cercoAtacante(gov);e.lado=a&&project(a.base)[0]>=x?1:-1}
  if(l>=31&&!grau&&fx())fxLuz(x,y-h*.42,w*(l>=36?.92:.78),l>=36?'255,206,96':'255,190,104',(l>=36?.26:.17)*(1+.16*Math.sin(t/1300+sem)))
  if(perto)casteloArredores(c,t,vista,e,grau,false)
  const tela=casteloVivoTela(l,grau,q,w*z*dpr);g.drawImage(tela,x-w/2+treme,y-h,w,h);renderedArt.add('castelo_m'+casteloNivel(l))
  const salao=pontos.find(p=>p[0][5]==='salao')
  if(perto){
    // Portão: vão escuro com luz de dentro entre as folhas que recuam.
    const abre=casteloPortao(gov),pt=salao[1].porta
    if(pt&&abre>0){const [gx,gy]=castMapa(c,salao[0],pt[0],pt[1]),pw=pt[2]/10*salao[0][3]*k,ph=pt[3]/10*salao[0][4]*k,o=pw*.92*abre;g.save();g.beginPath();g.moveTo(gx-o/2,gy);g.lineTo(gx-o/2,gy-ph*.55);g.quadraticCurveTo(gx-o/2,gy-ph,gx,gy-ph);g.quadraticCurveTo(gx+o/2,gy-ph,gx+o/2,gy-ph*.55);g.lineTo(gx+o/2,gy);g.closePath();g.fillStyle='#160d07';g.fill();g.clip();fxLuz(gx,gy-ph*.2,ph*1.1,'255,168,76',.85);g.restore()}
    // Janelas acesas: uma por nível no começo, todas no palácio. Quem arde não tem lamparina.
    if(grau<3)for(const [p,d] of pontos){const n=l<6?1:l<16?2:l<26?4:9;for(const [i,[a,b,r]] of (d.luz||[]).slice(0,n).entries()){if(vista.fx<=0)break;const [u,v]=castMapa(c,p,a,b),pisca=.62+.24*Math.sin(t/(700+i*90)+sem+i*2)+.10*Math.sin(t/170+i*5+sem);fxLuz(u,v,r*w*.036,'255,176,72',pisca*(l>=26?.66:.58));vista.fx-=.25}}
    // Tochas ao lado do portão.
    if(l>=6&&pt)for(const lado of [-1,1]){if(!fx())break;const [u,v]=castMapa(c,salao[0],pt[0]+lado*(pt[2]*.5+.42),pt[1]-pt[3]*.44),r=l>=16?1.2:1;fxLuz(u,v-2,w*.10*r,'255,156,64',.62*fxTreme(t,sem+lado));fxPinta('chama',t+sem*31+lado*170,u,v+1,w*.00062*r)}
    // Reflexo que corre no ouro das cumeeiras a partir do castelo 16.
    if(l>=16&&!low&&!grau)for(const [p,d] of pontos)for(const [i,[a,b]] of (d.ouro||[]).entries()){const f=((t/(2600+i*310)+animaSorte(sem,i+7))%1)*(l>=31?7:11);if(f<1){const [u,v]=castMapa(c,p,a,b);castBrilho(u,v,w*.045*Math.sin(f*Math.PI)*(l>=31?1.25:1),.95*Math.sin(f*Math.PI))}}
    casteloGuardas(c,t,vista,e,pontos)
    if(l>=26&&!grau)casteloPrestigio(c,t)
  }
  // Chaminés: fumaça de cozinha; em castelo ferido, a fumaça vem dos telhados.
  if(z>=.2)for(const [p,d] of pontos)for(const [i,[a,b]] of (d.chamine||[]).entries()){if(!fx())break;const [u,v]=castMapa(c,p,a,b);fxFumaca(t,sem+i*3,u,v,w*.0034*(l<6?.8:1),0,l<6?.75:.9,perto?5:3)}
  casteloFogo(c,t,vista,e,grau,pontos)
  if(perto)casteloArredores(c,t,vista,e,grau,true)
  mapaEstandarte(gov,x-w*.52+treme,y+2,w*(me?.60:.74));if(gov.region.shield>s.t)peaceDome(x,y,w,h)
  if(e.golpe<FOGO.cenaMs&&perto)casteloCerco(c,t,e,vista)
}
function castBrilho(x,y,r,a){if(r<.4)return;const o=g.globalCompositeOperation,b=g.globalAlpha;g.globalCompositeOperation='lighter';g.globalAlpha=b*a;g.fillStyle='#fff3c4';g.beginPath();g.moveTo(x-r,y);g.lineTo(x,y-r*.16);g.lineTo(x+r,y);g.lineTo(x,y+r*.16);g.closePath();g.moveTo(x,y-r);g.lineTo(x+r*.16,y);g.lineTo(x,y+r);g.lineTo(x-r*.16,y);g.closePath();g.fill();g.globalAlpha=b;g.globalCompositeOperation=o}
// Sentinelas nas ameias e vigias nas torres: caminham, param e olham; sob ataque, atiram.
function casteloGuardas(c,t,vista,e,pontos){
  const {l,w,sem,gov}=c;if(l<4||e.arde>.75)return
  const cor=tropaCor(gov),k=w/140*.34,alarme=e.golpe<FOGO.cenaMs,rondas=pontos.flatMap(([p,d])=>(d.ameia||[]).map(a=>[p,a])),max=l<11?1:l<21?2:l<31?3:4;let n=0
  for(const [p,[a0,b0,a1,b1]] of rondas){
    for(let v=0;v<(l>=21?2:1);v++){
      if(n>=max||vista.n--<=0)return
      const s_=animaSorte(sem,n+3),ciclo=15000+s_*7000,f=((t+s_*ciclo+v*ciclo*.5)%ciclo)/ciclo,anda=!alarme&&(f<.36||f>=.5&&f<.86),u=alarme?.2+.6*s_:f<.36?f/.36:f<.5?1:f<.86?1-(f-.5)/.36:0,[x0,y0]=castMapa(c,p,a0,b0),[x1,y1]=castMapa(c,p,a1,b1),ida=f<.5
      const dir=anda?tropaDir((x1-x0)*(ida?1:-1),(y1-y0)*(ida?1:-1)):alarme?(e.lado>0?1:3):2
      tropaPinta(alarme&&l>=11?'arqueiro':'sentinela',anda?'andar':alarme&&l>=11?'atirar':'parado',dir,t*(anda?1:.8)+s_*4000,x0+(x1-x0)*u,y0+(y1-y0)*u,k,cor);n++
    }
  }
  for(const [p,d] of pontos)for(const [a,b] of d.posto||[]){if(n>=max+1||vista.n--<=0)return;const [u,v]=castMapa(c,p,a,b);tropaPinta(alarme?'arqueiro':'sentinela',alarme?'atirar':'parado',alarme?1:2+Math.round(Math.sin(t/4200+n)*1.4),t+n*700,u,v,k,cor);n++}
}
// Do lado de fora: ronda, comércio, carpinteiros da obra e do reparo. atras/frente separa quem passa por trás do castelo.
function casteloArredores(c,t,vista,e,grau,frente){
  const {l,x,y,w,sem,gov}=c,cor=tropaCor(gov),k=w/140*.62,r=w*.60,obra=e.obra||e.reparo>0||e.estrago>.05&&e.arde<=0&&e.golpe>=FOGO.cenaMs
  const volta=(folha,n,vel,raio,atraso=0)=>{for(let i=0;i<n;i++){const a=-(t/vel+animaSorte(sem,9)*6.28)-i*.16-atraso,px=x+Math.cos(a)*raio,py=y-w*.10+Math.sin(a)*raio*.44;if((Math.sin(a)>0)!==frente||vista.n--<=0)continue;const dx=Math.sin(a),dy=-Math.cos(a)*.44;tropaSombra(px,py+1,folha==='cavalaria'?22:12);tropaPinta(folha,TROPA_ACOES[folha]&&tropaDados(folha,'galope')?'galope':'andar',tropaDir(dx,dy),t*.9+i*310,px,py,k,cor)}}
  if(!grau){
    if(l>=11)volta('infantaria',l>=31?4:l>=21?3:2,9200,r)
    if(l>=21)volta('cavalaria',l>=31?2:1,5200,r*1.22,2.6)
  }
  if(!frente)return
  // Comércio na estrada do portão: chega cheio, sai vazio.
  if(l>=11&&!grau&&z>=.36&&vista.n-->0){const ciclo=26000,f=((t+sem*137)%ciclo)/ciclo,v=f<.42?f/.42:f<.54?1:f<.94?1-(f-.54)/.40:-1;if(v>=0){const ax=x-w*.98,ay=y+w*.40,bx=x-w*.17,by=y+w*.03,px=ax+(bx-ax)*v,py=ay+(by-ay)*v,ida=f<.5,anda=f<.42||f>.54;g.save();g.globalAlpha=Math.min(1,v*6);tropaSombra(px,py+1,26);tropaPinta(ida?'carroca_comida':'carroca_vazia','andar',ida?tropaDir(bx-ax,by-ay):tropaDir(ax-bx,ay-by),anda?t:0,px,py,k*.95,cor);g.restore()}}
  // Aldeão que corta lenha no começo de tudo.
  if(l<11&&!obra&&!grau&&vista.n-->0){tropaSombra(x+w*.52,y+4,11);tropaPinta('lenhador','trabalhar',3,t+sem*50,x+w*.52,y+3,k,cor)}
  if(obra){
    const n=Math.max(2,Math.min(4,1+Math.ceil((e.obra?.7:Math.max(e.reparo,e.estrago))*3)));stamp('cast_andaime',x+w*.40,y+2,w*.24)
    for(let i=0;i<n;i++){if(vista.n--<=0)break;const px=x+w*[.44,-.40,.16,-.14][i],py=y+[6,2,9,8][i];tropaSombra(px,py+1,11);tropaPinta('construtor','martelar',[5,7,6,6][i],t*(.9+i*.07)+i*400,px,py,k,cor);if(vista.fx-->0&&z>=.4){const f=(t*(.9+i*.07)+i*400)%800;fxPinta('lascas',f-380,px+(i%2?6:-6),py-14*k,.18,.8)}}
  }
}
// Fogo e fumaça proporcionais ao estrago, nos telhados. Apagado o incêndio, fica a fumaça fina até o reparo.
function casteloFogo(c,t,vista,e,grau,pontos){
  if(!grau)return
  const {w,sem}=c,focos=pontos.flatMap(([p,d])=>(d.teto||[]).map(a=>[p,a])).slice(0,[0,1,3,6][grau]+(e.arde>.5?1:0))
  focos.forEach(([p,[a,b]],i)=>{
    if(vista.fx<=0)return
    const [u,v]=castMapa(c,p,a,b),vivo=e.arde*(1-.12*i),k=w/140*(c.chama||1)
    if(vivo>.06){fxLuz(u,v,w*.30*(.6+vivo*.6),'255,120,44',.72*vivo*fxTreme(t,sem+i));if(z>=.24)fxPinta(i%3===1?'chama':'fogo',t+i*391+sem*7,u,v+5*k,(i%3===1?.50:.38)*k*(.55+.6*vivo));vista.fx--}
    fxFumaca(t,sem+i*2.3,u,v-4*k,k*(vivo>.06?.85:.5)*(grau>1?1.1:.8),vivo>.06||grau>2?1:0,vivo>.06?.95:.5,vivo>.06?6:4);vista.fx--
  })
  if(e.arde>.3&&z>=.34){const d=fxDura('brasas');fxPinta('brasas',(t+sem*53)%d,c.x,c.y-c.h*.4,w/170,.9)}
}
// O próprio castelo dentro da cidade: a mesma fuligem e os mesmos rombos do mapa, no tamanho da pintura da cidade.
let castFerido=null
function casteloFerido(l,grau){
  const id=l+'|'+grau;if(castFerido?.id===id)return castFerido.c
  const m=casteloMoldura(l),c=document.createElement('canvas');c.width=Math.round(m.w*CASTELO_K);c.height=Math.round(m.h*CASTELO_K)
  const x=c.getContext('2d');x.imageSmoothingQuality='high';casteloPinta(x,casteloNivel(l),CASTELO_K,m);castQueima(x,casteloNivel(l),grau,CASTELO_K,m);castFerido={id,c};return c
}
// Fogo, fumaça e carpinteiros do castelo ferido, na camada viva da cidade.
function casteloFeridoVivo(atores,item){
  const e=casteloEstado(s),grau=casteloGrau(e);if(!grau||casteloObra||s.jobs.some(j=>j.kind==='build'&&j.i===0)){if(!grau)castFerido=null;return}
  const l=casteloNivel(s.levels[0]),c={gov:s,l,x:item.x,y:item.y,w:item.w,h:item.h,m:casteloMoldura(l),sem:7,chama:.78},pontos=casteloCamadas(l).map(p=>[p,CAST_PONTOS[p[0].slice(5)]||{}])
  atores.push({s:item.prof+.3,pinta(){casteloFogo(c,time,{fx:cenaAgil?8:18},e,grau,pontos)}})
}
// Prestígio dos castelos altos: poucas partículas de ouro que sobem; do 36 em diante, um diadema de luz gira devagar no alto.
function casteloPrestigio(c,t){
  const {l,x,y,w,h,sem}=c,n=l>=36?8:l>=31?6:3;g.save();g.globalCompositeOperation='lighter'
  for(let i=0;i<n;i++){const f=(t/(5200+i*430)+animaSorte(sem,i+30))%1,a=animaSorte(sem,i+50)*6.28+f*1.4,px=x+Math.cos(a)*w*.46,py=y-h*.12-f*h*.86,r=(1.1+.7*animaSorte(sem,i))*w/140*Math.sin(f*Math.PI);g.globalAlpha=.75*Math.sin(f*Math.PI);g.fillStyle=i%3?'#ffd978':'#fff4cf';g.beginPath();g.arc(px,py,Math.max(.1,r),0,7);g.fill()}
  if(l>=36){const cy=y-h*1.03,R=w*.17;for(let i=0;i<10;i++){const a=i/10*6.283+t/5200,p=Math.sin(a);g.globalAlpha=.34+.32*p;g.fillStyle='#ffe49a';g.beginPath();g.arc(x+w*.02+Math.cos(a)*R,cy+p*R*.24,(1.0+.5*p)*w/140,0,7);g.fill()}}
  g.restore()
}
// Cerco: nos primeiros segundos depois do choque, projéteis voam dos dois lados, acertam a muralha e soltam pedra e faísca.
// Defesa vitoriosa sem dano mostra o choque e nada mais; o resto do desenho segue o estrago gravado.
function casteloCerco(c,t,e,vista){
  const {x,y,w,h,sem,gov}=c,atac=cercoAtacante(gov),lado=atac?(project(atac.base)[0]<x?-1:1):-1,f=e.golpe/FOGO.cenaMs,forte=f<.72,pes=atac?.jobs?.find(j=>j.battle&&j.kind==='back'&&same(j.p,gov.base)),cerco=pes?(pes.original||pes.a)[3]>0:e.estrago>.3
  e.lado=lado
  const X0=x+lado*w*1.02,Y0=y+14
  for(let i=0;i<(cerco?4:3);i++){
    const per=1150+i*140,q=((e.golpe+i*330)%per)/per;if(!forte&&i)continue
    const bx=x+lado*w*(.10+.26*animaSorte(sem,i+Math.floor((e.golpe+i*330)/per)*3)),by=y-h*(.18+.44*animaSorte(sem+3,i+Math.floor((e.golpe+i*330)/per)*3)),voo=.55
    if(q<voo){const u=q/voo,px=X0+(bx-X0)*u,py=Y0+(by-Y0)*u-Math.sin(u*Math.PI)*h*.55;if(cerco&&i<2){oval('#3a332b',px,py,3.4,3.2);fxPinta('chama',t+i*90,px,py+3,.16)}else{const dx=bx-X0,dy=by-Y0-Math.cos(u*Math.PI)*Math.PI*h*.55;flechaPinta(px,py,dx,dy)}}
    else if(vista.fx-->0){const ms=(q-voo)*per;if(cerco&&i<2){fxPinta('explosao',ms,bx,by,.5*w/140);fxPinta('pedras',ms,bx,by+6,.42*w/140)}else{fxPinta('faiscas',ms,bx,by,.42*w/140);fxPinta('lascas',ms,bx,by,.3*w/140)}}
    // Resposta das ameias.
    const r=((e.golpe+i*410+200)%per)/per;if(forte&&r<.5){const u=r/.5,ax=x+lado*w*.2,ay=y-h*.42,px=ax+(X0-ax)*u,py=ay+(Y0-ay)*u-Math.sin(u*Math.PI)*16,dx=X0-ax,dy=Y0-ay-Math.cos(u*Math.PI)*50;flechaPinta(px,py,dx,dy)}
  }
  if(vista.fx-->0)fxPinta('poeira',(e.golpe*1.0)%900,X0-lado*w*.18,y+12,.5*w/140,.8)
}
// Quem bateu por último nesta cidade e ainda está na estrada de volta.
const cercoAtacante=gov=>governors(s).find(b=>b!==gov&&b.jobs.some(j=>j.battle&&j.kind==='back'&&j.p&&same(j.p,gov.base)))

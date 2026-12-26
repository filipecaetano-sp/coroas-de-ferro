// Arte das caçadas: poses de cada inimigo e a cena do combate no mapa. Só apresentação: nada aqui altera o resultado da batalha.
// Por pose: [largura em relação ao repouso, centro dos pés na imagem]. Gerado por ferramentas/arte-cacadas.py.
const INIMIGO_POSES=/*POSES*/{"orc_batedor":[[1.0,0.454],[1.1,0.456],[1.12,0.532]],"orc_guerreiro":[[1.0,0.574],[1.02,0.479],[1.419,0.616]],"orc_arqueiro":[[1.0,0.632],[0.98,0.535],[1.179,0.575]],"orc_ogro":[[1.0,0.603],[1.08,0.449],[1.339,0.499]],"orc_chefe":[[1.0,0.437],[1.0,0.489],[1.419,0.544]],"fera_lobo":[[1.0,0.513],[1.1,0.479],[1.259,0.114]],"gigante":[[1.0,0.49],[1.08,0.493],[1.239,0.582]],"rei_orc":[[1.0,0.514],[1.199,0.482],[1.299,0.615]]}/*FIM*/
const INIMIGO_LARGURA={lobo:64,batedor:50,guerreiro:58,arqueiro:54,ogro:82,chefe:66,posto:104,toca:98,acampamento:126,fortaleza:148,gigante:168,rei:132}
const COVIL_FUNDO={gigante:['covil_pico',250],rei:['covil_trono',236]}
// Quem está lutando agora (à vista de todos): sai da pintura parada e passa para a camada viva até o fim da luta.
let cacaAgora=()=>s.t+Math.max(0,time-confirmedAt)
let cacaLutando=(j,t=cacaAgora())=>!!j.alvo&&!!j.battle&&(j.kind==='back'?t<j.start&&t>=j.start-CACA.combateMs:j.kind==='hold'&&t<j.end&&t>=j.end-CACA.combateMs)
const cacaLutas=(t=s.t)=>[s,...s.bots].flatMap(b=>b.jobs.filter(j=>j.kind==='back'&&cacaLutando(j,t)).map(j=>[b,j]))
// Só muda quando o que está pintado precisa mudar: criatura vencida, ferida, trocada de turno ou em combate.
function cacaAssina(){
  if(typeof CACA==='undefined')return ''
  const c=s.cacadas||{}
  return Math.floor(s.t/300000)+'~'+Object.entries(c.vagas||{}).map(([k,r])=>k+':'+r.g+(r.ate>s.t?'x':'')+(r.v?'f'+r.v.join('.'):'')).join(',')+'~'+(c.chefes||[]).map(x=>x.id+':'+Math.ceil(x.vida/x.total*20)).join(',')+'~'+cacaLutas().map(([,j])=>j.alvo.id).join(',')
}
// Criaturas na área que está sendo pintada. Guarda a lista para a camada viva dar respiração às que estão paradas.
let cacaPintadas=[]
function cacaParaPintar(x0,y0,x1,y1){
  cacaPintadas=[]
  if(typeof CACA==='undefined')return []
  const luta=new Set(cacaLutas().map(([,j])=>j.alvo.id))
  return monstrosEntre(s,x0,y0,x1,y1,s.t).filter(m=>!luta.has(m.id))
}
const cacaArte=(e,pose=0)=>{const a=cacaEspecie(e).arte;return pose&&INIMIGO_POSES[a]?a+'_'+pose:a}
// Desenha uma pose com os pés sempre no mesmo ponto; vira=true olha para a direita.
function cacaPose(e,pose,x,y,w,vira=false,alto=1){
  const [larg,pe]=INIMIGO_POSES[cacaEspecie(e).arte]?.[pose]||[1,.5],l=w*larg
  return stamp(cacaArte(e,pose),x+(vira?-1:1)*(.5-pe)*l,y,l,vira,alto)
}
const cacaPe=m=>{const [x,y]=project(m.p);return [x,y+17]}
function cacaPinta(m,x,y){
  const w=INIMIGO_LARGURA[m.e],f=cacaEspecie(m.e),fundo=COVIL_FUNDO[m.e],vira=!f.covil&&!f.encontro&&(terrainHash(...m.p)&1)===1
  if(fundo)stamp(fundo[0],x+w*.3,y-26,fundo[1])
  ground(x,y,w*(f.covil?1:.86))
  const h=cacaPose(m.e,0,x,y,w,vira)
  if(!f.covil)cacaPintadas.push({m,x,y,w,vira,h})
  if(z>=.2)cacaPlaca(m,x,y,h)
  hitSprites.push([...screen(x,y+6),w*1.12*z,(h+10)*z,'',()=>cacaAlvoUI(m.p),(a,b)=>{const [u,v]=screen(x,y+8);return Math.abs(a-u)<=Math.max(18,w*.56*z)&&b<=v&&b>=v-Math.max(34,(h+12)*z)}])
  return h
}
// Fim da luta: até a pintura do mapa se refazer, quem continua de pé é desenhado aqui, na mesma pose e no mesmo lugar.
function cacaEspera(j){
  const f=cacaEspecie(j.alvo.e);if(j.battle.win&&!f.encontro||f.encontro&&!chefeDe(s,j.alvo.id))return
  const [x,y]=cacaPe({p:j.p}),w=INIMIGO_LARGURA[j.alvo.e],fundo=COVIL_FUNDO[j.alvo.e];if(fundo)stamp(fundo[0],x+w*.3,y-26,fundo[1])
  ground(x,y,w*(f.covil?1:.86));cacaPose(j.alvo.e,0,x,y,w,!f.covil&&!f.encontro&&(terrainHash(...j.p)&1)===1)
}
// Nível no pé e vida sobre a cabeça (só quando ferida ou chefe).
function cacaPlaca(m,x,y,h,vida=null){
  const f=cacaEspecie(m.e),k=Math.min(1.7,Math.max(1,.62/z)),chefe=!!f.encontro,texto=String(m.n)
  g.save();g.translate(x,y+9*k);g.scale(k,k)
  g.font='700 '+(chefe?14:12)+'px "Coroas Serifa",Georgia,serif';g.textAlign='center'
  const l=(chefe?19:15)+(texto.length>1?5:0)
  g.beginPath();g.moveTo(-l/2,-7);g.lineTo(l/2,-7);g.lineTo(l/2,3);g.quadraticCurveTo(l/2,9,0,12);g.quadraticCurveTo(-l/2,9,-l/2,3);g.closePath()
  g.fillStyle=chefe?'#4a120c':f.faccao==='feras'?'#3a2b18':'#3c1a12';g.fill();g.lineWidth=1.3;g.strokeStyle=chefe?'#f0b64e':'#b98a4b';g.stroke()
  g.fillStyle='#ffe9c2';g.fillText(texto,0,5);g.restore()
  const v=vida||cacaVida(s,m)
  if(chefe||v.vida<v.total)cacaBarra(x,y-h-8,(chefe?84:46)*k,v.vida/Math.max(1,v.total),chefe)
}
function cacaBarra(x,y,w,p,chefe=false){
  const h=chefe?8:5.5
  g.fillStyle='#0c0806d9';g.fillRect(x-w/2-1.5,y-h/2-1.5,w+3,h+3)
  g.fillStyle='#3b120d';g.fillRect(x-w/2,y-h/2,w,h)
  const q=Math.max(0,Math.min(1,p));g.fillStyle=q>.5?'#b8402c':q>.25?'#cf6a2a':'#e29a35';g.fillRect(x-w/2,y-h/2,w*q,h)
  g.fillStyle='#ffffff30';g.fillRect(x-w/2,y-h/2,w*q,h*.38)
  if(chefe){g.fillStyle='#e8c983';for(const f of [1/3,2/3])g.fillRect(x-w/2+w*f-.7,y-h/2,1.4,h)}
}
// Respiração das paradas: a mesma pose por cima, sempre um pouco maior que a pintura de baixo, então não há sombra dupla.
function cacaRespira(t,lista){
  if(low||z<.34||!lista?.length)return
  const [cx,cy]=cams[1],rx=W/2/z+60,ry=H/2/z+90;let n=0
  for(const c of lista){
    if(Math.abs(c.x-cx)>rx||c.y<cy-ry||c.y>cy+ry+80)continue
    if(++n>10)break
    const f=.5+.5*Math.sin(t/(c.w>120?900:620)+c.x*.7)
    cacaPose(c.m.e,0,c.x,c.y,c.w*(1+.006*f),c.vira,1+.022*f)
  }
}

// ---------- combate ----------
// A conta já foi feita pelo motor e está em j.battle. A cena só distribui no tempo o que as rodadas registraram.
const cenaRuido=(a,b)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x)}
function cenaDados(j){
  if(j.cena)return j.cena
  const b=j.battle,gu=sum(j.guard),or=sum(j.original),log=(b.log||[]).map(r=>[Number(r[0]),Number(r[1])])
  // Em ataque conjunto a batalha é uma só: a conta parte da tropa somada de todos.
  const linhas=[[Math.max(or,log[0]?.[0]||0),gu],...log];if(!log.length||log.at(-1)[1]!==sum(b.enemy))linhas.push([sum(b.left),sum(b.enemy)])
  // De três a cinco trocas de golpes: as rodadas são repartidas por igual, sem inventar nem perder ninguém.
  const n=Math.min(5,Math.max(3,linhas.length-1)),pega=i=>{const x=i/n*(linhas.length-1),k=Math.min(linhas.length-2,Math.floor(x)),f=x-k;return [0,1].map(q=>Math.round(linhas[k][q]+(linhas[k+1][q]-linhas[k][q])*f))}
  const golpes=[];for(let i=0;i<n;i++)golpes.push({a0:pega(i)[0],a1:pega(i+1)[0],d0:pega(i)[1],d1:pega(i+1)[1]})
  const c={golpes,gu,or:linhas[0][0]};Object.defineProperty(j,'cena',{value:c,enumerable:false,configurable:true})
  return c
}
function cenaCombate(b,j,agora){
  const fim=j.kind==='back'?j.start:j.end,t=Math.max(0,agora-(fim-CACA.combateMs)),e=j.alvo.e,f=cacaEspecie(e),[x,y]=cacaPe({p:j.p})
  const {golpes,gu,or}=cenaDados(j),w=INIMIGO_LARGURA[e],meu=b===s,venceu=j.battle.win,chefe=!!f.encontro
  // A tropa fica do lado de onde veio; a criatura olha para ela.
  const rota=(j.route?.stops||[b.base,j.p]).map(p=>project(p)),antes=rota.at(-2)||rota[0],lado=antes[0]<=x?-1:1,dist=w*.5+(chefe?58:44)
  const abre=500,fecha=1300,passo=(CACA.combateMs-abre-fecha)/golpes.length,k=Math.floor((t-abre)/passo),i=Math.max(0,Math.min(golpes.length-1,k)),u=t<abre?0:Math.min(1,(t-abre-i*passo)/passo),fechando=t>CACA.combateMs-fecha,p=fechando?Math.min(1,(t-(CACA.combateMs-fecha))/fecha):0,gp=golpes[i]
  // Troca: a tropa golpeia na primeira metade, a criatura responde na segunda.
  const batida=u>.3?Math.min(1,(u-.3)/.2):0,resposta=u>.78?Math.min(1,(u-.78)/.16):0
  const vidaD=(fechando?gp.d1:gp.d0+(gp.d1-gp.d0)*batida)/Math.max(1,gu),vidaA=(fechando?gp.a1:gp.a0+(gp.a1-gp.a0)*resposta)/Math.max(1,or)
  const pose=f.covil||t<abre||fechando?0:u<.5?0:u<.74?1:u<.9?2:0
  const abalo=!fechando&&u>.3&&u<.44?Math.sin(u*160)*2.6:0,avanco=pose===2?lado*w*.1:0,cai=venceu&&!chefe?p:0
  const fundo=COVIL_FUNDO[e];if(fundo)stamp(fundo[0],x+w*.3,y-26,fundo[1])
  // Tropas
  const classes=[0,1,2,3].filter(c=>j.original[c]>0).sort((c,d)=>j.original[d]-j.original[c]).slice(0,3),arte=['march_infantry','march_archers','march_cavalry','march_siege'],largura=[46,46,54,54]
  const golpeia=!fechando&&t>=abre&&u<.42?Math.sin(Math.min(1,u/.36)*Math.PI):0,recua=!fechando&&u>.8&&u<.97?Math.sin((u-.8)/.17*Math.PI):0
  const grupos=classes.flatMap(c=>classes.length===1&&sum(j.original)>=60?[[c,0],[c,1]]:[[c,0]]).slice(0,4)
  const lugares=[[0,8],[30,-14],[34,26],[62,6]]
  const soldado=(c,n)=>{
    const [dx,dy]=lugares[n],corpo=c===0||c===2,tx=x+lado*(dist+dx-(corpo?golpeia*24:0)+recua*10),ty=y+dy,espera=t<abre?(1-t/abre)*16*lado:0
    const viva=vidaA>(n+.35)/grupos.length*.9||n===0&&vidaA>0
    ground(tx+espera,ty,largura[c]*.8)
    g.save();if(!viva)g.globalAlpha=.32
    stamp(arte[c],tx+espera,ty+2-(corpo?golpeia*5:0)-(venceu&&fechando?Math.abs(Math.sin(p*12+n))*4:0),largura[c],lado>0)
    g.restore()
  }
  const tropaAtras=grupos.map(([c],n)=>[c,n]).filter(([,n])=>lugares[n][1]<0),tropaFrente=grupos.map(([c],n)=>[c,n]).filter(([,n])=>lugares[n][1]>=0)
  tropaAtras.forEach(v=>soldado(...v))
  // Criatura
  ground(x,y,w*(1-cai*.4))
  g.save()
  if(cai){g.globalAlpha=1-Math.max(0,(cai-.55)/.45);g.translate(x,y);g.rotate(-lado*cai*cai*(f.covil?.05:1.15));g.scale(1,1-cai*(f.covil?.55:.1));g.translate(-x,-y)}
  const alto=1+(pose===0&&!cai?.012*Math.sin(t/240):0),h=cacaPose(e,pose,x+abalo+avanco,y,w,lado>0,alto)
  // Clarão discreto no golpe recebido, sem filtro.
  if(!fechando&&u>.3&&u<.38&&!low){g.globalCompositeOperation='lighter';g.globalAlpha=.22;cacaPose(e,pose,x+abalo+avanco,y,w,lado>0,alto)}
  g.restore()
  tropaFrente.forEach(v=>soldado(...v))
  if(meu&&z>=.24)cenaSom(j,t,i,u,classes,fechando,cai,abre)
  if(z>=.16)cenaEfeitos({j,t,u,i,x,y,w,h,lado,dist,f,classes,fechando,p,cai,abre})
  // Estandarte, barras e números
  const topo=y-(h||w)-10
  if(cai<.5)cacaBarra(x,topo,chefe?92:Math.max(52,w*.8),chefe?cenaVidaChefe(j,vidaD):vidaD,chefe)
  cacaBarraTropa(x+lado*(dist+22),y-58,56,vidaA,meu)
  mapaEstandarte(b,x+lado*(dist+62),y+8,46)
  if(z>=.24){
    const num=(texto,nx,ny,cor,q)=>{if(q<=0||q>=1)return;g.save();g.globalAlpha=q<.15?q/.15:1-Math.max(0,(q-.6)/.4);g.font='700 '+Math.round(15/Math.max(.62,Math.min(1,z)))+'px "Coroas Serifa",Georgia,serif';g.textAlign='center';g.lineWidth=4;g.strokeStyle='#160b06cc';g.strokeText(texto,nx,ny-q*26);g.fillStyle=cor;g.fillText(texto,nx,ny-q*26);g.restore()}
    const dD=gp.d0-gp.d1,dA=gp.a0-gp.a1
    if(!fechando&&dD>0)num('−'+compactNumber(dD),x+(cenaRuido(j.id,i)-.5)*w*.4,topo+22,'#ffdf8e',(u-.32)/.5)
    if(!fechando&&dA>0)num('−'+compactNumber(dA),x+lado*(dist+16),y-44,'#ff9a7c',(u-.8)/.2)
    if(fechando)num(chefe?'Dano '+compactNumber(j.dano||0):venceu?(f.covil?'Covil destruído':'Vitória'):'Retirada',x,topo-2,venceu||chefe?'#ffe39a':'#ffb59c',Math.min(.98,p*.95+.02))
  }
}
// Sons da luta: cada marca toca uma vez, e só na luta do jogador que está à vista.
const CENA_VOZ={lobo:'uivo',toca:'uivo',gigante:'pedra'};let cenaOuvida='',cenaMarcas=new Set()
function cenaSom(j,t,i,u,classes,fechando,cai,abre){
  const id=j.id+'/'+j.end;if(cenaOuvida!==id){cenaOuvida=id;cenaMarcas=new Set()}
  const uma=(k,som,o)=>{if(!cenaMarcas.has(k)){cenaMarcas.add(k);tocar(som,o)}},f=cacaEspecie(j.alvo.e),grande=!!f.encontro||j.alvo.e==='ogro'
  if(t<abre)return uma('voz',CENA_VOZ[j.alvo.e]||'rugido',{vol:grande?1:.7})
  if(fechando){if(cai>.25)uma('queda','tombo',{vol:grande||f.covil?1:.7});return}
  if(classes.includes(1)&&u>.10)uma('f'+i,'flechas',{vol:.8})
  if(u>.30)uma('g'+i,'golpe',{vol:.8})
  if(!f.covil&&u>.76)uma('r'+i,grande?'pancada':j.alvo.e==='lobo'?'rosnado':'golpe',{vol:.8})
}
// O jogador está com a luta deste relatório na tela?
const cacaVista=m=>world&&!panel&&z>=.24&&!!m.p&&cacaNaTela(m)
function cenaVidaChefe(j,vidaD){
  const c=(s.cacadas?.chefes||[]).find(c=>c.id===j.alvo.id);if(!c)return vidaD*.02
  const {golpes,gu}=cenaDados(j),fim=golpes.at(-1).d1/Math.max(1,gu),ini=1,total=Math.max(.0001,ini-fim),falta=Math.max(0,(vidaD-fim)/total)
  return (c.vida+(j.dano||0)*falta)/Math.max(1,c.total)
}
function cacaBarraTropa(x,y,w,p,meu){
  g.fillStyle='#0c0806d9';g.fillRect(x-w/2-1.5,y-4,w+3,8);g.fillStyle='#16251a';g.fillRect(x-w/2,y-2.5,w,5)
  g.fillStyle=meu?'#6fae58':'#8d97a3';g.fillRect(x-w/2,y-2.5,w*Math.max(0,Math.min(1,p)),5)
}
// Poeira, flechas, faíscas e lascas. Tudo é função do tempo: nada guardado, nada acumulado.
function cenaEfeitos({j,t,u,i,x,y,w,h,lado,dist,f,classes,fechando,p,cai,abre}){
  const alvo=y-(h||w)*.45,poeira=(px,py,q,r)=>{if(q<=0||q>=1)return;oval('rgba(190,168,126,'+(.34*(1-q)).toFixed(3)+')',px,py-q*7,r*(.5+q),r*(.28+q*.3))}
  if(t<abre)for(let n=0;n<4;n++)poeira(x+lado*(dist+n*16),y+8,(t/abre+n*.2)%1,13)
  if(cai)for(let n=0;n<(low?3:7);n++)poeira(x+(cenaRuido(j.id,n)-.5)*w*1.1,y+4,Math.min(.99,cai*1.3-n*.04),w*.26)
  if(fechando||t<abre)return
  // Flechas e pedras: partem da retaguarda e caem no momento da batida.
  const atira=classes.includes(1),cerco=classes.includes(3)
  if((atira||cerco)&&u<.34){
    const q=u/.34
    for(let n=0;n<(atira?low?3:6:0);n++){
      const o=Math.max(0,Math.min(1,q*1.25-n*.05)),r=cenaRuido(j.id+n,i),ax=x+lado*(dist+44+n*5),ay=y-26+n*4,bx=x+(r-.5)*w*.5,by=alvo+(r-.4)*24,px=ax+(bx-ax)*o,py=ay+(by-ay)*o-Math.sin(o*Math.PI)*44
      if(o<=0||o>=1)continue
      const dx=(bx-ax),dy=(by-ay)-Math.cos(o*Math.PI)*Math.PI*44,m=Math.hypot(dx,dy)||1
      path('#e9dcc0',1.6,px-dx/m*11,py-dy/m*11,px,py)
    }
    if(cerco){const ax=x+lado*(dist+60),px=ax+(x-ax)*q,py=y-30+(alvo-y+30)*q-Math.sin(q*Math.PI)*62;oval('#6f675c',px,py,5,4.5);oval('#a59b8b',px-1.4,py-1.6,2,1.6)}
  }
  // Faíscas do aço contra a criatura.
  if(u>.3&&u<.52){
    const q=(u-.3)/.22,rocha=f.arte==='gigante'
    for(let n=0;n<(low?4:9);n++){const r=cenaRuido(j.id*3+n,i),an=-Math.PI*(.12+.76*r),d=(16+r*26)*q,px=x+lado*w*.22+Math.cos(an)*d,py=alvo+Math.sin(an)*d+q*q*16;if(rocha)oval('rgba(142,136,122,'+(1-q).toFixed(2)+')',px,py,2.8,2.2);else path('rgba(255,'+(196+Math.round(r*50))+',120,'+(1-q).toFixed(2)+')',1.7,px,py,px-Math.cos(an)*6,py-Math.sin(an)*6)}
  }
  // Rastro do golpe da criatura e poeira onde ele cai.
  if(u>.76&&u<.99){
    const q=(u-.76)/.23,ax=x+lado*(w*.36),forte=w>=80
    if(f.arte==='orc_arqueiro'||f.arte==='orc_batedor')for(let n=0;n<3;n++){const o=Math.min(1,q*1.5-n*.12);if(o>0&&o<1)path('#e8c9a0',1.6,ax+lado*(dist-14)*o-lado*10,alvo+(y-24-alvo)*o,ax+lado*(dist-14)*o,alvo+(y-24-alvo)*o+2)}
    else if(q<.6&&!f.covil){g.save();g.globalAlpha=.55*(1-q/.6);g.strokeStyle=f.arte==='rei_orc'?'#ff9a3d':'#fff0cf';g.lineWidth=forte?5:3;g.beginPath();g.arc(x+lado*w*.1,alvo,w*.56,lado>0?-.9:Math.PI-.5,lado>0?.5:Math.PI+.9);g.stroke();g.restore()}
    for(let n=0;n<(low?2:forte?6:3);n++)poeira(x+lado*(dist-8+(cenaRuido(n,i)-.5)*44),y+4,Math.min(.99,q*1.1-n*.05),forte?18:11)
    if(f.arte==='gigante'&&!low)for(let n=0;n<5;n++){const r=cenaRuido(n+9,i);oval('rgba(120,112,98,'+(1-q).toFixed(2)+')',x+lado*(dist-14+(r-.5)*60),y-Math.sin(q*Math.PI)*(18+r*30),3+r*3,2.6+r*2)}
  }
}
// Tudo o que as caçadas acrescentam à camada viva. Devolve verdadeiro se há luta à vista.
function cacaNaTela(j){const [x,y]=project(j.p),[cx,cy]=cams[1];return Math.abs(x-cx)<W/2/z+220&&Math.abs(y-cy)<H/2/z+260}
// Visão distante: só os chefes, com medalhão e vida.
function chefesNoPanorama(markers,cx,cy,r,b){
  cacaPintadas=[]
  for(const c of s.cacadas?.chefes||[]){
    const [x,y]=cacaPe({p:c.p});if(Math.abs(x-cx)>r+200||Math.abs(y-cy)>b+200)continue
    const open=()=>cacaAlvoUI(c.p)
    if(z>=.055&&!cacaLutas().some(([,j])=>j.alvo.id===c.id))cacaPinta(chefeAlvo(c),x,y)
    const [u,v]=screen(x,y+Math.max(30,10/z));markers.push({u,v,open,style:'enemy',title:cacaNome(c.e),priority:5,badgeArt:'medal_caca',level:c.n})
  }
}

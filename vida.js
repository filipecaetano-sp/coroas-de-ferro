// Vida da cidade: fumaça das chaminés, brasas, chamas dos acampamentos, copas ao vento, folhas, vaga-lumes e ofícios.
// Só enfeite: não lê nem altera a economia. Tudo sai de figuras prontas (pintadas uma vez) e de contas sobre o relógio do
// quadro: nenhum objeto é criado por partícula. A quantidade segue a qualidade gráfica e cai sozinha se o aparelho atrasa.
const VIDA={
  // fumaça: baforadas por chaminé · chamines: limite na tela · copas, folhas, luzes: limite na tela · brasas: por tocha
  niveis:[{fumaca:0,chamines:0,copas:0,folhas:0,luzes:0,brasas:0,oficios:0},{fumaca:4,chamines:6,copas:5,folhas:5,luzes:6,brasas:1,oficios:3},{fumaca:6,chamines:10,copas:11,folhas:9,luzes:12,brasas:1,oficios:6},{fumaca:7,chamines:12,copas:15,folhas:14,luzes:16,brasas:2,oficios:8}],
  // Quem trabalha à vista em cada ofício: figura, ponto do lote (células) e lado.
  oficios:{1:['hammer',1.98,1.02],4:['pick',1.05,1.98],11:['hammer',1.30,1.96],7:['pick',1.30,1.98],5:['pop_camponesa',1.98,1.25],6:['pick',1.25,1.98]},
  // Ofício de cada um para as vozes da cidade.
  vozes:{1:'lenhador',4:'trabalhador',11:'ferreiro',7:'mineiro',5:'agricultor',6:'mineiro'}
}
// Modo automático com a cidade parada: se mais de um quarto dos quadros sai do ritmo por alguns segundos, tira um nível de efeitos.
// Depois de dois minutos tenta de novo; cada recaída espera quatro vezes mais.
let vidaCorte=0,vidaAtraso=0,vidaVolta=0,vidaEspera=120000
function vidaRitmo(t,dt,alvo){
  if(dt>250||sceneFrames<240)return
  if(vidaCorte&&t>vidaVolta){vidaCorte--;vidaAtraso=0;vidaVolta=t+vidaEspera;return}
  vidaAtraso=dt>alvo*1.25?vidaAtraso+1:Math.max(0,vidaAtraso-.3)
  if(vidaAtraso>=30&&vidaCorte<2){vidaCorte++;vidaAtraso=0;vidaVolta=t+vidaEspera;vidaEspera*=vidaCorte>1?1:4}
}
const vidaStats={fumaca:0,copas:0,folhas:0,luzes:0,brasas:0,oficios:0}
function vidaNivel(){
  if(low||localStorage.fxr==='1'||graphicMode==='eco')return VIDA.niveis[0]
  if(graphicMode==='medium')return VIDA.niveis[1]
  if(graphicMode==='auto')return VIDA.niveis[Math.max(0,(townSlow>=10?1:2)-vidaCorte)]
  return VIDA.niveis[graphicMode==='ultra'?3:2]
}
const vento=()=>.78+.23*Math.sin(time/3100)+.14*Math.sin(time/1270)+.22*Math.sin(time/15800)
// Baforada com volume: lóbulos claros do lado da luz sobre lóbulos em sombra, sem contorno.
const tufos=[]
function tufo(n){
  if(tufos[n])return tufos[n]
  const c=document.createElement('canvas');c.width=c.height=72;const x=c.getContext('2d')
  const lobo=(a,b,r,cor,f)=>{const o=x.createRadialGradient(a,b,0,a,b,r);o.addColorStop(0,'rgba('+cor+','+f+')');o.addColorStop(.55,'rgba('+cor+','+f*.45+')');o.addColorStop(1,'rgba('+cor+',0)');x.fillStyle=o;x.fillRect(0,0,72,72)}
  for(let k=0;k<9;k++){const a=k*2.4+n,d=6+12*crowdHash(k+n*31);lobo(38+Math.cos(a)*d,40+Math.sin(a)*d*.8,13+9*crowdHash(k+n*57),'104,100,104',.26)}
  for(let k=0;k<11;k++){const a=k*2.4+n*1.7,d=4+13*crowdHash(k+n*77);lobo(33+Math.cos(a)*d,32+Math.sin(a)*d*.8,8+9*crowdHash(k+n*91),'247,241,231',.30)}
  return tufos[n]=c
}
let folhasArte=null
function folhaArte(n){
  if(!folhasArte)folhasArte=['#e0701c','#f0a02c','#b8431a','#d98a1e'].map((cor,k)=>{const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');x.translate(8,8);x.rotate(.6);x.beginPath();x.moveTo(-6,0);x.quadraticCurveTo(0,-5,6,0);x.quadraticCurveTo(0,4.4,-6,0);x.fillStyle=cor;x.fill();x.strokeStyle='rgba(70,24,6,.55)';x.lineWidth=.8;x.beginPath();x.moveTo(-6,0);x.lineTo(5,0);x.stroke();return c})
  return folhasArte[n&3]
}
function fumaca(x,y,e,n,puffs){
  const v=vento()
  for(let k=0;k<puffs;k++){
    const f=mod1(time/7200+k/puffs+fase(n)),a=Math.min(1,f*6)*Math.pow(1-f,1.05)*.92;if(a<.06)continue
    const r=(8.5+f*27)*e,px=x+(Math.pow(f,1.5)*48*v+Math.sin(time/900+k*2.1+n)*1.6*f)*e,py=y+2-Math.pow(f,.82)*72*e
    g.globalAlpha=a;g.drawImage(tufo((k+n)&3),px-r,py-r,r*2,r*2);vidaStats.fumaca++
  }
  g.globalAlpha=1
}
// Faíscas que sobem da chama e se apagam.
function brasas(x,y,e,n,quantas){
  const t=radialTexture(luzDaCidade()||'255,190,96')
  for(let k=0;k<quantas;k++){
    const f=mod1(time/(1500+500*fase(n+k*7))+fase(n*3+k)),a=Math.sin(f*Math.PI)*.9,r=1.9*e*(1-f*.5)
    g.globalAlpha=a;g.drawImage(t,x+Math.sin(f*7+n+k*2)*5*e+f*7*vento()*e-r,y-14*e-f*40*e-r,r*2,r*2);vidaStats.brasas++
  }
  g.globalAlpha=1
}
// ---------- prédios: chaminés, fogueiras, fornalhas e gente do ofício ----------
function vidaPredios(atores,q){
  if(z>=.3){const c=cityItems.find(k=>k.i===0&&k.art);if(c&&onCamera(c.x,c.y-c.h*.5,c.w))casteloFeridoVivo(atores,c)}
  if(z<.42)return
  let chamines=0,oficios=0
  for(const k of cityItems){
    if(k.i===undefined||!k.art||!onCamera(k.x,k.y-40,90))continue
    const pontos=ARQ_VIDA[k.art],lote=s.layout?.[k.i],l=cityLot(lote);if(!l)continue
    const [cx,cy]=lotCenter(lote),m=l.n/2,oy=cy-2*cellY*m
    if(pontos&&q.fumaca)pontos.forEach(([tipo,px,py,e],n)=>{
      const x=cx+px*m,y=oy+py*m,id=k.i*5+n
      if(tipo==='f'){if(chamines<q.chamines){chamines++;atores.push({s:l.u+l.v+l.n+.6,pinta:()=>fumaca(x,y,e*m*.92,id,cenaAgil?3:q.fumaca)})}}
      else if(tipo==='c')atores.push({s:l.u+l.v+l.n*.9,pinta(){const w=25*e*m,h=37.5*e*m;glow(x,y-h*.25,30*e*m,'255,150,56',.16+night()*.30+.03*Math.sin(time/190+id));fxDraw(id%2?'chama':'chama2',Math.floor(time/76+id*5.3),x-w/2,y-h*.90,w,h);if(!cenaAgil)brasas(x,y,e*m,id,1)}})
      else atores.push({s:l.u+l.v+l.n*.9,pinta(){glow(x,y,15*e*m,'255,132,40',.42+.13*Math.sin(time/140+id)+.09*Math.sin(time/57+id));if(!cenaAgil)brasas(x,y+6,e*m*.7,id,1)}})
    })
    const o=VIDA.oficios[typeOf(k.i)]
    if(o&&z>=.7&&!cenaAgil&&oficios<q.oficios&&s.levels[k.i]&&!s.jobs.some(j=>j.kind==='build'&&j.i===k.i)){
      oficios++;const [papel,u,v]=o,x=cx+(v-u)*32*m,y=oy+(u+v)*20*m,d=l.u+l.v+l.n*.95
      vozAlguem('o'+k.i,VIDA.vozes[typeOf(k.i)],x,y,{sexo:papel==='pop_camponesa'?'f':'m',parado:true})
      atores.push({s:d,pinta(){
        if(papel==='hammer'||papel==='pick'){const p=workerClip(papel,time,fase(k.i),false);spriteActor(p.id,x,y,40,u<v,k.i,p.frame,d)}
        else spriteActor(papel,x,y,34,u<v,k.i,Math.floor(mod1(time/1100+fase(k.i))*8),d)
        vidaStats.oficios++}})
    }
  }
}
// ---------- paisagem ----------
// Copa: recorte redondo da própria pintura, redesenhado com inclinação de até dois pixels. A base fica parada.
const copas=new Map()
function copaArte(n){
  const pronta=copas.get(n);if(pronta)return pronta
  const [x,y,r]=CITY_COPAS[n],R=r*1.08,vis=cityTiles.filter(q=>q.x<x+R&&q.x+TILE_W>x-R&&q.y<y+R&&q.y+TILE_H>y-R);if(vis.some(q=>q.chave===null))return null
  const c=document.createElement('canvas'),k=Math.min(1.5,Math.min(...vis.map(q=>q.res)));c.width=c.height=Math.round(R*2*k);const a=c.getContext('2d');a.scale(k,k)
  for(const q of vis)a.drawImage(q.cv,q.x-x+R,q.y-y+R,TILE_W,TILE_H)
  const m=a.createRadialGradient(R,R*.96,r*.35,R,R*.96,r*1.07);m.addColorStop(0,'#000');m.addColorStop(.7,'#000c');m.addColorStop(1,'#0000');a.globalCompositeOperation='destination-in';a.fillStyle=m;a.fillRect(0,0,R*2,R*2)
  copas.set(n,c);return c
}
// Copa encostada numa construção fica parada: o recorte levaria junto um pedaço da torre ou cobriria o que foi erguido depois.
let copaChave='',copaSolta=[]
function copasLivres(){
  if(copaChave===cityKey)return
  copaChave=cityKey;copas.clear();const obras=cityItems.filter(k=>k.art&&k.w)
  copaSolta=CITY_COPAS.map(([x,y,r])=>!obras.some(k=>x+r>k.x-k.w*.46&&x-r<k.x+k.w*.46&&y+r>k.y-k.h*.98&&y-r<k.y))
}
function vidaPaisagem(q){
  vidaStats.copas=vidaStats.folhas=vidaStats.luzes=0
  if(!q.copas||cenaAgil||z<.36)return
  copasLivres();let nova=0,copasNaTela=0,folhas=0;const v=vento()
  for(let n=0;n<CITY_COPAS.length;n++){
    const [x,y,r,outono]=CITY_COPAS[n];if(!onCamera(x,y,r))continue
    if(copasNaTela<q.copas&&copaSolta[n]){
      if(!copas.has(n)&&nova++)continue
      const c=copaArte(n);if(c){copasNaTela++;const R=r*1.08,k=(.030*Math.sin(time/(1150+300*fase(n))+n)+.012*Math.sin(time/470+n*2))*v;g.save();g.transform(1,0,-k,1,k*(y+r),0);g.drawImage(c,x-R,y-R,R*2,R*2);g.restore()}
    }
    if(outono&&z>.5&&folhas<q.folhas)for(let k=0;k<2&&folhas<q.folhas;k++){
      const f=mod1(time/(7400+2600*fase(n+k))+fase(n*5+k)),a=Math.min(1,f*8,(1-f)*5);folhas++
      const px=x+Math.sin(k*3+n)*r*.6+f*70*v+Math.sin(f*17+n)*8,py=y+r*.2+f*78;g.save();g.globalAlpha=a*.95;g.translate(px,py);g.rotate(f*9+n);g.scale(1,.55+.45*Math.sin(f*21+k));g.drawImage(folhaArte(n+k),-4.2,-4.2,8.4,8.4);g.restore()
    }
  }
  vidaStats.copas=copasNaTela;vidaStats.folhas=folhas
}
// Pólen ao sol, vaga-lumes ao anoitecer: pontos lentos sobre os jardins.
function vidaLuzes(q){
  if(!q.luzes||cenaAgil||z<.5)return
  const n0=night(),t=radialTexture(n0>.4?'214,255,140':'255,238,186'),forca=n0>.4?.85*n0:.34;let feitas=0
  for(const d of CITY_DECOR){
    const [x,y]=parcelPoint(d.u,d.v,d.h);if(!onCamera(x,y,90))continue
    for(let k=0;k<4&&feitas<q.luzes;k++){
      const n=d.id*9+k,f=mod1(time/(5200+2400*fase(n))+fase(n+2)),r=1.7+1.1*fase(n+4);g.globalAlpha=Math.sin(f*Math.PI)*forca;feitas++
      g.drawImage(t,x+(fase(n)-.5)*150+Math.sin(time/1700+n)*12-r,y-24+(fase(n+6)-.5)*70-f*26-r,r*2,r*2)
    }
  }
  g.globalAlpha=1;vidaStats.luzes=feitas
}

// Portão da cidade: as folhas abrem antes de alguém chegar, esperam o último passar e fecham. Quem está na passagem só aparece pelo vão
// do arco; torres, ombreiras e parapeito escondem o resto. A folha cidade_portao (assets/cidade/portao.py) traz sete ângulos em duas
// versões: tábua bruta na fortaleza abandonada e a porta ferrada da cidade de pedra. Só apresentação: nada disto entra na partida.
const PORTAO={caixa:[656,304,96,152],n:7,u:21.41,v:CITY_PLAN.portao.v,dentro:[18.9,21.52],meia:1.05,
  avisa:74,           // chão andado (px do mundo) até a porta em que quem vem chegando já manda abrir
  livre:[-1.75,.42],  // células ocupadas pelo giro das folhas: com alguém aqui o portão não se mexe para fechar
  abreMs:620,fechaMs:1150,esperaMs:1300}
const portao={f:0,t:0,vazio:0,visto:false,quadro:0,dentro:0,perto:false}
// Contorno do vão na tela: ombreiras, arco e soleira, no plano de fora da parede.
const PORTAO_VAO=(()=>{const r=.98,zi=1.15,b=CITY_PLAN.muro.u+.1,p=(a,h)=>{const v=PORTAO.v+a;return [(b-v)*cellX,(b+v)*cellY-h*35.3]},l=[p(r,-.12),p(r,zi)];for(let i=1;i<14;i++){const a=Math.PI*i/14;l.push(p(r*Math.cos(a),zi+r*Math.sin(a)))}return [...l,p(-r,zi),p(-r,-.12)]})()
// Chão (u,v) de quem tem os pés em (x,y) e profundidade d = u+v.
const portaoChao=(x,d)=>{const u=(x/cellX+d)/2;return [u,d-u]}
// O que uma figura pede ao portão: 0 nada, 1 abrir (vem chegando), 2 segurar (está no giro das folhas ou na passagem).
function portaoPede(u,v,rumo){
  if(Math.abs(v-PORTAO.v)>PORTAO.meia)return 0
  const l=u-PORTAO.u;if(l>PORTAO.livre[0]&&l<PORTAO.livre[1])return 2
  return Math.abs(l)*38<PORTAO.avisa&&(l<0?rumo>0:rumo<0)?1:0
}
// Relógio das folhas. Um pedido abre; sem pedido espera antes de fechar, para uma fila não fazer o portão bater.
function portaoPasso(t,pede,parado=false){
  const dt=t-portao.t;portao.t=t
  if(pede)portao.vazio=t
  const quer=pede||t-portao.vazio<PORTAO.esperaMs&&portao.f>0?1:0
  if(parado||!portao.visto||dt<0||dt>700)portao.f=pede?1:parado?0:quer?portao.f:0
  else portao.f=quer?Math.min(1,portao.f+dt/PORTAO.abreMs):Math.max(0,portao.f-dt/PORTAO.fechaMs)
  portao.visto=true;const f=portao.f;portao.quadro=Math.round(f*f*(3-2*f)*(PORTAO.n-1));return portao.f
}
// Chamado com todas as figuras do quadro: tira da fila quem está dentro da passagem e o desenha com o portão.
function portaoVivo(atores){
  const [X,Y,L,A]=PORTAO.caixa
  if(!onCamera(X+L/2,Y+A*.55,L)){portao.visto=false;return}
  const im=textures.get('cidade_portao');if(!im?.naturalWidth&&!im?.width)return
  let pede=0;const dentro=[]
  for(const a of atores){
    if(a.x===undefined||a.x<X-170||a.x>X+L+190)continue
    const d=a.d??a.s,[u,v]=portaoChao(a.x,d);pede=Math.max(pede,portaoPede(u,v,a.rumo||0))
    if(a.crua&&u>PORTAO.dentro[0]&&u<PORTAO.dentro[1]&&Math.abs(v-PORTAO.v)<PORTAO.meia){a.passa=true;a.pu=u;dentro.push(a)}
  }
  portaoPasso(time,pede,low);portao.dentro=dentro.length;portao.perto=pede>0
  if(dentro.length){for(let i=atores.length-1;i>=0;i--)if(atores[i].passa)atores.splice(i,1)}
  atores.push({s:PORTAO.u+PORTAO.v-2.9,pinta(){
    const w=im.width/PORTAO.n,h=im.height/2;g.drawImage(im,portao.quadro*w,cityStage()?0:h,w,h,X,Y,L,A)
    if(!dentro.length)return
    g.save();g.beginPath();PORTAO_VAO.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));g.closePath();g.clip()
    // Atrás de folha fechada ninguém aparece; com o portão abrindo, só quem já está no vão livre.
    for(const a of dentro.sort((p,q)=>p.s-q.s))if(portao.f>.6||a.pu>PORTAO.u)a.crua()
    g.restore()
  }})
}

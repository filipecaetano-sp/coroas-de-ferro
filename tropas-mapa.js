// Marchas, carroças, coleta e retorno no mapa do reino. Só apresentação: composição, carga, baixas e velocidade vêm da marcha
// que o motor guarda; nada aqui muda o resultado. O caminho desenhado é sempre a reta entre a origem e o destino.
const TROPA_ACOES={cavalaria:'galope'},TROPA_K=.62
const tropaDados=(folha,acao)=>animaDados.unidades[folha]?.[acao]
// Direção de um deslocamento na tela (oito, a partir do leste, no sentido do relógio), desfazendo o achatamento da vista.
const tropaDir=(dx,dy)=>Math.round(Math.atan2(dy*2,dx)/(Math.PI/4))&7
// Cores do reino: o vermelho puro da folha vira a cor do brasão. Só a tira do rumo pedido é recolorida, uma vez: a folha inteira de
// um cavaleiro prendia o quadro e guardava sete rumos que ninguém via. A folha original pode então sair da memória.
const tropaTintas=new Map(),TINTAS_MB=28
function tropaTira(folha,acao,cor,l,d){
  const id='uni_'+folha+'_'+acao,chave=id+cor+l,t=tropaTintas.get(chave);if(t){t.uso=performance.now();return t.c}
  const base=animaFolha(id);if(!base)return null
  const c=document.createElement('canvas'),alto=d.celula[1];c.width=d.celula[0]*d.quadros;c.height=alto
  const q=c.getContext('2d',{willReadFrequently:true});q.drawImage(base,0,l*alto,c.width,alto,0,0,c.width,alto)
  const im=q.getImageData(0,0,c.width,alto),p=im.data,R=parseInt(cor.slice(1,3),16),G=parseInt(cor.slice(3,5),16),B=parseInt(cor.slice(5,7),16),forte=255/Math.max(120,R,G,B)
  for(let i=0;i<p.length;i+=4){
    if(!p[i+3])continue
    const r=p[i],m=Math.max(p[i+1],p[i+2]),s=r-m;if(s<46||r<m*1.9)continue
    const v=Math.min(1.25,r/190),k=Math.min(1,(s-46)/60),n=m*.75
    p[i]=r*(1-k)+Math.min(255,R*forte*.74*v+n)*k;p[i+1]=p[i+1]*(1-k)+Math.min(255,G*forte*.74*v+n)*k;p[i+2]=p[i+2]*(1-k)+Math.min(255,B*forte*.74*v+n)*k
  }
  q.putImageData(im,0,0);tropaTintas.set(chave,{c,uso:performance.now(),mb:c.width*alto*4/1048576});tintasLimpa();return c
}
// Tiras: sai a que ninguém usa há 45 s e, acima do teto, a mais antiga que não esteja em uso agora.
function tintasLimpa(agora=performance.now(),tudo=false){
  let mb=0;for(const t of tropaTintas.values())mb+=t.mb
  for(const [k,t] of [...tropaTintas].sort((a,b)=>a[1].uso-b[1].uso)){if(!tudo&&(mb<=TINTAS_MB&&agora-t.uso<45000||agora-t.uso<4000))break;tropaTintas.delete(k);mb-=t.mb}
}
const tropaCor=b=>{const c=perfilItem('cores',brasaoDe(s,b).cor1);return c?.hex||'#8c1f22'}
// Uma figura com os pés em (x,y). ms é o relógio dela; devolve a altura desenhada.
function tropaPinta(folha,acao,dir,ms,x,y,k=1,cor='',repete=true,alfa=1){
  const d=tropaDados(folha,acao);if(!d)return 0
  // Folha sem as oito direções: vale a mais próxima. A conta é feita uma vez por folha.
  const l=(d.linhas||=Array.from({length:8},(_,r)=>[...d.direcoes.keys()].sort((a,b)=>{const p=q=>{const e=Math.abs(+d.direcoes[q].slice(1)-r);return Math.min(e,8-e)};return p(a)-p(b)})[0]))[dir&7]
  const b=cor?tropaTira(folha,acao,cor,l,d):animaFolha('uni_'+folha+'_'+acao);if(!b)return 0
  let f=Math.floor(ms/d.ms);f=repete?((f%d.quadros)+d.quadros)%d.quadros:Math.min(d.quadros-1,Math.max(0,f))
  const [w,h]=d.celula,e=k*TROPA_K,a=g.globalAlpha
  if(alfa<1)g.globalAlpha=a*alfa
  g.drawImage(b,f*w,cor?0:l*h,w,h,x-d.ancora[0]*e,y-d.ancora[1]*e,w*e,h*e)
  if(alfa<1)g.globalAlpha=a
  animaConta.figuras++;return d.ancora[1]*e
}
const tropaSombra=(x,y,w)=>oval('rgba(24,26,14,.30)',x+w*.10,y-1,w*.5,w*.19)

// ---------- cores e linhas ----------
// Cada objetivo tem uma cor, a mesma em toda parte. Marcha hostil contra mim é sempre rubra; volta é clara.
const MARCHA_CORES={attack:'#ff7a4a',raid:'#ff7a4a',rally:'#ff9a3c',wrally:'#ff9a3c',capital:'#ffd35a',gather:'#a5e06a',scout:'#cdb8ff',assist:'#69e4ee',send:'#69e4ee',cacar:'#ffb648',volta:'#f3e7bd',ameaca:'#ff3f36',alheia:'#c9bfa8'}
function marchaCor(b,j){
  const contra=j.p&&same(j.p,s.base)&&b!==s&&hostile(j.action)
  if(contra&&j.kind!=='back')return MARCHA_CORES.ameaca
  if(j.kind==='back')return b===s||allied(s,b)?MARCHA_CORES.volta:MARCHA_CORES.alheia
  return b===s||allied(s,b)?MARCHA_CORES[j.alvo?'cacar':j.action]||'#fff4b5':MARCHA_CORES.alheia
}
// Reta perfeita: fundo escuro, trecho vencido apagado e o que falta em traços que correm no sentido da marcha.
function marchaLinha(a,b,p,cor,volta,forte){
  const [x0,y0]=a,[x1,y1]=b,k=Math.max(1,.62/z),de=volta?b:a,ate=volta?a:b
  g.save();g.lineCap='butt'
  path('rgba(24,16,8,.46)',(forte?7.4:6)*k,x0,y0,x1,y1)
  g.globalAlpha=.34;path(cor,(forte?3.6:2.8)*k,de[0],de[1],p[0],p[1]);g.globalAlpha=1
  g.setLineDash([13*k,9*k]);g.lineDashOffset=low?0:-(time/42*k)%(22*k);path(cor,(forte?4.2:3.2)*k,p[0],p[1],ate[0],ate[1])
  g.setLineDash([]);g.lineDashOffset=0
  // Setas esparsas mostram o sentido mesmo com movimento reduzido.
  const dx=ate[0]-p[0],dy=ate[1]-p[1],n=Math.hypot(dx,dy)
  if(z>=.2&&n>70*k){const ux=dx/n,uy=dy/n,passo=150*k,ini=low?passo*.5:(time/42*k)%passo;g.fillStyle=cor;g.strokeStyle='rgba(24,16,8,.75)';g.lineWidth=1.4*k;for(let q=ini,m=0;q<n-12*k&&m<14;q+=passo,m++){const x=p[0]+ux*q,y=p[1]+uy*q,t=8*k;if(q<30*k)continue;g.beginPath();g.moveTo(x+ux*t,y+uy*t);g.lineTo(x-ux*t*.7-uy*t*.75,y-uy*t*.7+ux*t*.75);g.lineTo(x-ux*t*.2,y-uy*t*.2);g.lineTo(x-ux*t*.7+uy*t*.75,y-uy*t*.7-ux*t*.75);g.closePath();g.stroke();g.fill()}}
  // Chegada: mira no destino da ida, círculo calmo no da volta.
  if(z>=.16){const r=(volta?20:24)*(low?1:1+.10*Math.sin(time/260));g.strokeStyle=cor;g.lineWidth=2.4;g.globalAlpha=.8;g.beginPath();g.ellipse(ate[0],ate[1]+18,r*1.5,r*.72,0,0,7);g.stroke();if(!volta&&forte){g.globalAlpha=.35;g.beginPath();g.ellipse(ate[0],ate[1]+18,r*2,r*.96,0,0,7);g.stroke()}}
  g.restore()
}
// Andamento da minha marcha: barra e tempo que falta, presos à frente da coluna.
function marchaAndamento(j,x,y,f,cor,resta){
  if(z<.3)return
  const k=Math.min(1.6,Math.max(1,.66/z)),w=54*k;rect('#150e08d8',x-w/2-1.5,y-1.5,w+3,7*k+1);rect('#3a2d1b',x-w/2,y,w,4.6*k);rect(cor,x-w/2,y,w*Math.max(.02,Math.min(1,f)),4.6*k)
  g.font='700 '+(10.5*k).toFixed(1)+'px "Coroas Serifa",Georgia,serif';g.textAlign='center';g.lineWidth=3*k;g.strokeStyle='#150e08e0';g.lineJoin='round';const t=secs(resta);g.strokeText(t,x,y-4*k);g.fillStyle='#fff2cd';g.fillText(t,x,y-4*k)
}

// ---------- composição ----------
// Quantas figuras representam a tropa: cresce devagar com o tamanho, tem limite por qualidade e nunca some com uma classe presente.
const TROPA_FOLHAS=['infantaria','arqueiro','cavalaria','catapulta'],CARGA_FOLHAS=['madeira','comida','pedra','ferro'],OFICIO=['lenhador','colhedor','minerador','minerador']
const tropaContagem=n=>n<=0?0:Math.max(1,Math.min(9,Math.round(1+Math.log10(n)*2)))
function tropaReparte(a,teto){
  const n=sum(a);if(!n)return []
  const alvo=Math.min(teto,Math.max(a.filter(v=>v>0).length,tropaContagem(n))),l=a.map((v,i)=>({i,v,q:v>0?1:0}))
  while(l.reduce((t,c)=>t+c.q,0)<alvo){const c=l.filter(c=>c.v>0).sort((x,y)=>y.v/(y.q+.6)-x.v/(x.q+.6))[0];if(c.i===3&&c.q>=2){c.v=0;if(!l.some(c=>c.v>0))break;continue}c.q++}
  // Cavalaria abre a coluna, infantaria no meio, arqueiros atrás e cerco fechando.
  return [2,0,1,3].flatMap(i=>Array(l[i].q).fill(i))
}
// O que aconteceu com esta expedição, lido só do que a marcha guarda.
function marchaEstado(j){
  if(j.kind!=='back')return 'ida'
  if(j.frac!==undefined&&!j.battle)return 'recuo'
  if(!j.battle)return sum(j.loot||zero())?'carga':'volta'
  const tinha=sum(j.original||j.a),tem=sum(j.a||zero()),venceu=j.lado==='defesa'?!j.battle.win:!!j.battle.win
  if(!tem)return 'aniquilada'
  if(venceu)return sum(j.loot||zero())?'vitoria':tem<tinha*.55?'custosa':'volta'
  return tem<tinha*.35?'destrocada':'derrota'
}
const marchaMemo=new WeakMap()
function marchaFiguras(j){
  const nivel=ANIMA_NIVEIS[animaNivel()],est=marchaEstado(j),chave=est+'|'+j.formation+'|'+(j.a||[]).join()+'|'+(j.loot||[]).join()+'|'+nivel.tropas;let m=marchaMemo.get(j);if(m?.chave===chave)return m
  const l=[],a=j.a||zero(),n=sum(a),teto=nivel.tropas>40?9:nivel.tropas>20?6:4,carga=j.loot||zero(),total=sum(carga),k=carga.indexOf(Math.max(...carga)),capacidade=Math.max(1,typeof cargo==='function'?cargo(s,j):total),cheia=total/capacidade
  let lon=0;const linha=(itens,passo)=>{const m=(itens.length-1)/2;itens.forEach((q,i)=>l.push({...q,lat:(i-m)*(q.larga||15),lon:lon+(i%2)*3}));lon+=passo}
  const tropa=(v,por=3)=>{for(let i=0;i<v.length;){const c=v[i],cabe=c===3?1:c===2?2:por,q=[];while(i<v.length&&v[i]===c&&q.length<cabe){q.push({folha:TROPA_FOLHAS[c],larga:c===2?21:14});i++}linha(q,c===3?46:c===2?34:20)}}
  // O animal vai meio corpo à frente da âncora: a folga antes da carroça é dele.
  const carroca=(qual,n)=>{for(let i=0;i<n;i++){lon+=30;linha([{folha:'carroca_'+qual}],52)}}
  const carrocas=Math.max(1,Math.min(teto>6?3:2,Math.round(total/9000+.6)))
  if(j.action==='scout')linha([{folha:'batedor'}],34)
  else if(j.action==='gather'&&!j.battle){
    const alvo=typeof tile==='function'?tile(j.p).k:k,of=OFICIO[j.kind==='back'&&total?k:alvo]||'lenhador',g_=tropaReparte(a,Math.max(2,teto-3))
    if(j.kind==='back'){tropa(g_.slice(0,2),2);if(total){carroca(CARGA_FOLHAS[k],carrocas);linha([{folha:of,acao:'carregar'},{folha:of,acao:'carregar'}],20);if(teto>5)linha([{folha:of,acao:cheia>.6?'carregar':'andar'}],20)}else{carroca('vazia',1);linha([{folha:of},{folha:of}],20)}tropa(g_.slice(2),2)}
    else{tropa(g_.slice(0,2),2);linha([{folha:of},{folha:of}],20);if(teto>5)linha([{folha:of}],18);carroca('vazia',carrocas>1||n>400?2:1);tropa(g_.slice(2),2)}
  }else if(est==='aniquilada')linha([{folha:'cavalo_cansado'}],30)
  else if(est==='destrocada'||est==='derrota'||est==='custosa'){
    const poucos=tropaReparte(a,est==='destrocada'?2:est==='custosa'?4:3),ferida=sum(j.wounds||zero())
    linha([{folha:'cavalo_cansado'}],34);tropa(poucos,2);linha(teto>5?[{folha:'ferido'},{folha:'ferido'}]:[{folha:'ferido'}],20)
    if(ferida>0)lon+=10,linha([{folha:'maca'}],32);if(est!=='custosa')carroca('quebrada',1);if(teto>6)linha([{folha:'ferido'}],18);if(total)carroca(CARGA_FOLHAS[k],1)
  }else{
    const t=activeFormation(a,j.formation||0),armas=tropaReparte(a,teto)
    // A arma que conduz a manobra vem à frente. Os escudos formam uma frente mais larga.
    if(t)armas.sort((x,y)=>Number(y===formations[t].unit)-Number(x===formations[t].unit))
    tropa(armas,t===1||t===4?4:3)
    if(j.kind==='back'){if(total)carroca(CARGA_FOLHAS[k],carrocas);if(sum(j.wounds||zero())>n*.06){lon+=10,linha([{folha:'maca'}],32);if(teto>5)linha([{folha:'ferido'}],18)}}
    else if(j.alvo&&teto>5)carroca('vazia',1)
  }
  m={chave,l,comprimento:lon,est,rasgado:est==='derrota'||est==='destrocada'||est==='aniquilada'};marchaMemo.set(j,m);return m
}
// Tropas têm passo próprio: a cadência acompanha a velocidade no chão, para o pé não escorregar, mas nunca chega à câmera lenta.
function tropaRitmo(folha,acao,vel,k){
  const d=tropaDados(folha,acao);if(!d?.passo)return 1
  return Math.max(.45,Math.min(1.6,vel/(d.passo*k*TROPA_K/(d.quadros*d.ms/1000))))
}
// A cavalaria vai a passo na velocidade comum e só galopa quando a marcha é rápida de fato (acelerada ou com estudos altos).
const CAVALO_GALOPE=54,CAVALO_PASSO={folha:'pcav',acao:'andar',k:1/1.3}
const tropaAndar=(folha,acao,vel)=>folha==='cavalaria'&&acao==='galope'&&vel<CAVALO_GALOPE?CAVALO_PASSO:{folha,acao,k:1}
// Batedor: um só cavaleiro. Parte com o cavalo empinando, galopa, espera à vista do alvo olhando em volta, vira e volta a galope.
// A posição é a da missão; só junto do alvo ele para antes de pisar nele, e ali aguarda o relógio da missão nos dois sentidos.
const BATEDOR={partirMs:570,folga:84,k:1/1.3}
function batedorPasso(m,vel,desde,t,seed){
  if(m.espera)return {acao:'parado',ms:t+seed,repete:true}
  if(desde>=0&&desde<BATEDOR.partirMs&&!low)return {acao:'partir',ms:desde,repete:false}
  const d=tropaDados('batedor','galope'),lento=d&&vel<d.passo*BATEDOR.k*TROPA_K/(d.quadros*d.ms/1000)*.34,acao=lento?'passo':'galope'
  // O passo conta do lugar onde a partida terminou: as patas seguem o chão e a arrancada emenda no galope.
  return {acao,ms:low?0:Math.max(0,desde-BATEDOR.partirMs)*tropaRitmo('batedor',acao,vel,BATEDOR.k)+(d?d.quadros*d.ms*.72:0),repete:true}
}
function batedorEspera(m,de,ate,volta){
  const X=de[0]-ate[0],Y=(de[1]-ate[1])*2,larga=Math.hypot(X,Y)||1,folga=Math.min(larga*.45,BATEDOR.folga),longe=Math.hypot(m.x-ate[0],(m.y-ate[1])*2)
  m.espera=longe<folga?(volta?longe/folga:0)+1e-6:0;m.livre=longe-folga
  if(m.espera){m.x=ate[0]+X/larga*folga;m.y=ate[1]+Y/larga*folga/2}
}
function marchaColuna(b,j,x,y,dx,dy,vel,vista,casa,quadro=null){
  const m=marchaFiguras(j),dir=tropaDir(dx,dy),cor=tropaCor(b),q=Math.hypot(dx,dy*2)||1,ux=dx/q,uy=dy/q,px=-uy*2,py=ux/2,t=low?0:time,ordem=[]
  // Quem sai pelos fundos só aparece depois de passar por trás das torres.
  const rumo=j.kind==='back'?-1:1,muro=rumo*uy<-.12?84:48,visto=(a,b)=>casa?Math.max(0,Math.min(1,(rumo*((a-casa[0])*ux+(b-casa[1])*4*uy)-muro)/26)):1
  // Longe demais para distinguir gente: só o começo da coluna.
  const l=z<.24?m.l.slice(0,3):m.l
  for(let i=0;i<l.length;i++){const f=l[i],s_=animaSorte(j.id||1,i),fx=x-ux*f.lon+px*f.lat*.82+(s_-.5)*3,fy=y-uy*f.lon+py*f.lat*.82+(s_-.5)*2;ordem.push([fy,fx,f,i,s_])}
  ordem.sort((a,b)=>a[0]-b[0])
  for(const [fy,fx,f,i,s_] of ordem){
    if(vista.n<=0)break
    // Sai pelo portão e entra por ele: quem ainda está dentro da muralha não aparece por cima do castelo.
    const alfa=visto(fx,fy);if(alfa<=0)continue
    if(alfa<1)g.globalAlpha=alfa
    vista.n--
    const acao=f.acao||TROPA_ACOES[f.folha]||'andar',grande=f.folha.startsWith('carroca')||f.folha==='catapulta',bate=f.folha==='batedor',cav=bate||f.folha==='cavalaria'||f.folha==='cavalo_cansado'
    const larga=grande?132:cav?96:f.folha==='maca'?70:44
    mapaAtras(fx,fy,larga,grande?98:cav?92:60,()=>{
      tropaSombra(fx,fy+1,grande?34:cav?26:f.folha==='maca'?28:14)
      if(bate){
        // Na volta, os últimos instantes da espera são a virada: de frente para o alvo até o rumo de casa.
        const e=quadro.espera||0,giro=e?j.kind==='back'?4-Math.round(Math.max(0,(e-.4)/.6)*4):0:0,fora=rumo*((fx-casa[0])*ux+(fy-casa[1])*4*uy)-muro
        const q=batedorPasso(quadro,vel,(j.kind==='back'?quadro.livre:fora)/Math.max(1,vel)*1000,t,s_*900)
        if(!tropaPinta('batedor',q.acao,dir+giro&7,q.ms,fx,fy,BATEDOR.k,cor,q.repete))stamp('march_scout',x,y+4,45,dx>0);return
      }
      const q=tropaAndar(f.folha,acao,vel);if(!tropaPinta(q.folha,q.acao,dir,t*tropaRitmo(q.folha,q.acao,vel,q.k)*(.97+.06*s_)+s_*900,fx,fy,q.k,cor)){const id=marchArt(j);if(!i)stamp(id,x,y+4,45,dx>0)}
    })
    // Poeira miúda sob rodas e cascos.
    if((grande||cav)&&!quadro?.espera&&vista.fx>0&&z>=.34&&!low){const e=((t+s_*900)%900);if(e<620){fxPinta('poeira',e,fx-ux*16,fy+3,grande?.17:.14,.5);vista.fx--}}
    if(alfa<1)g.globalAlpha=1
  }
  m.a=visto(x,y);if(m.a<.5||j.action==='scout')return m   // batedor não ergue estandarte
  const alto=y-6;if(m.rasgado)estandarteRasgado(b,x-ux*8+px*9,alto);else mapaEstandarte(b,x-ux*6+px*10,alto+6,m.est==='vitoria'?58:50)
  return m
}
function estandarteRasgado(b,x,y){
  if(z<.16)return
  const im=estandarteTela(brasaoDe(s,b),72);if(!im)return
  g.save();rect('#4a3018',x-1.1,y-24,2.2,28);g.beginPath();g.moveTo(x-14,y-34);g.lineTo(x+14,y-34);g.lineTo(x+14,y-14);g.lineTo(x+9,y-18);g.lineTo(x+6,y-8);g.lineTo(x+1,y-19);g.lineTo(x-4,y-11);g.lineTo(x-8,y-20);g.lineTo(x-14,y-15);g.closePath();g.clip();g.globalAlpha*=.88;g.drawImage(im,x-15,y-37,30,30);g.restore()
}

// ---------- coleta no ponto ----------
// Cada recurso tem gente, ferramenta e resíduo próprios; a carroça enche conforme o que já foi colhido de verdade.
const COLETA_CENA=[{of:'lenhador',fx:'lascas',postos:[[-34,8,0],[-12,-10,1],[24,-12,3],[-52,22,0]],resto:'lascas'},{of:'colhedor',fx:null,postos:[[-40,10,0],[-16,-2,1],[14,-10,3],[-54,28,1]]},{of:'minerador',fx:'poeira',postos:[[-36,8,0],[-14,-8,1],[22,-10,3],[-52,24,0]]},{of:'minerador',fx:'faiscas',postos:[[-34,8,0],[-12,-8,1],[24,-10,3],[-50,24,0]]}]
function coletaVida(b,j,e){
  const [u,v]=project(j.p),k=tile(j.p).k,c=COLETA_CENA[k],nivel=ANIMA_NIVEIS[animaNivel()],cor=tropaCor(b);if(!c)return false
  const n=Math.max(1,Math.min(nivel.tropas>40?4:nivel.tropas>20?3:2,Math.round(1+Math.log10(1+sum(j.a||zero()))))),t=low?0:time,itens=[],f=e?Math.max(0,Math.min(1,e.colhido/Math.max(1,e.meta))):.5
  const d=tropaDados(c.of,'trabalhar');if(!d)return false
  for(let i=0;i<n;i++){
    const [x,y,dir]=c.postos[i],s_=animaSorte(j.id||7,i+3),ciclo=d.quadros*d.ms,rel=t*(.9+.2*s_)+s_*3000,leva=9000+s_*5000,fase=rel%leva
    // Um dos trabalhadores faz o vaivém até a carroça com o que colheu.
    if(i===n-1&&n>1&&fase>leva*.55){
      const q=(fase-leva*.55)/(leva*.45),ida=q<.5,p=ida?q*2:2-q*2,ax=u+x,ay=v+y+14,bx=u+36,by=v+26;itens.push([ay+(by-ay)*p,()=>{const X=ax+(bx-ax)*p,Y=ay+(by-ay)*p;tropaSombra(X,Y+1,14);tropaPinta(c.of,ida?'carregar':'andar',ida?tropaDir(bx-ax,by-ay):tropaDir(ax-bx,ay-by),rel,X,Y,1,cor)}]);continue
    }
    itens.push([v+y+14,()=>{const X=u+x,Y=v+y+14;tropaSombra(X,Y+1,15);tropaPinta(c.of,'trabalhar',dir,rel,X,Y,1,cor)
      const golpe=rel%ciclo-ciclo*.5;if(c.fx&&golpe>0&&z>=.34&&nivel.efeitos){const lado=dir<2||dir>6?1:-1;fxPinta(c.fx,golpe,X+lado*13,Y-3,c.fx==='poeira'?.16:.30,.95);if(k===2)fxPinta('lascas',golpe,X+lado*13,Y-3,.2,.8)}}])
  }
  const cheia=f>.08?CARGA_FOLHAS[k]:'vazia'
  // A traseira da carroça fica voltada para o ponto; o cavalo espera do lado de fora.
  itens.push([v+30,()=>{tropaSombra(u+52,v+31,34);tropaPinta('carroca_'+cheia,'andar',1,0,u+52,v+30,1,cor)}])
  if(sum(j.a||zero())>30)itens.push([v+4,()=>{const X=u+66,Y=v+4;tropaSombra(X,Y+1,14);tropaPinta(sum(j.a.slice(0,1))?'infantaria':'sentinela','parado',3,t+500,X,Y,1,cor)}])
  itens.sort((a,b)=>a[0]-b[0]);for(const [,p] of itens)p()
  return true
}

// ---------- laço das marchas ----------
// Chamado uma vez por quadro da camada viva. As minhas vêm por último para nunca ficarem debaixo das alheias.
function marchaVisivel(a,b){
  const [cx,cy]=cams[1],rx=W/2/z+100,ry=H/2/z+100
  return !(a[0]<cx-rx&&b[0]<cx-rx||a[0]>cx+rx&&b[0]>cx+rx||a[1]<cy-ry&&b[1]<cy-ry||a[1]>cy+ry&&b[1]>cy+ry)
}
let marchasDoQuadro=[], amostraDasMarchas=null
// O tempo do callback de animação pode anteceder uma reconstrução custosa do terreno.
// Entre leituras do servidor, absorve pequenos desvios sem fazer o cavalo recuar.
// A pausa, o salto de relógio e a troca de reino sincronizam de imediato. Só a pintura interpola.
function relogioDaMarcha(destino,instante,anterior){
  const dt=anterior?instante-anterior.instante:Infinity
  if(dt>=0&&dt<250){
    const previsto=anterior.t+dt,erro=destino-previsto
    if(Math.abs(erro)<=45)destino=previsto+Math.min(dt*.15,Math.max(-dt*.15,erro))
  }
  return {t:destino,instante}
}
// Primeira passada: o que está na estrada e as linhas, por baixo de castelos, criaturas e tropas.
function marchasLinhas(){
  const instante=performance.now()
  amostraDasMarchas=relogioDaMarcha(s.t+Math.max(0,instante-confirmedAt),instante,marchasDoQuadro.length?amostraDasMarchas:null)
  const agora=amostraDasMarchas.t,l=marchasDoQuadro=[]
  for(const b of [...s.bots,s])for(const j of b.jobs){
    if(!j.p)continue
    if(j.kind==='hold'){if(j.action==='gather')coletaNoMapa(b,j);continue}
    if(s.t<j.start&&!(j.alvo&&j.kind==='back'))continue
    // `de` é a ponta de casa e `ate` a de longe: a volta corre de `ate` para `de`, a partir de onde a tropa virou.
    const t=marchaTrecho(b,j),volta=j.kind==='back',de=project(volta?t.ate:t.de),ate=project(volta?t.de:t.ate);if(!marchaVisivel(de,ate))continue
    let f=marchProgress(j,agora);if(volta)f=1-f
    l.push({b,j,de,ate,f,x:de[0]+(ate[0]-de[0])*f,y:de[1]+(ate[1]-de[1])*f})
  }
  for(const m of l){
    const {b,j,de,ate}=m,meu=b===s,escolhida=typeof marchaEscolhida==='function'&&marchaEscolhida(b,j);m.cor=marchaCor(b,j)
    if(escolhida){g.globalAlpha=.42;path('#ffe9a8',Math.max(13,5/z),...de,...ate);g.globalAlpha=1;if(z<.13)oval('#ffe9a8',m.x,m.y,8.4/z,5.8/z)}
    if(j.alvo&&cacaLutando(j)){m.luta=true;continue}
    if(z<.13){path(m.cor,Math.max(3,1.6/z),...de,...ate);oval('#1c130a',m.x,m.y,5.4/z,3.8/z);oval(m.cor,m.x,m.y,3.8/z,2.6/z);continue}
    marchaLinha(de,ate,[m.x,m.y],m.cor,j.kind==='back',meu||m.cor===MARCHA_CORES.ameaca)
  }
}
// Aro de seleção debaixo da tropa: acompanha a coluna porque é desenhado com a mesma posição dela.
function marchaAro(x,y){
  const k=Math.max(1,.5/z),p=low?1:1+.07*Math.sin(time/240)
  g.save();g.strokeStyle='#2a1c0c';g.lineWidth=7*k;g.globalAlpha=.55;g.beginPath();g.ellipse(x,y,52*k*p,24*k*p,0,0,7);g.stroke()
  g.strokeStyle='#ffe08a';g.lineWidth=3.6*k;g.globalAlpha=.95;g.beginPath();g.ellipse(x,y,52*k*p,24*k*p,0,0,7);g.stroke();g.restore()
}
function convoys(){
  if(z<.13)return
  const nivel=ANIMA_NIVEIS[animaNivel()],vista={n:nivel.tropas,fx:nivel.efeitos},agora=amostraDasMarchas.t+Math.max(0,time-amostraDasMarchas.instante),l=marchasDoQuadro
  l.sort((a,b)=>(a.b===s)-(b.b===s)||a.y-b.y)
  for(const m of l){
    const {b,j,de,ate}=m
    // Caçada: a tropa para à distância de combate e a luta tem cena própria.
    if(m.luta){if(cacaNaTela(j))cenaCombate(b,j,cacaAgora());continue}
    if(j.alvo&&cacaLutando(j,s.t)&&cacaNaTela(j))cacaEspera(j)
    const volta=j.kind==='back',dx=(ate[0]-de[0])*(volta?-1:1),dy=(ate[1]-de[1])*(volta?-1:1),dist=Math.hypot(dx,dy)||1
    // Atualiza só a apresentação. A linha foi traçada antes da paisagem.
    const progresso=marchProgress(j,agora)
    m.f=volta?1-progresso:progresso
    m.x=de[0]+(ate[0]-de[0])*m.f
    m.y=de[1]+(ate[1]-de[1])*m.f
    if(j.alvo){const longe=Math.hypot(m.x-ate[0],m.y-ate[1]),folga=Math.min(dist,criaturaLargura(j.alvo.e,j.alvo.n)*.5+58);if(longe<folga){m.x=ate[0]+(de[0]-ate[0])/dist*folga;m.y=ate[1]+(de[1]-ate[1])/dist*folga}}
    // Na chegada a uma cidade ou forte a coluna para diante da muralha, não em cima dela.
    else if(j.action==='scout')batedorEspera(m,de,ate,volta)
    else if(!volta&&!['gather','assist','send'].includes(j.action)){const longe=Math.hypot(m.x-ate[0],(m.y-ate[1])*2),larga=Math.hypot(ate[0]-de[0],(ate[1]-de[1])*2)||1,folga=Math.min(larga*.45,96);if(longe<folga){m.x=ate[0]+(de[0]-ate[0])/larga*folga;m.y=ate[1]+(de[1]-ate[1])/larga*folga}}
    const [cx,cy]=cams[1];if(Math.abs(m.x-cx)>W/2/z+180||Math.abs(m.y-cy)>H/2/z+140)continue
    if(typeof marchaEscolhida==='function'&&marchaEscolhida(b,j))marchaAro(m.x,m.y+10)
    const col=marchaColuna(b,j,m.x,m.y,dx,dy,Math.hypot(dx,dy*2)/Math.max(1,(j.end-j.start)/1000),vista,de,m)
    if(col.a>=.5)visualRastro(b,j,m.x,m.y,dx,dy)
    visualChegada(b,j,[m.x,m.y],j.end-agora)
    if(b===s&&col.a>=.5)marchaAndamento(j,m.x,m.y-(j.action==='scout'?66:46),progresso,m.cor,Math.max(0,j.end-agora))
  }
  visualChegadas()
}

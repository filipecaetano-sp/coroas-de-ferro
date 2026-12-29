// Gente armada da cidade: pátio militar, comandante de corpo inteiro, colunas que saem e voltam, guardas, rondas, carroças,
// carregadores e feridos. Só apresentação: tudo sai da tropa, das marchas, das obras e dos feridos que o motor guarda.
// Medidas em células do plano da cidade (u para a direita e para baixo, v para a esquerda e para baixo); passo pelo chão andado.
const PATIO=CITY_PLAN.patio,PATIO_H=112,GENTE_ALTO=27
// Soldados na cidade -> figuras no pátio. Dentro da faixa cresce em escala de razão; nunca há mais figuras que soldados.
const PATIO_FAIXAS=[[1,4,8],[250,9,16],[1200,17,28],[4000,29,40],[12000,41,58]],PATIO_CHEIO=27000
function patioConta(n){
  if(n<=0)return 0
  let i=PATIO_FAIXAS.length-1;while(i&&n<PATIO_FAIXAS[i][0])i--
  const [ini,de,ate]=PATIO_FAIXAS[i],fim=PATIO_FAIXAS[i+1]?.[0]||PATIO_CHEIO,f=Math.max(0,Math.min(1,Math.log(n/ini)/Math.log(fim/ini)))
  return Math.min(n,Math.round(de+(ate-de)*f))
}
// Composição: cada arma presente aparece; oficiais e porta-estandartes entram a partir do primeiro batalhão. Qualidade baixa reduz
// os representantes, nunca a tropa.
function patioFiguras(a,fator=1){
  const pe=[a[0]||0,a[1]||0,a[2]||0],n=sum(pe);if(!n)return {infantaria:0,arqueiro:0,cavalaria:0,estandarte:0,oficial:0,engenho:a[3]>0?1:0}
  const total=Math.max(Math.min(n,4),Math.round(patioConta(n)*fator)),oficial=total>=41?3:total>=17?2:total>=9?1:0,estandarte=total>=29?2:total>=9?1:0,vagas=total-oficial-estandarte
  const q=pe.map(v=>v?Math.max(1,Math.floor(vagas*v/n)):0)
  while(sum(q)<vagas){let k=0,m=-1;for(let i=0;i<3;i++)if(q[i]<pe[i]){const d=vagas*pe[i]/n-q[i];if(d>m){m=d;k=i}}if(m===-1)break;q[k]++}
  while(sum(q)>vagas){const k=q.indexOf(Math.max(...q));q[k]--}
  // Um cavalo ocupa o lugar de quase três homens: o que passa do espaço da cavalaria não entra.
  q[2]=Math.min(q[2],q[0]+q[1]>24?6:q[0]+q[1]>0?9:22-oficial-estandarte)
  return {infantaria:q[0],arqueiro:q[1],cavalaria:q[2],estandarte,oficial,engenho:a[3]>0?1:0}
}
const PATIO_FOLHA={infantaria:'pinf',arqueiro:'parq',cavalaria:'pcav',estandarte:'pest',oficial:'pofi',engenho:'catapulta'}
// Limite direito do pátio em cada fileira (o lado é cortado pela rua).
const patioFundo=v=>(v<-1.55?-7.25+(v+3.75)/2.2*1.55:-5.7)-.24
// Lugar de cada um: cavalaria no flanco esquerdo, oficiais e estandartes na primeira fileira, infantaria à frente dos arqueiros.
function patioLugares(q){
  const l=[],frente=-1.5,cav=q.cavalaria,fundas=cav>6?3:Math.max(1,Math.ceil(cav/3)),aberto=cav?-9.62:-9.72
  // Exército só de cavalaria: ocupa o pátio inteiro em fileiras largas, com oficiais e estandartes a pé na frente.
  if(cav>9){
    const casas=[];for(let r=0;r<4;r++){const v=frente-.10-r*.62;for(let c=0;c<=Math.floor((patioFundo(v)-aberto-.1)/.56+1e-6);c++)casas.push({u:aberto+c*.56,v,r})}
    const a=casas.filter(x=>!x.r),pe=[a[Math.floor(a.length/2)],a.at(-1),a[0],a[1],a.at(-2)].slice(0,q.oficial+q.estandarte),tipos=['estandarte',...Array(q.oficial).fill('oficial'),...Array(Math.max(0,q.estandarte-1)).fill('estandarte')],conta={}
    pe.forEach((x,i)=>{const t=tipos[i];l.push({tipo:t,ord:conta[t]=(conta[t]??-1)+1,...x})})
    casas.filter(x=>!pe.includes(x)).slice(0,cav).forEach((x,i)=>l.push({tipo:'cavalaria',ord:i,u:x.u,v:x.v}))
  }else for(let i=0;i<cav;i++){const c=Math.floor(i/Math.min(3,cav)),r=i%Math.min(3,cav);l.push({tipo:'cavalaria',ord:i,u:aberto+c*.56,v:frente-.10-r*.70})}
  let linha=[];const pe=q.infantaria+q.arqueiro+q.oficial+q.estandarte
  if(pe&&cav<=9){
    const colsCav=cav?Math.ceil(cav/Math.min(3,cav)):0,ini=aberto+(cav?colsCav*.56+.12:0)
    // Espaço folgado primeiro; aperta a formação só até todos caberem.
    for(const su of [.40,.36,.33,.31,.292]){
    linha=[];const sv=su,cabe=v=>Math.floor((patioFundo(v)-ini)/su+1e-6)+1,alvo=Math.max(3,Math.ceil(Math.sqrt(pe*1.9))),cols=Math.max(1,Math.min(cabe(frente),alvo))
    // Tropa pequena fica no meio do pátio, não encostada no canto.
    const desloca=Math.max(0,Math.min((patioFundo(frente)-ini-(cols-1)*su)/2,-7.9-(cols-1)*su/2-ini))
    for(let r=0,falta=pe;falta>0&&r<9;r++){const v=frente-r*sv;if(v<-3.62)break;const max=Math.floor((patioFundo(v)-ini-desloca)/su+1e-6)+1,n=Math.min(falta,cols,max);for(let c=0;c<n;c++)linha.push({u:ini+desloca+c*su,v,r,c,ult:n-1});falta-=n}
    if(linha.length>=pe)break}
    // Primeira fileira: estandarte e oficial nas pontas; o segundo estandarte e o terceiro oficial no centro.
    const p1=linha.filter(x=>x.r===0),meio=Math.floor(p1.length/2),pontas=[['estandarte',p1[0]],['oficial',p1.at(-1)],['estandarte',p1[meio]],['oficial',p1[Math.max(1,meio-1)]],['oficial',p1[Math.min(p1.length-2,meio+1)]]],conta={estandarte:0,oficial:0},dono=new Map()
    for(const [t,x] of pontas)if(x&&!dono.has(x)&&conta[t]<q[t]){dono.set(x,t);l.push({tipo:t,ord:conta[t]++,u:x.u,v:x.v,r:0})}
    // Fileira curta demais para todos os oficiais e estandartes: os que sobram abrem a fileira seguinte.
    let k=0;for(const x of linha){if(dono.has(x))continue;const resta=['oficial','estandarte'].find(t=>conta[t]<q[t]);if(resta){l.push({tipo:resta,ord:conta[resta]++,u:x.u,v:x.v,r:x.r});continue}
      const tipo=k<q.infantaria?'infantaria':'arqueiro',ord=k<q.infantaria?k:k-q.infantaria;if(tipo==='arqueiro'&&ord>=q.arqueiro)break;k++;l.push({tipo,ord,u:x.u,v:x.v,r:x.r})}
  }
  if(q.engenho)l.push({tipo:'engenho',ord:0,u:-9.45,v:-.78})
  return l
}
const patioDentro=(u,v,folga=0)=>{let d=false;for(let i=0,j=PATIO.length-1;i<PATIO.length;j=i++){const [a,b]=PATIO[i],[c,e]=PATIO[j];if((b>v)!==(e>v)&&u<(c-a)*(v-b)/(e-b)+a)d=!d}return d||folga>0&&PATIO.some(([a,b],i)=>{const [c,e]=PATIO[(i+1)%PATIO.length],l=(c-a)**2+(e-b)**2,t=Math.max(0,Math.min(1,((u-a)*(c-a)+(v-b)*(e-b))/l));return Math.hypot(u-a-t*(c-a),v-b-t*(e-b))<=folga})}

// ---------- andar pelo chão ----------
// O chão da cidade achatado pela vista: distância de verdade na tela é (dx, 2·dy). As pernas seguem essa distância, não o relógio.
const chao=(dx,dy)=>Math.hypot(dx,2*dy),genteEscala=d=>GENTE_ALTO/58/(d.escala||1)
const passoMs=(d,dist,k=1)=>dist/(Math.max(1,d.passo||47)*genteEscala(d)*k)*d.quadros*d.ms
const viraPara=(de,ate)=>{const q=((ate-de+12)&7)-4;return q?(de+(q>0?1:7))&7:de}
// Figura com os pés em (x,y) e profundidade d; `livre` dispensa o recorte (chão aberto conferido).
function gentePinta(atores,folha,acao,dir,ms,x,y,d,{k=1,cor='',repete=true,livre=false,sombra=9}={}){
  if(!onCamera(x,y-14,44))return false
  const f=tropaDados(folha,acao);if(!f)return false
  const e=genteEscala(f)*k,pinta=()=>tropaPinta(folha,acao,dir,ms,x,y,e/TROPA_K,cor,repete)
  // Rumo para o portão (1 sai, -1 entra): as três direções de cada lado do eixo da rua.
  atores.push({s:d,x,d,rumo:acao==='parado'?0:dir<3?1:dir>3&&dir<7?-1:0,crua:pinta,pinta(){
    const [aw,ah]=f.ancora,[w,h]=f.celula
    if(z>=.5)oval('rgba(28,26,18,.26)',x+2,y+.4,sombra*.62*k,sombra*.24*k)
    if(livre)pinta();else drawBehind(x-aw*e,y-ah*e,w*e,h*e,d,pinta,[x-4,y-23,8,23])
  }})
  motionStats.gente++;return true
}
// Vaivém com parada nas pontas: posição, sentido real do passo, chão andado e o giro no lugar antes de voltar.
function trilha(pontos){
  const s=[];let n=0;for(let i=1;i<pontos.length;i++){const a=pontos[i-1],b=pontos[i],dx=b[0]-a[0],dy=b[1]-a[1],l=chao(dx,dy);if(l<1)continue;s.push({a,b,dx,dy,l,ini:n,dir:tropaDir(dx,dy)});n+=l}
  return {s,n}
}
function trilhaEm(t,dist){
  const q=Math.max(0,Math.min(t.n,dist));let i=0;while(i<t.s.length-1&&t.s[i].ini+t.s[i].l<=q)i++
  const g_=t.s[i],f=(q-g_.ini)/g_.l;return {x:g_.a[0]+g_.dx*f,y:g_.a[1]+g_.dy*f,d:g_.a[2]+(g_.b[2]-g_.a[2])*f,dir:g_.dir,i}
}
function rondaPose(t,seg,vel,pausa=3){
  const ida=t.n/vel,ciclo=2*(ida+pausa),q=((seg%ciclo)+ciclo)%ciclo,volta=q>=ida+pausa,m=volta?q-ida-pausa:q,anda=m<ida,dist=anda?m*vel:t.n,p=trilhaEm(t,volta?t.n-dist:dist)
  let dir=volta?(p.dir+4)&7:p.dir
  // Perto da esquina e no fim da parada o corpo gira aos poucos, de 45 em 45 graus.
  if(!anda){const falta=ciclo/2-m;let passos=Math.max(0,4-Math.ceil(falta/.13));while(passos-->0)dir=(dir+1)&7}
  return {...p,dir,anda,volta,dist:Math.floor(seg/ciclo)*2*t.n+(volta?t.n:0)+dist,parado:anda?0:m-ida}
}
const trilhaMemo=new Map()
function trilhaDe(chave,pontos){let t=trilhaMemo.get(chave);if(!t){if(trilhaMemo.size>90)trilhaMemo.clear();t=trilha(pontos);trilhaMemo.set(chave,t)}return t}

// ---------- pátio ----------
// Rumos na tela: 1 = +u, 3 = +v (a formação olha para a cidade), 5 = -u, 7 = -v.
const FRENTE=3,PATIO_LANE=-1.08,COM_LANE=-.68,PATIO_RUA=[[-4.3,-1.2],[-5.35,-.98],[-6.15,PATIO_LANE]]
const PATIO_CENAS=[['sentido',18],['inspecao',36],['treino',24],['sentido',9],['desfile',32],['descanso',15]],PATIO_CICLO=sum(PATIO_CENAS.map(c=>c[1]))
const patio={chave:null,t:0,gente:[],saem:[],com:null,cena:'',desfile:-1,evento:null,centro:-7.9,livres:new Map()}
const patioXY=(u,v)=>parcelPoint(u,v,PATIO_H)
function patioCena(seg){let q=((seg%PATIO_CICLO)+PATIO_CICLO)%PATIO_CICLO;for(const [nome,dur] of PATIO_CENAS){if(q<dur)return {nome,em:q,resta:dur-q,volta:Math.floor(seg/PATIO_CICLO)};q-=dur}}
function anda(p,dt,vel){
  const alvo=p.caminho[0];let quer=p.frente
  if(alvo){const du=alvo[0]-p.u,dv=alvo[1]-p.v,dx=(du-dv)*cellX,dy=(du+dv)*cellY;quer=chao(dx,dy)>.6?tropaDir(dx,dy):p.dir}
  p.giro=(p.giro||0)+dt;if(p.dir!==quer&&p.giro>.075){p.dir=viraPara(p.dir,quer);p.giro=0}
  const torto=Math.abs(((quer-p.dir+12)&7)-4);if(!alvo||torto>1){p.anda=false;return}
  let resta=vel*dt;p.anda=true
  while(resta>0&&p.caminho.length){const [u,v]=p.caminho[0],du=u-p.u,dv=v-p.v,l=chao((du-dv)*cellX,(du+dv)*cellY);if(l<=resta){p.u=u;p.v=v;p.dist+=l;resta-=l;p.caminho.shift();if(p.caminho.length)break}else{p.u+=du*resta/l;p.v+=dv*resta/l;p.dist+=resta;resta=0}}
}
const patioFator=()=>low?.45:[.45,.7,1][animaNivel()]
// A formação acompanha a tropa: quem chega entra pela rua e ocupa o lugar; quem parte sai por ela; o resto só cerra fileira.
function patioRefaz(animado){
  const lugares=patioLugares(patioFiguras(s.army,patioFator())),velhos=new Map(patio.gente.map(p=>[p.tipo+p.ord,p])),novos=[];let n=0
  for(const l of lugares){
    const p=velhos.get(l.tipo+l.ord);velhos.delete(l.tipo+l.ord)
    if(p){if(!animado){p.u=l.u;p.v=l.v;p.caminho=[]}else if(Math.hypot(p.casa[0]-l.u,p.casa[1]-l.v)>.02)p.caminho=[[l.u,l.v]];p.casa=[l.u,l.v];p.r=l.r;novos.push(p);continue}
    const q={tipo:l.tipo,ord:l.ord,r:l.r,u:l.u,v:l.v,casa:[l.u,l.v],dir:FRENTE,frente:l.tipo==='engenho'?1:FRENTE,caminho:[],dist:0,espera:0,sem:crowdHash(l.ord*7+l.tipo.length*131)}
    if(q.tipo==='engenho')q.dir=1
    else if(animado){[q.u,q.v]=PATIO_RUA[0];q.dir=5;q.espera=.4*n++;q.caminho=[...PATIO_RUA.slice(1),[l.u+.16,PATIO_LANE],[l.u+.16,l.v],[l.u,l.v]]}
    novos.push(q)
  }
  if(animado){n=0;for(const p of velhos.values())if(p.tipo!=='engenho'){p.espera=.22*n++;p.caminho=[[p.u+.16,p.v],[p.u+.16,PATIO_LANE],...PATIO_RUA.slice().reverse()];patio.saem.push(p)}}
  else patio.saem=[]
  patio.gente=novos;const pe=lugares.filter(l=>l.tipo!=='engenho');patio.centro=pe.length?Math.max(-9,Math.min(-6.6,(Math.min(...pe.map(l=>l.u))+Math.max(...pe.map(l=>l.u)))/2)):-7.9
}
// O comandante é o personagem do perfil. A foto do jogador, se houver, não entra aqui: o corpo é sempre o do personagem do jogo.
// Retrato de elmo da Loja Real é só retrato: no pátio aparece o corpo do personagem escolhido.
function comandanteFolha(){const r=perfilItem('retratos',s.perfil?.retrato)?s.perfil.retrato:'governador',f='com_'+r;return tropaDados(f,'parado')?f:s.perfil?.personagem==='f'?'com_alda':'com_governador'}
function comandantePasso(dt,c){
  const m=patio.com||(patio.com={u:patio.centro,v:COM_LANE,dir:7,frente:7,caminho:[],dist:0,ordem:'',gesto:null})
  const vai=(u,v,frente,chave)=>{if(m.ordem===chave)return;m.ordem=chave;m.frente=frente;m.caminho=Math.hypot(m.u-u,m.v-v)>.05?[[u,v]]:[]},faz=(tipo,chave)=>{if(m.gestoChave!==chave){m.gestoChave=chave;m.gesto={tipo,em:0}}}
  const ev=patio.evento,tem=patio.gente.length>1,ch=c.volta+c.nome+PATIO_CENAS.findIndex(q=>q[0]===c.nome&&true)
  if(ev){vai(-6.45,COM_LANE,1,'rua'+ev.id);if(!m.caminho.length&&ev.perto)faz(ev.sai?'ordem':'peito',ev.id+'g')}
  else if(!tem){const q=Math.floor(c.volta*3+c.em/12)%3;vai([-7.9,-6.7,-9][q],COM_LANE,[3,1,3][q],'so'+q)}
  else if(c.nome==='inspecao'){const us=patio.gente.filter(p=>p.tipo!=='engenho').map(p=>p.u),a=Math.max(-9.35,Math.min(...us)),b=Math.min(-6.1,Math.max(...us));if(m.ordem!=='insp'+ch){m.ordem='insp'+ch;m.frente=7;m.caminho=[[b,COM_LANE],[b,PATIO_LANE+.12],[a,PATIO_LANE+.12],[a,COM_LANE],[patio.centro,COM_LANE]]}}
  else if(c.nome==='treino'){vai(patio.centro,COM_LANE,7,'t'+ch);if(!m.caminho.length&&c.em>1)faz('ordem',ch+Math.floor(c.em/8))}
  else if(c.nome==='desfile'){vai(-9.3,-.60,1,'d'+ch);if(!m.caminho.length&&c.em>9)faz('peito',ch)}
  else if(c.nome==='descanso')vai(Math.min(-6.5,patio.centro+.5),COM_LANE,3,'r'+ch)
  else{vai(patio.centro,COM_LANE,7,'s'+ch);if(!m.caminho.length&&c.em>4)faz('ordem',ch)}
  anda(m,dt,c.nome==='inspecao'&&!ev?17:25);if(m.anda)m.gesto=null
  if(m.gesto){m.gesto.em+=dt;if(m.gesto.em>(m.gesto.tipo==='ordem'?2.3:2.8))m.gesto=null}
}
function comandanteGesto(q){
  if(q.tipo==='ordem')return q.em<.16?0:q.em<.32?1:q.em<1.2?2:q.em<1.7?1:q.em<2?2:3
  return q.em<.16?4:q.em<2.5?5+(q.em>.32&&q.em<2.3):4
}
function patioPasso(t){
  const chave=s.army.join()+'/'+patioFator(),dt=Math.min(.12,Math.max(0,(t-patio.t)/1000)),seguido=t-patio.t<1200;patio.t=t
  if(patio.chave!==chave){patioRefaz(patio.chave!==null&&seguido&&!low&&patio.chave.split('/')[1]===chave.split('/')[1]);patio.chave=chave}
  if(low)return {nome:'sentido',em:0,volta:0}
  const c=patioCena(t/1000)
  if(c.nome==='desfile'&&patio.desfile!==c.volta&&!patio.evento){
    patio.desfile=c.volta;const l=patio.gente.filter(p=>p.tipo==='infantaria'&&p.r===0&&!p.caminho.length).sort((a,b)=>a.u-b.u).slice(0,5)
    if(patio.gente.length>8)l.forEach((p,i)=>{const [u,v]=p.casa,fim=Math.min(-6.3,patio.centro+1.4);p.caminho=[[u,PATIO_LANE],[fim+.0-(l.length-1-i)*.36,PATIO_LANE],[-8.9+i*.36,PATIO_LANE],[u,PATIO_LANE],[u,v]]})
  }
  for(const p of [...patio.gente,...patio.saem]){if(p.espera>0){p.espera-=dt;p.anda=false;continue}if(p.caminho.length||p.dir!==p.frente)anda(p,dt,p.tipo==='cavalaria'?38:27);else p.anda=false}
  patio.saem=patio.saem.filter(p=>p.caminho.length)
  comandantePasso(dt,c);return c
}
function patioLivre(x,y,d){const k=Math.round(x)+','+Math.round(y);if(patio.livreDe!==depthKey){patio.livres.clear();patio.livreDe=depthKey}let v=patio.livres.get(k);if(v===undefined){v=hiddenPart(x-5,y-24,10,24,d)<.02;patio.livres.set(k,v)}return v}
function patioCenaVive(atores,t){
  const [cx,cy]=patioXY(-7.9,-2);if(!onCamera(cx,cy,190)){patio.t=0;return}
  patio.evento=colunaEvento()
  const c=patioPasso(t),cor=tropaCor(s),longe=z<.42&&patio.gente.length>24,m=patio.com
  const soldado=(p,i)=>{
    if(p.espera>0&&p.caminho.length>3||longe&&i%2&&p.tipo!=='estandarte')return
    const [x,y]=patioXY(p.u,p.v),d=p.u+p.v,folha=PATIO_FOLHA[p.tipo],sem=p.sem*4000,o={cor,livre:!p.anda&&patioLivre(x,y,d),sombra:p.tipo==='cavalaria'?22:9}
    if(i<30&&!p.anda&&p.tipo!=='engenho')vozAlguem('t'+p.tipo+p.ord,'soldado',x,y,{parado:true,grupo:c.nome==='descanso'?'patio':'',alto:p.tipo==='cavalaria'?42:30})
    if(p.tipo==='engenho')return gentePinta(atores,'catapulta','andar',1,0,x,y,d,{cor,k:.86,sombra:26})
    if(p.anda){const f=tropaDados(folha,'andar');return f&&gentePinta(atores,folha,'andar',p.dir,passoMs(f,p.dist)+p.sem*400,x,y,d,o)}
    if(low)return gentePinta(atores,folha,'parado',p.dir,0,x,y,d,o)
    if(p.tipo==='infantaria'&&p.dir===FRENTE&&!p.caminho.length){
      // Continência: sobe quando o comandante passa em revista ou quando a tropa vitoriosa chega, e desce depois.
      const perto=c.nome==='inspecao'&&m&&m.v<-.8&&p.r<2?Math.abs(m.u-p.u):9,q=patio.evento?.vitoria&&patio.evento.perto&&p.r<2?2:perto<.34?2:perto<.52?1:perto<.68?0:-1
      if(q>=0)return gentePinta(atores,folha,'continencia',FRENTE,q*190+1,x,y,d,o)
      if(c.nome==='treino'&&p.r<3&&c.em>2.5&&c.resta>1.6){const e=(c.em*1000-2500+9000-p.r*140-p.sem*60)%1750;return gentePinta(atores,folha,'treino',FRENTE,Math.min(e,719),x,y,d,{...o,repete:false})}
    }
    if(p.tipo==='arqueiro'&&c.nome==='treino'&&p.r<5&&c.em>3&&c.resta>2){const e=(c.em*1000-3000+p.sem*300)%4200;if(e<520)return gentePinta(atores,folha,'treino',FRENTE,Math.min(e,339),x,y,d,{...o,repete:false})}
    return gentePinta(atores,folha,'parado',p.dir,t*(.8+.4*p.sem)+sem,x,y,d,o)
  }
  patio.gente.forEach(soldado);patio.saem.forEach(soldado)
  // Comandante.
  const f=comandanteFolha();if(!tropaDados(f,'parado'))return
  if(!m||low){const [x,y]=patioXY(patio.centro,COM_LANE);patio.toque=[x,y];return void gentePinta(atores,f,'parado',3,0,x,y,patio.centro+COM_LANE,{k:1.10,livre:patioLivre(x,y,patio.centro+COM_LANE),sombra:11})}
  const [x,y]=patioXY(m.u,m.v),d=m.u+m.v,o={k:1.10,livre:patioLivre(x,y,d),sombra:11};patio.toque=[x,y]
  if(m.anda)gentePinta(atores,f,'andar',m.dir,passoMs(tropaDados(f,'andar'),m.dist,1.1),x,y,d,o)
  else if(m.gesto&&[1,3,7].includes(m.dir))gentePinta(atores,f,'ordem',m.dir,comandanteGesto(m.gesto)*170+1,x,y,d,o)
  else gentePinta(atores,f,'parado',m.dir,t,x,y,d,o)
}

// ---------- colunas que saem e voltam ----------
// A marcha atravessa a cidade do pátio ao portão nos primeiros segundos; na volta, entra pelo portão nos últimos.
const COLUNA_VEL=36,COLUNA=trilha([...PATIO_RUA.slice(0,2).reverse().map(([u,v])=>[u,v,PATIO_H]),...gatePath().slice(5),STREET_NODES[STREET_NODES.findIndex(n=>n[0]===26)]].map(pathPoint))
const colunaMemo=new WeakMap()
function colunaFiguras(j){
  const a=j.a||zero(),carga=sum(j.loot||zero()),feridos=sum(j.wounds||zero()),chave=j.action+'|'+j.kind+'|'+j.formation+'|'+a.join()+'|'+carga+'/'+feridos+animaNivel();let m=colunaMemo.get(j);if(m?.chave===chave)return m
  const l=[],q=tropaPorte(sum(a)),teto={p:3,m:6,g:10}[q]||0,nivel=animaNivel();let lon=0
  if(j.action==='scout'){m={chave,l:[{tipo:'batedor',lon:0,lat:0}],n:0};colunaMemo.set(j,m);return m}
  if(q&&q!=='p'){l.push({tipo:'pest',lon,lat:0});lon+=20}
  const armas=tropaReparte(a,nivel?teto:Math.ceil(teto*.6)),form=activeFormation(a,j.formation||0)
  if(form)armas.sort((x,y)=>Number(y===formations[form].unit)-Number(x===formations[form].unit))
  const gente=armas.map(c=>['pinf','parq','pcav','catapulta'][c]);for(let i=0;i<gente.length;){const c=gente[i],par=c==='pinf'||c==='parq'?2:1,n=Math.min(par,gente.slice(i).filter(x=>x===c).length);for(let k=0;k<n;k++)l.push({tipo:c,lon:lon+k*2,lat:n>1?k*2-1:0});i+=n;lon+=c==='pcav'?44:c==='catapulta'?62:19}
  if(j.kind==='back'){if(carga){lon+=36;l.push({tipo:'carroca_'+['madeira','comida','pedra','ferro'][j.loot.indexOf(Math.max(...j.loot))],lon,lat:0});lon+=46}if(feridos){lon+=12;l.push({tipo:'maca',lon,lat:0});lon+=30;if(q!=='p')l.push({tipo:'ferido',lon,lat:0})}}
  else if(j.action==='gather'){lon+=36;l.push({tipo:'carroca_vazia',lon,lat:0})}
  m={chave,l,n:lon};colunaMemo.set(j,m);return m
}
// Distância da ponta da coluna desde o pátio; null quando ela já passou do portão ou ainda não chegou a ele.
function colunaPonta(j,agora){
  if(!j.p||!['out','back'].includes(j.kind)||j.start>agora||j.end<=agora)return null
  // Missão curta também precisa cruzar o arco. Comprimir o trecho observado, sem mexer na ordem.
  const volta=j.kind==='back',cauda=colunaFiguras(j).n,total=COLUNA.n+cauda
  const vel=COLUNA_VEL*(j.action==='scout'?2.5:1)
  const dur=Math.min(total/vel*1000,j.end-j.start)
  const t=volta?j.end-agora:agora-j.start
  if(t>dur)return null
  const d=total*t/dur
  return volta?d-cauda:d
}
function colunaEvento(){
  if(low)return null
  const agora=realTime();let v=null
  for(const j of s.jobs){const d=j.p?colunaPonta(j,agora):null;if(d===null)continue;const volta=j.kind==='back',n=colunaFiguras(j).n;if(volta?d<300:d<n+90)v={id:j.id+(volta?'v':'i'),sai:!volta,perto:volta?d<130:d<n+40,vitoria:volta&&marchaEstado(j)==='vitoria'}}
  return v
}
function colunasVivas(atores){
  if(low)return
  const agora=realTime(),cor=tropaCor(s)
  for(const j of s.jobs){
    if(!j.p)continue
    const ponta=colunaPonta(j,agora);if(ponta===null)continue
    const volta=j.kind==='back'
    for(const f of colunaFiguras(j).l){
      const dist=volta?ponta+f.lon:ponta-f.lon;if(dist<0||dist>COLUNA.n)continue
      const p=trilhaEm(COLUNA,dist),dir=volta?(p.dir+4)&7:p.dir,s_=COLUNA.s[p.i],l=Math.hypot(s_.dx,s_.dy),x=p.x-s_.dy/l*f.lat*5,y=p.y+s_.dx/l*f.lat*3.4
      // Curva: o corpo gira pelo rumo do meio em vez de saltar de uma direção para a outra.
      const antes=trilhaEm(COLUNA,dist-9),depois=trilhaEm(COLUNA,dist+9),meio=antes.i!==depois.i?viraPara(antes.dir,depois.dir):p.dir,acao=f.tipo==='batedor'?'galope':'andar',d=tropaDados(f.tipo,acao);if(!d)continue
      gentePinta(atores,f.tipo,acao,volta?(meio+4)&7:meio,passoMs(d,volta?COLUNA.n*2-dist:dist)+f.lon*7,x,y,p.d+f.lat*.05,{cor,sombra:f.tipo==='pcav'||f.tipo==='batedor'?22:/carroca|catapulta/.test(f.tipo)?30:9,k:/carroca/.test(f.tipo)?.80:1})
    }
  }
}

// ---------- guardas, rondas, carroças e serviço ----------
// Rumo de cada posto: olha para onde a passagem que guarda se abre.
const POSTO_RUMO=[1,3,1,3,1,1,1,1,1,1,3,1,1,3]
// Chão ainda coberto pela névoa: ninguém monta guarda, conversa ou puxa carroça lá dentro. A coluna em marcha passa, porque precisa sair.
const naNevoa=(x,y)=>typeof nevoaEm==='function'&&nevoaEm(x,y)>0
const nevoaMemo={chave:'',v:new Map()}
function semNevoa(id,pontos){
  const k=typeof nevoaRegioes==='function'?nevoaRegioes().join():'';if(!k)return true
  if(nevoaMemo.chave!==k){nevoaMemo.chave=k;nevoaMemo.v.clear()}
  let v=nevoaMemo.v.get(id);if(v===undefined){v=!pontos.some(([x,y])=>naNevoa(x,y));if([...k.split(',')].every(r=>nevoaAlfa(+r)))nevoaMemo.v.set(id,v)}return v
}
function guardasVivos(atores,t){
  const cor=tropaCor(s)
  CITY_GUARDS.forEach(([u,v,h],n)=>{const [x,y]=parcelPoint(u,v,h);if(!etapaTem('guardas',n)||!semNevoa('g'+n,[[x,y]]))return;if(gentePinta(atores,'gua','parado',((POSTO_RUMO[n]??1)+(!low&&localStorage.fxr!=='1'&&(t+n*7137)%(16700+817*n)<2600?1:0))%8,low?0:t*(.75+.3*fase(n))+fase(n+5)*2500,x,y,u+v,{cor}))vozAlguem('g'+n,'guarda',x,y,{parado:true,grupo:'posto'+(n>>1)})})
  // Rondas da muralha desde o começo; duplas na praça e na avenida quando há tropa para isso.
  const duplas=sum(s.army)>=30
  PATROL_ROUTES.forEach((rota,n)=>{
    if(n>5&&!duplas||!etapaTem('rondas',n)||!semNevoa('r'+n,rota))return
    const tr=trilhaDe('ronda'+n,rota),d=tropaDados('gua','andar');if(!d)return
    for(let k=0;k<(n>5&&n<8?2:1);k++){
      const vel=16+4*fase(n),p=rondaPose(tr,(low?0:t/1000)+400*fase(n)-k*.05,vel,3+fase(n+7)*3),x=p.x+(k?7:0),y=p.y+(k?3.5:0)
      gentePinta(atores,'gua',p.anda?'andar':'parado',p.dir,p.anda?passoMs(d,p.dist)+k*420:t+k*900,x,y,p.d+(k?.18:0),{cor});vozAlguem('r'+n+'_'+k,n<6?'sentinela':'guarda',x,y,{parado:!p.anda,grupo:n>5?'ronda'+n:''})
    }
  })
}
function carrocasVivas(atores,t){
  if(low)return
  cartRoutes.slice(0,animaNivel()>1?4:2).forEach((pontos,k)=>{
    const tr=trilhaDe('carro'+k+pontos.length+pontos.at(-1)[0],pontos),p=rondaPose(tr,t/1000+37*k,21,7),d=tropaDados('carroca_vazia','andar');if(!d)return
    // Vai vazia ao campo e volta carregada: só uma carga à vista por vez, para não abrir uma folha por recurso.
    gentePinta(atores,p.volta?'carroca_comida':'carroca_vazia','andar',p.dir,p.anda?passoMs(d,p.dist,.72):0,p.x,p.y,p.d,{k:.72,sombra:30});vozAlguem('v'+k,'carroceiro',p.x,p.y,{parado:!p.anda,alto:26});motionStats.carts++
  })
}
const ruaAte=i=>{const id=s.layout?.[i];if(!(id>0))return null;const l=lotPath(id),k=l.findIndex(p=>p[2]<CITY_PLAN.castelo.h);return k>=0&&l.length-k>2?l.slice(k+1):null}
function servicoVivo(atores,t){
  if(low||z<.42)return
  // Carregadores levam material até as obras em andamento e voltam de mãos vazias.
  let n=0
  for(const j of s.jobs){
    if(j.kind!=='build'||j.i===0||n>=(animaNivel()>1?3:1))continue
    const rua=ruaAte(j.i);if(!rua)continue
    const pedra=n%2,quem=pedra?'minerador':'lenhador',tr=trilhaDe('obra'+s.layout[j.i],rua.map(pathPoint)),p=rondaPose(tr,t/1000+11*n+(j.id%97),20,3),acao=p.volta?'andar':'carregar',d=tropaDados(quem,acao);n++;if(!d)continue
    gentePinta(atores,quem,acao,p.dir,p.anda?passoMs(d,p.dist):0,p.x,p.y,p.d,{cor:tropaCor(s)});vozAlguem('s'+j.id,pedra?'mineiro':'lenhador',p.x,p.y,{parado:!p.anda})
  }
  // Feridos reais: enquanto houver quem tratar, macas sobem até um hospital.
  const feridos=sum(s.hurt),tratando=s.jobs.find(j=>j.kind==='heal')
  if(!feridos&&!tratando)return
  const casas=slotsOf(3).filter(i=>s.levels[i]>0&&s.layout?.[i]>0)
  // Cada rota mantém seu próprio ciclo, sem trocar de hospital no meio da rua.
  const filas=feridos>300&&animaNivel()>1?2:1
  for(const casa of casas.slice(0,filas)){
    const rua=ruaAte(casa);if(!rua)continue
    if(!feridos){
      const tr=trilhaDe('ferido'+s.layout[casa],rua.map(pathPoint)),p=rondaPose(tr,t/1000+(tratando.id%31),19,6),f=p.volta?'andar':'carregar',d=tropaDados('lenhador',f)
      if(d)gentePinta(atores,'lenhador',f,p.dir,p.anda?passoMs(d,p.dist):0,p.x,p.y,p.d,{cor:tropaCor(s)})
      continue
    }
    const tr=trilhaDe('ferido'+s.layout[casa],rua.map(pathPoint)),vel=15,ciclo=tr.n/vel+(feridos>300?12:26),q=(t/1000+casas.indexOf(casa)*17)%ciclo,l=[['maca',0],...(feridos>40?[['ferido',34]]:[]),...(feridos>300?[['ferido',56]]:[])]
    for(const [f,lon] of l){const dist=q*vel-lon,d=tropaDados(f,'andar');if(!d||dist<0||dist>=tr.n)continue;const p=trilhaEm(tr,dist);gentePinta(atores,f,'andar',p.dir,passoMs(d,dist)+lon*9,p.x,p.y,p.d,{cor:tropaCor(s),sombra:f==='maca'?18:9})}
  }
}
// Conversas em cantos da praça e das ruas largas: lugares conferidos contra lotes, fontes e estátuas (patio-test).
const CONVERSAS=[[-3.75,.55,112,2],[1.55,-1.95,112,3],[-7.55,1.55,112,2],[-2.6,-7.35,112,3],[9.9,1.15,0,2],[12.5,1.1,0,3],[9.4,-1.4,0,2]],CONVERSA_ETAPA=[1,3,5,7]
const CONVERSA_LUGAR=[[0,0],[.42,-.40],[.46,.18]]
function conversasVivas(atores,t){
  if(z<.42)return
  CONVERSAS.slice(0,CONVERSA_ETAPA[cityStage()]).forEach(([u,v,h,n],g_)=>{for(let k=0;k<n;k++){
    const [a,b]=CONVERSA_LUGAR[k],[x,y]=parcelPoint(u+a,v+b,h);if(!onCamera(x,y,32)||!semNevoa('c'+g_+'_'+k,[[x,y]]))continue
    const fala=Math.floor(t/2600+g_*1.7)%n===k,quadro=low?12:fala?13+Math.floor(t/520+k)%3:12,d=u+a+v+b
    const arte=populationArt[(g_*2+k*3)%4];atores.push({s:d,pinta:()=>spriteActor(arte,x,y,32,k>0,k,quadro,d)});motionStats.gente++;vozAlguem('p'+g_+'_'+k,moradorOficio(arte,g_*37+k*11),x,y,{sexo:arte==='pop_camponesa'?'f':'m',parado:true,grupo:'praca'+g_})
  }})
  // Soldados de folga junto aos quartéis que têm gente da arma.
  let n=0
  schools.forEach((i,u)=>{
    if(u>2||n>=(low?1:3)||!s.levels[i]||!s.army[u]||s.jobs.some(j=>j.kind==='build'&&j.i===i))return
    const id=s.layout?.[i],l=cityLot(id);if(!l)return
    n++;const m=l.n/2,[cx,cy]=lotCenter(id);[[1.93,1.18,7],[1.93,.84,3]].forEach(([a,b,dir],k)=>{const x=cx+(a-b)*cellX*m,y=cy-2*cellY*m+(a+b)*cellY*m,f=['pinf','parq','pinf'][u];gentePinta(atores,f,'parado',dir,low?0:t*.8+k*1700,x,y,l.u+l.v+l.n*.95+k*.02,{cor:tropaCor(s)});vozAlguem('q'+i+'_'+k,'soldado',x,y,{parado:true,grupo:'folga'+i})})
  })
}
function cidadeGente(atores){
  motionStats.gente=0;const t=time
  if(typeof animaDados==='undefined'||!animaDados.unidades?.gua)return
  guardasVivos(atores,t);carrocasVivas(atores,t);colunasVivas(atores);servicoVivo(atores,t);conversasVivas(atores,t);patioCenaVive(atores,t)
  if(t-patio.faxina>12000||!patio.faxina){patio.faxina=t;animaLimpa()}
}

// ---------- toque e painel ----------
function patioToque(sx,sy){
  if(world||placement||!s)return null
  const [x,y]=worldPoint(sx,sy),c=patio.toque;if(c&&Math.abs(x-c[0])<13&&y<c[1]+5&&y>c[1]-34)return patioUI
  const a=x/cellX,b=(y+PATIO_H)/cellY;return patioDentro((a+b)/2,(b-a)/2)?patioUI:null
}
function patioUI(){show(patioPainel,true,'patioUI')}
function patioPainel(){
  const marchas=s.jobs.filter(j=>j.p),fora=[0,1,2,3].map(u=>sum(marchas.map(j=>j.a?.[u]||0))),treino=s.jobs.filter(j=>j.kind==='train'),cura=s.jobs.find(j=>j.kind==='heal'),casa=sum(s.army),q=patioFiguras(s.army)
  const nome=s.perfil?.nome||'Comandante',arma=['Infantaria','Arqueiros','Cavalaria','Engenhos de cerco']
  return ['Pátio das armas',
    '<p class="pt-fala">'+(casa?(casa<250?'Um destacamento em forma, à espera de ordens de ':casa<1200?'Um batalhão em forma, à espera de ordens de ':'O exército está em forma, à espera de ordens de ')+'<b>'+esc(nome)+'</b>.':'O pátio está vazio. '+(sum(fora)?'Toda a tropa está em marcha.':'Treine soldados para formar a guarda da cidade.'))+'</p>'+
    '<div class="stat-strip quatro"><div><small>Na cidade</small><b>'+fmtNumero(casa)+'</b></div><div><small>Em marcha</small><b>'+fmtNumero(sum(fora))+'</b></div><div><small>Feridos</small><b>'+fmtNumero(sum(s.hurt)+sum(cura?.a||zero()))+'</b></div><div><small>Poder militar</small><b>'+fmtNumero(perfilPoder(s).militar)+'</b></div></div>'+
    '<h3 class="subheading">Tropa por arma</h3><div class="pt-armas">'+arma.map((n,u)=>'<div class="pt-arma'+(s.army[u]||fora[u]||s.hurt[u]?'':' vazia')+'">'+portrait(soldiers[u],'pt-arte')+'<div><b>'+n+'</b><small>'+fmtNumero(s.army[u])+' na cidade'+(fora[u]?' · '+fmtNumero(fora[u])+' em marcha':'')+(s.hurt[u]?' · '+fmtNumero(s.hurt[u])+' feridos':'')+'</small></div></div>').join('')+'</div>'+
    '<h3 class="subheading">Em treinamento</h3>'+(treino.length?treino.map(j=>'<div class="mi-cartao">'+portrait(soldiers[j.i],'pt-arte')+'<div class="mi-texto"><b>'+fmtNumero(sum(j.a||zero())||j.n||0)+' · '+arma[j.i]+'</b><small>Termina em <span data-clock="'+j.end+'">'+secs(j.end-s.t)+'</span></small></div><div class="mi-acao"><button type="button" onclick="job('+j.id+')">Ver</button></div></div>').join(''):'<p class="pt-nada">Nenhuma turma em treino.</p>')+
    (marchas.length?btn('Ver marchas · '+marchas.length,'marchasUI()'):'')+
    go('Ir ao quartel',"irPara('treinar')")+btn(sum(s.hurt)?'Hospital · '+fmtNumero(sum(s.hurt))+' a tratar':'Hospital',"irPara('hospital')")]
}

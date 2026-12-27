// Pátio militar: quantas figuras, de que arma, onde ficam, e as contas de passo e direção. Roda sem navegador.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(f,'utf8'),dados=JSON.parse(read('assets/unidades/unidades.json')).folhas
const c=vm.createContext({assert,console,structuredClone,textures:new Map(),performance,ANIMA_DADOS:{unidades:dados,criaturas:{},efeitos:{},covis:{}}})
const corte=(f,a,b)=>{const t=read(f),i=t.indexOf(a),j=t.indexOf(b,i);assert(i>=0&&j>i,f+': '+a);return t.slice(i,j)}
vm.runInContext(read('core.js')+`
let s=pioneerWorld(1e12),world=0,z=1.1,dpr=2,time=0,low=false,W=390,H=840,cams=[[-120,-300,1],[0,0,1]],graphicMode='high',nivel=2,desenhos=[],depthKey='a',confirmedAt=0
const animaDados=ANIMA_DADOS,TROPA_K=.62,motionStats={},perfTempo={t:1e12},cityStage=()=>3,etapaTem=()=>true,realTime=()=>s.t,mod1=n=>((n%1)+1)%1,fase=n=>mod1(n*.61803398875+.13)
const falantes=[],vozAlguem=(k,p,x,y,o)=>{assert(Number.isFinite(x)&&Number.isFinite(y),k);falantes.push(k)};const onCamera=()=>true,hiddenPart=()=>0,drawBehind=(x,y,w,h,d,p)=>p(),oval=()=>{},animaNivel=()=>nivel,animaLimpa=()=>{},pathPoint=p=>[...parcelPoint(p[0],p[1],p[2]),p[0]+p[1]]
const tropaDados=(f,a)=>animaDados.unidades[f]?.[a],tropaCor=()=>'#123456',tropaPorte=n=>n<=0?'':n<=300?'p':n<=2500?'m':'g',spriteActor=()=>{},populationArt=['a','b','c','d'],cartRoutes=[]
const tropaPinta=(folha,acao,dir,ms,x,y)=>{const f=animaDados.unidades[folha][acao];assert(Number.isFinite(ms)&&Number.isFinite(x)&&Number.isFinite(y),folha+' sem lugar');assert(dir>=0&&dir<8);desenhos.push({folha,acao,dir,q:((Math.floor(ms/f.ms)%f.quadros)+f.quadros)%f.quadros,x,y})}
`+corte('ambience.js','function crowdHash(','function crowdAllocation(')+corte('cidade.js','const CITY_GUARDS=','function activity()')+corte('tropas-mapa.js','const tropaDir=','// Cores do reino')+corte('tropas-mapa.js','const tropaContagem=','const marchaMemo=')+read('patio.js'),c)
vm.runInContext(`
// 1. Faixas pedidas: vazio, 4–8, 9–16, 17–28, 29–40, até 60; cresce sempre e nunca passa da tropa.
assert.equal(patioConta(0),0);let antes=0
for(let n=1;n<=40000;n=n<60?n+1:Math.ceil(n*1.07)){const v=patioConta(n);assert(v>=antes&&v<=n&&v<=60,'conta '+n);antes=v}
for(const [n,a,b] of [[30,4,8],[249,4,8],[250,9,16],[1199,9,16],[1200,17,28],[3999,17,28],[4000,29,40],[11999,29,40],[12000,41,60],[90000,41,60]])assert(patioConta(n)>=a&&patioConta(n)<=b,n+' soldados deram '+patioConta(n))
// 2. Composição e lugares, em toda a economia do jogo e nas três qualidades.
let casos=0,maior=0
const misturas=[[1,0,0,0],[0,1,0,0],[0,0,1,0],[.6,.4,0,0],[.4,.3,.3,0],[.2,.2,.5,.1],[.34,.33,.33,0],[0,.5,.5,0],[.05,.9,.05,0],[0,0,0,1]]
for(const total of [1,2,3,5,9,40,120,249,250,700,1200,2600,4000,7000,12000,20000,27320,90000])for(const m of misturas)for(const fator of [1,.7,.45]){
  const a=m.map(f=>Math.round(f*total)),q=patioFiguras(a,fator),l=patioLugares(q),pe=l.filter(x=>x.tipo!=='engenho');casos++
  ;['infantaria','arqueiro','cavalaria'].forEach((t,u)=>{assert(q[t]<=a[u],'mais '+t+' que soldados');assert(!a[u]||q[t]>=1||sum(a.slice(0,3))<3,t+' presente sem figura '+a);assert(a[u]||!q[t],t+' sem tropa')})
  assert.equal(pe.length,q.infantaria+q.arqueiro+q.cavalaria+q.estandarte+q.oficial,'alguém ficou sem lugar: '+a+' x'+fator+' '+JSON.stringify(q)+' '+pe.length)
  assert(!pe.length===!sum(a.slice(0,3)));maior=Math.max(maior,pe.length)
  for(const x of l){assert(patioDentro(x.u,x.v,.06),'fora do pátio '+JSON.stringify(x));assert(x.tipo==='engenho'||x.v<PATIO_LANE-.3,'em cima da passagem')}
  for(let i=0;i<pe.length;i++)for(let j=0;j<i;j++)assert(Math.hypot(pe[i].u-pe[j].u,pe[i].v-pe[j].v)>.26,'dois no mesmo lugar '+a)
}
assert(maior>=52&&maior<=60,'maior formação '+maior)
// 3. Muda com a tropa de verdade: sai, volta, sem saltos e sem deixar ninguém parado no caminho.
s.army=[900,500,200,0];const atores=[];const roda=(ini,seg)=>{for(let t=ini;t<ini+seg*1000;t+=33){time=t;desenhos=[];atores.length=0;patioCenaVive(atores,t);for(const a of atores)a.pinta()}return ini+seg*1000}
let t=roda(1000,3);const cheio=patio.gente.length;assert(cheio>=17);const antesP=new Map(patio.gente.map(p=>[p,[p.u,p.v]]))
s.army=[100,50,0,0];t=roda(t,.2);assert(patio.saem.length>0&&patio.gente.length<cheio,'a saída não apareceu');for(const p of patio.saem)assert(Math.hypot(p.u-antesP.get(p)[0],p.v-antesP.get(p)[1])<.4,'saiu aos saltos')
t=roda(t,40);assert.equal(patio.saem.length,0);s.army=[900,500,200,0];t=roda(t,.2);assert(patio.gente.some(p=>p.caminho.length),'a volta não apareceu');t=roda(t,60)
let ult=new Map(),inspecao=0,treino=0,ordens=0,viradas=0
for(let k=0;k<PATIO_CICLO*30;k++){t+=33;const era=patio.com&&{...patio.com};roda(t,.02)
  for(const p of [...patio.gente,patio.com]){const u=ult.get(p);if(u){assert(Math.hypot(p.u-u[0],p.v-u[1])<.09,'salto de posição');const g=Math.abs(((p.dir-u[2]+12)&7)-4);assert(g<=1,'giro instantâneo')}ult.set(p,[p.u,p.v,p.dir]);assert(patioDentro(p.u,p.v,.08),'andou para fora')}
  if(patio.com.anda&&era){const du=patio.com.u-era.u,dv=patio.com.v-era.v;if(Math.hypot(du,dv)>.004){const d=tropaDir((du-dv)*cellX,(du+dv)*cellY),e=Math.abs(((d-patio.com.dir+12)&7)-4);assert(e<=1,'comandante anda de costas');viradas++}}
  inspecao+=desenhos.some(d=>d.acao==='continencia');treino+=desenhos.some(d=>d.acao==='treino');ordens+=desenhos.some(d=>d.acao==='ordem')}
assert(inspecao&&treino&&ordens&&viradas,'cena que não aconteceu '+[inspecao,treino,ordens,viradas])
// 4. Sem tropa o pátio fica vazio, só com o comandante; parado no modo de movimento reduzido.
s.army=[0,0,0,0];t=roda(t,40);assert.equal(desenhos.length,1);assert(desenhos[0].folha.startsWith('com_'))
s.army=[4000,2000,800,20];low=true;t=roda(t+5000,.1);const parado=JSON.stringify(desenhos);t=roda(t,2);assert.equal(JSON.stringify(desenhos),parado);assert(desenhos.length>=10&&desenhos.length<=20,'representantes '+desenhos.length);low=false
// 5. O corpo é o do personagem escolhido, com ou sem foto; toda figura do cadastro tem as três folhas.
// Retrato de elmo da loja (0.71) não tem corpo próprio: vale o do personagem escolhido, homem ou mulher.
for(const r of PERFIL.retratos.filter(r=>r.personagem==='x'))for(const [q,corpo] of [['m','com_governador'],['f','com_alda']]){s.perfil.personagem=q;s.perfil.retrato=r.id;assert.equal(comandanteFolha(),corpo)}
assert.equal(PERFIL.retratos.filter(r=>r.personagem==='x').length,4)
for(const r of PERFIL.retratos.filter(r=>r.personagem!=='x')){s.perfil.retrato=r.id;assert.equal(comandanteFolha(),'com_'+r.id,'sem corpo: '+r.id);for(const a of ['parado','andar','ordem'])assert(tropaDados('com_'+r.id,a),r.id+' '+a)}
s.perfil.retrato='velhorei';s.perfil.foto={arte:'data:image/webp;base64,AAAA'};assert.equal(comandanteFolha(),'com_velhorei')
// 6. Rondas e ruas: o rumo desenhado é o do deslocamento, na ida e na volta, e as pernas acompanham o chão.
let passos=0
for(const [n,rota] of PATROL_ROUTES.entries()){const tr=trilhaDe('x'+n,rota);let a=rondaPose(tr,0,20,4);for(let q=.05;q<260;q+=.05){const b=rondaPose(tr,q,20,4),dx=b.x-a.x,dy=b.y-a.y;if(a.anda&&b.anda&&a.volta===b.volta&&a.i===b.i&&Math.hypot(dx,dy)>.05){assert.equal(tropaDir(dx,dy),b.dir,'ronda '+n+' anda de costas');assert(Math.abs(b.dist-a.dist-chao(dx,dy))<.02,'pé desliza');passos++}assert(Math.hypot(dx,dy)<3,'ronda salta');a=b}}
assert(passos>5000)
// 7. Coluna: sai do pátio na ida e chega a ele na volta, na direção certa e com a carga certa.
s.army=[100,0,0,0];const ida={id:9,kind:'out',action:'gather',p:[1,1],a:[600,300,100,0],loot:[0,0,0,0],start:s.t,end:s.t+600000};s.jobs=[ida]
const corre=(j,seg)=>{s.t+=seg*1000;desenhos=[];const l=[];colunasVivas(l);l.forEach(a=>a.pinta());return desenhos}
let p0=corre(ida,12).slice(),p1=corre(ida,1).slice();assert(p0.length>=3&&p1[0].x>p0[0].x&&[0,1,2].includes(p1[0].dir),'saída ao contrário')
assert(corre(ida,300).length===0,'coluna esquecida na rua')
const volta={...ida,kind:'back',start:s.t,end:s.t+30000,loot:[0,0,5000,0],wounds:[5,0,0,0],original:[600,300,100,0]};s.jobs=[volta]
p0=corre(volta,2).slice();p1=corre(volta,1).slice();assert(p1[0].x<p0[0].x&&[4,5,6].includes(p1[0].dir),'volta ao contrário');for(let k=0;k<20;k++)corre(volta,1);assert(desenhos.some(d=>d.folha==='carroca_pedra')&&desenhos.some(d=>d.folha==='maca'))
// 8. Conversas e postos longe de lotes, fonte e estátuas.
const livre=(u,v)=>CITY_LOTS.every(l=>u<l.u-.05||v<l.v-.05||u>l.u+l.n+.05||v>l.v+l.n+.05)&&Math.hypot(u-CITY_PLAN.fonte.u,v-CITY_PLAN.fonte.v)>CITY_PLAN.fonte.r+.2
for(const [u,v,h,n] of CONVERSAS)for(let k=0;k<n;k++)assert(livre(u+CONVERSA_LUGAR[k][0],v+CONVERSA_LUGAR[k][1]),'conversa dentro de prédio '+u+','+v)
globalThis.resumo=[casos,maior,cheio,inspecao,treino]
`,c)
console.log('Pátio: '+c.resumo[0]+' composições dentro do pátio, até '+c.resumo[1]+' figuras; inspeção, treino, saída, retorno, 24 personagens e rondas no rumo certo OK')

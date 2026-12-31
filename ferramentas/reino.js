// Simulação sem tela de um reino com N jogadores, usando o MESMO motor, comandos e regras do jogo.
// Cada jogador é um estado completo; um evento só carrega o ator e o alvo (nada percorre o reino inteiro),
// que é o modelo de processamento por eventos previsto para o servidor.
// Uso: node compile-core.cjs && N=500 DIAS=90 SEMENTE=1 node ferramentas/reino.cjs
// Alianças organizadas: grupos de 20 que não se atacam e doam para os bônus comuns (60% dos não iniciantes).
// Limites: não simula diplomacia entre alianças, reforços entre jogadores, capital, rede ou concorrência real.
{
const N=+process.env.N||100,DIAS=+process.env.DIAS||30,SEMENTE=+process.env.SEMENTE||1
const DIA=86400000,T0=Date.UTC(2027,0,1)
let semente=SEMENTE*7919+13
const rnd=()=>(semente=(semente*48271)%2147483647)/2147483647
// papel = personalidade de administração do motor (0 mercador, 1 guardião, 2 conquistador, 3 saqueador)
const PERFIS=[
  {id:'iniciante',peso:14,sessoes:3,papel:0,irregular:.5},
  {id:'casual',peso:22,sessoes:2,papel:0},
  {id:'ativo',peso:14,sessoes:8,papel:2},
  {id:'muito_ativo',peso:6,sessoes:24,papel:2},
  {id:'economico',peso:8,sessoes:6,papel:0},
  {id:'militar',peso:8,sessoes:6,papel:2},
  {id:'defensivo',peso:7,sessoes:5,papel:1},
  {id:'coletor',peso:5,sessoes:8,papel:0,coleta:true},
  {id:'pesquisador',peso:4,sessoes:6,papel:0,pesquisa:true},
  {id:'agressivo',peso:6,sessoes:8,papel:3,saqueia:true},
  {id:'retorna',peso:4,sessoes:5,papel:0,ausente:[10,40]},
  {id:'acelerador',peso:2,sessoes:8,papel:2,acelera:true},
]
const total=PERFIS.reduce((a,p)=>a+p.peso,0)
const sortear=()=>{let x=rnd()*total;for(const p of PERFIS)if((x-=p.peso)<=0)return p;return PERFIS[0]}
// Reino povoado a partir do centro, com cidades a poucos quarteirões umas das outras (densidade constante):
// assim há vizinhos, disputa por pontos e saques em qualquer tamanho de reino.
const PASSO=6,vagas=[]
for(let x=3;x<size-3;x+=PASSO)for(let y=3;y<size-3;y+=PASSO)if(!capitalDistrict([x,y]))vagas.push([x,y])
if(vagas.length<N)throw Error('mapa sem vagas: '+vagas.length+' para '+N)
vagas.sort((a,b)=>Math.hypot(a[0]-size/2,a[1]-size/2)-Math.hypot(b[0]-size/2,b[1]-size/2))
vagas.length=N
for(let i=vagas.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[vagas[i],vagas[j]]=[vagas[j],vagas[i]]}
const BALDE=24,grade=new Map(),chave=p=>Math.floor(p[0]/BALDE)+':'+Math.floor(p[1]/BALDE)
const mundo={used:{},veins:{},alliances:{next:2,list:{}}}
const TAMANHO_ALIANCA=20
let organizados=0
function alistar(b,perfil){
  b.alliances=mundo.alliances
  if(process.env.SEM_ALIANCA||perfil.id==='iniciante'||rnd()>=.6)return
  const id=2+Math.floor(organizados++/TAMANHO_ALIANCA)
  mundo.alliances.list[id]??={id,name:'Liga '+id,tag:'L'+id,open:true,created:T0,leader:-1,officers:[],requests:[],invites:[],diplomacy:{},history:[],points:[0,0,0]}
  b.region.clan=id
}
const J=[],heap=[]
const empurra=(t,i)=>{heap.push([t,i]);let k=heap.length-1;while(k){const p=(k-1)>>1;if(heap[p][0]<=heap[k][0])break;[heap[p],heap[k]]=[heap[k],heap[p]];k=p}}
const retira=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let k=0;for(;;){let a=2*k+1,b=a+1,m=k;if(a<heap.length&&heap[a][0]<heap[m][0])m=a;if(b<heap.length&&heap[b][0]<heap[m][0])m=b;if(m===k)break;[heap[m],heap[k]]=[heap[k],heap[m]];k=m}}return top}
const cont={aceleradores:0,vitimas:{organizados:0,independentes:0},sessoes:0,eventos:0,comandos:0,recusas:{},saques:0,vitorias:0,mortos:0,saqueado:0,recuperacoes:[],falhas:[]}
function criar(i,t,coorte){
  const perfil=sortear(),b=initial(t);b.pioneer=true;b.base=vagas[i].slice();b.cup.done=true
  b.region.shield=t+3*DIA;b.used=mundo.used;b.veins=mundo.veins
  alistar(b,perfil)
  // Sem planta desenhada (como os rivais): a ocupação de terreno do castelo não entra no cálculo.
  const j={i,b,perfil,coorte,prox:t+Math.floor(rnd()*DIA/perfil.sessoes),nasceu:t,queda:null}
  J[i]=j;const c=chave(b.base);if(!grade.has(c))grade.set(c,[]);grade.get(c).push(j)
  empurra(j.prox,i)
}
const vizinhos=j=>{const [x,y]=j.b.base,out=[];for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(const o of grade.get(Math.floor(x/BALDE+dx)+':'+Math.floor(y/BALDE+dy))||[])if(o!==j&&distance(o.b.base,j.b.base)<PVP.alcance*2)out.push(o);return out}
const poderMil=b=>sum(militaryLedger(b).map((r,u)=>(r.total)*sum(TRAIN_COST[u])))
const porBase=new Map()
// Avança um jogador até "t"; a chegada de um saque carrega também o alvo (e só ele).
function avancar(j,t){
  const b=j.b
  for(;;){
    let prox=null;for(const m of b.jobs)if(m.end<=t&&(!prox||m.end<prox.end))prox=m
    if(!prox)break
    const saque=prox.kind==='out'&&prox.action==='raid'?porBase.get(String(prox.p)):null
    if(saque){
      avancar(saque,prox.end);const d=saque.b
      const antes=poderMil(d),mortosAntes=sum(b.dead)+sum(d.dead),estoque=sum(d.r)
      b.bots=[d];advance(b,prox.end,b);b.bots=[];d.mail.length=Math.min(3,d.mail.length)
      cont.mortos+=sum(b.dead)+sum(d.dead)-mortosAntes
      const perdido=Math.max(0,estoque-sum(d.r))
      if(b.mail[0]?.title==='Cidade vencida'){cont.vitimas[d.region.clan<0?'independentes':'organizados']++;cont.vitorias++;cont.saqueado+=perdido;if(!saque.queda&&antes>2000)saque.queda={t:prox.end,antes}}
    }else advance(b,prox.end,b)
  }
  if(t>b.t)advance(b,t,b)
  if(j.queda&&poderMil(b)>=j.queda.antes*.9){cont.recuperacoes.push((t-j.queda.t)/DIA);j.queda=null}
}
function tentar(j,tipo,dados){
  try{act(j.b,tipo,dados,j.b);cont.comandos++;return true}
  catch(e){cont.recusas[e.message]=(cont.recusas[e.message]||0)+1;return false}
}
function saquear(j){
  const b=j.b
  if(process.env.SEM_SAQUE)return
  if(b.levels[0]<PVP.casteloMinimo||b.jobs.some(m=>m.p)||sum(b.army)<50||!b.levels[3]||b.region.shield>b.t)return
  const a=botMarchArmy(b,PVP.parcelaSaque);let melhor=null
  const perto=vizinhos(j).filter(o=>safeUntil(o.b)<=b.t&&!newcomer(o.b,b.t)&&!allied(b,o.b))
  for(let k=0;k<Math.min(5,perto.length);k++){
    const o=perto[Math.floor(rnd()*perto.length)];avancar(o,b.t);const d=o.b
    const r=fight(a,d.army,attackSkill(b),wallBonus(d),defenseSkill(d),activeFormation(a,1),d.strategy.formation,combatKit(b),combatKit(d),d.traps)
    const saque=Math.min(cargo(b,{a}),sum(d.r.map(v=>Math.max(0,v-reserve(d)))))*lootFactor(b,d)
    if(r.win&&sum(r.left)>=sum(a)*.5&&saque>500&&(!melhor||saque>melhor.saque))melhor={o,saque}
  }
  if(!melhor)return
  b.bots=[melhor.o.b]
  if(tentar(j,'march',{p:melhor.o.b.base,a,action:'raid',formation:activeFormation(a,1),confirm:true}))cont.saques++
  b.bots=[]
}
function sessao(j,t){
  const b=j.b,p=j.perfil;cont.sessoes++
  tentar(j,'dailyItem',{});for(let k=0;k<3;k++){if(b.activity)try{claimActivity(b,false,k)}catch{};try{claimActivity(b,true,k)}catch{}}
  if(b.strategy&&p.acelera)for(const d of itemCatalog)if(d.kind==='speed'&&itemCount(b,d.id)){const m=b.jobs.find(m=>['build','tech','train','heal'].includes(m.kind)&&(!d.job||d.job===m.kind));if(m&&tentar(j,'useItem',{item:d.id,n:1,i:m.id}))cont.aceleradores++}
  if(p.pesquisa&&b.levels[8])for(let i=0;i<research.length;i++)if(tentar(j,'tech',{i}))break
  if(p.saqueia||p.id==='militar'&&rnd()<.3)saquear(j)
  try{turnBot(b,b,p.papel,true)}catch(e){cont.falhas.push(e.message)}
  if(p.coleta&&b.jobs.filter(m=>m.p).length<marchLimit(b)&&sum(b.army)>10){
    for(let r=1;r<8;r++){const q=[b.base[0]+((r*3)%9)-4,b.base[1]+((r*5)%9)-4];if(!inRealm(q))continue;const {k}=tile(q)
      if(k>=0&&k<4&&!(b.used[String(q)]>b.t)&&tentar(j,'march',{p:q,a:[Math.min(b.army[0],40*b.levels[0]),0,0,0],action:'gather'}))break}
  }
  b.mail.length=Math.min(3,b.mail.length);b.ledger=b.ledger.slice(-8)
}
function agendar(j,t){
  const p=j.perfil,dia=Math.floor((t-j.nasceu)/DIA)
  let passo=DIA/p.sessoes*(.6+rnd()*.8)
  if(p.irregular&&rnd()<p.irregular*.2)passo+=DIA*(1+rnd()*2)
  if(p.ausente&&dia>=p.ausente[0]&&dia<p.ausente[1])passo=(p.ausente[1]-dia)*DIA
  j.prox=t+Math.floor(passo)
}
// Fluxo por motivo e por recurso: toda entrada e saída passa por book().
const fluxo={},porOrigem={},_book=book
book=function(s,d,causa,custo){
  if(typeof origemFluxo==='function'){
    const grupo=porOrigem[origemFluxo(s)]??={}
    const linha=grupo[causa]??=[0,0,0,0]
    d.forEach((v,k)=>linha[k]+=v)
  }
  const f=fluxo[causa]||(fluxo[causa]=[0,0,0,0]);_book(s,d,causa,custo);for(let k=0;k<4;k++)f[k]+=d[k]}
function porNivel(){const faixas={};for(const j of J){const l=j.b.levels[0],k=l<=8?'01-08':l<=16?'09-16':l<=25?'17-25':l<=30?'26-30':'31+';(faixas[k]||(faixas[k]=[])).push(j)}
  return Object.fromEntries(Object.entries(faixas).map(([k,g])=>[k,{n:g.length,estoqueMediano:[0,1,2,3].map(r=>q(g.map(j=>j.b.r[r]).sort((a,b)=>a-b),.5)),producaoDia:[0,1,2,3].map(r=>Math.round(g.reduce((a,j)=>a+rate(j.b,r)*24,0)/g.length)),
    academia:q(g.map(j=>j.b.levels[8]).sort((a,b)=>a-b),.5),
    // Por que as filas param: recurso que falta para a próxima obra e para a próxima pesquisa.
    obraTrava:g.reduce((o,j)=>{if(j.b.jobs.some(m=>m.kind==='build'))return o;const h=nextInvestment(j.b);const f=!h?'nada':h.inProgress?'emObra':h.d.req.length?'requisito':[0,1,2,3].filter(r=>h.d.cost[r]>j.b.r[r]).map(r=>'MCPF'[r]).join('')||'podia';o[f]=(o[f]||0)+1;return o},{}),
    pesquisaTrava:g.reduce((o,j)=>{if(j.b.jobs.some(m=>m.kind==='tech'))return o;const i=nextResearch(j.b,j.perfil.papel);const c=i<0?null:techPlan(j.b,i).cost;const f=!c?'nadaNoPlano':[0,1,2,3].filter(r=>c[r]>j.b.r[r]).map(r=>'MCPF'[r]).join('')||'podia';o[f]=(o[f]||0)+1;return o},{}),
    proximaObra:g.map(j=>nextInvestment(j.b)).filter(h=>h&&!h.inProgress).slice(0,3).map(h=>[names[h.i],h.d.cost,h.d.req.length]),tech:q(g.map(j=>sum(j.b.tech)).sort((a,b)=>a-b),.5),maestria:q(g.map(j=>sum(j.b.tech.slice(10))).sort((a,b)=>a-b),.5),filasOciosas:+(g.filter(j=>!j.b.jobs.some(m=>m.kind==='build')).length/g.length).toFixed(2),pesquisaOciosa:+(g.filter(j=>!j.b.jobs.some(m=>m.kind==='tech')).length/g.length).toFixed(2)}]))}
const q=(a,p)=>a.length?a[Math.min(a.length-1,Math.floor(p*a.length))]:0
const gini=a=>{const s=a.slice().sort((x,y)=>x-y),tot=sum(s);if(!tot)return 0;let ac=0;for(let i=0;i<s.length;i++)ac+=(2*(i+1)-s.length-1)*s[i];return +(ac/(s.length*tot)).toFixed(3)}
const fotos=[]
function foto(dia,t){
  for(const j of J){avancar(j,t)}
  const ord=f=>J.map(f).sort((x,y)=>x-y),cast=ord(j=>j.b.levels[0]),ex=ord(j=>sum(militaryLedger(j.b).map(r=>r.total))),rec=ord(j=>sum(j.b.r)),forca=J.map(j=>poderMil(j.b)+sum(j.b.r))
  const topo=Math.max(1,Math.floor(J.length*.1)),rank=J.slice().sort((a,b)=>b.b.levels[0]-a.b.levels[0]||poderMil(b.b)-poderMil(a.b))
  const perfis={};for(const p of PERFIS){const g=J.filter(j=>j.perfil===p);if(!g.length)continue
    perfis[p.id]={n:g.length,castelo:q(g.map(j=>j.b.levels[0]).sort((x,y)=>x-y),.5),exercito:q(g.map(j=>sum(militaryLedger(j.b).map(r=>r.total))).sort((x,y)=>x-y),.5),noTopo:rank.slice(0,topo).filter(j=>j.perfil===p).length}}
  const prod=[0,1,2,3].map(k=>Math.round(J.reduce((a,j)=>a+rate(j.b,k),0)/J.length))
  fotos.push({dia,jogadores:J.length,castelo:[q(cast,.1),q(cast,.5),q(cast,.9),cast.at(-1)],exercito:[q(ex,.1),q(ex,.5),q(ex,.9)],recursos:[q(rec,.1),q(rec,.5),q(rec,.9)],
    recursoMedio:Math.round(sum(rec)/rec.length),producaoHoraMedia:prod,consumoComidaMedio:Math.round(J.reduce((a,j)=>a+upkeepPerHour(j.b),0)/J.length),
    giniRiqueza:gini(forca),top10:+(forca.slice().sort((a,b)=>b-a).slice(0,topo).reduce((a,v)=>a+v,0)/sum(forca)).toFixed(3),
    saques:cont.saques,vitorias:cont.vitorias,
    // Decomposição da riqueza: de onde vem a desigualdade.
    giniRecursos:gini(J.map(j=>sum(j.b.r))),giniMilitar:gini(J.map(j=>poderMil(j.b))),
    riqueza:[.1,.25,.5,.75,.9,.99].map(p=>Math.round(q(forca.slice().sort((a,b)=>a-b),p))),
    riquezaPerfil:Object.fromEntries(PERFIS.map(p=>{const g=J.filter(j=>j.perfil===p);return g.length?[p.id,{recursos:Math.round(q(g.map(j=>sum(j.b.r)).sort((a,b)=>a-b),.5)),exercito:Math.round(q(g.map(j=>poderMil(j.b)).sort((a,b)=>a-b),.5)),n:g.length}]:null}).filter(Boolean)),
    riquezaCastelo:Object.entries(J.reduce((o,j)=>{const k=Math.floor(j.b.levels[0]/5)*5;(o[k]||(o[k]=[])).push(sum(j.b.r)+poderMil(j.b));return o},{})).map(([k,v])=>[+k,v.length,Math.round(q(v.sort((a,b)=>a-b),.5))]),
    baixos:(()=>{const corte=q(forca.slice().sort((a,b)=>a-b),.1),g=J.filter((j,i)=>forca[i]<=corte);return {perfis:g.reduce((o,j)=>(o[j.perfil.id]=(o[j.perfil.id]||0)+1,o),{}),novatos:g.filter(j=>j.coorte==='novato').length}})(),mortos:cont.mortos,saqueado:cont.saqueado,
    semExercito:J.filter(j=>!sum(militaryLedger(j.b).map(r=>r.total))&&j.b.levels[0]>=5).length,
    pontosColetaEsgotados:Object.keys(mundo.veins).length,
    equipados:+(J.filter(j=>Object.values(j.b.gear?.worn||{}).length).length/J.length).toFixed(2),
    pecasUsadasMedia:+(J.reduce((a,j)=>a+Object.values(j.b.gear?.worn||{}).filter(Boolean).length,0)/J.length).toFixed(2),
    materiaisMedios:+(J.reduce((a,j)=>a+[1,2,3,4,5].reduce((n,k)=>n+itemCount(j.b,'mat'+k),0),0)/J.length).toFixed(1),
    territorios:J.reduce((a,j)=>a+j.b.estates.lands.length,0),comTerritorio:+(J.filter(j=>j.b.estates.lands.length).length/J.length).toFixed(2),
    aceleradoresUsados:cont.aceleradores,vitimas:{...cont.vitimas},
    casteloOrganizados:q(J.filter(j=>j.b.region.clan>=0).map(j=>j.b.levels[0]).sort((x,y)=>x-y),.5),
    casteloIndependentes:q(J.filter(j=>j.b.region.clan<0).map(j=>j.b.levels[0]).sort((x,y)=>x-y),.5),
    organizados:J.filter(j=>j.b.region.clan>=0).length,perfis})
  for(const j of J.filter((_,i)=>i%Math.max(1,Math.floor(J.length/20))===0))if(!valid(j.b,true))cont.falhas.push('estado inválido d'+dia+' '+j.perfil.id)
}
const ini=Date.now()
const veteranos=Math.ceil(N*.9)
for(let i=0;i<veteranos;i++)criar(i,T0,'inicial')
for(const j of J)porBase.set(String(j.b.base),j)
let novatos=false
const marcos=[7,15,30,60,90,180,365].filter(d=>d<=DIAS);if(!marcos.includes(DIAS))marcos.push(DIAS)
let m=0
while(m<marcos.length){
  const limite=T0+marcos[m]*DIA
  if(!novatos&&(!heap.length||heap[0][0]>T0+30*DIA||limite<=T0+30*DIA&&marcos[m]===30)){
    // 10% dos jogadores entram no dia 30, num reino já desenvolvido.
    if(DIAS>30){novatos=true;for(let i=veteranos;i<N;i++){criar(i,T0+30*DIA,'novato');porBase.set(String(J[i].b.base),J[i])}}
  }
  if(!heap.length||heap[0][0]>limite){foto(marcos[m],limite);m++;continue}
  const [t,i]=retira(),j=J[i];cont.eventos++
  if(t!==j.prox)continue
  avancar(j,t);sessao(j,t);agendar(j,t);empurra(j.prox,i)
}
const nov=J.filter(j=>j.coorte==='novato'),vet=J.filter(j=>j.coorte==='inicial')
const med=(g,f)=>q(g.map(f).sort((x,y)=>x-y),.5)
cont.recuperacoes.sort((a,b)=>a-b)
const resumo={N,DIAS,SEMENTE,regras:RULES_VERSION,fluxo,...(typeof origemFluxo==='function'?{porOrigem}:{}),porNivel:porNivel(),fotos,
  novatos:nov.length?{dias:DIAS-30,castelo:med(nov,j=>j.b.levels[0]),casteloVeteranos:med(vet,j=>j.b.levels[0]),exercito:med(nov,j=>sum(militaryLedger(j.b).map(r=>r.total))),exercitoVeteranos:med(vet,j=>sum(militaryLedger(j.b).map(r=>r.total)))}:null,
  recuperacaoDias:{n:cont.recuperacoes.length,mediana:+q(cont.recuperacoes,.5).toFixed(1),p90:+q(cont.recuperacoes,.9).toFixed(1),aindaSemRecuperar:J.filter(j=>j.queda).length},
  comandos:cont.comandos,sessoes:cont.sessoes,recusas:cont.recusas,falhas:cont.falhas.slice(0,10),totalFalhas:cont.falhas.length,
  processo:{segundos:+((Date.now()-ini)/1000).toFixed(1),memoriaMB:Math.round(process.memoryUsage().rss/1048576),kbPorJogador:+(JSON.stringify(J.slice(0,50).map(j=>({...j.b,used:0,veins:0,alliances:0}))).length/Math.min(50,J.length)/1024).toFixed(1)}}
console.log(JSON.stringify(resumo))
}

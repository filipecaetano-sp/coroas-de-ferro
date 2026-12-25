// Cobertura de sistemas: 13 jogadores no MESMO reino, usando os mesmos comandos do servidor local.
// Todos partem do zero (sem ferramenta administrativa). Conta comandos aceitos e recusados por sistema.
// Uso: node compile-core.cjs && cat core.js ferramentas/cobertura.js | DIAS=45 SEMENTE=1 node
{
const DIAS=+process.env.DIAS||45,SEMENTE=+process.env.SEMENTE||1,DIA=86400000,PASSO=1800000
let semente=SEMENTE*7919+13
const rnd=()=>(semente=(semente*48271)%2147483647)/2147483647
const um=a=>a.length?a[Math.floor(rnd()*a.length)]:undefined
const usos={},recusas={},estouros={}
const real=act
act=function(s,type,d,w){
  const nome=type==='march'?'march:'+d?.action:type==='useItem'?'useItem:'+itemsById[d?.item]?.kind:type
  try{real(s,type,d,w);usos[nome]=(usos[nome]||0)+1}
  catch(e){
    if(!/^[A-Z_]+$/.test(e.message))estouros[nome+' '+e.message]=(estouros[nome+' '+e.message]||0)+1
    const m=recusas[nome]||(recusas[nome]={});m[e.message]=(m[e.message]||0)+1;throw e}
}
const w=pioneerWorld(Date.UTC(2027,0,1))
delete w.layout // sem planta desenhada, como os demais: posicionar construções é tarefa de tela
const G=governors(w);G.forEach((g,i)=>{if(i){g.human=true;g.next=Number.MAX_SAFE_INTEGER}})
const t0=w.t,intervalos=[2,4,8,12]
const agentes=G.map((g,i)=>({g,i,cada:intervalos[i%4]*3600000,prox:t0+Math.floor(rnd()*3600000)}))
const tenta=(g,type,d={})=>{try{act(g,type,d,w);return true}catch{return false}}
const aliados=g=>G.filter(x=>x!==g&&allied(g,x)),inimigos=g=>G.filter(x=>x!==g&&!allied(g,x))
const casa=g=>marchSize(g),tropa=(g,f)=>{let resta=Math.floor(casa(g)*f);return g.army.map(v=>{const q=Math.min(v,resta);resta-=q;return q})}
function livreDe(g,ref,modo){for(let k=0;k<20;k++){const p=[ref[0]+Math.floor(rnd()*13)-6,ref[1]+Math.floor(rnd()*13)-6];if(!cityBlock(w,g,p,modo))return p}}
function itens(g){
  const tem=itemCatalog.filter(d=>itemCount(g,d.id)>0&&d.kind!=='material')
  for(let k=0;k<6&&tem.length;k++){
    const d=tem.splice(Math.floor(rnd()*tem.length),1)[0],dados={item:d.id,n:1}
    if(d.kind==='speed'||d.kind==='march'){const j=um(g.jobs.filter(j=>d.kind==='march'?j.kind==='out':['build','tech','train','heal'].includes(j.kind)&&(!d.job||d.job===j.kind)));if(!j)continue;dados.i=j.id}
    if(d.kind==='xp')dados.i=Math.floor(rnd()*3)
    if(d.kind==='repair'&&!g.region.breach||d.kind==='heal'&&!sum(g.hurt))continue
    if(d.kind==='shield'&&rnd()<.8||d.kind==='teleport'&&rnd()<.7)continue
    if(d.kind==='teleport'&&(d.mode==='alvo'||d.mode==='inicial')){const p=livreDe(g,um(G).base,d.mode);if(!p)continue;dados.p=p}
    tenta(g,'useItem',dados)
  }
}
let nomes=0
function alianca(g,i){
  const lista=Object.values(w.alliances?.list||{}),minha=lista.find(a=>a.id===g.region.clan),cargo=allyRole(minha,i)
  for(const a of lista)if(a.invites.includes(i))tenta(g,'allyAnswer',{n:a.id,accept:rnd()<.7?1:0})
  if(!minha){
    if(g.levels[14]&&lista.length<4&&rnd()<.3)tenta(g,'allyCreate',{name:'Liga '+(++nomes),tag:'L'+nomes})
    else if(rnd()<.5){const a=um(lista);if(a)tenta(g,'allyRequest',{n:a.id})}
    return
  }
  if(cargo>0){
    for(const k of minha.requests.slice())tenta(g,rnd()<.85?'allyAccept':'allyReject',{i:k})
    const fora=um(G.map((x,k)=>k).filter(k=>G[k].region.clan!==minha.id));if(fora!==undefined&&rnd()<.1)tenta(g,'allyInvite',{i:fora})
    const outra=um(lista.filter(a=>a!==minha))
    if(outra&&minha.pactOffers?.includes(outra.id))tenta(g,'allyDiplomacy',{n:outra.id,stance:1})
    else if(outra&&rnd()<.03)tenta(g,'allyDiplomacy',{n:outra.id,stance:um([0,1,2])})
    if(cargo===2){const m=um(members(w,minha.id).filter(k=>k!==i))
      if(m!==undefined){if(rnd()<.05)tenta(g,'allyRole',{i:m});if(rnd()<.004)tenta(g,'allyKick',{i:m});if(rnd()<.003)tenta(g,'allyTransfer',{i:m})}
      if(rnd()<.01)tenta(g,'allyOpen')}
  }else if(rnd()<.005)tenta(g,'allyLeave')
}
function guerra(g){
  const chefes=aliados(g).filter(x=>x.jobs.some(j=>j.rallyHost&&j.kind==='hold'))
  if(chefes.length&&g.levels[SALAO]){const c=um(chefes);tenta(g,'rallyJoin',{p:c.base,a:tropa(g,.6)})}
  else if(g.levels[SALAO]&&rnd()<.12){const alvo=um(inimigos(g).filter(x=>x.levels[0]>=8&&safeUntil(x)<=g.t));if(alvo)tenta(g,'rallyStart',{p:alvo.base,a:tropa(g,.5),n:um([5,10,30])})}
  if(rnd()<.02)tenta(g,'rallyCancel');if(rnd()<.02)tenta(g,'rallyLeave')
  if(rnd()<.08){const x=um(aliados(g));if(x&&sum(tropa(g,.2))>0)tenta(g,'march',{p:x.base,a:tropa(g,.2),action:'assist'})}
  if(rnd()<.2&&g.army[0]>0){const alvo=um(inimigos(g));if(alvo)tenta(g,'march',{p:alvo.base,a:[1,0,0,0],action:'scout'})}
  if(rnd()<.15){const alvo=um(inimigos(g).filter(x=>x.levels[0]>=8));if(alvo&&sum(tropa(g,.6))>50)tenta(g,'march',{p:alvo.base,a:tropa(g,.6),action:'raid',confirm:true})}
  const j=um(g.jobs.filter(j=>j.p&&j.kind==='out'));if(j&&rnd()<.03)tenta(g,'recall',{i:j.id})
}
function capitalE(g,i){
  if(!w.cup.entries.includes(i)&&clockCapital(w)<registration&&rnd()<.6)tenta(g,'signup')
  if(w.cup.entries.includes(i)&&clockCapital(w)>=registration&&sum(g.army)>100)tenta(g,'march',{p:capital,a:tropa(g,.25),action:'capital',post:um([0,0,1,2])})
  if(rnd()<.03&&g.jobs.some(j=>j.action==='capital'&&j.kind==='hold'))tenta(g,'capitalWithdraw')
  for(let role=0;role<6;role++)if(royalCanAppoint(w,i,role)&&rnd()<.05){const x=um(G);tenta(g,'royalAppoint',{i:role,p:x.base,n:1})}
}
function sessao(ag){
  const {g,i}=ag
  turnBot(w,g,i,true)
  tenta(g,'dailyItem');for(let k=0;k<3;k++){tenta(g,'claimDaily',{i:k});tenta(g,'claimWeekly',{i:k})}
  tenta(g,'claimLord');for(let k=0;k<GOALS.length;k++)if(goalState(g,k)?.pronta)tenta(g,'goal',{i:k})
  if(rnd()<.3)tenta(g,'reward')
  const obra=um(g.jobs.filter(j=>['build','tech'].includes(j.kind)));if(obra){tenta(g,'help',{i:obra.id});if(freeFinish(g,obra))tenta(g,'finish',{i:obra.id})}
  itens(g);alianca(g,i);guerra(g);capitalE(g,i)
  const fila=um(g.jobs.filter(j=>!j.p));if(fila&&rnd()<.01)tenta(g,'cancel',{i:fila.id})
  if(fila&&rnd()<.05&&g.boost>0)tenta(g,'boost',{i:fila.id})
  if(rnd()<.05)tenta(g,'collectUnit',{i:um(g.levels.map((l,k)=>l&&[1,5,6,7].includes(typeOf(k))?k:-1).filter(k=>k>=0))})
  if(sum(g.pending))tenta(g,'pending');if(rnd()<.02)tenta(g,'fav',{p:um(G).base.slice()})
  if(rnd()<.05)tenta(g,'formation',{i:Math.floor(rnd()*4)});if(rnd()<.05)tenta(g,'combine',{item:'mat'+(1+Math.floor(rnd()*4))})
  if(rnd()<.01){const n=g.gear?.worn.findIndex(Boolean);if(n>=0)tenta(g,'unequip',{i:n})}
  const amigo=um(aliados(g));if(amigo&&g.levels[MERCADO]&&rnd()<.25)tenta(g,'send',{p:amigo.base,a:[500,500,0,0]})
  if(g.region.clan>=0){tenta(g,'give',{i:Math.floor(rnd()*3)});if(rnd()<.3)tenta(g,'allianceBuy',{i:Math.floor(rnd()*allianceStore.length),n:1})}
  if(rnd()<.1)tenta(g,'support');if(!sum(g.army))tenta(g,'aid')
  for(const t of [0,1,2])if(rnd()<.2)tenta(g,'talent',{i:t})
  if(g.region.breach)tenta(g,'repair')
  if(g.estates.tributes.some(v=>v>=3600000))tenta(g,'tax')
  const terra=um(g.estates.lands);if(terra&&rnd()<.2)tenta(g,'fortify',{p:terra.p})
  for(const x of aliados(g)){const r=x.estates.requests.find(r=>r.end>w.t);if(r){tenta(g,'supply',{p:x.base,i:r.id});break}}
}
let invalidos=0,falhas=[]
for(let t=t0+PASSO;t<=t0+DIAS*DIA;t+=PASSO){
  simulate(w,t)
  // Quem se inscreveu volta para a batalha, como faria um jogador.
  for(const ag of agentes)if(w.cup.entries.includes(ag.i)&&clockCapital(w)>=registration&&!w.cup.done&&rnd()<.7)try{capitalE(ag.g,ag.i)}catch(e){falhas.push(ag.i+' capital '+e.message)}
  for(const ag of agentes)if(ag.prox<=t){
    try{sessao(ag)}catch(e){falhas.push(ag.i+' '+e.stack.split('\n').slice(0,3).join(' '))}
    ag.prox=t+Math.floor(ag.cada*(.6+rnd()*.8))
  }
  if((t-t0)%DIA===0&&!valid(w))invalidos++
}
const comandos='build relocate demolish train tech heal trap collect collectUnit cancel boost recall march fav skip reward pending aid finish goal promote specialize signup join support give help tax fortify supply pact offer talent repair useItem dailyItem claimDaily claimWeekly claimLord royalAppoint capitalWithdraw formation allianceBuy send rallyStart rallyJoin rallyCancel rallyLeave contract wish wishPaid equip unequip forge enhance salvage combine allyCreate allyRequest allyWithdraw allyLeave allyAccept allyReject allyInvite allyAnswer allyKick allyRole allyTransfer allyOpen allyDiplomacy'.split(' ')
const usados=new Set(Object.keys(usos).map(k=>k.split(':')[0]))
console.log(JSON.stringify({dias:DIAS,semente:SEMENTE,castelos:G.map(g=>g.levels[0]),usos,
  nuncaAceitos:comandos.filter(c=>!usados.has(c)),recusas,estouros,invalidos,falhas:falhas.slice(0,5),totalFalhas:falhas.length,
  disputas:w.imperialHistory.length,aliancas:Object.keys(w.alliances?.list||{}).length}))
}

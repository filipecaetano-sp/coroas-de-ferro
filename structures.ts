// Estruturas do reino: Mercado, Salão de Guerra, Taverna e Poço dos Desejos (a Ferraria fica em equipment.ts).
// Tudo é calculado pelo motor: a tela só envia comandos. Sorteios são determinísticos (cidade + dia + contador).
function mix(...n:number[]){let h=2166136261;for(const x of n){h^=x>>>0;h=Math.imul(h,16777619);h^=h>>>13;h=Math.imul(h,1540483477)}return (h^(h>>>15))>>>0}
const gameDay=(t:number)=>Math.floor(t/day)

// ---------- feitos acumulados (contratos da taverna e rankings) ----------
const FEITOS=['treino','cura','obras','pesquisa','coleta','vitorias','abates','comercio','guerra']
function rollDaily(s){
  if(!s.stats)s.stats={}
  const d=gameDay(s.t)
  if(!s.daily||s.daily.day!==d)s.daily={day:d,castle:s.levels[0],base:{...s.stats},claimed:[]}
  return s.daily
}
// Dia governado: conta uma vez por dia do jogo em que houve ordem. Só para pessoas (molduras de mérito).
function diaGovernado(w,s){
  const d=gameDay(s.t);if((s.stats?.diaVisto??-1)>=d)return
  bump(s,'dias',1);s.stats.diaVisto=d
  if(s.region.clan>=0&&allianceOf(w,s.region.clan)?.leader===governors(w).indexOf(s))bump(s,'lideranca',1)
}
function bump(s,k:string,n:number){
  if(!Number.isFinite(n)||n<=0)return
  rollDaily(s);s.stats[k]=Math.min(Number.MAX_SAFE_INTEGER,(s.stats[k]||0)+Math.floor(n))
}
function validStructures(s){
  const nat=n=>Number.isSafeInteger(n)&&n>=0, rec=o=>!!o&&typeof o==='object'&&Object.values(o).every(nat)
  if(s.stats!==undefined&&!rec(s.stats))return false
  if(s.fame!==undefined&&!validFame(s.fame))return false
  if(s.daily!==undefined&&!(nat(s.daily.day)&&nat(s.daily.castle)&&rec(s.daily.base)&&Array.isArray(s.daily.claimed)&&s.daily.claimed.every(nat)))return false
  if(s.well!==undefined&&!(nat(s.well.day)&&nat(s.well.free)&&nat(s.well.paid)&&nat(s.well.total)))return false
  const r=s.region
  if(r.trade!==undefined&&!(Array.isArray(r.trade)&&r.trade.length<=20&&r.trade.every(x=>nat(x.t)&&Array.isArray(x.v)&&x.v.length===4&&x.v.every(nat))))return false
  if(r.market!==undefined&&!rec(r.market))return false
  return true
}

// ---------- Mercado: envio de recursos entre aliados ----------
// Menor passo do mercado é 0,1 ponto percentual. Fazer uma única
// divisão inteira depois de aplicar a taxa e converter o peso do material.
const ESCALA_MERCADO=1000
function liquidarMercado(bruto,taxa,peso=1){
  const base=bruto*ESCALA_MERCADO,custo=bruto*Math.round(taxa*ESCALA_MERCADO)
  check(Number.isSafeInteger(base)&&Number.isSafeInteger(custo),'MARKET_LIMIT')
  const recebe=Math.floor((base-custo)/(peso*ESCALA_MERCADO))
  const entregue=recebe*peso*ESCALA_MERCADO
  return {recebe,parcelas:[base,entregue,custo,base-entregue-custo]}
}
function marketInfo(s){
  const m=RULES.mercado,l=s.levels[MERCADO]||0,d=gameDay(s.t),r=s.region.market
  const capacidade=m.capacidade*l*l, limite=capacidade*m.enviosPorDia
  const enviado=r&&r.sentDay===d?r.sent:0
  return {nivel:l,capacidade,taxa:Math.max(0,Math.max(m.taxaMinima,m.taxaInicial-m.taxaPorNivel*l)-estudo(s,'taxa')),limiteDia:limite,enviadoHoje:enviado,restante:Math.max(0,limite-enviado)}
}
// Troca de recursos: quanto rende, com que taxa e quanto ainda cabe hoje. A tela e o comando usam a mesma conta.
function trocaInfo(s){
  const m=RULES.mercado.troca,l=s.levels[MERCADO]||0,d=gameDay(s.t),r=s.region.market,limite=m.limitePorNivel*l*l
  return {nivel:l,taxa:Math.max(0,Math.max(m.taxaMinima,m.taxaInicial-m.taxaPorNivel*l)-estudo(s,'taxa')),limite,restante:Math.max(0,limite-(r&&r.swapDay===d?r.swap:0))}
}
function trocaPlano(s,de,para,n){
  const m=RULES.mercado.troca,i=trocaInfo(s),valor=n*m.valor[de]
  return {...i,valor,...liquidarMercado(valor,i.taxa,m.valor[para]),maximo:Math.min(s.r[de],Math.floor(i.restante/m.valor[de]))}
}
function trocar(s,de,para,n){
  check(Number.isInteger(de)&&Number.isInteger(para)&&de>=0&&de<4&&para>=0&&para<4&&de!==para&&Number.isSafeInteger(n)&&n>0,'INVALID')
  check(s.levels[MERCADO]>0,'REQUIREMENT')
  check(n<=s.r[de],'INSUFFICIENT_RESOURCES')
  const p=trocaPlano(s,de,para,n)
  check(p.valor<=p.restante,'MARKET_LIMIT')
  check(p.recebe>0,'INVALID')
  const paga=zero(),ganha=zero();paga[de]=-n;ganha[para]=p.recebe
  if(valueWatcher)valueWatcher(s,'troca',de+'-'+para,p.parcelas)
  book(s,paga,'Mercado · troca')
  s.region.market={...(s.region.market||{}),swapDay:gameDay(s.t),swap:p.limite-p.restante+p.valor}
  credit(s,ganha,'Mercado · troca');bump(s,'trocado',p.valor)
}
function receiveLimit(s){
  const d=gameDay(s.t),r=s.region.market,limite=RULES.mercado.recebimentoPorCastelo*s.levels[0]**2
  return Math.max(0,limite-(r&&r.recvDay===d?r.recv:0))
}
// region.joined guarda a carência de troca (entrada + 1 h): daí se obtém desde quando é membro.
const veteran=b=>b.t-Math.max(0,(b.region.joined||0)-3600000)>=RULES.mercado.aliancaHoras*3600000
function logTrade(s,dir,p,v,tax){s.region.trade=[...(s.region.trade||[]),{t:s.t,dir,p:p.slice(),v:v.slice(),tax}].slice(-20)}
function sendResources(w,s,p,a){
  const m=RULES.mercado,info=marketInfo(s)
  check(info.nivel>0&&s.levels[0]>=m.casteloRemetente,'REQUIREMENT')
  check(Array.isArray(a)&&a.length===4&&a.every(v=>Number.isSafeInteger(v)&&v>=0)&&sum(a)>0,'INVALID')
  const dest=town(w,p)
  check(dest&&dest!==s&&allied(s,dest),'NOT_ALLY')
  check(dest.levels[0]>=m.casteloDestino,'REQUIREMENT')
  check(veteran(s)&&veteran(dest),'NEW_ALLY')
  check(sum(a)<=info.capacidade&&sum(a)<=info.restante,'MARKET_LIMIT')
  check(a.every((v,k)=>v<=s.r[k]),'INSUFFICIENT_RESOURCES')
  const q=officers.find(x=>!s.jobs.some(j=>j.q===x))
  check(q&&s.jobs.filter(j=>j.p).length<marchLimit(s),'QUEUE_BUSY')
  const calculos=a.map(v=>liquidarMercado(v,info.taxa))
  const load=calculos.map(x=>x.recebe),tax=sum(a)-sum(load),d=gameDay(s.t),r=s.region.market||{}
  if(valueWatcher)calculos.forEach((x,k)=>{if(a[k])valueWatcher(s,'envio',String(k),x.parcelas)})
  book(s,a.map(v=>-v),'Mercado · envio')
  s.region.market={...r,sentDay:d,sent:info.enviadoHoje+sum(a)}
  const sec=marchSeconds(w,s,p,zero())
  s.jobs.push({kind:'out',q,p:p.slice(),a:zero(),action:'send',load,tax,cost:zero(),id:++s.id,start:s.t,end:s.t+1000*sec,formation:0,challenge:0,route:route(p,s.base)})
  if(marchWatcher){
    const j=s.jobs[s.jobs.length-1]
    registrarCargas(s,j,'envio',1)
    marchWatcher(s,j,'taxa/caravana',a.map((n,k)=>n-load[k]))
  }
}
function deliverTrade(w,s,j){
  const dest=town(w,j.p),ms=travelDuration(j)
  if(dest&&allied(s,dest)){
    // O que passar do limite diário de quem recebe volta com a caravana.
    let room=receiveLimit(dest)
    const got=j.load.map(v=>{const q=Math.min(v,room);room-=q;return q})
    if(sum(got)){
      if(marchWatcher)marchWatcher(s,j,'destino/caravana',got.map(v=>v?-v:0))
      credit(dest,got,'Mercado · recebido')
      const r=dest.region.market||{},d=gameDay(dest.t)
      dest.region.market={...r,recvDay:d,recv:(r.recvDay===d?r.recv:0)+sum(got)}
      logTrade(dest,'in',s.base,got,0);logTrade(s,'out',dest.base,got,j.tax||0);bump(s,'comercio',sum(got))
      j.load=j.load.map((v,k)=>v-got[k])
    }
  }
  j.original=zero();j.loot=zero();j.wounds=zero();j.loss=zero()
  back(s,j,ms);report(s,j,sum(j.load)?'Mercado · carga devolvida':'Mercado · entrega concluída')
}

// ---------- Salão de Guerra: ataque conjunto ----------
const rallyCapacity=s=>Math.floor(marchSize(s)*(1+RULES.salao.capacidadePorNivel*(s.levels[SALAO]||0)+estudo(s,'convocacao')))
function rallyMembers(w,host,id){
  return governors(w).filter(b=>b!==host).flatMap(b=>b.jobs.filter(j=>j.rally===id&&j.action==='rally'&&j.kind==='hold'&&same(j.host,host.base)).map(j=>({b,j})))
}
const rallyOf=b=>b.jobs.find(j=>j.action==='rally'&&j.kind==='hold'&&j.rallyHost)
function rallyJob(s,a,extra){
  check(Array.isArray(a)&&a.length===4&&a.every((v,k)=>Number.isSafeInteger(v)&&v>=0&&v<=s.army[k])&&sum(a)>0&&sum(a)<=marchSize(s),'INVALID')
  const q=officers.find(x=>!s.jobs.some(j=>j.q===x))
  check(q&&s.jobs.filter(j=>j.p).length<marchLimit(s),'QUEUE_BUSY')
  a.forEach((v,k)=>s.army[k]-=v)
  const j={kind:'hold',action:'rally',q,a:a.slice(),cost:zero(),wounds:zero(),loss:zero(),loot:zero(),formation:0,challenge:0,id:++s.id,start:s.t,...extra}
  s.jobs.push(j);return j
}
// Quem participa de um ataque abre mão da própria proteção, como no saque individual.
function declareWar(b){b.region.shield=0;b.region.peace=0;b.region.hostil=b.t;b.region.raids++}
function startRally(w,s,p,a,minutes,formation=0,post=0,confirmado=false){
  check(Array.isArray(a),'INVALID')
  check(s.levels[SALAO]>0&&s.region.clan>=0,'REQUIREMENT')
  check(RULES.salao.preparoMin.includes(minutes),'INVALID')
  check(!rallyOf(s),'QUEUE_BUSY')
  // Chefe do mapa: reunião de caça, sem declarar guerra nem abrir mão da proteção.
  const chefe=chefeEm(w,p,s.t)
  if(chefe){chefeConvoca(w,s,chefe,a,minutes,formation);return}
  // A capital também aceita ataque conjunto: ocupantes e reforços defendem juntos, então atacantes também se somam.
  const trono=same(p,capital),dest=trono?null:town(w,p)
  if(trono){
    check([0,1,2].includes(post),'INVALID')
    check(canContend(w,s,minutes*60+marchSeconds(w,s,p,a),post),'CUP')
    const j=rallyJob(s,a,{p:capital.slice(),end:s.t+minutes*60000,duration:1000*marchSeconds(w,s,p,a),rallyHost:true,formation,capital:true,post,route:route(p,s.base)})
    j.rally=j.id
    chamarAliados(w,s,null)
    return
  }
  check(dest&&dest!==s&&!allied(s,dest),'INVALID_TARGET')
  check(!pact(s,dest,s.t),'TREATY');check(safeUntil(dest)<=s.t,'PROTECTED');check(!newcomer(dest,s.t),'NEWCOMER')
  // Mesma regra do saque: quem perde proteção ao convocar o ataque confirma antes.
  check(confirmado||!(s===w||s.human)||!protecaoPerdas(s).length,'SHIELD')
  const j=rallyJob(s,a,{p:dest.base.slice(),end:s.t+minutes*60000,duration:1000*marchSeconds(w,s,p,a),rallyHost:true,formation,route:route(p,s.base)})
  j.rally=j.id;declareWar(s)
  chamarAliados(w,s,dest)
}
// Aliados controlados pelo motor atendem ao chamado se conseguirem chegar a tempo.
function chamarAliados(w,s,dest){
  for(const amigo of w.bots){
    if(amigo===s||amigo===dest||amigo.human||!allied(amigo,s)||amigo.jobs.some(m=>m.p)||sum(amigo.army)<100)continue
    const tropa=botMarchArmy(amigo,.4)
    try{joinRally(w,amigo,s.base,tropa)}catch{}
  }
}
function joinRally(w,s,hostBase,a){
  const host=town(w,hostBase)
  check(host&&host!==s&&allied(s,host),'NOT_ALLY')
  const r=rallyOf(host)
  check(r,'NO_RALLY')
  check(!s.jobs.some(j=>j.rally===r.id&&same(j.host||[],host.base)),'QUEUE_BUSY')
  const total=sum(r.a)+rallyMembers(w,host,r.id).reduce((n,x)=>n+sum(x.j.a),0)
  if(r.capital)check(['ready','reinforce'].includes(cupStatus(w,s,0,r.post)),'CUP')
  check(total+sum(a)<=rallyCapacity(host)&&rallyMembers(w,host,r.id).length<RULES.salao.participantes-1,'RALLY_FULL')
  const ida=1000*marchSeconds(w,s,host.base,a)
  check(s.t+ida<=r.end,'TOO_FAR')
  // Cada participante da caçada conjunta empenha o próprio vigor.
  if(r.alvo){check(s.levels[0]>=cacaEspecie(r.alvo.e).castelo,'REQUIREMENT');check(vigorLivre(s)>=r.vigor,'VIGOR');vigorAcerta(s)}
  rallyJob(s,a,{p:host.base.slice(),host:host.base.slice(),rally:r.id,end:r.end+60000,duration:Math.max(1000,ida),route:route(host.base,s.base),...(r.capital?{capital:true}:{}),...(r.alvo?{alvo:{...r.alvo},vigor:r.vigor}:{})})
  if(!r.capital&&!r.alvo)declareWar(s)
}
function releaseRally(w,host,id){for(const x of rallyMembers(w,host,id))x.j.end=Math.max(x.b.t,host.t)}
function cancelRally(w,s){
  const j=rallyOf(s);check(j,'NO_RALLY')
  releaseRally(w,s,j.rally)
  s.jobs.splice(s.jobs.indexOf(j),1);s.jobs.push(j);j.rallyHost=false;j.end=s.t
}
function leaveRally(w,s){
  const j=s.jobs.find(m=>m.action==='rally'&&m.kind==='hold'&&m.host);check(j,'NO_RALLY')
  j.end=s.t
}
// Fim do preparo: a tropa do líder parte e os participantes acompanham.
function launchRally(w,s,j){
  const sec=Math.max(1,Math.round(j.duration/1000))
  if(j.capital){launchCapitalRally(w,s,j,sec);return}
  j.kind='out';j.action='wrally';j.start=s.t;j.end=s.t+sec*1000
  for(const x of rallyMembers(w,s,j.rally)){
    if(!allied(s,x.b)){x.j.end=Math.max(x.b.t,s.t);continue}
    x.j.end=j.end+60000;x.j.duration=1000*marchSeconds(w,x.b,j.p,x.j.a);x.j.route=route(j.p,x.b.base)
  }
}
// Na partida para a capital cada participante gasta a própria investida; quem não puder mais, volta.
function launchCapitalRally(w,s,j,sec){
  const membros=rallyMembers(w,s,j.rally)
  delete j.capital
  if(!canContend(w,s,sec,j.post)){releaseRally(w,s,j.rally);j.rallyHost=false;j.end=s.t+1000;return}
  launchCapital(w,s)
  delete j.rallyHost
  j.kind='out';j.action='capital';j.start=s.t;j.end=s.t+sec*1000
  for(const x of membros){
    delete x.j.capital
    if(!allied(s,x.b)||!canContend(w,x.b,sec,j.post)){x.j.end=Math.max(x.b.t,s.t);continue}
    launchCapital(w,x.b);x.j.capital=true;x.j.post=j.post
    x.j.end=j.end+60000;x.j.duration=1000*marchSeconds(w,x.b,capital,x.j.a);x.j.route=route(capital,x.b.base)
  }
}
// Reparte perdas por classe na proporção do que cada um levou (soma exata).
function shareLosses(armies:number[][],left:number[]){
  const out=armies.map(a=>a.slice())
  for(let u=0;u<4;u++){
    const total=armies.reduce((n,a)=>n+a[u],0),lost=total-left[u]
    if(lost<=0)continue
    let rest=lost
    const parts=armies.map((a,i)=>{const q=Math.floor(a[u]*lost/total);rest-=q;return q})
    for(let i=0;rest>0;i=(i+1)%armies.length)if(parts[i]<armies[i][u]){parts[i]++;rest--}
    parts.forEach((q,i)=>out[i][u]-=q)
  }
  return out
}
function rallyKit(all){
  const lead=combatKit(all[0].b)
  const avg=(f,u)=>{const n=all.reduce((t,x)=>t+x.j.a[u],0);return n?all.reduce((t,x)=>t+f(combatKit(x.b),u)*x.j.a[u],0)/n:f(lead,u)}
  return {tier:[0,1,2,3].map(u=>avg((k,i)=>k.tier[i],u)),branch:lead.branch,mast:[0,1,2,3].map(u=>avg((k,i)=>k.mast?.[i]||0,u)),est:[0,1,2,3].map(u=>[0,1].map(n=>avg((k,i)=>k.est?.[i]?.[n]||0,u)))}
}
function resolveRally(w,s,j){
  const b=town(w,j.p),ms=travelDuration(j),members=rallyMembers(w,s,j.rally),all=[{b:s,j},...members]
  const release=()=>{for(const x of members)x.j.end=Math.max(x.b.t,s.t)}
  j.original=j.a.slice();j.loot=zero();j.wounds=zero();j.loss=zero()
  if(!b||allied(s,b)||pact(s,b,s.t)||safeUntil(b)>s.t||newcomer(b,s.t)){release();back(s,j,ms);report(s,j,'Destino protegido · retirada');return}
  const aux=stationed(w,b).filter(x=>x.j.kind==='hold')
  const defenders=[b.army.slice(),...aux.map(x=>x.j.a.slice())]
  const guard=[0,1,2,3].map(u=>defenders.reduce((n,a)=>n+a[u],0))
  const total=[0,1,2,3].map(u=>all.reduce((n,x)=>n+x.j.a[u],0))
  const wall=wallBonus(b),bonus=attackSkill(s,j),defense=defenseSkill(b,s.t,true)
  const result=fight(total,guard,bonus,wall,defense,j.formation||0,b.strategy.formation,rallyKit(all),combatKit(b),b.traps,1+estudo(b,'armadilhas'))
  b.traps-=result.trapped
  const mine=shareLosses(all.map(x=>x.j.a),result.left),theirs=shareLosses(defenders,result.enemy)
  const enemyLost=sum(guard)-sum(result.enemy),sent=sum(total)
  all.forEach((x,i)=>{
    const share=sum(x.j.a)/Math.max(1,sent)
    x.j.original=x.j.original||x.j.a.slice()
    const d=harm(x.b,x.j.a,mine[i])
    x.j.wounds=d.w;x.j.loss=d.loss;x.j.a=mine[i];x.j.loot=zero()
    x.j.battle={...result,bonus,wall,defense,rules:2,versao:RULES_VERSION}
    bump(x.b,'abates',enemyLost*share);honrar(w,x.b,b,Math.floor(enemyLost*share));honrar(w,b,x.b,sum(x.j.loss)+sum(x.j.wounds));bump(x.b,'guerra',sum(x.j.original));if(result.win)bump(x.b,'vitorias',1)
  })
  if(!result.win)bump(b,'defesas',1)
  const antes=sum(defenders[0])
  const def=harm(b,defenders[0],theirs[0]);b.army=theirs[0];def.w.forEach((v,k)=>b.hurt[k]+=v)
  aux.forEach((x,i)=>{const d=harm(x.b,x.j.a,theirs[i+1]);x.j.a=theirs[i+1];d.w.forEach((v,k)=>x.j.wounds[k]+=v);d.loss.forEach((v,k)=>x.j.loss[k]+=v)})
  b.region.breach+=Math.min(Math.max(0,hpWall(b)),Math.ceil(sent/2)+15*total[3])
  marcaCerco(b,result.win)
  let fracaoSaque=0
  if(result.win){
    s.region.wins++
    const rooms=all.map(x=>Math.floor(cargo(x.b,x.j)*lootFactor(s,b))),roomTotal=sum(rooms)
    if(roomTotal>0){
      let room=roomTotal
      const keep=reserve(b),taken=b.r.map(n=>{const v=Math.min(Math.max(0,n-keep),room);room-=v;return v})
      fracaoSaque=sum(taken)/Math.max(1,sum(b.r))
      const temIA=cidadeIA(b)||all.some(x=>cidadeIA(x.b))
      if(temIA)for(const x of all)x.j.saqueIA=true
      comOrigem(temIA?'ia':'',()=>book(b,taken.map(v=>-v),'Saque por ataque conjunto'))
      const given=zero()
      all.forEach((x,i)=>{x.j.loot=taken.map(v=>Math.floor(v*rooms[i]/roomTotal));x.j.loot.forEach((v,k)=>given[k]+=v)})
      taken.forEach((v,k)=>j.loot[k]+=v-given[k])   // sobra de arredondamento com o líder
    }
  }
  // Mesma trégua do ataque individual.
  const perdidos=antes-sum(b.army)
  b.region.peace=Math.max(b.region.peace,s.t+raidTruce(s,b,result.win,perdidos>=PVP.perdaPesadaMinimo?perdidos/Math.max(1,antes):0,fracaoSaque))
  for(const x of members){report(x.b,x.j,result.win?'Ataque conjunto vitorioso':'Ataque conjunto repelido');x.j.end=Math.max(x.b.t,s.t)}
  b.mail.unshift({title:result.win?'Cidade vencida':'Ataque repelido',id:j.id,t:b.t,p:s.base.slice(),who:lordOf(s),a:total,q:j.q,action:'wrally',defending:true,start:j.start,end:b.t,kind:'back',battle:j.battle,loss:def.loss,wounds:def.w})
  back(s,j,ms);report(s,j,result.win?'Ataque conjunto vitorioso':'Ataque conjunto repelido')
}

// ---------- Taverna: contratos diários ----------
const CONTRACTS=[
  {k:'treino',texto:n=>'Treinar '+n+' soldados',meta:c=>20*c},
  {k:'obras',texto:n=>'Concluir '+n+(n>1?' obras':' obra'),meta:c=>c<12?2:1},
  {k:'pesquisa',texto:n=>'Concluir '+n+' pesquisa',meta:()=>1},
  {k:'coleta',texto:n=>'Trazer '+n.toLocaleString('pt-BR')+' recursos coletando',meta:c=>200*c*c},
  {k:'vitorias',texto:n=>'Vencer '+n+' batalha',meta:()=>1},
  {k:'cura',texto:n=>'Curar '+n+' feridos',meta:c=>10*c},
  {k:'abates',texto:n=>'Derrotar '+n+' soldados inimigos',meta:c=>15*c},
]
function contracts(s){
  const l=s.levels[TAVERNA]||0
  if(!l)return []
  const today=gameDay(s.t),d=s.daily&&s.daily.day===today?s.daily:{day:today,castle:s.levels[0],base:s.stats||{},claimed:[] as number[]},count=Math.min(CONTRACTS.length,3+Math.floor(l/10))
  const order=CONTRACTS.map((_,i)=>i).sort((a,b)=>mix(d.day,s.base[0],s.base[1],a)-mix(d.day,s.base[0],s.base[1],b))
  return order.slice(0,count).map((t,i)=>{
    const c=CONTRACTS[t],goal=c.meta(Math.max(1,d.castle))
    const progress=Math.min(goal,(s.stats?.[c.k]||0)-(d.base[c.k]||0))
    // recompensa: um material (mais raro com a taverna alta) e uma aceleração ou experiência
    const roll=mix(d.day,s.base[0],s.base[1],t,7)%100,rank=roll<l?3:roll<l*3?2:1
    const reward:any={['mat'+rank]:rank===1?2+Math.floor(l/6):1,[['speed300','speed3600','xp100'][l<10?0:roll%3]]:1}
    return {i,id:t,texto:c.texto(goal),goal,progress,reward,claimed:d.claimed.includes(t)}
  })
}
function claimContract(s,i){
  rollDaily(s)
  const c=contracts(s)[i]
  check(c&&!c.claimed&&c.progress>=c.goal,'REQUIREMENT')
  for(const [id,n] of Object.entries(c.reward))check(itemCount(s,id)+(n as number)<=itemLimit,'ITEM_LIMIT')
  for(const [id,n] of Object.entries(c.reward))modifyItem(s,id,n as number)
  s.daily.claimed.push(c.id)
}

// ---------- Poço dos Desejos ----------
function wellInfo(s){
  const m=RULES.poco,l=s.levels[POCO]||0,d=gameDay(s.t),w=s.well&&s.well.day===d?s.well:{day:d,free:0,paid:0,total:s.well?.total||0}
  const gratis=l?Math.min(m.desejosMax,m.desejosBase+Math.floor(l/m.niveisPorDesejo)):0
  const custo=l?payable(s,m.custo.map(v=>Math.round(v*m.crescimento**w.paid*(1+l/10)))):zero()
  // Níveis altos deslocam chances do material comum para os raros.
  const desvio=Math.floor(l/5),chances=[m.chances[0]-5*desvio,m.chances[1]+2*desvio,m.chances[2]+2*desvio,m.chances[3]+desvio,m.chances[4]]
  return {nivel:l,uso:w,gratis,restamGratis:Math.max(0,gratis-w.free),restamPagos:l?m.pagosPorDia-w.paid:0,custo,chances}
}
const wishYield=(s,k)=>Math.max(RULES.abastecimento.pocoMinimo[k],Math.floor(rate(s,k)/2))   // meia hora de produção: no máximo +10% por dia
function wish(s,k){
  const info=wellInfo(s)
  check(info.nivel>0&&info.restamGratis>0,'REQUIREMENT')
  check(Number.isSafeInteger(k)&&k>=0&&k<4,'INVALID')
  const n=info.uso.total,dobro=mix(s.base[0],s.base[1],info.uso.day,n,3)%10===0
  const got=zero();got[k]=wishYield(s,k)*(dobro?2:1)
  s.well={...info.uso,free:info.uso.free+1,total:n+1}
  credit(s,got,'Poço dos Desejos')
}
function wishPaid(s){
  const info=wellInfo(s)
  check(info.nivel>0&&info.restamPagos>0,'REQUIREMENT')
  check(info.custo.every((v,k)=>v<=s.r[k]),'INSUFFICIENT_RESOURCES')
  const n=info.uso.total
  let roll=mix(s.base[0],s.base[1],info.uso.day,n,11)%100,rank=1
  for(const c of info.chances){if(roll<c)break;roll-=c;rank++}
  const id='mat'+Math.min(5,rank),extra=mix(s.base[0],s.base[1],info.uso.day,n,13)%100<8?'speed3600':''
  check(itemCount(s,id)<itemLimit&&(!extra||itemCount(s,extra)<itemLimit),'ITEM_LIMIT')
  book(s,info.custo.map(v=>-v),'Poço dos Desejos · oferenda')
  s.well={...info.uso,paid:info.uso.paid+1,total:n+1}
  modifyItem(s,id,1);if(extra)modifyItem(s,extra,1)
}
function structureOrder(w,s,type,{i,n,a,p,para,formation=0,post=0,confirm=false}:any){
  if(type==='send')sendResources(w,s,p,a)
  else if(type==='troca')trocar(s,i,para,n)
  else if(type==='rallyStart')startRally(w,s,p,a,n,formation,post,confirm===true)
  else if(type==='rallyJoin')joinRally(w,s,p,a)
  else if(type==='rallyCancel')cancelRally(w,s)
  else if(type==='rallyLeave')leaveRally(w,s)
  else if(type==='contract')claimContract(s,i)
  else if(type==='wish')wish(s,i)
  else if(type==='wishPaid')wishPaid(s)
}

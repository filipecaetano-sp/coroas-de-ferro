// Mercado, Salão de Guerra, Taverna e Poço dos Desejos: regras, limites, conservação e anti-abuso.
const A=require('node:assert/strict')
const T0=Date.UTC(2027,0,1)
function mundo(){
  const w=pioneerWorld(T0);ensureLayout(w)
  for(const b of governors(w)){b.levels=names.map(()=>0);for(const i of [0,1,5,6,7,4,12])b.levels[i]=20;b.levels[2]=10;b.levels[3]=10;b.levels[8]=10
    for(const t of CIVIC_TYPES)b.levels[t]=20
    b.region.clan=-1;b.region.shield=0;b.region.peace=0;b.r=[5e6,5e6,5e6,5e6];b.army=[3000,1000,500,100];b.next=1e15;delete b.layout;delete b.cityLayoutRevision;ensureLayout(b)}
  delete w.alliances;ensureAlliances(w)
  return w
}
const w=mundo(),[me,ally,foe]=[w,w.bots[0],w.bots[1]]
me.region.clan=ally.region.clan=0;foe.region.clan=1;delete w.alliances;ensureAlliances(w)
const total=b=>b.r.slice()
// construções novas cabem na cidade e o estado continua válido
A.ok(valid(w),'estado base')
// ---- Mercado
A.throws(()=>act(me,'send',{p:foe.base,a:[1000,0,0,0]},w),/NOT_ALLY/)
ally.region.joined=ally.t+3600000;A.throws(()=>act(me,'send',{p:ally.base,a:[1000,0,0,0]},w),/NEW_ALLY/);ally.region.joined=0
const info=marketInfo(me)
A.throws(()=>act(me,'send',{p:ally.base,a:[info.capacidade+1,0,0,0]},w),/MARKET_LIMIT/)
A.throws(()=>act(me,'send',{p:ally.base,a:[-5,10,0,0]},w),/INVALID/)
const antes=total(me),antesAliado=total(ally)
act(me,'send',{p:ally.base,a:[10000,0,0,0]},w)
const carga=me.jobs.at(-1),chega=Math.floor(10000*(1-info.taxa))
A.equal(me.r[0],antes[0]-10000);A.equal(carga.load[0],chega);A.equal(carga.tax,10000-chega);A.ok(valid(w))
simulate(me,carga.end,w)
A.equal(ally.r[0],antesAliado[0]+chega,'entrega única');simulate(me,me.jobs[0].end,w)
A.equal(me.jobs.length,0);A.equal(me.r[0],antes[0]-10000,'nada volta após entregar');A.equal(ally.r[0],antesAliado[0]+chega)
A.equal(me.region.trade.at(-1).dir,'out');A.equal(ally.region.trade.at(-1).dir,'in')
// cancelar devolve a carga (a taxa já foi cobrada)
const r1=me.r[0];act(me,'send',{p:ally.base,a:[10000,0,0,0]},w);act(me,'recall',{i:me.jobs.at(-1).id},w);simulate(me,me.jobs.at(-1).end,w);A.equal(me.r[0],r1-10000+chega)
// limite diário
let enviados=0;while(marketInfo(me).restante>=info.capacidade){me.r[0]=5e6;act(me,'send',{p:ally.base,a:[info.capacidade,0,0,0]},w);simulate(me,me.jobs.at(-1).end,w);simulate(me,me.jobs.at(-1).end,w);A.ok(++enviados<10)}
A.throws(()=>act(me,'send',{p:ally.base,a:[info.capacidade,0,0,0]},w),/MARKET_LIMIT/)
// ---- Salão de Guerra
const w2=mundo(),[h,m,v]=[w2,w2.bots[0],w2.bots[1]]
h.region.clan=m.region.clan=0;v.region.clan=1;delete w2.alliances;ensureAlliances(w2)
v.army=[200,50,0,0]
const soma=b=>sum(militaryLedger(b).map(x=>x.total))+sum(b.dead)
const antesH=soma(h),antesM=soma(m),antesV=soma(v)
A.throws(()=>act(h,'rallyStart',{p:m.base,a:[100,0,0,0],n:5},w2),/INVALID_TARGET/)
act(h,'rallyStart',{p:v.base,a:[600,200,0,0],n:30},w2)
const lider=rallyOf(h);A.ok(lider)
if(!m.jobs.some(j=>j.rally===lider.rally))act(m,'rallyJoin',{p:h.base,a:[600,200,0,0]},w2)
A.throws(()=>act(m,'rallyJoin',{p:h.base,a:[1,0,0,0]},w2),/QUEUE_BUSY/)
A.equal(soma(h),antesH);A.equal(soma(m),antesM,'tropa em reunião continua contada');A.ok(valid(w2),'reunião válida')
simulate(h,lider.end,w2);const ida=h.jobs.find(j=>j.action==='wrally');A.ok(ida)
const saqueAntes=sum(v.r)
simulate(h,ida.end,w2)
A.ok(ida.battle.win,'dois contra um vence')

A.equal(soma(h),antesH,'nenhuma tropa criada ou perdida sem registro');A.equal(soma(m),antesM);A.equal(soma(v),antesV)
const levado=sum(h.jobs.find(j=>j.kind==='back').loot)+sum(m.jobs.find(j=>j.rally).loot||[0]);A.equal(levado,saqueAntes-sum(v.r),'saque conservado')
A.equal(sum(posicaoMarchas([h,m]).cargas['saque-conjunto']),levado,'o saque conjunto fica em trânsito uma única vez')
A.ok(v.region.peace>v.t,'defensor protegido depois')
for(const b of [m,h]){while(b.jobs.some(j=>j.p))simulate(b,b.jobs.find(j=>j.p).end,w2);A.equal(soma(b),b===h?antesH:antesM)}
A.ok(valid(w2),'após o ataque')
// cancelar devolve todos
const w3=mundo(),[c,d,e]=[w3,w3.bots[0],w3.bots[1]];c.region.clan=d.region.clan=0;e.region.clan=1;syncAlliance(w3)
act(c,'rallyStart',{p:e.base,a:[500,0,0,0],n:10},w3);if(!d.jobs.some(j=>j.rally))act(d,'rallyJoin',{p:c.base,a:[500,0,0,0]},w3)
act(c,'rallyCancel',{},w3);simulate(c,c.t+3600000,w3);simulate(d,d.t+7200000,w3)
A.equal(c.jobs.length,0);A.equal(d.jobs.length,0);A.equal(c.army[0],3000);A.equal(d.army[0],3000)
// ---- Taverna
const q=mundo();q.stats=undefined;delete q.daily
let lista=contracts(q);A.equal(lista.length,5);A.ok(lista.every(x=>x.progress===0))
const alvo=lista[0],k=CONTRACTS[alvo.id].k
A.throws(()=>claimContract(q,0),/REQUIREMENT/)
bump(q,k,alvo.goal);claimContract(q,0);for(const [id,n] of Object.entries(alvo.reward))A.ok(itemCount(q,id)>=n)
A.throws(()=>claimContract(q,0),/REQUIREMENT/,'sem resgate duplo');A.ok(valid(q))
q.t+=day;A.ok(contracts(q).every(x=>!x.claimed&&x.progress===0),'renova no dia seguinte')
// ---- Poço dos Desejos
const p=mundo();const wi=wellInfo(p);A.equal(wi.gratis,3)
for(let n=0;n<wi.gratis;n++){const r=p.r[0];act(p,'wish',{i:0},p);A.ok(p.r[0]-r>=wishYield(p,0))}
A.throws(()=>act(p,'wish',{i:0},p),/REQUIREMENT/)
p.r=[1e9,1e9,1e9,1e9];let gasto=0,mats=0
for(let n=0;n<20;n++){const r=p.r[0];const custo=wellInfo(p).custo[0];act(p,'wishPaid',{},p);A.equal(r-p.r[0],custo);A.ok(custo>gasto);gasto=custo}
for(let n=1;n<=5;n++)mats+=itemCount(p,'mat'+n)
A.equal(mats,20);A.throws(()=>act(p,'wishPaid',{},p),/REQUIREMENT/);A.ok(valid(p))
p.r=[0,0,0,0];p.t+=day;A.throws(()=>act(p,'wishPaid',{},p),/INSUFFICIENT/)
console.log('estruturas ok')

// A22.03 · uma caravana por cenário, com falha de transporte simulada por
// releitura na ida e na volta. Taxa por recurso não é carga nem devolução.
for(const modo of ['cheia','parcial','recuo','rompimento']){
  let reino=mundo()
  const origem=()=>reino,destino=()=>reino.bots[0]
  reino.region.clan=destino().region.clan=0
  delete reino.alliances;ensureAlliances(reino)
  if(modo==='parcial')destino().region.market={recvDay:gameDay(reino.t),recv:receiveLimit(destino())-999}
  const carga=[300,500,700,900],ini=total(reino),iniD=total(destino())
  const eventos={}
  const restaurar=()=>{
    const antes=posicaoMarchas(governors(reino))
    reino=migrate(JSON.parse(JSON.stringify(reino)))
    A.deepEqual(posicaoMarchas(governors(reino)),antes)
    A.ok(valid(reino))
  }
  watchFlows(null,null,(b,j,chave,d)=>{
    A.ok(Number.isSafeInteger(j.id))
    const entrada=eventos[chave]??=zero()
    d.forEach((v,k)=>entrada[k]+=v)
  })
  try{
    act(reino,'send',{p:destino().base,a:carga},reino)
    const ida=reino.jobs.at(-1)
    A.deepEqual(eventos['envio/caravana'],ida.load)
    A.deepEqual(eventos['taxa/caravana'],carga.map((v,k)=>v-ida.load[k]))
    A.deepEqual(posicaoMarchas([reino]).cargas.caravana,ida.load)
    restaurar()
    if(modo==='recuo')act(reino,'recall',{i:ida.id},reino)
    else{
      if(modo==='rompimento')exitAlliance(reino,1,'saída de teste')
      simulate(reino,ida.end)
    }
    const volta=reino.jobs.find(j=>j.id===ida.id)
    A.equal(volta.kind,'back')
    const recebido=total(destino()).map((v,k)=>v-iniD[k])
    A.equal(sum(recebido),modo==='cheia'?sum(ida.load):modo==='parcial'?999:0)
    A.deepEqual(recebido.map((v,k)=>v+volta.load[k]),ida.load)
    restaurar()
    simulate(reino,volta.end)
    simulate(reino,volta.end)
    A.deepEqual(posicaoMarchas([origem()]).cargas,{})
    for(const k of [0,1,2,3]){
      const evento=id=>eventos[id+'/caravana']?.[k]||0
      A.equal(evento('envio')+evento('destino')+evento('entrega'),0)
      A.equal(total(origem())[k]+total(destino())[k]+evento('taxa'),ini[k]+iniD[k])
    }
  }finally{watchFlows(null)}
}
console.log('Caravanas · entrega, cota parcial, recuo e mudança de aliança OK')

// Tropas em trânsito continuam sendo do remetente. O aliado não as recebe
// como recrutamento nem como recurso comercial.
{
  const reino=mundo(),amigo=reino.bots[0],a=[30,20,10,0]
  reino.region.clan=amigo.region.clan=0
  amigo.levels[14]=10;delete amigo.layout;ensureLayout(amigo)
  delete reino.alliances;ensureAlliances(reino)
  const antes=reino.army.slice(),aliado=amigo.army.slice(),enviadas=[]
  watchFlows(null,null,(b,j,chave)=>enviadas.push(chave))
  try{
    act(reino,'march',{a,p:amigo.base.slice(),action:'assist'},reino)
    const j=reino.jobs.at(-1)
    A.deepEqual(posicaoMarchas([reino]).reforcos.out,a)
    simulate(reino,j.end)
    A.deepEqual(posicaoMarchas([reino]).reforcos.hold,a)
    act(reino,'recall',{i:j.id},reino)
    A.deepEqual(posicaoMarchas([reino]).reforcos.back,a)
    simulate(reino,j.end)
    A.deepEqual(reino.army,antes)
    A.deepEqual(amigo.army,aliado)
    A.deepEqual(enviadas,[])
  }finally{watchFlows(null)}
}
for(const tipo of ['saque-cidade','pve']){
  const reino=mundo(),alvo=reino.bots[1],eventos=[]
  alvo.army=[5,0,0,0]
  const t0=[soma(reino),soma(alvo)],antes=total(reino),antesAlvo=total(alvo)
  watchFlows(null,null,(b,j,chave,d,fonte)=>eventos.push({chave,d,id:j.id,fonte}))
  try{
    act(reino,'march',{a:[600,200,0,0],action:tipo==='pve'?'attack':'raid',p:tipo==='pve'?first.slice():alvo.base.slice(),confirm:true},reino)
    const j=reino.jobs.at(-1)
    simulate(reino,j.end)
    A.equal(j.kind,'back')
    A.ok(sum(j.loot)>0)
    A.deepEqual(posicaoMarchas([reino]).cargas[tipo],j.loot)
    const saida=antesAlvo.map((v,k)=>v-alvo.r[k])
    A.deepEqual(saida,tipo==='pve'?zero():j.loot)
    const retomada=migrate(JSON.parse(JSON.stringify(reino)))
    simulate(retomada,j.end)
    simulate(retomada,j.end)
    A.deepEqual(total(retomada).map((v,k)=>v-antes[k]),j.loot)
    A.deepEqual(eventos.map(x=>x.chave),['volta/'+tipo,'entrega/'+tipo])
    A.ok(eventos.every(x=>x.fonte===(tipo==="pve"?"organica":"ia")))
    A.ok(eventos.every(x=>x.id===j.id))
    A.deepEqual(eventos[0].d.map((v,k)=>v+eventos[1].d[k]),zero())
    A.deepEqual([soma(retomada),soma(retomada.bots[1])],t0)
  }finally{watchFlows(null)}
}
console.log('Reforço, saque PvP e prêmio PvE sem entrega duplicada OK')

// Agenda de obras e troca no Mercado: pagamento, início sozinho, devolução, limites, reparo e contas iguais em passos grandes e pequenos.
const A=require('node:assert/strict')
const T0=Date.UTC(2026,11,26)
function mundo(castelo=8){
  const w=pioneerWorld(T0);w.bots.forEach(b=>{b.next=9e15;b.jobs=[]})
  for(const i of [1,2,3,4,5,8,12])w.levels[i]=Math.max(1,castelo-1);w.levels[0]=castelo;for(const i of [1,2,3,4,5,8])if(w.layout&&!w.layout[i])w.layout[i]=suggestParcel(w,i)
  w.r=[9e6,9e6,9e6,9e6];w.jobs=[];w.region.shield=T0+90*day
  return w
}
const custo=(w,i,l)=>levelCost(i,l).cost,ocupa=w=>{let n=0;for(const i of [1,5,2,3])if(freeBuildQueue(w)){act(w,'build',{i},w);n++}return n}
const para=(w,t)=>{simulate(w,t);w.bots.forEach(b=>{b.next=9e15;b.jobs=[]})}
// ---- só a partir do castelo combinado, com limite e pagamento na hora ----
{
  const cedo=mundo(RULES.obras.agendaCastelo-1);ocupa(cedo);A.throws(()=>act(cedo,'agenda',{i:4},cedo),/REQUIREMENT/)
  const w=mundo();ocupa(w);A.equal(freeBuildQueue(w),undefined,'filas cheias')
  const p=agendaPlano(w,4),r=w.r.slice();act(w,'agenda',{i:4},w)
  A.deepEqual(w.r,r.map((v,k)=>v-p.cost[k]),'pago uma vez, na hora');A.equal(w.agenda.length,1);A.equal(w.agenda[0].alvo,8);A.ok(valid(w))
  A.throws(()=>act(w,'agenda',{i:4},w),/REQUIREMENT/,'armazém não passa do castelo')
  act(w,'agenda',{i:8},w);const cheia=agendaLimite(w);A.equal(cheia,RULES.obras.agenda+(vipAtivo(w)?1:0))
  for(let n=w.agenda.length;n<cheia;n++)act(w,'agenda',{i:12},w)
  A.throws(()=>act(w,'agenda',{i:3},w),/AGENDA_CHEIA/)
  A.throws(()=>act(w,'agenda',{i:-1},w),/INVALID/);A.throws(()=>act(w,'agendaCancelar',{i:99999},w),/INVALID/)
}
// ---- começa sozinha quando a fila termina, com o jogo fechado; passo único e passos curtos dão o mesmo ----
{
  const w=mundo();ocupa(w);act(w,'agenda',{i:4},w);act(w,'agenda',{i:8},w)
  const passo=structuredClone(w),fim=T0+20*day
  para(w,fim);for(let t=T0;t<fim;){t=Math.min(fim,t+3*3600000+7);para(passo,t)}
  for(const x of [w,passo]){A.equal(x.levels[4],8);A.equal(x.levels[8],8);A.equal(x.agenda,undefined);A.ok(valid(x))}
  A.deepEqual(w.levels,passo.levels);A.deepEqual(w.r,passo.r);A.equal(w.id,passo.id)
  A.ok(resumoAusencia({...passo,t:T0,levels:mundo().levels,jobs:[],agenda:[{i:4},{i:8}],region:w.region,mail:[],stock:w.stock},w).obras.length===2,'o retorno conta a obra agendada')
}
// ---- dependência: o castelo agendado espera a exigência; o que ficou impossível volta inteiro ----
{
  const w=mundo();ocupa(w);const r=w.r.slice();act(w,'agenda',{i:4},w)
  const obra=w.jobs.find(j=>j.kind==='build'),pago=w.agenda[0].cost
  act(w,'agendaCancelar',{i:w.agenda[0].id},w);A.equal(w.agenda,undefined);A.ok(!('agenda' in w))
  A.deepEqual(w.r,r.map((v,k)=>v-pago[k]+Math.floor(pago[k]*ECONOMY.refundRate)))
  // Melhorias em sequência na mesma construção: cancelar a primeira devolve a segunda por inteiro.
  const v=mundo(10);v.levels[1]=5;act(v,'build',{i:1},v);const j=v.jobs.find(x=>x.i===1);if(freeBuildQueue(v))act(v,'build',{i:2},v)
  while(freeBuildQueue(v)){const i=[3,4,5,8].find(i=>!v.jobs.some(x=>x.i===i));act(v,'build',{i},v)}
  act(v,'agenda',{i:1},v);A.equal(v.agenda[0].alvo,7);const antes=v.r.slice(),c=v.agenda[0].cost,d=j.cost
  act(v,'cancel',{i:j.id},v);A.equal(v.agenda,undefined);A.equal(v.levels[1],5);A.ok(!v.jobs.some(x=>x.i===1))
  const estornos=v.ledger.slice(-2).map(l=>l.custo)
  A.deepEqual(estornos.map(e=>e.evento),['cancelamento','inviavel'])
  A.equal(estornos[0].origem,j.id);A.deepEqual(estornos[1].pago,c);A.deepEqual(estornos[1].restituido,c)
  A.deepEqual(v.r,antes.map((n,k)=>n+c[k]+Math.floor(d[k]*ECONOMY.refundRate)));A.ok(valid(v))
}
// ---- agenda danificada: save recuperado devolve o que dá para ler; agenda válida sobrevive ----
{
  const w=mundo();ocupa(w);act(w,'agenda',{i:4},w);const ok=repairSave(structuredClone(w));A.ok(ok&&ok.world.agenda.length===1)
  const ruim=structuredClone(w);ruim.agenda.push({id:'x',i:4,alvo:3,cost:[100,0,0,0]});A.ok(!valid(ruim))
  const volta=repairSave(ruim);A.ok(volta&&volta.notes.includes('agenda')&&volta.world.agenda===undefined);A.ok(valid(volta.world))
}
// ---- comando pelo caminho completo: recibo, repetição e chave removida ----
{
  const w=mundo();ocupa(w);const um={commandId:'ag-1',worldId:'vale-01',expectedVersion:w.v,type:'agenda',payload:{i:4}},x=decide(w,um)
  A.ok(!x.error,x.error);const r=w.r.slice();decide(w,um);A.deepEqual(w.r,r,'repetir não paga de novo')
  const id=w.agenda[0].id;decide(w,{commandId:'ag-2',worldId:'vale-01',expectedVersion:w.v,type:'agendaCancelar',payload:{i:id}});A.ok(!('agenda' in w),'a agenda vazia some do estado')
}
// ---- Mercado: taxa destruída, limite por dia, nenhuma volta de ida lucra ----
{
  const w=mundo();A.throws(()=>act(w,'troca',{i:0,para:2,n:100},w),/REQUIREMENT/,'sem Mercado não há troca')
  w.levels[MERCADO]=8;if(w.layout)w.layout[MERCADO]=suggestParcel(w,MERCADO);const i=trocaInfo(w);A.equal(i.limite,RULES.mercado.troca.limitePorNivel*64)
  const r=w.r.slice(),p=trocaPlano(w,1,2,6000);act(w,'troca',{i:1,para:2,n:6000},w)
  A.equal(w.r[1],r[1]-6000);A.equal(w.r[2],r[2]+p.recebe);A.equal(p.recebe,Math.floor(1000*(1-i.taxa)));A.equal(trocaInfo(w).restante,i.limite-6000)
  for(const [de,vai] of [[0,1],[0,2],[2,3],[3,0],[2,0]]){const a=6000,b=trocaPlano(w,de,vai,a).recebe,volta=trocaPlano(w,vai,de,b).recebe;A.ok(volta<a,'ida e volta perde: '+volta)}
  A.throws(()=>act(w,'troca',{i:0,para:1,n:i.limite},w),/MARKET_LIMIT/)
  for(const ruim of [{i:0,para:0,n:5},{i:0,para:1,n:-5},{i:0,para:1,n:1.5},{i:4,para:1,n:5},{i:0,n:5},{i:0,para:3,n:1}])A.throws(()=>act(w,'troca',ruim,w),/INVALID/,JSON.stringify(ruim))
  A.ok(valid(w));act(w,'troca',{i:0,para:1,n:trocaInfo(w).restante},w);A.equal(trocaInfo(w).restante,0);para(w,w.t+day);A.equal(trocaInfo(w).restante,trocaInfo(w).limite,'o limite volta no outro dia')
  let antes=1;for(let l=1;l<=40;l++){w.levels[MERCADO]=l;const x=trocaInfo(w).taxa;A.ok(x<=antes&&x>=RULES.mercado.troca.taxaMinima);antes=x}
}
console.log('agenda e troca OK')

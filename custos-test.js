const A=require('node:assert/strict')
const cidade=()=>{
  const w=pioneerWorld(Date.UTC(2027,0,1))
  w.levels[0]=8
  for(const i of [1,2,3,4,5,8,12])w.levels[i]=7
  delete w.layout;delete w.cityLayoutRevision;ensureLayout(w)
  w.r=w.r.map(()=>9e6)
  for(const b of w.bots)b.next=9e15
  return w
}
function reservar(w){
  for(const i of [1,5,2,3])if(freeBuildQueue(w))act(w,'build',{i})
  act(w,'agenda',{i:4})
  return w.agenda[0]
}
{
  const w=cidade(),a=reservar(w),pago=w.r.slice()
  w.agenda.push(structuredClone(a))
  A.ok(repairAgenda(w))
  A.deepEqual(w.r,pago.map((v,k)=>v+a.cost[k]),'uma reserva duplicada só pode restituir um pagamento')
  A.equal(repairAgenda(w),false)
}
function conferir(w,origem,pago,taxa,classe){
  const x=w.ledger.at(-1).custo
  A.equal(x.origem,origem)
  A.equal(x.classe,classe)
  A.deepEqual(x.pago,pago)
  A.deepEqual(x.restituido,pago.map(v=>Math.floor(v*taxa)))
}
for(const [tipo,p] of [['build',{i:1}],['train',{i:0,n:4}],['heal',{n:3}],['tech',{i:0}],['trap',{n:1}]]){
  const w=cidade()
  w.hurt=[4,0,0,0]
  const inicio=w.r.slice()
  act(w,tipo,p)
  const j=w.jobs[0],l=w.ledger.at(-1)
  A.equal(l.custo.origem,j.id)
  A.deepEqual(w.r,inicio.map((v,k)=>v-j.cost[k]))
  const b=migrate(JSON.parse(JSON.stringify(w)))
  act(b,'cancel',{i:j.id})
  conferir(b,j.id,j.cost,ECONOMY.refundRate,tipo)
  A.deepEqual(b.r,w.r.map((v,k)=>v+Math.floor(j.cost[k]*ECONOMY.refundRate)))
  A.deepEqual(b.hurt,[4,0,0,0])
  A.throws(()=>act(b,'cancel',{i:j.id}))
  A.ok(valid(b))
}
{
  const w=cidade(),a=reservar(w)
  act(w,'cancel',{i:w.jobs[0].id})
  const j=w.jobs.find(j=>j.agendada)
  A.ok(j&&j.id!==a.id)
  A.equal(j.pedido,a.id)
  // O custo original continua na fila mesmo após compactar a janela.
  for(let n=0;n<301;n++)book(w,zero(),'Teste')
  compactHistory(w)
  const b=migrate(JSON.parse(JSON.stringify(w)))
  act(b,'cancel',{i:j.id})
  conferir(b,a.id,a.cost,ECONOMY.refundRate,'agenda')
  A.ok(valid(b))
}
{
  const w=cidade(),a=reservar(w)
  w.r=w.r.map(()=>cap(w))
  act(w,'agendaCancelar',{i:a.id})
  conferir(w,a.id,a.cost,ECONOMY.refundRate,'agenda')
  A.deepEqual(w.pending,w.ledger.at(-1).custo.restituido)
  A.deepEqual(w.ledger.at(-1).d,zero())
}
{
  const w=cidade()
  act(w,'build',{i:1})
  const j=w.jobs[0]
  // A versão anterior só guardava a fila e seu custo.
  delete w.ledger.at(-1).custo
  const b=migrate(JSON.parse(JSON.stringify(w)))
  act(b,'cancel',{i:j.id})
  conferir(b,j.id,j.cost,ECONOMY.refundRate,'build')
}
for(const modo of ['cancelar','lotado','recuperar']){
  const w=cidade()
  w.levels[FERRARIA]=8;delete w.layout;ensureLayout(w)
  w.inventory.mat1=100
  act(w,'forge',{i:0,line:0,rarity:0,tier:0})
  const j=w.jobs[0],pago=j.mats.n
  w.inventory.mat1=itemLimit-1
  if(modo==='cancelar')act(w,'cancel',{i:j.id})
  else if(modo==='lotado'){
    while(w.gear.items.length<RULES.equipamento.maximo)addGear(w,0,0,0,0)
    simulate(w,j.end)
  }else{
    j.q='defeituosa'
    Object.assign(w,repairSave(w).world)
  }
  conferir(w,j.id,j.cost,modo==='cancelar'?ECONOMY.refundRate:1,'forge')
  const id='forja-'+j.id
  A.equal(w.post.find(m=>m.id===id).itens.mat1,pago-1)
  A.equal(itemCount(w,'mat1'),itemLimit)
  A.throws(()=>act(w,'post',{op:'coletar',id}),/ITEM_LIMIT/)
  modifyItem(w,'mat1',-pago)
  act(w,'post',{op:'coletar',id})
  A.equal(itemCount(w,'mat1'),itemLimit-1)
  A.throws(()=>act(w,'post',{op:'coletar',id}),/REQUIREMENT/)
  A.ok(valid(w))
}
{
  const w=cidade()
  w.army=[100,0,0,0]
  w.region.breach=60
  for(const [tipo,p] of [['promote',{i:0,n:1}],['repair',{}]]){
    const antes=w.r.slice()
    act(w,tipo,p)
    const l=w.ledger.at(-1)
    A.equal(l.custo.classe,tipo)
    A.deepEqual(w.r,antes.map((v,k)=>v+l.d[k]))
  }
}
console.log('Custos OK · cinco filas, reserva, migração, compactação, devolução de forja e reparo')
{
  const w=cidade(),a=reservar(w)
  act(w,'cancel',{i:w.jobs[0].id})
  const j=w.jobs.find(j=>j.agendada)
  w.agenda=[a]
  const saldo=w.r.slice()
  A.ok(!valid(w))
  const b=repairSave(w).world
  A.deepEqual(b.r,saldo)
  A.equal(b.agenda,undefined)
  A.ok(valid(b))
  act(b,'cancel',{i:j.id})
  conferir(b,a.id,a.cost,ECONOMY.refundRate,'agenda')
}
{
  const w=cidade()
  w.levels[FERRARIA]=8;delete w.layout;ensureLayout(w)
  const x=addGear(w,0,0,0,0)
  w.inventory.mat1=100
  act(w,'enhance',{n:x.id})
  const c=w.ledger.at(-1).custo
  A.equal(c.classe,'enhance')
  A.equal(itemCount(w,'mat1'),100-c.material.n)
}
{
  const w=cidade()
  w.army=[100,0,0,0]
  act(w,'march',{action:'attack',p:first,a:[10,0,0,0]})
  A.ok(w.jobs.some(j=>j.kind==='out'))
  A.equal(w.ledger.at(-1).custo,undefined)
}
{
  const w=cidade(),j=reservar(w)
  const antes=w.r.slice(),copia=structuredClone(w)
  delete w.base[0]
  const reparo=repairSave(w,copia)
  A.ok(reparo,'coordenada ausente com agenda paga')
  A.deepEqual(reparo.world.r,antes)
  A.deepEqual(reparo.world.agenda[0],j)
  A.ok(valid(reparo.world))
}

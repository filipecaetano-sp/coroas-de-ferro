// cat core.js safra-test.js | node
{
const assert=require('node:assert/strict')
for(const [nome,t] of Object.entries(TIPO_POR_CHAVE)){
 let anterior=0
 for(let n=1;n<=40;n++){
  const {cost,sec}=levelCost(t,n)
  assert.ok([...cost,sec].every(x=>Number.isSafeInteger(x)&&x>=0),nome+n)
  assert.ok(sec>=anterior,nome+n);anterior=sec
  if(PRODUCES[t]!==undefined){
   assert.ok(unitRate(t,n)>unitRate(t,n-1))
   if(n>1)assert.ok(cost.every((v,k)=>v>=levelCost(t,n-1).cost[k]),nome+n)
  }
  cost[0]=-1;assert.ok(levelCost(t,n).cost[0]>=0)
 }
}
const w=pioneerWorld(0)
w.economyRevision=2
const saldo=JSON.stringify([w.r,w.jobs,w.inventory,w.stock])
const atual=migrate(w)
assert.equal(atual.economyRevision,3)
assert.equal(JSON.stringify([atual.r,atual.jobs,atual.inventory,atual.stock]),saldo)
assert.deepEqual(migrate(structuredClone(atual)),atual)
const s=pioneerWorld(0)
s.levels.fill(40)
for(let i=0;i<4;i++){
 let anterior=0
 for(let t=1;t<=10;t++){
  s.army=zero();s.army[i]=1000;s.tier[i]=t
  assert.ok(upkeepPerHour(s)>=anterior);anterior=upkeepPerHour(s)
  for(const qtd of [100,250,500,1000]){
   s.hurt=zero();s.hurt[i]=qtd
   const a=train(s,i,qtd),b=healPlan(qtd,s)
   assert.ok(equivalente(b.cost)<equivalente(a.cost)&&b.sec<a.sec)
  }
 }
}
s.army=[1000000,0,0,0];s.r[1]=1000
accrueStock(s,24*HOURU)
assert.equal(s.r[1],1000)
assert.equal(s.army[0],1000000)
const a=pioneerWorld(0)
a.levels[1]=10;a.vip.ativoAte=3*HOURU
const b=structuredClone(a)
accrueStock(a,10*HOURU)
for(let h=1;h<=10;h++)accrueStock(b,h*HOURU)
assert.deepEqual(a.stock,b.stock)
assert.equal(funding(a,[limiteLocal(a,0)+1,0,0,0]).eta,Infinity)
a.levels[0]=10
const segundo=slotsOf(1)[1];a.levels[segundo]=5
assert.equal(stockFullHours(a,0),12)
assert.equal(a.held[segundo],0)
console.log('Safra OK · 880 preços, 160 recuperações, reserva, migração e expiração offline')
}

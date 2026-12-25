const assert=require('node:assert/strict')
const fresh=()=>{const w=newWorld(0);ensureLayout(w);return w}
let w=fresh(), max=armyCapacity(w)
w.army=[max-5,0,0,0];w.r=[1000,1000,1000,1000]
assert.throws(()=>act(w,'train',{i:0,n:6}),/ARMY_CAPACITY/)
modifyItem(w,'recruit0',1)
assert.throws(()=>act(w,'useItem',{item:'recruit0',n:1}),/ARMY_CAPACITY/)
assert.equal(itemCount(w,'recruit0'),1)
act(w,'train',{i:0,n:5})
assert.equal(armyCommitted(w),max);assert.equal(armySpace(w),0)
act(w,'cancel',{i:w.jobs.find(j=>j.kind==='train').id})
assert.equal(armySpace(w),5)
w.army=[max+10,0,0,0];assert.equal(armySpace(w),0);assert.ok(valid(w))
w.levels[3]=1;w.army=[max-10,0,0,0];w.hurt=[10,0,0,0];w.r[1]=19
// Curar custa 30% do treino (infantaria I: 1,5 madeira e 3 alimento por ferido): 19 de alimento tratam 6.
assert.equal(healMax(w),6)
const madeira=w.r[0]
act(w,'heal',{})
assert.equal(w.hurt[0],4);assert.deepEqual(w.r,[madeira-9,1,1000,1000]);assert.equal(armyCommitted(w),max)
let j=w.jobs.find(j=>j.kind==='heal');assert.equal(j.a[0],6)
act(w,'cancel',{i:j.id});assert.equal(w.hurt[0],10);assert.ok(w.r[0]>madeira-9&&w.r[0]<=madeira&&w.r[1]>1&&w.r[1]<=19,'devolução parcial, sem lucro')
w=fresh();w.levels[0]=2;w.levels[3]=1;w.army[0]=60;let p=legacyPoint([68,64])
w.estates.lands=[{p,since:0,rank:0}]
assert.equal(territoryLimit(w),1)
const t=ECONOMY.fortHours*3600000
assert.deepEqual(taxes(w,t),taxes(w,t*2))
let other
outer:for(let x=home[0]-15;x<=home[0]+15;x++)for(let y=home[1]-15;y<=home[1]+15;y++)if(tile([x,y]).k===5&&!same(p,[x,y])){other=[x,y];break outer}
assert.ok(other);assert.equal(annex(w,w,{p:other}),false);assert.equal(w.estates.lands.length,1)
assert.throws(()=>act(w,'march',{p:other,a:[10,0,0,0],action:'attack'}),/TERRITORY_CAPACITY/)
assert.ok(sum(fortifyCost({p,rank:1}))>sum(fortifyCost({p,rank:0})))
w.t=t*2;const old=taxes(w,w.t,true);delete w.economyRevision
migrate(w);assert.deepEqual(w.estates.tributes,old);assert.equal(w.estates.lands[0].since,w.t)
migrate(w);assert.deepEqual(w.estates.tributes,old)
w=fresh();w.levels[0]=40;w.t=day*8;syncActivity(w)
let g=dailyGoal(w,0), rewardTest=activityPrize(w,false,0)
assert.ok(g>250);assert.ok(rewardTest.wood100>1)
for(const i of [0,4,5,7])recordActivity(w,i,dailyGoal(w,i))
assert.equal(dailyScore(w),80)
act(w,'claimDaily',{i:2});assert.throws(()=>act(w,'claimDaily',{i:2}),/REQUIREMENT/)
w.levels[0]=39
assert.equal(dailyGoal(w,0),g);assert.deepEqual(activityPrize(w,false,0),rewardTest)
w.t+=day;syncActivity(w);assert.ok(dailyGoal(w,0)<g)
w=pioneerWorld(0);assert.equal(funding(w,[0,100,0,0]).eta,Infinity)
w.levels[5]=1;w.stock[1]=10*3600000;w.pending[1]=15
assert.equal(funding(w,[0,100,0,0]).remaining[1],75)
assert.equal(funding(w,[0,100,0,0]).eta,75/rate(w,1))
assert.ok(nextInvestment(w))
assert.equal(economyBonus(10),1);assert.ok(economyBonus(40)<4)
for(let l=0;l<40;l++)assert.ok(economyBonus(l+1)>economyBonus(l))
console.log('Economia: capacidade militar, recrutamento, cura parcial, reembolso, territórios, tributos, migração, metas estáveis, financiamento e curva de pesquisa OK')
w=pioneerWorld(0);w.r=[0,0,0,0];w.pending=[300,400,180,40]
assert.deepEqual(aidPlan(w),zero());assert.throws(()=>act(w,'aid',{}),/EMPTY/)
w.pending=zero();act(w,'aid',{});assert.equal(w.aid,6*3600000)
assert.throws(()=>act(w,'aid',{}),/INVALID/)
console.log('Socorro emergencial limitado pelas provisões reais, sem acúmulo gratuito e com cooldown de 6 h.')

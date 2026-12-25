// Regression tests for shared item availability, exact temporal effects and
// atomic developer grants. Serialized effects remain stable across round trips.
const A=require('node:assert/strict')
let w=newWorld(1000000);ensureLayout(w)
let seq=0
const run=(type,payload,priv=false)=>decide(w,{worldId:'vale-01',commandId:'rev-'+(++seq),expectedVersion:w.v,type,payload},null,priv)
const grant=(item,n=1)=>modifyItem(w,item,n)
const use=(item,n=1,i)=>run('useItem',{item,n,i})
const failed=(item,n,i,code)=>{const before=structuredClone(w);A.equal(use(item,n,i).error,code);A.deepEqual(w,before)}
w.bots.forEach(b=>b.next=w.t+day)
A.equal(run('admin',{target:0,action:'building',i:0,n:5},true).error,undefined)
for(let i=1;i<16;i++)if(!w.levels[i])A.equal(run('admin',{target:0,action:'building',i,n:1},true).error,undefined)
grant('shield8',12);grant('shield1',4);w.region.shield=w.t+24*3600000
A.equal(itemAvailability(w,itemsById.shield8).max,6)
A.equal(use('shield8',6).error,undefined);A.equal(w.region.shield-w.t,72*3600000)
failed('shield1',1,undefined,'ITEM_TARGET')
w.region.shield=w.t+71*3600000;A.equal(itemAvailability(w,itemsById.shield8).max,0)
A.equal(use('shield1').error,undefined)
grant('sword',3);const beforeXp=w.region.xp[0]
// Cada cópia vira uma peça no arsenal (a Ferraria equipa, aprimora ou desmancha).
A.equal(use('sword').error,undefined);A.equal(w.gear.items.length,1);A.equal(w.gear.items[0].slot,0)
A.equal(use('sword').error,undefined);A.equal(w.gear.items.length,2);A.equal(w.region.xp[0],beforeXp)
grant('supplies');w.inventory.wood100=itemLimit
failed('supplies',1,undefined,'ITEM_LIMIT');delete w.inventory.wood100
grant('repair');w.region.breach=0;failed('repair',1,undefined,'ITEM_TARGET')
grant('medkit');w.hurt=zero();failed('medkit',1,undefined,'ITEM_TARGET')
grant('recruit0');w.army[0]=armyCapacity(w);failed('recruit0',1,undefined,'ARMY_CAPACITY');w.army[0]=20
grant('march25',3)
const start=w.t-50000,original=100000
let j={id:++w.id,start,end:start+original,kind:'out',q:'Lia',p:[home[0]+1,home[1]],a:[1,0,0,0],cost:zero(),action:'scout',route:route([home[0]+1,home[1]],home)}
w.jobs=[j]
const f1=marchProgress(j,w.t)
A.equal(use('march25',1,j.id).error,undefined);j=w.jobs[0]
A.equal(j.end-w.t,37500);A.equal(marchProgress(j,w.t),f1);A.equal(travelDuration(j),original)
const prev=w.t;w.t+=10000
const f2=marchProgress(j,w.t);A.equal(use('march25',1,j.id).error,undefined);j=w.jobs[0];A.equal(marchProgress(j,w.t),f2)
advance(w,j.end,w);A.equal(w.jobs[0].kind,'back');A.equal(w.jobs[0].end-w.jobs[0].start,original)
A.equal(w.jobs[0].motionAt,undefined)
A.ok(valid(w))
const snapshot=structuredClone(w)
A.equal(run('admin',{target:0,action:'allItems',n:10}).error,'FORBIDDEN');A.deepEqual(w,snapshot)
A.equal(run('admin',{target:0,action:'allItems',n:10},true).error,undefined)
A.ok(itemCatalog.every(i=>itemCount(w,i.id)>=10))
A.equal(run('admin',{target:0,action:'allResources',n:10000},true).error,undefined)
A.ok(w.r.every(n=>n>=10000))
w.inventory.wood100=itemLimit;const snap=structuredClone(w)
A.equal(run('admin',{target:0,action:'allItems',n:10},true).error,'ITEM_LIMIT');A.deepEqual(w,snap)
A.ok(valid(w))
console.log('Escudo cumulativo 72 h, equipamentos extras, baú atômico, requisitos específicos, marcha contínua e retorno normal, concessões administrativas e autorizações OK')

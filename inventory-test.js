const assert=require('node:assert/strict')
let w=pioneerWorld(100000);ensureLayout(w)
assert.equal(itemCatalog.length,59);assert.equal(new Set(itemCatalog.map(i=>i.id)).size,59)
let id=0,run=(type,payload,priv=false,cmdId='test-'+(++id))=>decide(w,{worldId:'vale-01',expectedVersion:w.v,commandId:cmdId,type,payload},null,priv)
let old=structuredClone(w)
assert.equal(run('admin',{target:0,action:'item',item:'royal',n:9}).error,'FORBIDDEN')
assert.deepEqual(w,old)
assert.equal(run('useItem',{item:'wood100',n:1}).error,'ITEM_EMPTY')
assert.equal(run('useItem',{item:'supplies',n:1}).error,undefined)
assert.equal(itemCount(w,'supplies'),0);assert.equal(itemCount(w,'wood100'),1)
assert.equal(run('useItem',{item:'wood100',n:1}).error,undefined);assert.equal(w.r[0],300)
assert.equal(run('admin',{target:0,action:'resource',i:0,n:4000},true).error,undefined)
assert.equal(w.r[0],4300);assert.equal(w.pending[0],0) // estoque sem teto
assert.equal(run('admin',{target:0,action:'resource',i:0,n:-3000},true).error,undefined)
assert.equal(w.r[0],1300);assert.equal(w.pending[0],0)
assert.equal(run('admin',{target:0,action:'building',i:2,n:3},true).error,'REQUIREMENT')
assert.equal(run('admin',{target:0,action:'building',i:0,n:5},true).error,undefined)
for(let i=1;i<16;i++)if(i!==13)assert.equal(run('admin',{target:0,action:'building',i,n:1},true).error,undefined)
assert(validLayout(w));assert(valid(w))
for(const d of itemCatalog)assert.equal(run('admin',{target:0,action:'item',item:d.id,n:3},true).error,undefined)
for(const d of itemCatalog.filter(d=>d.kind==='resource'||d.kind==='chest'||d.kind==='xp'||d.kind==='gear'||d.kind==='recruit')){
 let before=itemCount(w,d.id),r=run('useItem',{item:d.id,i:0,n:1})
 assert.equal(r.error,undefined,d.id);assert.equal(itemCount(w,d.id),before-1,d.id)
}
let live=w.inventory.military
assert.equal(run('useItem',{item:'military',n:100000}).error,'ITEM_EMPTY');assert.equal(w.inventory.military,live)
w.region.shield=0;assert.equal(run('useItem',{item:'shield1',n:1}).error,undefined)
assert.equal(run('useItem',{item:'shield1',n:1}).error,undefined);assert.equal(w.region.shield,w.t+7200000)
assert.equal(run('useItem',{item:'shield8',n:1}).error,undefined)
w.region.breach=90;w.hurt=[20,0,0,0];assert.equal(run('useItem',{item:'repair',n:1}).error,undefined);assert.equal(w.region.breach,40)
assert.equal(run('useItem',{item:'medkit',n:1}).error,undefined);assert.equal(w.hurt[0],10)
for(const [d,kind] of [['speed30','build'],['speed300','build'],['speed3600','build'],['build900','build'],['research900','tech'],['train900','train'],['heal900','heal']]){
 let j={id:++w.id,start:w.t,end:w.t+7200000,kind,q:kind==='train'?'train0':kind,i:kind==='train'?0:1,a:[1,0,0,0],cost:zero()}
 w.jobs=[j]
 assert.equal(run('useItem',{item:d,i:j.id,n:1}).error,undefined,d)
 assert(w.jobs[0].end<j.end)
 w.jobs=[]
}
let march={id:++w.id,start:w.t,end:w.t+100000,kind:'out',q:'Lia',p:first,a:[1,0,0,0],cost:zero(),action:'attack'}
w.jobs=[march]
assert.equal(run('useItem',{item:'march25',i:march.id,n:1}).error,undefined)
assert.equal(w.jobs[0].end,w.t+75000);w.jobs=[]
assert.equal(run('admin',{target:1,action:'item',item:'royal',n:5},true).error,undefined);assert.equal(itemCount(w.bots[0],'royal'),5)
assert.equal(run('admin',{target:1,action:'troops',i:0,n:20},true).error,undefined)
assert.equal(w.audit[0].target,1)
assert(valid(w))
let migrated=newWorld(0)
for(const b of governors(migrated)){delete b.inventory;delete b.audit;delete b.dailyNext;delete b.dailyStep}
assert(valid(migrate(migrated)));assert.equal(itemCount(migrated,'speed30'),4)
assert.equal(new Set(dailyItems).size,36)
assert.equal(run('dailyItem',{}).error,'REQUIREMENT')
w.dailyNext=w.t;let qty=itemCount(w,dailyItems[w.dailyStep]);assert.equal(run('dailyItem',{}).error,undefined);assert.equal(itemCount(w,'wood100'),qty+1);assert.equal(run('dailyItem',{}).error,'REQUIREMENT')
console.log('44 items, consumption, overflow, queues, gear, recruits, migration, admin authentication and audit OK')

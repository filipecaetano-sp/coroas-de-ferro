const assert=require('node:assert/strict')
const realm=()=>{const w=newWorld(0);w.bots.forEach(b=>b.next=day*3);return w}
let w=realm(),before=structuredClone(w),imperialCells=[]
for(let x=capital[0]-30;x<=capital[0]+30;x++)for(let y=capital[1]-30;y<=capital[1]+30;y++)if(capitalDistrict([x,y]))imperialCells.push([x,y])
assert.ok(imperialCells.length>500)
assert.equal(tile(capital).k,6)
assert.ok(governors(w).every(b=>!capitalDistrict(b.base)))
assert.equal(imperialCells.filter(p=>tile(p).k===6).length,imperialCells.length)
assert.throws(()=>act(w,'march',{p:[capital[0],capital[1]-1],action:'scout',a:[1,0,0,0]}))
assert.throws(()=>act(w,'royalAppoint',{i:3,p:seats[0]}),/ROYAL/)
assert.deepEqual(w.court,before.court)
w.cup.entries=[0,1];w.cup.totals[0]=1100000;w.cup.totals[1]=1000
simulate(w,finalBell)
assert.equal(w.cup.winner,0)
assert.equal(w.royalRole,0)
assert.equal(new Set(w.court.holders).size,7)
assert.deepEqual(w.court.holders.slice(1),courtCandidates(w).slice(0,6))
assert.ok(valid(w))
assert.equal(royalAttack(w),.05);assert.equal(royalDefense(w),.05)
const b=governors(w)[w.court.holders[3]]
assert.equal(plan(b,1).sec,Math.ceil(levelCost(1,b.levels[1]+1).sec*.9))
const tech=governors(w)[w.court.holders[4]]
assert.equal(techPlan(tech,0).sec,22)
const ch=governors(w)[w.court.holders[1]]
assert.equal(marchSeconds(w,ch,home,[1,0,0,0]),Math.ceil(Math.ceil(travel(home,[1,0,0,0],ch.base)*(1-clanLevel(w,ch.region.clan)*.03))*.9))
const trainer=governors(w)[w.court.holders[2]]
assert.equal(train(trainer,0,10).sec,18)
const intend=governors(w)[w.court.holders[5]]
assert.equal(cargo(intend,{a:[10,0,0,0],q:'Lia'}),132)
const guardian=governors(w)[w.court.holders[6]]
assert.equal(royalDefense(guardian),.05)
const candidate=governors(w)[courtCandidates(w).at(-1)]
const spectator=governors(w).find((b,i)=>i>0&&!w.court.holders.includes(i)&&!courtCandidates(w).includes(i))
assert.throws(()=>act(spectator,'royalAppoint',{i:3,p:candidate.base},w),/ROYAL/)
assert.throws(()=>act(ch,'royalAppoint',{i:1,p:candidate.base},w),/ROYAL/)
assert.throws(()=>act(ch,'royalAppoint',{i:3,p:ch.base},w),/ROYAL/)
assert.throws(()=>act(w,'royalAppoint',{i:3,p:spectator.base}),/ROYAL/)
act(ch,'royalAppoint',{i:3,p:candidate.base},w)
assert.equal(candidate.royalRole,3);assert.equal(b.royalRole,-1)
assert.ok(valid(w))
act(w,'royalAppoint',{i:3,n:-1})
assert.equal(candidate.royalRole,-1)
act(w,'royalAppoint',{i:3,p:candidate.base})
const holders=w.court.holders.slice()
simulate(w,cycle+registration)
assert.deepEqual(w.court.holders,holders)
assert.equal(royalAttack(w),0)
assert.equal(plan(candidate,1).sec,levelCost(1,candidate.levels[1]+1).sec)
assert.throws(()=>act(w,'royalAppoint',{i:3,n:-1}),/ROYAL/)
simulate(w,cycle+finalBell)
assert.equal(royalAttack(w),.05)
assert.deepEqual(w.court.holders,holders)
let invalid=structuredClone(w);invalid.court.holders[3]=invalid.court.holders[0];assert.ok(!valid(invalid))
let migrated=realm();migrated.cup.done=true;migrated.cup.entries=[0];migrated.cup.winner=0;migrated.cup.totals[0]=900000
for(const q of governors(migrated)){delete q.court;delete q.royalRole}
const stock=migrated.r.slice();migrate(migrated);assert.equal(migrated.royalRole,0);assert.deepEqual(migrated.r,stock);assert.ok(valid(migrated))
let old=realm();act(old,'march',{p:starterWood,action:'gather',a:[10,0,0,0]});old.jobs[0].p=[capital[0],capital[1]-1];simulate(old,100000)
assert.equal(sum(old.army),20);assert.equal(sum(old.hurt),0);assert.deepEqual(old.r,[1500,1500,600,200]);assert.match(old.mail.at(-1).title,/Distrito imperial/);assert.ok(valid(old))
console.log('Imperial district, 7 royal offices, influence ranking, command permissions, six bonuses, phase suspension, migration and safe withdrawal OK')

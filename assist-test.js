// Reforço entre jogadores humanos: capacidade, combate com todas as classes, recolhimento e conservação.
const assert=require('node:assert/strict')
const w=pioneerWorld(100000);delete w.layout
const [m,v]=[w.bots[0],w.bots[1]];m.human=v.human=true;m.next=v.next=Number.MAX_SAFE_INTEGER
for(const b of [w,m,v]){b.levels=b.levels.map(()=>10);b.region.shield=0;b.r=[1e6,1e6,1e6,1e6];b.jobs=[]}
w.region.clan=m.region.clan=0;v.region.clan=1;delete w.alliances;ensureAlliances(w)
w.army=[500,300,200,0];m.army=[100,100,0,0];v.army=[900,900,600,0]
const soma=b=>sum(militaryLedger(b).map(x=>x.total))+sum(b.dead)
const antes=[w,m,v].map(soma)
assert.throws(()=>act(w,'march',{p:v.base,a:[10,0,0,0],action:'assist'},w),/INVALID/,'não reforça quem não é aliado')
m.levels[14]=1
assert.throws(()=>act(w,'march',{p:m.base,a:[200,101,0,0],action:'assist'},w),/ASSIST_FULL/)
m.levels[14]=10
act(w,'march',{p:m.base,a:[200,100,100,0],action:'assist'},w)
const id=w.jobs.at(-1).id,chegada=w.jobs.at(-1).end
simulate(w,chegada)
const posto=w.jobs.find(j=>j.id===id);assert.equal(posto.kind,'hold');assert.equal(posto.end-w.t,RULES.alianca.reforcoMs)
assert.equal(stationed(w,m).length,1,'reforço do jogador conta na defesa')
// ataque contra a cidade reforçada: todas as classes defendem e sofrem baixas
act(v,'march',{p:m.base,a:[300,300,200,0],action:'raid',confirm:true},w)
const ataque=v.jobs.at(-1);simulate(w,ataque.end)
assert.equal(ataque.guard?.[2],100,'cavalaria do reforço entrou na defesa')
assert(sum(posto.a)+sum(posto.wounds)+sum(posto.loss)===400,'baixas do reforço contabilizadas')
assert(sum(posto.loss)+sum(posto.wounds)>0)
assert.deepEqual([w,m,v].map(soma),antes,'nenhuma tropa criada ou perdida sem registro')
assert(valid(w))
act(w,'recall',{i:id},w);assert.equal(w.jobs.find(j=>j.id===id).kind,'back')
simulate(w,w.t+86400000);assert.equal(w.jobs.filter(j=>j.p).length,0);assert.deepEqual([w,m,v].map(soma),antes);assert(valid(w))
console.log('reforço entre jogadores OK')

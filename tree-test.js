{
const ok=(c,m)=>{if(!c)throw Error(m)},w=pioneerWorld(0)
w.bots.forEach(b=>b.next=1e15);w.levels=names.map(()=>0);w.levels[0]=25;w.levels[8]=20;w.levels[12]=10;w.levels[4]=10;w.r=[9e8,9e8,9e8,9e8];delete w.layout;delete w.cityLayoutRevision;ensureLayout(w)
const tech=i=>{try{decide(w,{commandId:'t'+i+'-'+w.v+'-'+Math.random(),worldId:'vale-01',expectedVersion:w.v,type:'tech',payload:{i}},undefined,false);return w.jobs.some(j=>j.kind==='tech'&&j.i===i)}catch{return false}}
const end=()=>{w.jobs=[]}
const r=tech(3);ok(!w.jobs.length,'arquitetura bloqueada sem economia')
ok(tech(1),'economia livre');end();w.tech[1]=1;ok(tech(3),'arquitetura liberada');end()
w.tech[5]=2;ok(!researchMissing(w,3).length&&researchMissing(w,5).length===1&&valid(w),'save antigo mantém níveis')
ok(trapCapacity(w)===500,'capacidade base');w.tech[9]=10;ok(trapCapacity(w)===750,'engenharia')
const base=reserve(w);w.tech[8]=10;ok(reserve(w)===Math.round(base*1.5),'cofres')
const t0=royalTime(w,'march',1000);w.tech[7]=10;ok(royalTime(w,'march',1000)<t0,'estradas')
const old=JSON.parse(JSON.stringify(pioneerWorld(0)));old.tech=old.tech.slice(0,7);old.bots.forEach(b=>b.tech=b.tech.slice(0,7));ok(valid(migrate(old))&&old.tech.length===research.length&&old.bots[0].tech.length===research.length,'migração')
console.log('Árvore da Academia OK')
}

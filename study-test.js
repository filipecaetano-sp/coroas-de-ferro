// Pesquisas novas: requisito, efeito real nos tempos, conclusão e migração de save antigo.
const A=require('node:assert')
let w=pioneerWorld(0);ensureLayout(w);w.levels=names.map((_,i)=>i<16?10:0);w.layout=undefined;ensureLayout(w);w.r=w.r.map(()=>cap(w))
const cmdo=(type,payload)=>decide(w,{commandId:type+w.v+Math.random(),worldId:'vale-01',expectedVersion:w.v,type,payload},null)
const antes={obra:plan(w,1).sec,tropa:train(w,0,50).sec,cura:healPlan(50,w).sec,pesq:techPlan(w,1).sec}
A.equal(researchLimit(w,3),5);A.equal(researchLimit(w,5),3)
A.equal(cmdo('tech',{i:3}).error,'REQUIREMENT');w.tech[1]=1;A.equal(cmdo('tech',{i:3}).error,undefined);simulate(w,w.jobs[0].end);A.equal(w.tech[3],1);A.ok(valid(w))
w.tech=research.map((_,i)=>[0,0,0,5,5,3,5][i]||0)
A.ok(plan(w,1).sec<antes.obra);A.ok(train(w,0,50).sec<antes.tropa);A.ok(healPlan(50,w).sec<antes.cura);A.ok(techPlan(w,1).sec<antes.pesq);A.ok(valid(w))
const velho=structuredClone(w);for(const b of [velho,...velho.bots])b.tech=b.tech.slice(0,3)
const novo=migrate(velho);A.equal(novo.tech.length,research.length);A.ok(valid(novo))
console.log('pesquisas ok')

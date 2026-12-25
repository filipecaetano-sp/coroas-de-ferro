// Conclusão grátis e metas do reino: regras, prêmios e validade do save.
const A=require('node:assert')
let w=pioneerWorld(0);ensureLayout(w)
const cmdo=(type,payload)=>decide(w,{commandId:type+w.v+Math.random(),worldId:'vale-01',expectedVersion:w.v,type,payload},null)
A.equal(cmdo('build',{i:1,lot:suggestParcel(w,1)}).error,undefined)
const job=w.jobs[0];job.end=w.t+301000
A.equal(cmdo('finish',{i:job.id}).error,'REQUIREMENT')
job.end=w.t+200000
A.equal(cmdo('finish',{i:job.id}).error,undefined);simulate(w,w.t+1);A.equal(w.jobs.length,0);A.equal(w.levels[1],1);A.ok(valid(w))
A.equal(cmdo('goal',{i:0}).error,'REQUIREMENT')
w.levels[0]=2;const antes=w.r[0]
A.equal(cmdo('goal',{i:0}).error,undefined);A.equal(w.goals[0],1);A.equal(w.inventory.speed300,2);A.ok(w.r[0]>antes);A.ok(valid(w))
A.equal(cmdo('goal',{i:0}).error,'REQUIREMENT');A.ok(valid(migrate(structuredClone(w))))
console.log('gameplay ok')

// Regressões: prêmio com pilha cheia, metas adulteradas e favorito sem coordenada.
w.goals=[0,0,0,0];w.inventory={speed300:itemLimit};w.levels[0]=2
A.equal(cmdo('goal',{i:0}).error,undefined);A.equal(w.inventory.speed300,itemLimit);A.ok(valid(w))
A.equal(cmdo('fav',{}).error,'INVALID')
w.goals=[-1,0,0,0];A.equal(valid(w),false)
console.log('regressões ok')

// Desbloqueio por nível do castelo: bloqueio, liberação, progresso preservado e sem impasse.
const A=require('node:assert')
for(let i=1;i<16;i++)for(let l=1;l<=12;l++){const w=pioneerWorld(0);w.levels=names.map((_,k)=>k===0?l:0);
 A.equal(castleLock(w,i)>0,l<UNLOCKS[i].nivel);if(castleLock(w,i))A.ok(plan(w,i).req.some(r=>r[0]===0&&r[1]>=UNLOCKS[i].nivel))}
const v=pioneerWorld(0);v.levels[10]=2;A.equal(castleLock(v,10),0)
// Todo pré-requisito do castelo já está liberado no nível em que é exigido.
for(let n=1;n<=15;n++){const w=pioneerWorld(0);w.levels=names.map((_,k)=>k===0?n:0);for(const [k] of plan(w,0).req)A.ok(UNLOCKS[k].nivel<=n,'castelo '+n+' exige '+names[k])}
console.log('desbloqueios ok')

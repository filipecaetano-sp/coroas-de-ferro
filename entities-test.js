// Divisão em entidades: ida e volta sem perdas, identificadores únicos e gravação só do que muda.
{
const A=require('node:assert/strict')
const w=newWorld(Date.UTC(2027,0,1));ensureLayout(w)
for(const b of w.bots){b.levels[0]=12;b.r=[2e5,2e5,2e5,2e5]}
for(let h=1;h<=200;h++)simulate(w,w.t+900000)
A.ok(valid(w))
const lista=toEntities(w),volta=fromEntities(lista)
A.deepEqual(JSON.parse(JSON.stringify(volta)),JSON.parse(JSON.stringify(w)),'sem perdas');A.ok(valid(migrate(volta)))
A.equal(new Set(lista.map(e=>e.id)).size,lista.length)
A.ok(lista.every(e=>e.id&&e.type&&Number.isInteger(e.owner)&&e.schema===ENTITY_SCHEMA))
for(const t of ['kingdom','player','city','research','inventory','equipment','army','report','alliance','estates'])A.ok(lista.some(e=>e.type===t),t)
const base=new Map(lista.map(e=>[e.id,e]))
A.equal(diffEntities(base,toEntities(w),2).changed.length,0,'nada muda sem evento')
w.bots[0].army[0]+=5
const d=diffEntities(base,toEntities(w),3)
A.deepEqual(d.changed.map(e=>e.id),['army:1']);A.equal(d.changed[0].rev,3)
A.throws(()=>fromEntities(lista.filter(e=>e.owner!==4)),/SAVE/,'faltando um governador não vira partida')
console.log('entidades OK',lista.length)
}

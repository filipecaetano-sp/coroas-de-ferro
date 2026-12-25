// Ferraria e equipamentos: requisitos, materiais, fila, bônus, conjunto, limites, migração e anti-abuso.
const A=require('node:assert/strict')
const T0=Date.UTC(2027,0,1)
const w=pioneerWorld(T0);ensureLayout(w)
w.levels=names.map(()=>0);for(const i of [0,1,5,6,7,4,12])w.levels[i]=30;w.levels[8]=10;w.levels[FERRARIA]=30
w.bots.forEach(b=>b.next=1e15);w.r=[1e9,1e9,1e9,1e9];delete w.layout;delete w.cityLayoutRevision;ensureLayout(w)
const cmd=(type,p)=>act(w,type,p,w)
for(let r=1;r<=5;r++)w.inventory['mat'+r]=2000
const forjar=(slot,line,rarity,tier)=>{cmd('forge',{i:slot,line,rarity,tier});const j=w.jobs.find(j=>j.kind==='forge');simulate(w,j.end,w);return w.gear.items.at(-1)}
// requisitos
w.levels[FERRARIA]=1;A.throws(()=>cmd('forge',{i:0,line:0,rarity:1,tier:0}),/REQUIREMENT/);A.throws(()=>cmd('forge',{i:9,line:0,rarity:0,tier:0}),/INVALID/);w.levels[FERRARIA]=30
w.lordXP=0;A.throws(()=>cmd('forge',{i:0,line:0,rarity:0,tier:4}),/LORD_LEVEL/);w.lordXP=lordXPFor(LORD_MAX)
const antes=w.r[0],mats=itemCount(w,'mat1')
cmd('forge',{i:0,line:0,rarity:0,tier:0});A.ok(w.r[0]<antes);A.equal(itemCount(w,'mat1'),mats-4);A.ok(valid(w),'fila de forja válida')
A.throws(()=>cmd('forge',{i:1,line:0,rarity:0,tier:0}),/QUEUE_BUSY/)
cmd('cancel',{i:w.jobs.find(j=>j.kind==='forge').id});A.equal(itemCount(w,'mat1'),mats,'materiais devolvidos');A.ok(w.r[0]<antes,'cancelar não gera lucro')
const arma=forjar(0,0,0,0);A.equal(w.gear.items.length,1)
// equipar e efeito real
const atk0=modifierSum(w,'ataque'),def0=modifierSum(w,'defesa')
cmd('equip',{n:arma.id});A.ok(modifierSum(w,'ataque')>atk0);A.equal(modifierSum(w,'defesa'),def0,'uma peça militar não dá defesa')
// conjunto e teto
const pecas=[0,1,2,3,4,5].map(s=>forjar(s,0,4,4));for(const p of pecas)cmd('equip',{n:p.id})
for(const p of pecas)while(p.plus<10)cmd('enhance',{n:p.id})
A.ok(gearBonus(w,0)<=RULES.equipamento.teto[0]+1e-9&&gearBonus(w,0)>.3);A.equal(gearBonus(w,1),0)
A.throws(()=>cmd('enhance',{n:pecas[0].id}),/REQUIREMENT/)
// misturar especializações não passa do que uma só entrega
const pura=gearBonus(w,0);const def=[0,1,2].map(s=>forjar(s,1,4,4));for(const p of def)cmd('equip',{n:p.id})
A.ok(gearBonus(w,0)<pura&&gearBonus(w,1)>0&&gearBonus(w,0)+gearBonus(w,1)<pura*1.5,'sem combinação superior em tudo')
// trava com tropas fora
w.jobs.push({kind:'back',q:'Lia',id:++w.id,p:w.bots[0].base.slice(),a:[0,0,0,0],cost:zero(),start:w.t,end:w.t+60000,action:'scout'})
A.throws(()=>cmd('unequip',{i:0}),/GEAR_LOCKED/);A.throws(()=>cmd('equip',{n:pecas[0].id}),/GEAR_LOCKED/);w.jobs.pop()
// desmanche e fusão
A.throws(()=>cmd('salvage',{n:def[0].id}),/REQUIREMENT/,'equipada não desmancha')
const m5=itemCount(w,'mat5');cmd('salvage',{n:pecas[0].id});A.equal(itemCount(w,'mat5'),m5+2)
const m1=itemCount(w,'mat1'),m2=itemCount(w,'mat2');cmd('combine',{item:'mat1'});A.equal(itemCount(w,'mat1'),m1-4);A.equal(itemCount(w,'mat2'),m2+1)
A.throws(()=>cmd('combine',{item:'mat5'}),/INVALID/);A.ok(valid(w))
// save antigo: as três peças viram peças equivalentes, equipadas, sem perda
const velho=JSON.parse(JSON.stringify(pioneerWorld(T0)));velho.region.gear=[1,1,1,0];delete velho.gear
const novo=migrate(velho);A.equal(novo.gear.items.length,3);A.equal(novo.gear.worn.filter(Boolean).length,3);A.deepEqual(novo.region.gear,[0,0,0,0]);A.ok(valid(novo))
A.equal(migrate(novo).gear.items.length,3,'migrar duas vezes não duplica')
console.log('equipamento ok')

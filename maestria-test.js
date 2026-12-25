// Consumo militar por degrau e pesquisas de maestria (fim de jogo).
const A=require('node:assert/strict')
let w=pioneerWorld(0);ensureLayout(w);w.levels=names.map(()=>0);w.levels[0]=28;w.levels[8]=20;w.levels[3]=1;w.levels[2]=10;w.levels[9]=10;w.levels[10]=10;w.levels[11]=10;delete w.layout;delete w.cityLayoutRevision;ensureLayout(w)
// requisitos: cada maestria abre num nível próprio da Academia; a de cerco é a novidade do nível 28
A.deepEqual([10,11,12,13,14,15].map(i=>researchLimit(w,i)>0),[false,false,false,false,false,false])
w.levels[8]=28
A.deepEqual([10,11,12,13,14,15].map(i=>researchLimit(w,i)>0),[true,true,true,true,true,false])
A.equal(researchLimit(w,13),1);w.levels[8]=27;A.equal(researchLimit(w,13),0);w.levels[8]=40;A.equal(researchLimit(w,13),10)
// custo cresce e é grande perto do que se produz; efeito entra no combate, na cura e na marcha
const p0=techPlan(w,10);w.tech[10]=5;const p5=techPlan(w,10);A.ok(p5.cost[0]>p0.cost[0]*4&&p5.sec>p0.sec);w.tech[10]=0
const forte=combatKit(w);w.tech[10]=10;const kit=combatKit(w)
A.ok(Math.abs(kitPower(kit,0,0)/kitPower(forte,0,0)-1.2)<1e-9);A.equal(kitPower(kit,0,1),kitPower(forte,0,1));A.equal(kitPower(kit,1,0),kitPower(forte,1,0))
const leitos=beds(w),marcha=marchSize(w);w.tech[14]=10;w.tech[15]=10
A.equal(beds(w),Math.floor(leitos*1.3));A.equal(marchSize(w),Math.floor(marcha*1.2))
// degraus: poder por vaga sobe, poder por recurso cai; promover nunca é mais barato que a diferença de preço
for(let t=2;t<=10;t++){A.ok(tierPrice(t)>tierPrice(t-1));A.ok(tierPower(t)/tierPrice(t)<tierPower(t-1)/tierPrice(t-1))}
for(let t=1;t<10;t++){w.tier=[t,1,1,1];w.army=[1000,0,0,0];const c=promotionPlan(w,0).cost,dif=payable(w,TRAIN_COST[0]).map(v=>v*1050*(tierPrice(t+1)-tierPrice(t)));c.forEach((v,k)=>A.ok(v>=Math.floor(dif[k])))}
// sustento e cura acompanham o degrau; cura nunca cobra mais do que se tem
w.tier=[1,1,1,1];const u1=upkeepPerHour(w);w.tier=[10,1,1,1];A.ok(upkeepPerHour(w)>u1)
w.hurt=[500,300,0,0];w.r=[5000,5000,5000,5000];const n=healMax(w);A.ok(n>0&&n<800);A.ok(healPlan(n,w).cost.every((v,k)=>v<=w.r[k]));A.ok(healPlan(n+1,w).cost.some((v,k)=>v>w.r[k]))
// save com 10 pesquisas ganha as novas zeradas, sem perder as antigas
const velho=JSON.parse(JSON.stringify(pioneerWorld(0)));velho.levels[0]=10;velho.levels[8]=8;delete velho.layout;delete velho.cityLayoutRevision;ensureLayout(velho);velho.tech=velho.tech.slice(0,10);velho.tech[1]=3;velho.bots.forEach(b=>b.tech=b.tech.slice(0,10))
const novo=migrate(velho);A.equal(novo.tech.length,research.length);A.equal(novo.tech[1],3);A.ok(valid(novo))
console.log('maestria ok')

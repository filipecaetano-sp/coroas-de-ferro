// Degraus: liberação, custo exato, bloqueios sem alteração parcial, combate e migração.
const ok=(c,m)=>{if(!c)throw Error('FALHA '+m)}
let n=0
const cmd=(s,type,payload={})=>decide(s,{commandId:'m'+(++n),worldId:'vale-01',expectedVersion:s.v,type,payload},null)
const w=pioneerWorld(0);w.bots.forEach(b=>b.next=1e15);w.levels[0]=10;w.levels[2]=3;w.layout=undefined;ensureLayout(w);w.army=[100,0,0,0];w.r=[1e7,1e7,1e7,1e7]
const igual=()=>JSON.stringify([w.army,w.r,w.tier,w.jobs])
let a=igual();ok(cmd(w,'promote',{i:0,n:1}).error==='REQUIREMENT'&&a===igual(),'bloqueia sem quartel 4')
w.levels[2]=4;const d=promotionPlan(w,0),r=w.r.slice(),custo1=train(w,0,10).cost
ok(!cmd(w,'promote',{i:0,n:1}).error,'promove')
ok(w.tier[0]===2&&w.army[0]===100&&w.r.every((v,k)=>v===r[k]-d.cost[k]),'custo exato e nenhuma tropa criada')
a=igual();ok(cmd(w,'promote',{i:0,n:1}).error&&a===igual(),'comando repetido não promove duas vezes')
ok(train(w,0,10).cost[1]>custo1[1],'treino no degrau novo custa mais')
w.levels[2]=7;ok(!cmd(w,'train',{i:0,n:10}).error,'treino');a=igual();ok(cmd(w,'promote',{i:0,n:2}).error==='REQUIREMENT'&&a===igual(),'bloqueia com treino em curso')
const m=militaryLedger(w)[0];ok(m.queued===10&&m.total===110,'registro soma a fila')
ok(cmd(w,'promote',{i:7,n:1}).error,'classe inválida')
const base=fight([100,0,0,0],[100,0,0,0]),forte=fight([100,0,0,0],[100,0,0,0],0,0,0,0,0,[4,1,1,1])
ok(forte.win&&forte.left[0]>base.left[0],'degrau melhora o combate')
ok(JSON.stringify(base)===JSON.stringify(fight([100,0,0,0],[100,0,0,0],0,0,0,0,0,[1,1,1,1],[1,1,1,1])),'degrau 1 não muda nada')
for(let t=1;t<=10;t++){const x=fight([37,11,5,2],[1,0,0,0],0,0,0,0,0,[t,t,t,t]);ok(x.left.join()==='37,11,5,2'||x.left[0]<=37,'sem tropas criadas '+t)}
ok(valid(w),'save válido');delete w.tier;const mig=migrate(w);ok(mig.tier.join()==='1,1,1,1'&&valid(mig),'save antigo migra')
console.log('Degraus de tropa OK')

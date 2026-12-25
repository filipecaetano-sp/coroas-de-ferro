// Especializações e excedente de feridos.
const ok=(c,m)=>{if(!c)throw Error('FALHA '+m)}
let n=0
const cmd=(s,type,payload={})=>decide(s,{commandId:'b'+(++n),worldId:'vale-01',expectedVersion:s.v,type,payload},null)
let w=pioneerWorld(0);w.bots.forEach(b=>b.next=1e15);w.levels[0]=10;w.levels[2]=6;w.layout=undefined;ensureLayout(w);w.army=[80,0,0,0];w.r=[1e7,1e7,1e7,1e7]
ok(cmd(w,'specialize',{i:0,n:1}).error==='REQUIREMENT','exige escola 7')
w.levels[2]=7;const r=w.r.slice(),d=branchPlan(w,0,1)
ok(!cmd(w,'specialize',{i:0,n:1}).error&&w.branch[0]===1&&w.army[0]===80&&w.r.every((v,k)=>v===r[k]-d.cost[k]),'adota com custo exato')
ok(cmd(w,'specialize',{i:0,n:1}).error&&cmd(w,'specialize',{i:3,n:1}).error&&cmd(w,'specialize',{i:0,n:9}).error,'repetida, cerco e inexistente recusadas')
const A=[100,0,0,0],base=fight(A,A),guardas=fight(A,A,0,0,0,0,0,{tier:[1,1,1,1],branch:[0,0,0]},{tier:[1,1,1,1],branch:[1,0,0]})
ok(guardas.enemy[0]>base.enemy[0],'guardas resistem mais')
ok(JSON.stringify(base)===JSON.stringify(fight(A,A,0,0,0,0,0,combatKit({}),[1,1,1,1])),'sem especialização nada muda')
ok(valid(w),'save válido');delete w.branch;w=migrate(w);ok(w.branch.join()==='0,0,0'&&valid(w),'save antigo migra')
// hospital: o que não cabe nos leitos morre; nada se perde nem se cria
w.levels[3]=1;w.hurt=[0,0,0,0];w.region.reserved=0;w.dead=[0,0,0,0]
const x=harm(w,[2000,0,0,0],[0,0,0,0]);ok(x.w[0]===beds(w)&&x.w[0]+x.loss[0]===2000&&w.dead[0]===x.loss[0],'excedente do hospital')
console.log('Especializações e hospital OK')

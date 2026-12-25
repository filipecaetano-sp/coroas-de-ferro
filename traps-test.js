// Armadilhas: capacidade, custo, fila, consumo em combate, motor determinístico e migração.
const ok=(c,m)=>{if(!c)throw Error('FALHA '+m)}
let n=0
const cmd=(s,type,payload={})=>decide(s,{commandId:'t'+(++n),worldId:'vale-01',expectedVersion:s.v,type,payload},null)
let w=pioneerWorld(0);w.bots.forEach(b=>b.next=1e15);w.levels[0]=8;w.levels[12]=2;w.layout=undefined;ensureLayout(w);w.r=[1e6,1e6,1e6,1e6]
ok(cmd(w,'trap',{n:101}).error==='REQUIREMENT'&&!w.jobs.length,'respeita a capacidade')
ok(cmd(w,'trap',{n:-3}).error,'quantidade inválida')
const r=w.r.slice(),p=trapPlan(w,50)
ok(!cmd(w,'trap',{n:50}).error&&w.traps===0,'entra na fila')
ok(w.r.every((v,k)=>v===r[k]-p.cost[k]),'custo exato')
ok(cmd(w,'trap',{n:10}).error==='QUEUE_BUSY','uma fila')
ok(valid(w),'save com fila');simulate(w,w.t+3600000);ok(w.traps===50,'conclui');simulate(w,w.t+3600000);ok(w.traps===50,'não conclui duas vezes')
const a=[100,0,0,0],d=[50,0,0,0],sem=fight(a,d),com=fight(a,d,0,0,0,0,0,[1,1,1,1],[1,1,1,1],30)
// As armadilhas nunca derrubam mais que 20% da vida do atacante: 100 infantes perdem no máximo o equivalente ao teto.
const teto=Math.ceil(100*stats[0][2]*RULES.combate.armadilhaTeto/TRAP_DAMAGE)
ok(sem.trapped===0&&com.trapped===Math.min(30,teto)&&com.left[0]<sem.left[0],'armadilhas ferem o atacante')
ok(fight([1000,0,0,0],d,0,0,0,0,0,[1,1,1,1],[1,1,1,1],30).trapped===30,'abaixo do teto todas disparam')
ok(fight([1,0,0,0],d,0,0,0,0,0,[1,1,1,1],[1,1,1,1],500).trapped===1,'só consome o necessário')
ok(JSON.stringify(com)===JSON.stringify(fight(a,d,0,0,0,0,0,[1,1,1,1],[1,1,1,1],30)),'determinístico')
ok(com.log.length===com.rounds,'registro por rodada')
delete w.traps;w=migrate(w);ok(w.traps===0&&valid(w),'save antigo migra')
console.log('Armadilhas OK')

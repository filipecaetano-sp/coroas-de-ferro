// Avanço temporal administrativo: usa o motor real, é comando privilegiado, atômico e limitado.
{
const ok=(c,m)=>{if(!c)throw Error('FALHA '+m)}
let n=0
const cmd=(s,payload,priv=true)=>decide(s,{commandId:'adm'+(++n),worldId:'vale-01',expectedVersion:s.v,type:'admin',payload},null,priv)
const w=pioneerWorld(0);ensureLayout(w);w.r=[1e6,1e6,1e6,1e6]
act(w,'build',{i:1,lot:suggestParcel(w,1)})
const fim=w.jobs[0].end,antes=w.bots.map(b=>sum(b.levels))
ok(cmd(w,{target:0,action:'advanceTime',n:10},false).error==='FORBIDDEN'&&w.t===0,'exige privilégio')
ok(!cmd(w,{target:0,action:'advanceTime',n:1}).error,'1 min')
ok(w.t===60000&&w.clockOffset===60000,'mundo e deslocamento avançam juntos')
ok(!cmd(w,{target:0,action:'advanceTime',n:43200}).error,'30 dias')
ok(w.t===60000+43200*60000&&w.levels[1]===1&&!w.jobs.some(j=>j.end===fim),'fila concluída pelo motor')
ok(w.bots.every((b,i)=>sum(b.levels)>antes[i]),'rivais evoluem durante todo o período')
ok(valid(w),'estado válido')
for(const x of [0,-5,1.5,525601,1e12,'10',null])ok(cmd(w,{target:0,action:'advanceTime',n:x}).error==='INVALID','recusa '+x)
// O mesmo commandId não avança duas vezes.
const c={commandId:'repetido',worldId:'vale-01',expectedVersion:w.v,type:'admin',payload:{target:0,action:'advanceTime',n:60}}
const r=decide(w,c,null,true),t=w.t,r2=decide(w,c,r,true)
ok(r2===r&&w.t===t,'reenvio idempotente')
ok(decide(w,{...c,commandId:'velho'},null,true).error==='STALE_VERSION','versão antiga recusada')
// O relógio do jogo respeita o deslocamento gravado e nunca anda para trás.
ok(gameNow(5000,1000,()=>100000)===101000,'relógio injetável com deslocamento')
ok(gameNow(500000,0,()=>100000)===500000,'relógio atrasado não regride')
console.log('Avanço temporal OK')
}

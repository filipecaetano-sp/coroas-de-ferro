// Várias marchas ao mesmo ponto nunca tiram mais do que o estoque; combates extremos conservam tropas.
{
const ok=(c,m)=>{if(!c)throw Error(m)}
for(let semente=0;semente<25;semente++){
  const w=pioneerWorld(semente*3600000)
  for(const b of [w,w.bots[0],w.bots[1]]){b.levels=b.levels.map(()=>0);for(const i of [0,3,13,15])b.levels[i]=30;b.army=[4000,4000,4000,0];b.r=[1e6,1e6,1e6,1e6]}
  ensureLayout(w);ok(valid(w),'montagem do teste inválida')
  let p=null
  for(let r=2;r<40&&!p;r++)for(let dx=-r;dx<=r&&!p;dx++){const q=[w.base[0]+dx,w.base[1]+r-Math.abs(dx)];if(inRealm(q)){const t=tile(q);if(t.k>=0&&t.k<4&&!same(q,first)&&nodeStock(w,q,w.t)>=100)p=q}}
  const k=tile(p).k,estoque=nodeStock(w,p,w.t)
  let enviadas=0
  for(const [quem,n] of [[w,400],[w,3000],[w.bots[0],2000],[w.bots[1],50]])
    try{quem.t=w.t;act(quem,'march',{p,a:[Math.min(n,marchSize(quem)),0,0,0],action:'gather'},w);enviadas++}catch(e){ok(['QUEUE_BUSY','PROTECTED','OCCUPIED'].includes(e.message),e.message)}
  ok(enviadas>=2,'poucas marchas: '+enviadas)
  let colhido=0
  const antes=[w,w.bots[0],w.bots[1]].map(b=>b.army[0]+sum(b.jobs.filter(j=>j.p).flatMap(j=>j.a))/1)
  const _back=back
  back=function(s,j,ms){if(j.action==='gather'&&same(j.p,p)){colhido+=j.loot[k]
    // Em qualquer instante, o total retirado nunca passa do estoque inicial mais o que voltou a crescer até ali.
    ok(colhido<=estoque+Math.ceil(nodeCapacity(p)*(s.t-semente*3600000)/WORLD.regenMs),'retirado acima do estoque: '+colhido+' de '+estoque)}return _back(s,j,ms)}
  for(let h=1;h<=48;h++){simulate(w,semente*3600000+h*600000);ok(valid(w),'inválido')}
  back=_back
  ok(nodeStock(w,p,w.t)>=0,'estoque negativo')
}
for(const [a,d,traps] of [[[1e6,1e6,1e6,1e6],[1e6,1e6,1e6,1e6],1e6],[[1,0,0,0],[0,0,0,1e6],0],[[0,0,0,0],[5,0,0,0],0],[[100,0,0,0],[0,0,0,0],0],[[0,3,0,0],[0,0,0,0],1e9]]){
  for(let f=0;f<4;f++){const r=fight(a,d,5,500,5,f,f,combatKit(pioneerWorld(0)),combatKit(pioneerWorld(0)),traps)
    ok(r.left.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=a[i])&&r.enemy.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=d[i]),'sobras impossíveis '+a+' x '+d)
    ok(!(r.win&&sum(r.enemy)>0),'vitória com defensor vivo')}
}
console.log('Marchas ao mesmo ponto e combates extremos OK')
}

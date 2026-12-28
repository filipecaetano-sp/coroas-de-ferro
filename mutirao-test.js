{
  const a=require('node:assert/strict'),w=newWorld(5*day),g=governors(w)
  for(const s of g){s.t+=day+1000;s.levels[0]=10;s.levels[14]=3;s.r=[100000,100000,100000,100000]}
  ensureAlliances(w)
  const casas=[g[1],g[3],g[5]],primeira=casas[0]
  for(const s of casas)s.human=true
  const dar=b=>act(b,'give',{i:0},w)
  dar(primeira);a.equal(mutirao(w,primeira).n,1)
  primeira.region.gift=0;dar(primeira);a.equal(mutirao(w,primeira).n,1)
  dar(g[7]);a.equal(mutirao(w,primeira).n,1)
  dar(casas[1])
  const terceira=casas[2]
  terceira.region.joined=w.t+RULES.alianca.trocaMs
  dar(terceira);a.equal(mutirao(w,primeira).n,2)
  terceira.region.joined=w.t-day+RULES.alianca.trocaMs;terceira.region.gift=0
  dar(terceira);a.ok(mutirao(w,primeira).ativo)
  a.equal(ajudaFila(w,primeira,{kind:'tech'}),helpSeconds(primeira)+60)
  a.equal(ajudaFila(w,primeira,{kind:'build'}),helpSeconds(primeira))
  primeira.hurt=[5,0,0,0];primeira.levels[3]=1;act(primeira,'heal',{},w)
  const j=primeira.jobs.at(-1);j.end=primeira.t+2000000
  act(primeira,'help',{i:j.id},w)
  a.equal(j.end-primeira.t,2000000-(helpSeconds(primeira)+60)*1000)
  a.throws(()=>act(primeira,'help',{i:j.id},w))
  const restored=fromEntities(toEntities(w))
  a.ok(mutirao(restored,restored.bots[0]).ativo)
  exitAlliance(w,5,'saiu')
  a.ok(!mutirao(w,primeira).ativo)
  enterAlliance(w,terceira,w.alliances.list[1])
  a.ok(!mutirao(w,terceira).pode)
  a.ok(!mutiraoValido({semana:9999,cla:0},w.t))
  for(const s of g)s.t+=day*7
  a.equal(mutirao(w,primeira).n,0);a.ok(mutirao(w,terceira).pode)
  console.log('Mutirão semanal · filiação, três casas, auxílio real, repetição, IA, troca e virada OK')
}

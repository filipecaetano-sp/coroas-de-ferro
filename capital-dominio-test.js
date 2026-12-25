// Guerra entre alianças pela capital: várias disputas reais; o trono não pode ficar com um só governante.
const assert=require('node:assert/strict')
const w=pioneerWorld(Date.UTC(2027,0,1));ensureLayout(w)
const t0=w.t,vistos=new Set(),reis={},aliancas={};let n=0
for(let h=6;h<=30*24;h+=6){simulate(w,t0+h*3600000)
  for(const r of w.imperialHistory){if(vistos.has(r.start))continue;vistos.add(r.start);if(r.winner<0||h<15*24)continue;n++
    reis[r.winner]=(reis[r.winner]||0)+1;const c=governors(w)[r.winner].region.clan;aliancas[c]=(aliancas[c]||0)+1}}
assert(n>50,'poucas disputas: '+n)
assert(Object.keys(reis).length>=6,'poucos campeões: '+JSON.stringify(reis))
assert(Math.max(...Object.values(reis))/n<.35,'domínio de um governante: '+JSON.stringify(reis))
assert(Math.max(...Object.values(aliancas))/n<.75,'domínio de uma aliança: '+JSON.stringify(aliancas))
assert(valid(w))
console.log('capital OK: '+n+' disputas, '+Object.keys(reis).length+' campeões, alianças '+JSON.stringify(aliancas))

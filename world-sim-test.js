// Simulação acelerada do reino com os rivais ativos. DIAS=n muda a duração.
{
const ok=(c,m)=>{if(!c)throw Error(m)}
function campanha(dias,historica){
const w=pioneerWorld(0);ensureLayout(w)
let espioes=0,ataques=0,ofertas=0,reforcos=0;const laudo=spyReport;spyReport=(...x)=>{espioes++;return laudo(...x)};const vistos=new Set(),marco=[]
for(let h=1;h<=dias*96;h++){
  simulate(w,h*900000)
  for(const b of w.bots){
    for(const j of b.jobs){const k=b.base+':'+j.id;if(!j.p||vistos.has(k))continue;vistos.add(k);if(j.action==='assist')reforcos++}
    ok(b.r.every(v=>v>=0&&Number.isFinite(v))&&b.army.every(v=>v>=0&&Number.isSafeInteger(v))&&b.hurt.every(v=>v>=0),'negativo')
  }
  ataques=sum(w.bots.map(b=>b.region.raids));ofertas=Math.max(ofertas,(w.offers||[]).length)
  if(h%96===0){ok(valid(w),'inválido no dia '+h/96);const L=w.bots.map(b=>b.levels[0]),A=w.bots.map(b=>sum(b.army));marco.push({dia:h/96,castelo:Math.min(...L)+'–'+Math.max(...L),exercito:Math.min(...A)+'–'+Math.max(...A),espioes,ataques,reforcos,ofertas,pesquisas:Math.max(...w.bots.map(b=>sum(b.tech)))})}
}
for(const m of marco)console.log(JSON.stringify(m))
if(!historica&&dias>=7){
  ok(marco[6].espioes>0,'a Safra não teve reconhecimento na primeira semana')
  ok(marco[6].ataques>0,'a Safra não teve ataque na primeira semana')
  ok(marco[6].ofertas>0,'a Safra não teve oferta na primeira semana')
}
ok(espioes>0,'sem reconhecimento')
}
const vigente=levelCost,relatorio=spyReport
try{
  campanha(+(process.env.DIAS||7),false)
  spyReport=relatorio
  levelCost=custoHistorico
  campanha(3,true)
}finally{levelCost=vigente;spyReport=relatorio}
console.log('Simulação do reino OK')
}

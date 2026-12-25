// Saltos de tempo (milissegundos a dez anos) com filas e marchas em andamento: nada duplica, trava ou fica negativo.
{
const ok=(c,m)=>{if(!c)throw Error(m)}
const passos=[1,999,3600000,86400000,7*86400000,30*86400000,365*86400000,3650*86400000]
for(let rodada=0;rodada<3;rodada++){
  const w=pioneerWorld(rodada*123456789);ensureLayout(w)
  for(let h=1;h<=(rodada*3)*96;h++)simulate(w,w.t+900000)
  w.r=w.r.map(()=>1e7);try{act(w,'build',{i:1,lot:w.levels[1]?undefined:suggestParcel(w,1)})}catch{}
  try{act(w,'march',{p:first,a:w.army.slice().map((v,k)=>k?0:Math.min(v,5)),action:'attack'})}catch{}
  for(const d of passos){
    const antes=Date.now();simulate(w,w.t+d)
    ok(Date.now()-antes<4000,'salto lento '+d);ok(valid(w),'inválido após salto '+d)
    for(const b of [w,...w.bots])ok([...b.r,...b.stock,...b.army,...b.hurt].every(v=>v>=0&&Number.isFinite(v)),'número após salto '+d)
    ok(w.jobs.every(j=>j.end>w.t),'fila vencida '+d)
    const copia=JSON.stringify(w);simulate(w,w.t);ok(JSON.stringify(w)===copia,'mesmo instante processado duas vezes '+d)
    simulate(w,w.t-1000);ok(JSON.stringify(w)===copia,'tempo para trás alterou a partida '+d)
  }
}
console.log('Saltos de tempo OK')
}

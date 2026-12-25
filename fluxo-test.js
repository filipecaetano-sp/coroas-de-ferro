// Jogador automático: só ações plausíveis, para alcançar treino, pesquisa, marcha, combate e cura.
let semente=11;const rnd=n=>(semente=(semente*48271)%2147483647)%n
const ok={},achados={},nota=(k,v)=>{achados[k]??={n:0,ex:v};achados[k].n++}
for(let jogo=0;jogo<3;jogo++){
 let w=pioneerWorld(0);w.levels=names.map((_,i)=>i<16?8+jogo*6:0);w.layout=undefined;ensureLayout(w);w.r=w.r.map(()=>cap(w));w.boost=200
 const manda=(type,payload)=>{let x;try{x=decide(w,{commandId:jogo+':'+w.v+':'+rnd(1e9),worldId:'vale-01',expectedVersion:w.v,type,payload},null)}catch(e){nota('exceção '+type+' '+e.message,payload);return}
  if(!x.error)ok[type]=(ok[type]||0)+1;else if(!/^[A-Z_]+$/.test(x.error))nota(type+': '+x.error,payload)
  let v;try{v=valid(w)}catch(e){v=e.message}if(v!==true)nota('save inválido após '+type+' '+v,payload)}
 for(let n=0;n<500;n++){
  const alvos=[...(w.region?.camps||[]),...(w.nodes||[])].map(a=>a.p||a.base).filter(Boolean)
  const p=alvos.length&&rnd(3)?alvos[rnd(alvos.length)]:[Math.max(0,Math.min(size-1,(w.base||[50,50])[0]+rnd(21)-10)),Math.max(0,Math.min(size-1,(w.base||[50,50])[1]+rnd(21)-10))]
  const a=w.army.map(q=>Math.floor(q*rnd(100)/100)),job=w.jobs.length?w.jobs[rnd(w.jobs.length)].id:0
  const k=rnd(12)
  if(k<2)manda('train',{i:rnd(4),n:1+rnd(100)});else if(k===2)manda('tech',{i:rnd(3)});else if(k===3)manda('build',{i:rnd(16),lot:null})
  else if(k<7)manda('march',{a,p,action:['attack','gather','scout','occupy','hunt'][rnd(5)],formation:rnd(3)})
  else if(k===7)manda('heal',{a:w.hurt.map(q=>Math.min(q,rnd(50)+1))});else if(k===8)manda(['boost','cancel','recall','finish'][rnd(4)],{i:job})
  else if(k===9)manda('collect',{});else if(k===10)manda('goal',{i:rnd(4)});else manda(['reward','pending','tax','supply','repair','fortify'][rnd(6)],{i:rnd(3),n:1})
  if(!(n%5))try{simulate(w,w.t+[5000,120000,900000,7200000][rnd(4)])}catch(e){nota('simulate '+e.message+e.stack.split('\n')[1],n)}
  if([...w.r,...w.army,...w.hurt].some(v=>!Number.isFinite(v)||v<0))nota('valor negativo ou NaN',[w.r,w.army,w.hurt])
 }
 const c=migrate(JSON.parse(JSON.stringify(w)));if(!valid(c))nota('recarga inválida',jogo)
}
console.log(JSON.stringify({ok,achados}).slice(0,2200))

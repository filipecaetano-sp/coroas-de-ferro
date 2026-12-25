// Fuzz determinístico: comandos aleatórios não podem quebrar o save nem criar recursos negativos.
let semente=7;const rnd=n=>(semente=(semente*48271)%2147483647)%n
const tipos=['specialize','trap','promote','collectUnit','build','demolish','relocate','train','tech','heal','collect','cancel','boost','finish','goal','recall','march','reward','pending','aid','tax','fortify','supply','gear','talent','repair','join','help','give','support','formation','skip','signup','pact','fav']
const achados={}
const nota=(k,v)=>{achados[k]??={n:0,ex:v};achados[k].n++}
for(let jogo=0;jogo<Number(process.env.JOGOS||2);jogo++){
 let w=pioneerWorld(0);ensureLayout(w)
 if(jogo%2){w.levels=w.levels.map((_,i)=>!i?8:UNLOCKS[i].nivel<=8?6:0);w.layout=undefined;ensureLayout(w);w.r=w.r.map(()=>cap(w));w.army=[200,200,100,20];w.boost=50}
 for(let n=0;n<Number(process.env.N||250);n++){
  const type=tipos[rnd(tipos.length)],i=rnd(3)===0&&w.jobs.length?w.jobs[rnd(w.jobs.length)].id:rnd(17)
  let payload={i,n:rnd(60)-5,confirm:true}
  try{if(type==='build'||type==='relocate')payload.lot=suggestParcel(w,i%names.length)}catch(e){}
  if(type==='march'){payload.a=[rnd(50),rnd(30),rnd(10),rnd(3)];payload.p=[rnd(size),rnd(size)];payload.action=['attack','gather','scout','occupy','hunt'][rnd(5)]}
  let x
  try{x=decide(w,{commandId:jogo+'-'+n,worldId:'vale-01',expectedVersion:w.v,type,payload},null)}catch(e){nota('exceção '+type+': '+e.message,payload)}
  if(x?.error&&/SAVE|TypeError|undefined|Cannot/.test(x.error))nota('erro '+type+': '+x.error,payload)
  try{if(rnd(4)===0)simulate(w,w.t+[1000,60000,3600000,86400000][rnd(4)])}catch(e){nota('simulate: '+e.message+' '+e.stack.split('\n')[1],type)}
  if(w.r.some(v=>!Number.isFinite(v)||v<0))nota('recurso inválido após '+type,w.r.slice())
  if(w.army.some(v=>v<0))nota('tropa negativa após '+type,w.army.slice())
  let ok;try{ok=valid(w)}catch(e){ok=e.message}
  if(ok!==true){nota('save inválido após '+type,String(ok));break}
  if(n%200===0)try{if(!valid(migrate(structuredClone(w))))nota('migração inválida',type)}catch(e){nota('migração: '+e.message,type)}
 }
}
console.log(JSON.stringify(achados).slice(0,2500))

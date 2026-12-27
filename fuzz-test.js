// Fuzz determinístico: comandos aleatórios não podem quebrar o save nem criar recursos negativos.
let semente=Number(process.env.SEED||7);const rnd=n=>(semente=(semente*48271)%2147483647)%n
const tipos=['loja','loja','perfil','specialize','trap','promote','collectUnit','build','demolish','relocate','train','tech','heal','collect','cancel','boost','finish','goal','recall','march','reward','pending','aid','tax','fortify','supply','gear','talent','repair','join','help','give','support','formation','skip','signup','pact','fav']
const achados={}
const nota=(k,v)=>{achados[k]??={n:0,ex:v};achados[k].n++}
for(let jogo=0;jogo<Number(process.env.JOGOS||2);jogo++){
 let w=pioneerWorld(0);ensureLayout(w)
 if(jogo%2){w.levels=w.levels.map((_,i)=>!i?8:UNLOCKS[i].nivel<=8?6:0);w.layout=undefined;ensureLayout(w);w.r=w.r.map(()=>cap(w));w.army=[200,200,100,20];w.boost=50}
 carteiraIniciar(w);carteiraLanca(w,{q:4000,tipo:'ganho',origem:'teste',destino:'carteira'})
 for(let n=0;n<Number(process.env.N||250);n++){
  const type=tipos[rnd(tipos.length)],i=rnd(3)===0&&w.jobs.length?w.jobs[rnd(w.jobs.length)].id:rnd(17)
  let payload={i,n:rnd(60)-5,confirm:true}
  try{if(type==='build'||type==='relocate')payload.lot=suggestParcel(w,i%names.length)}catch(e){}
  if(type==='march'){payload.a=[rnd(50),rnd(30),rnd(10),rnd(3)];payload.p=[rnd(size),rnd(size)];payload.action=['attack','gather','scout','occupy','hunt'][rnd(5)]}
  if(type==='loja'){const p=LOJA_PRODUTOS[rnd(LOJA_PRODUTOS.length)],n=rnd(6);payload=rnd(3)?{op:'comprar',produto:p.id,n,preco:rnd(4)?lojaPreco(w,p).preco*n:rnd(900)-5}:{op:'resgatar',id:lojaGanhos(w)[rnd(lojaGanhos(w).length)].id}}
  if(type==='perfil'){const p=LOJA_COSMETICOS[rnd(LOJA_COSMETICOS.length)];payload={op:'editar',...(p.grupo==='molduras'?{moldura:p.id}:p.grupo==='retratos'?{retrato:p.id}:{visual:{[Object.keys(VISUAL_CAMPOS)[rnd(8)]]:rnd(3)?p.id:''}})}}
  const antes=[w.carteira.saldo,w.carteira.seq]
  let x
  try{x=decide(w,{commandId:jogo+'-'+n,worldId:'vale-01',expectedVersion:w.v,type,payload},null)}catch(e){nota('exceção '+type+': '+e.message,payload)}
  if(x?.error&&/SAVE|TypeError|undefined|Cannot/.test(x.error))nota('erro '+type+': '+x.error,payload)
  // Moeda só muda por comando da loja, uma vez por lançamento, e o que está em uso precisa ser do jogador.
  const c=w.carteira;if(type!=='loja'&&(c.saldo!==antes[0]||c.seq!==antes[1]))nota('moeda mudou em '+type,payload)
  if(type==='loja'&&!x?.error&&c.seq-antes[1]>2)nota('lançamentos demais',payload)
  if(c.saldo<0||c.saldo!==c.fechado+c.livro.reduce((a,l)=>a+l.q,0))nota('livro não fecha',[c.saldo,c.seq])
  for(const [campo,grupo] of Object.entries(VISUAL_CAMPOS))if(w.perfil.visual?.[campo]&&!perfilLiberado(w,grupo,perfilItem(grupo,w.perfil.visual[campo])))nota('aparência sem dono',w.perfil.visual)
  if(!perfilLiberado(w,'molduras',perfilItem('molduras',w.perfil.moldura)))nota('moldura sem dono',w.perfil.moldura)
  try{if(rnd(4)===0)simulate(w,w.t+[1000,60000,3600000,86400000][rnd(4)])}catch(e){nota('simulate: '+e.message+' '+e.stack.split('\n')[1],type)}
  if(w.r.some(v=>!Number.isFinite(v)||v<0))nota('recurso inválido após '+type,w.r.slice())
  if(w.army.some(v=>v<0))nota('tropa negativa após '+type,w.army.slice())
  let ok;try{ok=valid(w)}catch(e){ok=e.message}
  if(ok!==true){nota('save inválido após '+type,String(ok));break}
  if(n%200===0)try{if(!valid(migrate(structuredClone(w))))nota('migração inválida',type)}catch(e){nota('migração: '+e.message,type)}
 }
}
console.log(JSON.stringify(achados).slice(0,2500))
if(Object.keys(achados).length)throw Error('FALHA: o fuzz achou '+Object.keys(achados).join('; '))

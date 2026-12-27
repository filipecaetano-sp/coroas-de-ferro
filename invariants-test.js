// Jogadas aleatórias com todos os comandos. Depois de CADA operação: partida válida, tropas
// conservadas, números inteiros e não negativos, custo cobrado, recompensa uma única vez e
// capacidades respeitadas. Em falha, mostra a semente e a menor sequência que a reproduz.
// Uso: SEED=1 JOGOS=3 N=600 (padrão).
{
const tipos=['march','march','march','march','train','heal','cancel','recall','support','join','useItem','boost','finish','aid','build','build','tech','demolish','collect','collectUnit','pact','offer','signup','capitalWithdraw','trap','help','give','promote','specialize','repair','reward','goal','tax','fortify','supply','talent','gear','formation','royalAppoint','allianceBuy','claimDaily','claimWeekly','claimLord','dailyItem','pending','fav','skip','relocate','donate']
const unicos=new Set(['claimDaily','claimWeekly','dailyItem'])
let extra=new WeakMap();const soma=(s,n)=>extra.set(s.base.join(),(extra.get(s.base.join())||0)+n)
let ganhos=new Map();const ganhar=(s,n)=>ganhos.set(String(s.base),(ganhos.get(String(s.base))||0)+n)
const _fin=finish;finish=function(s,j,w){_fin(s,j,w);if(j.kind==='train')ganhar(s,sum(j.a))}
const _act=act;act=function(s,type,d,w){const t0=sum(s.army);const r=_act(s,type,d,w);if(type==='aid')ganhar(s,sum(s.army)-t0);return r}
const _item=applyItem;applyItem=function(s,id,n,i,w){const d=itemsById[id];const de=String(s.base);_item(s,id,n,i,w);if(d.kind==='recruit')ganhar(s,d.amount*(n??1))
  // Teleporte troca a base, que é a chave desta conta: as tropas treinadas acompanham a cidade (0.71).
  const para=String(s.base);if(para!==de){ganhos.set(para,ganhos.get(de)||0);ganhos.delete(de)}}
const tropas=s=>sum(s.army)+sum(s.hurt)+sum(s.dead)+s.region.loan+sum(s.jobs.filter(j=>j.p||j.kind==='heal').flatMap(j=>[...(j.a||[]),...(j.wounds||[])]))
const cobertura={}
function partida(jogo){
  const w=pioneerWorld(0);w.levels=w.levels.map((_,i)=>!i?14:UNLOCKS[i].nivel<=14&&i<16?12:0);ensureLayout(w)
  w.army=[600,400,300,100];w.r=[9e6,9e6,9e6,9e6];w.boost=500;w.region.shield=0;w.region.clan=jogo%2
  for(const d of itemCatalog)if(d.id!=='speed30')w.inventory[d.id]=50
  for(const b of w.bots){b.levels=w.levels.slice();delete b.layout;b.army=[500,200,150,50];b.r=[3e6,3e6,3e6,3e6];ensureLayout(b)}
  syncAlliance(w);return w
}
// Executa uma operação e devolve o nome da primeira regra violada (ou nada).
function passo(w,base,op,n){
  if(op.tempo){simulate(w,w.t+op.tempo)}
  else{
    const antes=w.r.slice(),filas=new Set(w.jobs.map(j=>j.id))
    const cmd={commandId:'c'+n,worldId:'vale-01',expectedVersion:w.v,type:op.type,payload:op.p}
    const r=decide(w,cmd,null)
    if(r.error){if(!/^[A-Z_]+$/.test(r.error))return 'erro cru em '+op.type+': '+r.error;if(r.error==='SAVE')return op.type+' geraria partida inválida'}
    else{
      cobertura[op.type]=(cobertura[op.type]||0)+1
      if(['build','train','tech'].includes(op.type)){const j=w.jobs.find(j=>!filas.has(j.id));if(j&&j.cost.some((c,k)=>antes[k]-w.r[k]!==c))return op.type+': custo cobrado diferente do registrado'}
      // o mesmo comando reenviado não vale de novo
      const foto=JSON.stringify(w);decide(w,cmd,r);if(JSON.stringify(w)!==foto)return op.type+': reenvio alterou a partida'
      if(op.type==='reward'&&w.reward>quest(w)&&quest(w)>=0)return 'recompensa além das missões cumpridas'
      if(unicos.has(op.type)){const de=decide(w,{...cmd,commandId:'d'+n,expectedVersion:w.v},null);if(!de.error)return op.type+': recompensa recebida duas vezes'}
    }
  }
  if(!valid(w))return 'partida inválida'
  const govs=[w,...w.bots]
  for(const [k,b] of govs.entries()){
    if([...b.r,...b.stock,...b.pending,...b.army,...b.hurt,...b.dead].some(v=>!Number.isSafeInteger(v)||v<0))return 'número inválido ('+k+')'
    if(tropas(b)-base[k]!==(ganhos.get(String(b.base))||0))return 'tropas não conservadas ('+k+': '+(tropas(b)-base[k]-(ganhos.get(String(b.base))||0))+')'
    if(sum(b.hurt)>beds(b))return 'hospital acima dos leitos ('+k+')'
    if(b.traps>trapCapacity(b))return 'armadilhas acima do limite'
    for(const j of b.jobs)if(j.end-j.start>60*86400000)return 'fila sem fim: '+j.kind
    for(const i of b.levels.keys())if(b.levels[i]>b.levels[0])return 'construção acima do Castelo'
  }
  for(const v of Object.values(w.veins||{}))if(!(v.left>=0&&Number.isSafeInteger(v.left)))return 'jazida inválida'
}
function sortear(w,rnd){
  if(rnd(4)===0)return {tempo:[1000,20000,60000,600000,900000,3600000,7200000,43200000][rnd(8)]}
  const type=tipos[rnd(tipos.length)];let i=rnd(3)===0&&w.jobs.length?w.jobs[rnd(w.jobs.length)].id:rnd(18)
  let p={i,n:rnd(12)-2,confirm:true}
  if(type==='march'){
    const acao=['attack','gather','scout','raid','raid','rally','capital'][rnd(7)]
    p={action:acao,a:[rnd(200),rnd(80),rnd(50),rnd(10)].map((v,k)=>Math.min(v,w.army[k])),confirm:true,formation:rnd(4)}
    if(acao==='raid'||acao==='scout')p.p=w.bots[rnd(12)].base.slice()
    else if(acao==='capital')p.p=capital.slice()
    else{const f=findTargets(w,acao==='gather'?rnd(4):4+rnd(2),0,8);p.p=f.length?f[rnd(f.length)].p:[rnd(size),rnd(size)]}
  }
  if(type==='useItem'){const d=itemCatalog[rnd(itemCatalog.length)];p={item:d.id,n:1,i:d.kind==='xp'?rnd(3):i}}
  if(type==='offer')p={p:(w.offers||[])[0]?.p||w.bots[0].base,n:rnd(2)}
  if(['pact','supply','royalAppoint','fortify'].includes(type)){p.p=type==='fortify'?w.estates.lands[0]?.p:w.bots[rnd(12)].base.slice();if(type==='supply'){const d=w.bots.find(b=>b.estates.requests.length);if(d){p.p=d.base.slice();p.i=d.estates.requests[0].id}}if(type==='royalAppoint')p.i=rnd(7)}
  if(type==='build'||type==='relocate'){try{p.lot=suggestParcel(w,p.i%names.length)}catch{}}
  const lixo=()=>[undefined,null,-1,1.5,NaN,Infinity,1e21,'x','<img>',{},[],[1,2],true][rnd(13)]
  if(rnd(25)===0)p[['i','n','a','p','action','lot','item','officer','formation','challenge','confirm'][rnd(11)]]=lixo()
  if(rnd(200)===0){const x=lixo();if(x&&typeof x==='object')p=x}
  return {type,p}
}
function repetir(jogo,ops){
  ganhos=new Map();const w=partida(jogo),base=[w,...w.bots].map(tropas)
  for(const [n,op] of ops.entries()){let e;try{e=passo(w,base,structuredClone(op),n)}catch(x){e='exceção: '+x.message}if(e)return {e,n}}
}
function reduzir(jogo,ops,alvo){
  const tipo=alvo.split(' (')[0]
  for(let bloco=Math.ceil(ops.length/2);bloco>=1;bloco>>=1)
    for(let i=0;i<ops.length;){const t=ops.slice(0,i).concat(ops.slice(i+bloco));const r=repetir(jogo,t);if(r&&r.e.startsWith(tipo))ops=t;else i+=bloco}
  return ops
}
const primeira=+(process.env.SEED||1),jogos=+(process.env.JOGOS||3),passos=+(process.env.N||600)
let total=0
for(let jogo=primeira;jogo<primeira+jogos;jogo++){
  let semente=jogo*7919;const rnd=n=>(semente=(semente*48271)%2147483647)%n
  ganhos=new Map();const w=partida(jogo),base=[w,...w.bots].map(tropas),ops=[]
  if(!valid(w))throw Error('preparo inválido')
  for(let n=0;n<passos;n++){
    const op=sortear(w,rnd);ops.push(structuredClone(op));total++
    let e;try{e=passo(w,base,op,n)}catch(x){e='exceção: '+x.message}
    if(e){const curta=reduzir(jogo,ops,e);throw Error('semente '+jogo+' operação '+n+': '+e+'\nsequência mínima: '+JSON.stringify(curta).slice(0,1500))}
  }
}
console.log('Invariantes OK',total,'operações,',Object.keys(cobertura).length,'comandos aceitos ao menos uma vez',process.env.COBERTURA?JSON.stringify(cobertura):'')
}

// Reino com número variável de governadores: ingresso, lugar, listas que crescem juntas, disputa, saída e ida e volta em entidades.
{
const A=require('node:assert/strict'),T0=Date.UTC(2027,0,1),HORA=3600000
const limpo=o=>JSON.parse(JSON.stringify(o))
const novo=()=>{const w=newWorld(T0);ensureLayout(w);w.region.shield=0;return w}
const w=novo()
A.ok(valid(w));A.equal(governors(w).length,13)
for(let k=0;k<62;k++)A.equal(ingressa(w),13+k)
A.ok(valid(w),'setenta e cinco governadores formam um mundo válido')
for(const l of [w.cup.totals,w.cup.lastDispatch,w.court.influence])A.equal(l.length,75)
// Mesmo estado, mesmo lugar.
const x=novo(),y=novo();ingressa(x);ingressa(y);A.deepEqual(limpo(x),limpo(y),'ingresso determinístico')
// Lugar: separado, em terreno livre, com posto fácil e bosque perto, fora do anel imperial e dos ermos.
const G=governors(w),novos=G.slice(13)
for(const b of novos){
  A.ok(G.every(g=>g===b||cityGap(g.base,b.base)>=RULES.reino.ingresso.folga));A.ok(landForCity(b.base));A.notEqual(provinciaDe(b.base),0);A.ok(regionInfo(b.base).material<=2)
  A.equal(tile(b.posto).k,4);A.ok(distance(b.posto,b.base)<=RULES.reino.ingresso.posto);A.ok(distance(storyColeta(b),b.base)<=12)
  A.ok(b.human&&b.region.clan===-1&&b.region.shield>w.t&&b.story&&b.perfil&&b.vip&&b.carteira)
}
A.ok(new Set(novos.map(b=>provinciaDe(b.base))).size>=5,'gente espalhada pelas províncias')
A.equal(new Set(G.map((_,i)=>codigoGovernador(w.start,i))).size,75,'código público único')
// Uma lista desencontrada não passa.
for(const estraga of [z=>z.cup.totals.pop(),z=>z.cup.lastDispatch.push(0),z=>z.court.influence.pop(),z=>z.bots.pop(),z=>{z.bots[20].posto=[1,1,1]},z=>{z.bots[20].base=z.bots[21].base.slice()}]){const z=structuredClone(w);estraga(z);A.ok(!valid(z))}
// Entidades: ida e volta sem perdas; faltar um governador não vira partida.
const lista=toEntities(w);A.deepEqual(limpo(fromEntities(lista)),limpo(w));A.throws(()=>fromEntities(lista.filter(e=>e.owner!==40)),/SAVE/)
// Tutorial de quem chegou depois: o posto pessoal tem guarda leve só para o dono e só até a primeira vitória.
{
  const b=novos[5],outro=novos[6];A.equal(jornadaDestino(b,9).ir,'marcha:'+b.posto.join(','))
  A.ok(sum(guard(b.posto,b))<=8&&sum(guard(b.posto,outro))>8)
  // Em qualquer província valem os dez soldados que o tutorial promete: a dificuldade da região não pesa neste posto.
  {const z=structuredClone(w);let provincias=new Set
    for(const x of governors(z).filter(x=>x.human)){const n=governors(z).indexOf(x);provincias.add(provinciaDe(x.posto));A.equal(sum(challengeGuard(x.posto,0,x)),8,'posto da vaga '+n)
      x.army=[10,0,0,0];act(x,'march',{a:[10,0,0,0],p:x.posto,action:'attack'},z)}
    A.ok(provincias.size>3);simulate(z,z.t+3600000);A.ok(governors(z).filter(x=>x.human).every(x=>x.won),'dez soldados vencem o primeiro acampamento')}
  b.army=[40,0,0,0];act(b,'march',{a:[40,0,0,0],p:b.posto,action:'attack'},w);A.ok(valid(w))
  simulate(w,b.jobs.find(j=>j.kind==='out').end);A.ok(b.won,'primeiro acampamento vencido');A.ok(sum(guard(b.posto,b))>8)
  simulate(w,b.jobs.find(j=>j.kind==='back').end);A.ok(b.returned&&valid(w))
}
// Disputa da capital com inscrição e posse por alguém fora dos treze.
{
  const b=novos[30],i=43
  b.levels=b.levels.map((n,k)=>k===0?12:n);b.army=[4000,2000,2000,0];b.region.shield=0
  simulate(w,w.cup.start+registration-HORA);signup(w,b);simulate(w,w.cup.start+registration+60000)
  if(!w.cup.entries.includes(i))throw Error('inscrição')
  const n=Math.floor(marchSize(b)*.9);act(b,'march',{a:[n,0,0,0],p:capital,action:'capital',post:0,confirm:true},w)
  simulate(w,b.jobs.find(j=>j.action==='capital').end+1000);A.ok(valid(w))
  A.equal(w.cup.owner,i,'governador 43 ocupa a capital');tally(w);simulate(w,w.t+HORA)
  // A conta sai no meio da posse: a coroa passa adiante e nada aponta para tropa inexistente.
  desocupa(w,i);A.ok(valid(w),'saída durante a posse da capital');A.notEqual(w.cup.owner,i);A.ok(!b.human&&!b.perfil&&!b.jobs.length)
}
simulate(w,w.t+30*HORA);A.ok(valid(w)&&w.cup.totals.length===75,'temporada seguinte mantém os lugares')
// Rei excluído: a corte inteira é desfeita.
{const z=structuredClone(w);crownCourt(z,25);A.ok(valid(z));desocupa(z,25);A.ok(valid(z));A.ok(z.court.holders.every(n=>n===-1))}
// Líder de aliança e anfitrião de reforço excluídos.
{
  const z=structuredClone(w),a=governors(z)[20],c=governors(z)[21]
  for(const g of [a,c]){g.levels[0]=9;g.levels[14]=9;g.r=[1e5,1e5,1e5,1e5];g.region.shield=0;g.region.joined=0;delete g.layout;ensureLayout(g)}
  act(a,'allyCreate',{name:'Pedra Alta',tag:'PDR'},z);const id=a.region.clan
  act(a,'allyInvite',{i:21},z);act(c,'allyAnswer',{i:id,accept:true,d:id,n:id,confirm:true},z);A.equal(c.region.clan,id)
  c.army=[200,0,0,0];act(c,'march',{a:[100,0,0,0],p:a.base,action:'assist'},z);simulate(z,c.jobs.at(-1).end+1)
  A.ok(c.jobs.some(j=>j.action==='assist'&&j.kind==='hold'))
  desocupa(z,20);A.ok(valid(z));A.equal(z.alliances.list[id].leader,21,'a liderança passa');A.ok(c.jobs.every(j=>j.kind==='back'))
  simulate(z,z.t+5*HORA);A.ok(valid(z));A.equal(c.army[0],200,'o reforço voltou inteiro')
}
A.throws(()=>desocupa(w,3),/INVALID/,'cidade fundadora não sai');A.throws(()=>desocupa(w,43),/INVALID/,'sair duas vezes')
// O reparo da partida local continua com treze.
{const z=novo();z.cup.totals=null;const r=repairSave(z);A.ok(r&&r.world.cup.totals.length===13)}
// Teto.
for(const [n,ok] of [[12,0],[13,1],[RULES.reino.vagas,1],[RULES.reino.vagas+1,0],[13.5,0],[undefined,0]])A.equal(lugaresOk(n),!!ok)
console.log('ingresso OK')
}

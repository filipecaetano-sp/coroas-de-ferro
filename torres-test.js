// Capital: torres estratégicas, reforços aliados, conservação de tropas e freio ao campeão repetido.
{
const A=require('node:assert/strict')
const T0=Date.UTC(2027,0,1)
const mundo=()=>{
  const w=pioneerWorld(T0);ensureLayout(w)
  for(const b of [w,...w.bots]){b.next=1e15;b.levels[0]=10;b.r=[1e6,1e6,1e6,1e6];b.army=[500,300,200,50];b.region.shield=0;delete b.layout;delete b.cityLayoutRevision;ensureLayout(b)}
  w.region.joined=0;act(w,'join',{n:0},w)
  for(const b of [w,...w.bots])act(b,'signup',{},w)
  simulate(w,T0+registration)
  return w
}
const ir=(w,b,a,post)=>act(b,'march',{p:capital,action:'capital',a,post},w)
const chegar=(w,b)=>simulate(w,b.jobs.find(j=>j.action==='capital').end+1000)
const total=w=>[w,...w.bots].reduce((n,b)=>n+sum(b.army)+sum(b.hurt)+sum(b.dead)+b.jobs.reduce((m,j)=>m+(j.action==='capital'?sum(j.a)+sum(j.wounds):0),0),0)
const guarda=(b,post=0)=>b.jobs.find(j=>j.kind==='hold'&&j.action==='capital'&&(j.post||0)===post)

let w=mundo(),[aliado,rival,,,forte]=[w.bots[0],w.bots[1],w.bots[2],w.bots[3],w.bots[3]]
const antes=total(w)
A.throws(()=>ir(w,w,[20,0,0,0],3),/INVALID/)
ir(w,w,[20,0,0,0],0);chegar(w,w);A.equal(w.cup.owner,0)
// Torre tomada por outro governador não muda o dono do trono
ir(w,rival,[30,0,0,0],1);chegar(w,rival)
A.equal(w.cup.owner,0);A.equal(w.cup.towers[0].owner,2);A.equal(w.cup.towers[1].owner,-1);A.ok(valid(w))
// Aliado reforça o trono em vez de ser mandado de volta
A.equal(cupStatus(w,aliado,0,0),'reinforce');A.equal(cupStatus(w,w,0,0),'busy')
ir(w,aliado,[40,10,0,0],0);chegar(w,aliado)
A.equal(w.cup.owner,0);A.ok(guarda(aliado).support);A.ok(valid(w))
// Ocupante sai: o posto passa ao reforço
const copia=structuredClone(w)
act(copia,'capitalWithdraw',{},copia);A.equal(copia.cup.owner,1);A.ok(valid(copia))
// Ataque fraco é repelido e todos os defensores dividem as perdas
const fraco=w.bots[5];ir(w,fraco,[15,0,0,0],0);chegar(w,fraco)
A.equal(w.cup.owner,0);A.ok(!guarda(fraco));A.ok(valid(w));A.ok(total(w)<=antes)
// Ataque esmagador toma o trono e desfaz a guarnição inteira
ir(w,forte,[150,90,60,0],0);chegar(w,forte)
A.equal(w.cup.owner,4);A.ok(!guarda(w));A.ok(!guarda(aliado));A.ok(valid(w));A.ok(total(w)<=antes,'tropas não surgem')
// A torre continua rendendo pontos ao dono até o sino final
simulate(w,w.cup.start+finalBell)
const r=w.imperialHistory[0]
A.equal(r.winner,4);A.ok(r.totals[2]>0,'pontos da torre')
A.ok(r.totals[2]<r.totals[4]);A.equal(w.cup.towers[0].owner,-1);A.ok(valid(w))
simulate(w,w.cup.start+cycle+1000);A.ok(valid(w));A.equal(total(w)<=antes,true)
// Freio: três coroas seguidas reduzem os pontos, mas não impedem a disputa
w=mundo()
w.imperialHistory=[1,2,3].map(k=>({start:w.cup.start-k*cycle,winner:0,entries:[0],totals:Array.from({length:13},(_,i)=>i?0:1000)}))
for(const b of w.bots)b.imperialHistory=structuredClone(w.imperialHistory)
ir(w,w,[20,0,0,0],0);chegar(w,w)
ir(w,w.bots[1],[10,0,0,0],2);chegar(w,w.bots[1])
A.equal(championFatigue(w,0),.55);A.equal(championFatigue(w,2),1)
simulate(w,w.cup.start+finalBell)
A.equal(w.imperialHistory[0].winner,0,'trono rende muito mais que uma torre')
// Partida anterior às torres continua válida
w=mundo();for(const b of [w,...w.bots])delete b.cup.towers
A.ok(valid(w));simulate(w,w.t+60000);A.ok(valid(w))
ir(w,w,[20,0,0,0],1);chegar(w,w);A.equal(w.cup.towers[0].owner,0);A.ok(valid(w))
// Ataque conjunto à capital: líder e aliado chegam juntos, somam forças e dividem as perdas
w=mundo();for(const b of [w,...w.bots]){b.levels[SALAO]=5;delete b.layout;delete b.cityLayoutRevision;ensureLayout(b)}
const lider=w,ajuda=w.bots[0],dono=w.bots[1]
ir(w,dono,[120,80,0,0],0);chegar(w,dono);A.equal(w.cup.owner,2)
for(const b of [w.bots[2],w.bots[4],w.bots[6],w.bots[8],w.bots[10]])b.army=[0,0,0,0]
const t0=total(w)
act(lider,'rallyStart',{p:capital,a:[60,40,20,0],n:5,post:0},w)
const chamada=lider.jobs.find(j=>j.rallyHost)
A.ok(chamada.capital);A.equal(cupStatus(w,lider,0,0),'busy');A.ok(valid(w))
if(!ajuda.jobs.some(j=>j.rally===chamada.id))act(ajuda,'rallyJoin',{p:lider.base,a:[60,40,20,0]},w)
A.ok(ajuda.jobs.some(j=>j.rally===chamada.id&&j.capital))
const desiste=structuredClone(w);act(desiste,'rallyCancel',{},desiste);simulate(desiste,desiste.t+600000);A.ok(valid(desiste));A.equal(desiste.cup.owner,2)
simulate(w,chamada.end+1000)
const rumo=lider.jobs.find(j=>j.action==='capital');A.equal(rumo.kind,'out');A.ok(valid(w))
simulate(w,rumo.end+1000)
A.equal(w.cup.owner,0,'ataque conjunto vence o que um só não venceria');A.ok(guarda(ajuda).support);A.ok(!guarda(dono));A.ok(valid(w));A.ok(total(w)<=t0)
console.log('torres OK')
}

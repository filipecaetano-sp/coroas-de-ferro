// Marchas em andamento (0.69): acelerar, recuar da posição real, mudar de destino e o que cada um pode ver ou mandar.
// Uso: cat core.js marcha-test.js | node
const assert=require('node:assert/strict')
const T0=Date.UTC(2027,0,4,11),MIN=60000
const novo=()=>{
  const w=newWorld(T0);for(const b of w.bots)b.next=T0+4e10
  w.levels=w.levels.map(()=>12);delete w.layout;delete w.cityLayoutRevision;ensureLayout(w);w.army=[4000,2000,800,100];w.tech[0]=2;w.r=[1e6,1e6,1e6,1e6];w.inventory={march25:5,buffAtk1:2};return w
}
let seq=0
const manda=(w,type,payload)=>decide(w,{commandId:'c'+ ++seq,worldId:'vale-01',expectedVersion:w.v,type,payload})
const ok=(w,type,payload)=>{const r=manda(w,type,payload);assert.ok(!r.error,type+': '+r.error);return r}
const gente=w=>sum(w.army)+sum(w.hurt)+sum(w.dead)+w.jobs.reduce((n,j)=>n+(j.p?sum(j.a||zero())+sum(j.wounds||zero()):0),0)
const pontos=(w,f,de=6,ate=30)=>{const l=[];for(let x=w.base[0]-ate;x<=w.base[0]+ate;x++)for(let y=w.base[1]-ate;y<=w.base[1]+ate;y++){const p=[x,y];if(inRealm(p)&&distance(p,w.base)>=de&&f(p))l.push(p)}return l.sort((a,b)=>distance(a,w.base)-distance(b,w.base))}
const recurso=w=>pontos(w,p=>tile(p).k<4&&!pontoOcupado(w,p)&&nodeStock(w,p,w.t)>500)
const perto=(a,b,e=.02)=>assert.ok(distance(a,b)<=e,a+' × '+b)
// ---------- acelerar: posição não salta, só o que falta encurta, um item por vez ----------
{
  const w=novo(),p=recurso(w).at(-1);ok(w,'march',{p,a:[500,0,0,0],action:'gather'});const j=()=>w.jobs.find(j=>j.p),fim=j().end
  simulate(w,w.t+Math.floor((fim-w.t)*.4));const antes=marchaPonto(w,j()),info=marchaAcelerada(w,j()),pedido={commandId:'dobro',worldId:'vale-01',expectedVersion:w.v,type:'useItem',payload:{item:'march25',n:1,i:j().id}},r=decide(w,pedido)
  assert.ok(!r.error,r.error);assert.equal(w.inventory.march25,4);perto(marchaPonto(w,j()),antes,1e-6);assert.equal(j().end,info.chega,'a previsão é a conta usada');assert.equal(j().end-w.t,info.depois)
  assert.equal(decide(w,pedido,r),r,'pedido repetido devolve o mesmo recibo');assert.equal(w.inventory.march25,4);assert.equal(decide(w,{...pedido,commandId:'velho'}).error,'STALE_VERSION')
  const f1=marchProgress(j(),w.t);simulate(w,w.t+1000);assert.ok(marchProgress(j(),w.t)>f1);assert.ok(valid(w))
  // Volta depois de acelerar: conta o caminho inteiro, não o encurtado.
  const inteira=travelDuration(j());simulate(w,j().end);assert.equal(j().kind,'hold');simulate(w,j().end);assert.equal(j().kind,'back');assert.equal(j().end-j().start,inteira)
}
// ---------- recuar: sai de onde está, preserva a tropa e o que colheu ----------
{
  const w=novo(),p=recurso(w).at(-1),total=gente(w);ok(w,'march',{p,a:[500,0,0,0],action:'gather'});const j=()=>w.jobs.find(j=>j.p)
  const dur=j().end-j().start;simulate(w,w.t+Math.floor(dur*.3));const onde=marchaPonto(w,j());ok(w,'recall',{i:j().id});assert.equal(j().kind,'back');perto(marchaPonto(w,j()),onde);assert.ok(Math.abs(j().end-w.t-dur*.3)<1500)
  assert.equal(manda(w,'recall',{i:j().id}).error!==undefined,true,'não recua duas vezes');simulate(w,j().end);assert.equal(gente(w),total);assert.equal(w.army[0],4000)
  ok(w,'march',{p,a:[500,0,0,0],action:'gather'});simulate(w,j().end);assert.equal(j().kind,'hold');simulate(w,w.t+Math.floor((j().end-w.t)*.5));const colhido=sum(gatheredSoFar(j(),w.t));ok(w,'recall',{i:j().id});assert.equal(sum(j().loot),colhido);assert.ok(colhido>0)
}
// ---------- mudar de destino ----------
{
  const w=novo(),total=gente(w),l=recurso(w),p=l.at(-1),q=l.find(x=>distance(x,p)>20);ok(w,'march',{p,a:[500,0,0,0],action:'gather'});const j=()=>w.jobs.find(j=>j.p),id=j().q
  simulate(w,w.t+Math.floor((j().end-w.t)*.5));const onde=marchaPonto(w,j()),exp=w.region.dispatches
  const r=ok(w,'redirect',{i:j().id,p:q,action:'gather'});assert.equal(w.jobs.filter(j=>j.p).length,1);assert.deepEqual(j().p,q);assert.equal(j().q,id);perto(marchaPonto(w,j()),onde);assert.equal(w.region.dispatches,exp,'mudar de destino não conta outra expedição');assert.equal(gente(w),total);assert.ok(valid(w))
  // O tempo é o da reta entre onde estava e o novo alvo.
  assert.equal(j().end-w.t,1000*marchSeconds(w,w,q,[500,0,0,0],marchaPonto(w,j()).map(v=>Math.round(v*100)/100)));assert.equal(j().voltaMs,1000*marchSeconds(w,w,q,[500,0,0,0]))
  // Recuar no meio do novo trecho: volta em reta de onde está, sem saltar.
  const c=structuredClone(w),k=c.jobs.find(j=>j.p);simulate(c,c.t+Math.floor((k.end-c.t)*.5));const x=c.jobs.find(j=>j.p),pos=marchaPonto(c,x);ok(c,'recall',{i:x.id});const v=c.jobs.find(j=>j.p);perto(marchaPonto(c,v),pos);assert.deepEqual(marchaTrecho(c,v).ate,c.base);assert.ok(Math.abs((v.end-c.t)/v.voltaMs||(v.end-c.t)/x.voltaMs-distance(pos,c.base)/distance(q,c.base))<.02)
  simulate(c,v.end);assert.equal(c.army[0],4000);assert.ok(valid(c))
  // Chega, colhe e volta pelo caminho direto; aceleração também vale no trecho novo.
  ok(w,'useItem',{item:'march25',n:1,i:j().id});assert.ok(valid(w));const casa=j().voltaMs;simulate(w,j().end);assert.equal(j().kind,'hold');assert.equal(j().parte,undefined);simulate(w,j().end);assert.equal(j().end-j().start,casa);assert.equal(gente(w),total);assert.ok(valid(w))
  assert.equal(manda(w,'redirect',{i:j().id,p,action:'gather'}).error,'DESVIO','quem volta não muda de destino')
}
// ---------- caçada: vigor acompanha o alvo novo e nunca é cobrado duas vezes ----------
{
  const w=novo(),l=monstrosPerto(w,w.base,40).filter(m=>!cacaBloqueio(w,m)&&!cacaEspecie(m.e).encontro&&distance(m.p,w.base)>5),a=l[0],b=l.find(m=>cacaEspecie(m.e).vigor!==cacaEspecie(a.e).vigor)||l[1],antes=vigorLivre(w)
  ok(w,'march',{p:a.p,a:[1200,600,200,0],action:'cacar',alvo:a.id});assert.equal(vigorLivre(w),antes-cacaEspecie(a.e).vigor);simulate(w,w.t+2000)
  const j=()=>w.jobs.find(j=>j.p);assert.equal(manda(w,'redirect',{i:j().id,p:b.p,action:'cacar',alvo:'outro'}).error,'SEM_ALVO');ok(w,'redirect',{i:j().id,p:b.p,action:'cacar',alvo:b.id})
  assert.equal(vigorLivre(w),antes-cacaEspecie(b.e).vigor);assert.equal(j().alvo.id,b.id);const q=recurso(w)[3];ok(w,'redirect',{i:j().id,p:q,action:'gather'});assert.equal(vigorLivre(w),antes,'o vigor volta quando a caçada vira coleta');assert.equal(j().alvo,undefined)
}
// ---------- o que não pode: cidades, tropa alheia, missão conjunta, destino inválido ----------
{
  const w=novo(),b=w.bots[0],p=recurso(w).at(-1);w.region.shield=0;b.levels[0]=12;b.region.shield=b.region.peace=0;ok(w,'march',{p,a:[500,0,0,0],action:'gather'});const j=w.jobs.find(j=>j.p),erro=o=>{const c=structuredClone(w);return manda(c,'redirect',{i:j.id,action:'gather',p,...o}).error}
  assert.equal(erro({}),'INVALID','mesmo destino');assert.equal(erro({p:b.base,action:'raid'}),'DESVIO','ataque a cidade sai do castelo');assert.equal(erro({p:b.base,action:'attack'}),'DESVIO');assert.ok(erro({p:capital}));assert.ok(erro({p:[-1,5]}));assert.ok(erro({p:[1.5,5]}));assert.ok(erro({p:undefined}));assert.equal(erro({i:999}),'DESVIO')
  // Só o dono manda: a marcha de um rival não existe para o comando deste reino.
  const q=recurso(w)[5];act(b,'march',{p:q,a:b.army.map(v=>Math.min(v,20)),action:'gather'},w);const m=b.jobs.find(j=>j.p);for(const [t,pl] of [['recall',{i:m.id+1000}],['redirect',{i:m.id+1000,p,action:'gather'}],['useItem',{item:'march25',n:1,i:m.id+1000}]])assert.ok(manda(structuredClone(w),t,pl).error)
  w.army=[500,0,0,0];const at=marchaAcoes(w,w,j);assert.equal(at.acelerar,'');assert.equal(at.recuar,'');assert.equal(at.desviar,'');assert.ok(at.estandarte,'coleta não luta')
  if(!pact(w,b,w.t)&&!allied(w,b)){w.army=[4000,0,0,0];ok(w,'march',{p:b.base,a:[500,0,0,0],action:'raid',confirm:true});const r=w.jobs.find(j=>j.action==='raid');assert.ok(marchaAcoes(w,w,r).desviar);assert.equal(marchaAcoes(w,w,r).estandarte,'')}
}
// ---------- estandarte: do reino inteiro, por tempo, somado uma vez ----------
{
  const w=novo(),x=monstrosPerto(w,w.base,40).find(m=>!cacaBloqueio(w,m)&&!cacaEspecie(m.e).encontro);ok(w,'march',{p:x.p,a:[1200,600,200,0],action:'cacar',alvo:x.id});const j=w.jobs.find(j=>j.p),e=marchaEstandarte(w,j),antes=attackSkill(w,j)
  assert.equal(e.ativo,false);ok(w,'useItem',{item:'buffAtk1',n:1});assert.equal(w.buffs.ataque,e.depois);assert.ok(Math.abs(attackSkill(w,j)-antes-.1)<1e-9);ok(w,'useItem',{item:'buffAtk1',n:1});assert.ok(Math.abs(attackSkill(w,j)-antes-.1)<1e-9,'dois estandartes somam duração, não força');assert.equal(marchaEstandarte(w,j).cobreAgora,true)
}
// ---------- aceleração à venda, sem mexer no que já estava salvo ----------
{
  const w=novo(),i=allianceStore.findIndex(x=>x.id==='march25');assert.equal(i,allianceStore.length-1,'oferta nova entra no fim: a lista de compras é por posição');assert.ok(CACA.loja.some(x=>x.id==='march25'))
}
console.log('Marchas: aceleração sem salto nem consumo dobrado, retirada da posição real, mudança de destino em reta e ordens só do dono OK')
// Aceleração em lote equivale ao uso sequencial sem avançar o relógio.
{
  const w=novo(),p=recurso(w).at(-1)
  ok(w,'march',{p,a:[500,0,0,0],action:'gather'})
  const seqW=structuredClone(w),j=w.jobs.find(j=>j.p),prevista=marchaAcelerada(w,j,3)
  const payload={item:'march25',i:j.id,n:3}
  ok(w,'useItem',payload)
  for(let k=0;k<3;k++)ok(seqW,'useItem',{...payload,n:1})
  const atual=w.jobs.find(x=>x.id===j.id)
  assert.equal(atual.end,prevista.chega)
  assert.equal(atual.end,seqW.jobs.find(x=>x.id===j.id).end)
  assert.equal(w.inventory.march25,2)
  assert.ok(valid(w))
}

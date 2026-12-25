{
const ok=(c,m)=>{if(!c)throw Error(m)}
const mk=()=>{const w=pioneerWorld(0);w.bots.forEach(b=>b.next=1e15);return w}
let w=mk(),b=w.bots[2]
// pesquisa: pré-requisito primeiro, depois a lista do perfil
b.levels[8]=10;ok(nextResearch(b,2)===2,'conquistador começa pela doutrina');b.tech[2]=b.levels[8];ok(nextResearch(b,2)===4,'treino')
// relação
shiftStanding(b,0,-40);ok(standingOf(b,0)===-40&&relationName(standingOf(b,0))==='Hostil','hostil');ok(standingOf(b,3600000*50)===0,'esquece')
ok(pactTerms(w,w,b).motivo.includes('hostil'),'recusa pacto')
// avaliação usa só o relatório
b.army=[400,0,0,0]
ok(raidAssessment(w,b,2,{guard:[5,0,0,0],fort:0,intel:{loot:[500,0,0,0]}}).vale,'alvo fraco')
ok(!raidAssessment(w,b,2,{guard:[900,300,0,0],fort:400,intel:{loot:[500,0,0,0]}}).vale,'alvo forte')
ok(!raidAssessment(w,b,3,{guard:[5,0,0,0],fort:0,intel:{loot:[0,0,0,0]}}).vale,'saqueador ignora alvo vazio')
// propostas de pacto
w=mk();const m=w.bots[0];m.levels[14]=2;m.r=[999,999,999,999];m.base=[w.base[0]+3,w.base[1]];w.t=w.start+900000
ok(proposePact(w,m,0)&&w.offers.length===1,'propõe');ok(!proposePact(w,m,0),'não repete')
const food=m.r[1];answerOffer(w,w,m.base,true)
ok(w.estates.treaty.until===w.t+3600000&&m.estates.treaty.until===w.estates.treaty.until,'tratado dos dois lados')
ok(m.r[1]===food-120&&!w.offers.length&&standingOf(m,w.t)===15,'quem propõe paga')
let erro='';try{answerOffer(w,w,m.base,true)}catch(e){erro=e.message}ok(erro.includes('OFFER_EXPIRED'),'uma vez só')
ok(recovering({hurt:[10,0,0,0],army:[1,0,0,0],region:{breach:0}})&&!recovering({hurt:[0,0,0,0],army:[5,0,0,0],region:{breach:0}}),'recuperação')
console.log('IA estratégica OK')
}
// Aviso de espião gravado no jogador mantém o save válido.
{
const w=pioneerWorld(0);ensureLayout(w);w.bots.forEach(b=>b.next=1e15);const b=w.bots[2];b.army=[50,0,0,0];w.levels[0]=5;w.levels[12]=1;w.levels[13]=2;delete w.layout;delete w.cityLayoutRevision;ensureLayout(w)
if(!valid(w))throw Error('preparo do aviso')
act(b,'march',{p:w.base,a:[1,0,0,0],action:'scout'},w);simulate(w,b.jobs[0].end)
if(w.mail[0]?.title!=='Espião avistado'||!valid(w))throw Error('aviso de espião '+JSON.stringify([w.mail[0]?.title,valid(w),b.jobs.map(j=>[j.action,j.kind]),w.levels[13]]))
if(!b.spy||b.spy.done)throw Error('rival guarda o relatório')
console.log('Aviso de espião OK')
}

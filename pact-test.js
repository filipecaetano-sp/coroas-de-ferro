{
const ok=(c,m)=>{if(!c)throw Error(m)},w=pioneerWorld(0),by=n=>w.bots.find(d=>personalityOf(w,d).nome===n)
w.army=[10,0,0,0]
for(const [n,food] of [['Mercador',60],['Guardião',120],['Saqueador',240]])ok(pactTerms(w,w,by(n)).cost[1]===food,n)
const c=by('Conquistador');c.army=[100,0,0,0];ok(pactTerms(w,w,c).motivo,'recusa')
w.army=[90,0,0,0];ok(!pactTerms(w,w,c).motivo,'aceita')
w.army=[10,0,0,0];w.levels[14]=1;w.r=[999,999,999,999];const antes=w.r.slice()
let erro='';try{frontierOrder(w,w,'pact',0,c.base,0)}catch(e){erro=e.message}
ok(erro.includes('PACT_REFUSED')&&String(w.r)===String(antes)&&!w.estates.treaty?.until,'recusa sem custo')
console.log('Pactos por perfil OK')
}

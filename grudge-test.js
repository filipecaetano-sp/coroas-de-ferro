{
const ok=(c,m)=>{if(!c)throw Error(m)},w=pioneerWorld(0),b=w.bots[3],c=w.bots[2],d=w.bots[0],e=w.bots[1]
for(const x of [w,d,e])x.r=[0,0,0,0];e.r=[99999,0,0,0]
ok(botTarget(w,b,3,[w,d,e])===e,'saqueador busca recursos')
ok(botTarget(w,c,2,[d,w,e])===w,'conquistador mantém o jogador')
c.grudge={p:d.base.slice(),until:w.t+1000};ok(botTarget(w,c,2,[w,d,e])===d,'revide')
c.grudge.until=w.t-1;ok(botTarget(w,c,2,[w,d,e])===w,'revide expira')
ok(valid(w),'save com memória')
console.log('Alvos por perfil e revide OK')
}

// Mapa: regiões, materiais com limite diário, ruínas e bônus de coleta em território aliado.
{
const A=require('node:assert/strict')
const w=pioneerWorld(Date.UTC(2027,0,1));ensureLayout(w);const s=w.bots[0];s.levels[0]=10
A.ok([w,...w.bots].every(b=>regionInfo(b.base).material===1),'cidades fundadoras na primeira faixa')
let longe=null,camp=null,ruina=null
for(let x=0;x<size&&!(longe&&camp&&ruina);x++)for(let y=0;y<size;y++){const p=[x,y],k=tile(p).k
  if(k===4&&regionInfo(p).material===3)longe??=p
  if(k===4&&regionInfo(p).material===1&&!same(p,first)){if(ruinAt(p,s.t))ruina??=p;else camp??=p}}
A.ok(longe&&camp&&ruina)
A.ok(challengeGuard(longe,0)[0]>guard(longe)[0],'guarnição mais forte longe da capital');A.deepEqual(challengeGuard(camp,0),guard(camp))
A.deepEqual(claimSite(s,longe),{id:'mat3',n:1});A.equal(itemCount(s,'mat3'),1)
A.deepEqual(claimSite(s,ruina),{id:'mat2',n:2});A.deepEqual(claimSite(s,ruina),{id:'mat1',n:1},'ruína rende em dobro só uma vez')
for(let n=0;n<20;n++)claimSite(s,camp)
A.equal(s.fame.drops,RULES.mapa.quedasPorDia);A.equal(claimSite(s,camp),null)
s.t+=day;A.ok(claimSite(s,camp),'limite renova no dia seguinte')
s.levels[0]=7;s.t+=day;let r=null;for(let x=0;x<200&&!r;x++)for(let y=200;y<300;y++)if(ruinAt([x+100,y],s.t)){r=[x+100,y];break}
A.equal(claimSite(s,r).n,1,'abaixo do castelo 8 a ruína vale como acampamento')
A.equal(territoryBonus(w,s,camp),1);s.estates.lands.push({p:[camp[0]+3,camp[1]],rank:1,at:s.t})
A.equal(territoryBonus(w,s,camp),1+RULES.mapa.bonusColeta)
const aliado=w.bots[2],inimigo=w.bots[1]
A.equal(territoryBonus(w,aliado,camp),1+RULES.mapa.bonusColeta);A.equal(territoryBonus(w,inimigo,camp),1)
{const ritmo=()=>coletaRitmo(w,s,camp,[40,0,0,0]).porSegundo,com=ritmo();s.estates.lands.pop();A.ok(com>ritmo())}
console.log('mapa OK')
}

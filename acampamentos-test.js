// Acampamentos hostis fixos (0.70): quantos são, distância entre eles, vizinhança de cidades e fortes, equilíbrio e marchas antigas.
{
const assert=require('node:assert'),c=RULES.reino.acampamentos,passos=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])
// O que havia na 0.69: todo resto 4 do sorteio do mapa, fora de marco, cidade e distrito imperial.
const eram=PROVINCIAS.map(()=>0),sao=PROVINCIAS.map(()=>0),lista=[],mapa=new Set();let sumiu=null
for(let x=0;x<size;x++)for(let y=0;y<size;y++){
  const p=[x,y],t=tile(p),prov=provinciaDe(p);if(t.k===4){sao[prov]++;lista.push(p);mapa.add(x+','+y)}
  if(terrainHash(x,y)%31===4&&t.k!==6&&t.k!==8&&t.k!==-1&&!t.marco&&!marcoEm(x+2,y+2)?.sede||same(p,first)){eram[prov]++;if(t.k===7&&!sumiu&&passos(p,home)>8)sumiu=p}
}
const antes=sum(eram),agora=sum(sao),queda=1-agora/antes;assert.ok(queda>=.25&&queda<=.35,'redução de '+(queda*100).toFixed(1)+'%')
eram.forEach((n,i)=>{const q=1-sao[i]/n;assert.ok(q>=.25&&q<=.40,PROVINCIAS[i].nome+' '+(q*100).toFixed(1)+'%')})
// Nenhum par colado, nenhum encostado em forte, nenhum em cima de cidade fundadora.
let menor=99;for(const p of lista){for(let a=-c.folga;a<=c.folga;a++)for(let b=-c.folga;b<=c.folga;b++)if((a||b)&&mapa.has((p[0]+a)+','+(p[1]+b)))menor=Math.min(menor,Math.abs(a)+Math.abs(b));if(!same(p,first)){for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,-1]])assert.notEqual(tile([p[0]+a,p[1]+b]).k,5,'colado num forte: '+p);for(const q of [home,...seats])assert.ok(passos(p,q)>=c.castelo,'colado na cidade: '+p)}}
assert.equal(menor,c.folga)
// Na tela, a base de um (92 de largura, 0,32 de altura) nunca toca a do outro, com o desvio de pintura de até 9 x 5.
for(const p of lista)for(let a=0;a<=3;a++)for(let b=-3;b<=3;b++)if((a||b>0)&&mapa.has((p[0]+a)+','+(p[1]+b))){const [x,y]=project(p),[u,v]=project([p[0]+a,p[1]+b]);assert.ok(Math.abs(x-u)-18>=92||Math.abs(y-v)-10>=92*.32,'bases se tocam '+p)}
assert.equal(tile(first).k,4,'o acampamento do tutorial fica');assert.ok(sumiu)
// Quem mora perto continua com alvos: acampamentos e criaturas num raio de 24.
const w=pioneerWorld(Date.UTC(2026,11,27,12));w.levels[0]=6;w.levels[2]=4;w.army=[400,0,0,0]
assert.ok(lista.filter(p=>distance(p,w.base)<=24).length>=12);assert.ok(monstrosPerto(w,w.base,20).length>=8)
// A busca só oferece os que existem.
const b=buscaReino(w,w,{categoria:'acampamentos'}),bl=b.lista||b;assert.ok(bl.length);for(const x of bl)assert.equal(tile(x.p).k,4)
// Marcha que já ia para um acampamento que saiu do mapa: a luta combinada acontece e a tropa volta. Ordem nova é recusada.
const s=w,a=[200,0,0,0];s.army=[200,0,0,0];s.jobs.push({id:++s.id,kind:'out',q:officers[0],start:s.t,end:s.t+1000,duration:60000,a,p:sumiu,action:'attack',formation:0,challenge:0,route:route(sumiu,s.base)})
advance(w,w.t+1000);const j=w.jobs.find(j=>j.kind==='back');assert.ok(j?.battle,'luta combinada');advance(w,j.end+1);assert.ok(sum(w.army)>=200+sum(j.a)-1);assert.throws(()=>act(w,w,'march',{p:sumiu,a:[10,0,0,0],action:'attack'}))
// Fortes: nenhum desenhado sobre o outro, menos de um décimo a menos, e o dono do que saiu recebe outro do mesmo nível.
let fEram=0,fSao=0;const saiu=[],sobrepoe=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,-1]]
for(let x=0;x<size;x++)for(let y=0;y<size;y++){const p=[x,y],t=tile(p);if(t.k===5){fSao++;assert.ok(!sobrepoe.some(([a,b])=>tile([x+a,y+b]).k===5),'fortes sobrepostos em '+p)}
  if(terrainHash(x,y)%31===5&&(t.k===5||t.k===7&&!t.marco&&!marcoEm(x+2,y+2)?.sede)){fEram++;if(t.k===7)saiu.push(p)}}
assert.ok(fSao/fEram>=.9,'fortes '+fEram+' para '+fSao)
{const v=pioneerWorld(Date.UTC(2026,11,27,12));v.levels[0]=25;const alvos=saiu.slice(0,3);v.estates.lands=alvos.map((p,i)=>({p:p.slice(),since:v.t-9e6-i,rank:i}));v.fav=[alvos[0].slice()]
  const vizinhoDeOutro=[...Array(size*size).keys()].map(i=>[i/size|0,i%size]).find(p=>tile(p).k===5&&distance(p,alvos[0])<12);v.bots[0].estates.lands=[{p:vizinhoDeOutro.slice(),since:v.t,rank:0}]
  const m=migrate(structuredClone(v));assert.ok(valid(m),'partida com forte retirado continua válida')
  m.estates.lands.forEach((d,i)=>{assert.equal(tile(d.p).k,5);assert.equal(tile(d.p).l,1+terrainHash(...alvos[i])%5);assert.equal(d.rank,i);assert.equal(d.since,v.estates.lands[i].since)})
  assert.equal(new Set([...m.estates.lands,...m.bots[0].estates.lands].map(d=>String(d.p))).size,4,'ninguém divide o mesmo forte');assert.deepEqual(m.bots[0].estates.lands[0].p,vizinhoDeOutro)
  assert.deepEqual(m.fav[0],m.estates.lands[0].p);assert.deepEqual(migrate(structuredClone(m)),m,'repetir não muda nada')}
console.log('fortes',fEram,'→',fSao);console.log('ok acampamentos',antes,'→',agora,'(-'+(queda*100).toFixed(1)+'%), distância mínima',menor,'passos')
}

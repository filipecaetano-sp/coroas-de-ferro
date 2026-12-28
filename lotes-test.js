// Lotes permanentes: regras, ruas e conversão das grades antigas.
const assert=require('node:assert/strict')
let s=pioneerWorld(1000);ensureLayout(s);assert.ok(valid(s));assert.equal(s.layout[0],0)
const start=[...s.r],lot=suggestParcel(s,1)
const outroUso=CITY_LOTS.find(l=>l.uso==='principal'&&l.nivel===1&&lotOwner(s,l.id)<0).id
for(const ruim of [0,-1,-13,57,999,1.5,'3',null,[2,3],s.layout[13],outroUso,CITY_LOTS.find(l=>l.uso==='produtivo'&&l.nivel>1).id])assert.throws(()=>act(s,'build',{i:1,lot:ruim}),/PARCEL/,String(ruim))
assert.deepEqual(s.r,start)
act(s,'build',{i:1,lot});assert.ok(valid(s));assert.equal(s.layout[1],lot)
act(s,'cancel',{i:s.jobs[0].id});assert.equal(s.layout[1],null)
act(s,'build',{i:1,lot});simulate(s,s.jobs[0].end);assert.ok(valid(s))
// Sem lote na ordem (menu, missão, tutorial, servidor): o motor usa o sugerido. Lote pedido e válido é sempre respeitado.
{
  const a=pioneerWorld(1000);ensureLayout(a);const l=suggestParcel(a,1);act(a,'build',{i:1});assert.equal(a.layout[1],l);assert.ok(valid(a))
  const b=pioneerWorld(1000);ensureLayout(b);const outro=CITY_LOTS.find(x=>x.id!==l&&placeFit(b,1,x.id)).id;act(b,'build',{i:1,lot:outro});assert.equal(b.layout[1],outro)
  // O segundo hospital encosta no primeiro sempre que há terreno livre ao lado.
  const h=pioneerWorld(1000);ensureLayout(h);h.levels[0]=20;const hs=slotsOf(3);h.levels[3]=1;h.layout[3]=22
  const viz=suggestParcel(h,hs[1]);assert.ok(lotGeo().viz[21].includes(viz),'hospital junto de hospital: '+viz)
}
s.levels[0]=2;const other=suggestParcel(s,3);assert.notEqual(other,lot)
assert.throws(()=>act(s,'relocate',{i:1,lot:s.layout[13]}),/PARCEL/);assert.throws(()=>act(s,'relocate',{i:0,lot:other}),/REQUIREMENT/)
act(s,'relocate',{i:1,lot:other});assert.equal(s.layout[1],other)
const ruim=structuredClone(s);ruim.layout[1]=ruim.layout[13];assert.equal(valid(ruim),false)
s.r=[1e4,1e4,1e4,1e4];s.levels[0]=Math.max(2,s.levels[0]);act(s,'build',{i:12,lot:0});assert.equal(s.layout[12],0);assert.ok(valid(s))
// Geometria: 56 lotes (15 principais e 41 produtivos; os oito últimos entraram na 0.77, no recinto), sem sobreposição e com rua até o trono.
assert.equal(CITY_LOTS.length,56);assert.equal(lotsOpen('principal',40),15);assert.equal(lotsOpen('produtivo',40),41)
for(const a of CITY_LOTS){for(const b of CITY_LOTS)if(a.id<b.id&&a.h===b.h){const m=(a.n+b.n)/2;assert.ok(Math.abs(a.u-b.u)>=m||Math.abs(a.v-b.v)>=m,a.id+' x '+b.id)}
 const p=lotPath(a.id);assert.ok(p.length>=4);assert.deepEqual(p[0],STREET_NODES[CITY_PLAN.trono])
 for(let i=1;i<p.length;i++)if(p[i][2]!==p[i-1][2])assert.ok(CITY_PLAN.escadas.some(e=>Math.hypot(e.u-(p[i][2]>p[i-1][2]?p[i]:p[i-1])[0],e.v-(p[i][2]>p[i-1][2]?p[i]:p[i-1])[1])<.6),'desnível sem escada no lote '+a.id)}
// Principais: em todo nível há lote para cada estrutura única já liberada. Produtivos: cabe ao menos uma unidade de cada tipo.
for(let l=1;l<=40;l++){
 const unicas=names.filter((_,i)=>i&&i!==12&&lotUse(i)==='principal'&&UNLOCKS[i].nivel<=l).length;assert.equal(lotsOpen('principal',l)>=unicas,true,l+': '+unicas)
 assert.ok(lotsOpen('produtivo',l)>=Object.keys(UNIT_UNLOCKS).filter(t=>UNLOCKS[t].nivel<=l).length,'tipos no nível '+l)
 assert.ok(cityUnlockedLots(l)>=cityUnlockedLots(l-1))}
// Espaços decorativos: não são lotes, não encostam em nenhum e não aceitam obra nem mudança.
assert.ok(CITY_DECOR.length===11&&CITY_DECOR.length<=14)
{const w=pioneerWorld(0);w.levels[0]=40;w.levels[1]=3;w.layout=undefined;ensureLayout(w);w.r=[1e6,1e6,1e6,1e6]
 for(const d of CITY_DECOR){
  assert.ok(!CITY_LOTS.some(l=>l.h===d.h&&Math.abs(l.u-d.u)<(l.n+d.du)/2-.05&&Math.abs(l.v-d.v)<(l.n+d.dv)/2-.05),d.nome)
  for(const ruim of [d.nome,'d'+d.id,CITY_LOTS.length+d.id,d]){assert.equal(cityLot(ruim),undefined);assert.throws(()=>act(w,'relocate',{i:1,lot:ruim}),/PARCEL/);assert.throws(()=>act(w,'build',{i:5,lot:ruim}),/PARCEL/)}
  assert.equal(lotAtCell(d.u,d.v,d.h),null)}
}
function lotAtCell(u,v,h){return CITY_LOTS.find(l=>l.h===h&&Math.abs(l.u-u)<l.n/2&&Math.abs(l.v-v)<l.n/2)??null}
// Nenhum caminho de construção trava: enchendo os lotes com o que o jogador quiser, sobra lugar para cada tipo obrigatório.
for(const gosto of [[5,1,16,3,6,7],[16,3,5,1,6,7],[1,16,3,5,7,6]]){
 const w=pioneerWorld(0);w.levels=names.map(()=>0);w.levels[0]=1;w.levels[13]=1;delete w.layout;delete w.cityLayoutRevision;ensureLayout(w)
 for(let l=1;l<=40;l++){
  w.levels[0]=l;let andou=true
  while(andou){andou=false;for(const t of gosto)for(const i of slotsOf(t))if(!w.levels[i]&&UNLOCKS[i].nivel<=l){const id=suggestParcel(w,i);if(id!==null){assert.ok(parcelFit(w,i,id));w.levels[i]=1;w.layout[i]=id;andou=true}}}
  for(const t of Object.keys(UNIT_UNLOCKS).map(Number))if(UNLOCKS[t].nivel<=l)assert.ok(unitCount(w,t)>0,names[t]+' sem lugar no castelo '+l)
  for(let i=1;i<names.length;i++)if(i!==12&&lotUse(i)==='principal'&&!w.levels[i]&&UNLOCKS[i].nivel<=l){const id=suggestParcel(w,i);assert.ok(id,names[i]);w.levels[i]=1;w.layout[i]=id}
  assert.ok(validLayout(w))}
 assert.equal(names.filter((_,i)=>i&&i!==12&&w.levels[i]).length,names.filter((_,i)=>i&&i!==12&&lotUse(i)==='principal').length+41)}
// O mesmo teto vale para quem administra sem planta desenhada (rivais).
{const w=pioneerWorld(0),b=w.bots[0];delete b.layout;b.levels=names.map((_,i)=>i&&UNLOCKS[i].nivel<=7?1:0);b.levels[0]=7;assert.equal(lotRoom(b,slotsOf(5).find(i=>!b.levels[i])).cabe,false);b.levels[0]=40;assert.equal(lotRoom(b,slotsOf(5).find(i=>!b.levels[i])).cabe,true)}
// Castelo mais alto e mais ao fundo que qualquer lote.
for(const l of CITY_LOTS){assert.ok(CITY_PLAN.castelo.h>l.h);assert.ok(parcelPoint(CITY_PLAN.castelo.u,CITY_PLAN.castelo.v,CITY_PLAN.castelo.h)[1]<parcelPoint(l.u,l.v,l.h)[1])}
// Conversão determinística de todas as grades antigas, sem tocar em mais nada.
let n=0
for(const [rev,centro,meio] of [[undefined,13,9],[2,13,9],[3,40,30],[4,52,34],[5,52,34],[6,52,34],[7,100,80],[8,100,80],[9,100,80],[10,100,42],[11]])for(let k=0;k<12;k++){
 const w=pioneerWorld(0),castelo=[2,6,12,18,25,40][k%6];w.levels=names.map((_,i)=>i===0?castelo:UNLOCKS[i].nivel<=castelo&&(i*7+k)%4?Math.min(castelo,1+i%9):0)
 if(rev===11)w.layout=names.map((_,i)=>w.levels[i]?i===0||i===12?0:1+(i*5+k)%66:null)
 else w.layout=names.map((_,i)=>w.levels[i]?i===0?[centro-2,centro-2]:[centro+Math.round(Math.cos(i*2.4+k)*meio*Math.sqrt(i/66)),centro+Math.round(Math.sin(i*2.4+k)*meio*Math.sqrt(i/66))]:null)
 const vistos=new Set(w.layout.filter(Boolean).map(String));if(vistos.size<w.layout.filter(Boolean).length)continue
 if(rev===undefined)delete w.cityLayoutRevision;else w.cityLayoutRevision=rev
 const antes=JSON.stringify({...w,layout:0,cityLayoutRevision:0}),a=structuredClone(w),b=structuredClone(w)
 assert.ok(migrateCityLayout(a));migrateCityLayout(b);assert.deepEqual(a.layout,b.layout);assert.ok(validLayout(a))
 assert.equal(JSON.stringify({...a,layout:0,cityLayoutRevision:0}),antes);a.layout.forEach((p,i)=>assert.equal(p!==null,w.levels[i]>0))
 assert.equal(migrateCityLayout(a),false);n++
}
assert.ok(n>60,String(n))
for(const estraga of [w=>w.layout[1]=[-3,2],w=>w.layout[1]='x',w=>w.layout.pop(),w=>w.layout[1]=w.layout[2].slice(),w=>w.cityLayoutRevision=99]){const w=pioneerWorld(0);w.levels[1]=1;w.levels[2]=1;w.layout=names.map((_,i)=>w.levels[i]?[100+i,100]:null);w.cityLayoutRevision=10;estraga(w);assert.throws(()=>migrateCityLayout(w),/SAVE/)}
// Save com mais construções que lotes: as excedentes viram anexos, com nível, produção e obras intactos.
const cheia=pioneerWorld(0);cheia.levels=names.map(()=>30);cheia.layout=names.map((_,i)=>i===0||i===12?0:i>12?i-1:i);cheia.cityLayoutRevision=11
const antesRate=[0,1,2,3].map(k=>rate(cheia,k)),antesLv=[...cheia.levels];assert.ok(migrateCityLayout(cheia));assert.ok(valid(cheia));assert.deepEqual(cheia.levels,antesLv);assert.deepEqual([0,1,2,3].map(k=>rate(cheia,k)),antesRate)
const anexos=cheia.layout.map((p,i)=>p<0?i:-1).filter(i=>i>=0);assert.equal(anexos.length,slotsOf(1).length+slotsOf(3).length+slotsOf(5).length+slotsOf(6).length+slotsOf(7).length+slotsOf(16).length-41);assert.equal(new Set(cheia.layout.filter(p=>p>0)).size,64-anexos.length)
assert.ok(names.every((_,i)=>annexesOf(cheia,i).length<=1),'anexos repartidos entre as construções');for(const i of anexos){assert.equal(typeOf(-cheia.layout[i]),typeOf(i));assert.deepEqual(buildingPosition(cheia,i),buildingPosition(cheia,-cheia.layout[i]))}
// Quem tem anexos pode melhorar, demolir e mudar; desocupar o lote promove o anexo e nada some.
{const w=structuredClone(cheia),dono=-w.layout[anexos[0]],lote=w.layout[dono],irmaos=annexesOf(w,dono);w.levels[dono]=0;releaseLot(w,dono);assert.equal(w.layout[irmaos[0]],lote);assert.equal(w.layout[dono],null);assert.ok(validLayout(w))
 const livre=w.layout.findIndex((p,i)=>p>0&&lotUse(i)==='produtivo'&&!annexesOf(w,i).length),vago=w.layout[livre];w.levels[livre]=0;releaseLot(w,livre);const a=w.layout.findIndex(p=>p<0);act(w,'relocate',{i:a,lot:vago});assert.equal(w.layout[a],vago);assert.ok(valid(w))}
for(const estraga of [w=>w.layout[anexos[0]]=-13,w=>w.layout[anexos[0]]=-anexos[1],w=>w.layout[anexos[0]]=-anexos[0],w=>w.layout[anexos[0]]=-999]){const w=structuredClone(cheia);estraga(w);assert.equal(valid(w),false)}
// Agrupamento automático: par lado a lado, L, quadra e blocos compactos; nada do que já está de pé se move.
{
 const centro=(w,t)=>slotsOf(t).filter(i=>w.levels[i]).map(i=>cityLot(w.layout[i])),d=(a,b)=>Math.hypot(a.u-b.u,a.v-b.v)
 const cidade=c=>{const w=pioneerWorld(0);w.levels[0]=c;delete w.layout;delete w.cityLayoutRevision;ensureLayout(w);return w}
 const ergue=(w,i)=>{const antes=w.layout.slice(),l=suggestParcel(w,i);assert.equal(suggestParcel(structuredClone(w),i),l,'determinística');assert.deepEqual(w.layout,antes,'sugerir não move nada');assert.ok(parcelFit(w,i,l));w.levels[i]=1;w.layout[i]=l;return cityLot(l)}
 for(const t of [1,3,5,6,7,16]){
  const w=cidade(40),q=slotsOf(t);q.slice(0,4).forEach((i,k)=>{
   ergue(w,i);const p=centro(w,t);assert.equal(new Set(p.map(l=>l.h)).size,1,names[t]+': mesmo patamar')
   if(k)assert.ok(p.every(a=>p.some(b=>a!==b&&d(a,b)<=VIZINHO)),names[t]+': encostadas com '+(k+1))
   if(k===2)assert.ok(Math.max(...p.flatMap(a=>p.map(b=>d(a,b))))<=VIZINHO*Math.SQRT2+.01,names[t]+': três em L, não em fila')
   if(k===3){const us=new Set(p.map(l=>l.u)),vs=new Set(p.map(l=>l.v));assert.ok(us.size===2&&vs.size<=3,names[t]+': quadra 2×2 '+JSON.stringify(p.map(l=>[l.u,l.v])))}
  })
  for(const i of q.slice(4))ergue(w,i)
  const p=centro(w,t),raio=Math.max(...p.map(a=>Math.max(...p.map(b=>d(a,b)))));assert.ok(p.filter(a=>p.some(b=>a!==b&&d(a,b)<=VIZINHO+.6)).length>=p.length-1,names[t]+': bloco sem peça solta')
 }
 // Do castelo 1 ao 4, com os poucos lotes abertos: serrarias, fazendas e tendas terminam aos pares.
 {const w=cidade(1);w.levels[0]=1;for(const [c,i] of [[1,1],[1,5],[1,16],[2,3],[3,slotsOf(16)[1]],[4,slotsOf(1)[1]],[4,slotsOf(5)[1]]]){w.levels[0]=c;ergue(w,i)}
  for(const t of [1,5,16]){const [a,b]=centro(w,t);assert.ok(d(a,b)<=VIZINHO&&a.h===b.h,names[t]+' em par no castelo 4')}}
 // Mudança manual: fica onde o jogador pôs, a próxima unidade acompanha, e nenhuma outra sai do lugar.
 {const w=cidade(40);w.r=[1e6,1e6,1e6,1e6];const [a,b,c]=slotsOf(5);ergue(w,a);ergue(w,1);const longe=CITY_LOTS.find(l=>l.uso==='produtivo'&&lotOwner(w,l.id)<0&&l.v<-9).id,antes=w.layout.slice()
  act(w,'relocate',{i:a,lot:longe});antes[a]=longe;assert.deepEqual(w.layout,antes)
  const p=ergue(w,b);assert.ok(d(p,cityLot(longe))<=VIZINHO,'segue a posição escolhida pelo jogador')
  const salvo=migrate(JSON.parse(JSON.stringify(w)));assert.ok(valid(salvo));assert.deepEqual(salvo.layout,w.layout,'a posição sobrevive ao reabrir')
  act(w,'build',{i:c,lot:suggestParcel(w,c)});assert.equal(w.layout[a],longe);assert.equal(w.layout[b],p.id)}
 // Vizinhança ocupada ou fechada: devolve o melhor lote possível, nunca um inválido.
 {const w=cidade(4);ergue(w,1);for(const l of CITY_LOTS)if(l.uso==='produtivo'&&l.nivel<=4&&lotOwner(w,l.id)<0&&lotGeo().viz[w.layout[1]-1].includes(l.id)){const i=[5,16,3,slotsOf(16)[1]].find(k=>!w.levels[k]);if(i){w.levels[i]=1;w.layout[i]=l.id}}
  const i=slotsOf(1)[1],l=suggestParcel(w,i);assert.ok(l===null||parcelFit(w,i,l))}
}
console.log('Lotes, ruas, espaços decorativos, progressão sem impasse, '+n+' conversões, anexos de saves cheios e erros recusados OK')

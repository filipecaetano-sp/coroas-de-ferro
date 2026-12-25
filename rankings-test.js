// Classificações: poder acumulado x força efetiva, limite contra inflação de abates, eventos e conquistas.
{
const A=require('node:assert/strict')
const w=pioneerWorld(Date.UTC(2027,0,1));ensureLayout(w)
for(const b of [w,...w.bots]){b.next=1e15;b.levels[0]=10;b.r=[1e6,1e6,1e6,1e6];b.region.shield=0;delete b.layout;delete b.cityLayoutRevision;ensureLayout(b)}
const [a,c]=[w.bots[0],w.bots[1]]
a.army=[100,0,0,0];c.army=[0,0,0,0];c.hurt=[500,0,0,0]
A.ok(rankValue(w,c,'poder')>rankValue(w,a,'poder'),'feridos contam no poder')
A.ok(rankValue(w,c,'forca')===0&&rankValue(w,a,'forca')>0,'feridos não contam na força')
A.equal(rankValue(w,a,'desenvolvimento'),rankValue(w,c,'desenvolvimento'))
a.army=[0,0,0,0];a.jobs.push({kind:'out',p:[1,1],a:[100,0,0,0],cost:zero(),end:a.t+1000});A.ok(rankValue(w,a,'forca')>0,'tropas em marcha seguem aptas');a.jobs.pop()
for(let n=0;n<5;n++)honrar(w,a,c,100)
A.equal(rankValue(w,a,'abates'),200,'só duas batalhas por adversário ao dia')
honrar(w,a,w.bots[2],30);A.equal(rankValue(w,a,'abates'),230)
a.t+=day;honrar(w,a,c,10);A.equal(rankValue(w,a,'abates'),240,'no dia seguinte volta a contar')
registrarConquista(a,[5,5]);registrarConquista(a,[5,5]);registrarConquista(a,[6,6]);A.equal(rankValue(w,a,'conquistas'),2)
w.imperialHistory=[{start:w.cup.start-cycle,winner:1,entries:[0,1],totals:Array(13).fill(0)}]
A.equal(rankValue(w,a,'eventos'),6);A.equal(rankValue(w,w,'eventos'),1);A.equal(rankValue(w,c,'eventos'),0)
for(const r of RANKINGS){const t=rankTable(w,r.id);A.equal(t.length,13);A.ok(t.every((x,i)=>!i||t[i-1].value>=x.value),r.id)}
a.t=w.t;delete a.fame;A.ok(validStructures(a));a.fame={day:1,vs:{},forts:[]};A.ok(validStructures(a));a.fame={day:'x'};A.ok(!validStructures(a))
console.log('classificações OK')
}

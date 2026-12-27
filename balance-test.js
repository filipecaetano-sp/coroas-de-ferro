// Equilíbrio das classes: cada uma vence, com o mesmo gasto, aquela que deve contra-atacar,
// nenhuma composição pura domina e o acampamento não ficou mais difícil.
{
const ok=(c,m)=>{if(!c)throw Error(m)}
const w=pioneerWorld(0);w.levels=w.levels.map(()=>15)
const custo=[0,1,2,3].map(u=>sum(train(w,u,100).cost)/100)
const exercito=m=>{const u=m.reduce((n,v,i)=>n+v*custo[i],0)/10;return m.map(v=>Math.round(v/10*(1000*custo[0]/u)))}
const puro=i=>exercito([0,1,2,3].map(k=>k===i?10:0))
for(const [a,b,nome] of [[0,2,'infantaria > cavalaria'],[2,1,'cavalaria > arqueiros'],[1,0,'arqueiros > infantaria']])
  ok(fight(puro(a),puro(b)).win&&!fight(puro(b),puro(a)).win,nome)
const comps=[];for(let a=0;a<=10;a+=2)for(let b=0;a+b<=10;b+=2)for(let c=0;a+b+c<=10;c+=2)comps.push([a,b,c,10-a-b-c])
for(let i=0;i<4;i++){const m=[0,1,2,3].map(k=>k===i?10:0);let v=0,n=0
  for(const o of comps)if(String(o)!==String(m)){n++;v+=(fight(puro(i),exercito(o)).win?1:0)+(fight(exercito(o),puro(i)).win?0:1)}
  ok(v/(2*n)<.75,'composição pura dominante: classe '+i+' '+Math.round(50*v/n)+'%')}
// Acampamento de nível 5 ainda cai com a mesma ordem de grandeza de infantaria.
let p=null;for(let x=0;x<size&&!p;x++)for(let y=0;y<size&&!p;y++){const t=tile([x,y]);if(t.k===4&&t.l===5&&!same([x,y],first))p=[x,y]}
ok(fight([82,0,0,0],guard(p)).win,'acampamento ficou mais difícil')
console.log('Equilíbrio das classes OK')
}

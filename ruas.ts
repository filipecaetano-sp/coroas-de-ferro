// Ruas permanentes da cidade: grafo de plano.ts. O que muda com as obras são os acessos dos lotes
// ocupados e quais trechos ficam movimentados; nada disso ocupa espaço no save.
type CityNode=[number,number,number]
const STREET_NODES=CITY_PLAN.nos as CityNode[],STREET_EDGES=CITY_PLAN.ruas as number[][]
const streetLength=(a:CityNode,b:CityNode)=>Math.hypot(a[0]-b[0],a[1]-b[1])
// Caminho mais curto a partir do trono, calculado uma vez.
const streetTree=(()=>{
 const dist=STREET_NODES.map(()=>Infinity),pai=STREET_NODES.map(()=>-1),feito=STREET_NODES.map(()=>false);dist[CITY_PLAN.trono]=0
 for(;;){
  let n=-1;for(let i=0;i<dist.length;i++)if(!feito[i]&&dist[i]<Infinity&&(n<0||dist[i]<dist[n]))n=i
  if(n<0)break
  feito[n]=true
  for(const [a,b] of STREET_EDGES){const m=a===n?b:b===n?a:-1;if(m<0)continue;const d=dist[n]+streetLength(STREET_NODES[a],STREET_NODES[b]);if(d<dist[m]-1e-9){dist[m]=d;pai[m]=n}}
 }
 return {dist,pai}
})()
function streetUp(n){const out:number[]=[];for(;n!==-1;n=streetTree.pai[n])out.push(n);return out.reverse()}
// Do trono até a porta do lote: pontos [u, v, altura].
const lotPaths=new Map<number,CityNode[]>()
function lotPath(id){
 if(lotPaths.has(id))return lotPaths.get(id)!
 const l=cityLot(id),d=CITY_PLAN.portas[id-1];if(!l||!d)return []
 const [e,u,v,pu,pv]=d,[a,b]=STREET_EDGES[e],p=[u,v,l.h] as CityNode
 const custo=n=>streetTree.dist[n]+streetLength(STREET_NODES[n],p),fim=custo(a)<=custo(b)?a:b
 const out=[...streetUp(fim).map(n=>STREET_NODES[n]),p,[pu,pv,l.h] as CityNode];lotPaths.set(id,out);return out
}
const gatePath=()=>streetUp(CITY_PLAN.saida).map(n=>STREET_NODES[n])
let roadCache={key:'',net:null as any}
function castleRoads(s){
 const ocupados=(s.layout||[]).map((p,i)=>i&&i!==12&&p>0&&parcelActive(s,i)?[i,p]:null).filter(Boolean),key=JSON.stringify(ocupados)
 if(roadCache.key===key)return roadCache.net
 const net={key,routes:new Map(ocupados.map(([i,p])=>[i,lotPath(p)])),gate:gatePath()}
 roadCache={key,net};return net
}

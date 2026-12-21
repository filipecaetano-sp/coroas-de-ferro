// Deterministic offline road engineering. Coordinates are world-space pixels,
// independent of the immutable simulation tiles and saved marches.
const fs=require('node:fs')
const art=fs.readFileSync('art.js','utf8')
const core=Function(fs.readFileSync('core.js','utf8')+'\nconst kingdomRiverPoint=visualRiverPoint;\n'+art.slice(art.indexOf('function riverSection('),art.indexOf('function riverEdge('))+'\n'+art.slice(art.indexOf('function shoreObjectPosition('),art.indexOf('const bankDecals='))+'\nreturn {size,tile,hash,terrainHash,project,capital,imperialBounds,riverX,home,seats,shoreObjectPosition}')()
const {size,tile,hash,terrainHash,project,capital,imperialBounds,riverX,home,seats,shoreObjectPosition}=core
const N=size*2-1,NN=N*N,bank=riverX*2,B=320,step=14
const obstacles=[],buckets=new Map(),blocked=new Uint8Array(NN)
const uv=(x,y)=>[x/80+y/40,y/40-x/80]
const point=i=>[40*(Math.floor(i/N)-i%N),20*(Math.floor(i/N)+i%N)]
const id=(u,v)=>u*N+v
const side=i=>Math.floor(i/N)<bank?-1:1
function bucketKeys(x0,y0,x1,y1){const r=[];for(let x=Math.floor(x0/B);x<=Math.floor(x1/B);x++)for(let y=Math.floor(y0/B);y<=Math.floor(y1/B);y++)r.push(x+','+y);return r}
function obstacle(x0,y0,x1,y1,hard=true,pad=12){
 const r=[x0-pad,y0-pad,x1+pad,y1+pad,hard];obstacles.push(r)
 for(const k of bucketKeys(...r.slice(0,4))){if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(r)}
 const [a,b]=uv(r[0],r[1]),[c,d]=uv(r[2],r[3]),[e,f]=uv(r[0],r[3]),[g,h]=uv(r[2],r[1])
 for(let u=Math.max(0,Math.floor(Math.min(a,c,e,g)));u<=Math.min(N-1,Math.ceil(Math.max(a,c,e,g)));u++)for(let v=Math.max(0,Math.floor(Math.min(b,d,f,h)));v<=Math.min(N-1,Math.ceil(Math.max(b,d,f,h)));v++){
  const x=(u-v)*40,y=(u+v)*20
  if(x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3])blocked[id(u,v)]=1
 }
}
function lineHits(a,b,r){
 let t0=0,t1=1
 for(let k=0;k<2;k++){
  const d=b[k]-a[k]
  if(Math.abs(d)<1e-6){if(a[k]<r[k]||a[k]>r[k+2])return false;continue}
  let p=(r[k]-a[k])/d,q=(r[k+2]-a[k])/d;if(p>q)[p,q]=[q,p]
  t0=Math.max(t0,p);t1=Math.min(t1,q);if(t0>t1)return false
 }
 return true
}
function clear(a,b,hardOnly=false){
 for(const k of bucketKeys(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])))for(const r of buckets.get(k)||[])if((!hardOnly||r[4])&&lineHits(a,b,r))return false
 return true
}
const [cx,cy]=project(capital)
obstacle(cx+imperialBounds.left,cy+imperialBounds.top,cx+imperialBounds.right,cy+imperialBounds.bottom,true,22)
const meta=JSON.parse(fs.readFileSync('assets/geografia/01-Paisagens.json')).frames
for(const [u,v,name,w] of JSON.parse(fs.readFileSync('assets/geografia/locais.json')).features){
 const [x,y0]=project([u,v]),y=y0+12,{w:sw,h:sh}=meta[name].frame
 obstacle(x-w*.5,y-w*sh/sw,x+w*.5,y+8,true,12)
}
const settlements=[]
for(let u=0;u<size;u++)for(let v=0;v<size;v++){
 const {k}=tile([u,v]);if(k!==-1&&k!==8&&(k<0||k>5))continue
 const h=terrainHash(u,v),w=k===-1?121:k===8?98:[78,72,73,75,92,96][k]
 let [x,y]=project([u,v]);if(k>=0&&k<=4){x+=(h%19)-9;y+=((h>>>13)%11)-5}
 ;[x,y]=shoreObjectPosition([u,v],x,y,w,h)
 // Keep the complete base / near terrain free; the tall transparent
 // upper part of a sprite is not its ground occupation.
 obstacle(x-w*.46,y-w*.32,x+w*.46,y+23,false,10)
 if(k===-1||k===8||k>=4)settlements.push({u,v,x,y,w,k})
}
// Wide exclusion along the meandering channel; accesses are explicit.
for(let u=bank-2;u<=bank+2;u++)blocked.fill(1,u*N,(u+1)*N)
const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]
const edgeSeen=new Uint8Array(NN),edgeGood=new Uint8Array(NN)
function allowed(i,j,d){
 const m=1<<d;if(edgeSeen[i]&m)return !!(edgeGood[i]&m)
 edgeSeen[i]|=m
 if(!blocked[j]&&clear(point(i),point(j))){edgeGood[i]|=m;return true}return false
}
function candidates(u,v,r=12,s=0,anchor=null,hardOnly=false){
 const list=[]
 for(let a=Math.max(0,Math.round(u)-r);a<=Math.min(N-1,Math.round(u)+r);a++)for(let b=Math.max(0,Math.round(v)-r);b<=Math.min(N-1,Math.round(v)+r);b++){
  const i=id(a,b);if(blocked[i]||s&&side(i)!==s)continue
  const d=(a-u)**2+(b-v)**2
  if(anchor&&!clear(anchor,point(i),hardOnly))continue
  list.push([i,d])
 }
 return list.sort((a,b)=>a[1]-b[1]).map(a=>a[0])
}
const nearest=(...args)=>candidates(...args)[0]??-1
const dist=new Float64Array(NN),seen=new Uint32Array(NN),parent=new Int32Array(NN)
let serial=0
function route(start,end,margin=14){
 if(start<0||end<0||side(start)!==side(end))return null
 if(start===end)return [start]
 const au=Math.floor(start/N),av=start%N,bu=Math.floor(end/N),bv=end%N
 const u0=Math.max(0,Math.min(au,bu)-margin),u1=Math.min(N-1,Math.max(au,bu)+margin),v0=Math.max(0,Math.min(av,bv)-margin),v1=Math.min(N-1,Math.max(av,bv)+margin)
 const endP=point(end),heap=[],heur=i=>{const p=point(i);return Math.hypot(p[0]-endP[0],p[1]-endP[1])*.84}
 function push(i,f){let n=heap.length;heap.push([i,f]);while(n){let p=(n-1)>>1;if(heap[p][1]<=f)break;heap[n]=heap[p];n=p}heap[n]=[i,f]}
 function pop(){const a=heap[0],v=heap.pop();if(heap.length){let i=0;while(true){let j=i*2+1;if(j>=heap.length)break;if(j+1<heap.length&&heap[j+1][1]<heap[j][1])j++;if(heap[j][1]>=v[1])break;heap[i]=heap[j];i=j}heap[i]=v}return a}
 serial++;seen[start]=serial;dist[start]=0;parent[start]=-1;push(start,heur(start))
 let attempts=0
 while(heap.length&&attempts++<65000){const [i,f]=pop();if(f>dist[i]+heur(i)+1e-5)continue
  if(i===end){const p=[];for(let j=end;j>=0;j=parent[j])p.push(j);return p.reverse()}
  const u=Math.floor(i/N),v=i%N
  for(let d=0;d<8;d++){
   const [du,dv]=dirs[d],a=u+du,b=v+dv;if(a<u0||a>u1||b<v0||b>v1)continue
   const j=id(a,b);if(blocked[j]||!allowed(i,j,d))continue
   const length=Math.hypot((du-dv)*40,(du+dv)*20)
   const key=i<j?i*NN+j:j*NN+i
   const cost=dist[i]+length*(edges.has(key)?.86:1)+(hash(a,b,720)%7)*.19
   if(seen[j]!==serial||cost<dist[j]){seen[j]=serial;dist[j]=cost;parent[j]=i;push(j,cost+heur(j))}
  }
 }
 return null
}
const edges=new Map(),used=new Set(),links=[]
function connect(a,b,type){
 const p=route(a,b)||route(a,b,34);if(!p)return false
 for(let j=1;j<p.length;j++){let x=p[j-1],y=p[j];if(x>y)[x,y]=[y,x];const k=x*NN+y;edges.set(k,Math.max(type,edges.get(k)??-1));used.add(x);used.add(y)}
 links.push([a,b]);return true
}
// Organic regional lattice with broad changes in road direction. A sparse
// royal backbone uses the same network as secondary roads, not an overlay.
const hubs=[],grid=new Map()
for(let u=0;u<size;u+=step)for(let v=0;v<size;v+=step){
 const a=u/step,b=v/step,h=hash(a,b,1231),x=Math.min(size-1,u+3+h%9),y=Math.min(size-1,v+3+(h>>>9)%9)
 const n=nearest(x*2,y*2,13,x<riverX?-1:1)
 if(n>=0){const f={a,b,n};hubs.push(f);grid.set(a+','+b,f)}
}
let regional=0,failed=0
for(const f of hubs)for(const [da,db] of [[1,0],[0,1],[1,1]]){
 const t=grid.get((f.a+da)+','+(f.b+db));if(!t||side(t.n)!==side(f.n))continue
 const h=hash(f.a,f.b,922+da*17+db*29)
 if(da&&db&&h%6!==0)continue
 if(!(da&&db)&&h%10===0)continue
 const type=(da&&!db&&f.b%4===1||db&&!da&&f.a%4===2)?2:1
 if(connect(f.n,t.n,type))regional++;else failed++
}
console.log('Regional network',hubs.length,regional,'unroutable links',failed,'edges',edges.size)
function nearestUsed(n,r=32){
 if(n<0)return []
 const u=Math.floor(n/N),v=n%N,out=[]
 for(let a=Math.max(0,u-r);a<=Math.min(N-1,u+r);a++)for(let b=Math.max(0,v-r);b<=Math.min(N-1,v+r);b++){
  const i=id(a,b);if(i!==n&&used.has(i)&&side(i)===side(n))out.push([i,(a-u)**2+(b-v)**2])
 }
 return out.sort((a,b)=>a[1]-b[1]).filter((v,i,a)=>i===0||v[1]>a[i-1][1]+3).slice(0,10).map(a=>a[0])
}
function join(n,type){if(n<0)return false;if(used.has(n))return true;for(const v of nearestUsed(n,40))if(connect(n,v,type))return true;return false}
// Trail connections to all governors plus selected local forts/camps.
let townLinks=0,localLinks=0;const terminals=[],zones=new Set(),destinations=new Set()
for(const t of settlements.sort((a,b)=>(a.k===-1||a.k===8?-1:1)-(b.k===-1||b.k===8?-1:1)||hash(a.u,a.v,17)-hash(b.u,b.v,17))){
 const city=t.k===-1||t.k===8,key=Math.floor(t.u/16)+','+Math.floor(t.v/16)
 if(!city&&(zones.has(key)||hash(t.u,t.v,691)%3))continue
 let linked=false
 // Prefer the entrance in front, but another edge is valid where the
 // terrain or a neighboring settlement blocks the front approach.
 for(const anchor of [[t.x,t.y+39],[t.x-t.w*.56-17,t.y+12],[t.x+t.w*.56+17,t.y+12],[t.x,t.y-t.w*.32-17]]){
  const q=uv(...anchor);if(q.some(v=>v<0||v>N-1))continue
  const n=candidates(...q,city?10:5,t.u<riverX?-1:1,anchor).slice(0,city?30:4).find(i=>join(i,0))
  if(n===undefined)continue
  if(city)townLinks++;else{localLinks++;zones.add(key)}
  destinations.add(n)
  const dx=anchor[0]-t.x,dy=anchor[1]-t.y
  const gate=Math.abs(dx)>1?[t.x+Math.sign(dx)*t.w*.43,t.y+13]:dy>0?[t.x,t.y+20]:[t.x,t.y-t.w*.28]
  const g=uv(...gate)
  terminals.push([0,[...point(n),...anchor,...(g.every(v=>v>=0&&v<=N-1)&&clear(anchor,gate,true)?gate:[])]])
  linked=true;break
 }
 if(!linked&&city)console.log('Unlinked town',t.u,t.v)
}
const crossings=[],approaches=[]
for(let v=0;v<size;v+=6){
 let count=0
 for(const s of [-1,1]){
  // Actual bridge deck extends about 58 world units from the center.
  let linked=false
  for(const clearance of [false,true]){
   for(const reach of [.64,.50,.78]){
    const anchor=project([riverX+s*reach,v]);
    for(const n of candidates(bank+s*3,v*2,14,s,anchor,clearance).slice(0,24)){
     if(join(n,1)){approaches.push([1,[...anchor,...point(n)]]);destinations.add(n);count++;linked=true;break}
    }
    if(linked)break
   }
   if(linked)break
  }
  if(!linked)console.log('Unlinked bridge bank',v,s)
 }
 crossings.push([v,count])
}
console.log('Settlement approaches',townLinks,localLinks,'bridges',crossings.filter(a=>a[1]===2).length,'/',crossings.length)
// Collapse graph edges into chains without changing topology. Shared nodes
// remain exact junctions; round non-junction bends only with clear geometry.
const adjacency=new Map()
for(const [key,type] of edges){const a=Math.floor(key/NN),b=key%NN;for(const [x,y] of [[a,b],[b,a]]){if(!adjacency.has(x))adjacency.set(x,[]);adjacency.get(x).push([y,type,key])}}
// Remove only anonymous dead ends, never destination or bridge access.
// Remaining graph has loops/junctions or terminates at a real location.
const leaves=[...adjacency].filter(([n,a])=>a.length===1&&!destinations.has(n)).map(a=>a[0])
let pruned=0
for(let i=0;i<leaves.length;i++){
 const n=leaves[i],a=adjacency.get(n)
 if(!a||a.length!==1||destinations.has(n))continue
 const [other,,key]=a[0],b=adjacency.get(other).filter(e=>e[0]!==n)
 adjacency.delete(n);if(b.length)adjacency.set(other,b);else adjacency.delete(other)
 edges.delete(key);pruned++
 if(b.length===1&&!destinations.has(other))leaves.push(other)
}
const visited=new Set(),paths=[]
function trace(start,edge){
 const type=edge[1],chain=[start];let at=start,e=edge
 while(e&&!visited.has(e[2])){visited.add(e[2]);at=e[0];chain.push(at);const adj=adjacency.get(at);e=adj.length===2?adj.find(a=>a[1]===type&&!visited.has(a[2])):null}
 if(chain.length<2)return
 const raw=chain.map(point),p=[raw[0]]
 for(let j=0;j<raw.length-1;){
  let next=Math.min(raw.length-1,j+7)
  while(next>j+1&&!clear(raw[j],raw[next]))next--
  p.push(raw[next]);j=next
 }
 const out=[p[0]]
 for(let j=1;j<p.length-1;j++){
  const a=p[j-1],b=p[j],c=p[j+1],d1=Math.hypot(a[0]-b[0],a[1]-b[1]),d2=Math.hypot(c[0]-b[0],c[1]-b[1])
  const r=Math.min(42,d1*.34,d2*.34),t1=r/d1,t2=r/d2
  if((b[0]-a[0])*(c[1]-b[1])===(b[1]-a[1])*(c[0]-b[0]))continue
  const l=[b[0]+(a[0]-b[0])*t1,b[1]+(a[1]-b[1])*t1],rr=[b[0]+(c[0]-b[0])*t2,b[1]+(c[1]-b[1])*t2]
  const curve=Array.from({length:5},(_,k)=>{const t=k/4;return [0,1].map(i=>Math.round((1-t)**2*l[i]+2*t*(1-t)*b[i]+t*t*rr[i]))})
  if(clear(out.at(-1),curve[0])&&curve.every((q,i)=>!i||clear(curve[i-1],q)))out.push(...curve);else out.push(b)
 }
 out.push(p.at(-1))
 // Validate every simplified segment against the same padded obstacles.
 if(out.some((p,i)=>i&&!clear(out[i-1],p)))out.splice(0,out.length,...raw)
 paths.push([type,out.flat()])
}
for(const [a,adj] of adjacency)if(adj.length!==2||adj[0][1]!==adj[1][1])for(const e of adj)trace(a,e)
for(const [a,adj] of adjacency)for(const e of adj)trace(a,e)
const roadPaths=[...paths,...terminals,...approaches]
// Sparse roadside details, positioned clear of both terrain and roads.
const roadBuckets=new Map()
for(const [type,p] of roadPaths)for(let j=2;j<p.length;j+=2){const a=p.slice(j-2,j),b=p.slice(j,j+2);for(const k of bucketKeys(Math.min(a[0],b[0])-60,Math.min(a[1],b[1])-60,Math.max(a[0],b[0])+60,Math.max(a[1],b[1])+60)){if(!roadBuckets.has(k))roadBuckets.set(k,[]);roadBuckets.get(k).push([a,b])}}
function segmentDist(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)}
const props=[],propZones=new Set(),types=['terrain_road_sign','terrain_road_milestone','terrain_road_wall','terrain_road_cart']
for(const [n,adj] of adjacency){
 const h=hash(Math.floor(n/N),n%N,836);if(adj.length<3&&h%91!==0||adj.length>=3&&h%8!==0)continue
 const p=point(n),key=Math.floor(p[0]/480)+','+Math.floor(p[1]/480)
 if(propZones.has(key))continue
 const kind=adj.length>=3?0:1+h%3,w=[38,27,52,48][kind]
 for(let i=0;i<8;i++){const a=(i+h%8)*Math.PI/4,q=[Math.round(p[0]+Math.cos(a)*49),Math.round(p[1]+Math.sin(a)*49)]
  const [u,v]=uv(...q);if(u<5||u>N-5||v<5||v>N-5||Math.abs(u-bank)<5)continue
  if(!clear([q[0]-w*.43,q[1]-w*.53],[q[0]+w*.43,q[1]+9]))continue
  const near=roadBuckets.get(Math.floor(q[0]/B)+','+Math.floor(q[1]/B))||[]
  if(near.some(([a,b])=>segmentDist(q,a,b)<w*.5+14))continue
  props.push([types[kind],...q,w]);propZones.add(key);break
 }
}
const counts=[0,0,0];roadPaths.forEach(a=>counts[a[0]]++)
const visitedNodes=new Set(),components=[]
for(const n of adjacency.keys())if(!visitedNodes.has(n)){
 const todo=[n];visitedNodes.add(n)
 for(let i=0;i<todo.length;i++)for(const [q] of adjacency.get(todo[i])||[])if(!visitedNodes.has(q)){visitedNodes.add(q);todo.push(q)}
 components.push(todo.length)
}
components.sort((a,b)=>b-a)

const stats={hubs:hubs.length,regional,failed,townLinks,localLinks,bridges:crossings.filter(a=>a[1]===2).length,crossings:crossings.length,paths:roadPaths.length,counts,props:props.length,edges:edges.size,pruned,components}
fs.writeFileSync('assets/estradas/redes.json',JSON.stringify({stats,paths:roadPaths,props,crossings}))
fs.writeFileSync('out/geography.js',fs.readFileSync('out/geography.js','utf8').split('\nconst realmRoads=')[0]+'\nconst realmRoads='+JSON.stringify(roadPaths)+';\nconst realmRoadProps='+JSON.stringify(props)+';\nconst realmRoadCrossings='+JSON.stringify(crossings)+';\n')
console.log('Road network',stats)

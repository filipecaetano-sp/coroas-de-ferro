// Calcula as divisas de áreas iguais e as posições dos marcos → provincias.ts (três tabelas). Rodar só se o mapa ou as províncias mudarem.
// Uso: node ferramentas/provincias.cjs   (depois: compile-core, geography-plan, relevo, roads-plan)
const fs=require('node:fs'),{execFileSync}=require('node:child_process'),N=9
const roda=nomes=>{execFileSync('node',['--no-warnings','compile-core.cjs']);return Function(fs.readFileSync('core.js','utf8')+'\nreturn {'+nomes+'}')()}
const troca=(nome,v)=>{const t=fs.readFileSync('provincias.ts','utf8');fs.writeFileSync('provincias.ts',t.replace(new RegExp('const '+nome+'=.*'),'const '+nome+'='+JSON.stringify(v)))}
troca('MARCOS_LUGARES',[]);troca('PROVINCIA_SEDES',[])
let ang=Array.from({length:N},(_,i)=>Math.PI-Math.PI/N+i*2*Math.PI/N),o,areas
for(let volta=0;volta<=24;volta++){
  troca('PROVINCIA_DIVISAS',ang.map(a=>[+Math.cos(a).toFixed(5),+Math.sin(a).toFixed(5)]))
  o=roda('size,tile,provinciaDe,capital,home,capitalDistrict,first,seats,MARCOS_NOMES')
  areas=new Array(N+1).fill(0);const passo=volta===24?1:4
  for(let x=0;x<o.size;x+=passo)for(let y=0;y<o.size;y+=passo)areas[o.provinciaDe([x,y])]+=passo*passo
  if(volta===24)break
  const s=areas.slice(1),m=s.reduce((a,b)=>a+b)/N,larg=ang.map((a,i)=>((ang[(i+1)%N]-a)+4*Math.PI)%(2*Math.PI)).map((x,i)=>x*(1+(m/s[i]-1)*.6)),k=2*Math.PI/larg.reduce((a,b)=>a+b)
  let c=Math.PI-larg[0]*k/2;ang=larg.map(l=>{const v=c;c+=l*k;return v})
}
console.log('áreas:',areas.join(' '))
const {size,tile,provinciaDe,capital,home,capitalDistrict,first,seats}=o
// Casa de um marco: terreno livre com folga de duas casas em volta e longe de cidade.
const cidades=[home,first,...seats],livre=(u,v)=>{for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)if((Math.abs(a)+Math.abs(b)<3)&&tile([u+a,v+b]).k!==7)return false;return !capitalDistrict([u,v])&&cidades.every(c=>Math.hypot(c[0]-u,c[1]-v)>6)}
const casas=Array.from({length:N+1},()=>[])
const M=Math.round(size/48),E=size/768
for(let x=M;x<size-M;x++)for(let y=M;y<size-M;y++)casas[provinciaDe([x,y])].push([x,y])
const borda=(p,i,r)=>[[r,0],[-r,0],[0,r],[0,-r],[r,r],[-r,-r],[r,-r],[-r,r]].every(([a,b])=>provinciaDe([p[0]+a,p[1]+b])===i)
const lugares=[],sedes=[]
for(let i=0;i<=N;i++){
  const c=casas[i],meio=[0,1].map(k=>c.reduce((n,p)=>n+p[k],0)/c.length),perto=(alvo,r)=>c.filter(p=>borda(p,i,r)).sort((a,b)=>Math.hypot(a[0]-alvo[0],a[1]-alvo[1])-Math.hypot(b[0]-alvo[0],b[1]-alvo[1])).find(p=>livre(...p))
  // Valedouro tem a sede perto das cidades fundadoras; o Domínio Imperial, na própria capital.
  const sede=i===0?capital.slice():i===1?perto([home[0]-26,home[1]+6],6):perto(meio,Math.round(20*E)+2)
  sedes.push(sede);const postos=[sede]
  if(i)lugares.push([i,0,...sede])
  const cand=c.filter((p,n)=>n%7===0&&borda(p,i,i?Math.round(14*E)+2:4)&&livre(...p))
  for(let k=1;k<4;k++){
    // O ponto livre mais longe dos já escolhidos (e, no centro, longe da capital sem encostar na divisa).
    let m=null,d=-1;for(const p of cand){const q=Math.min(...postos.map(s=>Math.hypot(s[0]-p[0],s[1]-p[1])));const teto=(i?150:80)*E,v=Math.min(q,teto);if(v>d){d=v;m=p}}
    postos.push(m);lugares.push([i,k,...m])
  }
}
troca('PROVINCIA_SEDES',sedes);troca('MARCOS_LUGARES',lugares);roda('size')
console.log('sedes:',JSON.stringify(sedes));console.log('marcos:',lugares.length)

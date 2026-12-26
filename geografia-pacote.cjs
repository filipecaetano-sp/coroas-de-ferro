// Empacota paisagem e estradas em setores quadrados do mundo → out/geography.js. A página só abre um setor quando a câmera chega perto dele.
// Alfabeto de 64 símbolos; número de 2 símbolos = 0..4095, de 3 = 0..262143. Leitura em setores.js.
const fs=require('node:fs')
const LADO=5120,A='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'
const n2=v=>{if(!(Number.isInteger(v)&&v>=0&&v<4096))throw Error('fora de 2 símbolos: '+v);return A[v>>6]+A[v&63]}
const n3=v=>{if(!(Number.isInteger(v)&&v>=0&&v<262144))throw Error('fora de 3 símbolos: '+v);return A[v>>12]+A[(v>>6)&63]+A[v&63]}
const PAISAGENS=['forest_grove','wetland_stream','lake_alpine','hill_rock','hill_double','mountain_middle','mountain_ridge','mountain_alpine','mountain_massif']
const ENFEITES=['terrain_road_sign','terrain_road_milestone','terrain_road_wall','terrain_road_cart']
const M=65536 // desloca x, que pode ser negativo
// Contagem exata de cada província (casas, pontos por recurso, acampamentos e fortes): sai pronta da montagem, o aparelho não varre o reino.
function censo(){
  const {size,provinciaDe,tile,PROVINCIAS}=Function(fs.readFileSync('core.js','utf8')+'\nreturn {size,provinciaDe,tile,PROVINCIAS}')(),n=PROVINCIAS.map(()=>[0,0,0,0,0,0,0])
  for(let x=0;x<size;x++)for(let y=0;y<size;y++){const v=n[provinciaDe([x,y])],k=tile([x,y]).k;v[6]++;if(k>=0&&k<6)v[k]++}
  return n.map(v=>({casas:v[6],pontos:v.slice(0,4),acampamentos:v[4],fortes:v[5]}))
}
// Contorno de cada província em unidades do mundo: segue as casas, suaviza o serrilhado e tira os pontos que não fazem falta.
function contornos(){
  const {size,provinciaDe,PROVINCIAS}=Function(fs.readFileSync('core.js','utf8')+'\nreturn {size,provinciaDe,PROVINCIAS}')()
  const em=(x,y)=>x<0||y<0||x>=size||y>=size?-1:provinciaDe([x,y])
  return PROVINCIAS.map((_,i)=>{
    const prox=new Map(),K=size+2,liga=(a,b,c,d)=>{const k=a*K+b;if(!prox.has(k))prox.set(k,[]);prox.get(k).push(c*K+d)}
    for(let x=0;x<size;x++)for(let y=0;y<size;y++)if(em(x,y)===i){
      if(em(x,y-1)!==i)liga(x,y,x+1,y);if(em(x+1,y)!==i)liga(x+1,y,x+1,y+1);if(em(x,y+1)!==i)liga(x+1,y+1,x,y+1);if(em(x-1,y)!==i)liga(x,y+1,x,y)
    }
    const voltas=[]
    while(prox.size){
      const ini=prox.keys().next().value;let k=ini;const l=[]
      do{l.push([Math.floor(k/K),k%K]);const v=prox.get(k),n=v.pop();if(!v.length)prox.delete(k);k=n}while(k!==ini&&prox.has(k))
      if(l.length>60)voltas.push(l)
    }
    return voltas.map(l=>{
      const beira=([x,y])=>x===0||y===0||x===size||y===size
      for(let p=0;p<9;p++)l=l.map((q,j)=>{if(beira(q))return q;const a=l[(j+l.length-1)%l.length],b=l[(j+1)%l.length];return [(a[0]+2*q[0]+b[0])/4,(a[1]+2*q[1]+b[1])/4]})
      const guarda=new Set([0]),rec=(a,b)=>{let m=0,im=-1;const [x0,y0]=l[a],[x1,y1]=l[b%l.length],dx=x1-x0,dy=y1-y0,n=Math.hypot(dx,dy);for(let j=a+1;j<b;j++){const d=n?Math.abs((l[j][0]-x0)*dy-(l[j][1]-y0)*dx)/n:Math.hypot(l[j][0]-x0,l[j][1]-y0);if(d>m){m=d;im=j}}if(m>.3){rec(a,im);guarda.add(im);rec(im,b)}}
      const meio=l.length>>1;guarda.add(meio);rec(0,meio);rec(meio,l.length)
      return [...guarda].sort((a,b)=>a-b).flatMap(j=>{const x=l[j][0]-.5,y=l[j][1]-.5;return [Math.round((x-y)*80),Math.round((x+y)*40)]})
    })
  })
}
function pacote(features,paths,props){
  const setor=new Map(),em=(x,y)=>{const k=Math.floor(x/LADO)+','+Math.floor(y/LADO);if(!setor.has(k))setor.set(k,['','','']);return setor.get(k)}
  let folga=0
  for(const [u,v,id,w] of features)em((u-v)*80,(u+v)*40)[0]+=n2(u)+n2(v)+A[PAISAGENS.indexOf(id)]+n2(w)
  for(const [tipo,p0] of paths){
    const p=p0.map(Math.round),xs=p.filter((_,i)=>i%2===0),ys=p.filter((_,i)=>i%2),x=(Math.min(...xs)+Math.max(...xs))/2,y=(Math.min(...ys)+Math.max(...ys))/2
    folga=Math.max(folga,Math.max(...xs)-x,Math.max(...ys)-y)
    // Cada via: tipo, quantidade de pontos, primeiro ponto e passos; passo grande é repartido.
    const pts=[[p[0],p[1]]];for(let i=2;i<p.length;i+=2){const [a,b]=pts.at(-1),dx=p[i]-a,dy=p[i+1]-b,k=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/2000));for(let q=1;q<=k;q++)pts.push([Math.round(a+dx*q/k),Math.round(b+dy*q/k)])}
    let t=A[tipo]+n2(pts.length)+n3(pts[0][0]+M)+n3(pts[0][1])
    for(let i=1;i<pts.length;i++)t+=n2(pts[i][0]-pts[i-1][0]+2048)+n2(pts[i][1]-pts[i-1][1]+2048)
    em(x,y)[1]+=t
  }
  for(const [id,x,y,w] of props)em(x,y)[2]+=A[ENFEITES.indexOf(id)]+n3(Math.round(x)+M)+n3(Math.round(y))+n2(w)
  return 'const realmSetores='+JSON.stringify({lado:LADO,folga:Math.ceil(folga),paisagens:PAISAGENS,enfeites:ENFEITES,contornos:contornos(),censo:censo(),mapa:Object.fromEntries(setor)})+';\n'
}
function grava(){
  const f=JSON.parse(fs.readFileSync('assets/geografia/locais.json')).features,r=JSON.parse(fs.readFileSync('assets/estradas/redes.json')),t=pacote(f,r.paths,r.props)
  fs.mkdirSync('out',{recursive:true});fs.writeFileSync('out/geography.js',t);console.log('Setores:',Object.keys(JSON.parse(t.slice(t.indexOf('{'),-2)).mapa).length,(t.length/1024).toFixed(0)+' KB')
}
module.exports={pacote,grava}
if(require.main===module)grava()

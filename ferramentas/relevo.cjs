// Casas em que uma criatura pode ficar → relevo.ts: terreno livre, fora de estrada, sem montanha, lago, bosque ou curva do rio por
// baixo e sem recurso, acampamento, forte ou cidade colados. Rodar se o mapa ou a paisagem mudar, depois de geography-plan.cjs: node ferramentas/relevo.cjs   (exige ImageMagick, como a própria geografia)
const fs=require('node:fs'),{execFileSync}=require('node:child_process')
const c=Function(fs.readFileSync('core.js','utf8')+'\nreturn {size,project,inverse,riverX,visualRiverPoint,tile,roadRow,capitalDistrict,CACA}')(),{size,project,inverse,riverX,visualRiverPoint,tile,roadRow,capitalDistrict,CACA}=c
const meta=JSON.parse(fs.readFileSync('assets/geografia/01-Paisagens.json')).frames,{features}=JSON.parse(fs.readFileSync('assets/geografia/locais.json'))
const bloco=new Uint8Array(size*size),M=32,mascara={}
for(const [id,{frame:{x,y,w,h}}] of Object.entries(meta))mascara[id]={h:h/w,m:execFileSync('convert',['assets/geografia/01-Paisagens.png','-crop',w+'x'+h+'+'+x+'+'+y,'+repage','-alpha','extract','-resize',M+'x'+M+'!','-threshold','40%','-depth','8','gray:-'])}
const marca=(u,v)=>{if(u>=0&&v>=0&&u<size&&v<size)bloco[u*size+v]=1}
// Corpo de uma criatura em volta da casa: mais largo que alto, do chão até a cintura (o resto pode cobrir o fundo).
const corpo=(x,y)=>[x-44,y-26,x+44,y+22]
for(const [u,v,id,w] of features){
  const {h:prop,m}=mascara[id],[x,y0]=project([u,v]),y=y0+12,h=w*prop,bb=[x-w/2,y-h,x+w/2,y]
  const cs=[inverse(bb[0],bb[1]),inverse(bb[2],bb[1]),inverse(bb[0],bb[3]),inverse(bb[2],bb[3])],a0=Math.min(...cs.map(p=>p[0]))-2,a1=Math.max(...cs.map(p=>p[0]))+2,b0=Math.min(...cs.map(p=>p[1]))-2,b1=Math.max(...cs.map(p=>p[1]))+2
  for(let a=a0;a<=a1;a++)for(let b=b0;b<=b1;b++){
    const [l,t,r,d]=corpo(...project([a,b]));if(l>bb[2]||r<bb[0]||t>bb[3]||d<bb[1])continue
    let toca=false
    for(let i=Math.max(0,Math.floor((l-bb[0])/w*M));i<=Math.min(M-1,Math.floor((r-bb[0])/w*M))&&!toca;i++)for(let j=Math.max(0,Math.floor((t-bb[1])/h*M));j<=Math.min(M-1,Math.floor((d-bb[1])/h*M));j++)if(m[j*M+i]>0){toca=true;break}
    if(toca)marca(a,b)
  }
}
for(let v=0;v<size;v+=.5){const [rx,ry]=visualRiverPoint(v);for(let a=riverX-4;a<=riverX+4;a++)for(let b=Math.floor(v)-4;b<=v+4;b++){const [l,t,r,d]=corpo(...project([a,b]));if(l<rx+38&&r>rx-38&&t<ry+26&&d>ry-26)marca(a,b)}}
// Vizinhos que apareceriam por baixo ou por cima da criatura; os dois lados (x = -y) ficam longe na tela e não contam.
const k=new Int8Array(size*size);for(let u=0;u<size;u++)for(let v=0;v<size;v++)k[u*size+v]=tile([u,v]).k
const colados=(u,v)=>{let n=0;for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,-1]]){const x=u+a,y=v+b;if(x>=0&&y>=0&&x<size&&y<size&&k[x*size+y]!==7)n++}return n}
const livre=new Uint8Array(size*size),L=CACA.celula
for(let cu=0;cu<size;cu+=L/4)for(let cv=0;cv<size;cv+=L){
  // Faixa de uma vaga: se não há casa folgada, vale a que tem um vizinho só.
  const l=[];for(let u=cu;u<Math.min(size,cu+L/4);u++)for(let v=cv;v<Math.min(size,cv+L);v++)if(k[u*size+v]===7&&tile([u,v]).name==='Terreno livre'&&!roadRow(v)&&!capitalDistrict([u,v])&&!bloco[u*size+v])l.push([colados(u,v),u*size+v])
  const m=Math.min(1,...l.map(x=>x[0]));for(const [n,i] of l)if(n<=Math.max(0,m)&&n<=1)livre[i]=1
}
// Seis casas por caractere, de "0" (48) em diante, sem aspas nem barra invertida.
let s='';for(let i=0;i<livre.length;i+=6){let n=0;for(let q=0;q<6;q++)n|=(livre[i+q]||0)<<q;s+=String.fromCharCode(n<44?48+n:n+53)}
fs.writeFileSync('relevo.ts','// Gerado por ferramentas/relevo.cjs a partir do mapa e da pintura do reino. Cada bit é uma casa em que uma criatura cabe.\nconst RELEVO='+JSON.stringify(s)+'\nconst cacaCabe=(p:number[])=>{const i=p[0]*'+size+'+p[1],c=RELEVO.charCodeAt(Math.floor(i/6));return ((c>96?c-53:c-48)>>i%6&1)===1}\n')
console.log('relevo:',(livre.reduce((n,v)=>n+v,0)/livre.length*100).toFixed(1)+'% das casas servem,',s.length,'caracteres')

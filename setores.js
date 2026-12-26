// Carregamento regional do reino: paisagem, estradas e enfeites ficam guardados por setor (out/geography.js) e só são abertos,
// indexados e desenhados quando a câmera ou uma consulta chega perto. Setor aberto continua aberto (o reino inteiro cabe em ~2 MB).
const setorAlfa=(()=>{const t=new Uint8Array(128),a='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';for(let i=0;i<64;i++)t[a.charCodeAt(i)]=i;return t})()
const setorAberto=new Set(),SETOR_NIVEL={forest_grove:0,wetland_stream:0,lake_alpine:0,hill_rock:1,hill_double:1,mountain_middle:2,mountain_ridge:2,mountain_alpine:3,mountain_massif:3}
let setorTodos=false,setorVersao=0
const setorMapa=()=>typeof realmSetores==='undefined'?{}:realmSetores.mapa
function setorAbre(k){
  if(setorAberto.has(k))return
  setorAberto.add(k)
  const d=setorMapa()[k];if(!d)return
  setorVersao++
  const A=setorAlfa,[pai,vias,enf]=d
  for(let i=0;i<pai.length;i+=7){
    const c=j=>A[pai.charCodeAt(i+j)],u=c(0)*64+c(1),v=c(2)*64+c(3),id=realmSetores.paisagens[c(4)],w=c(5)*64+c(6),[x,y0]=project([u,v])
    const f={u,v,id,w,level:SETOR_NIVEL[id],x,y:y0+12,index:natureEntries.length};natureEntries.push(f)
    const l=Math.floor((x-w*.7)/640),r=Math.floor((x+w*.7)/640),t=Math.floor((f.y-w*.92)/640),b=Math.floor((f.y+35)/640)
    for(let a=l;a<=r;a++)for(let e=t;e<=b;e++){const q=a+','+e;if(!natureGrid.has(q))natureGrid.set(q,[]);natureGrid.get(q).push(f)}
  }
  for(let i=0;i<vias.length;){
    const c=j=>A[vias.charCodeAt(i+j)],type=c(0),n=c(1)*64+c(2);let x=c(3)*4096+c(4)*64+c(5)-65536,y=c(6)*4096+c(7)*64+c(8);i+=9
    const p=[x,y];for(let k=1;k<n;k++,i+=4){x+=A[vias.charCodeAt(i)]*64+A[vias.charCodeAt(i+1)]-2048;y+=A[vias.charCodeAt(i+2)]*64+A[vias.charCodeAt(i+3)]-2048;p.push(x,y)}
    const f={type,p,index:roadEntries.length},keys=new Set();roadEntries.push(f)
    for(let j=2;j<p.length;j+=2){
      const x0=Math.floor((Math.min(p[j-2],p[j])-70)/640),x1=Math.floor((Math.max(p[j-2],p[j])+70)/640),y0=Math.floor((Math.min(p[j-1],p[j+1])-70)/640),y1=Math.floor((Math.max(p[j-1],p[j+1])+70)/640)
      for(let a=x0;a<=x1;a++)for(let b=y0;b<=y1;b++)keys.add(a+','+b)
    }
    for(const q of keys){if(!roadIndex.has(q))roadIndex.set(q,[]);roadIndex.get(q).push(f)}
    roadNodes.add(p[0]+','+p[1]);roadNodes.add(p[p.length-2]+','+p[p.length-1])
  }
  for(let i=0;i<enf.length;i+=9){
    const c=j=>A[enf.charCodeAt(i+j)],p=[realmSetores.enfeites[c(0)],c(1)*4096+c(2)*64+c(3)-65536,c(4)*4096+c(5)*64+c(6),c(7)*64+c(8)],q=roadBucket(p[1],p[2])
    if(!roadPropIndex.has(q))roadPropIndex.set(q,[]);roadPropIndex.get(q).push(p)
  }
}
// Abre o que toca o retângulo (centro e meias medidas, em unidades do mundo). A folga cobre a maior estrada e a maior montanha.
function setoresVista(cx,cy,r,b){
  if(setorTodos||typeof realmSetores==='undefined')return
  const l=realmSetores.lado,f=realmSetores.folga+700,x0=Math.floor((cx-r-f)/l),x1=Math.floor((cx+r+f)/l),y0=Math.floor((cy-b-f)/l),y1=Math.floor((cy+b+f)/l)
  if((x1-x0+1)*(y1-y0+1)>220){for(const k of Object.keys(realmSetores.mapa))setorAbre(k);setorTodos=true;return}
  for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)setorAbre(x+','+y)
}

// Nenhuma criatura nasce em cima do que está pintado no mapa: pés fora de montanha, lago, bosque e rio, em três momentos do reino.
const fs=require('node:fs'),assert=require('node:assert/strict'),{createCanvas,loadImage}=require('@napi-rs/canvas')
const c=Function(fs.readFileSync('core.js','utf8')+'\nreturn {size,project,visualRiverPoint,monstrosEntre,pioneerWorld,cacaMemo,invasaoInfo,cacaEspecie,chefeLugar,governors}')()
;(async()=>{
 const meta=JSON.parse(fs.readFileSync('assets/geografia/01-Paisagens.json')).frames,{features}=JSON.parse(fs.readFileSync('assets/geografia/locais.json')),im=await loadImage('assets/geografia/01-Paisagens.png'),mapa={}
 for(const [id,{frame:f}] of Object.entries(meta)){const t=createCanvas(64,64),x=t.getContext('2d');x.drawImage(im,f.x,f.y,f.w,f.h,0,0,64,64);mapa[id]={h:f.h/f.w,a:x.getImageData(0,0,64,64).data}}
 // Índice por quadro de 400 pontos para não comparar tudo com tudo.
 const grade=new Map();for(const [u,v,id,w] of features){const [x,y0]=c.project([u,v]),y=y0+12,h=w*mapa[id].h;for(let i=Math.floor((x-w/2)/400);i<=Math.floor((x+w/2)/400);i++)for(let j=Math.floor((y-h)/400);j<=Math.floor(y/400);j++){const k=i+'.'+j;(grade.get(k)||grade.set(k,[]).get(k)).push([x-w/2,y-h,w,h,mapa[id].a])}}
 const coberto=(x,y)=>(grade.get(Math.floor(x/400)+'.'+Math.floor(y/400))||[]).some(([a,b,w,h,p])=>{const i=Math.floor((x-a)/w*64),j=Math.floor((y-b)/h*64);return i>=0&&j>=0&&i<64&&j<64&&p[(j*64+i)*4+3]>120})
 // Leito do rio, ponto a ponto, guardado por faixa de altura.
 const rio=new Map();for(let v=0;v<=c.size;v+=.25){const [x,y]=c.visualRiverPoint(v),k=Math.floor(y/60);(rio.get(k)||rio.set(k,[]).get(k)).push([x,y])}
 const agua=(x,y)=>[-1,0,1].some(d=>(rio.get(Math.floor(y/60)+d)||[]).some(([a,b])=>Math.hypot(a-x,(b-y)*1.6)<46))
 const T=Date.UTC(2026,11,26),inv=c.invasaoInfo(T);let total=0,covis=0
 for(const t of [T,T+13*3600000,(inv.ativa?T:inv.proxima)+7200000]){
  const w=c.pioneerWorld(t);c.cacaMemo.clear()
  for(const m of c.monstrosEntre(w,0,0,c.size-1,c.size-1)){
   const [x,y0]=c.project(m.p),y=y0+17;total++;if(c.cacaEspecie(m.e).covil)covis++
   assert.ok(!agua(x,y),m.e+' dentro do rio em '+m.p)
   for(const [dx,dy] of [[0,0],[-22,0],[22,0]])assert.ok(!coberto(x+dx,y+dy),m.e+' em cima da paisagem em '+m.p)
  }
 }
 assert.ok(total>12000&&covis>500,'amostra '+total+' / '+covis)
 // Chefes são largos: base livre de lado a lado, e a mais de 4 casas de qualquer cidade.
 const w=c.pioneerWorld(T);w.cacadas={vagas:{},chefes:[],marca:{},historico:[]};let livres=0,lugares=new Set()
 for(const e of ['gigante','rei'])for(let ciclo=0;ciclo<120;ciclo++){
  const p=c.chefeLugar(w,e,ciclo);assert.ok(p,'chefe sem lugar');lugares.add(String(p))
  assert.ok(c.governors(w).every(b=>Math.max(Math.abs(b.base[0]-p[0]),Math.abs(b.base[1]-p[1]))>4),'chefe longe das cidades')
  const [x,y0]=c.project(p),y=y0+17;if([-60,-40,-20,0,20,40,60].every(dx=>!coberto(x+dx,y)&&!agua(x+dx,y)))livres++
 }
 assert.equal(livres,240,'chefe com a base sobre a paisagem');assert.ok(lugares.size>60,'chefes variam de lugar: '+lugares.size)
 console.log(total+' criaturas em três momentos ('+covis+' covis), todas com os pés em chão livre.')
})().catch(e=>{console.error(e);process.exit(1)})

const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{performance}=require('node:perf_hooks')
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const core=fs.readFileSync('core.js','utf8'),features=fs.readFileSync('out/geography.js','utf8')
const art=fs.readFileSync('art.js','utf8'),sprites=fs.readFileSync('sprites.js','utf8'),ambience=fs.readFileSync('ambience.js','utf8')
const src=vm.runInNewContext(fs.readFileSync('out/textures.js','utf8')+'\nsources')
const baseline=fs.existsSync('../prior-024.html')&&fs.existsSync('../prior-art-024.js')
const prevHTML=baseline?fs.readFileSync('../prior-024.html','utf8'):'',key='const sources=',a=prevHTML.indexOf(key)+key.length,b=prevHTML.indexOf(';\nconst realmFeatures=',a)
const prior=baseline?JSON.parse(prevHTML.slice(a,b)):{}
const oldArt=baseline?fs.readFileSync('../prior-art-024.js','utf8'):null
const oldSprites=baseline?sprites:null
const atob=s=>Buffer.from(s,'base64').toString('latin1')
const artSegment=(str)=>str.slice(str.indexOf('function poly('),str.indexOf('let overlay'))+'\n'+str.slice(str.indexOf('function screen('),str.indexOf('function convoys('))
const helpers=(str)=>fs.readFileSync('catalogo-arte.js','utf8')+fs.readFileSync('castelo-arte.js','utf8')+str.slice(str.indexOf('const beaconNames'),str.indexOf('function portrait('))+'\n'+str.slice(str.includes('const worldMipCache=')?str.indexOf('const worldMipCache='):str.indexOf('function stamp('),str.indexOf('let hitLabels'))
;(async()=>{
 const textures=new Map(),oldTextures=new Map()
 await Promise.all(Object.entries(src).map(async([id,uri])=>textures.set(id,await loadImage(Buffer.from(uri.split(',')[1],'base64')))))
 if(baseline)await Promise.all(Object.entries(prior).map(async([id,uri])=>oldTextures.set(id,await loadImage(Buffer.from(uri.split(',')[1],'base64')))))
 const shared=`
let W=412,H=915,z=.48,dpr=1.5,world=1,low=true,s=newWorld(100000),cams=[[0,0,1],[...project([167,188]),.48]],time=0,hitSprites=[],hitLabels=[],overlay=[],renderedArt=new Set(),g,chosen=null;
let confirmedAt=0,sceneFrames=0,scenePaintMs=0,graphicMode='high',adaptiveDpr=2;
const pi=Math.PI,document={createElement:()=>createCanvas(1,1),querySelectorAll:()=>[]};
const capitalUI=()=>chosen='capital',target=p=>chosen=p,scaleNow=()=>cams[1][2],resize=()=>{};
const cv=createCanvas(Math.round(W*dpr),Math.round(H*dpr)),mapStatic=createCanvas(cv.width,cv.height),mapLabels=createCanvas(cv.width,cv.height);
mapStatic.style={display:'none'};mapLabels.style={display:'none'};cv.style={};const sceneContext=cv.getContext('2d'),mapContext=mapStatic.getContext('2d'),labelContext=mapLabels.getContext('2d');
const kingdomWaterMotion=()=>{},kingdomNatureMotion=()=>{},luzDaCena=()=>{},convoys=()=>{},tropaCor=()=>'#a33';
const exactRender=()=>{g=sceneContext;z=cams[1][2];g.setTransform(dpr,0,0,dpr,0,0);g.save();g.translate(W/2,H/2);g.scale(z,z);g.translate(-cams[1][0],-cams[1][1]);hitSprites=[];hitLabels=[];overlay=[];kingdom();g.restore();for(const f of overlay)f();g.getImageData(0,0,1,1)}
`
 const ctx=(legacy)=>vm.createContext({console,structuredClone,requestAnimationFrame:()=>0,performance,atob,localStorage:{iconLabels:'0'},textures:legacy?oldTextures:textures,createCanvas,assert,sources:legacy?prior:src})
 function initialize(legacy){
  const c=ctx(legacy),aa=legacy?oldArt:art,sp=legacy?oldSprites:sprites
  vm.runInContext(core+'\n'+features+'\n'+shared+'\n'+helpers(sp)+'\n'+artSegment(aa)+'\n'+(legacy?'':fs.readFileSync('heraldica.js','utf8')+'\n'+fs.readFileSync('realm-render.js','utf8')+'\n'+['setores.js','provincias-ui.js','animacao.js','castelo-vida.js','cacada-arte.js','prestigio.js','visuais.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')),c)
  return c
 }
 const old=baseline?initialize(true):null,cur=initialize(false)
 function run(c,code){return vm.runInContext(code,c)}
 if(old)run(old,'exactRender()');run(cur,'drawRealmFrame(1000);cams[1][0]+=1;drawRealmFrame(1008)') // o primeiro quadro pinta o chão; a partir do segundo a câmera se alinha a ele
 // Verify closely panned frames reuse the same scene; hits translate with
 // exactly the same transform as the bitmap, not with stale screen positions.
 const hit=run(cur,'hitSprites.find(h=>h[0]>80&&h[0]<W-80&&h[1]>150&&h[1]<H-150)')
 assert.ok(hit)
 const before=run(cur,'realmMetrics.bakes')
 // 0.69: a câmera pinta alinhada ao ponto do aparelho; o esperado é o deslocamento dessa câmera, o mesmo do chão.
 const pintada=()=>run(cur,'camAlinhada(cams[1],cams[1][2],realmCache.scale).slice(0,2)'),antes=pintada()
 run(cur,'cams[1][0]+=20;drawRealmFrame(1017)')
 assert.equal(run(cur,'realmMetrics.bakes'),before)
 const agora=pintada(),dx=(antes[0]-agora[0])*.48,dy=(antes[1]-agora[1])*.48;assert.ok(Math.abs(dx+20*.48)<1/run(cur,'dpr'),'o alinhamento muda menos de um ponto')
 const after=run(cur,'hitSprites.find(h=>h[4]=== '+JSON.stringify(hit[4])+'&&Math.abs(h[1]-'+(hit[1]+dy)+')<.01&&Math.abs(h[0]-'+(hit[0]+dx)+')<.01)')
 assert.ok(after,'click targets Follow pan');after[5]();assert.ok(run(cur,'chosen!==null'))
 // Test all 147,456 compiled cells match actual tile classification and level.
 assert.ok(run(cur,`(()=>{for(let x=0;x<size;x++)for(let y=0;y<size;y++){let a=realmTile([x,y]),b=tile([x,y]);if(a.k!==b.k||a.l!==b.l)return false}return true})()`))
 function compare(name,n,setup,move){
   const res={}
   for(const [label,c] of (old?[['old',old],['new',cur]]:[['new',cur]])){
     run(c,setup)
     run(c,label==='old'?'exactRender()':'drawRealmFrame(2000)')
     const frames=[],bakes=label==='new'?run(c,'realmMetrics.bakes'):n
     for(let i=0;i<n;i++){
       run(c,move(i));const start=performance.now()
       run(c,label==='old'?'exactRender()':`drawRealmFrame(${2017+i*17});labelContext.getImageData(0,0,1,1)`)
       frames.push(performance.now()-start)
     }
     const sum=frames.reduce((a,b)=>a+b,0)
     res[label]={meanMs:+(sum/n).toFixed(2),totalMs:+sum.toFixed(1),maxMs:+Math.max(...frames).toFixed(1),bakes:label==='new'?run(c,'realmMetrics.bakes')-bakes:n,frames:n}
   }
   console.log(name,JSON.stringify(res))
   return res
 }
 const stats={}
 if(old){
   const direct={}
   for(const [name,c] of [['prior024',old],['current025',cur]]){
     const ms=[]
     for(let i=0;i<4;i++){run(c,'cams[1]=[...project([153,217]),1.05]');const st=performance.now();run(c,'exactRender()');ms.push(performance.now()-st)}
     direct[name]={meanMs:+(ms.slice(1).reduce((a,b)=>a+b,0)/3).toFixed(2)}
   }
   stats.direct=direct;console.log('Direct river scene (equal workload, lab Canvas)',JSON.stringify(direct))
 }
 stats.pan=compare('pan',24,'cams[1]=[...project([167,188]),.48]',()=> 'cams[1][0]+=7;cams[1][1]+=3')
 stats.zoom=compare('zoom',18,'cams[1]=[...project([167,188]),.48]',i=>'cams[1][2]*='+ (i<9?.974:1/.974))
 stats.capital=compare('capital',18,'cams[1]=[...project(capital),.2]',()=> 'cams[1][0]+=4')
 assert.ok(stats.pan.new.bakes<stats.pan.new.frames/3)
 assert.ok(stats.zoom.new.bakes<stats.zoom.new.frames)
 // Zoom across LOD boundaries and world edges; exact hits/labels remain finite.
 for(const scale of [.65,.24,.13,.12,.075,.04,.012,.0047,4.5]) {
   run(cur,`cams[1]=[...project(capital),${scale}];drawRealmFrame(4000);drawRealmFrame(4300)`)
   assert.ok(run(cur,'hitSprites.every(h=>h.slice(0,4).every(Number.isFinite))'))
   assert.equal(run(cur,'realmCache.canvas===mapStatic'),true)
   assert.equal(run(cur,'realmCache.canvas.width*realmCache.canvas.height<=3610000'),true)
 }
 run(cur,'cams[1]=[...project([0,0]),.8];drawRealmFrame(5000);drawRealmFrame(5300)')
 assert.ok(run(cur,'realmCacheFits(realmCache,cams[1][0],cams[1][1],z,W,H)'))
 // A gameplay state invalidation must rebake rather than leaving depleted
 // resources or old castle art visible indefinitely.
 const count=run(cur,'realmMetrics.bakes')
 run(cur,'s.levels[0]++;s.v++;drawRealmFrame(5500)')
 assert.equal(run(cur,'realmMetrics.bakes'),count+1)
 run(cur,'cams[1]=[...project([167,188]),.48];drawRealmFrame(6000);drawRealmFrame(6300)')
 // Compose the CSS-transform semantics only for the still validation preview.
 const composite=run(cur,`(()=>{const canvas=createCanvas(cv.width,cv.height),ctx=canvas.getContext('2d'),c=realmCache,f=z/c.scale,dx=W/2+(c.cx-cams[1][0])*z-c.w*f/2,dy=H/2+(c.cy-cams[1][1])*z-c.h*f/2;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.drawImage(mapStatic,dx,dy,c.w*f,c.h*f);ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(cv,0,0);ctx.drawImage(mapLabels,0,0);return canvas})()`)
 fs.writeFileSync('Mapa-Cache-025.png',composite.toBuffer('image/png'))
 const report={stats,metrics:run(cur,'realmMetrics'),note:'Trabalho de CPU/Canvas em laboratório; o compositor CSS não é simulado e estes tempos não são FPS de Android.'}
 fs.writeFileSync('../benchmark-025.json',JSON.stringify(report,null,2))
 console.log('Reprojected click target, 147456 tile codes, state invalidation, tactical/strategic transitions, bounds and bounded cache passed.')
})().catch(e=>{console.error(e);process.exit(1)})

// Integration test: real parcel render, alpha hit masks, routes and workers.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const src=vm.runInNewContext(fs.readFileSync('out/textures.js','utf8')+'\nsources')
const sprites=fs.readFileSync('sprites.js','utf8'),art=fs.readFileSync('art.js','utf8'),amb=fs.readFileSync('ambience.js','utf8'),placementCode=fs.readFileSync('placement.js','utf8')
const cut=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b))
;(async()=>{
 const textures=new Map(),masks=new Map()
 for(const [id,uri] of Object.entries(src).filter(([id])=>/^(citadel_|throne_|gate_|tower_|wall_|fog_|royal_|imperial_|terrain_|beacon_|ward_nature_|medal_|plaza_|era|work_|works_|workfx_|demo_|motion_|pop_|prop_)/.test(id)||['Vale','realm_ground','realm_water','forest_grove','mountain_ridge','ponte','operario','carroca','agricultor','lenhador','infantaria','cavalaria'].includes(id))){
  const im=await loadImage(Buffer.from(uri.split(',')[1],'base64'));textures.set(id,im)
  if(/^(citadel_|throne_|gate_|beacon_|royal_|imperial_|era|work_|demo_|workfx_ground)/.test(id)){const c=createCanvas(64,64),g=c.getContext('2d');g.drawImage(im,0,0,64,64);masks.set(id,g.getImageData(0,0,64,64).data)}
 }
 const ctx=vm.createContext({textures,masks,createCanvas,assert,structuredClone,console,performance:{now:()=>0},localStorage:{light:'0',weather:'0'}})
 const code=fs.readFileSync('core.js','utf8')+'\n'+
 `let s=pioneerWorld(100000),W=600,H=840,z=1,dpr=1,world=0,time=0,confirmedAt=0,cams=[[0,0,1]],low=false,focusId=1,hitSprites=[],hitLabels=[],overlay=[],renderedArt=new Set(),g;
 const pi=Math.PI,document={createElement:()=>createCanvas(1,1),querySelectorAll:()=>[]},secs=x=>Math.ceil(x/1000)+' s',resources=()=>{},bag=()=>{},officersUI=()=>{},buildingUI=()=>{},toast=()=>{},sound=()=>{};
 const sites=[];\n`+
 cut(sprites,'const eraKeys','// Contextual assets')+
 cut(sprites,'const constructionKeys','function portrait(')+
 cut(sprites,'const worldMipCache','let hitLabels')+
 cut(art,'function poly(','const dark =')+
 cut(art,'function closedShape(','function activity()')+
 cut(art,'function screen(','let visibleNature=')+
 cut(placementCode,'let placement =','function drawPreview()')+
 cut(placementCode,'function parcelWidth(','function buildAction(')+amb+
 `
 function drawCity(p,t,eco){
    const canvas=createCanvas(W,H);g=canvas.getContext('2d');time=t;low=eco;s.t=100000+p*100000
    hitSprites=[];hitLabels=[];overlay=[]
    g.save();g.translate(W/2,H/2);g.scale(z,z);g.translate(-cams[0][0],-cams[0][1]);townStatic();villageMotion();drawBursts();g.restore()
    overlay.forEach(f=>f());return {canvas,stats:{...motionStats},hits:hitSprites.map(x=>x[4]),labels:hitLabels.length}
 }
 s.levels=[2,0,1,1,1,0,1,0,0,0,0,0,1,1,0,0]
 s.jobs=[{id:100,kind:'build',i:0,start:100000,end:200000},{id:101,kind:'build',i:1,start:100000,end:200000},{id:102,kind:'build',i:5,start:100000,end:200000}]
 delete s.layout;ensureLayout(s);assert.ok(validLayout(s))
 const pos=s.jobs.map(j=>buildingPosition(s,j.i));cams[0]=[pos.reduce((a,p)=>a+p[0],0)/3,pos.reduce((a,p)=>a+p[1],0)/3-70,1]
 `
 vm.runInContext(code,ctx);const run=s=>vm.runInContext(s,ctx)
 for(const [p,stage] of [[.1,1],[.4,2],[.7,3],[.95,0]]){
   const r=run('drawCity('+p+',700,false)');assert.equal(r.stats.build,3);assert.ok(r.labels>0);assert.ok(r.stats.workDust>=0&&r.stats.workDust<=24)
   assert(r.hits.includes(stage?'work_serraria_'+stage:'era01_serraria'))
   assert(r.hits.includes(stage?'work_fazenda_'+stage:'era01_fazenda'))
   if(stage===2)fs.writeFileSync('Cidade-Obras-0.32.0.png',r.canvas.toBuffer('image/png'))
 }
 assert.equal(run('drawCity(.5,700,true).stats.build'),3)
 // Cancellation/completion remove the worksite on next actual city rendering.
 run('s.jobs=[];s.levels[1]=1;s.levels[5]=1')
 const r=run('drawCity(.6,1200,false)');assert.equal(r.stats.build,0);assert.ok(r.hits.includes('era01_serraria'))
 // Real dismantling renders the correct hit sprite and clears the parcel.
 run('s.levels[0]=3;s.levels[14]=1;s.layout[14]=suggestParcel(s,14);s.jobs=[{id:103,kind:"build",i:14,demolition:true,from:1,start:100000,end:200000},{id:104,kind:"build",i:1,start:100000,end:200000},{id:105,kind:"build",i:5,start:100000,end:200000}];const target=buildingPosition(s,14);cams[0]=[target[0],target[1]-30,1]')
 for(const [p,id] of [[.12,'era01_embaixada'],[.4,'demo_embaixada_1'],[.73,'demo_embaixada_2'],[.95,'workfx_ground']]){
   const r=run('drawCity('+p+',1800,false)');assert.ok(r.hits.includes(id),id)
   assert.ok(r.stats.build>=1)
   if(p===.73){
     const stable=run('drawCity(.73,2600,false)')
     fs.writeFileSync('Cidade-Demolicao-0.32.0.png',stable.canvas.toBuffer('image/png'))
   }
 }
 run('const before=structuredClone(s);s.jobs=[];s.levels[14]=0;s.layout[14]=null;newVisualEvent(before,s)')
 assert.ok(run('visualBursts.some(b=>b.kind==="demolished"&&b.cleared)'))
 const cleared=run('drawCity(1,1000,false)');assert.ok(!cleared.hits.includes('demo_embaixada_2'))
 assert.equal(cleared.stats.build,0)
 run('s.levels[12]=3;s.region.breach=250')
 assert.ok(run('drawCity(1,1100,false).stats.build===0'))
 run('const damaged=structuredClone(s);s.region.breach=0;newVisualEvent(damaged,s)')
 assert.ok(run('visualBursts.some(b=>b.kind==="repair")'))
 // Observe the actual production population alongside the city renderer.
 run('s.region.breach=0;s.jobs=[];s.army.fill(0);function crowdScene(l,zoom){s.levels=names.map((_,i)=>i===0?l:l===2?([1,4,5].includes(i)?1:0):l);delete s.layout;ensureLayout(s);const [x,y]=buildingPosition(s,0);cams[0]=[x,y+100,1];z=zoom}')
 run('crowdScene(2,1.12)')
 const small=run('drawCity(.4,3700,false)');assert.equal(small.stats.population,7);assert.ok(small.stats.pedestrians>0&&small.stats.pedestrians<=7)
 fs.writeFileSync('Populacao-Castelo-2-0.32.0.png',small.canvas.toBuffer('image/png'))
 run('crowdScene(40,.72)')
 const big=run('drawCity(.4,3700,false)');assert.equal(big.stats.population,3200);assert.ok(big.stats.pedestrians>small.stats.pedestrians);assert.ok(big.stats.crowdCandidates<=140)
 fs.writeFileSync('Populacao-Castelo-40-0.32.0.png',big.canvas.toBuffer('image/png'))
 run('crowdScene(40,1.5)')
 const close=run('drawCity(.4,3700,false)')
 fs.writeFileSync('Populacao-Detalhe-0.32.0.png',close.canvas.toBuffer('image/png'))
 console.log('City population, actual rendered counts:',small.stats.pedestrians,big.stats.pedestrians,close.stats.pedestrians)
 if(process.argv.includes('--video')){
   const {spawn}=require('node:child_process')
   const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','24','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart','-crf','20','Populacao-Animada-0.32.0.mp4'],{stdio:['pipe','ignore','inherit']})
   const done=new Promise((resolve,reject)=>{ff.once('exit',code=>code===0?resolve():reject(Error('ffmpeg '+code)));ff.once('error',reject)})
   for(let f=0;f<144;f++){
     if(f===0)run('crowdScene(2,1.12)')
     if(f===48)run('crowdScene(40,.72)')
     if(f===96)run('crowdScene(40,1.5)')
     const r=run('drawCity(.4,'+(f*1000/24)+',false)'),g=r.canvas.getContext('2d')
     g.fillStyle='#172d2bee';g.fillRect(0,0,600,55);g.fillStyle='#f8e8c3';g.font='bold 18px sans-serif'
     g.fillText(f<48?'Castelo Nv. 2 · 7 habitantes':f<96?'Castelo Nv. 40 · 3.200 habitantes':'Castelo Nv. 40 · aproximação',12,23)
     g.font='13px sans-serif';g.fillText('Pedestres em cena: '+r.stats.pedestrians+' · renderização adaptativa',12,45)
     if(!ff.stdin.write(r.canvas.toBuffer('image/png')))await new Promise(r=>ff.stdin.once('drain',r))
   }
   ff.stdin.end();await done
 }
 console.log('Actual city: demolition stages and clickable sprites, clearance, wall damage and repair burst OK')
 console.log('Actual townStatic + villageMotion with three concurrent builds, phase hit masks, routes, reduced-motion and worksite cleanup OK')
})().catch(e=>{console.error(e);process.exit(1)})

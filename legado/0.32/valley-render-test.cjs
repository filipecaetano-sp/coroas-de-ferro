// Integration test: real parcel render, alpha hit masks, routes and workers.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const src=vm.runInNewContext(fs.readFileSync('out/textures.js','utf8')+'\nsources')
const sprites=fs.readFileSync('sprites.js','utf8'),art=fs.readFileSync('art.js','utf8'),amb=fs.readFileSync('ambience.js','utf8'),placementCode=fs.readFileSync('placement.js','utf8')
const cut=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b))
;(async()=>{
 const textures=new Map(),masks=new Map()
 for(const [id,uri] of Object.entries(src).filter(([id])=>/^(citadel_|medal_|plaza_|era|work_|works_|workfx_|demo_|motion_|pop_|prop_|throne_|wall_|tower_|gate_|fog_|royal_|imperial_|terrain_|beacon_|ward_nature_)/.test(id)||['Vale','realm_ground','realm_water','forest_grove','mountain_ridge','ponte','operario','carroca','agricultor','lenhador','infantaria','cavalaria'].includes(id))){
  const im=await loadImage(Buffer.from(uri.split(',')[1],'base64'));textures.set(id,im)
  if(/^(citadel_|era|work_|demo_|workfx_ground)/.test(id)){const c=createCanvas(64,64),g=c.getContext('2d');g.drawImage(im,0,0,64,64);masks.set(id,g.getImageData(0,0,64,64).data)}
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
    g.save();g.translate(W/2,H/2);g.scale(z,z);g.translate(-cams[0][0],-cams[0][1]);townStatic();villageMotion();drawWardWaterMotion();drawBursts();drawDistrictFog();drawFortressLayer(true,false);g.restore()
    overlay.forEach(f=>f());return {canvas,stats:{...motionStats,...fortressStats},hits:hitSprites.map(x=>x[4]),labels:hitLabels.length}
 }

 function scene(l,zoom,wide=false){
  s.levels=names.map((_,i)=>i===0?l:i===12?l: l<10?([1,2,3,4,5,6,13].includes(i)?1:0):l)
  s.jobs=[];delete s.layout;ensureLayout(s);assert.ok(validLayout(s))
  W=wide?1200:640;H=wide?850:900;z=zoom;cams[0]=[-55,0,1];focusId=-1
 }
 `
 vm.runInContext(code,ctx);const run=x=>vm.runInContext(x,ctx)
 run('scene(2,.19,true)');const a=run('drawCity(.4,1000,false)')
 assert(a.stats.wallParts>65);assert(a.stats.fogBanks>0);assert(a.hits.includes('throne_1'));assert(a.hits.includes('gate_1'));assert(a.hits.includes('beacon_1'))
 fs.writeFileSync('Vale-Fortificado-Nivel-2-0.32.0.png',a.canvas.toBuffer('image/png'))
 const b=run('drawCity(.4,3400,false)');assert.notEqual(a.canvas.toBuffer('image/png').compare(b.canvas.toBuffer('image/png')),0)
 run('scene(2,.72);cams[0]=[-55,-35,1]');const f=run('drawCity(.4,4500,false)')
 fs.writeFileSync('Interior-Nivel-2-0.32.0.png',f.canvas.toBuffer('image/png'))
 run('scene(12,.19,true)');run('drawCity(.4,7000,false)');const c=run('drawCity(.4,8900,false)');assert(c.stats.fogBanks>0)
 fs.writeFileSync('Vale-Fortificado-Nivel-12-0.32.0.png',c.canvas.toBuffer('image/png'))
 run('scene(40,.19,true)');const d=run('drawCity(.4,9500,false)');assert.equal(d.stats.fogBanks,0);assert(d.hits.includes('throne_12'));assert(d.hits.includes('gate_12'));assert(d.hits.includes('beacon_12'))
 fs.writeFileSync('Vale-Fortificado-Nivel-40-0.32.0.png',d.canvas.toBuffer('image/png'))
 run('scene(40,.68);cams[0]=[-55,-80,1]');const e=run('drawCity(.4,9800,false)');assert(e.hits.includes('imperial_quartel'));assert(e.hits.includes('throne_12'))
 fs.writeFileSync('Interior-Imperial-0.32.0.png',e.canvas.toBuffer('image/png'))
 console.log('Canvas fixed valley: wall parts',a.stats.wallParts,c.stats.wallParts,d.stats.wallParts,'fog sprites',a.stats.fogBanks,c.stats.fogBanks,d.stats.fogBanks,'five renders with farol.')
})().catch(e=>{console.error(e);process.exit(1)})

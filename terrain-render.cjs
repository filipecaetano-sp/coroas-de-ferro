// Render the actual game world with a real Canvas renderer (no browser).
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const core=fs.readFileSync('core.js','utf8'),art=fs.readFileSync('art.js','utf8'),sprites=fs.readFileSync('sprites.js','utf8'),ambience=fs.readFileSync('ambience.js','utf8')
const sources=vm.runInNewContext(fs.readFileSync('out/textures.js','utf8')+'\nsources')
const features=fs.readFileSync('out/geography.js','utf8')
;(async()=>{
 const textures=new Map()
 // Decode real WebP sprites used by the scene; no fake draw operations.
 await Promise.all(Object.entries(sources).map(async([id,uri])=>textures.set(id,await loadImage(Buffer.from(uri.split(',')[1],'base64')))))
 const c=vm.createContext({console,structuredClone,textures,createCanvas,assert,sources})
 const code=core+'\n'+features+'\n'+
  'let W=412,H=915,z=.2,dpr=2,world=1,s=newWorld(100000),cams=[[0,0,1],[...project(capital),.2]],time=12000,low=false,hitSprites=[],hitLabels=[],overlay=[],renderedArt=new Set(),g; const pi=Math.PI; const document={createElement:()=>createCanvas(1,1),querySelectorAll:()=>[]}; const capitalUI=()=>{},target=()=>{};\n'+
  art.slice(art.indexOf('function poly('),art.indexOf('function lane('))+'\n'+
  require('node:fs').readFileSync('catalogo-arte.js','utf8')+require('node:fs').readFileSync('castelo-arte.js','utf8')+sprites.slice(sprites.indexOf('const beaconNames'),sprites.indexOf('function portrait('))+'\n'+
  sprites.slice(sprites.indexOf('const worldMipCache='),sprites.indexOf('let hitLabels'))+'\n'+
  art.slice(art.indexOf('function screen('),art.indexOf('function convoys('))+'\n'+
  ambience.slice(ambience.indexOf('function kingdomRiverPoint('),ambience.indexOf('function kingdomWaterMotion('))+'\n'+
  'function renderRealm(w,h,px,py,scale){W=w;H=h;z=scale;cams[1]=[px,py,scale];let canvas=createCanvas(w*dpr,h*dpr);g=canvas.getContext("2d");g.setTransform(dpr,0,0,dpr,0,0);g.save();g.translate(W/2,H/2);g.scale(z,z);g.translate(-px,-py);hitSprites=[];hitLabels=[];overlay=[];kingdom();g.restore();for(const f of overlay)f();return {canvas,stats:{nature:visibleNature.length,sprites:hitSprites.length,art:renderedArt.size}}}'
 vm.runInContext(code,c)
 const scenes=[
  ['Mapa-Castelo-Novo-025.png','(()=>{const p=[274,277];assert.ok(addDevCastle(p,5).path);const r=renderRealm(412,915,...project(p),.9);previewCastles().splice(0);savePreviewCastles();return r})()'],
  ['Mapa-Rio-025.png','renderRealm(412,915,...project([217,281]),1.05)'],
  ['Mapa-Vale-025.png','renderRealm(412,915,...project([256,270]),.85)'],
  ['Mapa-Detalhe-025.png','renderRealm(412,740,...project([262,264]),.85)'],
  ['Mapa-Montanhas-025.png','renderRealm(412,915,...project([276,275]),.63)'],
  ['Mapa-Capital-025.png','renderRealm(412,915,...[project(capital)[0],project(capital)[1]+imperialShield.cy],.20)'],
  ['Mapa-Reino-025.png','renderRealm(600,600,...project(capital),.0065)']
 ]
 for(const [file,expr] of scenes){
  const start=Date.now(),r=vm.runInContext(expr,c)
  fs.writeFileSync(file,r.canvas.toBuffer('image/png'))
  assert.ok(r.stats.art>0)
  console.log(file,r.stats,Date.now()-start+'ms')
 }
 assert.equal(vm.runInContext('size',c),512)
 assert.ok(vm.runInContext('realmMiniImage.startsWith("data:image/")',c))
 console.log('Real canvas render and geographic minimap OK')
})().catch(e=>{console.error(e);process.exit(1)})

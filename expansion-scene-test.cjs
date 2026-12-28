// Runs the actual cached city/world draw functions against a recording canvas.
// This catches invalid dimensions, absent sprites and unresolved map selectors.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const sources=vm.runInNewContext(fs.readFileSync('out/textures.js','utf8')+'\nsources'),c=vm.createContext({structuredClone,console,assert,sources,localStorage:{}})
const spriteHelpers='const hudIcons='+fs.readFileSync('sprites.js','utf8').split('const hudIcons=')[1].split('function portrait(')[0]
const art=fs.readFileSync('art.js','utf8')
const worldMap=art.slice(art.indexOf('let visibleNature='),art.indexOf('function convoys()'))
vm.runInContext(fs.readFileSync('core.js','utf8')+'\n'+fs.readFileSync('out/geography.js','utf8')+`
let s=newWorld(100000),W=412,H=915,z=1,dpr=1,focusId=0,world=0,fold=false,hitSprites=[],hitLabels=[],overlay=[],seen=[]
let cams=[[0,0,1],[...project(home),1]]
let g={drawImage(img,x,y,w,h){assert.ok(img.width>0&&img.height>0&&[x,y,w,h].every(Number.isFinite)&&w>0&&h>0)},save(){},translate(){},scale(){},quadraticCurveTo(){},fillText(){},fillRect(){},restore(){},beginPath(){},closePath(){},moveTo(){},lineTo(){},ellipse(){},fill(){},stroke(){},createLinearGradient(){return {addColorStop(){}}},createRadialGradient(){return {addColorStop(){}}},measureText(x){return {width:String(x).length*8}}}
const low=false,graphicMode='eco',time=0,confirmedAt=0,pi=Math.PI,textures=new Map();let realmOverlayDirty=false
const oval=()=>{},ground=()=>{},capitalUI=()=>{},civic=[],clearing=()=>{},roadNetwork=()=>{},buildingUI=()=>{},target=()=>{},grass=()=>{},path=()=>{},poly=()=>{},lane=()=>{},rect=()=>{},banner=()=>40,secs=x=>String(x),workFraction=()=>.4,site=(i,l)=>i===0?'cast_base_16':'arq_serraria_1',castle=l=>'cast_base_16'
const document={querySelectorAll:()=>[],createElement:tipo=>{assert.equal(tipo,"canvas");return {getContext:()=>g}}}
const screen=(x,y)=>[W/2+(x-cams[world][0])*z,H/2+(y-cams[world][1])*z]
function stamp(id,x,y,w){assert.ok(sources[id],id);assert.ok([x,y,w].every(Number.isFinite),id+' invalid dimension');seen.push(id);return w}
const place=stamp,mapaEstandarte=(b,x,y,w)=>assert.ok(brasaoDe(s,b).simbolo&&[x,y,w].every(Number.isFinite)),mapaBrasao=b=>brasaoDe(s,b).simbolo
`+spriteHelpers+'\n'+worldMap+'\n'+['setores.js','provincias-ui.js','animacao.js','castelo-vida.js','cacada-arte.js','tropas-mapa.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n'),c)
const run=x=>vm.runInContext(x,c)
run('hitSprites=[];overlay=[];seen=[];world=1;kingdom()')
assert.ok(run('seen.some(k=>/^map_(wood|food|stone|iron)_/.test(k))'))
assert.ok(run('hitSprites.every(a=>a.slice(0,4).every(Number.isFinite))'))
console.log('World map drawing against actual packed art OK')
run('hitSprites=[];overlay=[];seen=[];cams[1]=[...project(capital),.5];z=.5;kingdom()')
assert.equal(run('seen.filter(k=>k==="imperial_capital").length'),1)
assert.equal(run('hitSprites.filter(a=>a[4]==="imperial_capital").length'),1)
assert.equal(run('hitSprites.find(a=>a[4]==="imperial_capital")[2]'),800)
assert.ok(run('hitSprites.every(a=>a.slice(0,4).every(Number.isFinite))'))
console.log('Imperial capital: one 1600-unit landmark, clickable sprite and nearby terrain rendered at mobile zoom')

run('hitSprites=[];overlay=[];seen=[];cams[1]=[...project(capital),.004];z=.004;kingdom()')
assert.equal(run('seen.filter(k=>k==="imperial_capital").length'),1)
assert.ok(run('seen.length<500'))
run('hitSprites=[];overlay=[];seen=[];cams[1]=[...project(capital),.2];z=.2;kingdom()')
// Every nearby sprite anchor outside the shield except the capital itself.
assert.ok(run('hitSprites.filter(a=>a[4]!=="imperial_capital").every(a=>{const p=inverse(cams[1][0]+(a[0]-W/2)/z,cams[1][1]+(a[1]-H/2)/z-19);return !capitalDistrict(p)})'))
run('hitSprites=[];overlay=[];seen=[];cams[1]=[...project([0,0]),.8];z=.8;kingdom()')
assert.ok(run('hitSprites.every(a=>a.slice(0,4).every(Number.isFinite))'))
console.log('Strategic LOD, full kingdom, protected footprint and edge canvas rendering OK')

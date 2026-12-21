// Runs the actual cached city/world draw functions against a recording canvas.
// This catches invalid dimensions, absent sprites and unresolved map selectors.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const sources=vm.runInNewContext(fs.readFileSync('out/textures.js','utf8')+'\nsources'),c=vm.createContext({structuredClone,console,assert,sources})
const spriteHelpers='const hudIcons='+fs.readFileSync('sprites.js','utf8').split('const hudIcons=')[1].split('function portrait(')[0]
const art=fs.readFileSync('art.js','utf8')
const legacy=art.slice(art.indexOf('function legacyTownStatic()'),art.indexOf('function townStatic()'))
const worldMap=art.slice(art.indexOf('let visibleNature='),art.indexOf('function convoys()'))
vm.runInContext(fs.readFileSync('core.js','utf8')+'\n'+fs.readFileSync('out/geography.js','utf8')+`
let s=newWorld(100000),W=412,H=915,z=1,dpr=1,focusId=0,world=0,fold=false,hitSprites=[],hitLabels=[],overlay=[],seen=[]
let cams=[[0,0,1],[...project(home),1]]
let g={save(){},restore(){},beginPath(){},closePath(){},moveTo(){},lineTo(){},ellipse(){},fill(){},stroke(){},createRadialGradient(){return {addColorStop(){}}},measureText(x){return {width:String(x).length*8}}}
const oval=()=>{},capitalUI=()=>{},civic=[],clearing=()=>{},roadNetwork=()=>{},buildingUI=()=>{},target=()=>{},grass=()=>{},kingdomRiverPoint=()=>[0,0],path=()=>{},poly=()=>{},lane=()=>{},rect=()=>{},banner=()=>40,secs=x=>String(x),workFraction=()=>.4,site=(i,l)=>i===0?'era05_castelo':'era05_serraria',castle=l=>'era05_castelo'
const document={querySelectorAll:()=>[]}
const screen=(x,y)=>[W/2+(x-cams[world][0])*z,H/2+(y-cams[world][1])*z]
function stamp(id,x,y,w){assert.ok(sources[id],id);assert.ok([x,y,w].every(Number.isFinite),id+' invalid dimension');seen.push(id);return w}
const place=stamp
`+spriteHelpers+'\n'+legacy+'\n'+worldMap,c)
const run=x=>vm.runInContext(x,c)
run('s.levels=names.map(()=>10);legacyTownStatic()')
assert.equal(run('hitSprites.length'),16)
assert.ok(run('hitSprites.every(a=>a.slice(0,4).every(Number.isFinite))'))
run('s.levels[1]=0;s.jobs=[{i:1,kind:"build",end:s.t+30000}];legacyTownStatic()')
assert.ok(run('seen.includes("work_serraria_2")'))
run('hitSprites=[];overlay=[];seen=[];world=1;kingdom()')
assert.ok(run('seen.some(k=>/^map_(wood|food|stone|iron)_/.test(k))'))
assert.ok(run('hitSprites.every(a=>a.slice(0,4).every(Number.isFinite))'))
console.log('Cached classic city at level 10, construction stage and world map drawing against actual packed art OK')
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

const fs=require('node:fs'),cp=require('node:child_process'),vm=require('node:vm'),assert=require('node:assert/strict')
function readApkHtml(apk){
 try{return cp.execFileSync('python',['-c','import sys,zipfile; sys.stdout.buffer.write(zipfile.ZipFile(sys.argv[1]).read("assets/index.html"))',apk],{maxBuffer:64*1024*1024}).toString()}
 catch{return cp.execFileSync('unzip',['-p',apk,'assets/index.html'],{maxBuffer:64*1024*1024}).toString()}
}
const oldApk=process.argv[2]||(fs.existsSync('Coroas-de-Ferro.apk')?'Coroas-de-Ferro.apk':null)
let oldSave
if(oldApk){
 const oldHtml=readApkHtml(oldApk)
 const old=vm.createContext({console,structuredClone})
 vm.runInContext(oldHtml.slice(oldHtml.indexOf('<script>')+8,oldHtml.indexOf('const sources=')),old)
 if(vm.runInContext('typeof gridCount==="number"?gridCount:0',old)===26){
  oldSave=vm.runInContext(`(()=>{
   const w=pioneerWorld(200000);w.levels=names.map(()=>5);ensureLayout(w)
   w.layout.fill(null);w.layout[0]=[10,10];w.layout[1]=[13,10];
   for(let i=2;i<names.length;i++){w.layout[i]=suggestParcel(w,i);if(!w.layout[i])throw Error('old parcel')}
   if(!validLayout(w))throw Error('old invalid')
   w.r=[1200,400,300,20];w.inventory={supplies:3,wood100:8};w.army=[32,0,0,0];return JSON.stringify(w)
  })()`,old)
 }
}
if(!oldSave){
 const legacy=vm.createContext({console,structuredClone})
 vm.runInContext(fs.readFileSync('core.js','utf8'),legacy)
 oldSave=vm.runInContext(`(()=>{
  const w=pioneerWorld(200000);w.levels=names.map(()=>5);delete w.cityLayoutRevision
  const oldSizes=[3,...parcelSizes.slice(1)];oldSizes[13]=1
  w.layout=Array(names.length).fill(null);const seen=new Set()
  const fits=(i,u,v)=>{
   for(let a=0;a<oldSizes[i];a++)for(let b=0;b<oldSizes[i];b++)
    if(!legacyGround(u+a,v+b)||seen.has((u+a)+','+(v+b)))return false
   return true
  }
  const place=(i,u,v)=>{
   w.layout[i]=[u,v]
   for(let a=0;a<oldSizes[i];a++)for(let b=0;b<oldSizes[i];b++)seen.add((u+a)+','+(v+b))
  }
  place(0,10,10);place(1,13,10)
  for(let i=2;i<names.length;i++){
   let found=false
   for(let u=0;u<=26-oldSizes[i]&&!found;u++)for(let v=0;v<=26-oldSizes[i]&&!found;v++)
    if(fits(i,u,v)){place(i,u,v);found=true}
   if(!found)throw Error('old parcel '+i)
  }
  w.r=[1200,400,300,20];w.inventory={supplies:3,wood100:8};w.army=[32,0,0,0];return JSON.stringify(w)
 })()`,legacy)
}
const ctx=vm.createContext({console,structuredClone,oldSave,assert})
vm.runInContext(fs.readFileSync('core.js','utf8')+`
const oldState=JSON.parse(oldSave),next=structuredClone(oldState)
assert.equal(migrateCityLayout(next),true);assert.equal(next.cityLayoutRevision,4)
assert.equal(parcelCells(0,next.layout[0]).length,25);assert.ok(validLayout(next))
assert.notDeepEqual(next.layout[1],oldState.layout[1])
for(const k of ['levels','inventory','r','jobs','army'])assert.equal(JSON.stringify(next[k]),JSON.stringify(oldState[k]),k)
const fixed=JSON.stringify(next.layout);assert.equal(migrateCityLayout(next),false);assert.equal(JSON.stringify(next.layout),fixed)
const broken=structuredClone(oldState);broken.layout[1]=broken.layout[0];assert.throws(()=>migrateCityLayout(broken),/SAVE/)
const newGame=pioneerWorld(0);ensureLayout(newGame);assert.equal(newGame.cityLayoutRevision,4);assert.ok(valid(newGame));assert.equal(names[12],'Muro')
console.log('Cidadela 5×5: partida antiga com 16 construções, lote conflitante remanejado sem perdas, idempotência e corrupção rejeitada; nova cidade válida.')
`,ctx)

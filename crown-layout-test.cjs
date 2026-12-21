const fs=require('node:fs'),cp=require('node:child_process'),vm=require('node:vm'),assert=require('node:assert/strict')
const oldHtml=cp.execFileSync('unzip',['-p',process.argv[2],'assets/index.html'],{maxBuffer:64*1024*1024}).toString()
const old=vm.createContext({console,structuredClone})
vm.runInContext(oldHtml.slice(oldHtml.indexOf('<script>')+8,oldHtml.indexOf('const sources=')),old)
const oldSave=vm.runInContext(`(()=>{
 const w=pioneerWorld(200000);w.levels=names.map(()=>5);ensureLayout(w)
 w.layout.fill(null);w.layout[0]=[10,10];w.layout[1]=[13,10];
 for(let i=2;i<names.length;i++){w.layout[i]=suggestParcel(w,i);if(!w.layout[i])throw Error('old parcel')}
 if(!validLayout(w))throw Error('old invalid')
 w.r=[1200,400,300,20];w.inventory={supplies:3,wood100:8};w.army=[32,0,0,0];return JSON.stringify(w)
})()`,old)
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

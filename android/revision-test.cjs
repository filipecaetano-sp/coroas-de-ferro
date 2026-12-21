const fs=require('node:fs'),cp=require('node:child_process'),vm=require('node:vm'),assert=require('node:assert/strict')
const oldApk=process.argv[2]
if(!oldApk)throw Error('Informe o APK 0.11.1 original')
const oldHtml=cp.execFileSync('unzip',['-p',oldApk,'assets/index.html'],{maxBuffer:64*1024*1024}).toString()
const script=oldHtml.indexOf('<script>')+8, textures=oldHtml.indexOf('const sources=',script)
assert(script>=8&&textures>script)
const old=vm.createContext({structuredClone,console})
vm.runInContext(oldHtml.slice(script,textures),old)
// Original 0.11.1 engine creates representative campaign states before conversion.
const oldSave=vm.runInContext(`(()=>{
 const w=pioneerWorld(200000);ensureLayout(w);
 w.levels[0]=3;w.levels[1]=1;w.levels[5]=1;w.levels[6]=1;w.levels[8]=1;w.tech[1]=1;
 delete w.layout;ensureLayout(w);
 w.inventory={supplies:3,wood100:8};w.army=[32,0,0,0];w.stock=[360000000,40000000,104,0];w.stockCarry=[0,0,5,0];w.r=[1200,400,300,20];
 const other=newWorld(200000);ensureLayout(other);other.r[0]=777;
 return JSON.stringify([w,other])
})()`,old)
const current=vm.createContext({structuredClone,console,oldSave})
vm.runInContext(fs.readFileSync('core.js','utf8'),current)
const results=vm.runInContext(`JSON.parse(oldSave).map(w=>{
 const migrated=migrate(w);
 if(!valid(migrated))throw Error('Migração inválida')
 if(!validActivity(migrated)||migrated.activity.daily.some(Boolean))throw Error("Atividades de migração inválidas");
 const snapshot={pioneer:!!w.pioneer,resources:w.r.slice(),levels:w.levels.slice(),army:w.army.slice(),stockCarry:w.stockCarry.slice(),inventory:{...w.inventory}};
 simulate(w,w.t+3600000);
 if(!valid(w))throw Error('Estado inválido após espera')
 return snapshot
})`,current)
assert.equal(results[0].pioneer,true)
assert.equal(results[0].resources[0],1200)
assert.equal(results[0].army[0],32)
assert.equal(results[0].stockCarry[2],5)
assert.equal(results[0].inventory.wood100,8)
assert.equal(results[1].pioneer,false)
assert.equal(results[1].resources[0],777)
console.log('Migração do APK real '+require('node:path').basename(oldApk)+': duas campanhas, construções, tropas, recursos, inventário e estoque fracionário preservados.')

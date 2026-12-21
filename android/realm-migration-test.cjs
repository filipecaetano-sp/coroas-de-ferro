const fs=require('node:fs'),vm=require('node:vm'),cp=require('node:child_process'),assert=require('node:assert/strict')
const apk=process.argv[2];if(!apk)throw Error('Informe APK 0.15.0')
const html=cp.execFileSync('unzip',['-p',apk,'assets/index.html'],{maxBuffer:30*1024*1024}).toString()
const start=html.indexOf('<script>')+8,end=html.indexOf('const sources=',start)
const old=vm.createContext({structuredClone,console});vm.runInContext(html.slice(start,end),old)
const cur=vm.createContext({structuredClone,console,assert})
vm.runInContext(fs.readFileSync('core.js','utf8'),cur)
const oldCandidates=vm.runInContext('(()=>{let a=[];for(let x=0;x<128;x++)for(let y=0;y<128;y++)if(tile([x,y]).k===5)a.push([x,y]);return a})()',old)
cur.oldCandidates=oldCandidates
const covered=vm.runInContext('oldCandidates.find(p=>capitalDistrict(legacyPoint(p)))',cur);assert.ok(covered)
old.covered=covered
const raw=vm.runInContext(`(()=>{
 const w=newWorld(0);w.bots.forEach(b=>b.next=day*3)
 w.r=[1300,900,500,190];w.inventory={wood100:2}
 w.estates.lands.push({p:covered,since:0,rank:2})
 w.fav=[covered,[64,64],[61,59]];w.used[String(covered)]=day
 act(w,'signup',{});simulate(w,registration)
 act(w,'march',{p:capital,action:'capital',a:[4,0,0,0]});simulate(w,w.jobs.find(j=>j.p).end+1000)
 if(!valid(w))throw Error('Invalid old save')
 return JSON.stringify({w,fortLevel:tile(covered).l,oldScore:cupScore(w,0),taxes:taxes(w,w.t)})
})()`,old)
cur.raw=raw
vm.runInContext(`(()=>{
 const {w,fortLevel,oldScore,taxes:oldTaxes}=JSON.parse(raw),r=w.r.slice(),army=w.army.slice(),rank=w.estates.lands[0].rank
 migrate(w);assert.ok(valid(w))
 assert.deepEqual(w.base,home)
 assert.equal(w.estates.lands[0].rank,rank);assert.equal(tile(w.estates.lands[0].p).l,fortLevel)
 assert.ok(!capitalDistrict(w.estates.lands[0].p));assert.deepEqual(taxes(w,w.t),oldTaxes)
 assert.ok(w.fav.some(p=>same(p,w.estates.lands[0].p)));assert.ok(w.fav.some(p=>same(p,capital)))
 assert.deepEqual(w.r,r);assert.deepEqual(w.army,army);assert.equal(w.inventory.wood100,2)
 assert.equal(w.cup.owner,0);assert.equal(cupScore(w,0),oldScore)
 assert.deepEqual(w.jobs.find(j=>j.kind==='hold').p,capital)
 const snapshot=JSON.stringify(w);migrate(w);assert.equal(JSON.stringify(w),snapshot)
 act(w,'capitalWithdraw',{});simulate(w,w.jobs.find(j=>j.p).end);assert.ok(valid(w))
 console.log('Real 0.15.0 APK migration, blocked fort transferred at same rank/level/income, favorites, stocks, troops, ownership and no duplicate migration OK')
})()`,cur)

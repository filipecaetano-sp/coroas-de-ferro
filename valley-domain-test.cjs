const fs=require('fs'),cp=require('child_process'),vm=require('vm'),assert=require('node:assert/strict')
function readApkHtml(apk){
 try{return cp.execFileSync('python',['-c','import sys,zipfile; sys.stdout.buffer.write(zipfile.ZipFile(sys.argv[1]).read("assets/index.html"))',apk],{maxBuffer:70*1024*1024}).toString()}
 catch{return cp.execFileSync('unzip',['-p',apk,'assets/index.html'],{maxBuffer:70*1024*1024}).toString()}
}
const html=readApkHtml(process.argv[2]||'Coroas-de-Ferro.apk')
const old=vm.createContext({structuredClone,console})
vm.runInContext(html.slice(html.indexOf('<script>')+8,html.indexOf('const sources=')),old)
const oldSave=vm.runInContext(`(()=>{const w=pioneerWorld(100000);w.levels=names.map(()=>10);ensureLayout(w);w.r=[1000,2000,3000,4000];w.army=[22,1,0,0];w.inventory={wood100:8};const low=pioneerWorld(100000);ensureLayout(low);return JSON.stringify([w,low])})()`,old)
const c=vm.createContext({structuredClone,console,assert,oldSave})
vm.runInContext(fs.readFileSync('core.js','utf8')+`
const [w,low]=JSON.parse(oldSave),pre=JSON.stringify([w.levels,w.r,w.army,w.inventory,w.jobs])
migrate(w);assert.equal(w.cityLayoutRevision,4);assert.ok(valid(w));assert.equal(JSON.stringify([w.levels,w.r,w.army,w.inventory,w.jobs]),pre)
migrate(low);assert.equal(low.levels[13],1);assert.ok(valid(low));assert.ok(validLayout(low));assert.equal(low.lordXP,0)
assert.equal(pioneerWorld(0).levels[13],1);assert.equal(newWorld(0).levels[13],1)
const original=cityGatePoint(1).join(',');let last=cityUnlockedLots(1)
for(let l=1;l<=40;l++){
 assert.equal(cityGatePoint(l).join(','),original)
 const count=cityUnlockedLots(l)
 if(l>1){assert.ok(count>=last);assert.equal(count>last,l>=12&&l%2===0)}
 const s=pioneerWorld(0);s.levels=names.map(()=>l);ensureLayout(s);assert.ok(validLayout(s))
 for(const p of s.layout)assert.ok(p)
 assert.ok(cityOutline.length>12)
 const wet=cityGroundCells.find(p=>cityWater(p.u+.5,p.v+.5));assert.equal(wet,undefined)
 last=count
}
assert.ok(last>=5476)
const seen=new Map()
for(let u=0;u<gridCount;u++)for(let v=0;v<gridCount;v++){
 const need=requiredCityLevel(u,v)
 assert.equal(need!==null,parcelGround(u,v,40))
 if(need!==null){assert.ok(parcelGround(u,v,need));if(need>1)assert.ok(!parcelGround(u,v,need-1))}
 if(cityCrossing(u+.5,v+.5)&&cityWater(u+.5,v+.5)&&cityInside(u+.5,v+.5)){assert.ok(cityWalkable(u,v,40));assert.ok(!parcelGround(u,v,40));seen.set(u+','+v,1)}
}
assert.ok(seen.size>8)
const s=pioneerWorld(0);s.levels[0]=40;s.levels[13]=1;ensureLayout(s)
assert.ok(demolitionBlock(s,13));assert.equal(plan(s,13).req.find(([i])=>i===0),undefined)
const b=newWorld(0).bots[0];b.levels[0]=20;b.levels[13]=5;b.tech=[1,2,3]
const j={id:88,p:s.base,kind:'out',action:'raid',a:[42,26,12,7],start:0,end:60000,q:'Lia',formation:1}
b.jobs=[j];s.bots=[b,...s.bots.slice(1)]
let previous=0
for(let l=1;l<=40;l++){
 s.levels[13]=l;const d=beaconIntel(s,b,j)
 assert.equal(d.eta,60000);assert.ok(Object.keys(d).length>=previous||l===6)
 assert.equal('name' in d,l>=2);assert.equal('origin' in d,l>=3);assert.equal('total' in d,l>=6);assert.equal('classes' in d,l>=8);assert.equal('formation' in d,l>=12);assert.equal('commander' in d,l>=16);assert.equal('bonus' in d,l>=20)
 assert.equal('wallRisk' in d,l>=28);assert.equal('risk' in d,l>=40)
 if(l>=6)assert.equal(d.total,87);if(l>=8)assert.deepEqual(d.classes,j.a)
 previous=Object.keys(d).length
}
assert.equal(incomingRaids(s).length,1);s.base=b.base;assert.equal(incomingRaids(s).length,0);s.base=j.p;s.t=60001;assert.equal(incomingRaids(s).length,0)
console.log('40 levels, fixed gate, 15 enlargements, '+cityUnlockedLots(1)+'–'+last+' building cells, '+seen.size+' bridge cells, save 0.31.0 migration + 14 Farol intelligence milestones PASS')
`,c)

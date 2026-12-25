const fs=require('fs'),cp=require('child_process'),vm=require('vm'),assert=require('node:assert/strict')
// Motor da 0.31.0: guardado em ferramentas/fixtures; também aceita o APK antigo como argumento.
const html=process.argv[2]?cp.execFileSync('unzip',['-p',process.argv[2],'assets/index.html'],{maxBuffer:70*1024*1024}).toString()
 :'<script>'+require('zlib').gunzipSync(fs.readFileSync('ferramentas/fixtures/motor-0.31.js.gz')).toString()+'const sources='
const old=vm.createContext({structuredClone,console})
vm.runInContext(html.slice(html.indexOf('<script>')+8,html.indexOf('const sources=')),old)
const oldSave=vm.runInContext(`(()=>{const w=pioneerWorld(100000);w.levels=names.map(()=>10);ensureLayout(w);w.r=[1000,2000,3000,4000];w.army=[22,1,0,0];w.inventory={wood100:8};const low=pioneerWorld(100000);ensureLayout(low);return JSON.stringify([w,low])})()`,old)
const c=vm.createContext({structuredClone,console,assert,oldSave})
vm.runInContext(fs.readFileSync('core.js','utf8')+`
const [w,low]=JSON.parse(oldSave),pre=JSON.stringify([w.levels,w.r,w.army,w.inventory,w.jobs])
migrate(w);assert.equal(w.cityLayoutRevision,CITY_LAYOUT_REVISION);assert.ok(valid(w));assert(w.levels.slice(16).every(n=>!n));assert.equal(JSON.stringify([w.levels.slice(0,16),w.r,w.army,w.inventory,w.jobs]),pre)
migrate(low);assert.equal(low.levels[13],1);assert.ok(valid(low));assert.ok(validLayout(low));assert.equal(low.lordXP,0)
assert.equal(pioneerWorld(0).levels[13],1);assert.equal(newWorld(0).levels[13],1)
// Tabela central de liberação (assets/cidade/plano.py): total de lotes em cada nível que abre terreno.
const TABELA={1:6,2:8,3:12,4:15,5:16,6:19,7:20,8:23,10:26,12:28,14:30,16:32,18:34,20:37,22:40,24:43,26:45,28:47,30:48}
for(const l in TABELA)assert.equal(cityUnlockedLots(+l),TABELA[l],'castelo '+l)
assert.deepEqual(UNLOCK_LEVELS,Object.keys(TABELA).map(Number))
const original=cityGatePoint(1).join(',');let last=cityUnlockedLots(1)
for(let l=1;l<=40;l++){
 assert.equal(cityGatePoint(l).join(','),original)
 const count=cityUnlockedLots(l)
 if(l>1){assert.ok(count>=last);assert.equal(count>last,TABELA[l]!==undefined)}
 const s=pioneerWorld(0);s.levels=names.map((_,i)=>i<16?l:0);ensureLayout(s);assert.ok(validLayout(s))
 for(const p of s.layout.slice(0,16))assert.ok(Number.isInteger(p))

 last=count
}
assert.equal(last,CITY_LOTS.length)
for(const l of CITY_LOTS){assert.ok(lotUnlocked(l.id,l.nivel));if(l.nivel>1)assert.ok(!lotUnlocked(l.id,l.nivel-1));assert.equal(requiredCityLevel(l.id),l.nivel)}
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
console.log('40 levels, fixed gate, '+cityUnlockedLots(1)+'–'+last+' lotes, '+UNLOCK_LEVELS.length+' liberações, save 0.31.0 migration + 14 Farol intelligence milestones PASS')
`,c)

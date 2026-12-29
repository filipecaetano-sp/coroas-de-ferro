const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(f,'utf8'),amb=read('ambience.js'),cut=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b))
const context=vm.createContext({textures:new Map(),assert,structuredClone,console})
vm.runInContext(read('core.js')+'\n'+`const vozAlguem=()=>{};let s=pioneerWorld(100000),W=1050,H=1575,z=1,world=0,time=0,low=false,graphicMode='auto',cams=[[0,0,1]],villageRoutes=new Map(),populationRoutes=[],motionStats={};const mod1=n=>((n%1)+1)%1;const onCamera=(x,y,m)=>Math.abs(x-cams[0][0])<=W/(2*z)+m&&Math.abs(y-cams[0][1])<=H/(2*z)+m;`+
'const pathPoint=p=>[...parcelPoint(p[0],p[1],p[2]),p[0]+p[1]];let cartRoutes=[];'+cut(amb,'// The population is presentation-only','const night=')+cut(amb,'const populationArt=','function villageMotion()')+`
function configure(l){
 s.levels=names.map((_,i)=>i>15?0:i===0?l:l===1?0:l<5?([1,4,5].includes(i)?1:0):Math.min(l,40))
 s.jobs=[];delete s.layout;ensureLayout(s);assert(validLayout(s));rebuildRoutes()
}
function collect(t,eco,zoom=1){z=zoom;low=eco;time=t;const actors=[];populateVillage(actors);return {actors,stats:{...motionStats}}}
// Todo ponto de passagem é um nó de rua ou a porta de um lote: ninguém corta caminho por água, muro ou obra.
const ruaPontos=new Set([...STREET_NODES.map(p=>String(pathPoint(p))),...CITY_LOTS.flatMap(l=>{const [,u,v,pu,pv]=CITY_PLAN.portas[l.id-1];return [String(pathPoint([u,v,l.h])),String(pathPoint([pu,pv,l.h]))]})])
function verifyPoints(){for(const {points} of populationRoutes)for(const p of points)assert(ruaPontos.has(String(p)),'morador fora da rua')}
`,context)
const run=s=>vm.runInContext(s,context)
const values=run('Array.from({length:40},(_,i)=>residentCount(i+1))')
assert.equal(values[0],6);assert.equal(values[39],3200);assert(values.every((v,i)=>i===0||v>values[i-1]))
for(let level=1;level<=40;level++){
 run(`configure(${level});verifyPoints()`)
 assert(run('populationRoutes.length')>0)
 const sum=run('crowdAllocation(populationRoutes,residentCount(s.levels[0])).reduce((n,r)=>n+r.count,0)')
 assert.equal(sum,values[level-1])
 const a=run('collect(1000,false)'),b=run('collect(1800,false)')
 assert.equal(a.stats.population,values[level-1]);assert(a.actors.length>0)
 assert(a.stats.crowdCandidates<=200)
 assert.notEqual(JSON.stringify(a.actors),JSON.stringify(b.actors))
 const lowA=run('collect(1000,true)'),lowB=run('collect(1800,true)')
 assert.deepEqual(lowA.actors,lowB.actors);assert(lowA.actors.length<=16)
 assert(lowA.actors.every(a=>a.frame===12))
 assert(run('collect(1400,false,.35)').stats.crowdCandidates<=85)
}
run('configure(40);cams[0]=[0,0,1]')
const seen=new Set(),actions=new Set(),ids=new Set()
for(let t=0;t<40000;t+=120){
 const {actors}=run(`collect(${t},false)`)
 for(const a of actors){
  assert(Number.isFinite(a.x)&&Number.isFinite(a.y)&&a.frame>=0&&a.frame<16)
  seen.add(a.frame);ids.add(a.id);actions.add(a.rest?'idle':a.rear?'walk_back':'walk_front')
 }
}
assert.equal(seen.size,16);assert.equal(ids.size,4);assert.equal(actions.size,3)
run('cams[0]=[99999,99999,1]')
assert.equal(run('collect(700,false).stats.crowdCandidates'),0)
assert.equal(run('collect(700,false).actors.length'),0)
// Every virtual resident is addressable, including all non-rendered residents.
run('cams[0]=[0,0,1]')
assert.equal(run('crowdAllocation(populationRoutes,3200).flatMap(r=>Array.from({length:r.count},(_,i)=>crowdPose(r.route,r.index,i,1200,false))).length'),3200)
console.log('Crowd: all 40 levels, 6→3200 residents, free-cell routes, all 16 pose indices & 4 roles (guards live in patio.js), complete cull, render caps, frozen reduced motion OK')
console.log([1,2,5,10,20,30,40].map(l=>[l,values[l-1]]))
// 0.79: ninguém pula nas esquinas, na ida ou na volta, e a profundidade acompanha os pés.
run(`{let passos=0;for(const [index,route] of populationRoutes.entries())for(let p=0;p<6;p++){let a=null;for(let t=0;t<90000;t+=60){const b=crowdPose(route,index,p,t,false);if(a){assert(Math.hypot(b.x-a.x,b.y-a.y)<3.4,'morador pulou '+Math.hypot(b.x-a.x,b.y-a.y));assert(Math.abs(b.d-a.d)<.45,'profundidade pulou');passos++}a=b}}assert(passos>1000)}`)
console.log('Moradores sem salto nas esquinas OK')

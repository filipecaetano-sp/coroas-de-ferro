const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),crypto=require('crypto')
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const read=f=>fs.readFileSync(f,'utf8')
const cut=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b))
;(async()=>{
const manifest=JSON.parse(read('assets/movimento/manifest.json')),sources=vm.runInNewContext(read('out/textures.js')+'\nsources')
assert.equal(Object.keys(manifest).length,48)
const textures=new Map(),seen=new Set()
for(const id of ['motion_hammer','motion_pickcarry','motion_dust']){
 const im=await loadImage(Buffer.from(sources[id].split(',')[1],'base64'))
 textures.set(id,im);const n=im.width/4;assert.equal(im.height,n*4)
 for(let i=0;i<16;i++){
   const c=createCanvas(n,n),g=c.getContext('2d');g.drawImage(im,(i%4)*n,Math.floor(i/4)*n,n,n,0,0,n,n)
   const data=g.getImageData(0,0,n,n).data
   let opaque=0,clear=0;for(let y=0;y<n;y++)for(let x=0;x<n;x++){
     const a=data[(y*n+x)*4+3];if(a>80)opaque++;if(a<5)clear++
     if(x===0||y===0||x===n-1||y===n-1)assert.ok(a<5,id+' gutter '+i)
   }
   assert.ok(opaque>250&&clear>n*n*.25,id+' alpha '+i)
   const hash=crypto.createHash('sha256').update(data).digest('hex')
   assert(!seen.has(hash));seen.add(hash)
 }
}
assert.equal(seen.size,48)
const context=vm.createContext({textures,createCanvas,assert})
vm.runInContext(`
let g,z=1,low=false,time=0,motionStats={workDust:0},renderedArt=new Set()
const sat=x=>Math.max(0,Math.min(1,x))
`+cut(read('ambience.js'),'const hammerEnds=','let workPhaseMotion=')+
cut(read('cidade.js'),'let cityFrameDue=','let sceneFrames=')+`
function countFrames(hz,eco){cityFrameDue=0;cityFrameInterval=0;let n=0;for(let k=0;k<hz*10;k++)if(cityFrameReady(k*1000/hz,eco?30:60))n++;return n}
function renderDust(p,t,eco,scale=1){const c=createCanvas(300,300);g=c.getContext('2d');time=t;low=eco;z=scale;motionStats.workDust=0;workCloud({i:0,demolition:false},150,230,130,p);return {c,n:motionStats.workDust}}
`,context)
const run=s=>vm.runInContext(s,context)
for(const hz of [30,60,75,90,120,144,165]){
 for(const eco of [false,true]){
  const n=run(`countFrames(${hz},${eco})`),target=Math.min(eco?30:60,hz)*10
  assert.ok(Math.abs(n-target)<=2,`${hz}/${eco}: ${n} != ${target}`)
 }
}
for(const [role,count] of [['hammer',16],['pick',8]]){
 const frames=new Set()
 for(let t=0;t<2000;t+=8)frames.add(run(`workerClip('${role}',${t},0,false).frame`))
 assert.equal(frames.size,count)
}
for(let phase=0;phase<4;phase++){
 const a=run(`renderDust(${phase},300,false)`),b=run(`renderDust(${phase},650,false)`)
 assert(a.n<=3&&a.n>0);assert.notDeepEqual(a.c.toBuffer('image/png'),b.c.toBuffer('image/png'))
 for(let t=1800;t<5000;t+=100)assert.equal(run(`renderDust(${phase},${t},false).n`),0)
 const c=run(`renderDust(${phase},300,true)`),d=run(`renderDust(${phase},700,true)`)
 assert.equal(c.n,0);assert.deepEqual(c.c.toBuffer('image/png'),d.c.toBuffer('image/png'))
 assert(run(`renderDust(${phase},500,false,.35).n`)<=1)
}
console.log('48 alpha-safe atlas cells, short dust bursts with clean gaps, no low-motion dust, 30/60 frame pacing OK')
})().catch(e=>{console.error(e);process.exit(1)})

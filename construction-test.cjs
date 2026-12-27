// Validate and draw the actual production selectors, equipment and animation
// against real decoded WebP sprites, not synthetic placeholders.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const sprites=fs.readFileSync('sprites.js','utf8'),art=fs.readFileSync('art.js','utf8'),ambience=fs.readFileSync('ambience.js','utf8')
const source=vm.runInNewContext(fs.readFileSync('out/textures.js','utf8')+'\nsources')
const manifest={...JSON.parse(fs.readFileSync('assets/construcao/manifest.json','utf8')),...JSON.parse(fs.readFileSync('assets/demolicao/manifest.json','utf8'))}
const keys=['castelo','serraria','quartel','hospital','deposito','fazenda','pedreira','mina','academia','campo_tiro','estabulo','oficina','muralha','torre_vigia','embaixada','praca_reuniao']
const between=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b))
;(async()=>{
const textures=new Map(),hashes=new Set()
for(const id of Object.keys(source).filter(id=>/^(arq_|cast_|work_|works_|workfx_|demo_|motion_|gate_|portao_|beacon_)/.test(id)||['Vale','realm_ground'].includes(id))){
  const bytes=Buffer.from(source[id].split(',')[1],'base64')
  const img=await loadImage(bytes);textures.set(id,img)
  if(manifest[id]){
    const hash=crypto.createHash('sha256').update(bytes).digest('hex')
    assert(!hashes.has(hash),id+' duplicated');hashes.add(hash)
    const canvas=createCanvas(img.width,img.height),g=canvas.getContext('2d')
    g.drawImage(img,0,0)
    const data=g.getImageData(0,0,img.width,img.height).data
    let solid=0,clear=0
    for(let k=3;k<data.length;k+=4){if(data[k]>160)solid++;if(data[k]<5)clear++}
    assert(solid>100&&clear>25&&solid+clear<=img.width*img.height,id+' invalid alpha')
  }
}
assert.equal(hashes.size,Object.keys(manifest).filter(id=>!require('./arte-fora.cjs').test(id)).length);assert.ok(hashes.size>=24)
// Etapas de obra e de desmontagem: castelo, muralha e farol têm ilustração própria; os demais saem do catálogo.
const catalogo=JSON.parse(vm.runInNewContext(fs.readFileSync('catalogo-arte.js','utf8')+'\nJSON.stringify(CATALOGO_ARTE)')),obraId=(i,k)=>catalogo[i]?catalogo[i].obra+k:'work_'+keys[i]+'_'+k,demoId=(i,k)=>catalogo[i]?catalogo[i].obra+(k===1?2:1):'demo_'+keys[i]+'_'+k
const c=vm.createContext({vozAlguem(){},console,structuredClone,textures,createCanvas,assert,URL:{revokeObjectURL(){}}})
vm.runInContext(
 fs.readFileSync('core.js','utf8')+'\n'+
 'const document={createElement:()=>createCanvas(8,8)};let s=pioneerWorld(0),progress=0,time=0,low=false,z=1,dpr=1,world=0,g,renderedArt=new Set(),cityItems=[],hitSprites=[],masks=new Map(),motionStats={workers:0,carts:0};const sat=x=>Math.max(0,Math.min(1,x));const workFraction=()=>progress;const screen=(x,y)=>[x,y];const onCamera=()=>true;\n'+
 fs.readFileSync('arquitetura-geom.js','utf8')+fs.readFileSync('catalogo-arte.js','utf8')+
 // Lote de 2×2 com o centro em (160,206): mesma conta do jogo (artBox).
 'const artBox=(id)=>{const m=ARQ[id];return [160+m[2]+m[0]/2,166+m[3]+m[1],m[0]]};'+
 fs.readFileSync('castelo-arte.js','utf8')+between(sprites,'const beaconNames','// Contextual assets')+
 between(sprites,'const constructionKeys','function portrait(')+
 between(sprites,'const worldMipCache','function banner(')+
 between(art,'function poly(','function at(')+
 between(ambience,'function spriteActor(','// Original hand-authored sprite sequences.')+
 between(ambience,'const hammerEnds=','function villageMotion(')+
 `
 function drawWork(i,l,p,clock,eco,w=225,demolition=false){
   s.levels[i]=l;progress=p;time=clock;low=eco;z=1
   const canvas=createCanvas(320,290);g=canvas.getContext('2d')
   g.fillStyle='#34482a';g.fillRect(0,0,320,290)
   const groundTex=textures.get('realm_ground')
   g.globalAlpha=.64;g.drawImage(groundTex,0,0,320,290);g.globalAlpha=1
   const j={i,kind:'build',start:0,end:100000,demolition},id=constructionStage(j,l),x=160,y=249
   place(id,x,y,w);constructionEquipment(j,l,x,y,w)
   const actors=[];animateConstruction(j,x,y,w,actors)
   for(const a of actors.sort((a,b)=>a.y-b.y))spriteActor(a.id,a.x,a.y,a.width,a.mirror,a.offset,a.frame)
   return {canvas,id,actors,phase:constructionPhase(j)}
 }
 `,c)
const run=x=>vm.runInContext(x,c)
let n=0
for(let i=0;i<16;i++){
  for(const l of [0,1,2,9,19,39]){
    for(let k=0;k<4;k++){
      const p=[.12,.4,.73,.95][k],r=run(`drawWork(${i},${l},${p},700,false)`)
      assert.equal(r.phase,k)
      assert.equal(r.id,l===0&&k!==3?obraId(i,k+1):run(`site(${i},${Math.min(40,l===0?1:l+(k>=2?1:0))})`))
      for(const a of r.actors)assert.ok(textures.has(a.id)&&[a.x,a.y,a.width].every(Number.isFinite)&&a.width>0)
      assert.ok(r.actors.some(a=>/^motion_(hammer|pickcarry)$/.test(a.id)))
      const eco=run(`drawWork(${i},${l},${p},700,true)`)
      assert.equal(eco.actors.length,1)
      n+=2
    }
  }
  // Every worksite really alternates tool poses at different times.
  const frames=new Set()
  for(let t=0;t<1500;t+=32){const r=run(`drawWork(${i},2,.4,${t},false)`);for(const a of r.actors)if(/^motion_(hammer|pickcarry)$/.test(a.id)&&a.frame<8)frames.add(String(a.frame))}
  assert.ok(['0','1','2','3'].every(p=>frames.has(p)),keys[i])
}
assert.equal(run('constructionPhase({})'),1) // last draw at .4
for(const [p,k] of [[0,0],[.2399,0],[.24,1],[.5699,1],[.57,2],[.8799,2],[.88,3],[1,3]]){
  assert.equal(run(`progress=${p};constructionPhase({})`),k)
}
// The actual rope/load moves, and is frozen in reduced-motion mode.
const digest=r=>crypto.createHash('sha256').update(r.canvas.toBuffer('image/png')).digest('hex')
assert.notEqual(digest(run('drawWork(0,2,.45,100,false)')),digest(run('drawWork(0,2,.45,1200,false)')))
assert.equal(digest(run('drawWork(0,2,.45,100,true)')),digest(run('drawWork(0,2,.45,1200,true)')))
// Contact sheet from the runtime selectors, with the final existing architecture.
const names=run('names'),W=1264,rowH=220,H=110+16*rowH
const sheet=createCanvas(W,H),ctx=sheet.getContext('2d')
ctx.fillStyle='#152a29';ctx.fillRect(0,0,W,H)
ctx.fillStyle='#edce90';ctx.font='bold 30px Georgia';ctx.fillText('COROAS DE FERRO · CANTEIROS DE OBRAS',22,42)
ctx.fillStyle='#dfe1d2';ctx.font='16px sans-serif';ctx.fillText('16 construções · 48 artes de obra · arquitetura final preservada',22,68)
for(let k=0;k<4;k++){ctx.font='bold 17px sans-serif';ctx.fillStyle='#edce90';ctx.textAlign='center';ctx.fillText(['Fundação','Estrutura','Acabamento','Edifício concluído'][k],158+k*316,100)}
for(let i=0;i<16;i++){
  const top=110+i*rowH
  for(let k=0;k<4;k++){
    const result=run(`drawWork(${i},0,${[.12,.4,.73,.95][k]},700,false,${i===13?148:220})`)
    if(k===3){
      const canvas=result.canvas,g=canvas.getContext('2d');g.fillStyle='#34482a';g.fillRect(0,0,320,290);g.globalAlpha=.64;g.drawImage(textures.get('realm_ground'),0,0,320,290);g.globalAlpha=1
      const tex=textures.get(result.id),w=i===13?148:220,h=w*tex.height/tex.width
      g.drawImage(tex,160-w/2,249-h,w,h)
    }
    ctx.fillStyle='#233f37';ctx.fillRect(5+k*316,top+3,306,rowH-5)
    ctx.drawImage(result.canvas,48+k*316,top+24,220,199)
  }
  ctx.textAlign='left';ctx.font='bold 15px sans-serif';ctx.fillStyle='#f4e5c1';ctx.fillText(names[i],12,top+20)
}
fs.writeFileSync('Construcoes-0.32.0.png',sheet.toBuffer('image/png'))
// All sixteen original identities have independent demolition sprites, including
// the protected castle plate (preview only); high-era upgrades keep their art.
const demol=createCanvas(W,H),dg=demol.getContext('2d')
dg.fillStyle='#152a29';dg.fillRect(0,0,W,H);dg.fillStyle='#edce90';dg.font='bold 29px Georgia';dg.fillText('COROAS DE FERRO · DESMONTAGEM',22,42)
dg.fillStyle='#dfe1d2';dg.font='16px sans-serif';dg.fillText('Catálogo artístico · castelo e último nível essencial protegidos no jogo',22,69)
for(let k=0;k<4;k++){dg.font='bold 17px sans-serif';dg.fillStyle='#edce90';dg.textAlign='center';dg.fillText(['Preparação','Desmontagem','Entulho','Limpeza'][k],158+k*316,100)}
let demos=0
for(let i=0;i<16;i++){
  const top=110+i*rowH
  for(let k=0;k<4;k++){
    const result=run(`drawWork(${i},1,${[.12,.4,.73,.95][k]},700,false,${i===13?148:220},true)`)
    assert.equal(result.id,k===0?run(`site(${i},1)`):k===3?'workfx_ground':demoId(i,k))
    for(const l of [1,2,20,40])for(const eco of [false,true]){
      const r=run(`drawWork(${i},${l},${[.12,.4,.73,.95][k]},700,${eco},210,true)`)
      assert.ok(r.actors.every(a=>textures.has(a.id)&&[a.x,a.y,a.width].every(Number.isFinite)))
      if(eco)assert.equal(r.actors.length,1)
      if(l>1&&k>=2)assert.equal(r.id,run(`site(${i},${l-1})`))
      demos++
    }
    dg.fillStyle='#233f37';dg.fillRect(5+k*316,top+3,306,rowH-5)
    dg.drawImage(result.canvas,48+k*316,top+24,220,199)
  }
  dg.textAlign='left';dg.font='bold 15px sans-serif';dg.fillStyle='#f4e5c1';dg.fillText(names[i],12,top+20)
}
fs.writeFileSync('Demolicoes-0.32.0.png',demol.toBuffer('image/png'))
console.log(demos+' demolition render cases including reduced motion')
// Draw a short actual animation preview, using the same runtime functions.
// ffmpeg reads a stream of PNG images; no separate generated animation media.
if(process.argv.includes('--video')){
  const {spawn}=require('node:child_process')
  const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart','-crf','20','Obras-Animadas-0.32.0.mp4'],{stdio:['pipe','ignore','inherit']})
  const finished=new Promise((resolve,reject)=>{ff.once('exit',code=>code===0?resolve():reject(Error('ffmpeg '+code)));ff.once('error',reject)})
  const ids=[0,10,6,13]
  for(let frame=0;frame<240;frame++){
    const c=createCanvas(640,650),g=c.getContext('2d')
    g.fillStyle='#172d2b';g.fillRect(0,0,640,650);g.fillStyle='#edd2a0';g.font='bold 23px Georgia';g.fillText('Coroas de Ferro — obras em movimento',15,28)
    const stage=Math.min(3,Math.floor(frame/60)),p=[.12,.40,.73,.95][stage]
    g.fillStyle='#f8efdb';g.font='15px sans-serif';g.fillText(['Preparação','Estrutura / desmontagem','Acabamento / entulho','Finalização'][stage],15,51)
    for(let k=0;k<4;k++){
      const i=ids[k],r=run(`drawWork(${i},${k%2?1:i===0?2:0},${p},${frame*1000/30},false,${i===13?145:220},${k%2===1})`)
      const x=k%2*320,y=60+Math.floor(k/2)*290
      g.drawImage(r.canvas,x,y);g.font='bold 16px sans-serif';g.fillStyle='#ffefca';g.fillText(names[i]+(k%2?' · Demolir':' · Construir'),x+8,y+19)
    }
    if(!ff.stdin.write(c.toBuffer('image/png')))await new Promise(r=>ff.stdin.once('drain',r))
  }
  ff.stdin.end();await finished
}
console.log(n+' construction render cases incl. mobile reduced motion, unique alpha-safe WebP assets, all 16 phase/era selectors, moving and frozen animation, preview verified')
})().catch(e=>{console.error(e);process.exit(1)})

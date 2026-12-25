const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),assert=require('assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']})
 try{
 const all=[]
 for(const file of process.argv.slice(2)){
  const page=await browser.newPage({viewport:{width:412,height:915},deviceScaleFactor:2,isMobile:true,hasTouch:true})
  const errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.goto('file://'+path.resolve(file),{waitUntil:'load',timeout:60000})
  await page.waitForFunction(()=>artReady&&!!s,{timeout:60000})
  const result=await page.evaluate(async()=>{
   const raf=()=>new Promise(requestAnimationFrame),sleep=ms=>new Promise(r=>setTimeout(r,ms))
   switchMap(0);const now=s.t
   s.levels[0]=3;s.levels[1]=1;s.levels[5]=1
   s.jobs=[{id:200,kind:'build',i:0,start:now-40000,end:now+60000},{id:201,kind:'build',i:1,start:now-40000,end:now+60000},{id:202,kind:'build',i:5,start:now-40000,end:now+60000}]
   ensureLayout(s)
   const points=s.jobs.map(j=>buildingPosition(s,j.i))
   cams[0]=[points.reduce((a,p)=>a+p[0],0)/3,points.reduce((a,p)=>a+p[1],0)/3-45,2]
   cacheKey='';cinematicLight=false;weatherEnabled=false;hud()
   const report=[]
   for(const eco of [false,true]){
    low=eco;await sleep(400);const t0=performance.now(),f0=sceneFrames,p0=scenePaintMs
    let last=await raf(),frames=[],peak=0
    for(let i=0;i<90;i++){let t=await raf();frames.push(t-last);last=t;peak=Math.max(peak,motionStats.workDust||0)}
    const elapsed=performance.now()-t0
    report.push({eco,draws:sceneFrames-f0,elapsedMs:Math.round(elapsed),paintMs:+((scenePaintMs-p0)/Math.max(1,sceneFrames-f0)).toFixed(3),rafP95:frames.sort((a,b)=>a-b)[85],workDustPeak:peak,visibleBuilds:motionStats.build})
   }
   low=false;await sleep(250)
   return {report,canvas:[cv.width,cv.height],assets:textures.size,workers:motionStats.workers}
  })
  assert.equal(errors.length,0,errors.join('\n'));assert(result.report[0].visibleBuilds>=1)
  if(file.includes('Coroas-de-Ferro.html')){assert(result.report[0].workDustPeak>0);await page.screenshot({path:'Cidade-Fumaca-0.28.0.png'})}
  all.push({file,result,errors});await page.close()
 }
 console.log(JSON.stringify(all,null,2))
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})

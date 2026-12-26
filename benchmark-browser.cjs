const {chromium}=require('playwright'),path=require('node:path'),fs=require('node:fs');
(async()=>{
 const file=path.resolve(process.argv[2]||'Coroas-de-Ferro.html');
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const page=await browser.newPage({viewport:{width:412,height:915},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('file://'+file,{waitUntil:'load',timeout:60000});
 await page.waitForFunction(()=>artReady&&!!s,{timeout:60000});
 const result=await page.evaluate(async()=>{
   const raf=()=>new Promise(requestAnimationFrame),sleep=ms=>new Promise(r=>setTimeout(r,ms));
   switchMap(1);cams[1]=[...project([359,380]),.48];hud();
   await sleep(400);
   const samples=[];
   async function measure(name,n,action){
     await sleep(250);const start=performance.now(),st=scenePaintMs,f=sceneFrames,frames=[];let last=await raf();
     for(let i=0;i<n;i++){action(i);const t=await raf();frames.push(t-last);last=t}
     const sorted=frames.slice().sort((a,b)=>a-b); const elapsed=performance.now()-start;
     samples.push({name,elapsedMs:Math.round(elapsed),rafMeanMs:+(frames.reduce((a,b)=>a+b,0)/n).toFixed(2),p95Ms:sorted[Math.floor(n*.95)],draws:sceneFrames-f,drawingMs:+(scenePaintMs-st).toFixed(2),paintMeanMs:+((scenePaintMs-st)/Math.max(1,sceneFrames-f)).toFixed(2),diagnostics:typeof realmMetrics==='object'?{...realmMetrics}:null});
   }
   await measure('pan-near',48,i=>zoom(W/2,H/2,1,4,2));
   await measure('pinch',36,i=>zoom(W/2,H/2,i<18?.95:1/.95));
   focusCapital();await sleep(350);
   await measure('pan-capital',36,i=>zoom(W/2,H/2,1,3,1));
   focusRealm();await sleep(350);
   await measure('overview',36,i=>zoom(W/2,H/2,1,2,1));
   cams[1]=[...project([359,380]),.48];hud();await sleep(300);
   return {samples,world,size,art:renderedArt.size,canvas:[cv.width,cv.height],version:document.title,body:document.querySelector('#settlement').textContent}
 });
 if(process.argv[3])await page.screenshot({path:process.argv[3]});
 console.log(JSON.stringify({file,result,errors},null,2));
 await browser.close();if(errors.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)})

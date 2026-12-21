from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pl:
 b=pl.chromium.launch(executable_path=os.getenv('CHROME','../sdk/chrome-headless-shell-linux64/chrome-headless-shell'),args=['--no-sandbox','--enable-precise-memory-info'])
 p=b.new_page(viewport={'width':412,'height':915},device_scale_factor=2,offline=True)
 errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
 p.goto(Path('Coroas-de-Ferro.html').absolute().as_uri())
 p.wait_for_function('artReady&&s&&hitLabels.length>0')
 p.evaluate("gateway.obterEstado=async()=>s;s.levels=names.map(()=>5);s.army=[60,20,40,20];delete s.layout;ensureLayout(s);s.v++;cams[0]=[-20,0,1];hud();cacheKey=''")
 p.wait_for_timeout(400)
 for mode in [False,True]:
  p.evaluate('(mode)=>{low=mode;sceneBirth=performance.now()-175000}',mode)
  p.wait_for_timeout(250)
  r=p.evaluate("""async()=>{const begin=performance.now(),frames=sceneFrames,paint=scenePaintMs;await new Promise(r=>setTimeout(r,2400));const elapsed=performance.now()-begin,c=sceneFrames-frames;return {elapsed,frames:c,fps:Math.round(c*1000/elapsed*10)/10,cpuMs:Math.round((scenePaintMs-paint)/Math.max(1,c)*100)/100,motion:{...motionStats}}}""")
  assert not errs,errs
  print('Reduced motion' if mode else 'Full effects',r)

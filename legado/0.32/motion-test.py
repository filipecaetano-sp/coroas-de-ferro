from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pl:
 b=pl.chromium.launch(executable_path=os.getenv('CHROME','../sdk/chrome-headless-shell-linux64/chrome-headless-shell'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':412,'height':915},has_touch=True,offline=True)
 errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
 p.goto(Path('Coroas-de-Ferro.html').absolute().as_uri())
 p.wait_for_function('artReady&&s&&hitLabels.length>0')
 assert p.evaluate('["lenhador","operario","agricultor","carroca"].every(k=>textures.has(k))')
 # Populate a disposable city to exercise scenic scripts without waiting for days.
 p.evaluate("""()=>{gateway.obterEstado=async()=>s;s.levels=[3,2,2,1,1,2,1,1,1,1,1,0,2,1,1,1];s.army=[23,8,5,0];delete s.layout;ensureLayout(s);s.r=[300,500,300,30];s.v++;s.taken=true;s.trained=30;s.won=true;s.returned=true;cams[0]=[0,0,1];hud();cacheKey=''}""")
 p.wait_for_timeout(350)
 assert p.evaluate('villageRoutes.size>=7')
 assert p.evaluate('motionStats.workers>1&&motionStats.smoke>0'),p.evaluate('motionStats')
 p.screenshot(path='VilaViva.png')
 # Actual time-driven construction visual and completion.
 p.evaluate("""()=>{const i=11;s.layout[i]=suggestParcel(s,i);s.jobs.push({id:999,kind:'build',q:'build',i,start:s.t-10000,end:s.t+10000,cost:[0,0,0,0]});s.v++;hud();cacheKey='';const [x,y]=buildingPosition(s,i);cams[0]=[x,y-35,1.45]}""")
 p.wait_for_timeout(280)
 assert p.evaluate('motionStats.build>0 && workFraction(s.jobs.find(j=>j.id===999))>.4')
 p.screenshot(path='ObraAnimada.png')
 p.evaluate("""()=>{const prior=structuredClone(s);s.levels[11]=1;s.jobs=[];newVisualEvent(prior,s);cacheKey='';hud()}""")
 p.wait_for_timeout(300)
 assert p.evaluate('motionStats.bursts>0')
 # River flow uses classified pixels, then visual lighting and rain.
 p.evaluate('cams[0]=[370,0,1.3];sceneBirth=performance.now()-175000')
 p.wait_for_timeout(300)
 assert p.evaluate('motionStats.water>0&&motionStats.rain>0'),p.evaluate('motionStats')
 p.screenshot(path='Chuva.png')
 p.evaluate('cams[0]=[0,0,1];sceneBirth=performance.now()-130000')
 p.wait_for_timeout(200)
 p.screenshot(path='Anoitecer.png')
 p.evaluate('low=true')
 p.wait_for_timeout(180)
 assert p.evaluate('motionStats.rain===0&&motionStats.water===0&&motionStats.smoke===0&&phaseLight()===0')
 assert not errs,errs
 print('Animated villagers, carts, smoke, routes, construction, completion, water, lighting, weather, reduced motion OK',p.evaluate('motionStats'))

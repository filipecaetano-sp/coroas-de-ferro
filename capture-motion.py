"""Capture a short, clearly simulated visual demonstration of the current build."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import tempfile,subprocess,os,time
with tempfile.TemporaryDirectory() as directory, sync_playwright() as pl:
 b=pl.chromium.launch(executable_path=os.getenv('CHROME','../sdk/chrome-headless-shell-linux64/chrome-headless-shell'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':480,'height':900},offline=True)
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(Path('Coroas-de-Ferro.html').absolute().as_uri())
 p.wait_for_function('artReady&&s&&hitLabels.length>0')
 p.evaluate("""()=>{gateway.obterEstado=async()=>s;s.levels=[3,2,2,1,1,2,1,1,1,1,1,0,2,1,1,1];s.army=[23,8,5,0];delete s.layout;ensureLayout(s);s.r=[300,500,300,30];s.v++;s.taken=true;s.trained=30;s.won=true;s.returned=true;cams[0]=[-20,0,1.38];hud();cacheKey=''}""")
 p.wait_for_timeout(300)
 # Real frame capture from the browser, at three camera positions.
 for n in range(120):
  if n==42:
   p.evaluate("""()=>{const i=11;s.layout[i]=suggestParcel(s,i);s.jobs.push({id:999,kind:'build',q:'build',i,start:s.t-10000,end:s.t+10000,cost:[0,0,0,0]});s.v++;hud();cacheKey='';const [x,y]=buildingPosition(s,i);cams[0]=[x,y-30,1.85]}""")
  if 42<=n<80:p.evaluate('(f)=>{const j=s.jobs[0];j.start=s.t-f*20000;j.end=j.start+20000}',.35+(n-42)*.012)
  if n==80:
   p.evaluate("""()=>{const prior=structuredClone(s);s.levels[11]=1;s.jobs=[];newVisualEvent(prior,s);cacheKey='';hud();cams[0]=[110,0,1.15];sceneBirth=performance.now()-175000}""")
  p.wait_for_timeout(36)
  p.screenshot(path=f'{directory}/{n:04}.png',animations='allow')
 assert not errors,errors
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-framerate','15','-i',directory+'/%04d.png','-c:v','libx264','-pix_fmt','yuv420p','-crf','21','-movflags','+faststart','Coroas-de-Ferro-Movimento.mp4'],check=True)
 print('Video renderizado')

from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pl:
 b=pl.chromium.launch(executable_path=os.getenv('CHROME','../sdk/chrome-headless-shell-linux64/chrome-headless-shell'),args=['--no-sandbox'])
 w=int(os.getenv('VIEW_WIDTH','412'))
 p=b.new_page(viewport={'width':w,'height':round(w*2.22)},device_scale_factor=2,has_touch=True,offline=True)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(Path('Coroas-de-Ferro.html').absolute().as_uri())
 p.wait_for_function('artReady&&hitLabels.length>0',timeout=5000)
 p.evaluate('gateway.obterEstado=async()=>s;s.levels=names.map(()=>5);s.army=[40,30,20,10];delete s.layout;ensureLayout(s);s.v++;s.taken=true;s.trained=30;s.won=true;s.returned=true;cams[0]=[-55,0,1];hud()')
 p.wait_for_timeout(300)
 assert p.evaluate('validLayout(s)')
 if w==412:p.screenshot(path='Cidadela.png')
 for i in range(16):
  p.evaluate('(i)=>{const [x,y]=buildingPosition(s,i);cams[0]=[x,y,1.45];closeAll()}',i)
  p.wait_for_timeout(100)
  target=p.evaluate('(i)=>screen(...(()=>{let [x,y]=buildingPosition(s,i);return [x,y+10]})())',i)
  p.touchscreen.tap(*target);p.wait_for_timeout(80)
  assert p.evaluate('panel&&panel()[0]') and p.evaluate('panel()[0]').startswith(p.evaluate('(i)=>names[i]',i)),(i,target,p.evaluate('panel&&panel()[0]'))
 p.evaluate('closeAll();construction()')
 assert p.locator('.constructionCard').count()==16
 assert not errors,errors
 print(w,'16 lotes em cidade avançada, catálogo e toques OK')

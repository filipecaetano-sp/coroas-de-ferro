from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pl:
 b=pl.chromium.launch(executable_path=__import__('os').getenv('CHROME','../sdk/chrome-headless-shell-linux64/chrome-headless-shell'),args=['--no-sandbox'])
 for w,h in [(360,800),(412,915),(1366,768),(2560,1440)]:
  c=b.new_context(viewport={'width':w,'height':h},has_touch=w<600,offline=True)
  p=c.new_page()
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(Path('Coroas-de-Ferro.html').absolute().as_uri()+'?sem-intro')
  p.wait_for_function('artReady && hitLabels.length>0')
  print(w,errors[:2],flush=True)
  p.screenshot(path=f'Cidade{w}.png')
  if errors:break
  if w==360:
   p.evaluate('switchMap(1)')
   p.wait_for_timeout(350)
   p.screenshot(path='Reino.png')
  c.close()

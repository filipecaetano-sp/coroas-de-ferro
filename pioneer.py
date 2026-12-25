import os
from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pl:
 b=pl.chromium.launch(executable_path=os.getenv('CHROME','../sdk/chrome-headless-shell-linux64/chrome-headless-shell'),args=['--no-sandbox'])
 c=b.new_context(viewport={'width':360,'height':800},has_touch=True,offline=True)
 p=c.new_page();errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.set_default_timeout(3500)
 p.add_init_script('const now=Date.now;Date.now=()=>now()+Number(localStorage.diff||0)')
 p.goto(Path('Coroas-de-Ferro.html').absolute().as_uri()+'?sem-intro')
 p.wait_for_function('artReady && s && hitLabels.length===1')
 def tap(l):
  p.locator(l).first.tap();p.wait_for_timeout(220);assert not errors,errors
 def tick(n):
  p.evaluate('(n)=>{localStorage.diff=Number(localStorage.diff||0)+n*1000;return gateway.obterEstado()}',n)
  p.wait_for_timeout(200)
 def build(i,n):
  tap('#mission');tap('aside .go')
  if p.evaluate('!!placement'):tap('#confirmPlace')
  assert p.evaluate('s.jobs.some(j=>j.i==='+str(i)+')'),p.evaluate('s.r')
  tick(n+1)
  assert p.evaluate('s.levels['+str(i)+']>0')
 assert p.evaluate("s.pioneer && sum(s.levels)===1 && sum(s.army)===0")
 tap('.buildMenu');tap('aside button:has-text("×")')
 build(1,20)
 tap('#mission');tap('aside .go')
 build(5,60)
 tap('#region button')
 build(6,120)
 tap('#region button')
 tap('.book')
 for _ in range(4):tap('aside .go')
 tap('aside button:has-text("×")')
 build(12,300)
 p.screenshot(path="Aldeia.png")
 tap('#mission');tap('aside .go')
 p.reload();p.wait_for_selector('#mission');tick(901)
 assert p.evaluate('s.levels[0]===2')
 p.screenshot(path='Fortim.png')
 for old in [True,False]:
  tap('header button:last-child')
  tap('aside button:has-text("'+('campanha anterior' if old else 'Voltar ao Vale')+'")')
  p.wait_for_function('artReady && s && '+('!s.pioneer' if old else 's.pioneer'))
 assert p.evaluate('s.levels[0]===2') and not errors,errors
 print('Campanha, obras offline, recompensas e alternância OK')

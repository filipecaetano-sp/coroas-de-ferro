from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pl:
 b=pl.chromium.launch(executable_path=os.getenv('CHROME','../sdk/chrome-headless-shell-linux64/chrome-headless-shell'),args=['--no-sandbox'])
 p=b.new_page(viewport={'width':412,'height':915},device_scale_factor=2,has_touch=True,offline=True)
 errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
 p.goto(Path('Coroas-de-Ferro.html').absolute().as_uri())
 p.wait_for_function('artReady&&s&&hitLabels.length>0')
 assert p.evaluate("[...Array(20)].every((_,i)=>eraIndex(i+1)===Math.floor(i/2))")
 assert p.evaluate("names.every((_,i)=>site(i,1)===site(i,2)&&site(i,3)===site(i,4)&&site(i,1)!==site(i,3)&&site(i,3)!==site(i,5)&&[1,2,3,4,5].every(l=>textures.has(site(i,l))))")
 # Test mixed-era rendering, including a level-1 hospital within a level-5 city.
 p.evaluate("()=>{gateway.obterEstado=async()=>s;s.levels=names.map((_,i)=>i===0?5:i===3?3:1+i%5);delete s.layout;ensureLayout(s);s.v++;cams[0]=[-55,0,1];hud()}")
 p.wait_for_timeout(300)
 assert p.evaluate("validLayout(s)&&hitSprites.every(a=>textures.has(a[4]))")
 p.evaluate("buildingUI(3)")
 p.wait_for_timeout(150)
 assert 'Fundações de pedra' in p.locator('aside').inner_text()
 p.evaluate("closeAll();s.levels[3]=2;s.v++;buildingUI(3)")
 p.wait_for_timeout(150)
 assert 'Próxima arquitetura' in p.locator('aside').inner_text()
 assert 'Fundações de pedra' in p.locator('aside').inner_text()
 p.evaluate("closeAll();s.levels[3]=3;s.v++;buildingUI(3)")
 p.wait_for_timeout(150)
 assert 'Próxima arquitetura' not in p.locator('aside').inner_text()
 assert not errs,errs
 print('16 estruturas × 5 níveis, regra 1–2 / 3–4 / 5–6, 10 eras futuras e prévia de evolução OK')

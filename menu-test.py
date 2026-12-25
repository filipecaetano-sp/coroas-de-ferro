"""Exercise the new UI across phone, desktop, landscape and reduced motion."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pl:
 b=pl.chromium.launch(executable_path=os.getenv('CHROME','../sdk/chrome-headless-shell-linux64/chrome-headless-shell'),args=['--no-sandbox'])
 for w,h in [(320,640),(360,800),(412,915),(740,400),(1366,768)]:
  p=b.new_page(viewport={'width':w,'height':h},has_touch=w<850,offline=True,device_scale_factor=1)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(Path('Coroas-de-Ferro.html').absolute().as_uri()+'?sem-intro')
  p.wait_for_function('artReady&&s&&hitLabels.length>0')
  assert p.evaluate('''()=>{let r=[...document.querySelectorAll('footer>button:not(#mission,.book)')].map(x=>x.getBoundingClientRect()); return r.length===5&&Math.max(...r.map(x=>x.y))-Math.min(...r.map(x=>x.y))<5&&r.every(x=>x.width>=40&&x.x>=-1&&x.right<=innerWidth+1)&&document.querySelector('#mission').getBoundingClientRect().bottom<=r[0].top+4}'''),'footer '+str(w)
  assert 'radial-gradient' in p.locator('#switch').evaluate('(e)=>getComputedStyle(e).backgroundImage')
  for name,op in [('Construcoes','construction()'),('Serraria','buildingUI(1)'),('Deposito','resources()'),('Exercito','army()'),('Missoes','missionList()'),('Inventario','bag()'),('DetalheItem',"itemDetails('supplies')"),('Alianca','alliance()'),('Correio','mail()'),('Ajustes','settings()'),('Mapa','searchMap()'),('Comandantes','officersUI()'),('Territorios','landUI()')]:
   p.evaluate('closeAll();'+op);p.wait_for_timeout(360)
   assert p.locator('#menuTitle').is_visible(),(w,name)
   assert p.evaluate('''()=>{let e=document.querySelector('aside'),r=e.getBoundingClientRect(); return e.scrollWidth<=e.clientWidth+2&&r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1}'''),(w,name,'overflow')
   if name=='Construcoes':
    assert p.locator('.constructionCard').count()==16
    p.locator('.catalog-filters button[aria-label="Disponíveis"]').click()
    assert p.locator('.constructionCard.available').count()==1
    p.locator('.catalog-filters button[aria-label="Todas"]').click()
    assert p.locator('.constructionCard').count()==16
   if w==412 and name in ['Construcoes','Serraria','Deposito','Exercito','Missoes','DetalheItem','Alianca','Ajustes']:
    p.wait_for_timeout(400)
    p.screenshot(path='Menu-'+name+'.png')
   if name=='Ajustes':
    p.locator('button:has-text("Movimento reduzido")').click()
    assert p.evaluate('document.body.classList.contains("reduced-motion")')
    p.evaluate('closeAll();construction()')
    assert p.evaluate('aside.getAnimations().length===0')
    p.evaluate('closeAll();settings()')
    p.locator('button:has-text("Movimento reduzido")').click()
   p.keyboard.press('Escape')
   assert not p.evaluate('!!panel'),(w,name,'escape')
  # Focus remains within the accessible dialog and returns on close.
  p.locator('.buildMenu').click();p.keyboard.press('Tab')
  assert p.evaluate('aside.contains(document.activeElement)')
  p.keyboard.press('Escape')
  assert not p.locator('aside').is_visible()
  assert not errors,errors
  print(w,h,'13 menus, filtros, dimensões, foco e movimento reduzido OK',flush=True)
  p.close()
 b.close()

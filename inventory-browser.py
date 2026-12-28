import os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pl:
 b=pl.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox'])
 for width in [360,412,1366]:
  p=b.new_page(viewport={'width':width,'height':915 if width<600 else 850},device_scale_factor=2,has_touch=width<600,offline=True)
  p.set_default_timeout(5000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('dialog',lambda d:d.accept())
  p.goto(Path('Coroas-de-Ferro.html').absolute().as_uri()+'?sem-intro&laboratorio');p.wait_for_function('artReady&&s&&hitLabels.length>0')
  assert p.evaluate("itemCatalog.every(d=>textures.has('item_'+d.id))")
  p.evaluate('bag()');assert p.locator('.itemCard').count()==1
  p.locator('.itemCard').click();p.locator('aside .go').click()
  p.wait_for_function("itemCount(s,'supplies')===0&&itemCount(s,'wood100')===1")
  p.evaluate("closeAll();bag();inventoryOwned=false;render()")
  assert p.locator('.itemCard').count()==32
  if width==412:
   p.wait_for_timeout(300);p.screenshot(path='Inventario.png')
  p.evaluate("closeAll();bag();itemDetails('wood100')")
  p.locator('aside .go').click();p.wait_for_function("itemCount(s,'wood100')===0&&s.r[0]===300")
  assert not p.evaluate('gateway.adminAllowed()')
  p.evaluate('closeAll();settings();ownerAccess()');p.wait_for_selector('#adminForm')
  assert p.locator('#ownerKey').count()==0
  assert p.evaluate('gateway.adminAllowed()')
  p.evaluate("adminTab='edit';render()")
  p.locator('#adminOperation').select_option('item');p.locator('#adminIndex').select_option('royal');p.locator('#adminValue').fill('5')
  p.locator('aside .go').click();p.wait_for_function("itemCount(s,'royal')===5&&adminView.audit.length===1")
  p.evaluate("adminTab='overview';render()")
  if width==412:
   p.evaluate("aside.scrollTop=0");p.wait_for_timeout(300);p.screenshot(path='Administracao-024.png')
  p.evaluate("adminTab='map';render()")
  p.locator('aside .go').click()
  p.wait_for_function('previewCastles().length===1&&syncCastleRoads().length===1')
  if width==412:
   p.wait_for_timeout(350);p.screenshot(path='Castelo-Automatico-024.png')
  p.evaluate("previewCastles().splice(0);savePreviewCastles()")

  p.evaluate("ownerLock()");p.wait_for_function('!gateway.adminAllowed()')
  result=p.evaluate("""async()=>{const v=s.v;return (await gateway.enviarComando({type:'admin',payload:{target:0,action:'item',item:'royal',n:5},commandId:crypto.randomUUID(),worldId:'vale-01',expectedVersion:v})).r}""")
  assert result['error']=='FORBIDDEN' and p.evaluate("itemCount(s,'royal')===5")
  p.reload();p.wait_for_function('artReady&&s&&hitLabels.length>0');assert not p.evaluate('gateway.adminAllowed()');assert p.evaluate("itemCount(s,'royal')===5")
  assert not errors,errors
  print(width,'inventory, use, direct offline access, grant, automatic castle, lock, reload, unauthorized rejection OK',flush=True)
  p.close()

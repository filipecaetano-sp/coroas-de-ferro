from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pl:
 b=pl.chromium.launch(executable_path=__import__('os').getenv('CHROME','../sdk/chrome-headless-shell-linux64/chrome-headless-shell'),args=['--no-sandbox'])
 for w,h in [(360,800),(1366,768)]:
  c=b.new_context(viewport={'width':w,'height':h},has_touch=w<600,offline=True)
  p=c.new_page();errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.set_default_timeout(2500)
  p.add_init_script("const now=Date.now;Date.now=()=>now()+Number(localStorage.diff||0)")
  p.add_init_script("localStorage.classic='1'")
  p.goto(Path('Coroas-de-Ferro.html').absolute().as_uri()+'?sem-intro')
  p.wait_for_selector('#mission')
  def click(q):
   l=p.locator(q).first
   if w<600:l.tap()
   else:l.click()
   p.wait_for_timeout(115)
   assert not errors,errors
  def tick(n):
   p.evaluate('(n)=>{localStorage.diff=Number(localStorage.diff||0)+n*1000;return gateway.obterEstado()}',n)
  def questclick():click('#mission')
  def primary():
   click('aside .go')
   if p.evaluate('!!placement'):click('#confirmPlace')
  questclick();primary()
  p.reload();p.wait_for_selector('#mission');tick(9)
  questclick();primary();questclick();primary();tick(31)
  questclick();primary();tick(21)
  assert p.evaluate('s.army[0]')==30
  p.screenshot(path=f"Vila{w}.png")
  questclick();primary();primary()
  assert p.evaluate('s.army[0]')==0
  p.wait_for_timeout(250);p.screenshot(path=f"Marcha{w}.png")
  p.reload();p.wait_for_selector('#mission');tick(13)
  assert p.evaluate('s.won')
  click('footer button:has-text("Correio")');click('aside button:has-text("Vitória")')
  p.screenshot(path=f'Relatorio{w}.png')
  click('aside button:has-text("×")');tick(13)
  questclick();primary();tick(16);questclick();primary();tick(40)
  assert p.evaluate('s.army[0]===30&&s.healed>0&&!sum(s.hurt)')
  print('OK',w,p.evaluate('s.r'),errors,flush=True)
  c.close()

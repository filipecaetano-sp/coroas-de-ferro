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
 p.add_init_script("localStorage.classic='1'")
 p.goto(Path('Coroas-de-Ferro.html').absolute().as_uri()+'?sem-intro');p.wait_for_selector('#mission')
 def tap(l):
  p.locator(l).first.tap();p.wait_for_timeout(200);assert not errors,errors
 def action(name):tap('aside button:has-text("'+name+'")')
 def tick(n):p.evaluate('(n)=>{localStorage.diff=Number(localStorage.diff||0)+n*1000;return gateway.obterEstado()}',n)
 def snap(name):p.screenshot(path=name+'.png')
 tap('footer button:has-text("Aliança")');snap('Aliancas');action('Entrar em Lobos')
 tap('footer button:has-text("Aliança")');action('Pedir 10')
 assert p.evaluate('stationed(s,s).length===1')
 tap('footer button:has-text("Exército")');action('Classificação');action('Rui');snap('Rival')
 action('Preparar invasão');snap('Invasao')
 p.once('dialog',lambda d:d.dismiss());action('Confirmar invasão')
 assert p.evaluate('s.region.shield>s.t')
 p.once('dialog',lambda d:d.accept());action('Confirmar invasão')
 assert p.evaluate('s.region.shield===0&&s.army[0]===0')
 tick(7);p.wait_for_timeout(300);snap('Rota')
 p.reload();p.wait_for_selector('#mission');tick(15)
 assert p.evaluate("s.mail.some(m=>m.action==='raid')")
 tap('footer button:has-text("Correio")');tap('aside>button');snap('Combate')
 print('Regional OK',errors)

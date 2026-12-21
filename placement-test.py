from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pl:
 b=pl.chromium.launch(executable_path=os.getenv('CHROME','../sdk/chrome-headless-shell-linux64/chrome-headless-shell'),args=['--no-sandbox'])
 for w,h in [(412,915),(1366,768)]:
  ctx=b.new_context(viewport={'width':w,'height':h},has_touch=w<600,offline=True)
  p=ctx.new_page();errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(Path('Coroas-de-Ferro.html').absolute().as_uri())
  p.wait_for_function('artReady&&s&&hitLabels.length>0')
  def click(sel):
   l=p.locator(sel).first
   l.tap() if w<600 else l.click()
   p.wait_for_timeout(150)
  def pt(lot,n):
   return p.evaluate('([a,b,n])=>screen(...parcelPoint(a+n/2,b+n/2))',[*lot,n])
  def drag(a,b):
   if w<600:
    c=ctx.new_cdp_session(p)
    c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':a[0],'y':a[1]}]})
    for k in range(1,9):
     c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':a[0]+(b[0]-a[0])*k/8,'y':a[1]+(b[1]-a[1])*k/8}]})
    c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
   else:
    p.mouse.move(*a);p.mouse.down();p.mouse.move(*b,steps=8);p.mouse.up()
   p.wait_for_timeout(180)
  click('.buildMenu')
  if w<600:p.screenshot(path='Catalogo.png')
  click('aside button.constructionCard:has-text("Serraria")')
  click('aside .go')
  assert p.evaluate('placement.i===1&&parcelFit(s,1,placement.lot)')
  assert p.evaluate('s.r[0]===200&&!s.jobs.length')
  safe=p.evaluate('[...placement.lot]')
  a=pt(safe,2);invalid=pt(p.evaluate('s.layout[0]'),2)
  drag(a,invalid)
  assert p.locator('#confirmPlace').is_disabled()
  assert p.evaluate('!parcelFit(s,1,placement.lot)')
  if w<600:p.screenshot(path='GradeVermelha.png')
  drag(invalid,a)
  assert not p.locator('#confirmPlace').is_disabled()
  if w<600:p.screenshot(path='GradeVerde.png')
  click('#cancelPlace')
  assert p.evaluate('!placement&&s.r[0]===200&&!s.jobs.length')
  click('#mission');click('aside .go');click('#confirmPlace')
  assert p.evaluate('s.r[0]===155&&s.jobs.some(j=>j.i===1)&&!!s.layout[1]')
  selected=p.evaluate('s.layout[1]')
  p.reload();p.wait_for_function('artReady&&s&&hitLabels.length>0')
  assert p.evaluate('s.layout[1]')==selected
  p.evaluate('async()=>{let data=structuredClone(s);simulate(data,data.jobs[0].end+1);await gateway.run(null,data)}')
  p.wait_for_function('s.levels[1]===1')
  p.evaluate('buildingUI(1)')
  click('aside button:has-text("Mover construção")')
  assert p.evaluate('placement.move')
  alt=p.evaluate('(()=>{let old=s.layout[1];return Array.from({length:26},(_,u)=>Array.from({length:26},(_,v)=>[u,v])).flat().filter(p=>parcelFit(s,1,p)&&String(p)!==String(old)).sort((a,b)=>Math.hypot(a[0]-old[0],a[1]-old[1])-Math.hypot(b[0]-old[0],b[1]-old[1]))[0]})()')
  drag(pt(selected,2),pt(alt,2));click('#confirmPlace')
  assert p.evaluate('s.layout[1]')==alt
  assert not errors,errors
  print(w,'pointer, collision, cancel, confirm, reload, relocate OK')
  ctx.close()

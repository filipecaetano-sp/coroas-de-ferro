import os, subprocess,tempfile,time,urllib.request,urllib.error,json
from playwright.sync_api import sync_playwright
with tempfile.TemporaryDirectory() as d, sync_playwright() as pl:
 env=dict(os.environ,PORT='18177',REALM_DB=d+'/sandbox.sqlite')
 def boot():
  global server
  server=subprocess.Popen(['node','lab/server.cjs'],env=env,stdout=subprocess.PIPE,text=True)
  return [server.stdout.readline().strip().split()[-1] for i in range(2)]
 def stop():
  server.terminate();server.wait(timeout=4)
 links=boot()
 try:
  b=pl.chromium.launch(executable_path=os.getenv('CHROME','../sdk/chrome-headless-shell-linux64/chrome-headless-shell'),args=['--no-sandbox'])
  clients=[b.new_context(viewport={'width':412,'height':915}).new_page() for _ in links];errors=[]
  for p in clients:p.add_init_script('window.COROAS_SEM_INTRO=1')
  for p,url in zip(clients,links):
   p.on('pageerror',lambda e:errors.append(str(e)))
   p.goto(url);p.wait_for_timeout(500)
   print('Initial errors',errors,flush=True)
   p.wait_for_selector('#mission',timeout=4000)
   assert p.evaluate('gateway.ready && gateway.ws.readyState===1')
   assert p.evaluate('!s.bots.some(b=>b.r||b.army||b.mail||b.ledger)')
  a,bp=clients
  assert a.evaluate('home')==[348,380] and bp.evaluate('home')==[344,381]
  a.click('#mission');a.locator('aside .go').click();a.click('#confirmPlace')  # escolhe o lote sugerido
  a.wait_for_function('s.jobs.length===1')
  assert bp.evaluate('s.jobs.length===0 && s.r[1]===1500')
  for p in clients:
   p.evaluate("window.order=cmd('march',{p:[349,379],a:[10,0,0,0],action:'gather'})")
  for p in clients:
   p.evaluate("window.order");assert p.evaluate('s.army[0]===10')
  first=a.evaluate("({commandId:'repeat-01',type:'fav',payload:{p:[349,379]},worldId:'vale-01',expectedVersion:s.v})")
  receipt=a.evaluate('c=>gateway.enviarComando(c).then(x=>x.r)',first)
  stop();a.wait_for_timeout(1300);assert a.evaluate('!gateway.ready')
  assert boot()==links
  for p in clients:p.wait_for_function('gateway.ready',timeout=7000)
  assert a.evaluate('c=>gateway.enviarComando(c).then(x=>x.r)',first)==receipt
  assert a.evaluate('s.fav.length===1')
  assert bp.evaluate('s.fav.length===0')
  # Coleta com permanência: quem chega primeiro ocupa o bosque; o segundo encontra o ponto ocupado e volta sem carga.
  bp.wait_for_function('s.mail.length>=1',timeout=40000)
  a.wait_for_function("s.levels[1]===1&&s.mail.length>=2",timeout=80000);bp.wait_for_function('!s.jobs.length',timeout=30000)
  assert a.evaluate('s.r[0]===1620&&s.army[0]===20')
  assert bp.evaluate("s.mail.some(m=>m.title.includes('ocupado')) && s.r[0]===1500 && s.army[0]===20")
  bp.reload();bp.wait_for_function("gateway.ready&&s.cityName==='Altamar'")
  bp.evaluate("cityTarget([348,380])");bp.screenshot(path=__import__('tempfile').gettempdir()+'/DuasContas.png')
  assert not errors,errors
  print('Two sessions, shared resource, reboot and idempotency OK')
 finally:stop()

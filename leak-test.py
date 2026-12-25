# Sessão longa: abre e fecha telas centenas de vezes e mede memória, nós e ouvintes para achar vazamentos.
import pathlib,sys
from playwright.sync_api import sync_playwright
URL=(pathlib.Path(__file__).resolve().parent/'Coroas-de-Ferro.html').as_uri()+'?sem-intro'
TELAS=['construction','army','resources','goalsUI','economyUI','mail','settings','progressionUI','queueCenter','diplomacyUI','newsUI','landUI','bag','activityUI','nearby']
with sync_playwright() as pl:
 b=pl.chromium.launch(args=['--no-sandbox','--enable-precise-memory-info']);p=b.new_page(viewport={'width':412,'height':860});erros=[]
 p.on('pageerror',lambda x:erros.append(str(x)[:160]))
 p.add_init_script('(()=>{const si=setInterval,ci=clearInterval,v=new Set();window.setInterval=(...a)=>{const i=si(...a);v.add(i);return i};window.clearInterval=i=>{v.delete(i);ci(i)};window.intervalos=()=>v.size})()')
 p.goto(URL,timeout=90000);p.wait_for_function('typeof artReady!="undefined"&&artReady&&!!s',timeout=90000)
 cdp=p.context.new_cdp_session(p);cdp.send('Performance.enable')
 def medir():
  cdp.send('HeapProfiler.collectGarbage')
  m={x['name']:x['value'] for x in cdp.send('Performance.getMetrics')['metrics']}
  return {'heapMB':round(m['JSHeapUsedSize']/1048576,1),'nos':int(m['Nodes']),'ouvintes':int(m['JSEventListeners']),'intervalos':p.evaluate('intervalos()')}
 amostras=[]
 for volta in range(5):
  for k in range(8):
   for t in TELAS:p.evaluate(f'()=>{{closeAll();{t}()}}')
   for i in range(16):p.evaluate(f'()=>{{closeAll();buildingUI({i})}}')
   p.evaluate('()=>{closeAll()}');p.mouse.wheel(0,200 if k%2 else -200)
  p.wait_for_timeout(1500);amostras.append(medir());print('após',(volta+1)*8*(len(TELAS)+16),'telas',amostras[-1],flush=True)
 b.close()
a,z=amostras[1],amostras[-1]
ok=not erros and z['heapMB']<a['heapMB']*1.15+5 and z['nos']<a['nos']*1.2+200 and z['ouvintes']<a['ouvintes']*1.2+50 and z['intervalos']<=a['intervalos']+1
print('erros',erros[:3],'·','sem vazamento' if ok else 'POSSÍVEL VAZAMENTO')
sys.exit(0 if ok else 1)

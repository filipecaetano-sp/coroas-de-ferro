from playwright.sync_api import sync_playwright
import sys
import pathlib
URL=(pathlib.Path(__file__).resolve().parent/'Coroas-de-Ferro.html').as_uri()+'?sem-intro'
# Altera o estado e grava no MESMO passo: a atualização automática (550 ms) troca `s` entre dois passos.
def edit(js):return '()=>{'+js+';const copia=structuredClone(s);return gateway.db.then(db=>new Promise(r=>{const t=db.transaction("data","readwrite");t.objectStore("data").put(copia,"world");t.oncomplete=()=>r()}))}'
with sync_playwright() as pl:
 b=pl.chromium.launch(args=['--no-sandbox']);c=b.new_context(viewport={'width':412,'height':860},has_touch=True);p=c.new_page();e=[];fail=[]
 p.add_init_script('addEventListener("load",()=>{const o=gateway.enviarComando.bind(gateway);window.L=[];gateway.enviarComando=c=>o(c).then(v=>{L.push([c.type,v.r.error||"ok"]);return v})})')
 p.on('pageerror',lambda x:e.append(str(x)));p.on('console',lambda m:m.type=='error' and e.append(m.text))
 def load():
  p.goto(URL,timeout=90000)
  try:p.wait_for_function('typeof artReady!="undefined"&&artReady&&!!s',timeout=30000)
  except Exception:
   print('NAO CARREGOU',e[-5:],p.evaluate('()=>({a:artReady,s:typeof s,l:!!document.querySelector("#loading"),txt:document.body.innerText.slice(0,300)})'));raise SystemExit;p.wait_for_timeout(600);p.evaluate('()=>closeAll()')
 def finish():
  p.evaluate(edit('for(const j of s.jobs){j.start=s.t-2000;j.end=s.t+400}'));load();until('!s.jobs.length');p.evaluate('()=>closeAll()')
 def until(cond):
  try:p.wait_for_function(cond,timeout=15000);return True
  except Exception:return False
 def check(n,cond):
  if not cond:
   fail.append(n);print('DIAG',n,p.evaluate('()=>[window.L&&window.L.slice(-3),document.querySelector("#notice")?.textContent,s.jobs.map(j=>[j.i,j.kind,j.end-s.t]),placement&&[placement.i,placement.move],sending,placementBusy]'),flush=True)
 load()
 p.evaluate(edit('s.levels=names.map(()=>0);s.levels[0]=25;s.levels[12]=25;s.jobs=[];s.layout=undefined;delete s.cityLayoutRevision;ensureLayout(s);s.r=[5e7,5e7,5e7,5e7]'));load()
 for t in [5,1,16,3,2,4,6,7,8,9,10,11,14,15]:
  nm=p.evaluate(f'names[{t}]')
  print(nm,p.evaluate('()=>JSON.stringify([s.levels.slice(0,17),s.jobs.map(j=>[j.i,j.end-s.t])])'),len(fail),flush=True)
  if t==16:print(fail)
  p.evaluate(f'()=>buildAction({t})');p.wait_for_timeout(250)
  ok=p.evaluate('!!placement')
  if not ok:print('NAO ENTROU',nm,p.evaluate(f'()=>JSON.stringify([s.levels.slice(0,17),s.r,s.jobs.map(j=>[j.i,j.end-s.t]),plan(s,{t}).req,plan(s,{t}).cost,!!parcelPoint,suggestParcel(s,{t}),document.querySelector("#toast")?.textContent])'));raise SystemExit
  p.tap('#cancelPlace');check(nm+': cancelar',p.evaluate('!placement&&!document.body.classList.contains("placing")&&!s.jobs.length'))
  p.evaluate(f'()=>buildAction({t})');p.wait_for_timeout(250);p.tap('#confirmPlace');until(f'!placement&&s.jobs.some(j=>j.i==={t})')
  check(nm+': confirmar',p.evaluate(f'!placement&&s.jobs.some(j=>j.i==={t})'))
  finish();check(nm+': concluir e persistir',p.evaluate(f's.levels[{t}]===1'))
  p.evaluate(f'()=>cmd("build",{{i:{t}}})');until(f's.jobs.some(j=>j.i==={t})');check(nm+': melhorar',p.evaluate(f's.jobs.some(j=>j.i==={t})'))
  finish();check(nm+': nível 2',p.evaluate(f's.levels[{t}]===2'))
  r=p.evaluate(f'''()=>{{startPlacement({t},true);if(!placement)return 'sem modo';const l=CITY_LOTS.find(l=>l.id!==s.layout[{t}]&&placeFit(s,{t},l.id));if(!l)return 'sem lote';const [x,y]=lotCenter(l.id);cams[0]=[x,y,1];z=scaleNow();camGlide=null;updatePlacement(...screen(...lotCenter(l.id)));return placement.lot===l.id?[l.id]:'toque não escolheu o lote'}}''')
  check(nm+': mover '+str(r),isinstance(r,list))
  if isinstance(r,list):
   p.tap('#confirmPlace');until('!placement');salvo=p.evaluate(f'!placement&&s.layout[{t}]==={r[0]}');check(nm+': posição salva',salvo)
   # diagnóstico quando falha: o que estava na tela e se o toque chegou ao botão
   if not salvo:print('DIAG',nm,r,p.evaluate(f'()=>{{const b=document.querySelector("#confirmPlace"),q=b&&b.getBoundingClientRect(),h=q&&document.elementFromPoint(q.x+q.width/2,q.y+q.height/2);return [!!placement,placement&&String(placement.lot),String(s.layout[{t}]),placementBusy,sending,b&&b.disabled,h&&(h.id||h.className),document.querySelector("#notice")?.textContent]}}'),flush=True)
   load();check(nm+': posição persiste',p.evaluate(f's.layout[{t}]==={r[0]}'))
  else:p.evaluate('()=>cancelPlacement()')
  if t==8:
   p.evaluate(f'()=>cmd("demolish",{{i:{t},n:2,confirm:true}})');until('s.jobs.some(j=>j.demolition)');check(nm+': demolir',p.evaluate('s.jobs.some(j=>j.demolition)'));finish();check(nm+': demolido',p.evaluate(f's.levels[{t}]===1'))
 # gestos durante o posicionamento
 p.evaluate('()=>startPlacement(5,true)');p.wait_for_timeout(300)
 ev='([ty,id,x,y])=>cv.dispatchEvent(new PointerEvent(ty,{pointerId:id,clientX:x,clientY:y,bubbles:true,pointerType:"touch"}))'
 p.evaluate('()=>{cv.setPointerCapture=()=>{}}')
 lot=None
 p.evaluate(ev,['pointerdown',1,150,400]);p.evaluate(ev,['pointerdown',2,260,400]);p.evaluate(ev,['pointermove',2,330,400]);p.evaluate(ev,['pointerup',2,330,400])
 lot=p.evaluate('String(placement.lot)');p.evaluate(ev,['pointermove',1,60,250]);check('pinça não troca o lote escolhido',p.evaluate('String(placement.lot)')==lot)
 p.evaluate(ev,['pointercancel',1,60,250]);check('toques liberados',p.evaluate('points.size===0'))
 p.evaluate(ev,['pointerdown',7,200,400]);p.evaluate(ev,['lostpointercapture',7,200,400]);check('captura perdida libera toque',p.evaluate('points.size===0'))
 check('voltar do Android cancela',p.evaluate('backGame()===true&&!placement'))
 # menus
 menus=p.evaluate('''()=>{const ok=[];for(const f of ['construction','army','resources','goalsUI','economyUI','mail','settings','progressionUI']){closeAll();try{window[f]()}catch(x){ok.push(f+': '+x.message)}}for(let i=0;i<names.length;i++){closeAll();try{buildingUI(i)}catch(x){ok.push('janela '+i+': '+x.message)}}closeAll();return ok}''')
 check('menus '+str(menus[:3]),not menus)
 # desempenho com cidade cheia
 p.evaluate(edit('s.levels=names.map(()=>25);s.layout=undefined;delete s.cityLayoutRevision;ensureLayout(s);s.jobs=[]'));load();p.wait_for_timeout(2500)
 perf=p.evaluate('()=>new Promise(r=>{const a=sceneFrames,m=scenePaintMs,t=performance.now();setTimeout(()=>r({fps:(sceneFrames-a)/((performance.now()-t)/1000),ms:(scenePaintMs-m)/Math.max(1,sceneFrames-a),ultimo:scenePaintMs}),4000)})')
 p.screenshot(path=__import__('tempfile').gettempdir()+'/coroas-e2e.png')
 print('falhas',fail);print('erros',len(e),sorted(set(e))[:6]);print('desempenho',perf);b.close()
 sys.exit(1 if fail or e else 0)

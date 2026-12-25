from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pl:
 b=pl.chromium.launch(executable_path=os.getenv('CHROME','../sdk/chrome-headless-shell-linux64/chrome-headless-shell'),args=['--no-sandbox','--enable-precise-memory-info'])
 c=b.new_context(viewport={'width':1366,'height':768},offline=True)
 p=c.new_page();q=c.new_page()
 p.on("pageerror",lambda e:print(str(e)))
 for page in [p,q]:
  page.add_init_script("localStorage.classic='1'")
  page.goto(Path('Coroas-de-Ferro.html').absolute().as_uri()+'?sem-intro')
  page.wait_for_selector('#mission')
 command=dict(commandId='shared',type='build',worldId='vale-01',expectedVersion=0,payload=dict(i=1,lot=p.evaluate('suggestParcel(s,1)')))
 p.evaluate('c=>gateway.enviarComando(c)',command)
 q.reload();q.wait_for_selector('#mission')
 v=q.evaluate('c=>gateway.enviarComando(c)',command)
 assert v['s']['r']==[1500,1420,560,200] and len(v['s']['jobs'])==1 and v['r']['version']==1
 assert q.evaluate('async()=>{let x=structuredClone(s);x.r[0]=-3;try{await gateway.run(null,x);return false}catch{return (await gateway.obterEstado()).r[0]===1500}}')
 q.close()
 p.evaluate('switchMap(1);cams[1][2]=.45')
 print(p.evaluate("""async()=>{let original=gateway.obterEstado;gateway.obterEstado=async()=>s;s.jobs=Array.from({length:30},(_,i)=>({p:[55+i%10,56+i%7],kind:'out',start:s.t-5000,end:s.t+5000}));let first=performance.now(),a=time,count=0,steps=[];for(let i=0;i<90;i++){await new Promise(requestAnimationFrame);steps.push(time);if(time!==a){a=time;count++}}let elapsed=performance.now()-first;return {frames:new Set(steps).size,ms:elapsed/new Set(steps).size,fps:new Set(steps).size*1000/elapsed,heap:performance.memory.usedJSHeapSize}}"""))

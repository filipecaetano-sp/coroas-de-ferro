# Até a 0.63.0 a taxa incluía 0,9 s de espera depois da janela e saía 18% maior: compare só medidas feitas com este arquivo.
# Parado, observa por temporizador: um laço de requestAnimationFrame obrigaria o navegador a compor 60 vezes por segundo.
# Uso: python3 ferramentas/desempenho.py <freio da CPU, ex. 4> <pagina.html> [outra.html ...]
import asyncio,sys,json,os,subprocess
from playwright.async_api import async_playwright
MUNDO='''()=>{const w_=structuredClone(s);w_.levels=names.map((n,i)=>i===0?25:UNLOCKS[i].nivel<=25?22:0);delete w_.layout;delete w_.cityLayoutRevision;ensureLayout(w_);w_.army=[900,700,500,200];w_.r=[5e5,5e5,2e5,1e5];return gateway.db.then(db=>new Promise(r=>{const t=db.transaction("data","readwrite");t.objectStore("data").put(w_,"world");t.oncomplete=()=>r()}))}'''
def rss():
    t=0
    for l in subprocess.run(['ps','-eo','pid,rss,args'],capture_output=True,text=True).stdout.split('\n'):
        if '--type=renderer' in l and 'headless' in l:t+=int(l.split()[1])
    return t//1024
async def main():
    thr=float(sys.argv[1])
    async with async_playwright() as p:
        for u in sys.argv[2:]:
            b=await p.chromium.launch();c=await b.new_context(viewport={'width':393,'height':850},device_scale_factor=2.75,has_touch=True);pg=await c.new_page();nome=u;u='file://'+os.path.abspath(u)+'?sem-intro';R='typeof artReady!="undefined"&&artReady&&!!s'
            await pg.goto(u);await pg.wait_for_function(R,timeout=90000);await pg.evaluate(MUNDO)
            t0=asyncio.get_event_loop().time();await pg.goto(u);await pg.wait_for_function(R+'&&sceneFrames>0',timeout=90000);ab=asyncio.get_event_loop().time()-t0
            await pg.evaluate("()=>{cams[0]=defaultCamera()[0]}");await pg.wait_for_timeout(5000)
            cdp=await c.new_cdp_session(pg);await cdp.send('Emulation.setCPUThrottlingRate',{'rate':thr});await pg.wait_for_timeout(1500)
            r=await pg.evaluate('''async()=>{const base=cams[0].slice(),mede=async f=>{const L=[];const ob=new PerformanceObserver(l=>{for(const e of l.getEntries())L.push(e.duration)});ob.observe({entryTypes:['longtask']});const d=[];let ult=0,a=sceneFrames,m=scenePaintMs,t=performance.now(),q=sceneFrames;
              while(performance.now()-t<5000){const n=(performance.now()-t)/5000;f&&f(n);await new Promise(r=>f?requestAnimationFrame(r):setTimeout(r,8));if(sceneFrames!==q){q=sceneFrames;const g=performance.now();if(ult)d.push(g-ult);ult=g}}
              const quadros=sceneFrames-a,ms=scenePaintMs-m,seg=(performance.now()-t)/1000;ob.disconnect();d.sort((x,y)=>x-y);cams[0]=base.slice();await new Promise(r=>setTimeout(r,900));
              return {fps:+(quadros/seg).toFixed(1),msDesenho:+(ms/Math.max(1,quadros)).toFixed(1),p95:Math.round(d[Math.floor(d.length*.95)]||0),longas:L.length,pior:Math.round(Math.max(0,...L))}};
             const z0=base[2];
             return {parado:await mede(),arrasto:await mede(q=>{cams[0][0]=base[0]+260*Math.sin(q*14);cams[0][1]=base[1]+300*Math.sin(q*9)}),zoom:await mede(q=>{cams[0][2]=z0*(1+.45*Math.sin(q*14))})}}''')
            m0=rss();await cdp.send('HeapProfiler.collectGarbage');await pg.wait_for_timeout(1500);print(nome,'abre',round(ab,2),'s · processo',m0,'MB, após coleta',rss(),'MB',json.dumps(r),flush=True);await b.close()
asyncio.run(main())

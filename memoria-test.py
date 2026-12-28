# Orçamentos de memória no navegador (não substitui medição em aparelho Android real).
import asyncio,pathlib
from playwright.async_api import async_playwright
URL=(pathlib.Path(__file__).parent/'Coroas-de-Ferro.html').resolve().as_uri()+'?sem-intro'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':780})
        erros=[];pg.on('pageerror',lambda e:erros.append(str(e)));pg.on('console',lambda m:m.type=='error' and erros.append(m.text))
        cdp=await pg.context.new_cdp_session(pg)
        await pg.goto(URL);await pg.wait_for_function("typeof artReady!=='undefined'&&artReady&&artCompleta",timeout=60000)
        await pg.evaluate("()=>switchMap(1)");await pg.wait_for_timeout(1500);await pg.evaluate("()=>switchMap(0)");await pg.wait_for_timeout(1500)
        await cdp.send('HeapProfiler.collectGarbage')
        heap=(await cdp.send('Runtime.getHeapUsage'))['usedSize']/1048576
        r=await pg.evaluate("""()=>({textos:Object.values(sources).reduce((n,v)=>n+v.length,0),blocos:Math.max(...[...document.scripts].map(s=>s.textContent.length)),mips:worldMipPixels,artes:textures.size})""")
        assert await pg.evaluate('''()=>{mundoDe=0;mundoDesde=0;mundoSolto=false;mundoMemoria(26000);return !realmCache&&worldMipPixels===0&&worldMipCache.size===0}''')
        await b.close()
    assert not erros,erros
    assert heap<20,('heap JS (MB)',heap)
    assert r['textos']<600000,('texto base64 retido',r['textos'])
    assert r['blocos']<4000000,('bloco de script retido no documento',r['blocos'])
    assert r['mips']<=1800000,r['mips']
    assert r['artes']>500,r['artes'] # 0.59.0 retirou 80+ artes sem uso (arte-fora.cjs)
    print('memória OK: heap JS %.1f MB, texto retido %d, maior script %d, %d artes'%(heap,r['textos'],r['blocos'],r['artes']))
asyncio.run(main())

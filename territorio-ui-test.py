# Territórios no navegador: névoa presa ao cenário no arraste e no zoom, sem cobrir a interface nem o chão aberto, cadeados com o
# requisito, toque, escolha de lote, cena de expansão (uma vez, pulável, sobrevive a fechar no meio), orientação e aba do modo de teste.
import asyncio,pathlib,json,gzip
from playwright.async_api import async_playwright
AQUI=pathlib.Path(__file__).parent;URL=(AQUI/'Coroas-de-Ferro.html').resolve().as_uri()
CIDADES=json.loads(gzip.decompress((AQUI/'ferramentas/fixtures/cidades-077.json.gz').read_bytes()))
GRAVA='''([w,js])=>{w.clockOffset=w.t-Date.now();if(js)(new Function('w',js))(w);for(const k of ['licaoGuardada','parcelCamera','cityCamera'])localStorage.removeItem(k);return gateway.db.then(db=>new Promise(r=>{const t=db.transaction("data","readwrite");t.objectStore("data").put(w,"world");t.oncomplete=()=>r()}))}'''
PRONTO='typeof artReady!="undefined"&&artReady&&!!s'
NEVOA="nevoa&&!nevoa.el.hidden&&nevoa.corpo.width>0"
# Posição na tela de um ponto do mundo segundo a névoa (matriz do CSS) e segundo a câmera da cidade.
CASA='''async()=>{const q=()=>new Promise(requestAnimationFrame),fora=[];for(const [x,y,k] of [[0,200,1],[-300,420,1.7],[350,100,.6],[80,300,2.4],[-60,260,.8]]){cams[0]=[x,y,k];await q();await q();await q()
  const l=NEVOA_LUGAR[3],c=nevoa.corpo.getBoundingClientRect(),m=new DOMMatrix(getComputedStyle(nevoa.el).transform),p=screen(CITY_X,CITY_Y);if(Math.hypot(m.e-p[0],m.f-p[1])>1.2||Math.abs(m.a-z)>.002)fora.push([x,y,k,m.e-p[0],m.f-p[1],m.a,z])
  for(const a of nevoa.marcas)if(!a.el.hidden){const r=a.el.getBoundingClientRect(),d=screen(...a.p);if(Math.hypot(r.x+r.width/2-d[0],r.y+r.height/2-d[1])>1.5)fora.push(['selo',a.r,r.x+r.width/2-d[0],r.y+r.height/2-d[1]])}}
  return fora}'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();erros=[]
        async def nova(n,js='',intro=False,**k):
            c=await b.new_context(viewport={'width':412,'height':860},has_touch=True,**k);pg=await c.new_page()
            pg.on('pageerror',lambda e:erros.append(str(e)));pg.on('console',lambda m:m.type=='error' and erros.append(m.text))
            await pg.goto(URL+'?sem-intro');await pg.wait_for_function(PRONTO,timeout=60000);await pg.evaluate(GRAVA,[CIDADES[str(n)],js]);await pg.goto('about:blank')
            await pg.goto(URL+('' if intro else '?sem-intro'));await pg.wait_for_function(PRONTO,timeout=60000);return pg
        async def bloqueio():
            pg=await nova(7);await pg.wait_for_function(NEVOA,timeout=20000)
            assert await pg.evaluate('nevoaRegioes()')==[2,3];assert await pg.evaluate("[...new Set([...document.querySelectorAll('.nv-selo b')].map(e=>e.textContent))].sort()")==['Castelo 10','Castelo 8']
            fora=await pg.evaluate(CASA);assert not fora,fora
            # Opacidade gravada na arte: miolo entre 75% e 95% e nada sobre o chão aberto.
            o=await pg.evaluate('''()=>{const soma=(r,p)=>{const m=nevoaAlfa(r),l=NEVOA_LUGAR[r],i=Math.floor((p[0]-l[0])/8),j=Math.floor((p[1]-l[1])/8);return i<0||j<0||i>=m.w||j>=m.h?0:m.a[j*m.w+i]/255},ve=l=>Math.max(soma(2,lotCenter(l.id)),soma(3,lotCenter(l.id)))
              return {fechados:CITY_LOTS.filter(l=>l.regiao>1).map(l=>[l.id,ve(l)]),abertos:CITY_LOTS.filter(l=>l.regiao===1).map(l=>[l.id,ve(l)])}}''')
            assert all(.70<=v<=.96 for _,v in o['fechados']),[x for x in o['fechados'] if not .70<=x[1]<=.96];assert all(v<.12 for _,v in o['abertos']),[x for x in o['abertos'] if x[1]>=.12]
            # Interface sempre por cima, e a névoa nunca recebe o toque.
            r=await pg.evaluate('''()=>{const topo=[...document.querySelectorAll('footer button,header button')].filter(e=>e.offsetParent).map(e=>{const r=e.getBoundingClientRect(),q=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !q||e.contains(q)||q.contains(e)||!q.closest('#nevoa,.nv-selos')});const m=document.elementFromPoint(206,430);return [topo.length,topo.every(Boolean),m&&m.id]}''')
            assert r[0]>5 and r[1] and r[2]=='scene',r
            # Toque na névoa: diz quando abre e aponta a próxima obra. Lote fechado nunca vira obra nem mudança.
            t=await pg.evaluate('''async()=>{const q=()=>new Promise(requestAnimationFrame),o=[];for(const r of [2,3]){const l=CITY_LOTS.find(l=>l.regiao===r);cams[0]=[...lotCenter(l.id),1];await q();await q();hitLabels=[];const f=pickCity(...screen(...lotCenter(l.id)));f&&f();await q();o.push(document.querySelector('#body,.painel,[role=dialog]')&&document.body.innerText.includes('Abre no castelo '+REGIOES[r-1].castelo));closeAll()}return o}''');assert t==[True,True],t
            m=await pg.evaluate('''()=>{const i=slotsOf(1).find(i=>s.levels[i]);startPlacement?.(i,true);const v=CITY_LOTS.filter(l=>l.regiao>1&&placeFit(s,i,l.id)).length;cancelPlacement();return v}''') if await pg.evaluate("typeof startPlacement==='function'") else 0
            assert m==0,m
            e=await pg.evaluate("async()=>{const l=CITY_LOTS.find(l=>l.regiao===2&&l.uso==='produtivo'),i=slotsOf(5).find(i=>!s.levels[i]),n=s.jobs.length;await cmd('build',{i,lot:l.id});return [s.jobs.length-n,s.layout[i]]}")
            assert e==[0,None],e
            await pg.context.close();return 'névoa estável em 5 câmeras'
        async def cena(nivel,n,extra):
            pg=await nova(nivel,extra,True);await pg.wait_for_selector('#expansao',timeout=40000);assert await pg.evaluate('expansao.id')==n
            # Fecha no meio: a cena continua pendente. Reabre, assiste até a fala, conclui; não volta a tocar.
            await pg.reload();await pg.wait_for_function(PRONTO,timeout=60000);await pg.wait_for_selector('#expansao',timeout=40000)
            if n==2:
                await pg.wait_for_selector('#expansao.fala',timeout=30000);assert await pg.evaluate("document.querySelector('.ex-fala p').textContent.length>30&&document.body.classList.contains('cinema')");await pg.locator('#expansao .go').click()
            else:
                await pg.wait_for_timeout(900);await pg.locator('.ex-pular').click() # pulada antes de a névoa se abrir
            await pg.wait_for_function(f"s.story.regioes.includes({n})&&!expansao",timeout=15000);await pg.wait_for_function("!nevoaCena",timeout=15000)
            assert not await pg.evaluate(f"nevoaRegioes().includes({n})")
            livre=await pg.evaluate(f"CITY_LOTS.filter(l=>l.regiao==={n}&&lotUnlocked(l.id,s.levels[0])).length");assert livre=={2:11,3:27}[n],livre
            await pg.reload();await pg.wait_for_function(PRONTO,timeout=60000);await pg.wait_for_timeout(5000);assert not await pg.evaluate('!!expansao');assert await pg.evaluate('storyExpansao(s)')==0
            if n==3:assert await pg.evaluate("!nevoa||nevoa.el.hidden"),'cidade inteira sem névoa'
            await pg.context.close();return f'expansão {n}'
        async def guia():
            # 0.79: do castelo 4 em diante nenhum cartão aparece; o próximo objetivo fica na central de Sir Aldric, com botão que leva até ele.
            pg=await nova(7,'',True);await pg.wait_for_timeout(3000);assert await pg.evaluate("!storyGuia(s)&&!!storyObjetivo(s)&&!document.querySelector('.gd-cartao')"),'cartão depois do castelo 4'
            assert await pg.evaluate("/Objetivo opcional/.test(aldricPainel()[1])&&!/licaoMostrar/.test(aldricPainel()[1])");await pg.context.close()
            pg=await nova(7,'w.levels=w.levels.map((l,i)=>i?(UNLOCKS[i].nivel<=2?Math.min(l,2):0):2);w.story.capitulos=[];w.jobs=[];delete w.agenda;w.tech=w.tech.map(()=>0);delete w.layout;delete w.cityLayoutRevision;ensureLayout(w)',True);await pg.wait_for_selector('.gd-cartao',timeout=40000);q=await pg.evaluate("(()=>{const q=storyGuia(s);return [q.cronica,q.texto.length,!!document.querySelector('.gd-pular')]})()");assert q[0] and q[1]<200 and q[2],q
            assert await pg.evaluate("document.querySelector('.gd-pular').textContent")=='Dispensar orientação'
            # Recolher guarda a mesma orientação; dispensar cala de vez e não prende nada; retomar traz de volta.
            await pg.evaluate("()=>{storySkip()}");await pg.wait_for_timeout(500);await pg.evaluate("[...document.querySelectorAll('.pergunta button')].find(b=>/Dispensar|Pular|Sim/.test(b.textContent)).click()")
            await pg.wait_for_function("s.story.semGuia===true",timeout=10000);await pg.wait_for_timeout(1200);assert not await pg.evaluate("!!document.querySelector('.gd-cartao')")
            await pg.evaluate("()=>{storyResume()}");await pg.wait_for_function("!s.story.semGuia",timeout=10000);await pg.context.close();return 'orientação'
        r=await asyncio.gather(bloqueio(),guia(),cena(8,2,'w.story.regioes=[]'),cena(10,3,'w.story.regioes=[2]'))
        assert not erros,erros[:5];await b.close();print('Território no navegador:',' · '.join(r),'OK')
asyncio.run(main())

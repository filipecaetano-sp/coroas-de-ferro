# Cidade no navegador: toque depois de arrastar e dar zoom, lotes livres e travados, obra no lote tocado,
# menu contextual, treino pela tela, câmera sempre dentro da pintura e aparências do castelo de 1 a 40.
import asyncio,pathlib
from playwright.async_api import async_playwright
URL=(pathlib.Path(__file__).parent/'Coroas-de-Ferro.html').resolve().as_uri()+'?sem-intro'
GRAVA='''(js)=>{const w_=structuredClone(s);(new Function('w_',js))(w_);localStorage.removeItem('parcelCamera');delete w_.layout;delete w_.cityLayoutRevision;ensureLayout(w_);return gateway.db.then(db=>new Promise(r=>{const t=db.transaction("data","readwrite");t.objectStore("data").put(w_,"world");t.oncomplete=()=>r()}))}'''
PRONTO='typeof artReady!="undefined"&&artReady&&!!s'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();c=await b.new_context(viewport={'width':412,'height':860},has_touch=True);pg=await c.new_page();erros=[]
        pg.on('pageerror',lambda e:erros.append(str(e)));pg.on('console',lambda m:m.type=='error' and erros.append(m.text))
        async def abre():await pg.goto(URL);await pg.wait_for_function(PRONTO,timeout=60000);await pg.wait_for_timeout(500)
        await abre();await pg.evaluate(GRAVA,'w_.levels=w_.levels.map((l,i)=>i===0?14:i<=16||i>=61?13:0);w_.army=[50,0,0,0];w_.r=[5e6,5e6,2e6,1e6]');await abre()
        # Toque: o miolo de cada obra abre a própria obra, em várias posições e zooms, sem esperar nova pintura
        r=await pg.evaluate('''async()=>{const q=()=>new Promise(requestAnimationFrame),falhas=[];let n=0;const real=selectBuilding;let ultimo=null;selectBuilding=i=>{ultimo=i}
          for(let i=0;i<s.layout.length;i++){if(s.layout[i]===null||s.layout[i]<0||i===12)continue
            for(const [dx,dy,zz] of [[0,0,1],[60,-50,1],[-50,40,1.5],[20,30,.8]]){const [x0,y0]=buildingSpot(s,i);cams[0]=[x0+dx,y0+dy,zz];await q();await q()
              const [x,y]=buildingSpot(s,i),[sx,sy]=screen(x,y-14);if(sx<70||sx>W-70||sy<120||sy>H-160)continue
              // Só vale quando nenhuma obra da frente cobre o ponto
              const k=cityItems.findIndex(o=>o.i===i&&o.art);if(cityItems.slice(k+1).some(o=>o.art&&Math.abs(o.x-x)<o.w/2&&y-14<o.y&&y-14>o.y-o.h))continue
              hitLabels=[];ultimo=null;const f=pickSprite(sx,sy);f&&f();n++;if(ultimo!==i)falhas.push([i,names[i],ultimo,dx,dy,zz])}}
          selectBuilding=real;return {n,falhas}}''')
        assert r['n']>=60 and not r['falhas'],r
        # Lotes: com a cidade inteira aberta, os 56 aparecem; o que está sob a névoa explica quando abre e o livre abre a lista já com o
        # lugar escolhido (0.77: a cidade abre por território, nos castelos 8 e 10; névoa conferida em territorio-ui-test.py)
        await pg.evaluate("()=>{closeAll();closeRing();hitLabels=[]}")
        t=await pg.evaluate('''async()=>{const q=()=>new Promise(requestAnimationFrame),o={itens:cityItems.filter(k=>k.vazio).length+cityItems.filter(k=>k.art&&k.i).length,nevoa:nevoaRegioes().length+(nevoa&&!nevoa.el.hidden?1:0)}
          const vai=async id=>{const [x,y]=lotCenter(id);cams[0]=[x,y,1];await q();await q();hitLabels=[];const f=pickSprite(...screen(...lotCenter(id)));f&&f();await q()}
          const trav=CITY_LOTS.find(l=>l.regiao===3&&lotOwner(s,l.id)<0),livre=CITY_LOTS.find(l=>placeFit(s,17,l.id)),nivel=s.levels[0];s.levels[0]=9;await vai(trav.id);o.travado=!placeFit(s,17,trav.id)&&!!panel&&document.body.innerText.includes('Abre no castelo 10');s.levels[0]=nivel;closeAll();await vai(livre.id);o.livre=chosenLot===livre.id&&!!panel;o.lista=document.querySelectorAll('.constructionCard').length;o.lote=livre.id;return o}''')
        assert t['itens']==56 and t['nevoa']==0 and t['travado'] and t['livre'] and t['lista']==6,t
        await pg.evaluate("()=>{buildAction(17)}");await pg.wait_for_function("s.jobs.some(j=>j.i===17)",timeout=15000);assert await pg.evaluate("s.layout[17]")==t['lote'];await pg.evaluate("()=>{closeAll();closeRing()}")
        await pg.wait_for_function("s.levels[17]===1&&!s.jobs.length",timeout=20000) # a conclusão da obra muda a versão do reino
        # Menu contextual e treino: os controles continuam na tela depois da atualização automática (550 ms)
        await pg.evaluate("()=>selectBuilding(2)");await pg.wait_for_timeout(500);assert await pg.evaluate("()=>!document.querySelector('#ring').hidden&&document.querySelectorAll('.ring-act').length>=3")
        await pg.evaluate("()=>[...document.querySelectorAll('.ring-act')].find(b=>/Treinar/.test(b.textContent)).click()");await pg.wait_for_timeout(1500)
        assert await pg.evaluate("()=>!!document.querySelector('#trainSubmit')&&/Treinar \\d/.test(document.querySelector('#trainSubmit').textContent)"),'controles de treino sumiram'
        await pg.evaluate("()=>document.querySelector('#trainSubmit').click()");await pg.wait_for_function("s.jobs.some(j=>j.kind==='train')",timeout=15000)
        # Etapas de obra e de desmontagem e estrago da muralha: a cena mostra a arte certa e nada fica para trás
        et=await pg.evaluate('''()=>{closeAll();closeRing();const guarda=s,f=[];try{s=structuredClone(s);const k=18,lote=suggestParcel(s,k);s.levels[k]=0;s.layout[k]=lote;const agora=realTime()
          const cena=(p,dem,l)=>{s.levels[k]=l;s.jobs=[{id:9001,kind:'build',i:k,demolition:dem,from:l,start:agora-p*1e6,end:agora+(1-p)*1e6,cost:[0,0,0,0]}];return buildCityItems().find(o=>o.i===k)?.art}
          for(const [p,d,l,quer] of [[.1,false,0,/^arq_fazenda_obra_1$/],[.4,false,0,/^arq_fazenda_obra_2$/],[.7,false,0,/^arq_fazenda_obra_3$/],[.95,false,0,/^arq_fazenda_1$/],[.1,true,1,/^arq_fazenda_1$/],[.4,true,1,/^arq_fazenda_obra_2$/],[.73,true,1,/^arq_fazenda_obra_1$/],[.95,true,1,/^workfx_ground$/]]){const v=cena(p,d,l);if(!quer.test(v))f.push([p,d,v])}
          s.jobs=[];s.levels[k]=0;s.layout[k]=null;if(!buildCityItems().some(o=>o.vazio===lote))f.push('lote não voltou a ficar livre')
          const antes=buildCityItems().find(o=>o.portao).chave;s.region.breach=250;if(buildCityItems().find(o=>o.portao).chave===antes)f.push('muralha danificada não muda')
        }finally{s=guarda}return f}''')
        assert not et,et
        # Espaços decorativos: aparecem como paisagem, sem cadeado, sem botão e sem abrir nada ao toque
        dc=await pg.evaluate('''async()=>{closeAll();closeRing();const q=()=>new Promise(requestAnimationFrame),f=[];for(const d of CITY_DECOR){const [x,y]=parcelPoint(d.u,d.v,d.h);cams[0]=[x,y,1.2];await q();await q()
            if(CITY_LOTS.some(l=>l.h===d.h&&Math.abs(l.u-d.u)<(l.n+d.du)/2-.05&&Math.abs(l.v-d.v)<(l.n+d.dv)/2-.05))f.push(d.nome+' sobre lote')
            if(lotAt(x,y,1.12))f.push(d.nome+' responde como lote');hitLabels=[];lotPick=null;const [a,b]=screen(x,y),g=pickCity(a,b);if(g){g();await q();if(panel||lotPick)f.push(d.nome+' abre painel');closeAll();closeRing()}
            const k=cityItems.find(o=>o.decor===d.id);if(k&&(!textures.has(k.art)||k.abrir||k.placa!==undefined))f.push(d.nome+' item')}
          return f}''')
        assert not dc,dc
        # Postos e rondas: pés no piso certo, fora de lotes, água e muros, e corpo visível; patrulha inteira conferida ponto a ponto
        gd=await pg.evaluate('''()=>{const f=[],piso=(u,v,h)=>{const [x,y]=parcelPoint(u,v,h);return {x,y,oculto:hiddenPart(x-5,y-26,10,24,u+v)}}
          CITY_GUARDS.forEach(([u,v,h],n)=>{const p=piso(u,v,h);if(p.oculto>.30)f.push('posto '+n+' '+p.oculto.toFixed(2));if(CITY_LOTS.some(l=>l.h===h&&Math.abs(l.u-u)<l.n/2&&Math.abs(l.v-v)<l.n/2))f.push('posto '+n+' em lote')
            if(CITY_PLAN.escadas.some(e=>{const a=(u-e.u)*e.du+(v-e.v)*e.dv,b=-(u-e.u)*e.dv+(v-e.v)*e.du;return a>.05&&a<e.corr-.05&&Math.abs(b)<e.larg/2}))f.push('posto '+n+' na escada')
            for(const [a,b,c,t] of CITY_LIVE.panos)if(c-h<130&&t!==1&&Math.hypot((u-a)-(v-b),0)*32<16&&a+b>u+v-.2)f.push('posto '+n+' sob pano')
            CITY_GUARDS.forEach(([a,b],m)=>{if(m>n&&Math.hypot(a-u,b-v)<.9)f.push('postos juntos '+n+','+m)})})
          CITY_PATROLS.forEach((r,n)=>{let vis=0,q=0;for(let k=1;k<r.length;k++)for(let t=0;t<=1;t+=.05){const u=r[k-1][0]+(r[k][0]-r[k-1][0])*t,v=r[k-1][1]+(r[k][1]-r[k-1][1])*t,p=piso(u,v,r[k][2]);q++;if(p.oculto<.75)vis++;if(r[k-1][2]!==r[k][2])f.push('ronda '+n+' muda de altura')};if(vis/q<.6)f.push('ronda '+n+' escondida '+(vis/q).toFixed(2))})
          // Quem passa por trás de torre ou construção some; em rua aberta, não.
          const t=CITY_PLAN.muro;if(hiddenPart(...(([x,y])=>[x-5,y-26,10,24])(parcelPoint(19.4,-2.9,0)),16.5)<.5)f.push('torre do portão não esconde');if(hiddenPart(...(([x,y])=>[x-5,y-26,10,24])(parcelPoint(-4.3,-1.2,112)),-5.5)>.05)f.push('praça escondida')
          return f}''')
        assert not gd,gd
        # Câmera: em qualquer limite e zoom, a tela mostra só a pintura da cidade
        lim=await pg.evaluate('''()=>{closeAll();const o=[];for(const k of [.01,1,99])for(const [x,y] of [[-9e4,0],[9e4,0],[0,-9e4],[0,9e4],[9e4,9e4],[-9e4,-9e4]]){cams[0]=[x,y,k];clampTownCamera();const e=scaleNow(),a=W/2/e,b=H/2/e;o.push(cams[0][0]-a>=CITY_X-.01&&cams[0][0]+a<=CITY_X+CITY_W+.01&&cams[0][1]-b>=CITY_Y-.01&&cams[0][1]+b<=CITY_Y+CITY_H+.01)}cams[0]=defaultCamera()[0];return o}''')
        assert all(lim),lim
        # Gestos de verdade: arraste com o dedo move e desliza, pinça aproxima, e nada disso repinta o cenário inteiro
        cdp=await c.new_cdp_session(pg);await pg.evaluate("()=>{closeAll();closeRing();cams[0]=defaultCamera()[0]}");await pg.wait_for_timeout(2500)
        antes=await pg.evaluate("[...cams[0],cityBakes]")
        toque=lambda tipo,pts:cdp.send('Input.dispatchTouchEvent',{'type':tipo,'touchPoints':[{'x':x,'y':y,'id':k} for k,(x,y) in enumerate(pts)]})
        await toque('touchStart',[(300,560)])
        for k in range(1,11):await toque('touchMove',[(300-9*k,560-14*k)]);await pg.wait_for_timeout(16)
        await toque('touchEnd',[]);await pg.wait_for_timeout(900);d=await pg.evaluate("[...cams[0],cityBakes]")
        assert d[0]>antes[0]+80 and d[1]>antes[1]+120 and d[2]==antes[2] and d[3]-antes[3]<=30,(antes,d)
        await toque('touchStart',[(180,400),(230,400)])
        for k in range(1,9):await toque('touchMove',[(180-8*k,400),(230+8*k,400)]);await pg.wait_for_timeout(16)
        await toque('touchEnd',[]);await pg.wait_for_timeout(700);e=await pg.evaluate("[cams[0][2],points.size]");assert e[0]>antes[2]*1.4 and e[1]==0,e
        # Aparências de 1 a 40: arte presente, sem encolher e sem erro
        for n in range(1,41,3):
            await pg.evaluate(GRAVA,'w_.jobs=[];w_.levels=w_.levels.map((l,i)=>i===0?%d:i<=16||i>=61?%d:0)'%(n,max(1,min(30,n-1))));await abre()
            assert await pg.evaluate("()=>textures.has(castleSkin(s.levels[0]).id)&&renderedArt.has(castleSkin(s.levels[0]).id)"),n
        await b.close();assert not erros,erros[:4];print('cidade OK:',r['n'],'toques, menu contextual, treino, câmera e aparências 1–40')
asyncio.run(main())

# 0.64 no navegador: agrupamento automático pela tela, mudança manual e persistência, indicadores sobre as obras, GRÁTIS,
# arraste sem repintar a cidade, anúncios, níveis de qualidade, VIP de partida antiga e volta depois de interrupção.
import asyncio,base64,pathlib,sys
from playwright.async_api import async_playwright
RAIZ=pathlib.Path(__file__).resolve().parent;URL=(RAIZ/'Coroas-de-Ferro.html').as_uri()+'?sem-intro'
PRONTO='typeof artReady!="undefined"&&artReady&&typeof s!="undefined"&&!!s&&sceneFrames>2'
GRAVA='''(js)=>{const w_=structuredClone(s);(new Function('w_',js))(w_);w_.savedAt=Date.now();return gateway.db.then(d=>new Promise((r,f)=>{const t=d.transaction('data','readwrite');t.objectStore('data').put(w_,'world');t.objectStore('data').put(w_,'backup');t.oncomplete=r;t.onerror=f}))}'''
falhas=[]
def ok(nome,cond,det=''):
    print(('ok    ' if cond else 'FALHA ')+nome+('' if cond else ' '+str(det)[:900]),flush=True)
    if not cond:falhas.append(nome)
async def pagina(b,w=393,h=851,dpr=2):
    c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=dpr,has_touch=True,is_mobile=True);p=await c.new_page();p.erros=[]
    p.on('pageerror',lambda e:p.erros.append(str(e)));p.on('console',lambda m:m.type=='error' and p.erros.append(m.text));p.on('dialog',lambda d:asyncio.ensure_future(d.accept()))
    await p.goto(URL);await p.wait_for_function(PRONTO,timeout=60000);return p
# Diálogos legítimos de retorno e apresentação escondem os indicadores: dispensa como o jogador faria.
async def dispensa(p):
    for _ in range(40):
        if await p.evaluate("(()=>{const d=document.querySelector('.sobretela');if(!d)return true;(d.querySelector('[data-nao]')||[...d.querySelectorAll('button')].at(-1))?.click();return false})()"):
            await p.wait_for_timeout(250)
            if not await p.evaluate("!!document.querySelector('.sobretela')"):return
        await p.wait_for_timeout(150)
async def recarrega(p):await p.goto(URL);await p.wait_for_function(PRONTO,timeout=60000);await p.wait_for_timeout(300)

async def agrupamento(b):
    p=await pagina(b);await p.evaluate(GRAVA,"w_.levels[0]=20;w_.levels[12]=18;delete w_.layout;delete w_.cityLayoutRevision;ensureLayout(w_);w_.r=[5e6,5e6,2e6,1e6]");await recarrega(p)
    r=await p.evaluate('''async()=>{const tipos={1:[],5:[],16:[],3:[]},erros=[]
      const ergue=async i=>{const lot=suggestParcel(s,i);if(!(await cmd('build',{i,lot})))return erros.push([i,lot,document.querySelector('#notice').textContent]);await gateway.obterEstado();const j=s.jobs.find(j=>j.i===i);if(s.layout[i]!==lot)erros.push(['lote',i])
        while(s.jobs.some(j=>j.i===i)){const j=s.jobs.find(j=>j.i===i);if(freeFinish(s,j))await cmd('finish',{i:j.id});else{s.boost=99;return erros.push(['sem gratis',i])}await gateway.obterEstado()}}
      for(const t of [1,5,16,3])for(const i of slotsOf(t).slice(0,4))if(!castleLock(s,i)&&!s.levels[i]){const n=erros.length;await ergue(i);if(erros.length===n)tipos[t].push(s.layout[i])}
      // Distância entre centros, em células: vizinhos ficam a menos de 4
      const perto=ids=>{if(!ids.length)return 0;const g=ids.map(id=>cityLot(id)),lig=new Set([0]);let mudou=true;while(mudou){mudou=false;g.forEach((a,k)=>{if(!lig.has(k)&&[...lig].some(m=>Math.hypot(a.u-g[m].u,a.v-g[m].v)<4.2)){lig.add(k);mudou=true}})}return lig.size}
      return {tipos,erros,unidos:Object.fromEntries(Object.entries(tipos).map(([t,l])=>[t,[perto(l),l.length]])),repetidos:new Set(Object.values(tipos).flat()).size===Object.values(tipos).flat().length}}''')
    ok('obras sugeridas entram no lote certo e sem repetir lugar',not r['erros'] and r['repetidos'],r)
    ok('serrarias, fazendas, tendas e hospitais formam grupo',all(a>=min(n,3) for a,n in r['unidos'].values()),r['unidos'])
    # Mudança manual: vale o que o jogador escolheu, também depois de novas obras e de recarregar
    m=await p.evaluate('''async()=>{const livre=CITY_LOTS.filter(l=>l.id!==s.layout[1]&&placeFit(s,1,l.id)).at(-1).id;const antes=[...s.layout];const deu=await cmd('relocate',{i:1,lot:livre});await gateway.obterEstado()
      const outros=s.layout.every((v,k)=>k===1||v===antes[k]);const novo=slotsOf(1).find(i=>!s.levels[i]&&!castleLock(s,i));if(novo){await cmd('build',{i:novo,lot:suggestParcel(s,novo)});await gateway.obterEstado()}
      return {deu,livre,agora:s.layout[1],outros,layout:s.layout.filter((v,k)=>k!==novo)}}''')
    ok('mudança manual move só a escolhida',m['deu'] and m['agora']==m['livre'] and m['outros'],m)
    await recarrega(p);ok('mudança manual persiste depois de recarregar',await p.evaluate('s.layout[1]')==m['livre'])
    ok('agrupamento sem erro',not p.erros,p.erros)

async def indicadores(b):
    p=await pagina(b);await p.evaluate(GRAVA,"w_.levels=w_.levels.map((l,i)=>i===0?9:UNLOCKS[i].nivel<=9?8:0);delete w_.layout;delete w_.cityLayoutRevision;ensureLayout(w_);w_.r=[5e6,5e6,2e6,1e6];w_.army=[200,0,0,0];w_.vip&&(w_.vip.pontos=500)");await recarrega(p)
    await p.evaluate("cmd('build',{i:1})");await p.wait_for_function("s.jobs.length===1",timeout=8000);await p.wait_for_timeout(1200);await dispensa(p)
    r=await p.evaluate('''async()=>{const q=n=>new Promise(r=>{const f=()=>n--?requestAnimationFrame(f):r();f()}),maus=[];let n=0;const j=s.jobs[0]
      for(const zz of [.8,1,1.5,2.2])for(const [dx,dy] of [[0,0],[70,40],[-60,-50],[0,120]]){const [x,y]=buildingPosition(s,1);cams[0]=[x+dx/zz,y+dy/zz-30,zz];await q(5)
        const e=document.querySelector('.obra-btn[data-obra="'+j.id+'"]');if(!e){maus.push(['sumiu',zz,dx,dy,!!ring,!!panel,document.querySelector('.sobretela')?.textContent.slice(0,60),s.jobs.map(k=>[k.id,k.i,k.start-s.t,k.end-s.t]),j.id]);continue}
        const b=e.getBoundingClientRect(),[tx,ty]=screen(...topoDaObra(1)),meio=b.x+b.width/2,base=b.y+b.height;n++
        // Longe das bordas, o selo fica centrado e encostado no alto do prédio
        if(tx>90&&tx<W-90&&ty>220&&ty<H-200&&(Math.abs(meio-tx)>3||Math.abs(base-ty)>9))maus.push([zz,dx,dy,Math.round(meio-tx),Math.round(base-ty)])
        const c=getComputedStyle(e,'::before'),k=b.width/e.offsetWidth;if(b.x<0||b.right>W||parseFloat(c.width)*k<48||parseFloat(c.height)*k<48)maus.push(['toque',zz,parseFloat(c.width)*k,parseFloat(c.height)*k])}
      return {n,maus}}''')
    ok('contador acompanha o prédio em 4 zooms e 4 posições',r['n']==16 and not r['maus'],r)
    # Dá tempo restante dentro da faixa gratuita: o contador vira selo GRÁTIS
    await p.evaluate(GRAVA,"const j=w_.jobs[0];j.end=w_.t+90000;j.start=w_.t-60000;w_.jobs.push({...j,id:++w_.id,i:5,q:'build2',start:w_.t-1000,end:w_.t+4*3600000});if(!valid(w_))w_.jobs.pop()");await recarrega(p)
    await p.evaluate("(()=>{const [x,y]=buildingPosition(s,1);cams[0]=[x,y-20,1.5]})()");await p.wait_for_selector('.obra-btn.pronto',timeout=8000);await p.wait_for_timeout(300)
    g=await p.evaluate('''()=>{const e=document.querySelector('.obra-btn.pronto'),b=e.getBoundingClientRect(),v=e.querySelector('img').getBoundingClientRect(),t=e.querySelector('span'),bs=[...document.querySelectorAll('.obra-btn')].map(x=>x.getBoundingClientRect());let bate=0;bs.forEach((a,k)=>bs.slice(k+1).forEach(c=>{if(a.x<c.right-1&&c.x<a.right-1&&a.y<c.bottom-1&&c.y<a.bottom-1)bate++}))
      const c=getComputedStyle(e,'::before'),k=b.width/e.offsetWidth;return {toque:Math.min(parseFloat(c.width),parseFloat(c.height))*k,visual:v.width,texto:t.textContent,linhas:t.getClientRects().length,rotulo:e.getAttribute('aria-label'),bate,nivel:s.levels[1]}}''')
    ok('GRÁTIS pequeno, com toque maior que o desenho e sem sobrepor',g['toque']>=48 and g['visual']<=36 and g['toque']>g['visual']*1.2 and g['texto']=='GRÁTIS' and g['bate']==0 and 'grátis' in g['rotulo'],g)
    x=await p.locator('.obra-btn.pronto').bounding_box();await p.touchscreen.tap(x['x']+x['width']/2,x['y']+x['height']/2)
    await p.wait_for_function(f"s.levels[1]==={g['nivel']+1}",timeout=6000);await p.wait_for_timeout(700)
    ok('um toque conclui e o indicador sai',await p.evaluate("!s.jobs.some(j=>j.i===1)&&!document.querySelector('.obra-btn[data-lote=\"1\"]')"))
    ok('sem direito, sem GRÁTIS',await p.evaluate("(()=>{const treino={id:1,kind:'train',i:0,start:s.t,end:s.t+5000},cura={id:2,kind:'heal',i:0,start:s.t,end:s.t+5000},semVip={...s,vip:{...s.vip,ativoAte:s.t-1}};return [treino,cura].every(j=>freeFinish(s,j)===vipAtivo(s)&&!freeFinish(semVip,j))})()"))
    ok('indicadores sem erro',not p.erros,p.erros)

async def quadro(b):
    p=await pagina(b);await p.evaluate(GRAVA,"w_.levels=w_.levels.map((l,i)=>i===0?25:UNLOCKS[i].nivel<=25?22:0);delete w_.layout;delete w_.cityLayoutRevision;ensureLayout(w_);w_.army=[900,700,500,200]");await recarrega(p);await p.wait_for_timeout(2500)
    r=await p.evaluate('''async()=>{const q=()=>new Promise(requestAnimationFrame);cams[0]=defaultCamera()[0];await new Promise(r=>setTimeout(r,900));const a=cityPinturas,base=[...cams[0]];let furo=0,desvio=0
      for(let i=0;i<60;i++){cams[0][0]=base[0]+i*4;cams[0][1]=base[1]+i*2;await q();
        const b=cityCanvas.getBoundingClientRect();if(b.left>.6||b.top>.6||b.right<W-.6||b.bottom<H-.6)furo++
        // O mesmo ponto do mundo visto pelas duas camadas, cada uma com a sua transformação
        const m=new DOMMatrix(getComputedStyle(cityCanvas).transform),v=new DOMMatrix(getComputedStyle(cv).transform),px=cityPintura.ox/dpr*m.a+m.e,py=cityPintura.oy/dpr*m.a+m.f,vx=(W/2-sceneCam[0]*sceneCam[2])*v.a+v.e,vy=(H/2-sceneCam[1]*sceneCam[2])*v.a+v.f;desvio=Math.max(desvio,Math.hypot(px-vx,py-vy))}
      const pan=cityPinturas-a,c=cityPinturas;for(let i=0;i<40;i++){cams[0][2]=base[2]*(1+i*.01);await q();const b=cityCanvas.getBoundingClientRect();if(b.left>.6||b.top>.6||b.right<W-.6||b.bottom<H-.6)furo++}
      const zoom=cityPinturas-c;await new Promise(r=>setTimeout(r,900));return {pan,zoom,furo,desvio,parado:cityPintura.k===z*dpr}}''')
    ok('arraste move a cidade pronta: poucas repinturas, sem borda vazia',r['pan']<=14 and r['zoom']<=14 and r['furo']==0,r)
    ok('cidade e camada viva continuam alinhadas; parada volta à nitidez exata',r['desvio']<1 and r['parado'],r)
    v=await p.evaluate('''async()=>{const o={},e=ms=>new Promise(r=>setTimeout(r,ms));for(const m of ['high','medium','eco','auto']){setGraphicMode(m);townSlow=0;await e(700);o[m]={dpr,...vidaStats}}return o}''')
    ok('níveis de qualidade mudam resolução e efeitos',v['high']['dpr']>v['medium']['dpr']>v['eco']['dpr'] and v['high']['fumaca']>=v['medium']['fumaca']>v['eco']['fumaca']==0 and v['eco']['brasas']==0,v)
    a=await p.evaluate('''async()=>{const e=ms=>new Promise(r=>setTimeout(r,ms)),a=structuredClone(s);a.levels[0]=24;fxMudanca(a,s);await e(500);const n=document.querySelectorAll('.anuncio').length,toque=getComputedStyle(document.querySelector('.anuncio')).pointerEvents,t=document.querySelector('.anuncio b').textContent;fxAnunciar({chave:'x',titulo:'Outro'});await e(100);const um=document.querySelectorAll('.anuncio').length;await e(6500);return {n,toque,t,um,fim:document.querySelectorAll('.anuncio').length,fila:fxFila.length}}''')
    ok('anúncio único, sem capturar toque, e a fila se esvazia',a['n']==1 and a['um']==1 and a['toque']=='none' and '25' in a['t'] and a['fim']==0 and a['fila']==0,a)
    ok('quadro sem erro',not p.erros,p.erros)

async def antigos(b):
    p=await pagina(b,360,740)
    # O desvio de relógio é zerado antes de a página nova correr e com a antiga já fechada: ela ainda corre enquanto grava e o escreveria de volta.
    await p.add_init_script("if(location.protocol==='file:'){delete localStorage.clockSkew}")
    # Partidas gravadas com data futura: o jogo não volta no tempo, então marcha, treino e obra em curso continuam em curso ao abrir (o desvio do save anterior é zerado).
    for nome in ('save-063','save-063-cheia','save-064','save-064-cheia','save-065','save-065-cheia','save-066','save-066-cheia','save-062-cheia'):
        dado=base64.b64encode((RAIZ/'ferramentas/fixtures'/(nome+'.json.gz')).read_bytes()).decode()
        r=await p.evaluate('''async d=>{const t=await new Response(new Blob([Uint8Array.from(atob(d),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text(),w=JSON.parse(t);w.savedAt=Date.now();const db=await gateway.db;await new Promise(r=>{const x=db.transaction('data','readwrite');x.objectStore('data').put(w,'world');x.objectStore('data').put(w,'backup');x.oncomplete=r});return [w.levels,w.layout,w.army,w.jobs.filter(j=>j.a).reduce((n,j)=>n+j.a.reduce((x,y)=>x+y,0),0)]}''',dado)
        await p.goto('about:blank');await recarrega(p);n=await p.evaluate("[s.levels,s.layout,s.army,s.jobs.filter(j=>j.a).reduce((n,j)=>n+sum(j.a),0)]")
        k=len(r[0])
        # 0.77: lote em território aberto não muda; o que ficou sob a névoa vem para chão aberto ou divide lote. Nada some.
        fora=await p.evaluate("velho=>velho?velho.flatMap((o,i)=>{const n=s.layout[i];return o===n||s.levels[i]===0&&n===null||!(o>0&&lotUnlocked(o,s.levels[0]))&&(n<0||lotUnlocked(n,s.levels[0]))?[]:[[i,o,n]]}):[]",r[1])
        ok(nome+' abre com os mesmos níveis, lotes e tropas',n[0][:k]==r[0] and not fora and n[2]==r[2] and n[3]==r[3],[n[2:],r[2:],fora])
        v=await p.evaluate("(()=>{const v=vipView(s);return [v.nivel,v.pontos,v.ativo,v.restante>0]})()");ok(nome+' VIP no formato novo',v[0]>=1 and v[1]>=0 and v[2]==v[3],v)
        await p.evaluate("vipTela()");ok(nome+' tela VIP',await p.locator('.vip-ativacao').count()==1);await p.evaluate("closeAll()")
    ok('partidas antigas sem erro',not p.erros,p.erros)

async def interrompe(b):
    # Fecha a aba no meio de uma obra e de um arraste: ao voltar, a obra segue e o destaque é o certo
    p=await pagina(b);await p.evaluate("cmd('build',{i:1,lot:suggestParcel(s,1)})");await p.wait_for_function("s.jobs.length===1",timeout=8000)
    await p.evaluate("(()=>{cams[0][0]+=60;glideTo(0,0,1.2,900)})()");c=p.context;await p.close();p=await c.new_page();p.erros=[];p.on('pageerror',lambda e:p.erros.append(str(e)));await recarrega(p)
    ok('obra segue depois de fechar no meio',await p.evaluate("s.jobs.some(j=>j.i===1)||s.levels[1]===1"))
    await p.wait_for_function("s.levels[1]===1",timeout=15000)
    ok('sem indicador órfão nem erro',await p.evaluate("!document.querySelector('.obra-btn')") and not p.erros,p.erros)

async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch(args=['--no-sandbox']);casos=[agrupamento,indicadores,quadro,antigos,interrompe]
        if len(sys.argv)>1:casos=[f for f in casos if f.__name__ in sys.argv[1:]]
        for f in casos:
            try:await f(b)
            except Exception as e:ok(f.__name__,False,e)
        await b.close()
asyncio.run(main());sys.exit(1 if falhas else 0)

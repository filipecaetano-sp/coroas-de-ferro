"""Jornada 0.75. Configuração do mundo só antes de jogar. Depois, confirmação e persistência reais."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
dest=os.getenv('CAPTURAS')
def foto(p,n):
    if dest:
        Path(dest).mkdir(parents=True,exist_ok=True)
        p.screenshot(path=str(Path(dest)/(n+'.png')))
def abrir(p,path):
    p.goto(path.resolve().as_uri()+'?sem-intro',timeout=80000)
    p.wait_for_function("typeof artReady!=='undefined'&&artReady&&!!s&&sceneFrames>2",timeout=60000)
def preparar(p,path):
    abrir(p,path)
    p.evaluate("""async()=>{const w=pioneerWorld(Date.now());Object.assign(w.story,{tutorial:'concluido',premio:true,prologo:true,semDicas:true})
      w.perfil.registrado=true;w.perfil.nome='Isaura';w.perfil.convite=false
      w.levels=w.levels.map((l,i)=>i<17?14:0);w.levels[0]=40;w.r=[35000000,35000000,8000000,5000000];w.army=[900,1300,600,80];ensureLayout(w);w.savedAt=Date.now()
      if(!valid(w))throw Error('Partida de ensaio inválida')
      const db=await gateway.db;await new Promise((r,f)=>{const t=db.transaction('data','readwrite');t.objectStore('data').put(w,'world');t.oncomplete=r;t.onerror=f})}""")
    abrir(p,path)
    assert p.evaluate('s.levels[0]===40')
    p.evaluate('''()=>{closeAll();switchMap(1);center(s.base);cams[1][2]=.76}''')
    p.wait_for_timeout(1400)
def cabe(p):
    p.wait_for_timeout(350)
    return p.evaluate("()=>{const a=document.querySelector('aside');return a.scrollWidth<=a.clientWidth+2&&[...a.querySelectorAll('img')].every(i=>!i.complete||i.naturalWidth>0)}")
with sync_playwright() as pl:
    b=pl.chromium.launch(executable_path=os.getenv('CHROME') or pl.chromium.executable_path,args=['--no-sandbox'])
    erros=[]
    gravar=os.getenv('GRAVAR')
    p=b.new_page(viewport={'width':393,'height':851},**({'record_video_dir':gravar,'record_video_size':{'width':394,'height':852}} if gravar else {}))
    p.on('pageerror',lambda e:erros.append(str(e)))
    if os.getenv('ANTERIOR'):
        preparar(p,Path(os.environ['ANTERIOR']))
        foto(p,'mapa-074')
    caminho=Path('Coroas-de-Ferro.html')
    preparar(p,caminho)
    foto(p,'mapa-075')
    if gravar:
        p.wait_for_timeout(1800)
        p.evaluate('()=>zoomStep(1.48)')
        p.wait_for_timeout(1500)
    assert p.evaluate("""()=>{const j={action:'scout',kind:'out',start:10,end:3010,p:[1,1]}
      const ida=colunaPonta(j,1509),fig=colunaFiguras(j);j.kind='back'
      return Math.abs(ida-COLUNA.n/2)<1&&Math.abs(colunaPonta(j,1510)-COLUNA.n/2)<1&&fig.l.length===1&&fig.l[0].tipo==='batedor'&&colunaPonta({...j,kind:'hold'},501)===null&&
       ['wood','food','stone','iron'].every(k=>textures.has('map_'+k+'_4'))}""")
    p.evaluate('()=>{switchMap(0);closeAll();settings()}')
    assert p.get_by_text('Área do desenvolvedor').count()==0
    p.evaluate('()=>{closeAll();resources()}')
    p.get_by_text('Legado do reino',exact=True).first.click(timeout=7000)
    p.wait_for_selector('.lg-obra')
    for w,h in ([(393,851)] if gravar else [(320,568),(1366,768),(393,851)]):
        p.set_viewport_size({'width':w,'height':h})
        assert cabe(p),[w,h]
        if w==393:foto(p,'legado')
    p.locator('.lg-obra .go').first.click()
    if gravar:p.wait_for_timeout(900)
    p.locator('[data-nao]').click()
    assert p.evaluate('!s.legado')
    p.locator('.lg-obra .go').first.click()
    if gravar:p.wait_for_timeout(1200)
    p.locator('[data-sim]').click()
    p.wait_for_function('s.legado?.i===0')
    assert p.evaluate('s.legado.obras[0]===1&&s.r[0]===13000000')
    p.wait_for_timeout(600)
    if gravar:p.wait_for_timeout(2600)
    foto(p,'investimento')
    abrir(p,caminho)
    assert p.evaluate('s.legado?.obras[0]===1&&legadoBonus(s,"carga")===.08')
    p.evaluate('()=>{closeAll();legadoUI()}')
    assert p.locator('.lg-obra .go').count()==0
    assert p.evaluate("""()=>{const m={original:[2,6,2,0],a:[2,4,0,0],wounds:[0,1,1,0],loss:[0,1,1,0],guard:[0,0,20,0],battle:{formation:4}}
      const h=leituraTatica(m);return h.includes('Chuva de flechas')&&h.includes('bt-barra')&&h.includes('vantagem')}""")
    assert not erros,erros
    if gravar:
        p.wait_for_timeout(1600)
        p.close()
    b.close()
    print('Mapa, batedor, Legado, confirmação, persistência e leitura tática OK', 'gravação' if gravar else 'três resoluções')

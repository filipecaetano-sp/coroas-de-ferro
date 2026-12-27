"""Caçadas, vigor, chefes e os quarenta castelos no navegador. Uso: python3 cacadas-ui-test.py [cacar|vigor|chefe|castelos|todos]
'todos' roda três partes por vez. CAPTURAS=pasta guarda as telas (ESCALA=2 para mostrar a alguém)."""
import json,os,pathlib,subprocess,sys
from playwright.sync_api import sync_playwright
RAIZ=pathlib.Path(__file__).resolve().parent;URL=(RAIZ/'Coroas-de-Ferro.html').as_uri()+'?sem-intro';CAP=os.environ.get('CAPTURAS');falhas=[]
def ok(nome,cond,extra=''):
    if not cond:falhas.append(nome)
    print('ok' if cond else 'FALHA',nome,'' if cond else str(extra)[:400],flush=True)
BASE='''w=>{const n=pioneerWorld(Date.now());for(const k of Object.keys(w))delete w[k];Object.assign(w,n);Object.assign(w.story,{tutorial:'concluido',premio:true,prologo:true,semDicas:true});w.perfil.registrado=true;w.perfil.nome='Isaura';w.perfil.convite=false;
w.jobs=[];w.levels=w.levels.map((l,i)=>UNLOCKS[i].nivel<=9&&i<17?8:0);w.levels[0]=9;delete w.layout;delete w.cityLayoutRevision;ensureLayout(w);w.army=[260,120,40,0];w.r=[90000,90000,30000,9000]}'''
# Pontos de coleta por perto, fora do acampamento da campanha.
PONTOS='const pt=[];for(let r=2;r<14;r++)for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){const q=[w.base[0]+dx,w.base[1]+dy];if(inRealm(q)&&tile(q).k>=0&&tile(q).k<4&&!same(q,first)&&!pt.some(x=>same(x,q)))pt.push(q)}'
class Jogo:
    def __init__(j,pl,w=393,h=851,toque=True):
        j.b=pl.chromium.launch(args=['--no-sandbox']);j.w,j.h=w,h;j.erros=[]
        j.c=j.b.new_context(viewport={'width':w,'height':h},device_scale_factor=float(os.environ.get('ESCALA','1')),has_touch=toque,is_mobile=toque);j.p=j.c.new_page();j.p.set_default_timeout(10000)
        j.p.on('pageerror',lambda x:j.erros.append(str(x)));j.p.on('console',lambda m:m.type=='error' and j.erros.append(m.text))
        if toque:j.cdp=j.c.new_cdp_session(j.p)
        j.abrir()
    def abrir(j):j.p.goto(URL,timeout=60000);j.p.wait_for_function('typeof artReady!="undefined"&&artReady&&!!s&&sceneFrames>2',timeout=60000)
    def ev(j,x,a=None):return j.p.evaluate(x,a)
    def dorme(j,ms):j.p.wait_for_timeout(ms)
    def foto(j,n):
        if CAP:pathlib.Path(CAP).mkdir(parents=True,exist_ok=True);j.p.screenshot(path=f'{CAP}/{n}.png')
    def ate(j,c,ms=8000):
        try:j.p.wait_for_function(c,timeout=ms);return True
        except Exception:return False
    # Grava um estado preparado e reabre, como se o jogo tivesse sido fechado.
    def estado(j,f):
        j.ev('''src=>{const w=structuredClone(s);(0,eval)('('+src+')')(w);w.savedAt=Date.now();return gateway.db.then(d=>new Promise((r,f)=>{const t=d.transaction('data','readwrite');t.objectStore('data').put(w,'world');t.oncomplete=r;t.onerror=f}))}''',f);j.abrir()
    def toque(j,tipo,*pts):j.cdp.send('Input.dispatchTouchEvent',{'type':tipo,'touchPoints':[{'x':x,'y':y,'id':k+1} for k,(x,y) in enumerate(pts)]})
    def fim(j):ok('sem erro de console',not j.erros,j.erros);j.b.close()


FORTE=BASE.replace('?8:0','?15:0').replace('<=9&&','<=16&&').replace('w.levels[0]=9','w.levels[0]=16').replace('w.army=[260,120,40,0]','w.army=[2600,1300,700,150]')
# Criatura vencível, que mora aqui por mais algumas horas.
ACHA='()=>{const m=monstrosPerto(s,s.base,40).filter(m=>!cacaBloqueio(s,m)&&!cacaEspecie(m.e).covil&&m.fim-s.t>4*3600000&&cacaEscala(s,s,m)?.r.win).sort((a,b)=>distance(a.p,s.base)-distance(b.p,s.base))[0];return m&&{p:m.p,id:m.id,e:m.e,n:m.n}}'

def cacar(pl):
    j=Jogo(pl);j.estado(FORTE);m=j.ev(ACHA);ok('há criatura vencível por perto',bool(m),m)
    # Toque direto no mapa, sem menu.
    j.ev('p=>{closeAll();switchMap(1);center(p);cams[1][2]=1}',m['p']);j.dorme(1300)
    x,y=j.ev('p=>{const [a,b]=cacaPe({p});return screen(a,b-14)}',m['p']);j.toque('touchStart',(x,y));j.toque('touchEnd')
    ok('toque na criatura abre a ficha',j.ate("document.querySelector('aside [data-cacar]')"),[x,y,j.ev("document.querySelector('aside').innerText.slice(0,120)")]);j.dorme(300);j.foto('caca-ficha')
    txt=j.ev("document.querySelector('aside').innerText");ok('ficha mostra nível, dificuldade e recompensa',str(m['n']) in txt and 'Recompensas' in txt and ('Vitória prevista' in txt),txt[:300])
    custo=j.ev('e=>cacaEspecie(e).vigor',m['e']);antes=j.ev('[vigorLivre(s),vigorTotal(s),sum(s.army)]')
    j.p.locator('aside button',has_text='Escolher tropas').tap();j.dorme(300);j.foto('caca-tropas');ok('escolha manual de tropa',j.ev("document.querySelectorAll('.cc-tropa input').length")>=2)
    j.p.locator('aside [data-cacar]').tap();ok('marcha partiu',j.ate("s.jobs.some(j=>j.alvo&&j.kind==='out')"),j.ev("document.body.innerText.slice(0,200)"))
    d=j.ev('[vigorLivre(s),vigorTotal(s),sum(s.army)]');ok('vigor reservado, ainda não gasto',d[0]==antes[0]-custo and d[1]==antes[1] and d[2]<antes[2],[antes,d,custo])
    # Fecha o jogo na estrada e volta quando a tropa está chegando.
    j.estado("w=>{const j=w.jobs.find(j=>j.alvo);j.start-=j.end-w.t-3500;j.end=w.t+3500;}");j.ev('p=>{closeAll();switchMap(1);center(p);cams[1][2]=1}',m['p'])
    ok('a luta acontece à vista',j.ate('s.jobs.some(j=>cacaLutando(j))',12000));j.dorme(1500);j.foto('caca-luta');ok('cena desenhada para o jogador',j.ate('cenaMarcas.has("voz")',5000),j.ev('[...cenaMarcas]'))
    ok('a pintura do mapa já não tem a criatura em luta',j.ev('id=>!cacaPintadas.some(c=>c.m&&c.m.id===id)',m['id']))
    ok('vitória contada uma vez',j.ev('e=>s.caca.abates[e]',m['e'])==1);ok('vigor cobrado na luta',j.ev('vigorTotal(s)')<=antes[1]-custo+1)
    ok('a cena termina e a tropa volta',j.ate("!s.jobs.some(j=>cacaLutando(j))",9000) and j.ev("s.jobs.some(j=>j.alvo&&j.kind==='back')"));j.dorme(700);j.foto('caca-volta')
    j.ev("()=>{closeAll();detail(s.mail.findIndex(m=>m.alvo))}");j.dorme(400);j.foto('caca-relatorio');t2=j.ev("document.querySelector('aside').innerText");ok('relatório da caçada no correio','Vitória' in t2 or 'vencid' in t2,t2[:200])
    j.fim()

def vigor(pl):
    j=Jogo(pl);j.estado(FORTE.replace('w.r=[','w.vigor={n:31,t:w.t};w.inventory={...w.inventory,vigor10:3,vigor50:1};w.r=['))
    ok('indicador junto do retrato',j.ate("document.querySelector('.vigor-hud')") and '31' in j.ev("document.querySelector('.vigor-hud').textContent"),j.ev("document.querySelector('.vigor-hud')?.textContent"))
    a,b=j.ev("[document.querySelector('.governor-hud').getBoundingClientRect(),document.querySelector('.vigor-hud').getBoundingClientRect()].map(r=>[r.left,r.bottom,r.top])");ok('fica logo abaixo do governante',abs(a[0]-b[0])<30 and 0<=b[2]-a[1]<40,[a,b])
    j.p.locator('.vigor-hud').tap();ok('toque abre o painel',j.ate("/Recuperar agora/.test(document.querySelector('aside').innerText)"));j.dorme(300);j.foto('vigor')
    j.p.locator('.mi-cartao button').first.tap();j.p.locator('.pergunta [data-sim]').tap();ok('poção soma e sai do inventário',j.ate("vigorTotal(s)>=41&&itemCount(s,'vigor10')<3"),j.ev("[vigorTotal(s),itemCount(s,'vigor10')]"))
    # O tempo com o jogo fechado também conta, e a barra não passa do máximo por tempo.
    j.estado('w=>{w.vigor={n:20,t:w.t-3600000}}');ok('uma hora fechado devolve doze pontos',j.ev('vigorTotal(s)')==32,j.ev('vigorTotal(s)'))
    j.estado('w=>{w.vigor={n:20,t:w.t-40*3600000}}');ok('tempo não passa do máximo',j.ev('vigorTotal(s)')==100,j.ev('vigorTotal(s)'))
    j.estado('w=>{w.vigor={n:2,t:w.t}}');m=j.ev(ACHA);j.ev('p=>cacaAlvoUI(p)',m['p']);ok('sem vigor, a ficha explica e oferece recuperar',j.ate("/Faltam \\d+ de vigor/.test(document.querySelector('aside').innerText)&&!document.querySelector('aside [data-cacar]')"))
    r=j.ev("m=>decide(s,{commandId:'x1',worldId:'vale-01',expectedVersion:s.v,type:'march',payload:{p:m.p,a:[50,0,0,0],action:'cacar',formation:0,alvo:m.id}},null).error",m);ok('o motor recusa mesmo se a tela falhar',bool(r),r)
    j.fim()

def chefe(pl):
    j=Jogo(pl);j.estado(FORTE.replace('<=16&&','<=22&&').replace('w.levels[0]=16','w.levels[0]=22').replace('[2600,1300,700,150]','[5000,2500,1500,500]').replace('w.r=[',"w.cacadas={vagas:{},chefes:[{id:'gigante:9',e:'gigante',n:20,p:null,nasce:w.t,vai:w.t+9e7,total:400000,vida:300000,dano:{3:100000},golpes:{3:2}}],marca:{gigante:chefeCiclo('gigante',w.t),rei:chefeCiclo('rei',w.t)},historico:[]};{const c=w.cacadas.chefes.pop();c.p=chefeLugar(w,'gigante',9);w.cacadas.chefes.push(c)}w.r=["))
    ok('chefe preparado é válido',j.ev("valid(s)&&s.cacadas.chefes.length===1"),j.ev('JSON.stringify(s.cacadas)'))
    j.ev('()=>{closeAll();switchMap(1);center(s.cacadas.chefes[0].p);cams[1][2]=.8}');j.dorme(1400);j.foto('chefe-mapa');j.ev('()=>cacaAlvoUI(s.cacadas.chefes[0].p)');ok('ficha do chefe tem fases e placar',j.ate("document.querySelectorAll('.cc-fases>div').length>=3"));j.dorme(300);j.foto('chefe-ficha')
    j.p.locator('aside [data-cacar]').first.tap();ok('assalto partiu',j.ate("s.jobs.some(j=>j.alvo&&j.kind==='out')"));v=j.ev('s.cacadas.chefes[0].vida')
    j.estado("w=>{const j=w.jobs.find(j=>j.alvo);j.start-=j.end-w.t-2500;j.end=w.t+2500}");j.ev('()=>{closeAll();switchMap(1);center(s.cacadas.chefes[0].p);cams[1][2]=.8}');ok('o dano fica no chefe',j.ate(f'(s.cacadas.chefes[0]?.vida??0)<{v}',12000),v);j.dorme(2200);j.foto('chefe-luta')
    d=j.ev("[s.cacadas.chefes[0].total-s.cacadas.chefes[0].vida,Object.values(s.cacadas.chefes[0].dano).reduce((a,b)=>a+b,0)]");ok('dano somado por governante confere com a vida perdida',d[0]==d[1],d)
    j.ev("()=>{closeAll();pavilhaoUI('chefes')}");j.dorme(400);j.foto('chefe-placar');ok('sem prêmio antes do fim',not j.ev("s.mail.some(m=>/caiu/.test(m.titulo||''))"));j.fim()

def castelos(pl):
    j=Jogo(pl);j.estado(FORTE)
    r=j.ev("""()=>{const t=document.createElement('canvas');t.width=t.height=48;const x=t.getContext('2d',{willReadFrequently:true}),vistos=[],o=[];for(let n=1;n<=40;n++){const im=textures.get('castelo_'+n);x.clearRect(0,0,48,48);x.drawImage(im,0,0,48,48);const d=x.getImageData(0,0,48,48).data;let dif=0,cheio=0;if(vistos.length){const v=vistos.at(-1);for(let k=0;k<d.length;k++)dif+=Math.abs(d[k]-v[k])}for(let k=3;k<d.length;k+=4)if(d[k]>40)cheio++;vistos.push(d.slice());o.push([n,Math.round(dif/2304),cheio])}return {o,cache:[...casteloProntos.keys()].length}}""")
    ok('os quarenta castelos são pintados e nenhum repete o anterior',all(d>=1 or n==1 for n,d,c in r['o']) and all(c>500 for n,d,c in r['o']),r['o']);ok('memória guarda poucos por vez',r['cache']<=29,r['cache'])
    j.ev('()=>{closeAll();buildingUI(0)}');ok('prévia mostra hoje e o próximo',j.ate("document.querySelectorAll('.ct-previa img,.ct-par img').length>=2"),j.ev("document.querySelector('aside').innerHTML.slice(0,900)"));j.dorme(300);j.foto('castelo-previa')
    j.ev('()=>{closeAll();switchMap(0);cams[0]=[0,0,.6];clampTownCamera()}');j.estado('w=>{w.jobs=[];w.levels=w.levels.map(l=>l?Math.max(l,16):0);w.r=w.r.map(()=>cap(w));act(w,"build",{i:0},w);const j=w.jobs.at(-1);j.end=w.t+2500;j.start=Math.min(j.start,w.t-1000)}')
    ok('obra termina e o castelo se transforma',j.ate('s.levels[0]===17',9000) and j.ate('casteloObra&&casteloObra.para===17',9000),j.ev('[s.levels[0],s.jobs.length]'));j.ev('()=>closeAll()');ok('a transformação acaba sozinha',j.ate('!casteloObra',12000));j.foto('castelo-17')
    j.fim()

if __name__=='__main__':
    PARTES={f.__name__:f for f in [cacar,vigor,chefe,castelos]};alvo=sys.argv[1] if len(sys.argv)>1 else 'todos'
    if alvo=='todos':
        fila=list(PARTES);vivos=[];erro=0
        while fila or vivos:
            while fila and len(vivos)<3:n=fila.pop(0);vivos.append((n,subprocess.Popen([sys.executable,__file__,n],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)))
            n,pr=vivos.pop(0);o,_=pr.communicate();print(f'== {n}: '+('ok' if not pr.returncode else 'FALHA'));erro|=pr.returncode
            print('\n'.join(l for l in o.splitlines() if not l.startswith('ok ')))
        sys.exit(erro)
    with sync_playwright() as pl:PARTES[alvo](pl)
    print('FALHAS' if falhas else 'OK',alvo,falhas);sys.exit(bool(falhas))

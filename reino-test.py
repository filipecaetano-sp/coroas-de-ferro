"""Reconstrução do reino no navegador: mover construções segurando o dedo, coleta com permanência e disputa de ponto, requisitos do
castelo, sons e etapas visuais da cidade. Uso: python3 reino-test.py [mover|coleta|requisitos|sons|etapas|gratis|agenda|todos]
'todos' roda três partes por vez. CAPTURAS=pasta guarda as telas."""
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
        j.c=j.b.new_context(viewport={'width':w,'height':h},has_touch=toque,is_mobile=toque);j.p=j.c.new_page();j.p.set_default_timeout(10000)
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

# Onde a construção i aparece na tela, um lote livre, um ocupado e um bloqueado, todos visíveis.
ALVO='''(i)=>{const k=cityItems.find(k=>k.i===i&&k.art),c=lotCenter(s.layout[i]);let m=null;
 for(const zz of [.9,.7,.55,cityFitZoom()]){for(const l of CITY_LOTS.filter(l=>l.id!==s.layout[i]&&loteSituacao(i,l.id)==='livre')){const [lx,ly]=lotCenter(l.id);cams[0]=[(k.x+lx)/2,(k.y+ly)/2+40,zz];clampTownCamera();z=scaleNow();const T=(x,y)=>[W/2+(x-cams[0][0])*z,H/2+(y-cams[0][1])*z],vis=([x,y])=>x>24&&x<W-24&&y>110&&y<H-230,
   de=T(k.x,k.y-k.h*.45),centro=T(...c),livre=T(lx,ly);if(!vis(de)||!vis(livre)||predioNoPonto(...worldPoint(...de))!==i)continue
   const outro=q=>{const o=CITY_LOTS.filter(o=>loteSituacao(i,o.id)===q).map(o=>[o.id,T(...lotCenter(o.id))]).find(o=>vis(o[1]));return o||null}
   m={de,centro,livre,lote:l.id,atual:s.layout[i],ocupado:outro('ocupado'),bloqueado:outro('bloqueado')};saveCam();return m}}return m}'''
# Distância entre o desenho e o centro do lote: a mesma em qualquer lote.
DESVIO='()=>{const k=cityItems.find(k=>k.i===9&&k.art),[x,y]=lotCenter(s.layout[9]);return [Math.round(k.x-x),Math.round(k.y-y)]}'
def arrastar(j,a,destino,soltar=True):
    dx,dy=destino[0]-a['centro'][0],destino[1]-a['centro'][1];x,y=a['de'];j.toque('touchStart',(x,y));j.dorme(600)
    for k in range(1,9):j.toque('touchMove',(x+dx*k/8,y+dy*k/8));j.dorme(25)
    j.dorme(120)
    if soltar:j.toque('touchEnd');j.dorme(120)
def mover(pl):
    for w,h in [(393,851),(320,568)]:
        j=Jogo(pl,w,h);t=f'{w}: ';j.estado(BASE);i=9;a=j.ev(ALVO,i);ok(t+'há lote livre à vista',a is not None,j.ev('JSON.stringify([s.layout,CITY_LOTS.map(l=>loteSituacao(9,l.id))])'))
        antes=j.ev('s.layout.slice()')
        # Toque curto continua abrindo a construção; arraste rápido continua movendo a câmera.
        j.p.touchscreen.tap(*a['de']);ok(t+'toque curto não entra em edição',j.ev('!placement') and j.ate('!!ring||!!panel'));j.ev('closeAll();closeRing()');j.dorme(200)
        cam=j.ev('cams[0].slice()');x,y=a['de'];j.toque('touchStart',(x,y))
        for k in range(1,7):j.toque('touchMove',(x+10*k,y+12*k));j.dorme(20)
        j.dorme(600);ok(t+'rolagem não entra em edição e move a câmera',j.ev('!placement') and j.ev('cams[0].slice()')!=cam);j.toque('touchEnd');j.dorme(400)
        # Dois dedos: zoom, nunca edição.
        a=j.ev(ALVO,i);x,y=a['de'];z=j.ev('cams[0][2]');j.toque('touchStart',(x,y));j.toque('touchStart',(x,y),(x+60,y+60))
        for k in range(1,7):j.toque('touchMove',(x-6*k,y-6*k),(x+60+8*k,y+60+8*k));j.dorme(30)
        j.dorme(500);j.toque('touchEnd');j.dorme(300);ok(t+'pinça dá zoom sem editar',j.ev('!placement') and j.ev('cams[0][2]')!=z,[z,j.ev('cams[0][2]')])
        # Segurar abre a edição, com a grade e a legenda.
        a=j.ev(ALVO,i);j.dorme(300);arrastar(j,a,a['livre'],False);ok(t+'grade à vista ao segurar',j.ev('!!placement&&placement.i===9&&!!document.querySelector(".placement-legenda")'));ok(t+'destaca o lote livre',j.ev('placement?.lot')==a['lote'],[j.ev('JSON.stringify(placement)'),a]);j.foto(f'mover-{w}-livre')
        j.toque('touchEnd');j.dorme(150);ok(t+'soltar pede confirmação',j.ev('!!placement&&!document.querySelector("#confirmPlace").disabled') and j.ev('s.layout[9]')==a['atual'])
        j.p.locator('#cancelPlace').click();j.dorme(200);ok(t+'cancelar mantém a posição e esconde a grade',j.ev('!placement') and j.ev('s.layout')==antes)
        for q in ('ocupado','bloqueado'):
            a=j.ev(ALVO,i)
            if not a[q]:continue
            j.dorme(200);arrastar(j,a,a[q][1],False);txt=j.p.locator('#placementStatus').inner_text();j.foto(f'mover-{w}-{q}');j.toque('touchEnd');j.dorme(150)
            ok(t+q+' é recusado e volta ao lote anterior',j.ev('placement?.lot')==a['atual'] and j.ev('s.layout')==antes and len(txt)>5,[txt,j.ev('placement?.lot')]);j.p.locator('#cancelPlace').click();j.dorme(150)
        desvio=j.ev(f'JSON.stringify(({DESVIO})())');a=j.ev(ALVO,i);j.dorme(250);arrastar(j,a,a['livre']);j.p.locator('#confirmPlace').click();ok(t+'confirmar move',j.ate(f"s.layout[9]==={a['lote']}&&!placement"))
        d=j.ev('s.layout.slice()');ok(t+'só ela mudou de lugar',[k for k in range(len(d)) if d[k]!=antes[k]]==[9],d);j.foto(f'mover-{w}-novo')
        ok(t+'desenho acompanha',j.ate(f'JSON.stringify(({DESVIO})())==="{desvio}"',3000),[desvio,j.ev(DESVIO)])
        j.abrir();ok(t+'posição volta depois de reabrir',j.ev('s.layout[9]')==a['lote'])
        c=j.ev('(()=>{const k=cityItems.find(k=>k.i===0);cams[0]=[k.x,k.y,1];clampTownCamera();const z=scaleNow();return [W/2+(k.x-cams[0][0])*z,H/2+(k.y-k.h*.45-cams[0][1])*z]})()');j.dorme(300);j.toque('touchStart',c);j.dorme(650);j.toque('touchEnd');ok(t+'castelo explica que é fixo',j.ev('!placement') and j.ate('/não pode ser movid/.test(document.querySelector("#notice").textContent)',3000));j.fim()
    j=Jogo(pl,1366,768,False);j.estado(BASE);a=j.ev(ALVO,9);m=j.p.mouse;ok('mouse: lote à vista',a is not None);j.dorme(200)
    m.move(*a['de']);m.down();j.dorme(600);m.move(a['de'][0]+a['livre'][0]-a['centro'][0],a['de'][1]+a['livre'][1]-a['centro'][1],steps=8);j.dorme(120);m.up();j.dorme(150);j.p.locator('#confirmPlace').click();ok('mouse: segurar e arrastar move',j.ate(f"s.layout[9]==={a['lote']}"))
    a=j.ev(ALVO,9);l=j.ev('s.layout[9]');j.dorme(200);m.move(*a['de']);m.down();j.dorme(600);m.move(a['de'][0]+40,a['de'][1]+10,steps=3);j.ev('window.dispatchEvent(new Event("blur"))');m.up();j.p.keyboard.press('Escape');j.dorme(300)
    if j.ev('!!placement'):j.p.locator('#cancelPlace').click()
    ok('mouse: interromper mantém',j.ate('!placement',3000) and j.ev('s.layout[9]')==l);j.fim()

def coleta(pl):
    j=Jogo(pl);j.estado(BASE.replace("w.army=[260,120,40,0]","w.army=[260,120,40,0];w.base&&0"));j.ev('()=>{const w=s;'+PONTOS+';window.PT=pt}')
    casa=j.ev('s.army.slice()');j.ev("dispatchUI('gather',PT[0])");j.dorme(300);ok('envio mostra carga, ritmo e tempo',all(t in j.p.locator('aside').inner_text() for t in('Vai colher','Tempo no ponto','Ritmo','Carga das tropas')),j.p.locator('aside').inner_text()[:300]);j.foto('coleta-envio');j.ev('closeAll()')
    j.ev("cmd('march',{p:PT[0],a:[120,0,0,0],action:'gather',officer:'Breno'})");ok('marcha sai e a tropa deixa a cidade',j.ate("s.jobs.some(x=>x.kind==='out')") and j.ev('s.army[0]')==casa[0]-120)
    ok('a mesma tropa não sai duas vezes',j.ev("cmd('march',{p:PT[1],a:[200,0,0,0],action:'gather',officer:'Lia'}).then(()=>s.jobs.filter(x=>x.a&&x.kind!=='train').length)")==1)
    j.estado("w=>{const x=w.jobs.find(x=>x.kind==='out');simulate(w,x.end+1);w.t=Date.now();}".replace("simulate(w,x.end+1);w.t=Date.now();","const d=x.end+5-w.t;x.start-=d;x.end-=d;simulate(w,w.t+10)"))
    ok('chegou e ficou no ponto',j.ev("s.jobs.some(x=>x.kind==='hold'&&x.action==='gather')"));j.ev('()=>{const w=s;'+PONTOS+';window.PT=pt}')
    j.ev("target(PT[0])");j.dorme(300);txt=j.p.locator('aside').inner_text();ok('painel do ponto mostra tropas, colhido, ritmo e carga',all(t in txt for t in('Tropas no ponto','120','Ritmo','Carga das tropas','Termina às','Volta quando')),txt[:400]);j.foto('coleta-ponto')
    a=j.ev("coletaEstado(s,s.jobs.find(x=>x.kind==='hold')).colhido");j.dorme(3200);b=j.ev("coletaEstado(s,s.jobs.find(x=>x.kind==='hold')).colhido");ok('a colheita cresce com o tempo',b>=a and j.ev("s.jobs.find(x=>x.kind==='hold').end>s.t"),[a,b])
    j.abrir();ok('fechar e abrir mantém a coleta',j.ev("s.jobs.some(x=>x.kind==='hold'&&x.action==='gather')"))
    j.estado("w=>{const x=w.jobs.find(x=>x.kind==='hold');x.start-=(x.end-x.start)*.4;x.end-=(x.end-x.start)*.3}");col=j.ev("coletaEstado(s,s.jobs.find(x=>x.kind==='hold')).colhido");r0=j.ev('s.r.slice()')
    j.ev("cmd('recall',{i:s.jobs.find(x=>x.kind==='hold').id})");ok('ordem de retorno traz o que já foi colhido',j.ate("s.jobs.some(x=>x.kind==='back')") and abs(sum(j.ev("s.jobs.find(x=>x.kind==='back').loot"))-col)<=max(3,col*.02),[col,j.ev("s.jobs.find(x=>x.kind==='back')?.loot")])
    j.estado("w=>{const x=w.jobs.find(x=>x.kind==='back'),d=x.end+5-w.t;x.start-=d;x.end-=d;simulate(w,w.t+10)}");ok('tropa volta inteira e a carga entra uma vez',j.ev('s.army.slice()')==casa and sum(j.ev('s.r'))>=sum(r0)+col-3,[j.ev('s.army'),casa])
    # Rival ocupa: marca no mapa, painel de disputa e os dois resultados, com carta para os dois lados.
    PREP="w=>{"+PONTOS+";w.mail=[];const b=w.bots[0];b.levels[0]=12;b.levels[3]=5;b.levels[15]=8;b.army=[400,50,0,0];b.region.hostil=1;b.region.shield=0;b.region.clan=-1;b.region.fort=null;w.region.clan=-1;w.region.peace=0;w.region.shield=0;delete w.alliances;ensureAlliances(w);b.jobs=[];w.jobs=[];b.next=w.t+9e8;const poe=(g,p,a,q,ms)=>{const x={id:++g.id,q,kind:'out',action:'gather',p,a,start:w.t-20000,end:w.t-10000,cost:zero(),cause:'march',loot:zero(),wounds:zero(),loss:zero()};a.forEach((n,i)=>g.army[i]-=n);iniciarColeta(w,g,x,ms)};"
    j.estado(PREP+"poe(b,pt[1],[60,0,0,0],'Lia',30000)}");j.ev('()=>{const w=s;'+PONTOS+';window.PT=pt;switchMap(1);const [x,y]=project(PT[1]);cams[1]=[x,y,1]}');j.dorme(700);j.foto('coleta-rival-mapa')
    j.ev('target(PT[1])');j.dorme(250);txt=j.p.locator('aside').inner_text();ok('ponto ocupado avisa e oferece ataque','cupado' in txt and j.p.locator("aside [onclick*=\"dispatchUI('attack'\"]").count()>0,txt[:300]);j.foto('coleta-rival')
    ok('coletar em ponto ocupado é recusado',j.ev("cmd('march',{p:PT[1],a:[10,0,0,0],action:'gather',officer:'Breno'}).then(()=>s.jobs.some(x=>x.kind==='out'))") is False);j.ev('closeAll()')
    total=j.ev('sum(s.army)');j.ev("cmd('march',{p:PT[1],a:[200,100,30,0],action:'attack',confirm:true,officer:'Breno'})");ok('ataque ao ponto parte',j.ate("s.jobs.some(x=>x.kind==='out')"),j.p.locator('#notice').inner_text())
    ANDA="w=>{const x=w.jobs.find(x=>x.kind==='out'),d=x.end-w.t-5;x.start-=d;x.end-=d;simulate(w,w.t+10)}"
    j.estado(ANDA);v=j.ev("({m:s.mail[0]?.title,r:s.bots[0].mail[0]?.title,rj:s.bots[0].jobs.filter(x=>x.kind==='hold').length,n:s.mail.length})");ok('venceu: carta para os dois e o rival deixa o ponto','onquistado' in str(v['m']) and v['r'] and v['rj']==0,v)
    ok('conta as próprias tropas, baixas e feridos',j.ev("sum(s.army)+s.jobs.filter(x=>x.a).reduce((n,x)=>n+sum(x.a)+sum(x.wounds||[]),0)+sum(s.hurt)+sum(s.mail[0].fallen||s.mail[0].mortos||s.mail[0].loss||[])")<=total)
    j.ev('detail(0)');j.dorme(250);j.foto('coleta-relatorio-vitoria');ok('relatório com data, local e resultado',all(t in j.p.locator('aside').inner_text() for t in('/','·')),j.p.locator('aside').inner_text()[:200])
    n=j.ev('s.mail.length');j.abrir();ok('reabrir não repete o combate',j.ev('s.mail.length')==n)
    j.estado(PREP+"w.army=[300,100,0,0];w.levels[3]=5;poe(w,pt[2],[200,80,0,0],'Breno',60000);b.army=[60,0,0,0];const at={id:++b.id,q:'Lia',kind:'out',action:'attack',p:pt[2],a:[40,0,0,0],start:w.t-60000,end:w.t+5,cost:zero(),cause:'march',loot:zero(),wounds:zero(),loss:zero()};b.army[0]-=40;b.jobs.push(at);simulate(w,w.t+10)}")
    v=j.ev("({m:s.mail.map(m=>m.title),h:s.jobs.filter(x=>x.kind==='hold').length,r:s.bots[0].mail[0]?.title})");ok('defendeu: continua coletando e recebe carta',v['h']==1 and any('ponto' in m.lower() for m in v['m']) and v['r'],v);j.ev('detail(0)');j.dorme(250);j.foto('coleta-relatorio-defesa');j.fim()

def requisitos(pl):
    j=Jogo(pl);j.estado(BASE);j.ev('buildingUI(0)');j.dorme(250);n=j.ev('castleNeeds(10).length');f=j.p.locator('.rq-linha').count();ok('castelo mostra todos os requisitos do nível: o que falta em linha, o cumprido em etiqueta',f>0 and f+j.p.locator('.rq-chips .ok').count()==n,[f,n]);j.foto('requisitos-castelo')
    ok('com nível atual, pedido e como cumprir',all(t in j.p.locator('.rq-lista').inner_text() for t in('/9','agora')),j.p.locator('.rq-lista').inner_text())
    j.p.locator('.rq-linha').first.click();j.dorme(250);ok('toque leva à construção',j.p.locator('.rq-linha').count()!=f or 'Muro' in j.p.locator('#menuTitle').inner_text())
    j.ev('planoCasteloUI()');j.dorme(250);ok('plano antecipa seis níveis',j.p.locator('.rq-nivel').count()==6);j.foto('requisitos-plano');j.p.locator("aside [onclick='planoCasteloUI(true)']").click();j.dorme(250);ok('e vai até o último',j.p.locator('.rq-nivel').count()==31 and 'Nível 40' in j.p.locator('.rq-nivel').last.inner_text())
    j.estado("w=>{w.levels[0]=22;w.levels[12]=3;w.levels[4]=3}");ok('castelo já conquistado não é rebaixado nem travado',j.ev('s.levels[0]')==22 and j.ev('plan(s,0).req.length')>0);j.fim()

def sons(pl):
    j=Jogo(pl);ok('nenhum áudio antes do primeiro toque',j.ev('typeof ac==="undefined"||!ac'));j.estado(BASE);j.p.touchscreen.tap(200,430);ok('áudio começa com o toque',j.ate('!!ac&&ac.state==="running"'));j.ev('closeAll();closeRing()')
    ok('todos os sons abrem',j.ev('''async()=>{const r=[];for(const [k,v] of Object.entries(SONS_DADOS)){try{const b=await ac.decodeAudioData(decodeTextureBytes(v).buffer);if(b.duration<.03)r.push(k)}catch(e){r.push(k+':'+e.message)}}return r}''')==[]);ok('são trinta',j.ev('Object.keys(SONS_DADOS).length')>=30)
    j.ev('settings()');j.dorme(250);fx=j.p.locator('.som-linha input[type=range]');ok('três volumes separados',fx.count()==3);j.foto('sons-ajustes')
    j.ev('()=>{const i=[...document.querySelectorAll(".som-linha input[type=range]")];i[0].value=i[0].max*.2;i[0].dispatchEvent(new Event("input",{bubbles:true}));i[0].dispatchEvent(new Event("change",{bubbles:true}));i[1].value=i[1].max*.5;i[1].dispatchEvent(new Event("input",{bubbles:true}));i[1].dispatchEvent(new Event("change",{bubbles:true}))}')
    v=j.ev('[...document.querySelectorAll(".som-linha input[type=range]")].map(i=>volumeSalvo(i.id.slice(4)))');ok('volumes mudam em separado',abs(v[0]-.2)<.02 and abs(v[1]-.5)<.02,v)
    j.p.get_by_role('switch',name='Silenciar tudo').click();j.dorme(200);ok('silenciar zera tudo e guarda os volumes',j.ev('Object.keys(SOM_VOLUMES).reduce((n,k)=>n+audioVolume(k),0)')==0 and abs(j.ev('volumeSalvo(`fx`)')-.2)<.02);j.abrir();ok('escolha volta depois de reabrir',j.ev('localStorage.mudo')=='1' and abs(j.ev('volumeSalvo(`fx`)')-.2)<.02)
    j.ev('creditosUI()');j.dorme(250);t=j.p.locator('aside').inner_text();ok('créditos com autor, licença e origem',all(x in t for x in('Kenney','CC0','Frank Wen','MIT','https://')),t[:300]);j.foto('sons-creditos');j.fim()

def mesa(pl):
    # Mistura: limite de vozes, repetição, distância, segundo plano, laços sem duplicar, memória e coleta que só soa quando a tropa chega.
    j=Jogo(pl);j.estado(BASE);j.p.touchscreen.tap(200,430);ok('mesa: áudio ligado',j.ate('!!ac&&ac.state==="running"'));j.ev('closeAll();closeRing()')
    r=j.ev('''async()=>{const d=n=>new Promise(r=>setTimeout(r,n)),o={};await d(500);let n=0;for(let i=0;i<20;i++)n+=tocar('rec0')?1:0;o.repetido=n
      let pico=0;for(const id of Object.keys(SONS_DADOS).slice(0,60)){tocar(id,{peso:2});pico=Math.max(pico,somVivas.size)}o.pico=pico;o.teto=SOM_VOZES;await d(300)
      const [cx,cy]=cams[0];o.dist=[0,.6,1.2,3].map(k=>+somLugar(cx+k*W*.5/z,cy).vol.toFixed(2));o.lado=[somLugar(cx-W*.4/z,cy).lado,somLugar(cx+W*.4/z,cy).lado]
      const antes=[];const f=tocar;let lista=antes;tocar=(id,q)=>{lista.push(id);return f(id,q)};for(let i=0;i<6;i++)somReceber({recursos:[100,50,20,0],itens:{speed30:1}});await d(400);tocar=f;o.recompensas=antes;return o}''')
    ok('mesmo som repetido no mesmo instante toca uma vez',r['repetido']==1,r);ok('vozes simultâneas têm teto',0<r['pico']<=r['teto'],r)
    ok('distância abaixa até calar e separa os lados',r['dist'][0]>r['dist'][1]>r['dist'][2]>=r['dist'][3]==0 and r['lado'][0]<0<r['lado'][1],r);ok('seis resgates juntos viram uma assinatura só',1<=len(r['recompensas'])<=3 and not any(x in('vitoria','nivel','tropa') for x in r['recompensas']),r['recompensas'])
    # Ida e volta entre cidade e mapa: cada laço existe uma vez, e o volume vai aos poucos.
    r=j.ev('''async()=>{const d=n=>new Promise(r=>setTimeout(r,n)),cria=ac.createBufferSource.bind(ac);let lacos=0;ac.createBufferSource=()=>{const o=cria();const l=Object.getOwnPropertyDescriptor(AudioBufferSourceNode.prototype,'loop');Object.defineProperty(o,'loop',{set(v){if(v)lacos++;l.set.call(o,v)},get(){return l.get.call(o)}});return o}
      const ligados=Object.values(SOM_LACOS).filter(Boolean).length;for(let i=0;i<6;i++){switchMap(1-world);await d(900)}const agora=Object.values(SOM_LACOS).filter(Boolean).length;return {ligados,agora,lacos}}''')
    ok('alternar cidade e mapa não duplica laço de ambiente',r['agora']<=r['ligados']+r['lacos'] and r['lacos']==r['agora']-r['ligados'] and r['agora']>=2,r)
    r=j.ev('''async()=>{const d=n=>new Promise(r=>setTimeout(r,n)),o={},l=()=>Object.values(SOM_LACOS).filter(Boolean).length,esconde=v=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>v});document.dispatchEvent(new Event('visibilitychange'))}
      o.antes=l();tocar('sino');tocar('vitoria');esconde(true);await d(400);o.parado=ac.state;o.vozes=somVivas.size;o.recusa=tocar('sino');esconde(false);await d(900);o.volta=ac.state;o.depois=l();return o}''')
    ok('segundo plano cala tudo e a volta não duplica',r['parado']=='suspended' and r['vozes']==0 and not r['recusa'] and r['volta']=='running' and r['depois']==r['antes'],r)
    r=j.ev('''async()=>{const d=n=>new Promise(r=>setTimeout(r,n));for(const id of Object.keys(SONS_DADOS))await somLer(id);const cheio=somMb();await d(4200);somFaxina();return [+cheio.toFixed(1),+somMb().toFixed(1),SOM_CACHE_MB]}''');ok('som aberto não passa do teto de memória',r[1]<=r[2],r)
    # Os quatro recursos, um por vez: nada antes de a tropa chegar; na chegada, o som do recurso certo.
    for k,nome in enumerate(['madeira','comida','pedra','ferro']):
        j.estado("w=>{let p=null;for(let r=3;r<40&&!p;r++)for(let a=-r;a<=r&&!p;a++)for(const q of [[w.base[0]+a,w.base[1]+r],[w.base[0]+r,w.base[1]+a],[w.base[0]+a,w.base[1]-r]])if(inRealm(q)&&tile(q).k===%d)p=q;w.jobs=[];w.army=[60,0,0,0];act(w,'march',{p,a:[40,0,0,0],action:'gather',formation:0,officer:officers[0]});const x=w.jobs.find(x=>x.kind==='out'),d=x.end-w.t-5200;x.start-=d;x.end-=d}"%k)
        j.p.touchscreen.tap(200,430);j.ate('!!ac&&ac.state==="running"');j.ev('closeAll();closeRing()')
        r=j.ev('''async()=>{const d=n=>new Promise(r=>setTimeout(r,n)),l=[],f=tocar,g=s.jobs.find(x=>x.action==='gather');if(!g)return null;tocar=(id,q)=>{l.push([id,s.jobs[0]?.kind]);return f(id,q)};if(!world)switchMap(1);const [x,y]=project(g.p);cams[1]=[x,y,.8]
          for(let i=0;i<60&&s.jobs[0]?.kind!=='hold';i++)await d(200);await d(700);tocar=f;const c=l.filter(q=>q[0].startsWith('coleta'));return {fase:s.jobs[0]?.kind,sons:c,cena:!!s.jobs[0]&&tile(s.jobs[0].p).k}}''')
        ok('coleta de '+nome+' soa quando a tropa começa a colher',r and r['fase']=='hold' and r['sons'] and r['sons'][0]==['coleta%d'%k,'hold'],r)
    j.fim()

def etapas(pl):
    j=Jogo(pl);vistas=[]
    for l,e in [(1,0),(3,0),(4,1),(7,1),(8,2),(10,2),(11,3),(25,3)]:
        j.estado(f"w=>{{({BASE})(w);w.levels=w.levels.map((q,i)=>UNLOCKS[i].nivel<={min(l,9)}&&i<17?{max(1,l-1)}:0);w.levels[0]={l};delete w.layout;delete w.cityLayoutRevision;ensureLayout(w)}}");j.dorme(700)
        r=j.ev('({e:cityStage(),n:ETAPAS_CIDADE[cityStage()].nome,v:document.querySelector("canvas").width>0,l:s.layout.filter(x=>x>=0).length})');ok(f'castelo {l}: {r["n"]}',r['e']==e,r);vistas.append(r['n']);j.foto(f'etapa-{l:02d}')
    ok('quatro aparências na subida',len(set(vistas))==4,vistas)
    ok('ladrilhos das etapas abrem',(r:=j.ev('''async()=>{const ruins=[],nomes=[...textures.keys()].filter(k=>/^cidade_e[0-2]_/.test(k));for(const k of nomes)try{const i=new Image();i.src=textures.get(k).src;await i.decode();if(i.naturalWidth<100)ruins.push(k)}catch(e){ruins.push(k+e.message)}return [nomes.length,ruins]}'''))==[54,[]],r);j.fim()

def gratis(pl):
    j=Jogo(pl);j.estado(BASE.replace('w.army=','w.levels[2]=8;w.army='));a=j.ev('s.army[0]');j.ev("cmd('train',{i:0,n:20})");ok('treino curto fica grátis com VIP ativo',j.ate("s.jobs.some(x=>x.kind==='train')") and j.ev("vipAtivo(s)&&freeState(s,s.jobs.find(x=>x.kind==='train')).elegivel"));j.ev("cmd('build',{i:1})");j.ate("s.jobs.some(x=>x.kind==='build')")
    j.ev('()=>{const k=cityItems.find(k=>k.i===2);cams[0]=[k.x,k.y,.9]}');ok('medalhão no quartel',j.ate("[...document.querySelectorAll('.obra-btn.gratis-medalha')].some(b=>+b.dataset.obra===s.jobs.find(x=>x.kind==='train').id)"));j.foto('gratis-treino')
    # O medalhão acompanha a construção em arraste e zoom.
    d='()=>{const b=[...document.querySelectorAll(".obra-btn.gratis-medalha")].find(b=>+b.dataset.obra===s.jobs.find(x=>x.kind==="train")?.id).getBoundingClientRect(),k=cityItems.find(k=>k.i===2),z=scaleNow();return [b.x+b.width/2-(W/2+(k.x-cams[0][0])*z),(b.y+b.height/2-(H/2+(k.y-cams[0][1])*z))/z]}'
    p0=j.ev(d);j.ev('()=>{cams[0][0]+=60;cams[0][1]+=40}');j.dorme(150);p1=j.ev(d);j.ev('()=>{cams[0][2]=.7}');j.dorme(150);p2=j.ev(d);ok('medalhão acompanha arraste e zoom',abs(p0[0]-p1[0])<3 and abs(p0[1]-p1[1])<4 and abs(p0[0]-p2[0])<4,[p0,p1,p2])
    j.ev("()=>{const b=[...document.querySelectorAll('.obra-btn.gratis-medalha')].find(b=>+b.dataset.obra===s.jobs.find(x=>x.kind==='train').id);for(let i=0;i<6;i++)b.click()}");ok('toques repetidos entregam a tropa uma vez e só dessa fila',j.ate("!s.jobs.some(x=>x.kind==='train')") and j.ev('s.army[0]')==a+20 and j.ev("s.jobs.some(x=>x.kind==='build')"))
    j.dorme(500);ok('sem crédito tardio',j.ev('s.army[0]')==a+20)
    j.estado("w=>{w.jobs=[];w.vip.ativoAte=w.t-1}");inativo=j.ev('!vipAtivo(s)');j.ev("cmd('train',{i:0,n:20})");j.ate("s.jobs.some(x=>x.kind==='train')")
    if inativo:
        ok('VIP inativo não oferece treino grátis',j.ev("!freeState(s,s.jobs.find(x=>x.kind==='train')).elegivel") and j.ev("document.querySelectorAll('.obra-btn.gratis-medalha').length")==0);j.ev("job(s.jobs.find(x=>x.kind==='train').id)");j.dorme(250);ok('e explica o motivo','VIP' in j.p.locator('aside').inner_text(),j.p.locator('aside').inner_text()[:300]);j.foto('gratis-inativo')
    else:ok('estado de VIP inativo montado',False,j.ev('JSON.stringify(s.vip)'))
    j.fim()

# Agenda de obras, troca no Mercado, relatório que manda a coluna de volta e Livro do reinado com capítulo aberto.
def agenda(pl):
    j=Jogo(pl);j.estado(BASE.replace('w.levels[0]=9;','w.levels[0]=12;w.levels[MERCADO]=8;').replace('w.r=[90000,90000,30000,9000]','w.r=[900000,1900000,60000,9000]'))
    toca=lambda sel:(j.p.locator(sel).first.scroll_into_view_if_needed(),j.dorme(120),j.p.locator(sel).first.tap())
    for i in (1,5):
        if j.ev('!!freeBuildQueue(s)'):j.ev(f"cmd('build',{{i:{i}}})");j.ate(f"s.jobs.some(x=>x.kind==='build'&&x.i==={i})")
    ok('filas ocupadas',j.ev('!freeBuildQueue(s)'));j.ev('closeAll();void buildingUI(4)');r=j.ev('s.r.slice()');toca('.agenda-cartao .go')
    ok('obra agendada e paga uma vez',j.ate('agendaDe(s).length===1') and j.ev('s.r[0]')<r[0],j.ev('JSON.stringify([s.agenda,s.r])'));j.foto('agenda-1')
    ok('painel mostra o próximo nível',j.ate("/Na agenda: nível 9/.test(document.querySelector('.agenda-cartao')?.innerText)"),j.ev("document.querySelector('.agenda-cartao')?.innerText"))
    # Fechar e reabrir com a fila já terminada: a obra agendada começou sozinha.
    j.estado("w=>{for(const x of w.jobs)if(x.kind==='build')x.end=w.t+1}");ok('começa sozinha com o jogo fechado',j.ate("!s.agenda&&s.jobs.some(x=>x.kind==='build'&&x.i===4&&x.agendada)"),j.ev('JSON.stringify([s.agenda,s.jobs])'))
    for i in (2,3):
        if j.ev('!!freeBuildQueue(s)'):j.ev(f"cmd('build',{{i:{i}}})");j.dorme(400)
    j.ev("cmd('agenda',{i:8})");ok('segundo pedido',j.ate('agendaDe(s).length===1'),j.ev('JSON.stringify([s.jobs.map(x=>x.i),agendaPlano(s,8).erro])'));r=j.ev('s.r.slice()');c=j.ev('s.agenda[0].cost.slice()')
    j.ev('closeAll();void queueCenter()');toca('.agenda-item button');j.p.wait_for_selector('.pergunta');j.foto('agenda-2');toca('.pergunta [data-sim]')
    ok('retirar devolve 80%',j.ate('!s.agenda') and all(abs(x-y-int(k*.8))<=y*.02+2 for x,y,k in zip(j.ev('s.r.slice()'),r,c)),[r,c,j.ev('s.r.slice()')])
    # Troca: toca no recurso, arrasta a quantia, confirma; o limite do dia cai e a escolha volta a zero.
    j.ev('closeAll();void buildingUI(MERCADO)');j.dorme(300);r=j.ev('s.r.slice()');j.p.locator('.troca-fila').nth(1).locator('button').nth(2).tap();j.dorme(150)
    j.ev("()=>{const x=document.querySelector('#trocaN');x.value=x.max/2;x.dispatchEvent(new Event('input'))}");esperado=j.ev('trocaPlano(s,trocaEscolha.de,2,trocaEscolha.n).recebe');lim=j.ev('trocaInfo(s).restante');toca('#trocaEnviar')
    ok('troca entrega o que a tela prometeu',j.ate(f'trocaInfo(s).restante<{lim}') and 0<=j.ev('s.r[2]')-r[2]-esperado<=60,[r,j.ev('s.r.slice()'),esperado]);j.dorme(400);ok('botão volta a pedir quantia',j.ev("document.querySelector('#trocaEnviar').disabled"));j.foto('troca')
    # Relatório de coleta: mandar de novo ao mesmo ponto.
    j.estado('w=>{w.jobs=[];'+PONTOS+";w.used={};act(w,'march',{p:pt[0],a:[60,0,0,0],action:'gather'},w);simulate(w,w.t+3*3600000);w.savedAt=w.t}");j.ev("()=>{closeAll();detail(s.mail.findIndex(m=>m.action==='gather'))}")
    ok('relatório oferece coletar de novo',j.ate("[...document.querySelectorAll('aside .go')].some(b=>/Coletar aqui de novo/.test(b.textContent))"),j.ev("document.querySelector('aside').innerText.slice(0,200)"));j.p.locator('aside .go',has_text='Coletar aqui de novo').tap();ok('abre a escolha de tropa no mesmo ponto',j.ate("!!document.querySelector('#estimate')"))
    # Livro do reinado e cartão do capítulo: quebravam desde a 0.64 ao ler o prêmio VIP.
    j.ev('()=>{closeAll();livroUI()}');ok('Livro do reinado abre com capítulo liberado',j.ate("document.querySelectorAll('.lv-cap.atual,.lv-cap.pronto').length>0"));j.foto('livro')
    j.ev('()=>{closeAll();storyConclusion(0)}');ok('cartão de capítulo concluído aparece com o prêmio VIP',j.ate("/VIP/.test(document.querySelector('#conclusao')?.innerText||'')"),j.ev("document.querySelector('#conclusao')?.innerText"));j.foto('capitulo')
    j.fim()

PARTES={f.__name__:f for f in [mover,coleta,requisitos,sons,mesa,etapas,gratis,agenda]};alvo=sys.argv[1] if len(sys.argv)>1 else 'todos'
if alvo=='todos':
    fila=list(PARTES);vivos=[];erro=0
    while fila or vivos:
        while fila and len(vivos)<3:n=fila.pop(0);vivos.append((n,subprocess.Popen([sys.executable,__file__,n],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)))
        n,pr=vivos.pop(0);o,_=pr.communicate();print(f'== {n}: '+('ok' if not pr.returncode else 'FALHA'));erro|=pr.returncode
        print('\n'.join(l for l in o.splitlines() if not l.startswith('ok ')))
    sys.exit(erro)
with sync_playwright() as pl:PARTES[alvo](pl)
print('FALHAS' if falhas else 'OK',alvo,falhas);sys.exit(bool(falhas))

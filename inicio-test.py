"""Início do jogo no navegador, com partida nova e só pelos controles da tela.
Uso: python3 inicio-test.py [registro|tutorial|interrompido|pular|telas|retorno|todos]   (cada parte roda sozinha; 'todos' roda em paralelo)
CAPTURAS=pasta guarda as telas inspecionadas."""
import json,os,pathlib,subprocess,sys,time
from playwright.sync_api import sync_playwright
RAIZ=pathlib.Path(__file__).resolve().parent
URL=(RAIZ/'Coroas-de-Ferro.html').as_uri()
CAP=os.environ.get('CAPTURAS')
falhas=[]
def ok(nome,cond,extra=''):
    if not cond:falhas.append(nome);print('FALHA',nome,str(extra)[:400],flush=True)
    else:print('ok',nome,flush=True)

class Jogo:
    def __init__(j,pl,w=393,h=851,reduz=False):
        j.b=pl.chromium.launch(args=['--no-sandbox']);j.w,j.h=w,h;j.erros=[]
        j.c=j.b.new_context(viewport={'width':w,'height':h},device_scale_factor=2 if CAP else 1,has_touch=True,is_mobile=True,reduced_motion='reduce' if reduz else 'no-preference')
        j.p=j.c.new_page();j.p.set_default_timeout(8000)
        j.p.on('pageerror',lambda x:j.erros.append(str(x)));j.p.on('console',lambda m:m.type=='error' and j.erros.append(m.text))
    def abrir(j,q=''):j.p.goto(URL+q,timeout=60000);j.t0=time.time()
    def foto(j,n):
        if CAP:pathlib.Path(CAP).mkdir(parents=True,exist_ok=True);j.p.screenshot(path=f'{CAP}/{n}.png')
    def ev(j,x):return j.p.evaluate(x)
    def ate(j,cond,ms=15000):
        try:j.p.wait_for_function(cond,timeout=ms);return True
        except Exception:return False
    def continuar(j):j.p.locator('#registro .rg-acoes .go').click();j.p.wait_for_timeout(180)
    def registrar(j,nome='Helena Prado',reino='Serra Clara',masc=False,estilo=None):
        p=j.p;p.wait_for_selector('#registro',timeout=40000)
        p.get_by_role('radio',name='Governador' if masc else 'Governadora',exact=True).click()
        p.locator('#registro .rg-rostos button').nth(2).click()
        p.locator('#registro input').first.fill(nome);j.continuar()
        p.locator('#registro input').first.fill(reino);j.continuar()
        if estilo is not None:p.locator('#registro .rg-estilos button').nth(estilo).click()
        j.continuar()
    def pular_cinema(j):
        j.p.wait_for_selector('.cn-pular',timeout=10000);j.p.locator('.cn-pular').click();return j.ate('!!guia')
    def passo(j):
        return j.ev('''()=>{const q=s.story?.tutorial==='ativo'?storySituacao(s):null,f=guia&&!guia.foco.hidden?guia.foco.getBoundingClientRect():null
          return {passo:q?.passo,estado:q?.estado,fase:q?.chave||'',alvo:q?.alvo||'',tut:s.story.tutorial,painel:!!panel,ring:!!ring,foco:f?[f.x,f.y,f.width,f.height]:null}}''')
    # Joga como quem segue o destaque: toca onde a orientação aponta. Para em `ate` ou no fim.
    def jogar(j,ate=None,limite=150,olhar=None):
        ini=time.time();vistos=[];ult=None;mudou=time.time()
        while time.time()-ini<limite:
            e=j.passo();ch=(e['passo'],e['estado'],e['fase'],e['alvo'],e['painel'],e['ring'])
            if ch!=ult:
                ult=ch;mudou=time.time()
                if e['passo'] and e['passo'] not in vistos:vistos.append(e['passo'])
                j.p.wait_for_timeout(260)
                if olhar:olhar(e)
            if e['tut']!='ativo' or (ate and e['passo']==ate):return vistos
            if time.time()-mudou>(55 if e['alvo'].startswith('fila') else 9):ok('passo sem saída: '+str(e['passo']),False,e);return vistos
            g=j.p.locator('.sobretela .quadro>.go')
            if e['alvo']=='cerimonia' and not g.count():j.p.locator('#guia [data-g="ir"]').click();j.p.wait_for_timeout(300);continue
            if g.count():g.last.click();j.p.wait_for_timeout(250);continue
            if e['alvo'].startswith('fila'):j.p.wait_for_timeout(500);continue
            f=j.passo()['foco']
            if f:j.p.touchscreen.tap(min(j.w-4,max(4,f[0]+f[2]/2)),f[1]+f[3]*.6)
            j.p.wait_for_timeout(420)
        ok('tutorial no tempo',False,j.passo());return vistos

# Defeitos do pedido original: texto em coluna, elemento cortado, botão coberto ou pequeno demais.
# Mede a tela assentada: a folha entra deslizando 18 pontos em 0,26 s.
LAYOUT='''async(raiz)=>{
  const r=document.querySelector(raiz);if(!r)return ['sem '+raiz]
  await Promise.race([Promise.allSettled(r.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations<9).map(a=>a.finished)),new Promise(f=>setTimeout(f,1200))])
  const ruim=[],vis=e=>{const b=e.getBoundingClientRect();return b.width>0&&b.height>0&&getComputedStyle(e).visibility!=='hidden'}
  const rola=e=>{for(let x=e.parentElement;x&&x!==document.body;x=x.parentElement){const o=getComputedStyle(x);if(/auto|scroll/.test(o.overflowX))return true}return false}
  for(const e of r.querySelectorAll('*')){
    if(!vis(e)||e.closest('.menu-heading-art')||e.closest('svg'))continue
    const b=e.getBoundingClientRect(),t=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join('')
    if(t&&!rola(e)&&!e.closest('.ce-pano')&&(b.left<-1||b.right>innerWidth+1))ruim.push('fora da tela: '+t.slice(0,30))
    if(t.length>5){const l=new Set([...e.childNodes].filter(n=>n.nodeType===3&&n.textContent.trim()).flatMap(n=>{const g=document.createRange();g.selectNode(n);return [...g.getClientRects()].map(x=>Math.round(x.top))})).size;if(l>3&&t.length/l<3.2)ruim.push('texto em coluna: '+t.slice(0,30))}
  }
  const bs=[...r.querySelectorAll('button')].filter(e=>vis(e)&&!e.disabled&&!rola(e))
  for(const e of bs){const b=e.getBoundingClientRect();const d=getComputedStyle(e,'::before'),alt=d.position==='absolute'&&d.content!=='none'?Math.max(b.height,parseFloat(d.height)||0):b.height;if(alt<43||b.width<43){if(!(e.closest('.gd-topo')||e.matches('.gd-pular')))ruim.push('toque pequeno: '+(e.getAttribute('aria-label')||e.textContent).slice(0,24)+' '+Math.round(b.width)+'x'+Math.round(b.height))}}
  for(let i=0;i<bs.length;i++)for(let k=i+1;k<bs.length;k++){const a=bs[i].getBoundingClientRect(),b=bs[k].getBoundingClientRect(),x=Math.min(a.right,b.right)-Math.max(a.left,b.left),y=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(x>4&&y>4&&!bs[i].contains(bs[k]))ruim.push('botões sobrepostos: '+bs[i].textContent.slice(0,16)+' / '+bs[k].textContent.slice(0,16))}
  for(const e of bs){const b=e.getBoundingClientRect(),q=document.elementFromPoint(Math.min(innerWidth-2,Math.max(2,b.x+b.width/2)),b.y+b.height/2);if(b.y>0&&b.bottom<innerHeight&&q&&!e.contains(q)&&!q.contains(e))ruim.push('botão coberto: '+(e.getAttribute('aria-label')||e.textContent).slice(0,24)+' por '+(q.className||q.tagName))}
  return [...new Set(ruim)].slice(0,8)
}'''

def registro(pl):
    j=Jogo(pl);p=j.p;j.abrir();p.wait_for_selector('#registro',timeout=40000)
    ok('primeira tela é o registro',j.ev('!s.perfil.registrado&&!document.querySelector("#prologo")'))
    g,a=[p.get_by_role('radio',name=n,exact=True) for n in('Governador','Governadora')]
    ok('Governador à esquerda e escolhido',g.get_attribute('aria-checked')=='true' and g.bounding_box()['x']<a.bounding_box()['x'])
    ok('sem escolha manual de tratamento',p.get_by_role('radiogroup',name='Personagem').get_by_role('radio').count()==2 and p.get_by_role('radiogroup').count()==2 and 'chama você' not in p.locator('#registro').inner_text())
    rosto=lambda:j.ev('document.querySelector("#registro .rg-retrato img,#registro img.rg-retrato")?.src+"/"+[...document.querySelectorAll(".rg-rostos img")].map(i=>i.src).join()')
    r0=rosto();a.click();p.wait_for_timeout(150);r1=rosto();n=lambda v:j.ev("PERFIL.retratos.filter(r=>r.personagem==='"+v+"').length");ok('todos os retratos femininos',p.locator('.rg-rostos button').count()==n('f')>=6 and r0!=r1,'mesmos retratos')
    ok('título da placa acompanha a governadora','Governadora' in p.locator('.rg-placa').inner_text(),p.locator('.rg-placa').inner_text())
    ok('layout: governante',not (r:=p.evaluate(LAYOUT,'#registro')),r);j.foto('01-registro')
    for ruim in ['','a','   ','12345','<b>oi</b>','Nome longo demais para caber aqui mesmo']:
        p.locator('#registro input').first.fill(ruim);j.continuar()
        lido=p.locator('#registro input').first.input_value()
        ok('nome recusado: '+repr(ruim),p.locator('#registro .rg-corpo').get_attribute('data-etapa')=='0' or (len(ruim)>24 and len(lido)<=24),lido)
        if p.locator('#registro .rg-corpo').get_attribute('data-etapa')!='0':p.get_by_role('button',name='Voltar').click()
    p.locator('#registro input').first.fill('')
    p.get_by_role('radio',name='Governador',exact=True).click();ok('todos os retratos masculinos',p.locator('.rg-rostos button').count()==n('m')>=6)
    ok('título da placa acompanha o governador','Governadora' not in p.locator('.rg-placa').inner_text() and 'Governador' in p.locator('.rg-placa').inner_text(),p.locator('.rg-placa').inner_text())
    p.locator('.rg-rostos button').nth(4).click();p.locator('#registro input').first.fill('José d’Ávila');j.foto('02-governante');j.continuar()
    ok('layout: reino',not (r:=p.evaluate(LAYOUT,'#registro')),r)
    p.locator('#registro input').first.fill('Monte Alto')
    p.locator('.br-op',has_text='Lobo').click()
    p.get_by_role('tab',name='Campo').click();p.locator('.br-op').nth(3).click();j.foto('03-reino')
    ok('símbolo na prévia',j.ev('document.querySelector("#registro .br-escudo").alt').lower().find('lobo')>=0,j.ev('document.querySelector("#registro .br-escudo").alt'))
    p.locator('#registro .br-op.trancada').count()
    j.continuar();ok('layout: detalhes',not (r:=p.evaluate(LAYOUT,'#registro')),r)
    ok('sete estilos',p.locator('.rg-estilos button').count()==7)
    p.locator('.rg-estilos button').nth(6).click();j.foto('04-estilo')
    cx=p.locator('#registro .idade input')
    for d in [('31','02','1990'),('29','02','2001'),('10','10','2999'),('01','01','1850'),('5','','1990')]:
        for k in range(3):cx.nth(k).fill(d[k])
        j.continuar();ok('data recusada: '+'/'.join(d),p.locator('#registro .rg-corpo').get_attribute('data-etapa')=='2' and j.ev('!s.perfil.registrado'))
    for k,v in enumerate(['29','02','2000']):cx.nth(k).fill(v)
    j.continuar();ok('registro aceito',j.ate('s.perfil.registrado'))
    r=j.ev('({n:s.perfil.nome,t:s.perfil.tratamento,p:s.perfil.personagem,e:s.perfil.estilo,b:s.perfil.brasao.simbolo,f:s.perfil.privado,c:s.cityName})')
    ok('perfil gravado',r['n']=="José d'Ávila" and r['c']=='Monte Alto' and r['p']=='m' and r['t']=='m' and r['e']=='construtor' and r['b']=='lobo',r)
    tudo=j.ev('''async()=>{const d=await gateway.db,l=n=>new Promise(r=>{const q=d.transaction(n).objectStore(n).getAll();q.onsuccess=()=>r(JSON.stringify(q.result))});let t='';for(const n of d.objectStoreNames)t+=await l(n);return t+JSON.stringify({...localStorage})}''')
    ok('data de nascimento não fica gravada em lugar nenhum','"2000"' not in tudo and '29/02' not in tudo and '2000-02-29' not in tudo)
    ok('perfil público sem faixa de idade',j.ev('!/faixa|(?<![a-zç])idade|privado|nascimento/.test(JSON.stringify(perfilPublico(s,s)))'))
    ok('introdução curta',p.wait_for_selector('#cinema',timeout=4000) is not None);p.wait_for_timeout(500);j.foto('05-introducao')
    t=time.time();p.locator('.cn-pular').click();ok('introdução pulada na hora',j.ate('!document.querySelector("#cinema")&&!!guia',4000) and time.time()-t<3)
    p.reload();ok('recarregar não repete registro nem introdução',j.ate('typeof guia!=="undefined"&&!!guia',40000) and not p.locator('#registro,#cinema').count())
    falas=j.ev('JSON.stringify([STORY.passos,STORY.dicas].flat().map(q=>tratar(s,q.texto)))');ok('Aldric trata pelo personagem','meu senhor' in falas and 'minha senhora' not in falas and '{' not in falas)
    j.ev("cmd('perfil',{op:'editar',personagem:'f',retrato:'cora'})");ok('trocar o personagem troca o tratamento',j.ate("tratar(s,'{meu senhor|minha senhora}')==='minha senhora'",4000));j.ev("cmd('perfil',{op:'editar',personagem:'m',retrato:'raul'})")
    ok('perfil persiste',j.ev('s.perfil.nome')=="José d'Ávila");p.wait_for_timeout(300)
    ok('sem erro de console',not j.erros,j.erros);j.b.close()

def tutorial(pl):
    j=Jogo(pl);p=j.p;j.abrir();j.registrar(estilo=1);reg=time.time()-j.t0;ok('introdução e guia',j.pular_cinema())
    ok('primeira ação do reino em até 60 s',time.time()-j.t0<60,time.time()-j.t0)
    nomes={'serraria':'06-primeira-construcao','treinar':'08-treinamento','marcha':'09-mapa','missoes':'10-missoes','cerimonia':'11-cerimonia'};gratis={'n':0};maus=[];fases=[]
    def olhar(e):
        if e['passo']=='marcha' and e['fase'] in('indo','coletando','voltando') and e['fase'] not in fases:
            fases.append(e['fase']);j.foto('09-marcha-'+e['fase'])
            if e['fase']=='coletando':ok('explica que o ponto pode ser atacado','atacá-lo' in p.locator('#guia').inner_text(),p.locator('#guia').inner_text()[:300]);ok('medidor da coleta em curso',j.ev("(()=>{const j=s.jobs.find(j=>j.kind==='hold');return !!j&&sum(j.a)>0&&coletaEstado(s,j).capacidade>0})()"))
        if e['alvo'].startswith('gratis') and not gratis['n']:
            gratis['n']=1;b=p.locator('.obra-btn.gratis-medalha').first
            if b.count():
                toque=b.evaluate('e=>{const c=getComputedStyle(e,"::before");return [parseFloat(c.width),parseFloat(c.height)]}')
                x=b.bounding_box();v=b.locator('img').bounding_box();ok('selo GRÁTIS circular, discreto e fácil de tocar',abs(x['width']-x['height'])<4 and v['width']<=36 and min(toque)>=48,[x,v,toque]);ok('texto GRÁTIS em uma linha',p.locator('.obra-btn.gratis-medalha span').first.bounding_box()['height']<26);j.foto('07-aceleracao-gratuita')
        if e['painel'] or not e['passo']:
            if e['painel']:maus.extend(f"{e['passo']}: {x}" for x in p.evaluate(LAYOUT,'aside'))
        else:maus.extend(f"{e['passo']}: {x}" for x in p.evaluate(LAYOUT,'#guia'))
        k=e['passo']
        if k in nomes and (k not in('treinar','missoes') or e['painel']):j.foto(nomes.pop(k))
    vistos=j.jogar(olhar=olhar);dur=time.time()-j.t0
    ok('todos os passos, em ordem',vistos==['castelo','recinto','serraria','madeira','fazenda','missoes','tenda','muralha','nivel2','quartel','treinar','marcha','acampamento','cerimonia'],vistos)
    ok('a coleta mostra envio, permanência e retorno',fases==['indo','coletando','voltando'],fases)
    ok('layout ao longo do tutorial',not maus,sorted(set(maus)));print('duração com toques automáticos:',round(dur),'s; registro',round(reg),'s')
    p.wait_for_selector('#cerimonia .ce-proximo',timeout=15000);p.wait_for_timeout(300);j.foto('12-conclusao')
    ok('layout: cerimônia',not (r:=p.evaluate(LAYOUT,'#cerimonia')),r)
    antes=j.ev('JSON.stringify([s.items,s.vip])')
    ok('pacote na mochila, uma vez',j.ev("s.story.premio&&s.post.find(m=>m.id==='boasvindas').resgatado&&Object.entries(RULES.boasVindas).every(([k,n])=>k.startsWith('vip')||itemCount(s,k)>=n)"))
    j.ev("async()=>{await cmd('story',{op:'premio'});await cmd('post',{op:'coletar',id:'boasvindas'})}")
    ok('segundo resgate recusado sem duplicar',j.ev('JSON.stringify([s.items,s.vip])')==antes)
    p.locator('#cerimonia .go').click();ok('cerimônia fecha',j.ate('!document.querySelector("#cerimonia")&&(!guia||storyGuia(s)?.cronica)',4000))
    ok('volta a navegar',j.ev('!document.querySelector(".sobretela")'));j.ev('missionList()');p.wait_for_timeout(200);ok('missões abrem depois',p.locator('.mi-cartao').count()>0)
    m=j.ev("JSON.parse(localStorage.coroasMetricas||'{}')");ok('medições locais sem nome nem data','Helena' not in json.dumps(m) and 'Serra' not in json.dumps(m) and len(json.dumps(m))>50)
    p.reload();ok('recarregar não repete a cerimônia',j.ate('typeof storyView!=="undefined"&&!!s&&sceneFrames>2',40000) and j.ev('(!guia||storyGuia(s)?.cronica)&&!document.querySelector("#cerimonia")'))
    ok('sem erro de console',not j.erros,j.erros);j.b.close()

def interrompido(pl):
    j=Jogo(pl,360,640);p=j.p;j.abrir();j.registrar(masc=True);j.pular_cinema();maus=[]
    olhar=lambda e:e['passo'] and maus.extend(f"{e['passo']}: {x}" for x in p.evaluate(LAYOUT,'aside' if e['painel'] else '#guia'))
    j.jogar('madeira',60,olhar)
    # Fecha no meio de uma obra e volta: a obra terminada na ausência conta e o passo seguinte aparece.
    ok('fechou no passo madeira',j.passo()['passo']=='madeira');p.reload();ok('retoma no mesmo passo',j.ate('typeof guia!=="undefined"&&guia?.sit?.passo==="madeira"',40000))
    # Ordem própria: explora e constrói antes de ser pedido.
    p.locator('#guia [data-g="livre"]').first.click();p.wait_for_timeout(200);ok('explorar livremente recolhe o cartão',j.ev("guia.cartao.classList.contains('mini')"))
    p.locator('#switch').click();p.wait_for_timeout(500);ok('mapa abre durante o tutorial',j.ev('world===1'));p.locator('#switch').click();p.wait_for_timeout(500)
    p.locator('#guia [data-g="livre"]').first.click();j.jogar('fazenda',40,olhar)
    j.ev('buildAction(5)');p.wait_for_timeout(250)
    if p.locator('#confirmPlace').is_visible():p.tap('#confirmPlace')
    ok('obra fora da orientação é aceita',j.ate("s.jobs.some(x=>x.kind==='build')||s.levels[5]>0",5000))
    # Toque repetido no GRÁTIS: uma conclusão só.
    if j.ate("!!document.querySelector('.obra-btn.gratis-medalha')",6000):
        j.ev("()=>{const b=document.querySelector('.obra-btn.gratis-medalha');for(let i=0;i<6;i++)b.click()}")
    ok('toque repetido conclui uma vez',j.ate('s.levels[5]===1&&!s.jobs.length',8000));p.wait_for_timeout(400);ok('nível não duplicou',j.ev('s.levels[5]')==1)
    # Receber com toques repetidos: um crédito só.
    ok('chega às missões',j.jogar('missoes',30) is not None);j.ev('missionList("desenvolvimento")');p.wait_for_selector('[data-receber]');r0=j.ev('({p:s.reward,q:quest(s),r:s.r.slice()})')
    j.ev("()=>{const b=document.querySelector('[data-receber=\"campanha\"]')||document.querySelector('[data-receber]');for(let i=0;i<5;i++)b.click()}");p.wait_for_timeout(700)
    r1=j.ev('({p:s.reward,r:s.r.slice()})');n=r1['p']-r0['p'];ok('recompensa paga uma vez',n==r0['q']-r0['p'] and r1['r'][0]-r0['r'][0]<=70*n+5,(r0,r1))
    j.jogar(limite=130,olhar=olhar);ok('conclui depois de interromper',j.ev('s.story.tutorial')=='concluido')
    ok('layout em 360x640',not maus,sorted(set(maus)));ok('sem erro de console',not j.erros,j.erros);j.b.close()

def pular(pl):
    j=Jogo(pl,412,915,reduz=True);p=j.p;j.abrir();j.registrar();j.pular_cinema()
    p.locator('#guia [data-g="pular"]').click();p.wait_for_selector('.pergunta');ok('pular pede confirmação',True);j.foto('13-pular')
    p.locator('.pergunta [data-nao]').click();p.wait_for_timeout(200);ok('desistir mantém',j.ev('s.story.tutorial')=='ativo')
    p.locator('#guia [data-g="pular"]').click();p.locator('.pergunta [data-sim]').click();ok('pulado',j.ate("s.story.tutorial==='pulado'&&!guia"))
    ok('presentes vão ao correio',j.ev("s.post.some(m=>m.id==='boasvindas'&&!m.resgatado)"))
    j.ev('mail()');p.wait_for_timeout(300);ok('layout: correio',not (r:=p.evaluate(LAYOUT,'aside')),r)
    j.ev("()=>{const b=[...document.querySelectorAll('aside button')].find(b=>/boas-vindas|novo reinado/i.test(b.textContent));b&&b.click()}");p.wait_for_timeout(400)
    ok('grade de presentes legível',p.locator('aside .premio-grade .anexo').count()>=6 and min(j.ev("[...document.querySelectorAll('aside .anexo')].map(e=>e.getBoundingClientRect().width)"))>=78);ok('layout: presentes',not (r:=p.evaluate(LAYOUT,'aside')),r);j.foto('14-presentes')
    p.locator('aside .go').first.click();p.wait_for_selector('#resumo');p.wait_for_timeout(250);ok('layout: recibo',not (r:=p.evaluate(LAYOUT,'#resumo')),r);j.foto('15-recibo');p.locator('#resumo .go').click()
    j.ev('closeAll()');j.ev('storyResume()');ok('retomar pelo Livro ou Ajustes',j.ate('!!guia&&guia.sit?.passo==="castelo"',5000))
    j.jogar(limite=140);j.ate("s.story.tutorial==='concluido'",8000);r=j.ev("[s.story.tutorial,s.post.filter(m=>m.id==='boasvindas').length,s.story.premio]");ok('conclui retomado, sem segundo pacote',r==['concluido',1,True],r)
    ok('sem erro de console',not j.erros,j.erros);j.b.close()

TELAS=['perfilUI()','identidadeUI()','brasaoUI()','aparenciaUI()','estiloUI()','idadeUI()','missionList()','missionList("desenvolvimento")','livroUI()','ajudaUI()','ajudaUI("protecao")','protecaoUI()','settings()','metricasUI()','governanteUI(s.bots[0])','mail()','bag()','socorroUI()','ranks()','alliance()','vipTela()','target(s.bots[0].base)']
def telas(pl):
    for w,h in [(320,568),(393,851),(800,1200),(740,360)]:
        j=Jogo(pl,w,h);p=j.p;j.abrir('?sem-intro');j.ate('typeof s!=="undefined"&&!!s&&sceneFrames>2',40000)
        ok(f'{w}: registrar',j.ev("cmd('perfil',{op:'registrar',nome:'Bernardo Alvarenga',reino:'Vale das Sete Torres',personagem:'m',retrato:'raul',faixa:'nd'})"))
        for t in TELAS:
            j.ev(f'()=>{{closeAll();{t}}}');p.wait_for_timeout(170);r=p.evaluate(LAYOUT,'aside');ok(f'{w}x{h} {t}',not r,r)
            if w==393:j.foto('t-'+''.join(c for c in t if c.isalnum())[:24])
        j.ev('closeAll()');ok(f'{w}x{h} HUD',not (r:=p.evaluate(LAYOUT,'#settlement')),r)
        if w==393:
            # Trocar brasão muda a tela na hora e persiste
            j.ev('brasaoUI()');p.locator('.br-op',has_text='Águia').click();p.get_by_role('tab',name='Campo').click();p.locator('.br-op:not(.trancada)').nth(2).click();p.wait_for_timeout(100);j.foto('16-brasao')
            p.locator('aside .go').first.click();ok('brasão gravado',j.ate("s.perfil.brasao.simbolo==='aguia'",4000))
            for e in j.ev('PERFIL.estilos.map(e=>e.id)'):
                j.ev(f"estiloEscolher('{e}')");ok('estilo '+e,j.ate(f"s.perfil.estilo==='{e}'",4000))
            j.ev('closeAll()');p.wait_for_timeout(200);ok('emblema junto do nível do castelo',p.locator('.estilo-selo').count()==1);j.foto('17-cidade-brasao')
            j.ev('switchMap(1)');p.wait_for_timeout(700);j.foto('18-mapa-brasao')
        ok(f'{w}: sem erro de console',not j.erros,j.erros);j.b.close()

def retorno(pl):
    j=Jogo(pl);p=j.p;j.abrir('?sem-intro');j.ate('typeof s!=="undefined"&&!!s&&sceneFrames>2',40000)
    j.ev("cmd('perfil',{op:'registrar',nome:'Helena Prado',reino:'Serra Clara',personagem:'f',retrato:'cora',faixa:'nd'})");j.ev("cmd('story',{op:'prologo'})");j.ev("cmd('story',{op:'pular'})")
    # Fazenda no nível 3 e uma obra de 10 minutos em andamento quando o jogo fecha.
    j.ev("cmd('build',{i:1,lot:suggestParcel(s,1)})");p.wait_for_timeout(200)
    j.ev("()=>{const b=structuredClone(s);b.levels[5]=1;b.layout[5]=suggestParcel(b,5);for(const x of b.jobs)x.end=b.t+600000;return gateway.db.then(db=>new Promise(r=>{const t=db.transaction('data','readwrite');t.objectStore('data').put(b,'world');t.oncomplete=r}))}")
    # O relógio do aparelho anda 3 h com o jogo fechado.
    p2=j.c.new_page();p.close();j.p=p=p2;p.on('pageerror',lambda x:j.erros.append(str(x)))
    p.add_init_script("{const D=Date.now.bind(Date);Date.now=()=>D()+3*3600000}");j.abrir()
    # Nada cobre a cidade: o resumo da ausência e os conselhos esperam na central, e o ícone de Sir Aldric mostra quantos são.
    ok('ícone de Aldric aparece',p.wait_for_selector('#aldric .al-icone',timeout=40000) is not None);j.ate("!document.querySelector('.al-icone i').hidden",8000);p.wait_for_timeout(2500)
    ok('nenhuma mensagem sozinha na tela',p.locator('.sobretela,.al-balao,aside:not([hidden]) .al-item:visible').count()==0)
    n=int(p.locator('.al-icone i').inner_text().rstrip('+'));ok('contador igual ao que está por ler',n==min(9,j.ev('conselhosPendentes(s).length+(retornoPendente?1:0)')) and n>1,n);j.foto('19-contador')
    b=p.locator('.al-icone').bounding_box();f=p.locator('footer').bounding_box();ok('ícone acima dos controles',b['y']+b['height']<=f['y']+1 and b['x']<20,[b,f]);ok('layout: ícone',not (r:=p.evaluate(LAYOUT,'#aldric')),r)
    ok('não cobre a cidade ao toque',j.ev('document.elementFromPoint(innerWidth-30,innerHeight*.45).tagName')=='CANVAS')
    p.locator('.al-icone').click();p.wait_for_timeout(500);txt=p.locator('aside').inner_text();j.foto('20-central')
    ok('ausência conta fatos reais','Produção acumulada' in txt and 'chegou ao nível 1' in txt,txt);ok('mensagens com atalho',p.locator('aside .al-item .al-ir').count()>0);ok('sem repetição',j.ev("(l=>new Set(l).size===l.length)([...document.querySelectorAll('aside .al-lista [data-msg]')].map(e=>e.dataset.msg))"));ok('layout: central',not (r:=p.evaluate(LAYOUT,'aside')),r)
    ok('contador zera na hora',j.ate('conselhosPendentes(s).length===0&&!retornoPendente&&aldric.conta.hidden',4000),j.ev('[conselhosPendentes(s).map(c=>c.id),aldric.n]'))
    j.ev('closeAll()');p.wait_for_timeout(1500);ok('ícone sem número depois de ler',p.locator('.al-icone i').is_hidden())
    p.locator('.al-icone').click();p.wait_for_timeout(400);ok('lidas ficam no histórico',p.locator('aside .al-recentes .al-item').count()==j.ev('s.story.historico.length') and p.locator('aside .al-recentes .al-item').count()>0)
    p.locator('aside .al-recentes .al-ir').first.click();p.wait_for_timeout(500);ok('atalho abre o destino',j.ev("panel!==aldricPainel"))
    j.ev('aldricUI()');p.wait_for_timeout(250);p.locator('aside summary',has_text='Ajustes e ajuda').click();p.wait_for_timeout(200)
    p.locator('aside select[aria-label="Mensagens de Sir Aldric"]').select_option('1');ok('só as essenciais',j.ate('storyView(s).conselhos===1',4000));p.locator('aside select[aria-label="Mensagens de Sir Aldric"]').select_option('0');ok('mensagens desligam',j.ate('!storyView(s).dicas',4000));j.ev('closeAll()');p.wait_for_timeout(1500);ok('calado',p.locator('.al-icone i').is_hidden())
    ok('sem erro de console',not j.erros,j.erros);j.b.close()

PARTES={f.__name__:f for f in [registro,tutorial,interrompido,pular,telas,retorno]}
if __name__=='__main__':
    alvo=sys.argv[1] if len(sys.argv)>1 else 'todos'
    if alvo=='todos':
        # Três por vez: cada parte abre o próprio Chromium.
        fila=['tutorial','interrompido','telas','pular','registro','retorno'];vivos=[];erro=0;saida={}
        while fila or vivos:
            while fila and len(vivos)<3:
                n=fila.pop(0);vivos.append((n,subprocess.Popen([sys.executable,__file__,n],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)))
            n,pr=vivos.pop(0);o,_=pr.communicate();print(f'== {n}: '+('ok' if not pr.returncode else 'FALHA'));erro|=pr.returncode
            print('\n'.join(l for l in o.splitlines() if not l.startswith('ok ')))
        sys.exit(1 if erro else 0)
    with sync_playwright() as pl:PARTES[alvo](pl)
    print('FALHAS' if falhas else 'OK',alvo,falhas);sys.exit(1 if falhas else 0)

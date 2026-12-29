"""Busca do reino, marchas pelo toque, Academia e retrato do governante, sempre pela tela, como o jogador faz.
Uso: python3 estrategia-ui-test.py [busca|marchas|desvio|academia|retrato|todos]. CAPTURAS=pasta guarda as telas (ESCALA=2 para mostrar a alguém)."""
import re,importlib.util,json,os,pathlib,subprocess,sys
from playwright.sync_api import sync_playwright
os.environ.setdefault('PYTHONDONTWRITEBYTECODE','1')
_e=importlib.util.spec_from_file_location('cacadas_ui',pathlib.Path(__file__).with_name('cacadas-ui-test.py'));_m=importlib.util.module_from_spec(_e);_e.loader.exec_module(_m)
Jogo,FORTE,falhas,ok=_m.Jogo,_m.FORTE,_m.falhas,_m.ok
ITENS=FORTE.replace('w.r=[',"w.inventory={...w.inventory,march25:3,buffAtk1:2};w.tech[0]=2;w.r=[")
CARTAO="document.querySelector('#cartaoMapa')?.hidden===false&&document.querySelector('#cartaoMapa').innerText"
def tocar(j,sel,texto=None,n=0):
    l=j.p.locator(sel,has_text=texto) if texto else j.p.locator(sel);l.nth(n).tap()
def sim(j):j.p.locator('.pergunta [data-sim]').tap()
def mapa(j):
    if not j.ev('world'):tocar(j,'#switch')
    j.ate('world===1');j.dorme(700)

# Arrasto de verdade tem vários passos: um salto só vira arremesso no navegador, que engole o toque seguinte.
def arrasta(j,de=(200,300),ate=(270,390),passos=12):
    j.toque('touchStart',de)
    for k in range(1,passos+1):j.toque('touchMove',(de[0]+(ate[0]-de[0])*k/passos,de[1]+(ate[1]-de[1])*k/passos));j.dorme(12)
    j.toque('touchEnd')

def busca(pl):
    j=Jogo(pl);j.estado(ITENS);mapa(j)
    b=j.ev("(()=>{const r=document.querySelector('#region .busca-medal').getBoundingClientRect();return [r.width,r.height,r.right<=W,r.top>0]})()");ok('botão de busca no mapa cabe no dedo',b[0]>=40 and b[1]>=40 and b[2] and b[3],b)
    antes=j.ev('s.jobs.length');tocar(j,'#region .busca-medal');ok('abre a central',j.ate("document.querySelectorAll('.bs-cats button').length===5"));j.dorme(400);j.foto('busca-lista')
    # Todas as categorias estão a no máximo dois toques, sem rolagem lateral nem texto cortado.
    vistas=[]
    for g in ('Criaturas','Postos','Recursos','Reinos','Marcos'):
        tocar(j,'.bs-cats button',g);j.dorme(120);subs=j.ev("[...document.querySelectorAll('.bs-sub button')].map(b=>b.innerText.trim())")
        for c in subs or [None]:
            if c:tocar(j,'.bs-sub button',c);j.dorme(120)
            vistas.append(j.ev('buscaFiltros().categoria'));q=j.ev("(()=>{const a=document.querySelector('.bs-tela');return [document.querySelector('aside').scrollWidth-document.querySelector('aside').clientWidth,[...a.querySelectorAll('button,span,small,b')].filter(e=>e.offsetParent&&e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>e.className+' '+e.innerText.slice(0,20)),[...a.querySelectorAll('button')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<40).map(e=>e.innerText.slice(0,20)),document.querySelectorAll('.bs-item').length]})()");ok('cabe na largura, nada cortado, bom de tocar: '+(c or g),q[0]<=0 and not q[1] and not q[2] and q[3]<=12,q)
    ok('todas as categorias alcançadas',sorted(vistas)==sorted(j.ev('BUSCA_CATEGORIAS.map(c=>c.id)')),vistas)
    tocar(j,'.bs-cats button','Reinos');nome=j.ev("buscaRes.lista[2].nome.split(' ')[0]");j.p.locator('.bs-nome').tap();j.p.keyboard.type(nome.lower()[:4]);j.dorme(500);ok('procura pelo nome sem perder o campo',j.ev("n=>document.activeElement.className==='bs-nome'&&buscaRes.lista.length>0&&buscaRes.lista.every(x=>buscaSimples(x.nome+x.cidade.senhor).includes(n))",nome.lower()[:4]),j.ev('buscaRes.lista.map(x=>x.nome)'));j.foto('busca-nome')
    tocar(j,'.bs-cats button','Criaturas');j.dorme(200)
    # Polegar do controle de nível: arrastar muda só o número; soltar busca.
    r=j.ev("(()=>{const e=document.querySelector('.bs-trilho').getBoundingClientRect();return [e.left,e.right,e.top+e.height/2]})()");arrasta(j,(r[0],r[2]),(r[0]+(r[1]-r[0])*.25,r[2]));j.dorme(300);f=j.ev('[buscaFiltros().de,buscaFiltros().ate]');ok('arrastar o polegar muda o nível mínimo',8<=f[0]<=13 and f[1]==40,f);j.foto('busca-faixa')
    n0=f[0];tocar(j,'.bs-passo button[aria-label="Nível mínimo: mais um"]');tocar(j,'.bs-passo button[aria-label="Nível mínimo: mais um"]');tocar(j,'.bs-passo button[aria-label="Nível mínimo: menos um"]');j.dorme(300)
    n=j.ev('buscaFiltros().de');ok('nível sobe e desce de um em um',n==n0+1,[n0,n]);j.ev("n=>{buscaFaixa('ate',n,true)}",n);j.dorme(300);ok('os polegares não se cruzam',j.ev("(()=>{buscaFaixa('de',39,true);const f=buscaFiltros();return f.de===f.ate})()"));ok('só vem o nível pedido',j.ev('n=>buscaRes.lista.length>0&&buscaRes.lista.every(x=>x.n===n)',n),j.ev('buscaRes.lista.map(x=>x.n)'))
    t=j.p.locator('.bs-item').first.inner_text();ok('resultado mostra nível, coordenada, distância e tempo',all(x in t for x in (f'nv. {n}','casas')) and bool(re.search(r'(^|\s)\d+[smh]\b',t)),t);j.foto('busca-nivel')
    alvo=j.ev('buscaRes.lista[0].p');tocar(j,'.bs-item');ok('localizar abre o mapa com o cartão do alvo',j.ate(CARTAO+"&&!panel"));j.dorme(900)
    c=j.ev('p=>{const [x,y]=screen(...project(p));return [x/W,y/H]}',alvo);ok('câmera centraliza o alvo',abs(c[0]-.5)<.06 and abs(c[1]-.5)<.12,c);j.foto('busca-localizada')
    tocar(j,'#cartaoMapa button[aria-label="Próximo alvo"]');j.dorme(800);ok('próximo passa ao segundo da lista',j.ev('buscaFoco.i')==1);tocar(j,'#cartaoMapa button[aria-label="Alvo anterior"]');j.dorme(800);ok('anterior volta ao primeiro',j.ev('buscaFoco.i')==0)
    tocar(j,'#cartaoMapa button','Favoritar');ok('favorito guardado na partida',j.ate('s.fav.length===1'));ok('nenhuma marcha saiu sozinha',j.ev('s.jobs.length')==antes)
    tocar(j,'#cartaoMapa button','Compartilhar');ok('coordenada vai para o chat sem enviar',j.ate("/em \\(\\d+, \\d+\\)/.test(document.querySelector('.chat textarea, #chat textarea, textarea').value)"),j.ev("[...document.querySelectorAll('textarea')].map(e=>e.value)"))
    # Fecha e reabre: filtros e favorito continuam.
    j.ev('()=>gateway.save?.()');j.dorme(500);j.abrir();mapa(j);tocar(j,'#region .busca-medal');j.dorme(400);ok('últimos filtros voltam depois de reabrir',j.ev('[buscaFiltros().categoria,buscaFiltros().de]')==['monstros',n],j.ev('buscaFiltros()'))
    tocar(j,'.bs-abas button','Lugares');j.dorme(300);ok('favorito aparece em lugares',', '.join(map(str,alvo)) in j.ev("document.querySelector('aside').innerText"));j.foto('busca-lugares')
    # Ponto ocupado enquanto a lista está aberta: sai sozinho, sem o jogador mexer.
    tocar(j,'.bs-abas button','Alvos');j.dorme(200);tocar(j,'.bs-cats button','Recursos');j.ev("()=>{buscaFaixa('de',1);buscaFaixa('ate',40,true)}");j.dorme(3000);x=j.ev("(()=>{const x=buscaRes.lista[1],real=pontoOcupado;pontoOcupado=(w,p)=>same(p,x.p)?{b:w.bots[0],j:{}}:real(w,p);return x.p})()");ok('alvo ocupado sai da lista sozinho',j.ate('!buscaRes.lista.some(x=>same(x.p,%s))'%json.dumps(x),7000),j.ev('[dedoNoPainel,panel===buscaPainel,buscaAba,s.bots[0].jobs.filter(j=>j.id===9e5).length,buscaRes.lista.length,buscaFiltros()]'))
    tocar(j,'.bs-cats button','Criaturas');j.dorme(200)
    tocar(j,'.bs-abas button','Lugares');j.dorme(200)
    # O alvo mudou de lugar: oferece um parecido.
    tocar(j,'.bs-abas button','Alvos');j.dorme(300);tocar(j,'.bs-item');j.dorme(700);j.ev("()=>{const x=buscaFoco.x;s.cacadas.vagas=s.cacadas.vagas||{};buscaFoco.x={...x,id:'sumiu',alvo:{...x.alvo,id:'sumiu'}};marchaChave='';marchaFaixa()}")
    ok('alvo sumido é avisado',j.ate(CARTAO+"&&/já não está aqui/.test("+CARTAO+")"));tocar(j,'#cartaoMapa .go','Procurar parecido');ok('oferece um equivalente',j.ate("document.querySelector('.pergunta')"));sim(j);j.dorme(700);ok('equivalente localizado, mesma espécie',j.ev("buscaFoco&&buscaFoco.x.id!=='sumiu'"))
    tocar(j,'#cartaoMapa button[aria-label="Fechar"]');j.dorme(300);arrasta(j);j.dorme(60);tocar(j,'#region button[title="Voltar ao meu castelo"]');j.dorme(900);c=j.ev('(()=>{const [x,y]=screen(...project(s.base));return [x/W,y/H]})()');ok('um toque logo depois do arrasto volta ao castelo',abs(c[0]-.5)<.06 and abs(c[1]-.5)<.12,c)
    j.fim()

def marchas(pl):
    j=Jogo(pl);j.estado(ITENS);mapa(j);tocar(j,'#region .busca-medal');j.dorme(300);tocar(j,'.bs-cats button','Criaturas');j.dorme(200)
    if j.ev('!buscaFiltros().recomendado'):tocar(j,'.bs-barra .bs-chave','ecomendad')
    j.dorme(300);i=j.ev('buscaRes.lista.findIndex(x=>x.seg>45&&x.dificuldade<2&&x.alvo.fim-s.t>3600000)');i=max(i,0);alvo=j.ev('i=>buscaRes.lista[i]',i)
    j.p.locator('.bs-item').nth(i).tap();j.dorme(700);tocar(j,'#cartaoMapa .go','Caçar');ok('caçar abre a ficha, sem enviar',j.ate("document.querySelector('.cc-poder')") and j.ev('s.jobs.length')==0);j.dorme(300);j.foto('ficha-combate')
    f=j.ev("document.querySelector('aside').innerText");ok('ficha diz dificuldade, poder, requisitos, risco e prêmio',all(x in f for x in ('Poder recomendado','Castelo','vigor','baixas','Recompensas')),f[:500])
    tocar(j,'aside [data-cacar]');ok('marcha partiu',j.ate("s.jobs.some(j=>j.alvo&&j.kind==='out')"));j.ev('closeAll()');j.dorme(2500)
    # Toca na tropa em movimento.
    j.ev("()=>{const m=marchaPonto(s,s.jobs[0],marchaAgora());const [x,y]=project(m);cams[1]=[x,y,.8]}");j.dorme(700)
    xy=j.ev("(()=>{const m=marchasDoQuadro.find(m=>m.b===s);return m&&screen(m.x,m.y)})()");ok('tropa visível na estrada',bool(xy),xy)
    j.toque('touchStart',(xy[0],xy[1]-6));j.toque('touchEnd');aberto=j.ate(CARTAO,1500)
    if not aberto and j.ev("!!document.querySelector('.ma-linha')"):tocar(j,'.ma-linha');aberto=j.ate(CARTAO)
    ok('toque na tropa abre o cartão',aberto);j.dorme(500);j.foto('marcha-compacta');tocar(j,'.ma-ficha summary');t=j.ev("document.querySelector('#cartaoMapa').innerText");ok('cartão mostra missão, origem, destino, tropa, poder, carga e chegada',all(x.lower() in t.lower() for x in ('Caçada','Origem','Destino','Soldados','Poder','Carga','chega')),t);j.foto('marcha-cartao');tocar(j,'.ma-ficha summary');j.dorme(200)
    r=j.ev("(()=>{const e=document.querySelector('#cartaoMapa').getBoundingClientRect(),f=document.querySelector('footer').getBoundingClientRect();return [e.left,W-e.right,f.height||innerHeight-e.bottom,e.height/H]})()");ok('cartão compacto, dentro da tela, no lugar do rodapé',r[0]>=0 and r[1]>=0 and abs(r[2])<2 and r[3]<.5,r)
    # Acelerar: um item, mesma posição, só o que falta encurta; toque repetido não gasta de novo.
    tocar(j,'#cartaoMapa .ma-ordem','Acelerar');ok('mostra o tempo atual, o ganho e a previsão',j.ate("/Falta agora/.test(document.querySelector('aside').innerText)&&/Depois do item/.test(document.querySelector('aside').innerText)"));j.dorme(300);j.foto('marcha-acelerar')
    a=j.ev("(()=>{const j=s.jobs[0],t=marchaAgora();return {end:j.end,p:marchaPonto(s,j,t),n:itemCount(s,'march25'),t}})()");j.ev("()=>{const b=[...document.querySelectorAll('aside button')].find(b=>/^Usar 1/.test(b.innerText.trim()));b.click();b.click()}")
    ok('aceleração aplicada',j.ate("itemCount(s,'march25')<%d"%a['n']));j.dorme(700);d=j.ev("(()=>{const j=s.jobs[0],t=marchaAgora();return {end:j.end,p:marchaPonto(s,j,t),n:itemCount(s,'march25'),t}})()")
    corte=(a['end']-d['end'])/(a['end']-a['t']);ok('um só item, corte de um quarto do que falta',a['n']-d['n']==1 and .2<corte<.27,[a,d,corte]);ok('a tropa não salta',((a['p'][0]-d['p'][0])**2+(a['p'][1]-d['p'][1])**2)**.5<1.2,[a['p'],d['p']])
    # Estandarte: vale para o reino inteiro, com prazo dito.
    j.ev('closeAll()');j.dorme(300);tocar(j,'#cartaoMapa .ma-ordem','Reforçar');j.dorme(300);t=j.ev("document.querySelector('aside').innerText");ok('estandarte diz porcentagem, alcance e validade','%' in t and 'todas as tropas do seu reino' in t and 'momento da luta' in t,t);j.foto('marcha-estandarte')
    n=j.ev("itemCount(s,'buffAtk1')");j.ev("()=>{const b=[...document.querySelectorAll('aside button')].find(b=>/^Erguer/.test(b.innerText.trim()));b.click();b.click()}");ok('bônus ativo no motor',j.ate("activeModifiers(s).some(m=>m.alvo==='Ataque'&&m.pct>0)"));j.dorme(500);ok('um só item gasto',j.ev("itemCount(s,'buffAtk1')")==n-1)
    # Seguir com a câmera e soltar ao arrastar.
    j.ev('closeAll()');j.dorme(300);tocar(j,'#cartaoMapa button','Seguir');j.dorme(1200);c=j.ev("(()=>{const m=project(marchaPonto(s,s.jobs[0],marchaAgora()));const [x,y]=screen(...m);return [!!camSegue,x/W,y/H]})()");ok('câmera acompanha a tropa',c[0] and abs(c[1]-.5)<.08 and abs(c[2]-.5)<.16,c)
    arrasta(j);j.dorme(400);ok('mover a câmera solta a tropa',j.ev('!camSegue'))
    if not j.ev(CARTAO):j.ev("()=>marchaIr(-1,s.jobs[0].id)");j.dorme(700)
    # Recuar da posição real.
    a=j.ev("(()=>{const j=s.jobs[0],t=marchaAgora();return {p:marchaPonto(s,j,t),tropa:sum(j.a)+sum(s.army),d:distance(marchaPonto(s,j,t),s.base)}})()");tocar(j,'#cartaoMapa .ma-ordem','Recuar');ok('pede confirmação',j.ate("document.querySelector('.pergunta')"));j.foto('marcha-recuar');sim(j)
    ok('a tropa dá meia-volta',j.ate("s.jobs[0]?.kind==='back'"));j.dorme(400);d=j.ev("(()=>{const j=s.jobs[0],t=marchaAgora();return {p:marchaPonto(s,j,t),tropa:sum(j.a)+sum(s.army)}})()");ok('volta de onde estava, com todos',((a['p'][0]-d['p'][0])**2+(a['p'][1]-d['p'][1])**2)**.5<1.2 and a['tropa']==d['tropa'],[a,d])
    # Reabre no meio da volta e espera chegar: oferece repetir.
    j.estado("w=>{const j=w.jobs[0];j.start-=j.end-w.t-6000;j.end=w.t+6000}");mapa(j);ok('missão termina com a tropa em casa',j.ate('!s.jobs.length',15000) and j.ev('sum(s.army)')==a['tropa'],j.ev('[s.jobs.length,sum(s.army)]'))
    tocar(j,'#tasks .marchas-medal') if j.ev("!!document.querySelector('#tasks .marchas-medal')") else j.ev('marchasUI()')
    ok('missão concluída pode ser repetida',j.ate("document.querySelector('.ma-feita')"),j.ev('localStorage[marchaMemoria()]'));j.dorme(300);j.foto('marchas-lista');tocar(j,'.ma-feita button','Repetir');j.dorme(900)
    if j.ev("!!document.querySelector('.pergunta')"):sim(j);j.dorme(700)
    ok('repetir reabre a preparação, sem enviar',j.ev("!s.jobs.length&&!!panel&&document.querySelector('aside').innerText.length>60"),j.ev("document.querySelector('aside').innerText.slice(0,200)"))
    j.fim()

def desvio(pl):
    j=Jogo(pl);j.estado(ITENS);mapa(j)
    # Coleta pela busca, com outra tropa por cima para testar a escolha entre marchas sobrepostas.
    tocar(j,'#region .busca-medal');j.dorme(300);tocar(j,'.bs-cats button','Recursos');j.dorme(200);tocar(j,'.bs-sub button','Madeira');j.dorme(300);i=max(0,j.ev('buscaRes.lista.findIndex(x=>x.seg>40)'));e=j.p.locator('.bs-item').nth(i);ok('recurso mostra o que resta','restantes' in e.inner_text(),e.inner_text());e.tap();j.dorme(700);tocar(j,'#cartaoMapa .go','Coletar');j.dorme(600);j.foto('coleta-ponto')
    ok('abre a preparação da coleta',j.ev("!!panel&&!s.jobs.length"));k=0
    while j.ev('!s.jobs.length') and k<4:
        k+=1;j.ev("()=>{const b=[...document.querySelectorAll('aside button')].filter(b=>b.offsetParent&&/^(Coletar|Preparar coleta|Enviar|Iniciar|Marchar|Partir|Confirmar)/.test(b.innerText.trim())&&!b.disabled)[0];b?.click()}");j.dorme(500)
        if j.ev("!!document.querySelector('.pergunta')"):sim(j);j.dorme(400)
    ok('coleta na estrada',j.ev("s.jobs.some(j=>j.action==='gather'&&j.kind==='out')"),j.ev("document.querySelector('aside').innerText.slice(0,400)"))
    j.ev('closeAll()');j.dorme(1800);j.ev("()=>marchaIr(-1,s.jobs[0].id)");j.dorme(800);a=j.ev("(()=>{const j=s.jobs[0];return {id:j.id,p:marchaPonto(s,j,marchaAgora()),a:sum(j.a),alvo:j.p}})()")
    tocar(j,'#cartaoMapa button','Mudar destino');ok('pede o novo destino no mapa',j.ate(CARTAO+"&&/novo destino/.test("+CARTAO+")"))
    n=j.ev("(()=>{const x=buscaReino(s,s,{categoria:'pedra',limite:12}).lista.find(x=>!monstroEm(s,x.p));const [a,b]=project(x.p);cams[1]=[a,b,.9];return x.p})()");j.dorme(700);xy=j.ev('p=>screen(...project(p))',n);j.toque('touchStart',(xy[0],xy[1]));j.toque('touchEnd');ok('confirma antes de desviar',j.ate("document.querySelector('.pergunta')"),j.ev("document.querySelector('#toast')?.innerText"));sim(j)
    ok('a tropa segue para o novo ponto',j.ate("s.jobs.some(j=>j.kind==='out'&&!same(j.p,%s))"%json.dumps(a['alvo'])));j.dorme(300);d=j.ev("(()=>{const j=s.jobs.find(j=>j.kind==='out');return {p:marchaPonto(s,j,marchaAgora()),a:sum(j.a),n:s.jobs.length}})()")
    ok('segue de onde estava, a mesma tropa',((a['p'][0]-d['p'][0])**2+(a['p'][1]-d['p'][1])**2)**.5<1.4 and a['a']==d['a'] and d['n']==1,[a,d])
    # Duas marchas no mesmo lugar: a tela pergunta qual.
    j.estado("w=>{const j=w.jobs.find(j=>j.kind==='out'),k=structuredClone(j);j.start=w.t-15000;j.end=w.t+60000;k.start=j.start;k.end=j.end+400;k.id=++w.id;k.q=['Lia','Breno','Íris'].find(q=>q!==j.q);w.jobs.push(k);const b=w.bots.find(b=>!b.publico)||w.bots[0],l=structuredClone(j);l.id=++b.id;l.a=[333,0,0,0];l.q='Lia';b.jobs=b.jobs.filter(j=>!j.p);b.jobs.push(l)}");mapa(j);j.ev("()=>{const [x,y]=project(marchaPonto(s,s.jobs[0],marchaAgora()));cams[1]=[x,y,.9]}");j.dorme(700);xy=j.ev("(()=>{const m=marchasDoQuadro.find(m=>m.b===s);return screen(m.x,m.y)})()");j.toque('touchStart',(xy[0],xy[1]-6));j.toque('touchEnd')
    ok('marchas sobrepostas: escolhe em uma lista',j.ate("document.querySelectorAll('.ma-linha').length>=2"),j.ev("document.querySelector('aside').innerText.slice(0,200)"));j.dorme(300);j.foto('marcha-escolha')
    # Marcha de outro reino: nada além do que a vigia permite, e nenhuma ordem.
    x=j.ev("(()=>{const b=s.bots.findIndex(b=>b.jobs.some(j=>j.p&&j.a[0]===333)),j=s.bots[b]?.jobs.find(j=>j.a[0]===333);closeAll();if(j)marchaIr(b,j.id);return j?.id})()");ok('marcha de outro reino na estrada',bool(x));j.dorme(700);t=j.ev(CARTAO) or ''
    ok('marcha alheia: dono sim, composição não, sem ordens','333' not in t and 'não são visíveis' in t and not j.ev("[...document.querySelectorAll('#cartaoMapa .ma-ordem')].some(b=>/Recuar|Acelerar/.test(b.innerText))"),t);j.foto('marcha-alheia')
    r=j.ev("(()=>{return decide(s,{commandId:'z1',worldId:'vale-01',expectedVersion:s.v,type:'recall',payload:{i:%d}},null).error||''})()"%(x or 0));ok('o motor recusa ordem sobre tropa alheia',bool(r),r);j.fim()

def academia(pl):
    j=Jogo(pl);j.estado(FORTE.replace('w.r=[','w.levels[8]=10;w.tech=w.tech.map((v,i)=>i<3?Math.min(6,researchLimit(w,i)):0);w.r=[').replace('90000,90000,30000,9000','900000,900000,600000,300000'))
    j.ev("()=>irPara('academia')");ok('árvore abre',j.ate("document.querySelectorAll('.ac-no').length>3"));j.dorme(400);j.foto('academia-arvore');n=0
    for k in range(6):
        j.p.locator('.ac-abas button').nth(k).tap();j.dorme(250);q=j.ev("(()=>{const a=document.querySelector('aside'),l=[...document.querySelectorAll('.ac-no')].map(e=>{const r=e.getBoundingClientRect();return [r.left,r.right,r.width,r.height]});return {n:l.length,fora:l.filter(r=>r[0]<0||r[1]>innerWidth).length,min:Math.min(...l.map(r=>Math.min(r[2],r[3]))),rola:a.scrollWidth-a.clientWidth,linhas:document.querySelectorAll('.ac-arvore svg path, .ac-mapa svg path, aside svg path').length}})()")
        n+=q['n'];ok(f'árvore {k+1}: cabe na largura, nós bons de tocar e ligações',q['fora']==0 and q['min']>=44 and q['rola']<=2 and q['linhas']>0,q);j.foto(f'academia-{k+1}')
    total=j.ev('ACADEMIA.length');ok('todas as pesquisas estão nas seis árvores',n==total and 40<=total<=50,[n,total])
    # Bloqueada: explica e leva ao que falta.
    i=j.ev("ACADEMIA.findIndex((e,i)=>estudoEstado(i)==='bloqueada'&&researchMissing(s,i).length)");ok('há estudo bloqueado por outro',i>=0,j.ev('ACADEMIA.map((e,i)=>estudoEstado(i))'))
    if i>=0:
        j.ev('i=>study(i)',i);j.dorme(300);j.foto('academia-bloqueada');nome=j.ev("document.querySelector('aside h2, aside header').innerText");tocar(j,'aside button.go','Ir para o que falta');j.dorme(300);ok('leva ao requisito pendente',j.ev("document.querySelector('aside h2, aside header').innerText")!=nome)
    # Pesquisa de verdade: custo, fila, fim e benefício.
    i=j.ev("ACADEMIA.findIndex((e,i)=>i>=16&&estudoEstado(i)==='disponivel')");i=i if i>=0 else 1;j.ev('i=>study(i)',i);j.dorme(300);j.foto('academia-ficha');r0=j.ev('s.r.slice()');ef=j.ev('i=>ACADEMIA[i].efeito||""',i);b0=j.ev('i=>JSON.stringify([s.tech[i],ACADEMIA[i].efeito&&estudo(s,ACADEMIA[i].efeito)])',i)
    j.ev("()=>{const b=[...document.querySelectorAll('aside button.go')].find(b=>/Iniciar pesquisa/.test(b.innerText));b.click();b.click()}");ok('pesquisa na fila, paga uma vez',j.ate("s.jobs.filter(j=>j.kind==='tech').length===1"));j.dorme(400);custo=j.ev('i=>{const w=structuredClone(s);w.jobs=[];return techPlan(w,i).cost}',i);r1=j.ev('s.r.slice()');ok('custo cobrado bate com o plano',all(abs(r0[k]-r1[k]-custo[k])<max(60,custo[k]*.02+60) for k in range(4)),[r0,r1,custo])
    j.ev("()=>irPara('academia')");j.dorme(300);j.foto('academia-pesquisando')
    # Termina com o jogo fechado.
    j.estado("w=>{const j=w.jobs.find(j=>j.kind==='tech');w.savedAt=Date.now();j.end=w.t+1500}");ok('termina e soma o nível',j.ate('s.tech[%d]===1||s.tech[%d]===7'%(i,i),8000),j.ev('s.tech'));b1=j.ev('i=>JSON.stringify([s.tech[i],ACADEMIA[i].efeito&&estudo(s,ACADEMIA[i].efeito)])',i);ok('o benefício vale no motor',b0!=b1 and (not ef or json.loads(b1)[1]>0),[b0,b1,ef])
    j.ev('academiaBonusUI()');j.dorme(300);ok('resumo lista o bônus novo',j.ev("i=>document.querySelector('aside').innerText.includes(research[i])",i));j.foto('academia-bonus');j.fim()

# Foto e moldura: o mesmo retrato em toda tela, na hora, e depois de fechar o jogo.
RETRATOS="()=>{const l=(sel)=>[...document.querySelectorAll(sel)].map(e=>({src:(e.querySelector('img:not(.moldura)')||e.querySelector('img'))?.src.slice(-40),mold:e.querySelector('.moldura, [data-moldura]')?.src?.slice(-40)||e.className}));return l('header .governor-hud')}"
def retrato(pl):
    j=Jogo(pl);j.estado(FORTE.replace('w.r=[',"w.perfil.privado={faixa:'adulto'};w.r=["));hud=lambda:j.ev("(()=>{const e=document.querySelector('header .governor-hud');return {html:e.innerHTML.replace(/data-u=\"[^\"]*\"/g,''),r:[...e.querySelectorAll('.pf-retrato,.retrato,.avatar,img')].map(x=>{const r=x.getBoundingClientRect();return [r.left,r.top,r.width,r.height].map(v=>Math.round(v*10)/10)})}})()")
    a=hud();mols=j.ev("perfilCatalogo(s,'molduras').filter(x=>x.liberado&&x.id!==s.perfil.moldura).map(x=>x.id)");ok('há moldura para trocar',len(mols)>0,j.ev("perfilCatalogo(s,'molduras').map(x=>[x.id,x.liberado])"))
    j.ev('()=>aparenciaUI()');j.dorme(300);m=mols[-1];j.ev("m=>perfilSalvar({moldura:m},'Moldura trocada')",m);ok('moldura muda o cabeçalho sem reabrir',j.ate("s.perfil.moldura==='%s'&&document.querySelector('header .governor-hud').innerHTML.includes('%s')"%(m,m),3000),hud()['html'][:500]);j.dorme(300);j.foto('retrato-moldura')
    b=hud();ok('proporção e lugar do conjunto preservados',a['r'][0][2:]==b['r'][0][2:] or abs(a['r'][0][2]-b['r'][0][2])<=1,[a['r'],b['r']])
    # Foto própria, pelo mesmo caminho do jogador (arquivo, recorte e confirmação).
    from PIL import Image;import tempfile;f=pathlib.Path(tempfile.mkdtemp())/'foto.png';Image.new('RGB',(300,300),(20,160,90)).save(f)
    j.ev('()=>{closeAll();fotoUI()}');j.dorme(300)
    if j.ev("/Informar faixa de idade/.test(document.querySelector('aside').innerText)"):ok('perfil preparado aceita foto',False,j.ev('JSON.stringify(s.perfil)'))
    with j.p.expect_file_chooser() as ch:tocar(j,'aside button.go','Escolher imagem')
    ch.value.set_files(str(f));j.ate("document.querySelector('.pf-recorte')");j.dorme(200);tocar(j,'.pf-recorte [data-sim]');ok('foto guardada',j.ate('s.perfil.social?.foto===true'));j.dorme(700)
    cor=lambda sel:j.ev("async sel=>{const e=document.querySelector(sel+' .retrato-rosto');if(!e)return null;await e.decode().catch(()=>0);const c=document.createElement('canvas');c.width=c.height=4;const g=c.getContext('2d');g.drawImage(e,0,0,4,4);return [...g.getImageData(1,1,1,1).data].slice(0,3)}",sel)
    verde=lambda c:bool(c) and c[1]>c[0]+60 and c[1]>c[2]+30
    ok('cabeçalho da cidade mostra a foto na hora',verde(cor('header .governor-hud')),cor('header .governor-hud'));j.ev('closeAll()');j.foto('retrato-foto-cidade');mapa(j);ok('cabeçalho do mapa também',verde(cor('header .governor-hud')));j.foto('retrato-foto-mapa')
    j.ev('()=>perfilUI()');j.dorme(400);ok('perfil igual ao cabeçalho',verde(cor('aside')) and j.ev("m=>document.querySelector('aside').innerHTML.includes(m)",m));j.foto('retrato-perfil');j.ev('()=>ranks()');j.dorme(300);ok('classificação igual',verde(cor('aside')))
    j.ev("()=>{closeAll();chatAbrir()}");j.dorme(500);j.foto('retrato-chat');j.ev('()=>{typeof chatFechar==="function"&&chatFechar()}')
    j.dorme(500);j.abrir();j.dorme(900);ok('foto e moldura voltam depois de reabrir',verde(cor('header .governor-hud')) and m in hud()['html'])
    # Retirar a foto e restaurar a aparência inicial.
    j.ev('()=>fotoUI()');j.dorme(300);tocar(j,'aside button','Voltar ao');j.dorme(700);ok('retirar a foto volta ao retrato pintado na hora',not verde(cor('header .governor-hud')) and not j.ev('s.perfil.social?.foto'));j.ev('()=>{closeAll();aparenciaUI()}');j.dorme(300);tocar(j,'aside button','Restaurar aparência inicial');j.dorme(400)
    if j.ev("!!document.querySelector('.pergunta')"):sim(j);j.dorme(500)
    z=hud();ok('restaurar devolve a moldura inicial na hora',m not in z['html'],z['html'][:300]);j.ev('closeAll()');j.foto('retrato-inicial');j.fim()

PARTES={f.__name__:f for f in [busca,marchas,desvio,academia,retrato]}
if __name__=='__main__':
    q=sys.argv[1] if len(sys.argv)>1 else 'todos'
    if q=='todos':
        fila,ruim=list(PARTES),0
        while fila:
            t=[subprocess.Popen([sys.executable,__file__,p],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True) for p in fila[:3]];fila=fila[3:]
            for p in t:o,_=p.communicate();print(o,end='');ruim|=p.returncode
        sys.exit(ruim)
    with sync_playwright() as pl:PARTES[q](pl)
    sys.exit(bool(falhas))

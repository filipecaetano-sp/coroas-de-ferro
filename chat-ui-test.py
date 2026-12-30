"""Chat e perfil social no navegador: sem conexão (arquivo local) e com duas contas no servidor de teste.
Uso: python3 chat-ui-test.py [local|servidor|todos]   CAPTURAS=pasta guarda as telas."""
import io,os,pathlib,random,subprocess,sys,tempfile,threading
from playwright.sync_api import sync_playwright
from PIL import Image
RAIZ=pathlib.Path(__file__).resolve().parent;URL=(RAIZ/'Coroas-de-Ferro.html').as_uri()+'?sem-intro&laboratorio';CAP=os.environ.get('CAPTURAS');falhas=[]
# O painel entra deslizando: o toque só vale depois que ele para, como para uma pessoa.
def assenta(p):p.evaluate('()=>Promise.race([Promise.allSettled(aside.getAnimations().filter(a=>a.effect.getTiming().iterations<9).map(a=>a.finished)),new Promise(f=>setTimeout(f,1200))])')
def ok(nome,cond,extra=''):
    if not cond:falhas.append(nome)
    print('ok' if cond else 'FALHA',nome,'' if cond else str(extra)[:600],flush=True)
# Cidade adiantada, com dois rivais que têm o que dizer e um chefe desperto (dá a coordenada).
BASE='''w=>{const n=pioneerWorld(Date.now());for(const k of Object.keys(w))delete w[k];Object.assign(w,n);Object.assign(w.story,{tutorial:'concluido',premio:true,prologo:true,semDicas:true});
w.perfil.registrado=true;w.perfil.nome='Isaura';w.perfil.convite=false;w.perfil.privado={faixa:'adulto'};
w.jobs=[];w.levels=w.levels.map((l,i)=>UNLOCKS[i].nivel<=9&&i<17?8:0);w.levels[0]=9;delete w.layout;delete w.cityLayoutRevision;ensureLayout(w);w.army=[260,120,40,0];w.r=[90000,90000,30000,9000];
w.bots[0].clashes=[{t:w.t-60000,texto:'Você saqueou este reino'}];w.bots[1].clashes=[{t:w.t-30000,texto:'Você repeliu o ataque deste reino'}];
w.cacadas={vagas:{},chefes:[],marca:{gigante:chefeCiclo('gigante',w.t),rei:chefeCiclo('rei',w.t)},historico:[]};const lugar=chefeLugar(w,'gigante',9);w.cacadas.chefes=[{id:'gigante:9',e:'gigante',n:20,p:lugar,nasce:w.t,vai:w.t+9e7,total:400000,vida:400000,dano:{},golpes:{}}]}'''
SOBRE='''()=>{const q=chatBarra.getBoundingClientRect();return [...document.querySelectorAll('#tasks button,#region button,footer button,header button,#mission,.maptool,#settlement button')].filter(e=>{const a=e.getBoundingClientRect();return a.width&&getComputedStyle(e).visibility!=='hidden'&&a.left<q.right&&a.right>q.left&&a.top<q.bottom&&a.bottom>q.top}).map(e=>e.getAttribute('aria-label')||e.id)}'''

def pagina(b,w=393,h=851):
    c=b.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True);p=c.new_page();p.set_default_timeout(12000);p.erros=[]
    p.on('pageerror',lambda x:p.erros.append(str(x)));p.on('console',lambda m:m.type=='error' and 'Failed to load resource' not in m.text and p.erros.append(m.text))
    return p
def ate(p,cond,ms=12000,a=None):
    try:p.wait_for_function(cond,arg=a,timeout=ms);return True
    except Exception:return False
def foto(p,n):
    if CAP:pathlib.Path(CAP).mkdir(parents=True,exist_ok=True);p.wait_for_timeout(450);p.screenshot(path=f'{CAP}/{n}.png')
def texto(p,q):return p.evaluate('q=>document.querySelector(q)?.innerText||""',q)
def jpeg_com_exif():
    img=Image.new('RGB',(640,420))
    for x in range(640):
        for y in range(0,420,4):img.putpixel((x,y),((x*3)%256,(y*2)%256,120))
    exif=Image.Exif();exif[0x010e]='GPS-SECRETO-DA-CASA';saida=io.BytesIO();img.save(saida,'JPEG',exif=exif,comment=b'COMENTARIO-SECRETO');return saida.getvalue()
def escolher(p,nome,tipo,dados):
    with p.expect_file_chooser() as f:p.locator('aside button',has_text='Escolher imagem').tap()
    f.value.set_files([{'name':nome,'mimeType':tipo,'buffer':dados}])

def local(pl):
    b=pl.chromium.launch(args=['--no-sandbox'])
    for w,h in [(360,740),(412,915)]:
        p=pagina(b,w,h)
        def abrir():p.goto(URL,timeout=60000);p.wait_for_function('typeof artReady!="undefined"&&artReady&&!!s&&sceneFrames>2',timeout=60000)
        def estado(src):
            p.evaluate('''src=>{const w=structuredClone(s);(0,eval)('('+src+')')(w);w.savedAt=Date.now();return gateway.db.then(d=>new Promise((r,f)=>{const t=d.transaction('data','readwrite');t.objectStore('data').put(w,'world');t.oncomplete=r;t.onerror=f}))}''',src);abrir()
        abrir();ok(f'{w}: no tutorial a linha do chat não aparece',p.evaluate("s.story.tutorial!=='ativo'||chatBarra.hidden"))
        estado(BASE)
        ok(f'{w}: linha do chat com a última fala e não lidas',ate(p,"!chatBarra.hidden&&!chatBarra.querySelector('.cb-conta').hidden&&chatBarra.querySelector('.cb-texto').innerText.length>10"),texto(p,'#chatBarra'))
        p.wait_for_timeout(600);ok(f'{w}: não cobre controles na cidade',not p.evaluate(SOBRE),p.evaluate(SOBRE))
        cab=p.evaluate('()=>[chatBarra.getBoundingClientRect().bottom,document.querySelector("footer").getBoundingClientRect().top,chatBarra.getBoundingClientRect().height]')
        ok(f'{w}: linha fina acima da barra inferior',cab[0]<=cab[1]+1 and cab[2]<=34,cab);foto(p,f'{w}-local-cidade')
        p.evaluate('switchMap(1)');p.wait_for_timeout(900);ok(f'{w}: não cobre controles no mapa',not p.evaluate(SOBRE),p.evaluate(SOBRE));p.evaluate('switchMap(0)')
        p.locator('#chatBarra .cb-linha').tap();ok(f'{w}: gaveta abre com quatro abas',ate(p,"!chatGaveta.hidden&&chatGaveta.querySelectorAll('.cg-abas button').length===4"))
        limites=p.evaluate('()=>{const r=chatGaveta.getBoundingClientRect();return [r.top,innerHeight-r.bottom,r.left,innerWidth-r.right]}')
        ok(f'{w}: chat ocupa toda a tela móvel',all(abs(x)<=1 for x in limites),limites)
        ok(f'{w}: aviso de que não há outros jogadores','Sem conexão com outros jogadores' in texto(p,'.cg-aviso'))
        ok(f'{w}: não finge envio',p.evaluate("chatGaveta.querySelector('.cg-compor').hidden") and 'Nada é enviado' in texto(p,'.cg-fechado'))
        ate(p,"chatGaveta.querySelector('.cg-msg')");vistos=texto(p,'.cg-lista')
        p.locator('.cg-abas [data-c=local]').tap();p.wait_for_timeout(500);vistos+=texto(p,'.cg-lista');foto(p,f'{w}-local-provincia')
        ok(f'{w}: personagem do jogo rotulado','PERSONAGEM DO JOGO' in vistos.upper() and 'Sistema' in vistos,vistos)
        ok(f'{w}: nada se passa por jogador',p.evaluate("[...chatGaveta.querySelectorAll('.cg-msg')].every(m=>m.classList.contains('sistema')||m.classList.contains('personagem'))"))
        ok(f'{w}: lidas saem da contagem',ate(p,"chatNaoLidas('local')===0"))
        aba=p.evaluate("chatGaveta.querySelector('.cg-lista .cg-coord')?'local':'global'")
        if aba=='global':p.locator('.cg-abas [data-c=global]').tap();p.wait_for_timeout(400)
        ok(f'{w}: coordenada vira botão',p.locator('.cg-coord').count()>0,texto(p,'.cg-lista'))
        alvo=p.locator('.cg-coord').first.evaluate('e=>[+e.dataset.x,+e.dataset.y]');p.locator('.cg-coord').first.tap()
        ok(f'{w}: coordenada leva ao mapa',ate(p,'p=>chatGaveta.hidden&&world===1&&inverse(cams[1][0],cams[1][1]).every((v,i)=>Math.abs(v-p[i])<=2)',5000,alvo),p.evaluate('[world,inverse(cams[1][0],cams[1][1])]'))
        p.evaluate('switchMap(0);chatAbrir()');ok(f'{w}: voltar fecha só a gaveta',p.evaluate('backGame()===true&&chatGaveta.hidden&&!panel'))
        p.locator('#chatBarra .cb-recolher').tap();ok(f'{w}: linha recolhível',p.evaluate("chatBarra.classList.contains('recolhida')&&!document.body.classList.contains('com-chat')"));p.wait_for_timeout(200);ok(f'{w}: recolhida não cobre controles',not p.evaluate("""()=>{const q=chatBarra.querySelector('.cb-linha').getBoundingClientRect();return [...document.querySelectorAll('#tasks button,#region button,footer button,#mission')].some(e=>{const a=e.getBoundingClientRect();return a.width&&a.left<q.right&&a.right>q.left&&a.top<q.bottom&&a.bottom>q.top})}"""))
        p.locator('#chatBarra .cb-linha').tap();ok(f'{w}: volta a mostrar',p.evaluate("!chatBarra.classList.contains('recolhida')&&chatGaveta.hidden"))

        # Perfil, privacidade e personagem do jogo
        p.evaluate('perfilUI()');t=texto(p,'aside');ok(f'{w}: perfil com código, influência e província','CF-' in t and 'Influência' in t and 'Província' in t and 'Sem aliança' in t,t[:300]);foto(p,f'{w}-local-perfil')
        ok(f'{w}: sem botões sociais sem outros jogadores',p.evaluate("!aside.querySelector('[data-pf=curtir],[data-pf=contatos],[data-pf=mensagem]')"))
        p.locator('aside [data-pf=privacidade]').tap();p.locator('aside [data-priv=militar]').select_option('ninguem')
        ok(f'{w}: privacidade gravada',ate(p,"s.perfil.social?.privacidade?.militar==='ninguem'"))
        p.evaluate('closeAll();governanteUI(s.bots[0])');t=texto(p,'aside');ok(f'{w}: rival é personagem do jogo, sem VIP nem história','Personagem do jogo' in t and 'Influência' not in t and 'Campo de batalha' not in t,t)
        p.locator('aside [data-pf=visitar]').tap();ok(f'{w}: visitar castelo abre a cidade no mapa',ate(p,"world===1&&!!panel"));p.evaluate('closeAll();switchMap(0)')

        # Foto própria: SVG recusado; JPEG recortado, reduzido e sem metadados; partida não incha
        antes=p.evaluate('JSON.stringify(s).length')
        p.evaluate('perfilUI()');p.locator('aside [data-pf=foto]').tap()
        escolher(p,'x.svg','image/svg+xml',b'<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"/>')
        ok(f'{w}: SVG recusado',ate(p,"document.querySelector('#notice').textContent.includes('JPEG')") and not p.locator('.pf-recorte').count())
        escolher(p,'eu.jpg','image/jpeg',jpeg_com_exif());ok(f'{w}: tela de recorte',ate(p,"!!document.querySelector('.pf-recorte canvas')"))
        ok(f'{w}: recorte dentro do quadro',p.evaluate("()=>{const q=document.querySelector('.pf-recorte .quadro').getBoundingClientRect(),c=document.querySelector('.pf-recorte canvas').getBoundingClientRect(),h=document.querySelector('.pf-recorte h2').getBoundingClientRect();return c.top>=h.bottom-1&&c.bottom<=q.bottom&&c.left>=q.left&&c.right<=q.right}"))
        px=lambda:p.evaluate("document.querySelector('.pf-recorte canvas').toDataURL()")
        a=px();cx=p.locator('.pf-recorte canvas').bounding_box();p.mouse.move(cx['x']+150,cx['y']+100);p.mouse.down();p.mouse.move(cx['x']+60,cx['y']+100,steps=4);p.mouse.up();c=px();ok(f'{w}: arrastar move a foto',a!=c)
        p.evaluate("()=>{const r=document.querySelector('.pf-recorte input');r.value=2.5;r.dispatchEvent(new Event('input'))}");ok(f'{w}: zoom aproxima',px()!=c);foto(p,f'{w}-local-recorte')
        p.locator('.pf-recorte [data-sim]').tap();ok(f'{w}: foto em uso',ate(p,"s.perfil.social?.foto===true&&!document.querySelector('.pf-recorte')"))
        dados=p.evaluate("async()=>{const b=await socialTransporte.fotoBuscar();return [...new Uint8Array(await b.arrayBuffer())]}");bruto=bytes(dados)
        im=Image.open(io.BytesIO(bruto));ok(f'{w}: 256×256 JPEG até 40 KB, sem EXIF nem comentário',im.size==(256,256) and im.format=='JPEG' and len(bruto)<=40960 and b'Exif' not in bruto and b'SECRETO' not in bruto and not im.getexif(),[im.size,len(bruto)])
        delta=p.evaluate('JSON.stringify(s).length')-antes
        print(f'{w}: JPEG separado de {len(bruto)} bytes, variação da partida de {delta} caracteres',flush=True)
        ok(f'{w}: a foto não entra na partida',delta<200)
        ok(f'{w}: só o indicador da foto no perfil',p.evaluate("typeof s.perfil.social.foto==='boolean' && !JSON.stringify(s).includes('data:image/jpeg')"))
        p.evaluate('closeAll();perfilUI()');ok(f'{w}: perfil mostra a foto',ate(p,"!!document.querySelector('aside img.pf-foto')"));foto(p,f'{w}-local-perfil-foto')
        ok(f'{w}: sem erro de console',not p.erros,p.erros);p.context.close()
    b.close()

def servidor(pl):
    d=tempfile.mkdtemp(prefix='coroas-chat-');porta=str(18900+random.randrange(80))
    env=dict(os.environ,COROAS_TEST_LINKS="1",PORT=porta,REALM_DB=d+'/reino.sqlite',COROAS_PLAYERS='2',COROAS_DEV_ADMIN='1')
    srv=subprocess.Popen(['node',str(RAIZ/'lab/server.cjs')],env=env,stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,text=True)
    b=None
    try:
        urls=[srv.stdout.readline().split()[-1] for _ in range(2)]
        b=pl.chromium.launch(args=['--no-sandbox']);a,c=pagina(b,360,740),pagina(b,412,915)
        for p,u in zip((a,c),urls):
            p.add_init_script('window.COROAS_SEM_INTRO=1');p.goto(u,timeout=60000);p.wait_for_function('typeof artReady!="undefined"&&artReady&&!!s&&gateway.ready',timeout=60000)
            p.evaluate("cmd('story',{op:'pular'})");p.wait_for_timeout(400)
        a.evaluate("closeAll();chatAbrir()")
        ok('sem informar a idade, o chat explica e oferece informar',ate(a,"chatGaveta.querySelector('[data-a=idade]')"),texto(a,'#chatGaveta'))
        for p,n in ((a,'Isaura'),(c,'Berengar')):
            p.evaluate("closeAll();chatFechar()");p.evaluate("n=>cmd('perfil',{op:'editar',nome:n,faixa:'adulto'})",n);p.wait_for_timeout(300);p.evaluate('closeAll()')
        casa=a.evaluate('s.base')
        a.locator('#chatBarra .cb-linha').tap();ate(a,"!chatGaveta.querySelector('.cg-compor').hidden")
        a.locator('.cg-anexar').tap();a.locator('.cg-anexos button',has_text='Minha cidade').tap()
        ok('anexar minha cidade escreve a coordenada',str(casa[0]) in a.locator('#chatGaveta textarea').input_value())
        a.locator('#chatGaveta textarea').fill(f'Ola do meu castelo ({casa[0]}, {casa[1]}) <img src=x onerror=alert(1)>');a.locator('.cg-enviar').tap()
        ok('mensagem enviada aparece para quem enviou',ate(a,"chatGaveta.querySelector('.cg-msg.meu')"),texto(a,'#chatGaveta'))
        ok('texto nunca vira HTML',a.evaluate("!chatGaveta.querySelector('.cg-corpo img')") and '<img' in texto(a,'.cg-lista'))
        ok('a outra conta recebe em tempo real, com não lida',ate(c,"chatBarra.querySelector('.cb-texto').innerText.includes('Ola do meu castelo')&&!chatBarra.querySelector('.cb-conta').hidden",9000),texto(c,'#chatBarra'))
        c.locator('#chatBarra .cb-linha').tap();ate(c,"chatGaveta.querySelector('.cg-msg')")
        ok('mostra nome do autor e coordenada clicável','Isaura' in texto(c,'.cg-lista') and c.locator('.cg-coord').count()==1,texto(c,'.cg-lista'));foto(c,'servidor-global')
        c.locator('.cg-opcoes').first.tap();c.locator('.cg-acoes [data-a=responder]').tap();c.locator('#chatGaveta textarea').fill('Recebido, vizinha');c.locator('.cg-enviar').tap()
        ok('resposta citada chega',ate(a,"chatGaveta.querySelector('.cg-corpo blockquote')?.innerText.includes('Ola do meu')",9000),texto(a,'.cg-lista'))
        a.locator('.cg-mudo').tap();ok('silenciar o canal',ate(a,"chatGaveta.querySelector('.cg-mudo')?.getAttribute('aria-pressed')==='true'"));a.locator('.cg-mudo').tap()
        a.locator('.cg-abas [data-c=alianca]').tap();ok('sem aliança, a aba explica e leva às alianças',ate(a,"chatGaveta.querySelector('[data-a=aliancas]')&&chatGaveta.querySelector('.cg-compor').hidden"))
        a.locator('.cg-abas [data-c=global]').tap()

        # Perfil a partir do chat: curtir, amizade, mensagem privada, comparar, visitar
        a.locator('.cg-msg:not(.meu) .cg-rosto').first.tap();ok('abre o perfil da outra conta',ate(a,"aside.innerText.includes('Berengar')&&!!aside.querySelector('[data-pf=curtir]')"),texto(a,'aside'));foto(a,'servidor-perfil')
        a.locator('aside [data-pf=curtir]').tap();ok('curtir conta uma vez',ate(a,"aside.querySelector('[data-pf=descurtir]')?.innerText.includes('1')"))
        a.locator('aside [data-pf=descurtir]').tap();ok('descurtir volta',ate(a,"aside.querySelector('[data-pf=curtir]')?.innerText.includes('0')"))
        a.locator('aside [data-pf=pedir]').tap();ok('pedido enviado',ate(a,"!!aside.querySelector('[data-pf=recusar]')"))
        c.evaluate('chatFechar();contatosUI()');ok('pedido aparece nos contatos',ate(c,"aside.querySelector('[data-contato=aceitar]')"),texto(c,'aside'));foto(c,'servidor-contatos')
        c.locator('aside [data-contato=aceitar]').tap();ok('amizade aceita',ate(c,"aside.querySelector('[data-contato=mensagem]')"))
        c.locator('aside [data-contato=mensagem]').tap();ok('contato abre a conversa privada',ate(c,"!chatGaveta.hidden&&chatGaveta.querySelector('.cg-sub b')?.innerText.includes('Isaura')"),texto(c,'#chatGaveta'))
        c.locator('#chatGaveta textarea').fill('Só entre nós');c.locator('.cg-enviar').tap()
        ok('privada chega com contador na aba',ate(a,"chatNaoLidas('privado')===1",9000))
        a.evaluate('closeAll();chatAbrir("privado")');a.locator('.cg-conversa').first.tap();ok('conversa privada abre e lê',ate(a,"chatGaveta.querySelector('.cg-lista').innerText.includes('Só entre nós')"));foto(a,'servidor-privado')
        a.locator('[data-a=voltar]').tap();ok('voltar à lista de conversas',ate(a,"!!chatGaveta.querySelector('.cg-conversa')"))
        a.evaluate("chatFechar();socialPerfilUI({c:chat.resumo.canais.find(x=>x.com).com.c})");ate(a,"aside.querySelector('[data-pf=comparar]')")
        a.locator('aside [data-pf=comparar]').tap();ok('comparação lado a lado',ate(a,"aside.querySelectorAll('.pf-compara tbody tr').length>=10"),texto(a,'aside'));foto(a,'servidor-comparar')
        a.locator('aside button',has_text='Voltar').tap();ate(a,"aside.querySelector('[data-pf=mensagem]')")
        a.locator('aside [data-pf=mensagem]').tap();ok('botão Mensagem abre a conversa',ate(a,"!chatGaveta.hidden&&chat.aba==='privado'"))
        a.evaluate("chatFechar();socialPerfilUI({c:chat.resumo.canais.find(x=>x.com).com.c})");ate(a,"aside.querySelector('[data-pf=visitar]')")
        a.locator('aside [data-pf=visitar]').tap();ok('visitar o castelo da outra conta',ate(a,"world===1"));a.evaluate('closeAll();switchMap(0)')

        # Foto na rota própria, vista pela outra conta
        a.evaluate('perfilUI()');ate(a,"aside.querySelector('[data-pf=foto]')");a.locator('aside [data-pf=foto]').tap();escolher(a,'eu.jpg','image/jpeg',jpeg_com_exif());ate(a,"!!document.querySelector('.pf-recorte')")
        a.locator('.pf-recorte [data-sim]').tap();ok('foto enviada',ate(a,"s.perfil.social?.foto===true"))
        c.evaluate("chatFechar();closeAll();chatAbrir('global')");ok('a outra conta vê a foto no chat',ate(c,"!!chatGaveta.querySelector('.cg-msg img.pf-foto')",12000));foto(c,'servidor-foto')

        # A mesma foto e a mesma moldura no cabeçalho de quem trocou e em toda tela da outra conta
        VERDE="(q)=>{const e=document.querySelector(q);return !!e&&/^blob:/.test(e.src)&&e.classList.contains('pf-foto')}"
        ok('cabeçalho de quem enviou mostra a foto, sem reabrir',ate(a,VERDE.replace('(q)=>','()=>').replace('(q)',"('header .governor-hud .retrato-rosto')")))
        m=a.evaluate("perfilCatalogo(s,'molduras').filter(x=>x.liberado&&x.id!==s.perfil.moldura).at(-1).id");a.evaluate("m=>perfilSalvar({moldura:m},'Moldura trocada')",m)
        ok('moldura nova no cabeçalho na hora',ate(a,f"document.querySelector('header .governor-hud .aro-{m}')"),a.evaluate("document.querySelector('header .governor-hud').innerHTML.slice(0,200)"))
        a.evaluate("switchMap(1)");ok('e no cabeçalho do mapa',ate(a,f"world===1&&document.querySelector('header .governor-hud .aro-{m} .pf-foto')"));a.evaluate("switchMap(0)")
        cod=a.evaluate("socialTransporte.perfil({c:'eu'}).then(r=>r.perfil.codigo)")
        c.evaluate("k=>{chatFechar();closeAll();socialPerfilUI({c:k})}",cod);ok('a outra conta vê a mesma foto e moldura no perfil',ate(c,f"aside.querySelector('.aro-{m} .pf-foto')",12000),c.evaluate("aside.innerHTML.slice(0,600)"));foto(c,'servidor-perfil-foto')
        ok('perfil público mostra estatísticas e conquistas, nunca idade','Estatísticas e recordes' in texto(c,'aside') and 'Conquistas' in texto(c,'aside') and not c.evaluate("/faixa|(?<![a-zç])idade/.test(JSON.stringify(pfAberta?.ficha?.perfil||{}))"),texto(c,'aside')[:600])
        c.evaluate('closeAll();ranks()');ok('e na classificação',ate(c,f"aside.querySelector('.aro-{m} .pf-foto')"),c.evaluate("[...aside.querySelectorAll('.retrato')].map(e=>e.className)"));c.evaluate('closeAll()')
        # Compartilhar o próprio perfil: vira cartão no chat e abre a ficha
        a.evaluate('closeAll();perfilUI()');ate(a,"aside.querySelector('[data-pf=compartilhar], button[onclick^=pfCompartilhar]')");a.locator('aside button',has_text='Compartilhar').first.tap();ok('compartilhar anexa o cartão do perfil',ate(a,"!chatGaveta.hidden&&chat.cartao?.ref.tipo==='perfil'"))
        a.locator('.cg-abas [data-c=global]').tap();ok('trocar de canal não perde o cartão',ate(a,"chat.aba==='global'&&chat.cartao?.ref.tipo==='perfil'"))
        a.locator('#chatGaveta textarea').fill('Venham me visitar');a.locator('.cg-enviar').tap();c.evaluate("chatAbrir('global')");ok('o cartão chega à outra conta com foto e moldura',ate(c,f"chatGaveta.querySelector('.cg-cartao.perfil .aro-{m} .pf-foto')",12000),c.evaluate("chatGaveta.querySelector('.cg-cartao.perfil')?.outerHTML.slice(0,400)"));foto(c,'servidor-cartao-perfil')
        c.locator('.cg-cartao.perfil').first.tap();ok('tocar no cartão abre o perfil',ate(c,"!!panel&&aside.innerText.includes('Isaura')"))
        c.locator('aside [data-pf=curtir]').tap();ok('curtida aparece para as duas contas',ate(c,"aside.querySelector('[data-pf=descurtir]')"));a.evaluate('chatFechar();perfilUI()');ok('dono vê a curtida recebida',ate(a,"/1\\s*Curtida/.test(aside.innerText)",9000),texto(a,'aside')[:400]);a.evaluate('closeAll()')
        # Retirar a foto volta ao retrato pintado nas duas contas
        a.evaluate('fotoRetirar()');ok('sem foto, o cabeçalho volta ao retrato pintado',ate(a,"document.querySelector('header .governor-hud .retrato-rosto')&&!document.querySelector('header .governor-hud .pf-foto')"))
        c.evaluate("k=>{closeAll();socialPerfilUI({c:k})}",cod);ok('e some para a outra conta',ate(c,f"aside.querySelector('.aro-{m}')&&!aside.querySelector('.pf-foto')",9000));c.evaluate("closeAll();chatAbrir('global')")

        # Denúncia, moderação e bloqueio
        c.locator('.cg-msg:not(.meu) .cg-opcoes').first.tap();c.locator('.cg-acoes [data-a=denunciar]').tap();ate(c,"!!aside.querySelector('.pf-motivos')");foto(c,'servidor-denuncia')
        c.locator('aside button',has_text='Enviar denúncia').tap();ok('denúncia enviada',ate(c,"document.querySelector('#notice').textContent.includes('Denúncia enviada')"))
        ok('quem não é proprietário não tem moderação',c.evaluate('!socialTransporte.moderador()'))
        a.evaluate('gateway.adminLogin()');ok('proprietário local entra',ate(a,'gateway.adminAllowed()'))
        a.evaluate('closeAll();chatFechar();settings()');ok('ajustes levam à moderação',ate(a,"aside.innerText.includes('Moderação do chat')"));assenta(a);a.locator('aside button',has_text='Moderação do chat').tap()
        ok('fila de denúncias visível',ate(a,"aside.querySelector('[data-mod]')&&aside.innerText.includes('Berengar')"),texto(a,'aside'));foto(a,'servidor-moderacao')
        a.locator('aside [data-mod]',has_text='Resolver').tap();ok('denúncia resolvida',ate(a,"aside.innerText.includes('Fila vazia')"))
        a.evaluate("closeAll();chatAbrir('global')");ate(a,"chatGaveta.querySelector('.cg-msg:not(.meu)')")
        a.locator('.cg-msg:not(.meu) .cg-opcoes').first.tap();ok('proprietário vê apagar e calar',a.locator('.cg-acoes [data-a=apagar]').count()==1 and a.locator('.cg-acoes [data-a=calar1]').count()==1)
        a.locator('.cg-acoes [data-a=apagar]').tap();ok('mensagem apagada some para quem moderou',ate(a,"!chatGaveta.querySelector('.cg-msg:not(.meu)')"),texto(a,'.cg-lista'))
        c.evaluate("chatFechar();closeAll();chatAbrir('global')");ok('e para o autor ao abrir o canal',ate(c,"!chatGaveta.querySelector('.cg-msg.meu')&&!(chat.canais.global?.msgs||[]).some(m=>m.texto==='Recebido, vizinha')"),texto(c,'.cg-lista'))
        c.evaluate("chatFechar();closeAll();chatAbrir('global')");ate(c,"chatGaveta.querySelector('.cg-msg:not(.meu)')")
        c.locator('.cg-msg:not(.meu) .cg-opcoes').first.tap();c.locator('.cg-acoes [data-a=bloquear]').tap();c.locator('.pergunta [data-sim]').tap()
        ok('bloquear esconde as mensagens',ate(c,"!(chat.canais.global?.msgs||[]).some(m=>!m.autor.eu)"),texto(c,'.cg-lista'))
        c.evaluate('chatFechar();contatosUI()');ate(c,"aside.querySelector('[data-contato=desbloquear]')");assenta(c);c.locator('aside [data-contato=desbloquear]').tap();ok('desbloquear pelos contatos',ate(c,"!aside.querySelector('[data-contato=desbloquear]')"),[texto(c,'aside'),texto(c,'#notice'),c.erros])
        # Aliança: convite pelo perfil, canal só dos membros e cartões que abrem o lugar certo
        # A fundação exige castelo, Embaixada e recursos: a área do proprietário local prepara a conta.
        # cmd() ignora o pedido enquanto outro está em voo ou a ligação se refaz: repete até a partida mostrar o efeito.
        def mandar(tipo,dados,feito):
            return a.evaluate("async([t,d,f])=>{for(let i=0;i<40;i++){if((0,eval)(f))return true;await cmd(t,d);await new Promise(r=>setTimeout(r,150))}return false}",[tipo,dados,feito])
        a.evaluate('closeAll();chatFechar()')
        mandar('admin',{'target':0,'action':'building','i':0,'n':12},'s.levels[0]>=12');mandar('admin',{'target':0,'action':'building','i':14,'n':1},'s.levels[14]>=1')
        mandar('admin',{'target':0,'action':'allResources','n':100000},'s.r.every(v=>v>=50000)')
        mandar('allyCreate',{'name':'Torre Alta','tag':'TOR'},'s.region.clan>=0');ok('aliança criada',ate(a,'s.region.clan>=0'))
        a.evaluate("contatosUI()");ate(a,"aside.querySelector('.pf-contato-nome')");a.locator('aside .pf-contato-nome').last.tap()
        ok('perfil oferece convite para a aliança',ate(a,"!!aside.querySelector('[data-pf=convidar]')"),texto(a,'aside'));a.locator('aside [data-pf=convidar]').tap()
        ok('convite enviado',ate(a,"!aside.querySelector('[data-pf=convidar]')"))
        ok('convite chega',ate(c,'(s.region.invites||[]).length>0||s.regionAllianceInvites!==null',8000))
        c.evaluate("n=>cmd('allyAnswer',{n,accept:1})",a.evaluate('s.region.clan'));ok('convite aceito',ate(c,'s.region.clan>=0'))
        a.evaluate("closeAll();chatAbrir('alianca')");ate(a,"!chatGaveta.querySelector('.cg-compor').hidden");a.locator('#chatGaveta textarea').fill('Reunir no portão');a.locator('.cg-enviar').tap()
        ok('canal da aliança chega ao membro',ate(c,"chatNaoLidas('alianca')===1",9000))
        c.evaluate("closeAll();chatAbrir('alianca')");ok('com sigla',ate(c,"chatGaveta.querySelector('.cg-lista').innerText.includes('[TOR]')"),texto(c,'.cg-lista'));foto(c,'servidor-alianca')
        c.locator('.cg-msg:not(.meu) .cg-opcoes').last.tap();c.locator('.cg-acoes [data-a=responder]').tap()
        c.locator('#chatGaveta textarea').fill('Confirmo a reunião de tropas no portão');c.locator('.cg-enviar').tap()
        ok('resposta no canal',ate(c,"!!chatGaveta.querySelector('.cg-msg.meu blockquote')"))
        antes=c.evaluate('s.strategy.merit')
        c.evaluate("casaOp('chat')")
        ok('servidor verifica resposta e paga',ate(c,'s.strategy.merit==='+str(antes+2)),texto(c,'#notice'))
        c.evaluate("casaOp('chat')")
        ok('sem prêmio em dobro',c.evaluate('s.strategy.merit')==antes+2)
        cartao=lambda tipo:c.evaluate("t=>{const e=chatEstado('alianca');e.msgs=e.msgs.filter(m=>!m.cartao);e.msgs.push({id:e.msgs.at(-1).id+1,t:s.t,autor:e.msgs.at(-1).autor,texto:'',resposta:null,cartao:{tipo:t,titulo:'Relatório de teste',p:home.slice(),sede:home.slice(),t:s.t}});chat.assinatura='';chatDesenhar()}",tipo)
        cartao('relatorio');c.locator('.cg-cartao').tap();ok('cartão de relatório leva ao mapa',ate(c,'chatGaveta.hidden&&world===1&&inverse(cams[1][0],cams[1][1]).every((v,i)=>Math.abs(v-home[i])<=2)',5000))
        c.evaluate("switchMap(0);chatAbrir('alianca')");cartao('reuniao');c.locator('.cg-cartao').tap();ok('cartão de ataque conjunto abre a reunião ou leva ao alvo',ate(c,'chatGaveta.hidden&&(!!panel||world===1)',5000))
        for n,p in (('A',a),('B',c)):ok('sem erro de console na conta '+n,not p.erros,p.erros)
    finally:
        if b:b.close()
        srv.terminate();srv.wait(timeout=8)

qual=sys.argv[1] if len(sys.argv)>1 else 'todos'
with sync_playwright() as pl:
    if qual in('local','todos'):local(pl)
    if qual in('servidor','todos'):servidor(pl)
if falhas:print('FALHAS:',len(falhas),falhas);sys.exit(1)
print('chat-ui-test OK')

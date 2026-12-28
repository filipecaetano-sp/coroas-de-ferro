"""Pacotes Reais pela tela, contra o servidor local em ensaio: comprar, recusar, queda no meio, perfil visto por outra conta e painel do
proprietário. Nenhuma cobrança existe. Uso: python3 lab/loja-ui-test.py"""
import json,os,pathlib,subprocess,sys,tempfile,urllib.request,uuid
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent.parent;falhas=[]
def ok(n,c,x=''):
    if not c:falhas.append(n)
    print('ok' if c else 'FALHA',n,'' if c else str(x)[:400],flush=True)
with tempfile.TemporaryDirectory() as d:
    porta='18191';base='http://127.0.0.1:'+porta;srv=subprocess.Popen(['node',str(R/'lab/server.cjs')],env=dict(os.environ,COROAS_TEST_LINKS="1",PORT=porta,REALM_DB=d+'/t.sqlite',COROAS_DEV_ADMIN='1',COROAS_PAGAMENTOS='ensaio',COROAS_RATE='600'),stdout=subprocess.PIPE,text=True)
    try:
        tokens=[srv.stdout.readline().strip().split('#')[-1] for _ in range(2)]
        def call(a,p,data=None,dono=None):
            q=urllib.request.Request(base+p,data=None if data is None else json.dumps(data).encode(),headers={'Authorization':'Bearer '+tokens[a],**({'X-Owner-Session':dono} if dono else {})})
            with urllib.request.urlopen(q,timeout=8) as f:return json.load(f)
        dono=call(0,'/admin/login',{})['token']
        def adm(alvo,acao,**k):
            r=call(0,'/command',{'worldId':'vale-01','commandId':str(uuid.uuid4()),'expectedVersion':call(0,'/state')['s']['v'],'type':'admin','payload':{'target':alvo,'action':acao,**k}},dono)['r'];assert 'error' not in r,r
        for i in (0,1):adm(i,'building',i=0,n=15)
        with sync_playwright() as pl:
            b=pl.chromium.launch(args=['--no-sandbox']);erros=[]
            def pagina(a):
                p=b.new_context(viewport={'width':393,'height':851},has_touch=True,is_mobile=True).new_page();p.set_default_timeout(12000);p.on('pageerror',lambda e:erros.append(str(e)));p.add_init_script('window.COROAS_SEM_INTRO=1');p.goto(base+'/#'+tokens[a]);pronto(p);return p
            def pronto(p):
                p.wait_for_function('typeof artReady!="undefined"&&artReady&&!!s&&gateway.ready===true',timeout=20000)
                # Conta nova: registra o governante, sem passar pela apresentação.
                p.evaluate("async()=>{localStorage.vozes='nao';if(!s.perfil.registrado)await cmd('perfil',{op:'registrar',nome:'Conta'+Math.floor(performance.now()),personagem:'x'}).catch(()=>{});for(const e of document.querySelectorAll('.sobretela'))e.remove();closeAll()}")
            saldo=lambda p:p.evaluate('()=>s.carteira.saldo')
            p=pagina(1);p.evaluate("()=>lojaUI('pacotes')");p.wait_for_timeout(500)
            ok('tela avisa que é ensaio e que nada é cobrado',p.evaluate("()=>/Ambiente de ensaio/i.test($('aside').innerText)&&/Nenhuma cobrança/i.test($('aside').innerText)"))
            def comprar(aprova=True):
                p.evaluate("()=>{closeAll();lojaPacoteUI('madeira')}");p.wait_for_timeout(200);p.locator('aside button.go',has_text='Comprar em ensaio').click();p.wait_for_selector('.pergunta')
                t=p.evaluate("()=>$('.pergunta').innerText");p.locator('.pergunta '+('[data-sim]' if aprova else '[data-nao]')).click();return t
            t=comprar();ok('provedor simulado mostra pacote e valor',('2,60' in t) and ('simulad' in t),t);p.wait_for_function('()=>s.carteira.saldo===100');ok('aprovado: moedas e itens entram',p.evaluate("()=>s.carteira.livro.length===1&&itemCount(s,'speed3600')>=1&&s.carteira.ambiente==='ensaio'"))
            comprar(False);p.wait_for_timeout(700);ok('recusado: nada entra',saldo(p)==100)
            # Queda: o pagamento é aprovado, mas a confirmação não chega ao servidor. Ao reabrir, a entrega termina.
            p.route('**/loja/confirmar',lambda r:r.abort());comprar();p.wait_for_timeout(900);ok('queda na confirmação: saldo parado e comprovante guardado',saldo(p)==100 and p.evaluate("()=>!!localStorage[lojaChaveRecibo()]"))
            p.unroute('**/loja/confirmar');p.reload();pronto(p);p.evaluate("()=>lojaUI()");p.wait_for_function('()=>s.carteira.saldo===200');p.wait_for_timeout(500);ok('ao reabrir a loja a entrega termina, uma vez',saldo(p)==200 and not p.evaluate("()=>localStorage[lojaChaveRecibo()]"))
            # Resposta perdida depois de o servidor já ter entregue: repetir não entrega de novo.
            def perde(r):r.fetch();r.abort()
            p.route('**/loja/confirmar',perde);comprar();p.wait_for_timeout(1200);p.unroute('**/loja/confirmar');p.evaluate("()=>{closeAll();lojaUI()}");p.wait_for_timeout(1500);ok('resposta perdida: entrega única',saldo(p)==300,saldo(p))
            # Aparência comprada aparece para a outra conta: perfil, classificação e mapa.
            r=p.evaluate("async()=>{const l=[];for(const id of ['molduras:cobre','cores_titulo:prata'].filter(i=>LOJA_POR_ID[i]))l.push(!!await cmd('loja',{op:'comprar',produto:id,n:1,preco:LOJA_POR_ID[id].preco}));return l}")
            m0=p.evaluate("()=>{const id=Object.keys(LOJA_POR_ID).find(k=>k.startsWith('molduras:')&&lojaTem(s,k.split(':')));return id?.split(':')[1]}");p.evaluate("async m=>{await cosmeticoUsar('molduras',m);await cosmeticoUsar('cores_titulo','prata')}",m0);p.wait_for_timeout(400)
            q=pagina(0);q.wait_for_function("m=>governors(s).some(b=>b!==s&&b.publico?.moldura===m)",arg=m0);ok('outra conta recebe moldura e cor de título',q.evaluate("()=>visualDe(governors(s).find(b=>b.publico?.visual)).corTitulo==='prata'"),r)
            ok('outra conta não recebe a carteira',q.evaluate("()=>governors(s).filter(b=>b!==s).every(b=>!b.carteira)"))
            q.evaluate("()=>{closeAll();ranks('poder')}");q.wait_for_timeout(400);ok('classificação da outra conta mostra a moldura',q.evaluate("m=>!!$('aside').querySelector('.ranking-entry img[src=\"'+textures.get(perfilItem('molduras',m).arte).src+'\"]')",m0))
            # Painel do proprietário: pedidos, conciliação, livro e reembolso.
            q.evaluate("async()=>{closeAll();await gateway.adminLogin('');await openAdmin();adminTarget=1;await adminLojaAbrir()}");q.wait_for_timeout(500);x=q.evaluate("()=>$('aside').innerText")
            ok('painel lista pedidos e conciliação sem diferença','Pacote Madeira' in x and 'conferem' in x,x[:300]);q.evaluate('()=>adminLojaLivro()');q.wait_for_timeout(400);ok('livro da conta aparece no painel',q.evaluate("()=>adminLivro.length>=4&&adminLivro.every(l=>l.actor===1)"))
            antes=saldo(p);q.locator('.lj-devolve').first.click();q.locator('.pergunta [data-sim]').click();q.wait_for_timeout(900);p.evaluate('()=>gateway.obterEstado()');p.wait_for_timeout(500)
            ok('reembolso tira as moedas do pacote e fica no extrato',saldo(p)==max(0,antes-100) and p.evaluate("()=>s.carteira.livro.some(l=>l.tipo==='estorno')"),[antes,saldo(p)])
            ok('conta comum não abre o painel',p.evaluate("async()=>(await gateway.pedir('/admin/loja')).error==='FORBIDDEN'"))
            ok('sem erro de página',not erros,erros);b.close()
    finally:srv.terminate();srv.wait(timeout=8)
sys.exit(1 if falhas else 0)

"""Cadastro, conexão, recarga, saída e retorno em uma vaga por convite."""
import os, secrets, tempfile, subprocess
from playwright.sync_api import sync_playwright
with tempfile.TemporaryDirectory() as d, sync_playwright() as pl:
    env=dict(os.environ,PORT=str(19900+secrets.randbelow(200)),REALM_DB=d+'/reino.sqlite',COROAS_PLAYERS='3',COROAS_TEST_LINKS='0',COROAS_DEV_ADMIN='1')
    srv=subprocess.Popen(['node','lab/server.cjs'],env=env,stdout=subprocess.PIPE,text=True)
    try:
        base=srv.stdout.readline().strip().split()[-1]
        convites=[srv.stdout.readline().strip().split()[-1] for _ in range(3)]
        url=convites[2]
        senha=secrets.token_urlsafe(23)
        b=pl.chromium.launch(executable_path=os.getenv('CHROME') or pl.chromium.executable_path,args=['--no-sandbox'])
        p=b.new_page(viewport={'width':360,'height':780})
        p.add_init_script('window.COROAS_SEM_INTRO=1')
        erros=[]
        p.on('pageerror',lambda e:erros.append(str(e)))
        p.goto(url)
        assert p.url==base
        if os.getenv('CAPTURAS'):p.screenshot(path=os.path.join(os.getenv('CAPTURAS'),'cadastro.png'))
        def conectar():
            p.locator('input[name=login]').fill('Falcao')
            p.locator('input[name=senha]').fill(senha)
            p.locator('form button').click()
            p.wait_for_url(base+'jogar',timeout=40000)
            p.wait_for_function("typeof gateway!=='undefined'&&gateway.ready&&gateway.ws.readyState===1&&!!s")
            assert p.evaluate("s.human&&s.seat===1&&same(home,s.base)&&!gateway.ownerEligible&&!gateway.adminAllowed()&&gateway.conta")
            return p.evaluate("sessionStorage.realmUID")
        quem=conectar()
        assert quem
        p.reload()
        p.wait_for_function("typeof gateway!=='undefined'&&gateway.ready&&!!s")
        p.evaluate('()=>{closeAll();settings()}')
        p.get_by_text('Sair da conta',exact=True).click(timeout=7000)
        p.wait_for_url(base)
        assert p.evaluate("!sessionStorage.keyRealm&&!sessionStorage.realmUID")
        assert quem==conectar()
        assert not erros,erros
        b.close()
        print('Cadastro, sessão, retorno, identidade e isolamento administrativo OK')
    finally:
        srv.terminate();srv.wait(timeout=8)

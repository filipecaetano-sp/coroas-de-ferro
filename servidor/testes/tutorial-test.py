"""O começo do jogo numa conta nova do reino online: registro, tutorial inteiro só com toques, servidor reiniciado e tela recarregada no meio,
cerimônia uma vez, e o mesmo progresso num segundo aparelho. Exige HTML montado e PostgreSQL de ensaio (~4 min: a coleta e o treino correm em tempo real).
Uso: python3 servidor/testes/tutorial-test.py"""
import importlib.util,json,pathlib,subprocess,sys,time
RAIZ=pathlib.Path(__file__).resolve().parents[2]
_e=importlib.util.spec_from_file_location('inicio',RAIZ/'inicio-test.py');M=importlib.util.module_from_spec(_e);_e.loader.exec_module(M);ok=M.ok
html=subprocess.run(['node','-e',"process.stdout.write(require('./pacote.cjs').unir(require('fs').readFileSync('Coroas-de-Ferro.html','utf8'),'.'))"],cwd=RAIZ,capture_output=True,text=True,check=True).stdout
b=subprocess.Popen(['node',str(RAIZ/'servidor/testes/bancada.cjs')],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True);info=json.loads(b.stdout.readline())
def pede(x):b.stdin.write(x+'\n');b.stdin.flush();return json.loads(b.stdout.readline())
PONTE="""window.coroasOnline={supabase:%s,local:true};localStorage.coroasModo='online';localStorage.coroasReino=JSON.stringify({id:'reino-teste',nome:'Reino de Valedouro',url:'http://127.0.0.1:%d',teste:false});
if(!localStorage.__cofre)localStorage.__cofre=JSON.stringify({sessao:%s});window.Android={save(){},reabrir(){},cofreLer:()=>localStorage.__cofre||'',cofreGravar(t){localStorage.__cofre=t},abrirEntrada:()=>true,retornoEntrada:()=>''}"""%(json.dumps(info['supabase']),info['porta'],json.dumps(info['contas'][0]))
class Online(M.Jogo):
    def __init__(j,pl):
        j.b=pl.chromium.launch(args=['--no-sandbox','--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests']);j.w,j.h=393,851;j.erros=[]
        j.c=j.b.new_context(viewport={'width':393,'height':851},has_touch=True,is_mobile=True);j.p=j.c.new_page();j.p.set_default_timeout(8000);j.p.add_init_script(PONTE)
        j.p.on('pageerror',lambda x:j.erros.append(str(x)));j.p.on('console',lambda m:m.type=='error' and not any(t in m.text for t in('Failed to load','WebSocket')) and j.erros.append(m.text))
        j.p.route('https://game.invalid/**',lambda r:r.fulfill(content_type='text/html',body=html) if 'index.html' in r.request.url else r.fulfill(status=204))
    def abrir(j,q=''):j.p.goto('https://game.invalid/index.html',timeout=60000);j.t0=time.time()
PRONTO='typeof gateway!=="undefined"&&gateway.ready&&!!s'
with M.sync_playwright() as pl:
    j=Online(pl);p=j.p;j.abrir();j.registrar(nome='Helena Prado',reino='Serra Clara');ok('registro aceito pelo servidor',j.ate('s.perfil.registrado'));ok('introdução e guia',j.pular_cinema())
    v=j.jogar(ate='fazenda',limite=90);ok('primeiros passos em ordem',v==['castelo','recinto','serraria','madeira','fazenda'],v);n=j.ev('s.levels')
    pede('reinicia');ok('a tela volta sozinha depois do reinício do servidor',j.ate('gateway.ready&&!gateway.instavel',40000));p.wait_for_timeout(1500);j.ate(PRONTO,30000);ok('nada se perdeu',all(a>=b for a,b in zip(j.ev('s.levels'),n)))
    p.reload(timeout=60000);ok('recarregar volta ao mesmo passo, sem registro nem introdução',j.ate(PRONTO+'&&!!guia',40000) and not p.locator('#registro,#cinema').count() and j.passo()['passo']=='fazenda',j.passo())
    v=j.jogar(limite=230);ok('tutorial até o fim, no servidor',v==['fazenda','missoes','tenda','muralha','nivel2','quartel','treinar','marcha','acampamento','cerimonia'],v)
    p.wait_for_selector('#cerimonia .ce-proximo',timeout=15000);p.locator('#cerimonia .go').click();j.ate('!document.querySelector("#cerimonia")');p.wait_for_timeout(500);m=pede('mundo')[0]
    ok('o servidor guarda o fim, o prêmio e o VIP',m['passo']=='concluido' and m['premio'] and m['vip'] and m['nome']=='Helena Prado' and m['reino']=='Serra Clara',m)
    ok('repetir a cerimônia não paga de novo',j.ev("(async()=>{const a=JSON.stringify(s.inventory);const r=await cmd('story',{op:'cerimonia'});return JSON.stringify(s.inventory)===a})()"))
    k=Online(pl);k.abrir();ok('segundo aparelho entra na mesma cidade',k.ate(PRONTO+'&&s.story.tutorial==="concluido"',40000));ok('mesmo progresso nos dois',k.ev('JSON.stringify([s.levels,s.army,s.inventory,s.base])')==j.ev('JSON.stringify([s.levels,s.army,s.inventory,s.base])'));k.p.wait_for_timeout(500);ok('sem registro nem introdução de novo',not k.p.locator('#registro,#cinema').count())
    ok('sem erro de console',not j.erros and not k.erros,j.erros+k.erros);j.b.close();k.b.close()
b.stdin.write('fim\n');b.stdin.flush();b.wait(20);print('tutorial online',('FALHOU: '+', '.join(M.falhas)) if M.falhas else 'OK · Chromium, servidor e PostgreSQL de ensaio');sys.exit(bool(M.falhas))

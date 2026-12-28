"""Percurso integrado: uma conta só, do cadastro ao reinício, passando por hospital, treino, cura grátis, VIP, coletas, marchas, pátio e Sir Aldric.
Uso: python3 percurso-test.py [rapido]. 'rapido' pula o tutorial pela tela. CAPTURAS=pasta guarda as telas. Só o tempo e os recursos são adiantados (entre um passo e outro, como se o jogo ficasse fechado)."""
import importlib.util,json,os,pathlib,sys
from playwright.sync_api import sync_playwright
os.environ.setdefault('PYTHONDONTWRITEBYTECODE','1')
_e=importlib.util.spec_from_file_location('inicio',pathlib.Path(__file__).with_name('inicio-test.py'));_m=importlib.util.module_from_spec(_e);_e.loader.exec_module(_m)
ok,falhas=_m.ok,_m.falhas
PRONTO='typeof artReady!="undefined"&&artReady&&!!s&&sceneFrames>2'
class Conta(_m.Jogo):
    def ev(j,x,a=None):return j.p.evaluate(x,a)
    def dorme(j,ms):j.p.wait_for_timeout(ms)
    def reabrir(j):
        j.p.goto('about:blank');j.p.goto(_m.URL,timeout=60000);ok('jogo reabre',j.ate(PRONTO,60000));j.dorme(300);j.ate('!sending');j.expansao()   # a abertura grava os próprios comandos; um de cada vez
    # Castelo 8 e 10 abrem território: a cena toca sozinha, uma vez, e o jogador pode pular.
    def expansao(j):
        for _ in range(2):
            if not j.ev('storyExpansao(s)>0'):return
            j.p.wait_for_selector('#expansao .ex-pular',timeout=20000);n=j.ev('expansao.id');j.p.locator('#expansao .ex-pular').tap();ok(f'expansão {n} gravada',j.ate(f's.story.regioes.includes({n})'));j.dorme(900)
    # Muda só o que o tempo mudaria (recursos, nível, horários) e reabre a mesma conta.
    def adiante(j,f):
        j.ev(f"()=>{{const w=structuredClone(s);({f})(w);w.savedAt=Date.now();return gateway.db.then(d=>new Promise((r,f)=>{{const t=d.transaction('data','readwrite');t.objectStore('data').put(w,'world');t.oncomplete=r;t.onerror=f}}))}}");j.reabrir()
    def botao(j,texto,onde='aside'):j.p.locator(f'{onde} button:not([disabled])',has_text=texto).first.tap();j.dorme(250)
    def painel(j):return j.ev("document.querySelector('aside').innerText")
FILA="k=>s.jobs.find(j=>j.kind===k)"
PONTOS='const pt=[0,1,2,3].map(k=>{for(let r=1;r<30;r++)for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const q=[s.base[0]+dx,s.base[1]+dy];if(inRealm(q)&&tile(q).k===k&&!pontoOcupado(s,q))return q}});'

def percurso(pl):
    j=Conta(pl);p=j.p
    # 1 e 2: cadastro e tutorial inteiro, tocando onde a orientação aponta.
    j.abrir();j.registrar(nome='Helena Prado',reino='Serra Clara');ok('1. cadastro concluído',j.ev('s.perfil.registrado&&s.perfil.nome')=='Helena Prado');ok('introdução e guia',j.pular_cinema())
    if 'rapido' in sys.argv:j.dorme(1500);p.locator('#guia .gd-pular').tap();p.locator('.pergunta [data-sim]').tap();ok('tutorial pulado',j.ate("s.story.tutorial==='pulado'"));j.dorme(900);j.ev("()=>document.querySelectorAll('.sobretela').forEach(e=>e.remove())")
    else:
        vistos=j.jogar(limite=170);ok('2. tutorial até a cerimônia',vistos[:1]==['castelo'] and vistos[-1:]==['cerimonia'] and len(vistos)==14,vistos)
        p.wait_for_selector('#cerimonia .ce-proximo',timeout=15000);p.locator('#cerimonia .go').click();j.ate('!document.querySelector("#cerimonia")')
    ok('VIP 1 ativo por 30 dias, uma vez',j.ev('vipNivel(s)===1&&vipAtivo(s)&&Math.abs(s.vip.ativoAte-s.t-30*86400000)<600000'),j.ev('s.vip'))
    # 3: hospital sem escolher terreno.
    j.adiante('w=>{w.r=w.r.map(()=>9000)}')
    if j.ev('castleLock(s,3)'):j.adiante('w=>{w.levels[0]=2}')
    feito=j.ev('s.levels[3]')
    if not feito:
        j.ev("irPara('hospital')");j.dorme(400)
        if not p.locator('aside button',has_text='Construir').count():j.ev('buildingUI(3)');j.dorme(300)
        j.botao('Construir');ok('3. hospital começa no melhor terreno, sem perguntar',j.ate("s.jobs.some(j=>j.kind==='build'&&j.i===3)") and j.ev('!placement&&s.layout[3]>=0'),j.painel()[:300])
        ok('obra curta já mostra GRÁTIS',j.ate("[...document.querySelectorAll('.gratis-medalha')].some(e=>!e.hidden)"));j.ev('closeAll()');j.dorme(400)
        p.locator('.obra-btn.gratis-medalha').first.tap();ok('hospital pronto pelo GRÁTIS',j.ate('s.levels[3]===1&&!s.jobs.some(j=>j.kind==="build"&&j.i===3)'),j.ev('s.jobs'))
    # 4: treino pela tela do quartel.
    if not j.ev('s.levels[2]'):j.adiante('w=>{w.levels[2]=1;delete w.layout;delete w.cityLayoutRevision;ensureLayout(w)}')
    j.ev("irPara('treinar')");j.dorme(500);antes=j.ev('sum(s.army)');j.p.locator('aside button.go:not([disabled])',has_text='Treinar').first.tap()
    ok('4. treino começa e cobra',j.ate("s.jobs.some(j=>j.kind==='train')"),j.painel()[:300]);j.dorme(300);n=j.ev("(j=>j.n||sum(j.a||[0]))(s.jobs.find(j=>j.kind==='train'))")
    g=j.ev("freeFinish(s,s.jobs.find(j=>j.kind==='train'))");ok('treino curto cabe no GRÁTIS com o VIP ativo',bool(g),j.ev("freeState(s,s.jobs.find(j=>j.kind==='train'))"))
    j.ev("closeAll()");j.dorme(500);j.foto('treino-gratis');p.locator('.timer-medal.ready').first.tap();ok('tropa pronta entra na cidade',j.ate(f"sum(s.army)>{antes}"),[antes,n,j.ev('s.army')])
    # 5: cura grátis: cobra o custo, devolve a tropa, uma vez.
    j.adiante('w=>{w.r=w.r.map(()=>9000);w.jobs=w.jobs.filter(j=>!j.p);w.hurt=[6,0,0,0]}');j.ev('buildingUI(3)');j.dorme(400);casa,r=j.ev('sum(s.army)'),j.ev('s.r.map(Math.floor)');j.foto('hospital');j.botao('Curar 6')
    ok('5. cura começa e cobra recursos',j.ate("s.jobs.some(j=>j.kind==='heal')") and j.ev('s.r.map(Math.floor)')[1]<r[1],[r,j.ev('s.r')]);j.ev('closeAll()');j.dorme(500);j.foto('cura-gratis')
    p.locator('.timer-medal.ready').first.tap();ok('cura grátis devolve os seis soldados',j.ate("!s.jobs.some(j=>j.kind==='heal')") and j.ev('sum(s.hurt)')==0 and j.ev('sum(s.army)')==casa+6,j.ev('[s.army,s.hurt]'))
    # 6: a ativação vence; treino e cura perdem o GRÁTIS, obra continua; ativar de novo devolve.
    j.adiante('w=>{w.vip.ativoAte=w.t-1000;w.hurt=[20,0,0,0];w.r=w.r.map(()=>9000)}');ok('6. ativação vencida',j.ev('!vipAtivo(s)&&vipNivel(s)>=1'))
    j.ev("cmd('heal',{n:20})");ok('cura maior começa',j.ate("s.jobs.some(j=>j.kind==='heal')"));ok('sem ativação a cura não é grátis e a tela diz por quê',j.ev("(j=>!freeFinish(s,j)&&/VIP ativo/.test(freeMotivo(s,j)))(s.jobs.find(j=>j.kind==='heal'))"),j.ev("freeMotivo(s,s.jobs.find(j=>j.kind==='heal'))"))
    j.ev('vipTela()');j.dorme(400);j.foto('vip-vencido');ok('tela do VIP mostra inativo','VIP inativo' in j.painel(),j.painel()[:300])
    # Reativa como o jogador faz sem pagar: completa o dia e abre o terceiro baú (12 h de ativação).
    j.adiante('w=>{syncActivity(w);w.activity.daily=w.activity.daily.map((v,i)=>dailyGoal(w,i));w.activity.dayClaim=[true,true,false]}')
    j.ev('activityUI()');j.dorme(400);j.foto('terceiro-bau');p.locator('aside button:not([disabled])[onclick*="claimDaily"]').first.tap()
    ok('o terceiro baú do dia reativa o VIP por 12 h',j.ate('vipAtivo(s)&&Math.abs(s.vip.ativoAte-s.t-12*3600000)<120000'),j.ev('[s.t,s.vip]'));ok('com a ativação nova, a cura em curso ganha o GRÁTIS',j.ev("(j=>!!j&&!!freeFinish(s,j))(s.jobs.find(j=>j.kind==='heal'))"))
    # 7: cidade e mapa, ida e volta pelo botão.
    j.ev('closeAll()')
    for i in range(6):
        p.locator('#switch').tap();ok(f'7. troca {i+1}',j.ate(f'world==={1-i%2}'));j.dorme(500)
    # 8 e 9: quatro recursos e três portes de marcha, enviados pela tela (três marchas por vez, o teto do jogo).
    j.adiante('w=>{w.jobs=[];w.hurt=[0,0,0,0];w.levels[0]=22;w.levels[15]=20;w.tech[0]=2;for(const i of [2,3,4,8,9,10])w.levels[i]=Math.max(w.levels[i],12);delete w.layout;delete w.cityLayoutRevision;ensureLayout(w);w.army=[5200,2600,900,40];w.r=[2e4,2e4,2e4,2e4]}')
    nomes=['madeira','comida','pedra','ferro'];tam=[60,1200,2600,900];portes=[]
    VOLTA="""w=>{for(let n=0;n<12&&w.jobs.some(j=>j.action==='gather'||j.kind==='back');n++){for(const j of w.jobs)if(j.p){const d=j.end-w.t-1;j.start-=d;j.end-=d}w.savedAt=w.t;simulate(w,w.t+2)}}"""
    for leva in ([0,1,2],[3]):
        r0=j.ev('s.r.map(Math.floor)')
        for k,i in enumerate(leva):
            j.ev('i=>{'+PONTOS+"closeAll();if(!world)switchMap(1);dispatchUI('gather',pt[i])}",i);j.dorme(350)
            for u in range(3,-1,-1):
                e=p.locator(f'aside input[data-i="{u}"]')
                if e.count():e.first.evaluate("(e,n)=>{e.value=n;editMarch(e)}",0 if u else tam[i])
            j.dorme(150);b=p.locator('aside button[onclick*="sendMarch"]').first
            if not b.count() or not b.is_enabled():ok('envio liberado',False,j.painel()[:500])
            b.tap();ok(f'8. coleta de {nomes[i]} enviada com {tam[i]}',j.ate(f"s.jobs.filter(j=>j.action==='gather').length==={k+1}"),j.painel()[:300])
        j.ev('()=>{closeAll();center(s.base)}');j.dorme(1600);portes+=j.ev("s.jobs.filter(j=>j.action==='gather').map(j=>tropaPorte(sum(j.a)))")
        if len(leva)>1:ok('as três colunas aparecem na estrada',j.ate('marchasDoQuadro.filter(m=>m.b===s).length===3',6000),j.ev('marchasDoQuadro.length'));j.foto('marchas')
        j.adiante(VOLTA);r1=j.ev('s.r.map(Math.floor)');ok('chegaram ao armazém: '+', '.join(nomes[i] for i in leva),all(r1[i]>r0[i]+500 for i in leva),[r0,r1])
    ok('9. três portes de marcha, cada um com a sua coluna',sorted(set(portes))==['g','m','p'],portes);ok('todas as tropas voltaram',j.ev("!s.jobs.some(j=>j.p)&&s.army.join()")=='5200,2600,900,40',j.ev('[s.army,s.jobs.length]'))
    # 10: pátio conforme a tropa e o comandante escolhido no cadastro.
    j.ev('()=>{closeAll();if(world)switchMap(0)}');j.dorme(2500);f=j.ev('[patio.gente.length,patioFiguras(s.army,1).reduce((a,b)=>a+b.n,0)||0]') if j.ev('Array.isArray(patioFiguras(s.army,1))&&typeof patioFiguras(s.army,1)[0]==="object"') else [j.ev('patio.gente.length'),0]
    ok('10. pátio cheio com exército grande',f[0]>=15,f);cam=j.ev('()=>{const c=patio.toque;if(!c)return null;cams[0][0]=c[0];cams[0][1]=c[1]-10;cams[0][2]=Math.max(cams[0][2],1.4);return true}');j.dorme(900);j.foto('patio')
    if cam:
        xy=j.ev('()=>{const c=patio.toque;return screen(c[0],c[1]-14)}');p.touchscreen.tap(*xy)
    ok('toque no comandante abre o pátio',bool(cam) and j.ate("/Pátio das armas/i.test(document.querySelector('aside').innerText)",4000),j.painel()[:120]);ok('o painel cita quem governa','Helena Prado' in j.painel())
    j.adiante('w=>{w.army=[30,0,0,0]}');j.dorme(1500);ok('com pouca tropa o pátio esvazia',0<j.ev('patio.gente.length')<=8<f[0],j.ev('patio.gente.length'))
    # 11: Sir Aldric permanente.
    j.ev('aldricUI()');j.dorme(400);t=j.painel();ok('11. Sir Aldric aconselha depois do tutorial','Sir Aldric' in t and len(t)>200 and p.locator('aside .al-item button').count()>0,t[:200]);j.foto('aldric');p.locator('aside .al-item button').first.tap();j.dorme(500);ok('o conselho leva a um lugar de verdade',j.ev('!!panel||world===1||!!ring||!!guia&&!guia.foco.hidden'),j.painel()[:100])
    # 12: fechar e abrir: tudo igual.
    j.ev('closeAll()');j.dorme(700);foto="JSON.stringify([s.levels,s.army,s.hurt,s.vip.pontos,s.perfil.nome,s.perfil.retrato,s.story.tutorial,s.cityName,s.base,s.jobs.map(j=>j.id),s.layout])";a=j.ev(foto);j.reabrir();ok('12. reiniciar não perde nada',j.ev(foto)==a);ok('o tutorial não volta',j.ev('(!guia||storyGuia(s)?.cronica)&&s.story.tutorial!=="ativo"'))
    ok('sem erro de console',not j.erros,j.erros);j.b.close()
if __name__=='__main__':
    with sync_playwright() as pl:percurso(pl)
    print('Percurso integrado: tudo certo' if not falhas else 'FALHAS: '+json.dumps(falhas,ensure_ascii=False));sys.exit(1 if falhas else 0)

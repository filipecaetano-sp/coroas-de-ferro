"""Navegação, pesquisa e artes da interface. CAPTURAS permite guardar as telas."""
from pathlib import Path
from os import getenv
from runpy import run_path
from playwright.sync_api import sync_playwright

raiz = Path(__file__).resolve().parent
base = run_path(str(raiz/'cacadas-ui-test.py'))
destino = getenv('CAPTURAS')

with sync_playwright() as pl:
    j = base['Jogo'](pl)
    p = j.p
    j.estado(base['BASE'].replace('w.levels[0]=9','w.levels[0]=9;w.levels[4]=w.levels[12]=9'))
    j.dorme(700)

    def foto(nome):
        if destino:
            Path(destino).mkdir(parents=True,exist_ok=True)
            p.evaluate('document.fonts.ready')
            p.wait_for_timeout(380)
            p.screenshot(path=Path(destino)/(nome+'.png'))

    def abrir(acao,nome):
        j.ev('()=>{closeAll();'+acao+'}')
        p.wait_for_selector('aside')
        assert p.evaluate("""()=>aside.scrollWidth<=aside.clientWidth+2 &&
          getComputedStyle(aside.querySelector('h2')).backgroundImage.includes('data:image/webp')"""), nome
        foto(nome)

    assert j.ev('new Set(names.map((_,i)=>vistaPredio[typeOf(i)]).filter(Boolean)).size===new Set(names.map((_,i)=>typeOf(i))).size')
    foto('cidade')
    p.locator('.retrair-hud').tap()
    assert p.locator('#region').is_hidden()
    p.locator('.retrair-hud').tap()
    abrir('buildingUI(0)','castelo')
    assert p.locator('.ct-previa img').count()>=2
    assert p.locator('.pd-acao .go .glifo-real').is_visible()
    p.locator('.abas-reais button').first.tap()
    assert p.locator('.pd-topo').is_visible()
    p.locator('.abas-reais button').last.tap()
    assert p.locator('.resumo-obra').is_visible()
    p.locator('.faixa-real button').last.tap()
    assert j.ev("aside.dataset.tela==='resources'")
    p.locator('.abas-reais button').last.tap()
    assert p.locator('.saldo-real>div').count()==4
    p.locator('.back-control').tap()
    assert p.locator('.resumo-obra').is_visible()
    abrir('resources()','estoque')
    abrir('bag()','inventario')
    p.locator('.inv-pesquisa').fill('xyz987')
    assert not p.locator('.itemCard:visible').count()
    p.locator('.inv-pesquisa').fill('')
    assert p.locator('.itemCard:visible').count()
    print('Navegação, abas e busca OK',flush=True)
    if destino:
        for f,n in [('buildingUI(2)','quartel'),('buildingUI(3)','hospital'),('army()','exercito'),
                    ('progressionUI()','governante'),('academiaUI()','academia'),('settings()','ajustes'),
                    ('missionList()','missoes'),('alliance()','alianca'),('vipTela()','vip'),
                    ('activityUI()','eventos'),('construction()','construcoes'),('perfilUI()','perfil')]:
            abrir(f,n)
        j.ev('()=>{closeAll();chatAbrir()}')
        foto('chat')
    j.ev('()=>{chatFechar();closeAll()}')
    p.locator('footer #switch').tap()
    p.wait_for_function('world===1')
    p.wait_for_timeout(1400)
    foto('mapa')
    p.locator('footer #switch').tap()
    p.wait_for_function('world===0')
    assert not j.erros,j.erros
    j.b.close()
    print('Mapa e cidade OK')

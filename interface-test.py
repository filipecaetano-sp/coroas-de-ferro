"""Contratos visuais da interface, com capturas opcionais em CAPTURAS."""
from pathlib import Path
from os import getenv
from playwright.sync_api import sync_playwright

url = (Path(__file__).resolve().parent / 'Coroas-de-Ferro.html').as_uri() + '?sem-intro'
erros = []
destino = getenv('CAPTURAS')
if destino:
    Path(destino).mkdir(exist_ok=True, parents=True)


def conferir(nome, raiz):
    p.wait_for_selector(raiz, state='visible')
    p.evaluate('document.fonts.ready')
    p.wait_for_timeout(220)
    defeitos = p.locator(raiz).first.evaluate('''e=>{
      const falhas=[]
      if(e.scrollWidth>e.clientWidth+2)falhas.push('rolagem horizontal')
      for(const b of e.querySelectorAll('button,select,input:not([type=hidden])')){
        const r=b.getBoundingClientRect()
        if(!r.width||!r.height)continue
        if(r.left<-2||r.right>innerWidth+2)falhas.push('fora da tela '+b.outerHTML.slice(0,80))
        if(getComputedStyle(b).borderImageSource!=='none')falhas.push('moldura '+b.innerText)
      }
      return falhas
    }''')
    assert not defeitos, (nome, defeitos)
    if destino:
        p.screenshot(path=Path(destino)/(nome+'.png'))
    print('ok', nome, flush=True)


with sync_playwright() as pl:
    b = pl.chromium.launch(args=['--no-sandbox'])
    p = b.new_page(viewport={'width':393, 'height':850}, has_touch=True, reduced_motion='reduce')
    p.on('pageerror', lambda erro: erros.append(str(erro)))
    p.goto(url, timeout=90000)
    p.wait_for_function('typeof artReady!=="undefined"&&artReady&&!!s', timeout=60000)
    p.evaluate('()=>{closeAll();resources()}')
    conferir('armazem','aside')
    assert p.evaluate('''()=>document.querySelectorAll('[data-collect]').length===4&&
      [...document.querySelectorAll('[data-collect],#collectAll')].every(b=>{
        const r=b.getBoundingClientRect()
        return r.height>=44&&r.bottom<=innerHeight&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
      })''')
    assert p.evaluate('()=>cenaCoberta&&!cenaParada&&!motionOn()')
    p.locator('.estoque-linha summary').first.tap()
    p.evaluate('render()')
    assert p.locator('.estoque-linha details').first.evaluate('d=>d.open')
    p.evaluate('economyUI()')
    p.locator('aside .back-control').tap()
    assert p.evaluate("()=>aside.dataset.tela==='resources'")
    p.evaluate('()=>{closeAll();settings()}')
    conferir('ajustes','aside')
    p.set_viewport_size({'width':850,'height':393})
    p.wait_for_function('!cenaCoberta&&W===850')
    p.set_viewport_size({'width':393,'height':850})
    p.wait_for_function('cenaCoberta')
    chave = p.locator('aside [role=switch]').first
    antes = chave.get_attribute('aria-checked')
    chave.tap()
    assert chave.get_attribute('aria-checked') != antes
    chave.tap()
    p.evaluate('()=>{perguntar({titulo:"Confirmar ação",texto:"Confira os requisitos antes de continuar.",perigo:true})}')
    conferir('confirmacao','.pergunta')
    p.keyboard.press('Shift+Tab')
    assert p.locator('.pergunta [data-sim]').evaluate('e=>e===document.activeElement')
    p.keyboard.press('Tab')
    assert p.locator('.pergunta [data-nao]').evaluate('e=>e===document.activeElement')
    p.locator('.pergunta [data-nao]').tap()
    assert p.evaluate('()=>!!panel&&!perguntaAberta')
    p.evaluate('''()=>{aside.scrollTop=100;fxResumo({recursos:[100,300,0,0]},'Recompensa')}''')
    conferir('recompensa','#resumo')
    assert p.locator('aside').is_hidden()
    p.locator('#resumo .go').tap()
    assert p.locator('aside').is_visible()
    assert p.evaluate("()=>aside.scrollTop===100&&aside.dataset.tela==='settings'")
    p.evaluate('closeAll()')
    assert p.evaluate('()=>!cenaCoberta&&!cenaParada')
    for funcao in ['entradaInicio','entradaPorEmail','entradaCriar','entradaEsqueci']:
        p.evaluate('entradaAbrir('+funcao+')')
        conferir(funcao, '#entrada')
    p.evaluate('entradaFechar()')
    p.evaluate('registroAbrir()')
    conferir('governante','#registro')
    b.close()
assert not erros, erros

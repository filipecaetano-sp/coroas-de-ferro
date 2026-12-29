"""Botões do jogo real, sem rede. Inclui toques rápidos, teclado e movimento reduzido."""
from pathlib import Path
from runpy import run_path
from playwright.sync_api import sync_playwright

base = run_path(str(Path(__file__).with_name('cacadas-ui-test.py')))

with sync_playwright() as pl:
    j = base['Jogo'](pl)
    j.estado(base['BASE'])
    p = j.p
    p.emulate_media(reduced_motion='no-preference')
    p.evaluate('()=>{closeAll();buildingUI(2)}')
    treino = p.locator('#trainSubmit')
    mais = p.locator('.training-controls [aria-label=Aumentar]')
    p.wait_for_selector('#trainSubmit')
    p.evaluate('document.fonts.ready')

    def toque(b, animar=True):
        # Observa a animação antes que o clique troque a tela ou recrie a lista.
        ativo = b.evaluate("""b=>{
          const alvo=b.querySelector('i,img,span')||b
          const evento=()=>{for(const t of ['pointerdown','pointerup'])alvo.dispatchEvent(new PointerEvent(t,{bubbles:true,isPrimary:true,pointerType:'touch'}))}
          evento()
          evento()
          return b.getAnimations().filter(a=>a.id==='toque-real').map(a=>a.effect.getTiming().duration)
        }""")
        assert ativo == ([240] if animar else []), ativo

    def estilo(b):
        return b.evaluate("""b=>{
          const s=getComputedStyle(b)
          return [s.fontFamily,s.backgroundImage,s.color,s.boxShadow]
        }""")

    assert not j.ev('fxReduzido()')
    for b in [mais, treino, p.locator('.pd-botao').first, p.locator('.abas-reais button').first,
              p.locator('aside .aj-link'), p.locator('aside .destino-real').first]:
        toque(b)
    assert 'Source Serif' in estilo(mais)[0] and 'linear-gradient' in estilo(mais)[1]
    assert estilo(mais)[1] == estilo(p.locator('.pd-botao').first)[1]
    assert 'radial-gradient' in estilo(treino)[1] and estilo(mais)[1] != estilo(treino)[1]
    assert treino.evaluate("b=>getComputedStyle(b,'::before').content") != 'none'
    j.dorme(500)
    assert not j.ev("document.getAnimations().some(a=>a.id==='toque-real'||a.animationName==='mv-metal')")
    # O brilho deve ficar inteiramente dentro do botão durante o toque e a volta.
    def conferir_limites():
        assert treino.evaluate("b=>b.scrollWidth<=b.clientWidth+1")
    conferir_limites()
    r = treino.bounding_box()
    p.mouse.move(r['x']+r['width']/2,r['y']+r['height']/2)
    p.mouse.down()
    assert treino.evaluate("b=>getComputedStyle(b,'::before').backgroundPositionX") == '-70%'
    conferir_limites()
    p.mouse.move(2,2)
    p.mouse.up()
    j.dorme(400)
    assert treino.evaluate("b=>getComputedStyle(b,'::before').backgroundPositionX") == '170%'
    conferir_limites()
    antes = int(p.locator('#trainQty').input_value())
    # O toque longo abre a dica. Soltar não pode incrementar o contador.
    r = mais.bounding_box()
    j.toque('touchStart',(r['x']+r['width']/2,r['y']+r['height']/2))
    p.wait_for_selector('dialog.info-real[open]')
    j.toque('touchEnd')
    p.locator('dialog.info-real button').tap()
    assert int(p.locator('#trainQty').input_value()) == antes
    mais.tap()
    mais.tap()
    mais.focus()
    p.keyboard.press('Space')
    assert int(p.locator('#trainQty').input_value()) == antes+3
    assert treino.locator('.glifo-real').is_visible()
    assert p.evaluate("()=>impulsoBotao.effect.target===document.activeElement")
    p.locator('#trainQty').fill('0')
    assert treino.is_disabled() and 'radial-gradient' not in estilo(treino)[1]
    toque(treino, False)
    p.locator('#trainQty').fill('2')
    assert treino.is_enabled()
    j.dorme(350)
    for modo in ('android','jogo','efeitos'):
        p.emulate_media(reduced_motion='reduce' if modo=='android' else 'no-preference')
        j.ev("""modo=>{low=modo==='jogo';localStorage.fxr=modo==='efeitos'?'1':'0';syncMenuMotion();syncFx()}""",modo)
        toque(treino, False)
        assert treino.evaluate("b=>getComputedStyle(b,'::before').content") == 'none', modo
    j.ev("()=>{low=false;localStorage.fxr='0';syncMenuMotion();syncFx();closeAll();perfilUI()}")
    foto=p.locator('aside .pf-acoes button').first
    assert estilo(foto)[1] == estilo(p.locator('aside .pf-acoes button').last)[1]
    toque(foto)
    j.ev('()=>{closeAll();missionList()}')
    receber=p.locator('button[data-receber]').first
    assert 'rgb(255, 229, 166)' in estilo(receber)[1]
    toque(receber)
    assert not j.erros, j.erros
    j.b.close()
    print('Botões, estados, repetição, teclado e três modos de redução OK')

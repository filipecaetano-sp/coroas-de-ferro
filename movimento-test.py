"""Teste de movimento no HTML montado. Executar com python3 movimento-test.py."""
import importlib.util
from pathlib import Path
from playwright.sync_api import sync_playwright
spec=importlib.util.spec_from_file_location('jogo',Path(__file__).with_name('cacadas-ui-test.py'))
jogo=importlib.util.module_from_spec(spec)
spec.loader.exec_module(jogo)
with sync_playwright() as pw:
    j=jogo.Jogo(pw)
    try:
        j.estado(jogo.BASE)
        j.ev("()=>{localStorage.fxr='0';low=false;syncFx();syncMenuMotion();closeAll()}")
        for w,h in [(393,851),(851,393)]:
            j.p.set_viewport_size({'width':w,'height':h})
            j.dorme(400)
            assert j.ev("""()=>{
                const inicio=()=>entradaMenu.effect.getKeyframes()[0].translate
                settings();const raiz=inicio()
                resources();const ida=inicio()
                prev();const volta=inicio()
                closeAll();settings()
                return raiz!==ida&&ida!==volta&&!shade.hidden
            }""")
            j.dorme(430)
            assert j.ev("()=>{if(shade.hidden)return false;closeAll();switchMap(1);switchMap(0);return document.querySelectorAll('#passagem i').length===9}")
            assert j.ate("!document.querySelector('#passagem')&&shade.hidden")
            assert j.ev("""()=>{
                fxParticulas(125,165,40)
                fxVoar(materials,document.querySelector('header .resourceAmount'),[155,245])
                return document.querySelectorAll('.voa').length===4&&document.querySelector('.voa').getAnimations()[0].effect.getKeyframes().length===10
            }""")
            assert j.ate("!document.querySelector('.voa,#fx')&&!fxRaf")
            print('OK',w,h,flush=True)
        j.p.emulate_media(reduced_motion='reduce')
        assert j.ev("""()=>{
            settings();closeAll();switchMap(1);fxParticulas(100,120)
            fxVoar(materials,document.body)
            return shade.hidden&&!document.querySelector('#passagem,.voa,#fx')
        }""")
        assert not j.erros,j.erros
        print('Movimento reduzido OK')
    finally:
        j.b.close()

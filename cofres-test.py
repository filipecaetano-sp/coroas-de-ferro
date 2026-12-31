"""Cofres mensais no jogo montado, sem cobranças reais."""
import runpy
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    j=runpy.run_path('loja-ui-test.py')['abrir'](pw)
    try:
        j.p.set_default_timeout(6500)
        j.dorme(1200)
        j.foto('cidade')
        j.p.locator('.cofre-hud').click()
        for w,h,i in [(320,568,0),(851,393,1),(393,851,2)]:
            j.p.set_viewport_size({'width':w,'height':h})
            j.p.locator('.cofre-opcoes button').nth(i).click()
            j.dorme(600)
            assert j.ev("""i=>{
              const b=aside.querySelectorAll('.cofre-opcoes button')
              const fim=Date.parse(aside.querySelector('.cofre-estado time').dateTime)
              return fim>s.t&&fim===30*day*(Math.floor(s.t/(30*day))+1)&&b.length===3&&b[i].ariaPressed==='true'&&aside.scrollWidth<=aside.clientWidth+1&&
               aside.querySelector('.cofre-abrir').innerText.includes(lojaPreco(s,cofresReais[i]).preco)
            }""",i)
            j.ev("()=>aside.scrollTop=0")
            j.foto('cofre-'+str(w))
        j.p.locator('.cofre-abrir').click()
        j.p.locator('aside button.go',has_text='Comprar').click()
        j.p.locator('.pergunta [data-nao]').click()
        assert j.ev('()=>lojaSaldo()===3000')
        j.p.locator('aside button.go',has_text='Comprar').click()
        j.p.locator('.pergunta [data-sim]').click()
        j.p.wait_for_function('lojaSaldo()===2860')
        j.ev('()=>{closeAll();cofresUI()}')
        j.p.locator('.cofre-opcoes button').nth(2).click()
        assert j.ev("()=>aside.innerText.includes('Resgatado')&&aside.innerText.includes('Limite do mês')")
        assert j.ev('''()=>{
            lojaGastaLimite(s,'c:aceleracao','semana',8)
            panel.escolher(0)
            return aside.querySelector('.cofre-opcoes').innerText.includes('Sem cota')&&
              Date.parse(aside.querySelector('.cofre-estado time').dateTime)===lojaFimSemana(s.t)
        }''')
        j.p.emulate_media(reduced_motion='reduce')
        j.ev('()=>{closeAll();perfilUI()}')
        j.p.locator('.cofre-faixa').first.click()
        assert j.ev("()=>!aside.querySelector('.cofre-palco i').getAnimations().length")
        assert not j.erros,j.erros
        print('Cofres · 3 telas, confirmação, saldo, cota, perfil e movimento reduzido OK')
    finally:
        j.b.close()

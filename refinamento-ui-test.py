"""Regressão de HUD, identidade e consultas no jogo montado. CAPTURAS é opcional."""
import runpy
from playwright.sync_api import sync_playwright

base=runpy.run_path('cacadas-ui-test.py')
with sync_playwright() as pl:
    for largura,altura in [(393,851),(320,640),(1280,800)]:
        j=base['Jogo'](pl,largura,altura,largura<700)
        j.estado(base['BASE'].replace('w.jobs=[]','w.jobs=[];w.vigor={n:35,t:w.t};w.inventory={...w.inventory,march25:3,build3600:2}'))
        def tela(acao,nome):
            j.ev('()=>{closeAll();'+acao+'}')
            j.dorme(400)
            j.foto(nome+'-'+str(largura))
            assert j.ev('()=>aside.scrollWidth<=aside.clientWidth+2'),nome
        j.ev('()=>{switchMap(1);center(s.bots[1].base)}')
        j.dorme(550)
        assert j.ev('''async()=>{
          const b=s.bots[1],old=structuredClone(b),chave=brasaoChave(brasaoDe(s,b))
          if(brasaoChave(brasaoDe(s,old))!==chave)return false
          for(let i=0;i<24;i++){
            if(i%8===0){switchMap(0);switchMap(1)}
            cams[1]=[...project(b.base),.6];zoom(W/2,H/2,i%2?.85:1.1,i-12,5)
            await new Promise(requestAnimationFrame)
            if(!document.querySelector('.vigor-hud')?.offsetWidth)return false
            for(const bot of s.bots){
              const d=brasaoDe(s,bot),t=i%2?72:128
              if(estandarteTela(d,t)!==estandarteTela(brasaoDe(s,structuredClone(bot)),t))return false
            }
          }
          return true
        }'''
        )
        j.dorme(1300)
        j.foto('mapa-'+str(largura))
        tela('bag()','inventario')
        item=j.p.locator('.itemCard').first
        saldo=j.ev('inventoryCount()')
        if largura<700:
            b=item.bounding_box()
            j.toque('touchStart',(b['x']+15,b['y']+15))
            j.dorme(670)
            j.toque('touchEnd')
        else:
            item.focus()
            j.p.keyboard.press('F1')
        j.dorme(220)
        assert j.p.locator('.info-real').is_visible(),j.erros
        assert j.ev('inventoryCount()')==saldo
        j.foto('detalhe-'+str(largura))
        j.p.locator('.info-real button').click()
        item.click()
        assert j.ate("document.querySelector('.itemDetail')")
        tela('vigorUI()','vigor')
    original=j.ev('marchaSel.id')
        j.p.locator('.lj-obter button').first.click()
        assert j.ate("document.querySelector('.lj-total')"),j.erros
        j.p.get_by_text('Voltar · Poções',exact=False).first.click()
        assert j.ate("document.querySelector('.vg-barra')")
        tela("lojaUI('pacotes')",'pacotes')
        tela("lojaUI('aceleradores')",'aceleradores')
        tela("ajudaUI()",'ajuda')
        j.p.locator('.aj-busca').fill('pocoes')
        assert j.p.locator('.aj-grade button:visible').count()>0
        tela("buscaUI()",'busca')
        j.fim()
        assert not j.erros,j.erros
        print(largura,'OK',flush=True)

    # Partida descartável, saldo simulado. O atalho não pode gastar moedas ou usar o item.
    loja=runpy.run_path('loja-ui-test.py')
    j=loja['abrir'](pl)
    j.ev("""async()=>{
      switchMap(1)
      outer:for(let x=10;x<30;x++)for(let y=-15;y<15;y++){
        const p=[s.base[0]+x,s.base[1]+y]
        if(tile(p).k>=0&&tile(p).k<4&&!pontoOcupado(s,p)&&nodeStock(s,p,s.t)>500){
          if(await cmd('march',{p,a:[100,0,0,0],action:'gather'}))break outer
        }
      }
      const j=s.jobs.find(x=>x.p)
      marchaAbre(s,j);marchaAcelerarUI(j.id)
    }""")
    original=j.ev('marchaSel.id')
    j.p.locator('.lj-obter button').first.click()
    assert j.ate("document.querySelector('.lj-total')"),j.erros
    assert j.ev("lojaSaldo()===3000 && !itemCount(s,'march25')")
    j.p.locator('aside button.go',has_text='Comprar').click()
    j.p.locator('.pergunta [data-sim]').click()
    assert j.ate("itemCount(s,'march25')===1")
    assert j.ate("!panel && document.querySelector('#cartaoMapa.ma-minha:not([hidden])')")
    assert j.ev('marchaSel.id')==original
    j.p.locator('#cartaoMapa .ma-ordem',has_text='Acelerar').click()
    assert j.ate("document.querySelector('.ma-conta')")
    assert j.ev("lojaSaldo()===3000-LOJA_POR_ID['item:march25'].preco && itemCount(s,'march25')===1")
    j.fim()
    assert not j.erros,j.erros
    print('Compra confirmada e retorno à marcha OK')

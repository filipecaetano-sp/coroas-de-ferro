"""Transações de vigor, equipamento, cena e autorização da 0.73."""
import runpy
from playwright.sync_api import sync_playwright
base=runpy.run_path('cacadas-ui-test.py')
with sync_playwright() as p:
    base['Jogo'].abrir.__globals__['URL']+='&laboratorio'
    j=base['Jogo'](p)
    j.estado(base['BASE'].replace('w.jobs=[]','w.jobs=[];w.vigor={n:93,t:w.t};for(const d of itemCatalog)modifyItem(w,d.id,4-itemCount(w,d.id))'))
    def tela(js,n):
        j.ev('()=>{closeAll();'+js+'}')
        j.dorme(550)
        j.foto(n)
        assert j.ev('()=>aside.scrollWidth<=aside.clientWidth+2'),n
    tela('bag()','mochila')
    assert j.ev('''()=>{const l=[...document.querySelectorAll(".itemCard")];return l.length>45&&l[0].offsetWidth>=48&&l[0].offsetTop===l[4].offsetTop}''')
    tela("itemDetails('vigor25')",'tonico')
    j.p.locator('#itemQty').wait_for()
    assert j.ev("document.querySelector('#itemQty').max==='1'")
    j.ev("()=>{useSelectedItem('vigor25')}")
    j.dorme(300)
    assert j.ev("document.querySelector('.pergunta').innerText.includes('18 pontos')")
    j.foto('confirmacao')
    j.p.locator('[data-nao]').tap()
    assert j.ev("itemCount(s,'vigor25')===4")
    j.ev("()=>{useSelectedItem('vigor25')}")
    j.p.locator('[data-sim]').tap()
    assert j.ate("vigorTotal(s)===100&&itemCount(s,'vigor25')===3")
    tela("itemDetails('vigor25')",'cheio')
    assert j.ev("aside.innerText.includes('Seu vigor já está cheio.')")
    tela('lojaUI()','loja')
    tela("lojaUI('ofertas')",'ofertas')
    tela("lojaUI('estandartes')",'estandartes')
    tela("lojaUI('castelo')",'castelo')
    tela("lojaUI('suprimentos')",'suprimentos')
    tela("planoCasteloUI(true)",'plano')
    assert j.ev("adminPanel()[0]==='Painel indisponível'")
    j.ev("async()=>{await gateway.adminLogin('');adminTab='lab';await openAdmin()}")
    j.dorme(550)
    assert j.ev("aside.innerText.includes('Prévia dos 40 níveis')")
    j.foto('laboratorio')
    for modo in ['eco','medium','high','ultra']:
        tela("setGraphicMode('"+modo+"')",'cidade-'+modo)
        assert j.ev("graphicMode")==modo
    j.ev("()=>{switchMap(1);center(s.base);labClima(.25,1)}");j.dorme(2300);j.foto('chuva')
    j.fim()
    assert not j.erros,j.erros

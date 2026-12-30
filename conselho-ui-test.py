"""Conselho no HTML empacotado, com uma partida de teste recarregada."""
from pathlib import Path
from runpy import run_path
from playwright.sync_api import sync_playwright

base=run_path(str(Path(__file__).with_name('cacadas-ui-test.py')))
with sync_playwright() as pl:
    j=base['Jogo'](pl)
    p=j.p
    p.on('pageerror',lambda e:print(e,flush=True))
    j.estado(base['BASE'][:-1]+""";w.levels[14]=1;w.region.joined=0;
      act(w,'allyCreate',{name:'Guarda de Rubi',tag:'GR',cor:0,idioma:0,acesso:1,emblema:1,lema:'Juntos pelo vale'},w)}""")
    j.ev('()=>{closeAll();alliance()}')
    def foto(nome):
        j.dorme(600)
        j.ev("()=>{if(panel){aside.scrollTop=0;for(const e of aside.querySelectorAll('*'))if(e.scrollTop)e.scrollTop=0}}")
        j.dorme(300)
        assert j.ev("()=>!panel||aside.scrollWidth<=aside.clientWidth+2"),nome
        j.foto(nome)
        print('ok',nome,flush=True)
    def toca(t):
        p.get_by_text(t,exact=True).first.tap()
        j.dorme(340)
    foto('central')
    toca('Tesouro e missões')
    toca('Doar 3 cotas')
    toca('Confirmar')
    assert j.ate('minhaCasa()?.fundo?.[0]===300')
    foto('tesouro')
    j.ev('casaPesquisar()')
    toca('Pesquisar')
    toca('Confirmar')
    assert j.ate('!!minhaCasa().estudo')
    j.ev('()=>{closeAll();casaPesquisar()}')
    foto('pesquisa')
    toca('Apoiar · −1m')
    assert j.ate('minhaCasa().estudo.ajudas?.length===1')
    j.ev('casaTerritorio()')
    toca('Sugerir terreno')
    foto('previa')
    toca('Iniciar construção')
    toca('Confirmar')
    assert j.ate('minhaCasa().torres?.length===1')
    foto('obra')
    j.estado('w=>{const a=allianceOf(w,w.region.clan);a.torres[0].fim=w.t;syncAlliance(w)}')
    j.ev('()=>{closeAll();marchaVer(minhaCasa().torres[0].p)}')
    j.dorme(1800)
    foto('mapa')
    for fator,nome in [(.45,'dominio'),(.26,'regiao'),(2,'rede')]:
        j.ev('zoomStep('+str(fator)+')')
        j.dorme(850)
        assert j.ev('torresCasa(s).length===1 && realmMetrics.bakes>0')
        foto(nome)
    print('cache do reino',j.ev('realmMetrics'),flush=True)
    for f,n in [('allianceStoreUI()','loja'),('casaAdministrar()','governo'),('casaBusca()','busca'),('alliance()','alianca')]:
        j.ev('()=>{closeAll();'+f+'}')
        foto(n)
    toca('Usar cor da aliança')
    assert j.ate("s.region.tinta&&casaNome({eu:true}).includes(corDaCasa(minhaCasa()))")
    j.ev('()=>{closeAll();allianceStoreUI()}')
    p.locator('.alliance-offer button').first.tap()
    toca('Comprar')
    assert j.ate('s.region.compras?.length===1')
    j.ev('()=>{closeAll();casaAdministrar()}')
    p.locator('#allyName').fill('Guarda Real')
    p.locator('#allyTag').fill('GRE')
    toca('Salvar identidade')
    toca('Salvar')
    assert j.ate("minhaCasa().tag==='GRE'&&minhaCasa().name==='Guarda Real'")
    for w,h in [(320,568),(412,915),(860,412)]:
        p.set_viewport_size(dict(width=w,height=h))
        for f in ['alliance','casaPesquisar','casaTesouro','casaAdministrar','casaTerritorio','casaBusca','casaPactos','allianceStoreUI']:
            j.ev('()=>{closeAll();'+f+'()}')
            j.dorme(300)
            assert j.ev('aside.scrollWidth<=aside.clientWidth+2'),(w,f)
    assert not j.erros,j.erros
    j.b.close()

"""Mede digitação com histórico, moldura e abertura do teclado simulada, sem rede."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pl:
    browser = pl.chromium.launch()
    for arquivo in sys.argv[1:] or ['Coroas-de-Ferro.html']:
        p = browser.new_page(viewport=dict(width=393,height=850),device_scale_factor=2.75,has_touch=True,is_mobile=True)
        erros = []
        p.on("pageerror", lambda e: erros.append(str(e)))
        p.goto(Path(arquivo).resolve().as_uri()+'?sem-intro',timeout=60000)
        p.wait_for_function('typeof artReady!=="undefined"&&artReady&&!!s&&sceneFrames>2',timeout=60000)
        p.evaluate("""()=>{
          closeAll()
          chatAtualizar=()=>{}
          socialTransporte.modo='servidor'
          socialTransporte.moderador=()=>false
          chat.iniciado=true
          s.perfil.moldura='imperial'
          avatarMudou()
          const autor={...avatarDe(s),nome:'Teste',moldura:'imperial',eu:true}
          chatEstado('global').msgs=Array.from({length:50},(_,i)=>({autor,id:i+1,t:s.t,texto:'Mensagem '+i}))
          chatAbrir('global')
        }""")
        p.wait_for_timeout(900)
        area=p.locator('#chatGaveta textarea')
        area.focus()
        p.evaluate("""()=>{window.amostra={inicio:performance.now(),quadros:0,pior:0,cidade:sceneFrames,pinturas:cityPinturas}
          let anterior=performance.now()
          requestAnimationFrame(function medir(t){
            amostra.quadros++;amostra.pior=Math.max(amostra.pior,t-anterior);anterior=t
            requestAnimationFrame(medir)
          })
        }""")
        for h in range(810,449,-40):
            p.set_viewport_size(dict(width=393,height=h))
            p.wait_for_timeout(30)
        area.press_sequentially('teste',delay=100)
        p.wait_for_timeout(1000)
        dados=p.evaluate("""()=>({fps:Math.round(amostra.quadros*1000/(performance.now()-amostra.inicio)),
          piorMs:Math.round(amostra.pior),cidade:sceneFrames-amostra.cidade,pinturas:cityPinturas-amostra.pinturas,
          brilhos:cg('.cg-lista').querySelectorAll('canvas.brilho').length})""")
        print(arquivo,dados,flush=True)
        assert area.input_value()=='teste' and p.locator('.cg-msg').count()==50
        if not sys.argv[1:]:
            assert dados['brilhos']==dados['pinturas']==dados['cidade']==0, dados
            assert p.evaluate("""()=>{
              const lista=cg('.cg-lista'),original=lista.children[1],msgs=chatEstado('global').msgs
              msgs.push({...msgs.shift(),id:51,texto:'teste'})
              chatDesenhar()
              if(lista.firstElementChild!==original||lista.children.length!==50)return false
              msgs[0].autor={...msgs[0].autor,moldura:'prata'}
              chatDesenhar()
              return !!lista.firstElementChild.querySelector('.aro-prata')&&cg('textarea').value==='teste'
            }""")
        p.evaluate('()=>{amostra.fim=sceneFrames;chatFechar()}')
        p.set_viewport_size(dict(width=393,height=850))
        p.wait_for_function('H===850&&sceneFrames>amostra.fim+2')
        assert not erros, erros
        p.close()
    browser.close()

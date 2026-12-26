# Tempo de uma repintura completa do mapa do reino, com e sem cada camada das criaturas (mediana de nove, com o desenho concluído).
# Uso: python3 ferramentas/repintura-mapa.py <caminho absoluto da pagina.html> [outra.html ...]
import sys,json
from playwright.sync_api import sync_playwright
src=open(__file__.replace('repintura-mapa','desempenho')).read();M=src[src.index("MUNDO='''")+9:];M=M[:M.index("'''")]
with sync_playwright() as p:
    for u in sys.argv[1:]:
        b=p.chromium.launch();c=b.new_context(viewport={'width':393,'height':850},device_scale_factor=2.75);g=c.new_page();U='file://'+u+'?sem-intro';R='typeof artReady!="undefined"&&artReady&&!!s'
        g.goto(U);g.wait_for_function(R,timeout=90000);g.evaluate(M);g.goto(U);g.wait_for_function(R+'&&sceneFrames>0',timeout=90000)
        g.evaluate("()=>{switchMap(1);center(s.base);cams[1][2]=.385}");g.wait_for_timeout(2500)
        print(u[-40:],json.dumps(g.evaluate('''async()=>{const G=window,o={},nada=()=>0,orig={};for(const k of ['cacaParaPintar','cacaPlaca','ground','cacaPose','kingdomOverview'])if(typeof G[k]==='function')orig[k]=G[k];
         const mede=async()=>{const l=[];for(let i=0;i<9;i++){z=cams[1][2];const a=performance.now();realmBake(cams[1][0],cams[1][1],z,'k'+i);const x=realmCache.canvas.getContext('2d');x.getImageData(0,0,1,1);l.push(performance.now()-a);await new Promise(r=>setTimeout(r,60))}l.sort((a,b)=>a-b);return +l[4].toFixed(1)};
         const vars={tudo:{},semCriaturas:{cacaParaPintar:()=>[]},semPlaca:{cacaPlaca:nada},semSombra:{ground:nada},semPose:{cacaPose:()=>40},tudo2:{}};
         for(const z0 of [.385,.7])for(const [n,v] of Object.entries(vars)){cams[1][2]=z0;if(!orig.cacaPose&&!n.startsWith('tudo'))continue;for(const k in v)G[k]=v[k];o[n+' '+z0]=await mede();for(const k in v)G[k]=orig[k]}
         o.criaturas=typeof cacaPintadas!=='undefined'?cacaPintadas.length:0;return o}''')));b.close()

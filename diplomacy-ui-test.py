# A tela da Embaixada abre com a construção erguida, firma pacto e responde a proposta. Uso: python3 diplomacy-ui-test.py
import pathlib,sys
from playwright.sync_api import sync_playwright
URL=(pathlib.Path(__file__).resolve().parent/'Coroas-de-Ferro.html').as_uri()+'?sem-intro'
with sync_playwright() as pl:
 b=pl.chromium.launch(args=['--no-sandbox']);p=b.new_page(viewport={'width':412,'height':860});e=[];p.on('pageerror',lambda x:e.append(str(x)))
 def load():
  p.goto(URL,timeout=90000);p.wait_for_function('typeof artReady!="undefined"&&artReady&&!!s',timeout=60000)
 load()
 p.evaluate('()=>{const w=structuredClone(s);w.levels=names.map(()=>12);w.levels[0]=14;delete w.layout;delete w.cityLayoutRevision;ensureLayout(w);w.r=w.r.map(()=>5e5);const o=w.bots.findIndex((b,i)=>i%4===0&&!allied(w,b));w.bots[o].levels[14]=2;w.offers=[{p:w.bots[o].base.slice(),until:w.t+3600000}];return gateway.db.then(db=>new Promise(r=>{const t=db.transaction("data","readwrite");t.objectStore("data").put(w,"world");t.oncomplete=()=>r()}))}')
 load();p.evaluate('()=>{closeAll();diplomacyUI()}');p.wait_for_timeout(500)
 aberto=p.inner_text('aside');ok1='Pacto de não agressão' in aberto and 'Propostas recebidas' in aberto
 p.get_by_role('button',name='Aceitar').first.click();p.wait_for_function('!!s.estates.treaty',timeout=15000)
 ok2=p.evaluate('()=>s.estates.treaty.until>s.t')
 b.close()
good=ok1 and ok2 and not e
print('Tela da Embaixada OK' if good else f'FALHA {ok1} {ok2} {e[:3]} {aberto[:200]}');sys.exit(0 if good else 1)

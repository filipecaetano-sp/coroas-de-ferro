# No navegador: partida gravada com defeito volta a aceitar ações e a original é guardada. Uso: python3 recovery-test.py
import pathlib,sys
from playwright.sync_api import sync_playwright
URL=(pathlib.Path(__file__).resolve().parent/'Coroas-de-Ferro.html').as_uri()+'?sem-intro'
PUT='(chave,valor)=>gateway.db.then(db=>new Promise(r=>{const t=db.transaction("data","readwrite");t.objectStore("data").put(valor,chave);t.oncomplete=()=>r()}))'
GET='chave=>gateway.db.then(db=>new Promise(r=>{const q=db.transaction("data").objectStore("data").get(chave);q.onsuccess=()=>r(q.result)}))'
with sync_playwright() as pl:
 b=pl.chromium.launch(args=['--no-sandbox']);p=b.new_page();e=[];p.on('pageerror',lambda x:e.append(str(x)))
 def load():
  p.goto(URL,timeout=90000);p.wait_for_function('typeof artReady!="undefined"&&artReady&&!!s',timeout=60000)
 load()
 # defeito gravado: correio inválido e tropa não numérica
 p.evaluate(f'async()=>{{const w=structuredClone(s);w.mail.push({{}});w.army[1]=NaN;w.lordXP=321;await ({PUT})("world",w)}}')
 load();p.wait_for_timeout(900)
 out=p.evaluate(f'''async()=>{{const o={{}};o.xp=s.lordXP;o.correio=s.mail.length;o.tropa=s.army[1];o.acao=await cmd("fav",{{p:[9,9]}});o.q=!!(await ({GET})("quarantine"));o.log=((await ({GET})("recoveryLog"))||[]).length>0;o.ok=valid((await ({GET})("world")));return o}}''')
 # exceção na conclusão de uma fila: só ela é descartada
 out2=p.evaluate('''async()=>{await cmd("build",{i:1,lot:suggestParcel(s,1)});const real=finish;finish=(a,j,w)=>{if(j.kind==="build")throw Error("teste");return real(a,j,w)}
  const w=structuredClone(s);w.jobs[0].start=w.t-2000;w.jobs[0].end=w.t+200
  await gateway.db.then(db=>new Promise(r=>{const t=db.transaction("data","readwrite");t.objectStore("data").put(w,"world");t.oncomplete=()=>r()}))
  await new Promise(r=>setTimeout(r,1800));finish=real;return {filas:s.jobs.length,acao:await cmd("fav",{p:[8,8]})}}''')
 # cópia atual irrecuperável: volta à anterior
 p.evaluate(f'async()=>{{await ({PUT})("world",{{lixo:1}})}}');load()
 out3=p.evaluate('()=>({xp:s.lordXP,v:valid(s)})')
 b.close()
good=out=={'xp':321,'correio':0,'tropa':0,'acao':True,'q':True,'log':True,'ok':True} and out2=={'filas':0,'acao':True} and out3['v'] and out3['xp']==321 and not e
print('Recuperação no navegador OK' if good else f'FALHA {out} {out2} {out3} {e[:3]}');sys.exit(0 if good else 1)

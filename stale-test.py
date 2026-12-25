# Reenvio de comando com versão atrasada: um toque produz no máximo um efeito. Uso: python3 stale-test.py
import pathlib,sys
from playwright.sync_api import sync_playwright
URL=(pathlib.Path(__file__).resolve().parent/'Coroas-de-Ferro.html').as_uri()+'?sem-intro'
with sync_playwright() as pl:
 b=pl.chromium.launch(args=['--no-sandbox']);p=b.new_page();e=[];p.on('pageerror',lambda x:e.append(str(x)))
 p.goto(URL,timeout=90000);p.wait_for_function('typeof artReady!="undefined"&&artReady&&!!s',timeout=60000)
 r=p.evaluate('''async()=>{const out={},lot=suggestParcel(s,1),wood=s.r[0]
  s.v--;out.atrasado=await cmd("build",{i:1,lot});out.filas=s.jobs.length;out.gasto=wood-s.r[0];out.custo=s.jobs[0].cost[0]
  out.repetido=await cmd("build",{i:1,lot});out.filas2=s.jobs.length
  // toques simultâneos: só o primeiro é enviado
  const antes=s.fav.length;await Promise.all([cmd("fav",{p:[10,10]}),cmd("fav",{p:[11,11]}),cmd("fav",{p:[12,12]})]);out.simultaneos=s.fav.length-antes
  // decisão mudou (fila que o jogador via já não existe): não reenvia
  const copia=s.jobs;s.jobs=[];s.v--;out.mudou=await cmd("boost",{i:copia[0].id});out.aceleradores=s.boost
  // o mesmo identificador nunca executa duas vezes
  await gateway.obterEstado();const c={commandId:"fixo",worldId:"vale-01",expectedVersion:s.v,type:"fav",payload:{p:[20,20]}}
  await gateway.enviarComando(c);const n=s.fav.length;await gateway.enviarComando(c);out.idem=s.fav.length-n
  return out}''')
 b.close()
ok=r['atrasado'] is True and r['filas']==1 and r['gasto']==r['custo'] and r['repetido'] is False and r['filas2']==1 and r['simultaneos']==1 and r['mudou'] is False and r['idem']==0 and not e
print('Reenvio de comandos OK' if ok else 'FALHA '+str(r)+str(e));sys.exit(0 if ok else 1)

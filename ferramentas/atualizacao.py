# Simula a atualização do app: grava partidas na página antiga e abre com a nova, na mesma origem.
# Uso: python3 ferramentas/atualizacao.py <antiga.html> <nova.html>
import asyncio,shutil,subprocess,json,sys,tempfile
from playwright.async_api import async_playwright
SRV=tempfile.mkdtemp();CASOS={'castelo 18 parcial':"w_.levels=names.map((_,i)=>UNLOCKS[i].nivel<=18&&i%5?Math.min(18,3+i%14):0);w_.levels[0]=18;w_.levels[13]=6",'castelo 30 com 64 obras':"w_.levels=names.map((_,i)=>i===0?30:12+i%18)",'castelo 6 com obra em curso':"w_.levels=names.map((_,i)=>UNLOCKS[i].nivel<=6?1+i%6:0);w_.levels[0]=6;w_.jobs=[{...w_.jobs[0],id:901,kind:'build',q:'build',i:5,start:w_.t,end:w_.t+9e6,cost:[1,1,0,0]}].filter(j=>j.kind)"}
async def main():
    sv=subprocess.Popen([sys.executable,'-m','http.server','8765','-d',SRV],stdout=-3,stderr=-3);await asyncio.sleep(1)
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for nome,js in CASOS.items():
            c=await b.new_context(viewport={'width':393,'height':850},has_touch=True);pg=await c.new_page();er=[];pg.on('pageerror',lambda e:er.append(str(e)));U='http://localhost:8765/index.html';R='typeof artReady!="undefined"&&artReady&&!!s'
            shutil.copy(sys.argv[1],SRV+'/index.html');await pg.goto(U);await pg.wait_for_function(R,timeout=60000)
            await pg.evaluate('''(js)=>{const w_=structuredClone(s);(new Function('w_',js))(w_);delete w_.layout;delete w_.cityLayoutRevision;ensureLayout(w_);w_.army=[321,123,77,9];w_.r=[12345,23456,3456,456];w_.tech=w_.tech.map((_,i)=>i%4);localStorage.iconLabels='1';return gateway.db.then(db=>new Promise(r=>{const t=db.transaction("data","readwrite");t.objectStore("data").put(w_,"world");t.oncomplete=()=>r()}))}''',js)
            await pg.goto(U);await pg.wait_for_function(R,timeout=60000);await pg.wait_for_timeout(800)
            F="()=>JSON.stringify([s.levels,s.army,s.tech,s.inventory,s.gear??null,s.jobs.map(j=>[j.id,j.kind,j.i,j.end]),s.bots.length,localStorage.iconLabels])";RT="()=>[0,1,2,3].map(k=>rate(s,k))";antes=await pg.evaluate(F);r0=await pg.evaluate(RT);l0=await pg.evaluate("[localStorage.gameBuild,s.cityLayoutRevision,s.layout.filter(p=>p!==null).length]")
            shutil.copy(sys.argv[2],SRV+'/index.html');await pg.goto(U+'?');await pg.wait_for_function(R,timeout=60000);await pg.wait_for_timeout(1500)
            dep=await pg.evaluate(F);r1=await pg.evaluate(RT);l1=await pg.evaluate("[localStorage.gameBuild,s.cityLayoutRevision,s.layout.filter(p=>p!==null).length,s.layout.filter(p=>p<0).length,validLayout(s),valid(s)]");print(nome,'· igual',antes==dep,'· produção igual',r0==r1,l0,l1,er)
            await c.close()
        await b.close()
    sv.kill()
asyncio.run(main())

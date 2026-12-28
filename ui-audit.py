# Abre todas as telas em cinco resoluções e procura botões fora da tela, cobertos ou com texto cortado,
# rolagem horizontal, valores quebrados e telas que não fecham. O reino está ocupado: filas cheias, agenda, treino, forja,
# marcha e aliança. Uso: python3 ui-audit.py [320x568,360x740,…]
import pathlib,sys,collections
from playwright.sync_api import sync_playwright
URL=(pathlib.Path(__file__).resolve().parent/'Coroas-de-Ferro.html').as_uri()+'?sem-intro'
TELAS=['construction','army','resources','goalsUI','economyUI','mail','settings','progressionUI','queueCenter','diplomacyUI','newsUI','landUI','bag','activityUI','nearby',
 'missionList','livroUI','protecaoUI','ajudaUI','socorroUI','vipTela','perfilUI','brasaoUI','identidadeUI','estiloUI','planoCasteloUI','aldricUI','alliance','allianceStoreUI','strategyUI','officersUI','campaignFinder','capitalUI','defense','buscaUI','searchMap','ranks']
# Caçadas: busca, vigor, cada aba do pavilhão, ficha de criatura, criatura comum e escolha de tropa.
CACADAS=['vigorUI()',"buscaUI({categoria:'monstros'})","buscaUI({categoria:'castelos'})","buscaUI(),buscaAba='lugares',show(buscaPainel)",'marchasUI()']+[f'academiaUI({i})' for i in range(6)]+['academiaBonusUI()','study(20)','study(1)']+[f'pavilhaoUI("{a}")' for a in ('contratos','bestiario','invasao','chefes','troca')]+['pavilhaoUI("bestiario","ogro")','pavilhaoUI("bestiario","lobo")',
 'cacaAlvoUI(monstrosPerto(s,s.base,60).filter(m=>!cacaBloqueio(s,m))[0].p)','cacaTropasUI(void cacaAlvoUI(monstrosPerto(s,s.base,60).filter(m=>!cacaBloqueio(s,m))[0].p))','casteloEvolucoes(14)']
# Loja Real, carteira, guarda-roupa e cada categoria da busca.
CACADAS+=['lojaUI()']+[f"lojaCategoria('{c}')" for c in ('pacotes','ofertas','recompensas','molduras','governante','cosmeticos','castelo','estandartes','aceleradores','suprimentos','teletransportes','protecoes')]+["lojaPacoteUI('diamante')","lojaProduto('item:carga4')","lojaProduto('fundos:poente')","lojaProduto('of_mudanca')",'lojaLivroUI()',"guardaRoupaUI('molduras')","guardaRoupaUI('chegadas')"]+[f"buscaUI({{categoria:'{c}'}})" for c in ('monstros','chefes','covis','acampamentos','fortes','madeira','castelos','marcos')]
CHECK='''()=>{for(const d of document.querySelectorAll("aside details"))d.open=true // recolhido também é conferido
 const out=[],aside=document.querySelector("aside"),a=aside.getBoundingClientRect(),W=innerWidth,H=innerHeight
 if(a.left<-1||a.right>W+1||a.top<-1||a.bottom>H+1)out.push("painel fora da tela "+[a.left,a.top,a.right,a.bottom].map(Math.round))
 if(aside.scrollWidth>aside.clientWidth+2)out.push("rolagem horizontal "+(aside.scrollWidth-aside.clientWidth))
 const t=aside.innerText;const m=t.match(/.{0,20}(\\bundefined\\b|\\bNaN\\b|\\[object|\\bInfinity\\b|\\bnull\\b).{0,20}/);if(m)out.push("valor quebrado "+m[0])
 for(const b of aside.querySelectorAll("button,select,input")){
  if(!b.offsetParent)continue;b.scrollIntoView({block:"center",inline:"nearest"});const r=b.getBoundingClientRect(),nome=(b.getAttribute("aria-label")||b.textContent||b.id||b.className).trim().slice(0,40)
  if(r.width<1||r.height<1)continue
  if(r.left<a.left-2||r.right>a.right+2){let p=b.parentElement,rola=false;while(p&&p!==aside){if(p.scrollWidth>p.clientWidth+2){rola=true;break}p=p.parentElement}if(!rola)out.push("botão fora do painel "+nome)}
  else{const h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);if(h&&h!==b&&!b.contains(h)&&!h.contains(b)&&!h.closest("label"))out.push("botão coberto "+nome+" por "+(h.className||h.tagName))}
  if(Math.min(r.width,r.height)<28&&b.tagName==="BUTTON")out.push("alvo pequeno "+Math.round(r.width)+"x"+Math.round(r.height)+" "+nome)
 }
 for(const e of aside.querySelectorAll("button,.list-title,h3,small,b")){if(e.offsetParent&&e.clientWidth>1&&e.scrollWidth>e.clientWidth+3&&getComputedStyle(e).overflow!=="visible")out.push("texto cortado "+e.textContent.trim().slice(0,40))}
 aside.scrollTop=0;return out}'''
problemas=collections.defaultdict(list);erros=[];abertas=0
with sync_playwright() as pl:
 b=pl.chromium.launch(args=['--no-sandbox'])
 for w,h in ([tuple(map(int,x.split('x'))) for x in sys.argv[1].split(',')] if len(sys.argv)>1 else [(320,568),(360,740),(412,860),(860,412),(1366,768)]):
  c=b.new_context(viewport={'width':w,'height':h},has_touch=w<900);p=c.new_page();p.on('pageerror',lambda x:erros.append(str(x)))
  p.goto(URL,timeout=90000);p.wait_for_function('typeof artReady!="undefined"&&artReady&&!!s',timeout=60000)
  p.evaluate('()=>{const w_=structuredClone(s);w_.levels=names.map(()=>12);w_.levels[0]=14;delete w_.layout;delete w_.cityLayoutRevision;ensureLayout(w_);w_.army=[300,200,100,50];w_.r=[5e5,5e5,2e5,1e5];if(w_.story){w_.story.tutorial="concluido";w_.story.premio=true;w_.story.prologo=true}w_.inventory={...w_.inventory,mat1:40};const f=(t,p)=>{try{act(w_,t,p,w_)}catch{}};f("join",{n:0});for(const i of [1,5,2])f("build",{i});for(const i of [4,6])f("agenda",{i});f("tech",{i:0});f("train",{i:0,n:200});f("forge",{i:0,line:0,rarity:0,tier:0});f("troca",{i:0,para:3,n:5000});return gateway.db.then(db=>new Promise(r=>{const t=db.transaction("data","readwrite");t.objectStore("data").put(w_,"world");t.oncomplete=()=>r()}))}')
  p.goto(URL,timeout=90000);p.wait_for_function('typeof artReady!="undefined"&&artReady&&!!s&&s.levels[0]===14',timeout=60000);p.wait_for_timeout(300)
  if not p.evaluate('()=>s.jobs.length>=4&&(s.agenda||[]).length>=1&&storyView(s).capitulos.some(c=>c.liberado)'):problemas['estado de teste não ficou ocupado'].append(f'{w}x{h}')
  # HUD: botões visíveis e não cobertos
  hud=p.evaluate('''()=>{closeAll();const out=[];for(const b of document.querySelectorAll("button")){if(!b.offsetParent||b.closest("aside"))continue;const r=b.getBoundingClientRect();if(!r.width)continue;const nome=(b.getAttribute("aria-label")||b.textContent||b.id).trim().slice(0,30);if(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1)out.push("HUD fora da tela "+nome);else{const h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);if(h&&h!==b&&!b.contains(h))out.push("HUD coberto "+nome+" por "+(h.id||h.className))}}return out}''')
  for x in hud:problemas[x].append(f'{w}x{h}')
  telas=[f'{f}()' for f in TELAS]+CACADAS+[f'buildingUI({i})' for i in range(p.evaluate('()=>names.length'))]
  for tela in telas:
   r=p.evaluate(f'()=>{{closeAll();if(typeof {tela.split("(")[0]}!=="function")return "ausente";try{{{tela}}}catch(e){{return "erro "+e.message}};return panel?"ok":"sem painel"}}')
   if r=='ausente' or r=='sem painel':continue
   if r!='ok':problemas[f'{tela}: {r}'].append(f'{w}x{h}');continue
   abertas+=1;p.wait_for_timeout(420)
   # A entrada do painel é animada: mede depois que ela termina, mesmo com a máquina ocupada.
   p.evaluate('()=>Promise.race([Promise.allSettled(document.querySelector("aside").getAnimations().filter(a=>a.effect.getTiming().iterations<9).map(a=>a.finished)),new Promise(f=>setTimeout(f,2500))])')
   for x in p.evaluate(CHECK):problemas[f'{tela.split("(")[0]}: {x}'].append(f'{w}x{h}')
   # Fechar vale na hora (sem painel e sem segurar o toque) e a saída animada termina logo depois.
   if not p.evaluate('''async()=>{const x=document.querySelector("aside button[aria-label=Fechar]");if(!x)return false;x.click();const f=document.querySelector("aside").closest("#shade");
     if(panel||!f.hidden&&getComputedStyle(f).pointerEvents!=='none')return false
     for(let i=0;i<40&&!f.hidden;i++)await new Promise(r=>setTimeout(r,25));return f.hidden}'''):problemas[f'{tela}: não fecha'].append(f'{w}x{h}')
  c.close()
 b.close()
print('telas abertas',abertas,'problemas',len(problemas),'erros',sorted(set(erros))[:5])
for k,v in list(problemas.items())[:60]:print(' ',k,sorted(set(v)))
sys.exit(1 if problemas or erros else 0)

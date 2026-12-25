# Sessões com toques aleatórios, recarregamentos e saltos de tempo. Ao fim de cada uma a partida
# precisa estar válida e ainda aceitar comandos. Uso: python3 sessions.py [primeira] [quantas]
import pathlib,sys,random,collections
from playwright.sync_api import sync_playwright
URL=(pathlib.Path(__file__).resolve().parent/'Coroas-de-Ferro.html').as_uri()+'?sem-intro'
a=int(sys.argv[1]) if len(sys.argv)>1 else 0;n=int(sys.argv[2]) if len(sys.argv)>2 else 60
TELAS=['construction','army','resources','goalsUI','economyUI','mail','settings','progressionUI','queueCenter','diplomacyUI','newsUI','landUI','bag','activityUI','nearby']
TOQUE='''k=>{const v=[...document.querySelectorAll("button,[role=button]")].filter(b=>{if(!b.offsetParent||b.disabled)return false;const t=(b.getAttribute("onclick")||"")+b.textContent+(b.getAttribute("aria-label")||"");return !/admin|desenvolvedor|reiniciar|apagar|importar|exportar|restaur|backup|c[oó]pia/i.test(t)});if(!v.length)return null;/* na maioria das vezes toca num botão que age, para exercitar comandos e não só navegação */const age=v.filter(b=>/cmd\\(|order\\(|act\\(|confirm|build|train|march|collect|heal|tech|use|claim|promot|special|attack|gather|scout|raid|send/i.test(b.getAttribute("onclick")||""));const u=age.length&&k%10<6?age:v;const b=u[k%u.length],r=b.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,t:(b.getAttribute("aria-label")||b.textContent).trim().slice(0,30),i:k%v.length}}'''
SEMEAR='''c=>{const w=structuredClone(s);w.levels=names.map(()=>0);w.levels[0]=c;for(let i=1;i<names.length;i++)if(!castleLock(w,i)&&i<16&&(i*7+c)%5)w.levels[i]=Math.max(1,c-(i%3));w.levels[0]=c;delete w.layout;delete w.cityLayoutRevision;ensureLayout(w);w.army=[c*30,c*10,c*8,c*2];w.r=w.r.map(()=>Math.min(cap(w),3000000));w.boost=5;return gateway.db.then(db=>new Promise(r=>{const t=db.transaction("data","readwrite");t.objectStore("data").put(w,"world");t.oncomplete=()=>r()}))}'''
ruins=[];toques=0;feitos=collections.Counter()
with sync_playwright() as pl:
 b=pl.chromium.launch(args=['--no-sandbox'])
 for sid in range(a,a+n):
  R=random.Random(sid);w,h=R.choice([(320,568),(360,740),(412,860),(860,412),(1366,768)])
  c=b.new_context(viewport={'width':w,'height':h},has_touch=w<900);p=c.new_page();erros=[]
  p.on('pageerror',lambda x:erros.append(str(x)[:160]));p.on('console',lambda m:m.type=='error' and erros.append((m.text+' '+str([a.json_value() for a in m.args[1:]]))[:200]));p.on('dialog',lambda d:d.dismiss())
  p.add_init_script('addEventListener("load",()=>{const o=gateway.enviarComando.bind(gateway);gateway.enviarComando=q=>o(q).then(v=>{(window.L=window.L||[]).push(q.type+":"+(v.r.error||"ok"));return v})})')
  def load():
   p.goto(URL,timeout=90000);p.wait_for_function('typeof artReady!="undefined"&&artReady&&!!s',timeout=60000)
  def coletar():
   for x in p.evaluate('()=>window.L||[]'):feitos[x]+=1
  passo=0;rastro=[]
  try:
   load();p.evaluate(SEMEAR,[1,3,6,10,14,21,25][sid%7]);load()
   for passo in range(45):
    d=R.random()
    if d<.14:t=R.choice(TELAS);p.evaluate(f'()=>{{closeAll();{t}()}}');rastro.append(t)
    elif d<.24:i=R.randrange(16);p.evaluate(f'()=>{{closeAll();buildingUI({i})}}');rastro.append('predio%d'%i)
    elif d<.27:coletar();load();rastro.append('recarregar')
    elif d<.31:
     # filas quase prontas: conclusões acontecem com telas abertas
     p.evaluate('()=>{const w=structuredClone(s);for(const j of w.jobs){j.start=w.t-2000;j.end=w.t+300}return gateway.db.then(db=>new Promise(r=>{const t=db.transaction("data","readwrite");t.objectStore("data").put(w,"world");t.oncomplete=()=>r()}))}');rastro.append('concluir')
    elif d<.34:p.mouse.click(R.randrange(w),R.randrange(h));rastro.append('mapa')
    elif d<.36:p.keyboard.press('Escape');rastro.append('voltar')
    else:
     alvo=p.evaluate(TOQUE,R.randrange(10**6))
     if alvo:
      p.mouse.click(alvo['x'],alvo['y']);toques+=1;rastro.append(alvo['t'])
      if R.random()<.2:p.mouse.click(alvo['x'],alvo['y'])
    p.wait_for_timeout(R.choice([30,80,200,600]))
   p.wait_for_timeout(700);coletar()
   fim=p.evaluate('async()=>{closeAll();if(placement)cancelPlacement();await new Promise(r=>setTimeout(r,200));const antes=s.fav.length,q=[30+Math.floor(Math.random()*9),41];const okc=await cmd("fav",{p:q});return {v:valid(structuredClone(s)),okc,preso:!!sending}}')
   if not fim['v'] or not fim['okc'] or fim['preso'] or erros:ruins.append((sid,w,h,fim,erros[:3],rastro[-8:]))
  except Exception as x:ruins.append((sid,w,h,'exceção',str(x)[:200],erros[:3],passo,rastro[-8:]))
  c.close()
  if (sid-a)%10==9:print('sessões',sid-a+1,'problemas',len(ruins),flush=True)
 b.close()
rej=collections.Counter()
for k,v in feitos.items():rej[k.split(':',1)[1]]+=v
print('SESSOES',n,'toques',toques,'comandos',sum(feitos.values()),'aceitos',rej['ok'],'tipos',len({k.split(':')[0] for k in feitos}),'problemas',len(ruins))
for r in ruins[:8]:print(r)
print('rejeições',[x for x in rej.most_common(8)])
sys.exit(1 if ruins else 0)

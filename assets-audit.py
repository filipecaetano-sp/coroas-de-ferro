# Auditoria de referências de arte: toda arte citada no código e toda arte pedida por construção, nível,
# item, tropa e comandante precisa existir no pacote; também lista artes sem referência estática.
import pathlib,re,sys,json
from playwright.sync_api import sync_playwright
RAIZ=pathlib.Path(__file__).resolve().parent
with sync_playwright() as pl:
 b=pl.chromium.launch(args=['--no-sandbox']);p=b.new_page();erros=[]
 p.on('pageerror',lambda x:erros.append(str(x)[:200]))
 p.goto((RAIZ/'Coroas-de-Ferro.html').as_uri()+'?sem-intro',timeout=90000);p.wait_for_function('typeof artReady!="undefined"&&artReady&&!!s',timeout=90000)
 # As folhas de animação chegam depois da primeira tela: confere o pacote inteiro, não o que já deu tempo de abrir.
 p.wait_for_function('artCompleta&&[...textures.values()].every(i=>!(i instanceof HTMLImageElement)||i.complete)',timeout=60000)
 r=p.evaluate('''()=>{
  const faltam=new Set(),ver=(id,de)=>{if(!textures.has(id))faltam.add(de+':'+id)}
  for(let l=0;l<=MAX_LEVEL;l++)ver(castle(l),'castelo '+l)
  for(const [,,,a] of dailyTasks)ver(a,'tarefa do dia');for(const e of weeklyEvents)ver(e.art,'evento da semana')
  for(let i=0;i<names.length;i++)for(const l of [0,1,3,9,15,21,29,40])ver(site(i,l),'construção '+i+' nível '+l)
  for(const n of [1,2,3])for(let i=0;i<names.length;i++){ver(workArt(i,n),'obra '+i);if(n<3)ver(demoArt(i,n),'desmontagem '+i)}
  for(const id of Object.values(ARTE_CANTEIRO))ver(id,'canteiro')
  for(const d of itemCatalog)ver('item_'+(d.art||d.id),'item '+d.id)
  for(let n=1;n<=LORD_MAX;n++)for(const id of Object.keys(lordPrize(n)))ver('item_'+id,'prêmio de nível')
  for(const l of [...dailyPrizes,...weeklyPrizes])for(const id of Object.keys(l))ver('item_'+id,'prêmio de atividade')
  for(const id of [...soldiers,...officerArt,'hero_governor',crestArt(0),crestArt(1),crestArt(-1)])ver(id,'personagem')
  return {faltam:[...faltam],ids:[...textures.keys()],pequenas:[...textures].filter(([k,v])=>!(v.width>1&&v.height>1)).map(x=>x[0]),mb:Math.round([...textures.values()].reduce((n,i)=>n+i.width*i.height*4,0)/1048576)}
 }''')
 b.close()
codigo='\n'.join((RAIZ/f).read_text() for f in ['sprites.js','art.js','realm-render.js','ambience.js','placement.js','menu-ui.js','ui.js','operations-ui.js','inventory-ui.js','activities-ui.js','admin-ui.js','region.js','frontier-ui.js','fx.js','ancoras-ui.js','anel-ui.js','jornada-ui.js','story-ui.js','perfil-ui.js','correio-ui.js','vip-ui.js','cidade.js','vida.js','core.js'])
# chamadas com id literal completo
literais={m for m in re.findall(r"(?:stamp|portrait|visual)\(\s*'([A-Za-z0-9_]+)'\s*[,)]",codigo)}
quebradas=sorted(literais-set(r['ids']))
sem=[i for i in r['ids'] if i not in codigo]
print('artes no pacote',len(r['ids']),'· memória decodificada ~',r['mb'],'MB')
print('faltando em tempo de execução',r['faltam'])
print('literais sem arte',quebradas)
print('imagens vazias',r['pequenas'])
print('ids não citados literalmente (podem ser montados por prefixo):',len(sem))
print(json.dumps(sorted({re.sub(r'_?\d+$','#',i) for i in sem}))[:1500])
sys.exit(1 if r['faltam'] or quebradas or r['pequenas'] or erros else 0)

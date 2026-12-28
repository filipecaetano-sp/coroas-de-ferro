"""Menus de todas as construções, uma por uma, em tela média e pequena: ação principal à vista sem rolar, nada cortado nem para fora,
e os estados melhorar, em obra, fila ocupada, falta de recurso, bloqueio por requisito, sem construir e nível máximo.
Uso: python3 predios-test.py [393x851|360x640] (sem tamanho: os dois)"""
import importlib.util,pathlib,sys,os
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent;_e=importlib.util.spec_from_file_location('c',R/'cacadas-ui-test.py');m=importlib.util.module_from_spec(_e);_e.loader.exec_module(m)
ok=m.ok
MEDE='''i=>{stack.length=0;buildingUI(i);const a=document.querySelector('aside'),r=a.getBoundingClientRect(),o=a.querySelector('.pd-obra'),V=q=>o&&[...o.querySelectorAll(q)].find(e=>e.offsetParent),b=V('.go')||V('button'),B=b&&b.getBoundingClientRect()
  const l=[...a.querySelectorAll('.pd *,.pd-obra *')].filter(e=>e.offsetParent&&e.textContent!=='→'&&!e.closest('.gratis-medalha'))
  return {nome:document.querySelector('#menuTitle').textContent,lado:a.scrollWidth-a.clientWidth,barra:o?o.offsetHeight/innerHeight:0,botao:b?b.textContent.trim():'',visivel:!!b&&B.top>r.top&&B.bottom<=innerHeight+1,desligado:!!b&&b.disabled,
    corta:l.filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline'&&!e.matches('.menu-sep')).map(e=>e.className+':'+e.textContent.slice(0,24)).slice(0,4),
    fora:l.filter(e=>{const x=e.getBoundingClientRect();return x.width&&(x.right>r.right+1||x.left<r.left-1)}).map(e=>e.className).slice(0,4),
    texto:a.innerText,vazio:/undefined|NaN|\\[object/.test(a.innerText)}}'''
import re
# Estado gravado e reaberto: níveis `n` (0 = os do reino forte), recursos `r` e, se pedido, só o castelo trancando.
def reino(r,n=0):return re.sub(r'w\.r=\[[^\]]*\]','w.levels=w.levels.map((l,i)=>l||([14,61,62,63,64,65,9,10,11].includes(i)?12:0));'+('w.levels=w.levels.map(l=>l?%d:0);'%n if n else '')+'delete w.layout;ensureLayout(w);w.r=[%s]'%','.join([str(r)]*4),m.FORTE)
def tela(pl,W,H):
    j=m.Jogo(pl);j.p.set_viewport_size({'width':W,'height':H});j.estado(reino(int(9e8)));j.dorme(500);n=f'{W}x{H}'
    tipos=j.ev('(()=>{const v=new Set;return s.levels.map((l,i)=>i).filter(i=>{const t=typeOf(i);if(!s.levels[i]||v.has(t))return false;v.add(t);return true})})()')
    total=j.ev('new Set(names.map((_,i)=>typeOf(i))).size');ok(f'{n}: todos os tipos erguidos',len(tipos)==total,(len(tipos),total))
    def passa(rotulo,lista,serve=None):
        ruins=[]
        for i in lista:
            q=j.ev('('+MEDE+')(%d)'%i);j.dorme(20)
            if q['lado']>1 or not q['visivel'] or q['corta'] or q['fora'] or q['vazio'] or q['barra']>.36 or serve and not serve(q):ruins.append((i,{k:v for k,v in q.items() if k!='texto'}))
        ok(f'{n}: {rotulo} ({len(lista)})',not ruins,ruins[:3]);return ruins
    j.ev('buildingUI(0)');j.dorme(500);passa('melhorar',tipos,lambda q:q['botao'].startswith(('Melhorar','Ir para')) and not q['desligado'])
    j.estado(reino(5));j.ev('buildingUI(0)');j.dorme(500);passa('falta de recurso',tipos,lambda q:q['botao'].startswith('Ir para') or 'Obter' in q['texto'] and q['desligado'] or 'Obter' in q['texto'])
    j.estado(reino(int(9e8)));j.ev('buildingUI(0)');j.dorme(500);livre=[i for i in tipos if j.ev(f'!plan(s,{i}).req.length')]
    k=livre[1];ok(f'{n}: obra começa pelo menu',j.ev(f"cmd('build',{{i:{k}}}).then(()=>s.jobs.some(q=>q.kind==='build'&&q.i==={k}))"))
    j.ev('buildingUI(0)');j.dorme(600);passa('em obra',[k],lambda q:'Acelerar' in q['texto'] and 'Obra do nível' in q['texto'])
    for i in livre[2:5]:j.ev(f"cmd('build',{{i:{i}}})");j.dorme(250)
    j.ev('buildingUI(0)');j.dorme(600);obras=j.ev("s.jobs.filter(q=>q.kind==='build').map(q=>q.i)");passa('fila ocupada',[i for i in livre if i not in obras],lambda q:'Pedreiros ocupados' in q['texto'])
    if j.ev('s.levels[2]>0'):
        j.ev("cmd('train',{i:0,n:20})");j.dorme(400);j.ev('buildingUI(0)');j.dorme(600);passa('treino em andamento',[2],lambda q:'Treinando' in q['texto'])
    j.estado(reino(int(9e8),40));j.ev('buildingUI(0)');j.dorme(500)
    ruins=[]
    for i in tipos:
        q=j.ev('('+MEDE+')(%d)'%i)
        if q['lado']>1 or q['corta'] or q['fora'] or q['vazio'] or 'Melhorar' in q['texto']:ruins.append((i,q['nome'],q['lado'],q['corta'],q['fora'],q['vazio']))
    ok(f'{n}: nível máximo ({len(tipos)})',not ruins,ruins[:3])
    ok(f'{n}: sem texto técnico',not any(t in q['texto'] for t in ['Custo com base em fonte','ajustado ao ritmo']))
    # Inventário enxuto e recompensas de eventos.
    j.estado(m.FORTE);j.ev('bag()');j.dorme(300);t=j.p.locator('aside').inner_text();ok(f'{n}: inventário sem os três blocos',not any(x in t for x in ['Presente diário','Reserva de recursos','Ajuda do reino']),t[:200])
    j.ev('resources()');j.dorme(200);ok(f'{n}: ajuda do reino em Recursos','Ajuda do reino' in j.p.locator('aside').inner_text());j.ev('activityUI()');j.dorme(300);t=j.p.locator('aside').inner_text();ok(f'{n}: presente diário em Eventos','Presente diário' in t)
    q=j.ev('''()=>{const a=document.querySelector('aside'),l=[...a.querySelectorAll('.tr-etapa')],r=a.getBoundingClientRect();return {n:l.length,alt:a.querySelector('.trilha').offsetHeight/innerHeight,peq:Math.min(...[...a.querySelectorAll('.tr-item b')].map(e=>parseFloat(getComputedStyle(e).fontSize))),lado:a.scrollWidth-a.clientWidth,corta:[...a.querySelectorAll('.trilha *')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline').map(e=>e.className).slice(0,4)}}''')
    ok(f'{n}: três marcos legíveis numa altura só',q['n']==3 and q['alt']<.45 and q['peq']>=12 and q['lado']<=1 and not q['corta'],q)
    j.p.locator('.tr-item').first.click();ok(f'{n}: detalhe do prêmio ao tocar','×' in j.p.locator('.tr-nota').inner_text() or '+' in j.p.locator('.tr-nota').inner_text());j.fim()
if __name__=='__main__':
    t=[sys.argv[1]] if len(sys.argv)>1 else ['393x851','360x640']
    with sync_playwright() as pl:
        for q in t:tela(pl,*map(int,q.split('x')))
    print('PRÉDIOS',('FALHOU: '+', '.join(map(str,m.falhas))) if m.falhas else 'OK');sys.exit(bool(m.falhas))

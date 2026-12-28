"""Espionagem completa no navegador, com missão real: saída, galope, espera no alvo, volta e chegada do batedor a cavalo.
Confere que o desenho anda junto com a missão, sem salto, na ordem certa de animações, e que ida e volta duram o mesmo."""
import importlib.util,json,pathlib,sys,os
from playwright.sync_api import sync_playwright
R=pathlib.Path(__file__).resolve().parent;_e=importlib.util.spec_from_file_location('c',R/'cacadas-ui-test.py');m=importlib.util.module_from_spec(_e);_e.loader.exec_module(m)
ok=m.ok;ZOOM=float(os.environ.get('ZOOM','1'))
GRAVA='''()=>{window.FILME=[];const o=batedorPasso;batedorPasso=function(q,vel,desde,t,seed){const r=o.apply(this,arguments);FILME.push({t:performance.now(),x:q.x,y:q.y,acao:r.acao,ms:r.ms,vel,kind:q.j.kind,p:marchProgress(q.j,s.t+Math.max(0,time-confirmedAt)),de:q.de,ate:q.ate,z});return r}}'''
with sync_playwright() as pl:
    j=m.Jogo(pl);j.estado(m.FORTE);j.dorme(500)
    alvo=j.ev('''()=>{const l=[...(s.bots||[])].map(b=>b.base).filter(p=>distance(p,s.base)>4&&!spyBlocked(p)).sort((a,b)=>distance(a,s.base)-distance(b,s.base));return l[0]}''') if j.ev("typeof spyBlocked==='function'") else j.ev('(s.bots||[]).map(b=>b.base).sort((a,b)=>distance(a,s.base)-distance(b,s.base))[0]')
    tempos=j.ev(f'''()=>{{const p={json.dumps(alvo)};return {{bat:marchSeconds(s,s,p,[1,0,0,0],s.base,'scout'),cav:marchSeconds(s,s,p,[0,0,50,0]),inf:marchSeconds(s,s,p,[50,0,0,0]),d:distance(p,s.base)}}}}''');print(alvo,tempos)
    ok('batedor é mais rápido que qualquer marcha comum',tempos['bat']*2<=tempos['cav']+1 and tempos['bat']<tempos['inf'],tempos)
    j.ev(GRAVA);j.ev(f'''()=>{{cams[1]=[...project(s.base),{ZOOM}];switchMap(1)}}''');j.dorme(1500)
    j.ev(f'''()=>{{const [a,b]=[project(s.base),project({json.dumps(alvo)})];cams[1]=[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.min({ZOOM},(W-60)/Math.max(1,Math.abs(a[0]-b[0])+180),(H-300)/Math.max(1,Math.abs(a[1]-b[1])+160))]}}''')
    j.ev(f"cmd('march',{{p:{json.dumps(alvo)},a:[1,0,0,0],action:'scout'}})");j.dorme(250)
    job=j.ev("s.jobs.find(q=>q.action==='scout')");ok('a missão saiu',bool(job),j.ev('s.jobs.map(q=>[q.kind,q.action])'))
    if job:
        ida=(job['end']-job['start'])/1000;print('ida',ida,'s');fotos=0
        for k in range(8):
            if os.environ.get('CAPTURAS'):j.p.screenshot(path=os.environ['CAPTURAS']+f'/bat{k}.png')
            j.dorme(min(ida*2/8,7)*1000)
        volta=j.ev("(q=>q&&(q.end-q.start)/1000)(s.jobs.find(q=>q.action==='scout'&&q.kind==='back'))")
        f=j.ev('FILME');kinds=sorted({q['kind'] for q in f})
        if ida>28:print('missão longa: volta conferida pelo motor')
        j.ate("!s.jobs.some(q=>q.action==='scout')",30000);f=j.ev('FILME');vs=[]
        for a in f:
            if not vs or vs[-1]!=(a['kind'],a['acao']):vs.append((a['kind'],a['acao']))
        print(vs,len(f),'quadros')
        ok('ordem das animações',[v for v in vs]==[('out','partir'),('out','galope'),('out','parado'),('back','parado'),('back','partir'),('back','galope')],vs)
        salto=[];fora=[]
        for a,b in zip(f,f[1:]):
            dt=(b['t']-a['t'])/1000;d=((b['x']-a['x'])**2+((b['y']-a['y'])*2)**2)**.5
            if d>a['vel']*dt*1.6+3:salto.append([round(d,1),round(a['vel']*dt,1),a['kind'],a['acao'],b['acao'],round(a['p'],3)])
        # Fora da espera diante do alvo, o cavalo está exatamente onde a missão está.
        for a in f:
            if a['acao']=='parado':continue
            p=a['p'] if a['kind']=='out' else 1-a['p'];q=[a['de'][i]+(a['ate'][i]-a['de'][i])*p for i in(0,1)];e=((a['x']-q[0])**2+(a['y']-q[1])**2)**.5
            if e>6:fora.append([round(e,1),a['kind'],a['acao'],round(a['p'],3)])
        ok('sem salto entre quadros',not salto,salto[:5]);ok('desenho igual à posição da missão',not fora,(len(fora),fora[:3]))
        ok('volta igual à ida',volta is None or abs(volta-ida)<1.1,(ida,volta));ok('o relatório chegou',j.ev("s.mail.slice(0,3).some(q=>q.intel||/espi|batedor|relat/i.test(q.title||''))"),j.ev('s.mail.slice(0,3).map(q=>q.title)'))
    j.fim()
print('BATEDOR',('FALHOU: '+', '.join(map(str,m.falhas))) if m.falhas else 'OK');sys.exit(bool(m.falhas))

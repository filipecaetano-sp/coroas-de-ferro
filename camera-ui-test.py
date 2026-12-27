"""Câmera no navegador: em todo quadro do gesto, chão, figuras e rótulos precisam estar no mesmo lugar.
Uso: python3 camera-ui-test.py [reino|cidade|foco|rotulos|todos]. HTML=arquivo mede outra versão; SO_MEDE=1 só imprime os números."""
import importlib.util,os,pathlib,subprocess,sys
from playwright.sync_api import sync_playwright
os.environ.setdefault('PYTHONDONTWRITEBYTECODE','1')
_e=importlib.util.spec_from_file_location('cacadas_ui',pathlib.Path(__file__).with_name('cacadas-ui-test.py'));_m=importlib.util.module_from_spec(_e);_e.loader.exec_module(_m)
if os.environ.get('HTML'):_m.URL=pathlib.Path(os.environ['HTML']).resolve().as_uri()+'?sem-intro'
Jogo,FORTE,falhas=_m.Jogo,_m.FORTE,_m.falhas;MEDE=bool(os.environ.get('SO_MEDE'))
def ok(n,c,x=''):
    if not MEDE:_m.ok(n,c,x)
# Depois de cada quadro: onde cada camada mostra o mesmo ponto do mundo (centro e perto dos quatro cantos), pela transformação real do navegador.
SONDA='''()=>{window.__l=[];const m=e=>{const c=getComputedStyle(e),t=new DOMMatrix(c.transform==='none'?'':c.transform),[ox,oy]=c.transformOrigin.split(' ').map(parseFloat);return (x,y)=>[ox+t.a*(x-ox)+t.e,oy+t.d*(y-oy)+t.f]}
 const era=draw;draw=t=>{era(t);if(world?!realmCache||!realmVivoCam||!realmOverlayVisible:!cityPintura||!sceneCam)return
  const viva=m(cv),de=world?realmVivoCam:sceneCam,chao=m(world?mapStatic:cityCanvas),c=world?realmCache:cityPintura,k=scaleNow(),pior=[0,0]
  for(const [sx,sy] of [[W/2,H/2],[W*.12,H*.2],[W*.88,H*.2],[W*.12,H*.8],[W*.88,H*.8]]){const wx=cams[world][0]+(sx-W/2)/k,wy=cams[world][1]+(sy-H/2)/k
   const a=viva(W/2+(wx-de[0])*de[2],H/2+(wy-de[1])*de[2]),b=world?chao((wx-c.cx)*c.scale+c.w/2,(wy-c.cy)*c.scale+c.h/2):chao((wx*c.k+c.ox)/dpr,(wy*c.k+c.oy)/dpr)
   pior[0]=Math.max(pior[0],Math.hypot(a[0]-b[0],a[1]-b[1]));pior[1]=Math.max(pior[1],Math.hypot(a[0]-sx,a[1]-sy))}
  const [x0,y0]=viva(0,0),[x1,y1]=viva(W,H);__l.push([pior[0],pior[1],Math.max(0,x0/W,y0/H,1-x1/W,1-y1/H),k])}}'''
LE='()=>{const l=__l;__l=[];const q=i=>l.map(v=>v[i]).sort((a,b)=>a-b),p=(i,f)=>+(q(i)[Math.floor((l.length-1)*f)]||0).toFixed(3);return {quadros:l.length,pior:p(0,1),p95:p(0,.95),atraso:p(1,1),borda:p(2,1),ruins:l.filter(v=>v[0]>1).length}}'
def pinca(j,de,ate,passos,pausa,cx,cy,anda=(0,0)):
    for i in range(passos+1):
        f=i/passos;r=(de+(ate-de)*f)/2;x,y=cx+anda[0]*f,cy+anda[1]*f
        j.toque('touchMove' if i else 'touchStart',(x-r,y-r*.6),(x+r,y+r*.6));j.dorme(pausa)
    j.toque('touchEnd')
def arrasta(j,a,b,passos,pausa):
    for i in range(passos+1):
        f=i/passos;j.toque('touchMove' if i else 'touchStart',(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f));j.dorme(pausa)
    j.toque('touchEnd')
def gestos(j,onde,limite):
    g={'pinça lenta':lambda:pinca(j,120,260,24,22,200,430),'pinça rápida':lambda:pinca(j,300,120,8,10,200,430),'pinça com arraste':lambda:pinca(j,140,250,20,18,150,380,(90,90)),
       'arraste':lambda:arrasta(j,(300,600),(90,300),22,16),'botões':lambda:[j.ev('zoomStep(1.25)'),j.dorme(90),j.ev('zoomStep(.8)'),j.dorme(90),j.ev('zoomStep(.8)'),j.dorme(260)]}
    for n,f in g.items():
        j.ev(LE);f();j.dorme(120);r=j.ev(LE);print('   ',onde,n,r,flush=True)
        ok(f'{onde}, {n}: nenhuma camada solta do chão',r['quadros']>4 and r['pior']<=limite,r);ok(f'{onde}, {n}: figuras sem sumir na borda',r['borda']<=.13,r)
def reino(pl):
    j=Jogo(pl);j.estado(FORTE)
    # O caminho real: mexer na cidade, ir ao mapa e aproximar.
    arrasta(j,(200,500),(140,420),8,16);j.dorme(300);j.ev('()=>{switchMap(1);center(s.base);cams[1][2]=.7}');j.dorme(1500);j.ev(SONDA);j.dorme(200);gestos(j,'reino',.75);j.fim()
def cidade(pl):
    j=Jogo(pl);j.estado(FORTE);j.dorme(1500);j.ev(SONDA);j.dorme(200);gestos(j,'cidade',.75);j.fim()
def foco(pl):
    j=Jogo(pl);j.estado(FORTE)
    for w in (0,1):
        j.ev('w=>{if(w){switchMap(1);center(s.base)}}',w);j.dorme(900);le='([x,y])=>{const k=scaleNow();return [cams[world][0]+(x-W/2)/k,cams[world][1]+(y-H/2)/k,k]}'
        a=j.ev(le,[160,420]);pinca(j,120,230,16,16,160,420);b=j.ev(le,[160,420]);d=max(abs(a[0]-b[0]),abs(a[1]-b[1]))*b[2];print('    foco',['cidade','reino'][w],round(d,2),'px');ok('o ponto entre os dedos fica parado · '+['cidade','reino'][w],d<1.5 and b[2]>a[2]*1.3,[a,b])
    # Afastar até o fim não pode dar salto no centro.
    j.ev('()=>{center([size-30,40]);cams[1][2]=realmFitZoom()*1.6;zoom(W/2,H/2,1)}');j.dorme(300)
    r=j.ev('()=>{let pior=0,a=cams[1].slice();for(let i=0;i<60;i++){zoom(W/2,H/2,.985);const b=cams[1];pior=Math.max(pior,Math.hypot((b[0]-a[0])*b[2],(b[1]-a[1])*b[2]));a=b.slice()}return [pior,cams[1][2]===realmFitZoom()]}');print('    maior passo do centro ao afastar',round(r[0],1),'px');ok('chega ao reino inteiro sem salto',r[0]<14 and r[1],r)
    j.fim()
def rotulos(pl):
    for w,h in ((393,851),(360,640),(412,915)):
        j=Jogo(pl,w,h);j.ev('()=>{switchMap(1);focusRealm()}');j.dorme(1500)
        ruim={}
        for passo in range(4):
            if passo:j.ev('()=>{const c=cams[1];cams[1]=camLimita([c[0],c[1],c[2]*1.22])}');j.dorme(500)
            r=j.ev('''()=>{const l=provinciaCaixas(cams[1][0],cams[1][1],scaleNow()),bt=[...document.querySelectorAll('#region button')].map(e=>e.getBoundingClientRect()).filter(r=>r.width),f=[],na=l.map(([u])=>u>0&&u<W)
              l.forEach(([u,v,a,b],i)=>{if(!na[i])return;for(const r of bt)if(u+a/2>r.left+1&&u-a/2<r.right-1&&v+b/2>r.top+1&&v-b/2<r.bottom-1)f.push(PROVINCIAS[i].nome+' sob botão')
                l.forEach(([x,y,c,d],k)=>{if(k>i&&na[k]&&Math.min(u+a/2,x+c/2)-Math.max(u-a/2,x-c/2)>c*.05&&Math.min(v+b/2,y+d/2)-Math.max(v-b/2,y-d/2)>d*.08)f.push(PROVINCIAS[i].nome+' sobre '+PROVINCIAS[k].nome)})
                if(PASSO0&&(u-a/2<-1||u+a/2>W+1))f.push(PROVINCIAS[i].nome+' cortado')});return {n:l.length,vistos:na.filter(Boolean).length,f}}'''.replace('PASSO0',str(int(passo==0))))
            if r['n']!=10 or r['f'] or passo==0 and r['vistos']!=10:ruim[passo]=r
            if not passo:j.foto(f'provincias-{w}')
        ok(f'dez nomes inteiros, livres dos botões e uns dos outros em {w}×{h}, em quatro distâncias',not ruim,ruim);j.fim()
PARTES={'reino':reino,'cidade':cidade,'foco':foco,'rotulos':rotulos}
if __name__=='__main__':
    q=sys.argv[1] if len(sys.argv)>1 else 'todos'
    if q=='todos':
        t=[subprocess.Popen([sys.executable,__file__,p],stdout=subprocess.PIPE,text=True) for p in PARTES];ruim=0
        for p in t:o,_=p.communicate();print(o,end='');ruim|=p.returncode
        sys.exit(ruim)
    with sync_playwright() as pl:PARTES[q](pl)
    sys.exit(bool(falhas))

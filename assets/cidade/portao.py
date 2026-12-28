# Porta da muralha que abre e braseiro avulso, renderizados na cena da cidade (mesma câmera, luz e pedra da pintura).
# Cada quadro é colado na pintura crua, passa pelo mesmo acabamento dos ladrilhos e só então é recortado pelo vão do arco: a porta
# fechada tem de sair igual à pintada. Uso:  python assets/cidade/portao.py <pasta>        (cidade de pedra, etapas 1 a 3, e braseiro)
#                                            ETAPA=0 python assets/cidade/portao.py <pasta> (fortaleza abandonada: folhas de tábua bruta)
#      depois: python assets/cidade/portao.py <pasta> --montar     -> frames/cidade_portao.webp, frames/cidade_braseiro.webp e portao.json
import os,sys,json,math
AQUI=os.path.dirname(os.path.abspath(__file__));SAI=os.path.abspath(sys.argv[1]);MONTAR='--montar' in sys.argv
P_ANG=[0,14,30,46,62,76,86];P_ESC=1.5;P_X,P_Y,P_L,P_A=656,304,96,152      # recorte em px do mundo (múltiplo de 2: cai no pixel do ladrilho)
P_BR=dict(u=4.38,v=-1.82,h=156.3,e=1.05,L=36,A=44)                 # braseiro 8 da planta, em chão liso; h é a altura do fogo
p_bx=math.floor((P_BR['u']-P_BR['v'])*32/2)*2-P_BR['L']//2;p_by=math.floor(((P_BR['u']+P_BR['v'])*20-P_BR['h'])/2)*2-10
if not MONTAR:
    os.environ['PORTAO']='1';et=os.environ.get('ETAPA','');p_et=et;sys.argv=['cenario.py'];nome=__name__;__name__='portao';__file__=os.path.join(AQUI,'cenario.py')
    exec(open(__file__).read())
    os.makedirs(SAI,exist_ok=True);rp,zi,B=.98,1.15,MU+.1
    et=p_et;velha=et=='0'
    # passagem: piso, paredes laterais e fundo aberto para a rua
    p_=lambda:mat('passagem',(.92,.89,.82),'plaza_stone',.28,varia=.22,musgo=.3,sat=.55,sujo=.6,relevo=.5)
    with local(g('passagem',p_,.02),B,pg['v'],1,0) as bm:
        for i in range(5):
            for j in range(3):caixa(bm,-rp-.1+(2*rp+.2)*j/3+.01,-rp-.1+(2*rp+.2)*(j+1)/3-.01,-.42-.42*(i+1)+.42,-.42*(i+1)+.41,-.12,R.uniform(-.015,.01),.008)
        for s in(-1,1):
            for i in range(4):
                for k in range(5):caixa(bm,*sorted((s*(rp+.10),s*(rp+.30))),-.40-.42*(i+1),-.40-.42*i-.012,k*.36-.02,k*.36+.33,.008)
    fechar()
    folhas=[]
    for s in(-1,1):
        o,bm=malha('folha',madeira('tabua_bruta',(.20,.125,.062)) if velha else madeira('madeira2',(.16,.09,.042)));o2,b2=malha('ferragem',m_ferro());n=4
        for i in range(n):
            c0,c1=rp*i/n,rp*(i+1)/n;cm=(c0+c1)/2;hh=zi+math.sqrt(max(0,rp**2-cm*cm))-(random.uniform(.05,.42) if velha else 0);j=.012 if velha else .003
            caixa(bm,*sorted((s*(c0+.006)-s*rp,s*(c1-.006)-s*rp)),-.05,.05,-.05+(random.uniform(0,.06) if velha else 0),hh,j)
        if velha:
            for q in(.38,1.12):caixa(bm,*sorted((-s*.02,-s*(rp-.03))),.05,.10,q,q+.13,.01)
        else:
            for q in(.35,.95,1.5):caixa(b2,*sorted((0,-s*rp)),.04,.08,q,q+.09,.001)
            caixa(b2,*sorted((-s*(rp-.07),-s*(rp-.13))),.07,.13,.75,.95,.001)
        fim(o,bm,.012);fim(o2,b2,.01 if not velha else 0)
        for q in(o,o2):q.location=(pg['v']+s*rp,B-.29,0)
        folhas.append((s,(o,o2)))
    sc.render.film_transparent=False
    def gira(a):
        for s,os_ in folhas:
            for o in os_:o.rotation_euler=(0,0,math.radians(-s*a if s<0 else -s*a)*-1)
    for a in P_ANG:gira(a);quadro(os.path.join(SAI,f'porta{et}_{a:02d}'),P_X,P_Y,P_X+P_L,P_Y+P_A,escala=P_ESC,amostras=int(os.environ.get('AMOSTRAS','96')))
    # máscara: o que se vê do vão, com torres, parapeito e entulho na frente
    sc.render.film_transparent=True
    for o in sc.collection.objects:o.is_holdout=True
    o,bm=malha('tampa',mat('tampa',(1,1,1),None,emit=1));q=28;ps=[(-rp,-.02),(rp,-.02),(rp,zi)]+[(rp*math.cos(math.pi*i/q),zi+rp*math.sin(math.pi*i/q)) for i in range(1,q)]+[(-rp,zi)]
    bm.faces.new([bm.verts.new((pg['v']+x,B-.03,z)) for x,z in ps]);fim(o,bm,0);quadro(os.path.join(SAI,f'porta{et}_mascara'),P_X,P_Y,P_X+P_L,P_Y+P_A,escala=P_ESC,amostras=64);bpy.data.objects.remove(o)
    if not et:
        for o in sc.collection.objects:o.is_holdout=False;o.visible_camera=False
        DEC[0]=0;braseiro(P_BR['u'],P_BR['v'],P_BR['h']/ALT-.5*P_BR['e'],P_BR['e']);nv=[GR[k][0] for k in GR];fechar()
        quadro(os.path.join(SAI,'braseiro'),p_bx,p_by,p_bx+P_BR['L'],p_by+P_BR['A'],escala=P_ESC,amostras=96)
    sys.exit()
# ---------- montagem ----------
import importlib.util,numpy as np,cv2
sys.path.insert(0,AQUI);sp=importlib.util.spec_from_file_location('etapas_l',os.path.join(AQUI,'etapas-ladrilhos.py'));sys.argv=['x',SAI];E=importlib.util.module_from_spec(sp);sp.loader.exec_module(E)
m=json.load(open(os.path.join(AQUI,'render','faixas.json')));e=m['escala'];s=round(m['folga']*e);crua=np.zeros((E.H,E.W,3),np.uint8)
for i in range(m['n']):a,b=round(i*m['altura']*e),E.H if i==m['n']-1 else round((i+1)*m['altura']*e);crua[a:b]=cv2.imread(os.path.join(AQUI,'render',f'faixa_{i:02d}.png'))[s:s+b-a]
def ladrilhos(et=''):
    return np.vstack([np.hstack([cv2.imread(next(f for f in(os.path.join(E.F,f'cidade_{et}{l}_{c}.webp'),os.path.join(E.F,f'cidade_{l}_{c}.webp')) if os.path.exists(f))) for c in range(E.COLS)]) for l in range(E.ROWS)])
xa,ya=round((P_X-E.X)*P_ESC),round((P_Y-E.Y)*P_ESC);w,h=round(P_L*P_ESC),round(P_A*P_ESC);sl=(slice(ya,ya+h),slice(xa,xa+w));folha=[]
pronta=ladrilhos()
for k,et in enumerate(('','0')):
    mk=cv2.imread(os.path.join(SAI,f'porta{et}_mascara.png'),cv2.IMREAD_UNCHANGED)[...,3]
    for a in P_ANG:
        im=crua.copy();im[sl]=cv2.imread(os.path.join(SAI,f'porta{et}_{a:02d}.png'))[...,:3];q=np.clip(E.acaba(im)[sl]+.5,0,255).astype(np.uint8);folha.append(np.dstack([q,mk]))
        if not a and not et:d=np.abs(q.astype(int)-pronta[sl].astype(int)).mean(-1)[mk>250];print('porta fechada x pintura: diferença média %.1f, p95 %.1f'%(d.mean(),np.percentile(d,95)))
n=len(P_ANG);fo=np.vstack([np.hstack(folha[i*n:(i+1)*n]) for i in range(2)]);cv2.imwrite(os.path.join(E.F,'cidade_portao.webp'),fo,[cv2.IMWRITE_WEBP_QUALITY,90])
b=cv2.imread(os.path.join(SAI,'braseiro.png'),cv2.IMREAD_UNCHANGED);bh,bw=b.shape[:2];xb,yb=round((p_bx-E.X)*P_ESC),round((p_by-E.Y)*P_ESC);cor=pronta[yb:yb+bh,xb:xb+bw];cv2.imwrite(os.path.join(E.F,'cidade_braseiro.webp'),np.dstack([cor,b[...,3]]),[cv2.IMWRITE_WEBP_QUALITY,92])
fx,fy=(P_BR['u']-P_BR['v'])*32,(P_BR['u']+P_BR['v'])*20-P_BR['h']
json.dump(dict(porta=[P_X,P_Y,P_L,P_A],quadros=n,escala=P_ESC,braseiro=[round(p_bx-fx,2),round(p_by-fy,2),P_BR['L'],P_BR['A'],P_BR['e']]),open(os.path.join(AQUI,'portao.json'),'w'));print(open(os.path.join(AQUI,'portao.json')).read())

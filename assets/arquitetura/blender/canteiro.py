# Etapas de obra (alicerce, estrutura, acabamento) dos 17 tipos modelados e o equipamento usado nas melhorias.
# Parte sempre do estágio 1 do próprio prédio: tira o que ainda não foi construído e põe o madeiramento. Uso: python canteiro.py [tipo] [etapa] [amostras]
import produtivos as pr,principais as pp,obras as ob
from principais import *
TODOS={**pr.TIPOS,**pp.TIPOS};CASA=[];QD=[]
def mede(n,x0,x1,y0,y1,z0,zc,*a):CASA[:]=[x0,x1,y0,y1,z0,zc];return pr_cob(n,x0,x1,y0,y1,z0,zc,*a)
pr_cob=pr.cobertura;pr_quadro=pr.quadro
TELHADO=('tel','cob0','cobp','cor','tel2','mag','mav','luc','ouc','tld','tlb','tle')
ENFEITE=('ouc','pnp','pne','pnh','bd','mt','flm','flb','crz','fg','fgl','fgp','trp','brs_','ltf','ltl','sai','arm','cbd','esd','cve','mta','lei','lin')
def base(n):return n.split('.')[0]
def malhas():return [o for o in bpy.context.scene.collection.objects if o.type=='MESH' and base(o.name)!='chao']
def fica(f):[bpy.data.objects.remove(o) for o in malhas() if not f(base(o.name))]
def corta(f,nomes=None):
    for o in malhas():
        if base(o.name) in('chao_t','seixo','cap','ter') or nomes and base(o.name) not in nomes:continue
        for m in list(o.modifiers):o.modifiers.remove(m)
        b=bmesh.new();b.from_mesh(o.data);bmesh.ops.delete(b,geom=[q for q in b.faces if f(*q.calc_center_median())],context='FACES');b.to_mesh(o.data);b.free()
def escada(x,y0,y1,z):
    o,bm=malha('esc',TABUA());[ripa(bm,(x+s*.055,y1,0),(x+s*.055,y0,z),.010,.010) for s in(-1,1)];n=max(4,round(z/.09));[ripa(bm,(x-.055,y1+(y0-y1)*(i+.5)/n,z*(i+.5)/n),(x+.055,y1+(y0-y1)*(i+.5)/n,z*(i+.5)/n),.007,.007) for i in range(n)];fim(o,bm,0)
def andaimes(x0,x1,y,z):
    o,bm=malha('ob',madeira('obra',(.30,.185,.095)));ob.andaime(bm,x0,x1,y,z,'x',2);cob(bm);fim(o,bm,.003);escada(x1-.10,y+.05,y+.42,z*.98)
def valas(x0,x1,y0,y1):
    """Primeira fiada do alicerce, com estacas e linha de prumo."""
    o,bm=malha('alc',PEDRA(3))
    for a0,a1,b,e in((x0,x1,y0,'x'),(x0,x1,y1,'x'),(y0,y1,x0,'y'),(y0,y1,x1,'y')):
        n=max(3,round((a1-a0)/.13))
        for i in range(n):
            if R_.random()<.16:continue
            p,q=a0+(a1-a0)*i/n+.005,a0+(a1-a0)*(i+1)/n-.005;h=R_.choice((.06,.07,.13));caixa(bm,*((p,q,b-.045,b+.045) if e=='x' else (b-.045,b+.045,p,q)),-.02,h,.008)
    fim(o,bm,.012);o,bm=malha('estk',TABUA());o2,b2=malha('cda',CORDA());P=[(x0-.12,y0-.12),(x1+.12,y0-.12),(x1+.12,y1+.12),(x0-.12,y1+.12)]
    for i in range(4):caixa(bm,P[i][0]-.014,P[i][0]+.014,P[i][1]-.014,P[i][1]+.014,0,.17);ripa(b2,(*P[i],.13),(*P[(i+1)%4],.13),.004,.004)
    fim(o,bm,0);fim(o2,b2,0)
def materiais(x,y,pedra_=True):
    tabuado(x,y+.30,0,.46,.20,2);toras(x-.62,y+.32,0,.42,.040,[3,2])
    if pedra_:blocos(x+.12,y-.10,0,2,1,2,.10,1)
def monte_terra(x,y,r,h):
    o,bm=malha('ter',TERRA());V=[];q=16
    for k in range(6):f=k/5;V.append([bm.verts.new((x+r*f*math.cos(6.283*i/q)*R_.uniform(.93,1.07),y+r*f*math.sin(6.283*i/q)*R_.uniform(.93,1.07),h*(1-f**1.4)+R_.uniform(-.006,.006))) for i in range(q)])
    for k in range(5):[bm.faces.new((V[k][i],V[k][(i+1)%q],V[k+1][(i+1)%q],V[k+1][i])) for i in range(q)]
    cob(bm);fim(o,bm,0,True)
def etapa(tipo,k):
    CASA.clear();QD.clear();cap=lambda *a:QD.append(a)
    for m in(pr,pp):m.quadro=cap;m.cobertura=mede
    TOM[0]=OFICIO[tipo];TODOS[tipo](1);R_.seed(77+k);chao_=('chao_t','seixo','cap');rocha=('mac','pdg','mto')
    x0,x1,y0,y1,z1,zc=CASA or [.30,1.24,.26,1.0,.5,1.0];tem=bool(CASA) and tipo not in('mina','pedreira')
    if k==1:
        fica(lambda n:n in chao_ or tipo in('mina','pedreira') and n in rocha)
        if tipo not in('mina','pedreira'):valas(x0,x1,y0,y1);monte_terra(1.62,.42,.20,.11)
        materiais(1.16,1.36);
    elif k==2:
        if tem:
            fica(lambda n:n not in TELHADO+ENFEITE+('emp','empv','tes','tbl','cda','frt'));corta(lambda x,y,z:z>z1*(.50+.16*math.sin(x*9)+.12*math.sin(y*11)) and x<x1+.12 and y<y1+.12)
            o,bm=malha('ob',madeira('obra',(.30,.185,.095)));[ripa(bm,(x,y,0),(x,y,z1),.030,.030) for x in(x0+.03,(x0+x1)/2,x1-.03) for y in(y0+.03,y1-.03)]
            for y in(y0+.03,y1-.03):ripa(bm,(x0-.04,y,z1),(x1+.04,y,z1),.028,.028)
            for x in(x0+.03,x1-.03):ripa(bm,(x,y0-.04,z1),(x,y1+.04,z1),.028,.028);ripa(bm,(x,y1-.03,z1-.24),(x,y1-.24,z1-.02),.016,.016)
            cob(bm);fim(o,bm,.003);andaimes(x0+.05,x1-.05,y1+.06,z1*.95)
        elif tipo=='tenda':
            fica(lambda n:n in chao_+('mas','estk','cxt','cxv','brl'));o,bm=malha('ob',madeira('obra',(.30,.185,.095)));ripa(bm,(.40,.72,.86),(1.38,.72,.86),.018,.018);[ripa(bm,(x,.72,.86),(x,.72+s*.40,.20),.014,.014) for x in(.42,.72,1.04,1.34) for s in(-1,1)];[ripa(bm,(.40,.72+s*.40,.20),(1.36,.72+s*.40,.20),.012,.012) for s in(-1,1)];[ripa(bm,(x,.72+s*.40,0),(x,.72+s*.40,.20),.012,.012) for x in(.42,.88,1.34) for s in(-1,1)];cob(bm);fim(o,bm,0);o,bm=malha('mta',LONA());rolo(bm,(.66,1.50,.07),(1.24,1.46,.07),.065,12);rolo(bm,(.74,1.62,.05),(1.16,1.60,.05),.050,12);fim(o,bm,0,True);materiais(1.50,1.24,False)
        else:
            fora={'mina':('min','min2','vag','vaf','ltf','ltl','tri'),'pedreira':('blc','lsc'),'campo_tiro':('tld','tlb','ava','flc','flp','cal','arq','crd'),'praca_reuniao':ENFEITE+('pap','mpc','mpd','bra','cv','ln','pt','esb')}.get(tipo,())
            fica(lambda n:n not in fora+ENFEITE and not n.startswith(('tla','tlb','frt','avc','brs','cst','cxf','sac','car','rda','esr')));materiais(1.42,1.42)
    else:
        if tem:
            m=x0+(x1-x0)*.46;corta(lambda x,y,z:x>m,('tel','cob0','cobp','cor','mag'));fica(lambda n:n not in ENFEITE+('tel2','luc','tbl','cda','frt'));o,bm=malha('ob',madeira('obra',(.30,.185,.095)));ob.telhado_vivo(bm,x0,x1,y0,y1,z1,zc,m+.04,x1-.02);cob(bm);fim(o,bm,.003);andaimes(x0+.05,x1-.05,y1+.06,z1*1.0)
        elif tipo=='tenda':
            fica(lambda n:n not in ENFEITE+('ln','pt','cv'));corta(lambda x,y,z:x>.98 and y>.72 and z>.18,('lon','lcs','lbq','lbo'));materiais(1.50,1.24,False)
        else:fica(lambda n:n not in ENFEITE and not n.startswith(('frt','brs','esr')));tabuado(1.50,1.62,0,.40,.18,2)
    for m in(pr,pp):m.quadro=pr_quadro;m.cobertura=pr_cob
    pr_quadro(f'{tipo}_obra_{k}',*QD[0][1:6],pr.AM)
def equipamento():
    """Peças soltas para melhorias: andaime diante da fachada, materiais e cavalete de serrar."""
    for nome,f in(('obra_andaime',lambda:andaimes(.20,1.16,1.10,.86)),('obra_madeira',lambda:(tabuado(1.50,1.66,0,.46,.22,3),toras(1.44,1.36,0,.40,.045,[3,2]),lascas(1.2,1.8,1.4,1.8,40))),('obra_pedra',lambda:(blocos(1.52,1.60,0,2,2,2,.115,2),grua(1.76,1.24,0,.86,.40,2.0))),('obra_entulho',lambda:(pedregulho([(R_.uniform(1.2,1.8),R_.uniform(1.2,1.8),R_.uniform(.03,.07)) for _ in range(16)],PEDRA(3)),tabuado(1.52,1.76,0,.30,.14,1)))):
        limpar();R_.seed(9);f();sombra();pr_quadro(nome,*QUAD(1.3),pr.AM);print(nome,1,flush=True)
if __name__=='__main__':
    q=sys.argv[1:];pr.AM=int(q[2]) if len(q)>2 else 40
    for t in TODOS:
        if not q or t in q[0].split(','):
            for k in(1,2,3):
                if len(q)<2 or q[1]=='0' or str(k) in q[1].split(','):etapa(t,k);print(t,k,flush=True)
    if not q or 'equipamento' in q[0]:equipamento()

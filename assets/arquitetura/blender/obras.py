# Etapas de obra (alicerce, estrutura, acabamento) do Salão de Guerra, do Poço dos Desejos e da Tenda militar:
# as mesmas peças dos edifícios prontos, com partes ainda por fazer e madeiramento à vista.
import edificios as ed
from edificios import *
FIG={}
def mad():return madeira('obra',(.27,.165,.085))
def viga(bm,a,b,e=.03):
    a,b=Vector(a),Vector(b);d=(b-a).normalized();s=d.cross(Vector((0,0,1)));s=(s if s.length>.01 else Vector((1,0,0))).normalized()*e;u=s.cross(d).normalized()*e;A=[bm.verts.new(p+x) for p in(a,b) for x in(s+u,s-u,-s-u,-s+u)]
    bm.faces.new(A[:4]);bm.faces.new(A[4:][::-1]);[bm.faces.new((A[k],A[4+k],A[4+(k+1)%4],A[(k+1)%4])) for k in range(4)]
def telhado_vivo(bm,x0,x1,y0,y1,z0,zc,xa=None,xb=None,eixo='x',ripas=5):
    """Caibros e ripas de um telhado de duas águas, no trecho xa..xb."""
    P=(lambda x,y,z:(x,y,z)) if eixo=='x' else (lambda x,y,z:(y,x,z));xa=x0 if xa is None else xa;xb=x1 if xb is None else xb;m=(y0+y1)/2;h=(y1-y0)/2+.10;n=max(2,round((xb-xa)/.22));zb=z0-(zc-z0)/((y1-y0)/2)*.10
    viga(bm,P(xa,m,zc-.03),P(xb+.08,m,zc-.03),.032)
    for i in range(n+1):
        x=xa+(xb-xa)*i/n
        for s in(-1,1):viga(bm,P(x,m,zc-.02),P(x,m+s*h,zb),.026)
    for s in(-1,1):
        for k in range(1,ripas+1):f=k/(ripas+.3);viga(bm,P(xa-.03,m+s*h*f,zc+(zb-zc)*f+.03),P(xb+.07,m+s*h*f,zc+(zb-zc)*f+.03),.014)
def andaime(bm,a0,a1,b,z,eixo='x',niveis=2):
    P=(lambda x,y,q:(x,y,q)) if eixo=='x' else (lambda x,y,q:(y,x,q));n=max(1,round((a1-a0)/.5))
    for i in range(n+1):
        x=a0+(a1-a0)*i/n
        for d in(0,.22):viga(bm,P(x,b+d,0),P(x,b+d,z+.12),.02)
        for k in range(niveis):q=z*(k+1)/niveis;viga(bm,P(x,b-.02,q-.03),P(x,b+.25,q-.03),.015)
    for k in range(niveis):
        q=z*(k+1)/niveis
        for d in(.02,.09,.16):viga(bm,P(a0-.06,b+d,q),P(a1+.06,b+d,q),.030 if d==.09 else .026)
    viga(bm,P(a0,b+.23,.05),P(a1,b+.23,z*.95),.014)
def pilhas(lista):
    o,bm=malha('pl',clara());o2,b2=malha('tr',mad())
    for x,y,t in lista:
        if t==0:[caixa(bm,x-.13+i*.14,x+i*.14,y-.08,y+.08,0,.10,.008) for i in(0,1)];caixa(bm,x-.06,x+.07,y-.07,y+.07,.10,.19,.008)
        else:
            for dy,dz in((-.07,0),(0,0),(.07,0),(-.035,.06),(.035,.06)):viga(b2,(x-.24,y+dy,.035+dz),(x+.24,y+dy,.035+dz),.028)
    cob(bm);fim(o,bm,.008);cob(b2);fim(o2,b2,.004)
def objs(*n):return [o for o in bpy.context.scene.collection.objects if o.name.split('.')[0] in n]
def tira(*n):
    for o in objs(*n):bpy.data.objects.remove(o)
def so(*n):
    for o in list(bpy.context.scene.collection.objects):
        if o.type=='MESH' and o.name.split('.')[0] not in n+('chao',):bpy.data.objects.remove(o)
def apara(nome,f):
    """Remove as faces cujo centro satisfaz f(x,y,z)."""
    for o in objs(nome):
        b=bmesh.new();b.from_mesh(o.data);bmesh.ops.delete(b,geom=[q for q in b.faces if f(*q.calc_center_median())],context='FACES');b.to_mesh(o.data);b.free()
def roda(f,saida,quadro_):
    cap=[];ed.quadro=lambda nome,*a:cap.append(a);f(1);ed.quadro=quadro;quadro_();quadro(saida,*cap[0]) if len(cap[0])<6 else quadro(saida,*cap[0]);print(saida,flush=True)
def salao_e(k):
    def q():
        x0,x1,y0,y1,z1,zc=.22,1.42,.22,1.62,.78,1.5
        if k==1:
            so('pso','tf');o,bm=malha('f1',pedra(.2,'par',(1.05,1,.9)))
            bloco_muro(bm,'x',y1,x0,x1,.05,.24,.17,.36);bloco_muro(bm,'y',x1,y0,y1,.05,.24,.17,.36);bloco_muro(bm,'x',y0+.2,x0,x1,.05,.24,.17,.36);bloco_muro(bm,'y',x0+.2,y0,y1,.05,.24,.17,.36);cob(bm);fim(o,bm,.014);o,bm=malha('ob',mad())
            for x,y in((x0,y0),(x1,y0),(x1,y1),(x0,y1)):viga(bm,(x,y,0),(x,y,.62),.025)
            cob(bm);fim(o,bm,.004);pilhas([(1.72,.55,0),(.75,1.86,1)])
        else:
            tira('ms','pn','pd');o,bm=malha('ob',mad())
            if k==2:
                so('pso','tf','par','ob')
                for x in(x0,(x0+x1)/2,x1):
                    for y in(y0,y1):viga(bm,(x,y,.40),(x,y,z1),.034)
                for y in(y0+.47,y0+.93):viga(bm,(x1,y,.40),(x1,y,z1),.030)
                for y in(y0,y1):viga(bm,(x0,y,z1),(x1,y,z1),.034)
                for x in(x0,x1):viga(bm,(x,y0,z1),(x,y1,z1),.034)
                telhado_vivo(bm,x0,x1,y0,y1,z1,zc,ripas=2);andaime(bm,.45,1.25,1.66,.80);pilhas([(1.74,.50,0),(1.74,1.35,1)])
            else:
                apara('tl',lambda x,y,z:x<1.02+.06*math.sin(y*19));telhado_vivo(bm,x0,1.05,y0,y1,z1,zc);andaime(bm,.40,1.10,1.66,.86);pilhas([(1.76,.45,0)])
            cob(bm);fim(o,bm,.004)
    roda(ed.salao,f'salao_obra_{k}',q)
def poco_e(k):
    def q():
        c,b=1.0,.07
        for o in list(bpy.context.scene.collection.objects):
            if o.type=='LIGHT' and o.name.startswith('az'):bpy.data.objects.remove(o)
        tira('ag','mo');o2,b2=malha('fd',mat('fundo',(.02,.022,.022),None,varia=0,relevo=0,sujo=0));cil(b2,c,c,b+.01,b+.16,.31,.31,24);fim(o2,b2,0);o,bm=malha('ob',mad())
        if k==1:so('pa','an','fd','ob');apara('an',lambda x,y,z:z>b+.15);pilhas([(1.62,.62,0),(.62,1.66,1)])
        elif k==2:tira('tl','sa','co');[viga(bm,(1.0+x,1.62,0),(1.0+x*.25,1.50,.72),.018) for x in(-.09,.09)];[viga(bm,(1.0-.09*(1-.75*t),1.62-.12*t,.72*t),(1.0+.09*(1-.75*t),1.62-.12*t,.72*t),.011) for t in(.2,.4,.6,.8)];pilhas([(1.66,.60,0)])
        else:apara('tl',lambda x,y,z:y>1.02+.05*math.sin(x*23));telhado_vivo(bm,.57-.06+.45,1.43+.06,.70,1.30,1.42,1.71,eixo='y',ripas=3);pilhas([(1.66,.60,0)])
        cob(bm);fim(o,bm,.003)
    roda(ed.poco,f'poco_obra_{k}',q)
def tenda_e(k):
    def q():
        c,R,z1,zc=1.0,.68,.42,1.3;fl=[o for o in bpy.context.scene.collection.objects if o.type=='MESH'];o,bm=malha('ob',mad())
        if k<3:so('es','ob','tf')
        else:tira('ou','bn','ms');apara('ln',lambda x,y,z:-.35<math.atan2(y-c,x-c)-1.35<.95 and z>.40);apara('fx',lambda x,y,z:-.35<math.atan2(y-c,x-c)-1.35<.95 and z>.40)
        if k==1:pilhas([(1.0,.9,1),(1.45,1.5,0)]);[viga(bm,(.45+.08*i,1.35,.09),(1.35+.05*i,1.52,.09),.02) for i in range(4)]
        else:
            viga(bm,(c,c,0),(c,c,zc+.06),.032);n=12
            for i in range(n):
                a,a2=6.283*i/n,6.283*(i+1)/n;p=(c+R*math.cos(a),c+R*math.sin(a));p2=(c+R*math.cos(a2),c+R*math.sin(a2));viga(bm,(*p,.05),(*p,z1),.020);viga(bm,(*p,z1),(c,c,zc),.017);viga(bm,(*p,z1),(*p2,z1),.016);m=.5;viga(bm,(c+(p[0]-c)*m,c+(p[1]-c)*m,z1+(zc-z1)*(1-m)),(c+(p2[0]-c)*m,c+(p2[1]-c)*m,z1+(zc-z1)*(1-m)),.012)
        cob(bm);fim(o,bm,.003)
    roda(ed.tenda,f'tenda_obra_{k}',q)
if __name__=='__main__':
    for k in(1,2,3):salao_e(k);poco_e(k);tenda_e(k)

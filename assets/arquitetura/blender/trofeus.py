# Troféus das caçadas (0.67.0): presa, insígnia, runa e cinza. Vistos de cima, com a luz da interface.
# Uso: python trofeus.py [nome...]  → assets/arquitetura/render/icone_item_<nome>.png; depois ferramentas/icones-cacadas.py
from interface import *
OURO=lambda:mat('ouro',(.80,.50,.14),None,varia=.04,relevo=.2,sujo=.7,metal=.9,rug=.3)
FERRO=lambda:mat('ferro',(.16,.15,.145),None,varia=.12,relevo=.6,sujo=.6,metal=.8,rug=.45)
COURO=lambda:mat('couro',(.11,.045,.02),None,varia=.3,relevo=.6,rug=.75)
def brilho(nome,cor,f):
    m=bpy.data.materials.new(nome);b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*cor,1);b.inputs['Emission Color'].default_value=(*cor,1);b.inputs['Emission Strength'].default_value=f;return m
def tubo(bm,pts,raios,n=20):
    """Tubo ao longo de pontos 3D (para dentes, chifres e cordões)."""
    an=[]
    for i,p in enumerate(pts):
        p=Vector(p);t=(Vector(pts[min(i+1,len(pts)-1)])-Vector(pts[max(i-1,0)])).normalized();u=t.cross(Vector((0,0,1)));u=(u if u.length>.01 else Vector((1,0,0))).normalized();v=t.cross(u).normalized()
        an.append([bm.verts.new(p+u*raios[i]*math.cos(2*math.pi*k/n)+v*raios[i]*math.sin(2*math.pi*k/n)) for k in range(n)])
    for a,b in zip(an,an[1:]):
        for k in range(n):bm.faces.new((a[k],a[(k+1)%n],b[(k+1)%n],b[k]))
    bm.faces.new(an[0][::-1]);bm.faces.new(an[-1])
def curva(p0,p1,p2,n=26):return [tuple((1-t)**2*a+2*t*(1-t)*b+t*t*c for a,b,c in zip(p0,p1,p2)) for t in [i/(n-1) for i in range(n)]]
def cobre(bm):bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
def foto(nome):tela('icone_item_'+nome,2.5,2.5,180,96)
def presa():
    ini();marfim=mat('marfim',(.86,.74,.52),None,varia=.10,relevo=.25,sujo=.8,rug=.38)
    for p0,p1,p2,r,z in (((.62,.72,.3),(.75,-.35,.45),(-.42,-1.0,.3),.30,0),((-.55,.8,.1),(-1.0,-.05,.2),(-.35,-.72,.05),.2,0)):
        pts=curva(p0,p1,p2);o,bm=malha('dente',marfim);tubo(bm,pts,[r*(1-(i/25)**1.7)*(.92+.08*math.cos(i*.5))+.004 for i in range(26)],28);cobre(bm);fim(o,bm,0,True)
        o,bm=malha('aro',OURO())
        for a in (0,2,4):
            q=Vector(pts[a]);t=(Vector(pts[a+1])-q).normalized();tubo(bm,[tuple(q-t*.035),tuple(q+t*.035)],[r*1.12]*2,28)
        cobre(bm);fim(o,bm,.012,seg=2);o,bm=malha('tampa',FERRO());q=Vector(pts[0]);t=(q-Vector(pts[1])).normalized();tubo(bm,[tuple(q),tuple(q+t*.12),tuple(q+t*.2)],[r*1.05,r*.9,r*.3],28);cobre(bm);fim(o,bm,.01,seg=2)
    o,bm=malha('cordao',COURO());tubo(bm,curva((.66,.95,.35),(.05,1.35,.5),(-.55,.98,.2)),[.05]*26,12);tubo(bm,curva((.62,.95,.3),(.1,.55,.7),(-.55,.98,.3)),[.045]*26,12);cobre(bm);fim(o,bm,0,True);foto('presa')
def insignia():
    ini();pano=mat('pano',(.36,.02,.025),None,varia=.3,relevo=.7,rug=.85)
    for sx in (-1,1):
        o,bm=malha('fita',pano);v=[(sx*.02,-.2,.05),(sx*.6,-.2,.05),(sx*.74,-1.08,.02),(sx*.5,-.94,.1),(sx*.34,-1.16,.04),(sx*.08,-.98,.08)]
        a=[bm.verts.new(p) for p in v];b=[bm.verts.new((p[0],p[1],p[2]+.05)) for p in v];bm.faces.new(a);bm.faces.new(b[::-1]);[bm.faces.new((a[i],b[i],b[(i+1)%6],a[(i+1)%6])) for i in range(6)];cobre(bm);fim(o,bm,.012,seg=2)
    o,bm=malha('disco',FERRO());cil(bm,0,.18,.1,.2,.86,.84,48);cil(bm,0,.18,.2,.24,.7,.66,48);cobre(bm);fim(o,bm,.02,seg=2)
    o,bm=malha('aro',BRONZE());n=64
    tubo(bm,[(.84*math.cos(2*math.pi*i/n),.18+.84*math.sin(2*math.pi*i/n),.23) for i in range(n+1)],[.075]*(n+1),12);cobre(bm);fim(o,bm,0,True)
    o,bm=malha('rebites',OURO());[rebite(bm,.84*math.cos(a),.18+.84*math.sin(a),.06,.28) for a in [math.pi/4*k+.39 for k in range(8)]];cobre(bm);fim(o,bm,0,True)
    o,bm=malha('estrela',OURO());c=bm.verts.new((0,.18,.46));p=[bm.verts.new(((.62 if k%4==0 else .42 if k%2==0 else .15)*math.sin(math.pi*k/8),.18+(.62 if k%4==0 else .42 if k%2==0 else .15)*math.cos(math.pi*k/8),.25)) for k in range(16)]
    [bm.faces.new((c,p[i],p[(i+1)%16])) for i in range(16)];bm.faces.new(p);cobre(bm);fim(o,bm,.006)
    osso=mat('osso',(.80,.68,.47),None,varia=.1,relevo=.3,sujo=.7,rug=.45)
    for sx in (-1,1):
        o,bm=malha('chifre',osso);tubo(bm,curva((sx*.62,.72,.28),(sx*1.2,.95,.4),(sx*.92,1.2,.3)),[.13*(1-(i/25)**1.5)+.004 for i in range(26)],18);cobre(bm);fim(o,bm,0,True)
    foto('insignia')
def runa():
    ini();random.seed(9);o,bm=malha('pedra',pedra(.5,cor=(.86,.9,.84),sujo=.7));n=9;base=[(.86*(1+random.uniform(-.12,.12))*math.cos(2*math.pi*i/n+.2),1.04*(1+random.uniform(-.1,.1))*math.sin(2*math.pi*i/n+.2)) for i in range(n)]
    ks=[(1.0,0),(1.04,.16),(.9,.36),(.72,.42)];R=[[bm.verts.new((x*k+random.uniform(-.02,.02),y*k+random.uniform(-.02,.02),z)) for x,y in base] for k,z in ks]
    for a,b in zip(R,R[1:]):[bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i])) for i in range(n)]
    bm.faces.new(R[-1]);bm.faces.new(R[0][::-1]);cobre(bm);bmesh.ops.subdivide_edges(bm,edges=bm.edges,cuts=2,use_grid_fill=True)
    for v in bm.verts:v.co+=Vector([random.uniform(-.014,.014) for _ in range(3)])
    fim(o,bm,.03,seg=2)
    tr=[((0,-.55),(0,.58)),((0,.58),(.36,.26)),((.36,.26),(0,.04)),((0,.04),(-.36,.3)),((0,-.28),(.34,-.56)),((-.32,-.18),(0,-.28))]
    o,bm=malha('sulco',brilho('verde',(.12,.95,.55),5));[tubo(bm,[(a[0],a[1],.425),(b[0],b[1],.425)],[.05,.05],8) for a,b in tr];cobre(bm);fim(o,bm,0)
    o,bm=malha('sulco2',brilho('claro',(.75,1,.85),9));[tubo(bm,[(a[0],a[1],.465),(b[0],b[1],.465)],[.018,.018],8) for a,b in tr];cobre(bm);fim(o,bm,0)
    foto('runa')
def cinza():
    ini();random.seed(4);o,bm=malha('nucleo',brilho('brasa',(1,.23,.02),7));bmesh.ops.create_icosphere(bm,subdivisions=3,radius=.6,matrix=Matrix.Translation((0,.1,.6)));fim(o,bm,0,True)
    o,bm=malha('casca',mat('carvao',(.05,.042,.04),None,varia=.4,relevo=1.1,sujo=.3,rug=.7));t=bmesh.new();bmesh.ops.create_icosphere(t,subdivisions=2,radius=1)
    for f in t.faces:
        c=f.calc_center_median();h=random.uniform(.66,.8);vs=[(v.co*.86+c*.14)*h+Vector((0,.1,.6)) for v in f.verts];inn=[(v.co*.9+c*.1)*.5+Vector((0,.1,.6)) for v in f.verts]
        a=[bm.verts.new(v) for v in vs];b=[bm.verts.new(v) for v in inn];bm.faces.new(a);bm.faces.new(b[::-1]);[bm.faces.new((b[i],b[(i+1)%3],a[(i+1)%3],a[i])) for i in range(3)]
    t.free();cobre(bm);fim(o,bm,.02,seg=2)
    # Garra da coroa partida segurando a brasa
    o,bm=malha('garra',OURO())
    for k in range(5):
        a=-math.pi*(.08+.21*k);tubo(bm,curva((1.02*math.cos(a),.12+1.02*math.sin(a),.1),(1.08*math.cos(a),.12+1.02*math.sin(a),1.0),(.5*math.cos(a),.12+.46*math.sin(a),1.32)),[.10*(1-(i/25)**2)+.012 for i in range(26)],14)
    n=40;tubo(bm,[(1.0*math.cos(-math.pi*1.02*i/n),.12+1.0*math.sin(-math.pi*1.02*i/n),.12) for i in range(n+1)],[.12]*(n+1),14);cobre(bm);fim(o,bm,0,True)
    foto('cinza')
if __name__=='__main__':
    q=sys.argv[1:]
    for f in (presa,insignia,runa,cinza):
        if not q or f.__name__ in q:f()

# Marcos das províncias (sedes e paragens), com os materiais, a luz e a câmera dos prédios (base3d.py).
# Uso: python marcos.py DIR_TEMP nome [nome ...]   |   python3 marcos.py --montar DIR_TEMP
import os,sys,math,random
AQUI=os.path.dirname(os.path.abspath(__file__))
SEDES=['marco_%d'%i for i in range(1,10)];PARAGENS=['paragem_'+n for n in ('torre','arco','obelisco','pedras','ruina')]

def montar(tmp):
    from PIL import Image,ImageFilter
    os.makedirs(os.path.join(AQUI,'frames'),exist_ok=True);tot=0
    for n in SEDES+PARAGENS:
        p=os.path.join(tmp,n+'.png')
        if not os.path.exists(p):continue
        im=Image.open(p).convert('RGBA')
        a=im.getchannel('A').point(lambda v:0 if v<10 else v);im.putalpha(a)
        x0,y0,x1,y1=a.getbbox();im=im.crop((x0,y0,x1,y1))
        w=420 if n in SEDES else 220
        h=round(im.height*w/im.width)
        if h>(470 if n in SEDES else 260):h=470 if n in SEDES else 260;w=round(im.width*h/im.height)
        im=im.convert('RGBa').resize((w,h),Image.LANCZOS).convert('RGBA').filter(ImageFilter.UnsharpMask(.8,45,1))
        d=os.path.join(AQUI,'frames',n+'.webp');im.save(d,quality=80,alpha_quality=80,method=6)
        tot+=os.path.getsize(d);print(n,im.size,os.path.getsize(d)//1024,'KB')
    print('total',tot//1024,'KB')
if __name__=='__main__' and sys.argv[1]=='--montar':montar(sys.argv[2]);sys.exit()

import bpy
from mathutils import Vector,Matrix
sys.path.insert(0,os.path.join(AQUI,'..','arquitetura','blender'))
import base3d as b
V=lambda x,y,z:Vector((x,y,z));TAU=2*math.pi;R=random.uniform

# ---------------------------------------------------------------- materiais
def pedra():return b.pedra(.22)
def clara():return b.clara(musgo=.08)
def escura():return b.mat('cinza',(.50,.48,.47),'plaza_stone',.28,varia=.25,musgo=.1,sat=.35)
def rubra():return b.mat('rubra',(1.25,.62,.42),'plaza_stone',.28,varia=.2,sat=.85)
def mad():return b.madeira()
def mad2():return b.madeira('madeira_c',(.34,.20,.09))
def cor(nome,c,rug=.85,metal=0,emit=0,varia=.25,relevo=.4,sujo=.4):return b.mat(nome,c,None,rug=rug,metal=metal,emit=emit,varia=varia,relevo=relevo,sujo=sujo)
def ouro():return cor('ouro',(.72,.46,.10),.35,.85)
def bronze():return cor('bronze',(.13,.085,.040),.42,.75)
def ferro():return cor('ferro',(.055,.055,.060),.45,.7)
def pano():return cor('pano',(.36,.015,.010),.95)
def palha():return cor('palha',(.55,.34,.06),.95,varia=.5,relevo=1)
def telha():return cor('telha',(.30,.075,.030),.8,varia=.35)
def ardosia():return cor('ardosia',(.050,.068,.085),.7,varia=.3)
def breu():return cor('breu',(.010,.007,.005),.9,sujo=0)
def fogo(f=5,nome='fogo',c=(1,.30,.03)):return cor(nome,c,1,emit=f,varia=.3,sujo=0,relevo=0)
def brasa():return fogo(8,'fogo2',(1,.62,.12))

# ---------------------------------------------------------------- peças
def obj(m,fn,chanfro=.015,suave=False):
    o,bm=b.malha('o',m);fn(bm);b.fim(o,bm,chanfro,suave);return o
def cx(m,x0,x1,y0,y1,z0,z1,jit=.008,topo=0,chanfro=.015):obj(m,lambda bm:b.caixa(bm,x0,x1,y0,y1,z0,z1,jit,topo),chanfro)
def cil(m,x,y,z0,z1,r0,r1=None,n=16,suave=False):obj(m,lambda bm:b.cil(bm,x,y,z0,z1,r0,r1,n),.012,suave)
def vara(m,a,c,r,r2=None,n=8):
    a=Vector(a);c=Vector(c);d=c-a;o,bm=b.malha('v',m);b.cil(bm,0,0,0,d.length,r,r2,n)
    o.location=a;o.rotation_mode='QUATERNION';o.rotation_quaternion=d.to_track_quat('Z','Y');b.fim(o,bm,0,n>6);return o
def poli(m,verts,faces,suave=False):
    o,bm=b.malha('p',m);vs=[bm.verts.new(v) for v in verts]
    for f in faces:bm.faces.new([vs[i] for i in f])
    b.fim(o,bm,0,suave);return o
def rocha(m,c,r,z=.7,sem=0):
    from mathutils import noise
    o,bm=b.malha('r',m);import bmesh
    bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1)
    for v in bm.verts:
        k=1+.5*noise.noise(v.co*1.7+V(sem,sem*2,0));v.co=V(v.co.x*r*k,v.co.y*r*k,v.co.z*r*z*k)
    o.location=c;b.fim(o,bm,.02)
def chao(rx,ry=None,m=None,pedras=40,tufos=60,sem=1):
    """Base de terra batida irregular, com pedras e mato na borda: assenta a peça no mapa."""
    random.seed(sem);ry=ry or rx;n=40
    pts=[(math.cos(TAU*i/n)*rx*R(.90,1.06),math.sin(TAU*i/n)*ry*R(.90,1.06)) for i in range(n)]
    vs=[V(x,y,0) for x,y in pts]+[V(x*.93,y*.93,.09) for x,y in pts]
    fs=[[i,(i+1)%n,n+(i+1)%n,n+i] for i in range(n)]+[[n+i for i in range(n)]]
    poli(m or cor('terra',(.20,.135,.065),.98,varia=.3,relevo=1),vs,fs)
    for i in range(pedras):
        a=R(0,TAU);k=R(.82,1.02);rocha(pedra(),V(math.cos(a)*rx*k,math.sin(a)*ry*k,.08),R(.05,.13),sem=i)
    g=cor('mato',(.085,.135,.025),.95,varia=.5)
    for i in range(tufos):
        a=R(0,TAU);k=R(.75,1.03);c=V(math.cos(a)*rx*k,math.sin(a)*ry*k,.08)
        for j in range(5):
            d=V(R(-.09,.09),R(-.09,.09),R(.10,.24));l=V(-d.y,d.x,0).normalized()*.025
            poli(g,[c-l,c+l,c+d],[[0,1,2]])
def paredes(m,x0,x1,y0,y1,z0,z1,fiada=.25,comp=.55):
    """Casa de blocos: faces visíveis (+X e +Y) em cantaria, miolo cheio."""
    cx(m,x0,x1-.14,y0,y1-.14,z0,z1,0)
    def f(bm):
        b.bloco_muro(bm,'x',y1,x0,x1,z0,z1,fiada,comp);b.bloco_muro(bm,'y',x1,y0,y1-.02,z0,z1,fiada,comp)
    obj(m,f,.022)
def vao(face,pos,u,z0,w,h,m=None,arco=True):
    """Porta/janela em arco sobre a face 'x' (plano y=pos) ou 'y' (plano x=pos)."""
    pts=[(-w/2,0),(w/2,0),(w/2,h-w/2)]+[(w/2*math.cos(t),h-w/2+w/2*math.sin(t)) for t in [i*math.pi/10 for i in range(1,10)]]+[(-w/2,h-w/2)] if arco else [(-w/2,0),(w/2,0),(w/2,h),(-w/2,h)]
    P=lambda a,z,d:V(u+a,pos+d,z0+z) if face=='x' else V(pos+d,u+a,z0+z)
    poli(m or breu(),[P(a,z,.045) for a,z in pts],[list(range(len(pts)))])
    for i in range(1,len(pts)):vara(clara(),P(*pts[i],.05),P(*pts[(i+1)%len(pts)],.05),.040,n=6)
def telhado(m,x0,x1,y0,y1,z0,alt,eixo='x',fiadas=9):
    """Duas águas em fiadas de telhas soltas; cumeeira ao longo do eixo."""
    if eixo=='x':
        P=lambda a,s,t:V(a,(y0+y1)/2+s*(y1-y0)/2*(1-t),z0+alt*t);a0,a1=x0,x1
    else:
        P=lambda a,s,t:V((x0+x1)/2+s*(x1-x0)/2*(1-t),a,z0+alt*t);a0,a1=y0,y1
    def f(bm):
        for s in (1,-1):
            for k in range(fiadas):
                t0,t1=k/fiadas,(k+1.25)/fiadas;a=a0-(.09 if k%2 else 0)
                while a<a1:
                    w=R(.17,.26);c=min(a1+.03,a+w);j=R(-.012,.012)
                    q=[P(max(a,a0-.06),s,t0),P(c-.012,s,t0),P(c-.012,s,min(t1,1)),P(max(a,a0-.06),s,min(t1,1))]
                    up=V(0,0,.045+j)
                    vs=[bm.verts.new(v+up) for v in q]+[bm.verts.new(q[i]+V(0,0,.0)) for i in (0,1)]
                    bm.faces.new(vs[:4]);bm.faces.new((vs[4],vs[5],vs[1],vs[0]))
                    a=c
    obj(m,f,0)
    for a in (a0,a1):   # empenas
        poli(mad(),[P(a,1,0),P(a,-1,0),P(a,0,1)],[[0,1,2]])
        for s in (1,-1):vara(mad(),P(a,s*1.04,-.02),P(a,0,1.02),.055,n=6)
    vara(mad(),P(a0-.08,0,1.01),P(a1+.08,0,1.01),.07,n=6)
def cone(m,x,y,z0,r,alt,fiadas=10):
    """Telhado cônico em escamas."""
    def f(bm):
        for k in range(fiadas):
            t0=k/fiadas;t1=min(1,(k+1.3)/fiadas);r0=r*(1-t0);r1=r*(1-t1)+.008
            n=max(6,int(TAU*r0/.19))
            for i in range(n):
                a=TAU*(i+(k%2)*.5)/n;c=a+TAU/n*.9;z=R(-.012,.012)
                q=[(r0*1.04,a,t0),(r0*1.04,c,t0),(r1,c,t1),(r1,a,t1)]
                bm.faces.new([bm.verts.new((x+rr*math.cos(t),y+rr*math.sin(t),z0+alt*tt+z+(.025 if tt==t0 else 0))) for rr,t,tt in q])
    obj(m,f,0)
def torre(m,x,y,r,z0,z1,r_topo=None,fiada=.27):
    r_topo=r_topo or r;n=max(1,round((z1-z0)/fiada));h=(z1-z0)/n
    for k in range(n):
        rr=r+(r_topo-r)*(k+.5)/n
        obj(m,lambda bm:b.anel(bm,x,y,z0+k*h+.008,z0+(k+1)*h,rr-.16,rr+R(-.008,.012),max(9,int(TAU*rr/.42)),(k%2)*.5*.42/rr,TAU+(k%2)*.5*.42/rr,.008,.008),.022)
    cil(breu(),x,y,z0,z1-.03,max(r_topo,r)*0+min(r,r_topo)-.10,None,20)
def ameias(m,x,y,r,z,n=10):
    obj(m,lambda bm:b.anel(bm,x,y,z,z+.16,r-.20,r+.08,n*2,jit=.005),.02)
    for i in range(n):
        a=TAU*i/n;obj(m,lambda bm:b.anel(bm,x,y,z+.16,z+.42,r-.14,r+.08,1,a,a+TAU/n*.55,.006,0),.025)
def ameias_reta(m,x0,x1,y0,y1,z,eixo):
    cx(m,x0,x1,y0,y1,z,z+.14)
    a0,a1=(x0,x1) if eixo=='x' else (y0,y1);p=a0+.04
    while p+.2<a1:
        if eixo=='x':cx(m,p,p+.24,y1-.18,y1,z+.14,z+.40);cx(m,p,p+.24,y0,y0+.18,z+.14,z+.40)
        else:cx(m,x1-.18,x1,p,p+.24,z+.14,z+.40);cx(m,x0,x0+.18,p,p+.24,z+.14,z+.40)
        p+=.46
def bandeira(x,y,z0,h,larg=.55,alt=.34,mast=True):
    if mast:vara(mad(),(x,y,z0),(x,y,z0+h),.030,n=6);cil(ouro(),x,y,z0+h,z0+h+.10,.055,.004,8)
    d=V(-1,1,0).normalized();n=9
    vs=[]
    for i in range(n):
        t=i/(n-1);w=V(1,1,0).normalized()*(.07*math.sin(t*6.5)*t);p=V(x,y,z0+h-.02)+d*larg*t+w
        vs+=[p+V(0,0,-.03*t),p+V(0,0,-alt+.10*t*t)]
    poli(pano(),vs,[[2*i,2*i+2,2*i+3,2*i+1] for i in range(n-1)],True)
def estandarte(face,pos,u,z,w=.34,h=.8):
    P=lambda a,dz,d=.08:V(u+a,pos+d,z-dz) if face=='x' else V(pos+d,u+a,z-dz)
    vara(ouro(),P(-w/2-.05,0),P(w/2+.05,0),.025,n=6)
    poli(pano(),[P(-w/2,0),P(w/2,0),P(w/2,h),P(0,h-.14),P(-w/2,h)],[[0,1,2,3,4]])
    poli(ouro(),[P(0,h*.22,.10),P(w*.22,h*.42,.10),P(0,h*.62,.10),P(-w*.22,h*.42,.10)],[[0,1,2,3]])
def chamas(c,r,h,n=14):
    for i in range(n):
        a=R(0,TAU);d=R(0,r*.7);p=V(c[0]+d*math.cos(a),c[1]+d*math.sin(a),c[2])
        vara(fogo() if i%3 else brasa(),p,p+V(R(-.10,.10),R(-.10,.10),h*R(.45,1)),r*R(.2,.42),.004,n=7)
def saco(x,y,z=.09):
    m=cor('saco',(.34,.24,.10),.95,relevo=1);rocha(m,V(x,y,z+.14),.15,1.2,sem=int(x*40));cil(m,x,y,z+.28,z+.38,.05,.08,8)
def barril(x,y,z=.09):
    cil(mad2(),x,y,z,z+.18,.15,.18,12,True);cil(mad2(),x,y,z+.18,z+.36,.18,.15,12,True)
    for zz in (z+.05,z+.29):cil(ferro(),x,y,zz,zz+.035,.185,None,12)
def folhagem(c,rx,rz,n,cores,tam=.09,sem=3):
    random.seed(sem)
    ms=[cor('folha%d'%i,c_,.85,varia=.45,sujo=.3,relevo=0) for i,c_ in enumerate(cores)]
    bufs=[([],[]) for _ in ms]
    for i in range(n):
        while True:
            p=V(R(-1,1),R(-1,1),R(-1,1))
            if .35<p.length<=1:break
        q=V(c[0]+p.x*rx,c[1]+p.y*rx,c[2]+p.z*rz);k=0 if p.z<.05 else (1 if R(0,1)<.8 else 2)
        u=V(R(-1,1),R(-1,1),R(-.4,.4)).normalized();w=u.orthogonal().normalized();s=tam*R(.7,1.3)
        vs,fs=bufs[k];j=len(vs);vs+=[q+u*s,q+w*s*.55,q-u*s,q-w*s*.55];fs.append([j,j+1,j+2,j+3])
    for m,(vs,fs) in zip(ms,bufs):poli(m,vs,fs)

# ---------------------------------------------------------------- sedes
def pas(x,y,z,r,ang,face='y'):
    """Pás de moinho no plano voltado para a câmera (+X)."""
    c=V(x,y,z);vara(mad(),c+V(-.35,0,0),c+V(.12,0,0),.09)
    for i in range(4):
        a=ang+TAU*i/4;d=V(0,math.cos(a),math.sin(a));l=V(0,-d.z,d.y)
        vara(mad(),c+V(.08,0,0),c+d*r+V(.08,0,0),.045,.03)
        for k in range(8):
            t=.24+.095*k;vara(mad2(),c+d*r*t+V(.09,0,0),c+d*r*t+l*.34+V(.09,0,0),.016,n=5)
        vara(mad2(),c+d*r*.24+l*.34+V(.09,0,0),c+d*r*.92+l*.34+V(.09,0,0),.018,n=5)
        poli(cor('lona',(.62,.52,.30),.95),[c+d*r*.28+l*.03+V(.07,0,0),c+d*r*.90+l*.03+V(.07,0,0),c+d*r*.90+l*.31+V(.07,0,0),c+d*r*.28+l*.31+V(.07,0,0)],[[0,1,2,3]])
    cil(ouro(),x+.12,y,z-.07,z+.07,.07,None,10)
def moinho(x,y,r,h,m,telh,ang,braco):
    torre(m,x,y,r,.08,h,r*.74)
    cil(mad(),x,y,h,h+.12,r*.86,None,20)
    cone(telh,x,y,h+.10,r*1.02,r*1.25)
    cil(ouro(),x,y,h+r*1.3,h+r*1.3+.28,.05,.004,8)
    vao('y',x+r*.99,y,.09,.44,.72);vao('y',x+r*.88,y,h*.56,.24,.34)
    pas(x+r*.95,y,h-.02,braco,ang)
def trigo(x0,x1,y0,y1,n):
    m=cor('trigo',(.62,.40,.06),.95,varia=.55,sujo=.2)
    for i in range(n):
        x,y=R(x0,x1),R(y0,y1);d=V(R(-.05,.05),R(-.05,.05),R(.26,.40))
        vara(m,(x,y,.08),V(x,y,.08)+d,.010,n=4);vara(m,V(x,y,.08)+d,V(x,y,.08)+d*1.3,.028,.004,n=5)

def marco_1():
    chao(3.0,sem=1);random.seed(11)
    moinho(-.3,-.3,1.15,3.0,clara(),palha(),.35,2.0)
    trigo(.9,2.3,-1.9,-.6,380);trigo(-1.9,-.2,1.2,2.2,380)
    paredes(pedra(),-2.1,-1.1,-1.3,.2,.08,.95);telhado(palha(),-2.25,-.95,-1.45,.35,.95,.7,'y')
    for x,y in ((1.3,.5),(1.62,.72),(1.25,.9),(1.55,.3)):saco(x,y)
    barril(.9,1.3);bandeira(1.9,1.5,.09,1.5)
def marco_2():
    chao(3.0,sem=2);random.seed(12)
    paredes(pedra(),-1.8,.5,-1.6,1.0,.08,1.65)
    telhado(ardosia(),-1.98,.68,-1.78,1.18,1.65,1.15,'y',10)
    vao('y',.5,-.3,.10,1.15,1.35,fogo(2.2,'forno',(1,.22,.02)));vao('y',.5,-.3,.10,.66,.62,brasa())
    vao('x',1.0,-.4,.6,.34,.5,fogo(2,'forno'))
    for x,y,h in ((-1.45,-1.25,3.9),(-.65,-1.4,3.2)):
        paredes(escura(),x-.34,x+.34,y-.34,y+.34,.08,h,.22,.34);cx(clara(),x-.44,x+.44,y-.44,y+.44,h,h+.14);cil(breu(),x,y,h+.14,h+.16,.26)
    cx(mad(),1.2,1.5,.2,.5,.08,.42);cx(ferro(),1.14,1.58,.12,.62,.42,.56,chanfro=.04);vara(ferro(),(1.36,.62,.49),(1.36,.90,.49),.07,.012)
    vara(mad2(),(1.3,.3,.56),(1.62,.55,.62),.025);cx(ferro(),1.56,1.70,.50,.62,.58,.68)
    for i in range(34):rocha(cor('carvao',(.018,.016,.018),.5),V(R(1.0,1.9),R(-1.5,-.8),.12+R(0,.22)),R(.08,.14),sem=i)
    for x,y in ((-.2,1.7),(.25,1.55),(1.7,1.0)):barril(x,y)
    estandarte('y',.5,-1.25,1.5);estandarte('y',.5,.68,1.5)
def marco_3():
    chao(2.6,sem=3,m=cor('cinzas',(.11,.095,.085),1,varia=.4,relevo=1));random.seed(13)
    for i in range(30):
        a=R(0,TAU);d=R(1.15,2.0);rocha(escura(),V(d*math.cos(a),d*math.sin(a),.1),R(.14,.42),sem=i)
    torre(escura(),0,0,1.25,.08,1.1,1.12);ameias(escura(),0,0,1.18,1.1,10)
    torre(escura(),0,0,.82,1.1,4.6,.58)
    for z,a in ((1.9,0),(3.0,0),(3.9,0)):
        r=.82-(z-1.1)*.069;vao('y',r*.99,0,z,.22,.40,fogo(2,'forno'));vao('x',r*.99,0,z-.5,.20,.36)
    cil(mad(),0,0,4.6,4.72,.82);ameias(clara(),0,0,.78,4.72,9)
    cil(ferro(),0,0,4.9,5.1,.30,.52,14);chamas((0,0,5.08),.55,1.35,26)
    for i in range(4):
        a=TAU*i/4+.78;vara(ferro(),(.62*math.cos(a),.62*math.sin(a),5.0),(.55*math.cos(a),.55*math.sin(a),6.0),.035,n=6)
    cone(ardosia(),0,0,5.98,.74,.62,6)
    vao('y',1.24,0,.10,.46,.70);estandarte('x',1.20,-.1,1.0,.30,.62)
    l=bpy.data.lights.new('f','POINT');l.energy=90;l.color=(1,.45,.12);o=bpy.data.objects.new('f',l);bpy.context.scene.collection.objects.link(o);o.location=(.7,.7,5.4)
def marco_4():
    chao(1.5,3.5,sem=4);random.seed(14);m=rubra()
    for y0,y1 in ((-3.0,-1.35),(1.35,3.0)):
        paredes(m,-.45,.35,y0,y1,.08,1.7);ameias_reta(m,-.50,.42,y0,y1,1.7,'y')
    for y in (-1.15,1.15):
        paredes(m,-.75,.65,y-.55,y+.55,.08,2.7);ameias_reta(m,-.82,.72,y-.62,y+.62,2.7,'y')
        cone(telha(),-.05,y,2.86,.72,1.15);bandeira(-.05,y,3.9,.75)
        vao('y',.65,y,1.5,.18,.46);estandarte('y',.67,y,1.25,.40,.85)
    paredes(m,-.55,.45,-.6,.6,1.55,2.2);ameias_reta(m,-.62,.52,-.62,.62,2.2,'y')
    cx(m,-.55,.30,-.62,.62,.08,1.55,0)
    vao('y',.42,0,.09,1.05,1.40,mad())
    for y in (-.36,-.18,0,.18,.36):vara(ferro(),(.50,y,.1),(.50,y,1.32-abs(y)*.5),.028,n=6)
    for z in (.45,.85):vara(ferro(),(.50,-.5,z),(.50,.5,z),.028,n=6)
    for y in (-2.9,2.9):paredes(m,-.6,.5,y-.3,y+.3,.08,2.05);ameias_reta(m,-.66,.56,y-.36,y+.36,2.05,'y')
    barril(.9,1.9);barril(1.1,2.15)
def marco_5():
    chao(2.6,3.4,sem=5);random.seed(15)
    moinho(-.7,-1.55,.82,2.5,clara(),telha(),.55,1.55)
    moinho(-.1,1.45,.92,3.1,pedra(),ardosia(),1.0,1.75)
    paredes(pedra(),-1.6,-.8,-.4,.5,.08,.85);telhado(telha(),-1.75,-.65,-.55,.65,.85,.6,'x')
    trigo(.9,1.9,-.8,.4,240)
    for x,y in ((1.2,.9),(1.45,1.1),(.9,-1.4)):saco(x,y)
    for y in [i*.42 for i in range(-6,7)]:vara(mad2(),(2.1,y,.08),(2.1,y,.45),.035,n=6)
    vara(mad2(),(2.1,-2.5,.36),(2.1,2.5,.36),.025,n=6)
def rei(x,y,z,s,gesto):
    """Estátua de bronze: manto, couraça, cabeça, coroa e insígnia."""
    br=bronze();d=V(1,1,0).normalized();l=V(-1,1,0).normalized();P=lambda f,e,h:V(x,y,z)+(d*f+l*e+V(0,0,h))*s
    o,bm=b.malha('m',br);n=28;vs=[]
    for h,r,back in ((0,.42,.10),(.5,.32,.06),(1.0,.24,.02),(1.45,.30,0),(1.62,.19,0),(1.70,.09,0)):
        anel=[bm.verts.new(P(math.cos(TAU*i/n)*r*.72*(1+.07*math.sin(i*2.2))-back,math.sin(TAU*i/n)*r*(1+.07*math.sin(i*2.2)),h)) for i in range(n)]
        vs.append(anel)
    for i in range(len(vs)-1):
        for k in range(n):bm.faces.new((vs[i][k],vs[i][(k+1)%n],vs[i+1][(k+1)%n],vs[i+1][k]))
    b.fim(o,bm,0,True)
    rocha(br,P(0,0,1.90),.17*s,1.15);rocha(br,P(.09,0,1.80),.12*s,1.2)
    cil(ouro(),*P(0,0,0).xy,z+2.04*s,z+2.13*s,.155*s,None,14)
    for i in range(7):
        a=TAU*i/7;c=V(x,y,z+2.12*s)+V(math.cos(a),math.sin(a),0)*.145*s;vara(ouro(),c,c+V(0,0,.13*s),.032*s,.003,n=6)
    for e in (1,-1):rocha(br,P(0,e*.30,1.48),.15*s,.8)
    if gesto==0:      # espada apoiada à frente
        for e in (1,-1):vara(br,P(0,e*.30,1.46),P(.34,e*.05,1.08),.085*s,.055*s)
        vara(ouro(),P(.38,0,1.15),P(.38,0,.04),.040*s,.012*s,n=6);vara(ouro(),P(.38,-.18,1.02),P(.38,.18,1.02),.035*s,n=6)
    elif gesto==1:    # cetro erguido e escudo
        vara(br,P(0,.30,1.46),P(.20,.52,1.55),.085*s,.055*s);vara(ouro(),P(.20,.52,1.0),P(.20,.52,2.35),.028*s,n=6);rocha(ouro(),P(.20,.52,2.40),.08*s,1)
        vara(br,P(0,-.30,1.46),P(.22,-.36,1.02),.085*s,.055*s);vara(br,P(.27,-.36,1.10),P(.35,-.36,1.10),.27*s,n=14)
    else:             # mão no peito, lança
        vara(br,P(0,.30,1.46),P(.32,.04,1.28),.085*s,.055*s)
        vara(br,P(0,-.30,1.46),P(.18,-.50,1.20),.085*s,.055*s);vara(br,P(.18,-.50,0),P(.18,-.50,2.45),.030*s,n=6);vara(ouro(),P(.18,-.50,2.45),P(.18,-.50,2.75),.075*s,.003,n=8)
def marco_6():
    chao(2.9,sem=6);random.seed(16)
    obj(clara(),lambda bm:[b.anel(bm,0,0,.08,.20,.02,2.45,34),b.anel(bm,0,0,.20,.30,.02,2.0,28)],.02)
    cil(pedra(),0,0,.08,.19,2.4,None,40);cil(pedra(),0,0,.2,.29,1.95,None,36)
    for x,y,h,g in ((.62,-1.12,1.15,1),(-.75,-.75,1.65,0),(-1.12,.62,1.15,2)):
        cx(clara(),x-.55,x+.55,y-.55,y+.55,.28,.44);paredes(pedra(),x-.42,x+.42,y-.42,y+.42,.44,h,.24,.42);cx(clara(),x-.52,x+.52,y-.52,y+.52,h,h+.14)
        estandarte('x' if g==2 else 'y',(y if g==2 else x)+.43,x if g==2 else y,h-.04,.30,h-.6)
        rei(x,y,h+.14,1.18 if g==0 else 1.0,g)
    cil(ferro(),.75,.75,.29,.72,.10,.07,10);cil(ferro(),.75,.75,.72,.90,.16,.30,12);chamas((.75,.75,.88),.24,.62,14)
    for x,y in ((1.9,-.7),(-.7,1.9)):bandeira(x,y,.2,1.7)
def marco_7():
    chao(3.0,sem=7,tufos=150,m=cor('relva',(.095,.115,.030),1,varia=.45,relevo=1));random.seed(17)
    tr=cor('casca',(.085,.055,.030),.98,varia=.45,relevo=1.2)
    def galho(pts,rs):
        for i in range(len(pts)-1):vara(tr,pts[i],pts[i+1],rs[i],rs[i+1],n=12);rocha(tr,Vector(pts[i+1]),rs[i+1]*.98,1)
    for i in range(7):
        a=TAU*i/7;galho([(.35*math.cos(a),.35*math.sin(a),.9),(.85*math.cos(a+.2),.85*math.sin(a+.2),.30),(1.75*math.cos(a+.1),1.75*math.sin(a+.1),.08)],[.34,.22,.05])
    for i in range(5):
        a=i*1.3;galho([(.28*math.cos(a),.28*math.sin(a),.1),(.20*math.cos(a+1),.20*math.sin(a+1),1.4),(.30*math.cos(a+2),.30*math.sin(a+2),2.3)],[.40,.30,.24])
    cil(tr,0,0,.08,2.2,.66,.46,20)
    copas=[(0,0,4.3,1.75,1.1),(1.25,-.9,3.45,1.05,.72),(-.95,1.25,3.45,1.05,.72),(-1.2,-.9,3.8,1.1,.8),(.75,1.0,3.75,1.1,.8),(.2,-.2,5.2,1.1,.75),(1.1,.5,3.0,.7,.5)]
    for x,y,z,r,h in copas:galho([(0,0,2.0),(x*.45,y*.45,z-.9),(x*.85,y*.85,z-.25)],[.28,.17,.07])
    for i,(x,y,z,r,h) in enumerate(copas):
        folhagem((x,y,z),r,h,int(1500*r*r),[(.045,.085,.014),(.11,.19,.025),(.27,.23,.030)],.095,sem=30+i)
    vao('y',.72,.05,.14,.44,.80,fogo(1.6,'lume',(1,.55,.12)))
    for x,y in ((1.55,-.1),(-.1,1.55),(1.4,1.2)):
        cil(clara(),x,y,.08,.55,.09,.07,8);cx(fogo(3,'lanterna',(1,.6,.15)),x-.08,x+.08,y-.08,y+.08,.55,.70);cil(ardosia(),x,y,.70,.86,.17,.01,8)
    for i in range(9):
        a=TAU*i/9+.2;rocha(clara(),V(2.3*math.cos(a),2.3*math.sin(a),.24),.17,1.7,sem=i)
def marco_8():
    chao(3.0,sem=8);random.seed(18)
    for k,(r,z) in enumerate(((2.55,.08),(2.15,.28),(1.75,.48))):
        cil(clara() if k%2 else pedra(),0,0,z,z+.19,r-.1,None,8);obj(clara(),lambda bm:b.anel(bm,0,0,z,z+.20,r-.22,r,24),.022)
    def coluna(a,h,quebrada=False):
        x,y=1.45*math.cos(a),1.45*math.sin(a)
        cx(clara(),x-.19,x+.19,y-.19,y+.19,.67,.80);cil(clara(),x,y,.80,h,.135,.11,10)
        if not quebrada:cx(clara(),x-.19,x+.19,y-.19,y+.19,h,h+.14)
    ang=[TAU*i/8+.39 for i in range(8)]
    for a in ang:coluna(a,2.25)
    obj(clara(),lambda bm:b.anel(bm,0,0,2.39,2.62,1.28,1.64,20,math.radians(95),math.radians(355)),.025)
    cil(pedra(),0,0,.67,1.05,.55,.45,12);cil(clara(),0,0,1.05,1.18,.62,None,12)
    c=V(0,0,2.45);d=V(1,1,0).normalized();l=V(-1,1,0).normalized()
    vara(clara(),(0,0,1.18),(0,0,1.9),.10,.06)
    vara(ouro(),c-d*.06,c+d*.06,.56,n=32);vara(brasa(),c+d*.05,c+d*.08,.26,n=24)
    for i in range(16):
        a=TAU*i/16;u=l*math.cos(a)+V(0,0,math.sin(a));vara(ouro(),c+u*.55,c+u*(1.05 if i%2==0 else .82),.075,.003,n=4)
    for x,y in ((2.0,.55),(.55,2.0)):
        cil(clara(),x,y,.28,.90,.11,.09,8);cil(ouro(),x,y,.90,1.04,.11,.23,10);chamas((x,y,1.02),.19,.48,10)
    for x,y in ((1.9,-1.4),(-1.4,1.9)):bandeira(x,y,.08,2.1)
def corvo(p,a,voa=True):
    m=cor('corvo',(.008,.008,.012),.5,sujo=0);p=Vector(p);d=V(math.cos(a),math.sin(a),0);l=V(-d.y,d.x,0)
    vara(m,p-d*.11,p+d*.10,.055,.04,n=8);rocha(m,p+d*.13+V(0,0,.03),.045,1);vara(m,p+d*.16+V(0,0,.03),p+d*.25+V(0,0,.01),.018,.002,n=5)
    poli(m,[p-d*.10,p-d*.28+l*.07,p-d*.28-l*.07],[[0,1,2]])
    if voa:
        for s in (1,-1):poli(m,[p+d*.07,p+l*s*.26+V(0,0,.14),p+l*s*.44+V(0,0,.05)-d*.10,p-d*.08],[[0,1,2,3]])
def marco_9():
    chao(2.5,sem=9,m=cor('turfa',(.095,.075,.050),1,varia=.4,relevo=1));random.seed(19)
    torre(escura(),0,0,.98,.08,4.2,.80);cil(clara(),0,0,4.2,4.34,1.02,None,20);ameias(escura(),0,0,1.0,4.34,11)
    torre(escura(),0,0,.62,4.34,5.2,.62);cone(ardosia(),0,0,5.2,.88,1.9,13);vara(ferro(),(0,0,7.0),(0,0,7.55),.025,n=6)
    for z in (1.5,2.75,3.6):
        r=.98-(z-.08)*.043;vao('y',r*.99,-.05,z,.20,.46,fogo(1.3,'lume',(1,.5,.1)) if z==2.75 else None);vao('x',r*.99,.1,z-.6,.18,.42)
    vao('y',.97,0,.10,.48,.82);vao('x',.62,0,4.55,.2,.38)
    paredes(escura(),.1,1.0,-1.6,-.75,.08,1.15);telhado(ardosia(),.0,1.15,-1.72,-.62,1.15,.62,'x',7)
    tr=cor('seco',(.070,.050,.035),1,relevo=1)
    base=V(-.7,1.6,.08);vara(tr,base,base+V(.1,.0,1.2),.14,.09)
    for d in (V(.6,.3,1.9),V(-.5,.2,2.2),V(.0,.7,1.6),V(.2,-.3,2.4)):
        m_=base+V(.1,0,1.1);vara(tr,m_,base+d,.07,.012)
        vara(tr,m_.lerp(base+d,.6),base+d+V(.3,-.2,-.1),.03,.006)
    corvo(base+V(-.5,.2,2.25),.8,False);corvo(base+V(.6,.3,1.95),2.2,False);corvo((1.0,.5,4.95),1.0,False)
    for p,a in (((1.5,-.9,5.6),2.4),((-1.1,1.4,6.1),.6),((.9,1.3,6.7),-.6),((1.7,-.2,4.0),1.4),((-1.5,.3,5.0),3.0),((.2,-1.4,6.6),.2)):corvo(p,a)
    bandeira(1.45,.9,.08,1.6)

# ---------------------------------------------------------------- paragens
def paragem_torre():
    chao(1.35,sem=21,pedras=22,tufos=34);random.seed(31)
    torre(pedra(),0,0,.66,.08,2.3,.58);cil(mad(),0,0,2.3,2.44,.82,None,16)
    for i in range(6):
        a=TAU*i/6+.3;vara(mad(),(.68*math.cos(a),.68*math.sin(a),2.42),(.68*math.cos(a),.68*math.sin(a),2.98),.045,n=6)
    cone(telha(),0,0,2.96,.94,.90,8);vao('y',.64,0,.10,.34,.60);vao('x',.62,0,1.35,.18,.36);bandeira(0,0,3.8,.62,.45,.26);barril(.6,.75)
def paragem_arco():
    chao(1.0,1.6,sem=22,pedras=24,tufos=34);random.seed(32);m=pedra()
    for y in (-.85,.85):
        paredes(m,-.28,.28,y-.27,y+.27,.08,1.55,.23,.36);cx(clara(),-.34,.34,y-.33,y+.33,1.45,1.60)
    for i in range(11):
        a0=math.pi*i/11+.012;a1=math.pi*(i+1)/11-.012
        if i in (3,):pass
        vs=[V(x,r*math.cos(a),1.60+r*math.sin(a)*.82) for x in (-.27,.29) for r,a in ((.60,a0),(1.10,a0),(1.10,a1),(.60,a1))]
        poli(clara() if i==5 else m,vs,[[4,5,6,7],[1,2,6,5],[0,4,7,3],[0,1,5,4],[3,7,6,2]])
    for i in range(12):rocha(m,V(R(.4,.9),R(-1.3,1.3),.13),R(.07,.16),sem=i)
    estandarte('y',.29,0,2.22,.26,.55)
def paragem_obelisco():
    chao(1.25,sem=23,pedras=20,tufos=34);random.seed(33)
    cx(pedra(),-.62,.62,-.62,.62,.08,.26);cx(clara(),-.46,.46,-.46,.46,.26,.44);paredes(clara(),-.30,.30,-.30,.30,.44,.86,.21,.3)
    cx(pedra(),-.24,.24,-.24,.24,.86,2.75,0,.42);cx(ouro(),-.14,.14,-.14,.14,2.75,3.05,0,.96)
    for z in (1.25,1.55,1.85):
        r=.24*(1-.42*(z-.86)/1.89);cx(bronze(),r-.01,r+.015,-.07,.07,z,z+.13);cx(bronze(),-.07,.07,r-.01,r+.015,z,z+.13)
    for i in range(6):
        a=TAU*i/6+.5;x,y=.95*math.cos(a),.95*math.sin(a);cil(pedra(),x,y,.08,.34,.09,.07,8)
def paragem_pedras():
    chao(1.55,sem=24,pedras=16,tufos=70,m=cor('relva',(.095,.115,.030),1,varia=.45,relevo=1));random.seed(34)
    m=b.pedra(.6,'menir')
    pos=[(1.12*math.cos(TAU*i/7+.2),1.12*math.sin(TAU*i/7+.2),R(.85,1.35)) for i in range(7)]
    for i,(x,y,h) in enumerate(pos):
        if i==1:rocha(m,V(x,y,.18),.36,.45,sem=i);continue
        cx(m,x-.20,x+.20,y-.15,y+.15,.06,h,.05,.28,chanfro=.07)
    a,c=pos[3],pos[4];z=max(a[2],c[2]);vara(m,(a[0],a[1],a[2]+.08),(c[0],c[1],c[2]+.08),.13,n=6)
    cil(m,0,0,.09,.30,.42,.36,9);rocha(cor('runa',(.25,.55,.60),.7),V(0,0,.34),.10,.4)
def paragem_ruina():
    chao(1.6,sem=25,pedras=36,tufos=60);random.seed(35);m=pedra()
    def muro(eixo,face,a0,a1,h):
        obj(m,lambda bm:b.bloco_muro(bm,eixo,face,a0,a1,.08,h,.23,.42,.30,furo=lambda u,z:z>.08+(h-.08)*(1-.75*((u-a0)/(a1-a0)))+R(-.12,.12)),.025)
    muro('x',-.65,-1.0,.75,1.9);muro('y',-.7,-.95,1.0,1.55)
    vao('x',-.65,-.55,.55,.24,.46)
    for x,y,h in ((.55,.15,1.35),(.15,.75,.62)):
        cx(clara(),x-.18,x+.18,y-.18,y+.18,.08,.2);cil(clara(),x,y,.2,h,.13,.12,10)
    vara(clara(),(.75,-.35,.19),(1.15,.45,.19),.12)
    for i in range(22):
        x,y=R(-.5,1.1),R(-.4,1.1);cx(m,x,x+R(.1,.28),y,y+R(.1,.22),.08,.08+R(.06,.15),.02)
    folhagem((-.75,-.6,1.55),.35,.28,260,[(.045,.085,.014),(.11,.19,.025),(.2,.2,.03)],.07,sem=40)

# ---------------------------------------------------------------- render
if __name__=='__main__':
    tmp=sys.argv[1];os.makedirs(tmp,exist_ok=True);b.SAIDA=tmp
    for n in sys.argv[2:]:
        b.limpar();sc=bpy.context.scene;sc.render.threads_mode='FIXED';sc.render.threads=2;sc.cycles.use_adaptive_sampling=True
        random.seed(5);globals()[n]()
        sede=n in SEDES
        b.quadro(n,-260 if sede else -140,-430 if sede else -230,260 if sede else 140,170 if sede else 100,2 if sede else 1.7,40)
        print('FEITO',n,flush=True)

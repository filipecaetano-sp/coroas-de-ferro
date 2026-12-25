# Ícones das seis peças de equipamento da Ferraria.
from interface import *
ACO=lambda:mat('acoP',(.50,.53,.57),None,varia=.03,relevo=.12,sujo=.6,metal=.9,rug=.3)
def loft(bm,secs,n=28,tampa=(True,True)):
    """Seções (cx,cy,z,rx,ry,expoente): superelipses empilhadas."""
    R=[]
    for (cx,cy,z,rx,ry,e) in secs:
        l=[]
        for i in range(n):
            a=6.283*i/n;c,s=math.cos(a),math.sin(a);l.append(bm.verts.new((cx+rx*math.copysign(abs(c)**(2/e),c),cy+ry*math.copysign(abs(s)**(2/e),s),z)))
        R.append(l)
    for a,b in zip(R,R[1:]):
        for i in range(n):bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
    if tampa[0]:bm.faces.new(R[0][::-1])
    if tampa[1]:bm.faces.new(R[-1])
def peca(f,nome,*q):limpar();random.seed(6);ambiente_metal();f();icone(nome,*q)
def lisa(o,bm,seg=2):cob(bm);fim(o,bm,.01,suave=True,seg=seg);m=o.modifiers.new('s','SUBSURF');m.levels=m.render_levels=1
def espada():
    # lâmina inclinada para a câmera, em pé, girada no plano da tela
    t=.62;u=Vector((-math.sin(t)*-.707,math.sin(t)*-.707*-1*-1,math.cos(t)));r=Vector((-.707,.707,0));u=(r*math.sin(t)+Vector((0,0,1))*math.cos(t)).normalized();p=(r*math.cos(t)-Vector((0,0,1))*math.sin(t)).normalized();f=Vector((.707,.707,0));o0=Vector((0,0,.9))
    def q(a,w,d):return o0+u*a+p*w+f*d
    o,bm=malha('l',ACO())
    pf=[(-.35,.105),(.55,.09),(.86,.055),(1.02,0)];
    for s in (-1,1):
        for (a0,w0),(a1,w1) in zip(pf,pf[1:]):
            v=[bm.verts.new(q(a0,0,.05)),bm.verts.new(q(a0,s*w0,0)),bm.verts.new(q(a1,s*w1,0)),bm.verts.new(q(a1,0,.05 if w1 else 0))];bm.faces.new(v)
    bm2=bm;cob(bm);fim(o,bm,0)
    def barra(b,a0,a1,w,d):
        v=[b.verts.new(q(a,s*w,e)) for a in (a0,a1) for s in (-1,1) for e in (-d,d)]
        for i in ((0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(1,5,7,3),(0,2,6,4)):b.faces.new([v[k] for k in i])
    o,bm=malha('g',OURO());barra(bm,-.42,-.34,.34,.05);barra(bm,-.44,-.32,.07,.075)
    for s in (-1,1):c=q(-.38,s*.35,0);cil(bm,c.x,c.y,c.z-.06,c.z+.06,.05,.05,12)
    c=q(-.86,0,0);cil(bm,c.x,c.y,c.z-.085,c.z,.04,.095,14);cil(bm,c.x,c.y,c.z,c.z+.085,.095,.04,14);cob(bm);fim(o,bm,.012)
    o,bm=malha('c',mat('cab',(.10,.03,.02),None,relevo=.6));barra(bm,-.8,-.42,.045,.045);cob(bm);fim(o,bm,.02)
    o,bm=malha('r',mat('rubi',(.6,.01,.02),None,varia=0,relevo=0,sujo=0,rug=.05));c=q(-.38,0,.085);cil(bm,c.x,c.y,c.z-.04,c.z+.04,.035,.035,12);fim(o,bm,.01)
def elmo():
    o,bm=malha('e',ACO());loft(bm,[(0,0,.0,.44,.40,2.2),(0,0,.12,.45,.41,2.2),(0,0,.45,.44,.40,2.2),(0,0,.72,.40,.37,2),(0,0,.92,.27,.25,2),(0,0,1.0,.09,.08,2)]);lisa(o,bm)
    o,bm=malha('v',mat('vis',(.01,.01,.01),None,varia=0,relevo=0,sujo=0));
    for a in (-.42,.42):
        c=.785+a;x,y=.445*math.cos(c),.41*math.sin(c);t=(-math.sin(c),math.cos(c));v=[bm.verts.new((x*1.02+t[0]*s,y*1.02+t[1]*s,z)) for s,z in ((-.13,.52),(.13,.52),(.13,.585),(-.13,.585))];bm.faces.new(v)
    for k in range(3):
        for a in (-.34,-.18,.18,.34):c=.785+a;caixa(bm,.448*math.cos(c)-.012,.448*math.cos(c)+.02,.408*math.sin(c)-.012,.408*math.sin(c)+.02,.14+.1*k,.18+.1*k)
    cob(bm);fim(o,bm,0)
    o,bm=malha('o',OURO());n=30
    for i in range(n):  # crista dourada vertical e faixa dos olhos
        a0,a1=.785-1.35+2.7*i/n,.785-1.35+2.7*(i+1)/n
        for z0,z1,r in ((.43,.5,1.045),(.605,.665,1.045)):v=[bm.verts.new((.445*r*math.cos(a),.405*r*math.sin(a),z)) for a,z in ((a0,z0),(a1,z0),(a1,z1),(a0,z1))];bm.faces.new(v)
    for k in range(10):
        z0,z1=.05+.085*k,.05+.085*(k+1);R=lambda z:(1.05 if z<.7 else 1.05*math.sqrt(max(.05,1-((z-.7)/.36)**2)));c=.785;t=(-math.sin(c)*.035,math.cos(c)*.035);v=[bm.verts.new((.445*R(z)*math.cos(c)+t[0]*s,.41*R(z)*math.sin(c)+t[1]*s,z)) for z,s in ((z0,-1),(z0,1),(z1,1),(z1,-1))];bm.faces.new(v)
    cil(bm,0,0,.97,1.08,.06,.04,12);cob(bm);fim(o,bm,.004);s=o.modifiers.new('s','SOLIDIFY');s.thickness=.025
    o,bm=malha('p',VER())
    for i in range(34):
        f=i/33;a=-2.356;x,y=.02+.55*f**1.4*math.cos(a),.02+.55*f**1.4*math.sin(a);z=1.12+.30*math.sin(f*2.6);r=.10*(1-.5*f);cil(bm,x+random.uniform(-.02,.02),y+random.uniform(-.02,.02),z-r,z+r*1.2,r,.01,7)
    cob(bm);fim(o,bm,0)
def peitoral():
    o,bm=malha('e',ACO());loft(bm,[(0,0,.0,.24,.42,2.3),(0,0,.1,.22,.39,2.3),(.02,.02,.3,.25,.42,2.3),(.05,.05,.6,.31,.5,2.2),(.03,.03,.85,.27,.52,2.3),(0,0,1.02,.18,.40,2.2),(0,0,1.08,.13,.2,2)]);[v.co.__init__(v.co) for v in []];lisa(o,bm);o.rotation_euler=(0,0,.785)
    o2,bm=malha('b',ACO())
    for s in (-1,1):
        for k in range(3):loft(bm,[(0,s*(.50+.045*k),.92-.13*k,.20-.01*k,.15,2),(0,s*(.52+.045*k),.82-.13*k,.23-.01*k,.17,2)],20)
    lisa(o2,bm,1);o2.rotation_euler=(0,0,.785)
    o3,bm=malha('o',OURO());loft(bm,[(0,0,1.05,.16,.24,2),(0,0,1.12,.17,.25,2)],24);loft(bm,[(0,0,.07,.235,.41,2.3),(0,0,.12,.235,.41,2.3)],28)
    q=.2;pts=[(0,.24),(.06,.08),(.2,.1),(.09,0),(.13,-.16),(0,-.07),(-.13,-.16),(-.09,0),(-.2,.1),(-.06,.08)];v=[bm.verts.new((.375,a,.6+z)) for a,z in pts];c=bm.verts.new((.43,0,.6))
    for i in range(10):bm.faces.new((v[i],v[(i+1)%10],c))
    cob(bm);fim(o3,bm,.004);o3.rotation_euler=(0,0,.785)
    o4,bm=malha('c',mat('cin',(.12,.05,.02),None));loft(bm,[(0,0,.0,.245,.425,2.3),(0,0,.075,.245,.425,2.3)],28);lisa(o4,bm,1);o4.rotation_euler=(0,0,.785)
def perna(bm,bo,y,alto=True):
    loft(bm,[(0,y,.02,.13,.12,2),(0,y,.3,.16,.15,2),(-.01,y,.5,.15,.14,2),(0,y,.62,.14,.14,2)],20)
    if alto:loft(bm,[(0,y,.72,.16,.155,2),(0,y,.95,.19,.18,2),(-.01,y,1.18,.2,.19,2)],20)
    loft(bo,[(.02,y,.6,.165,.15,2),(.06,y,.67,.2,.165,2),(.02,y,.75,.165,.155,2)],20)
def calcas():
    o,bm=malha('e',ACO());o2,b2=malha('o',OURO())
    for y in (-.22,.22):perna(bm,b2,y)
    lisa(o,bm);lisa(o2,b2,1)
    o3,bm=malha('c',mat('cin',(.13,.055,.022),None,relevo=.5));loft(bm,[(-.01,0,1.13,.23,.43,2.6),(-.01,0,1.3,.24,.42,2.6)],30);lisa(o3,bm,1);o4,bm=malha('f',OURO());caixa(bm,.215,.26,-.07,.07,1.16,1.28);fim(o4,bm,.012)
    for x in (o,o2,o3,o4):x.rotation_euler=(0,0,.785)
def botas():
    o,bm=malha('e',ACO());o2,b2=malha('o',OURO());o3,b3=malha('s',mat('sola',(.05,.025,.015),None))
    for y,dx in ((-.26,0),(.26,.1)):
        loft(bm,[(dx,y,.16,.15,.13,2),(dx,y,.4,.16,.14,2),(dx,y,.72,.2,.18,2)],20);loft(b2,[(dx,y,.72,.215,.195,2),(dx,y,.8,.215,.195,2)],20)
        for k in range(5):
            x0=dx-.02+.105*k;loft(bm,[(x0+.06,y,.04,.12,.145-.012*k,2.3),(x0+.055,y,.2-.026*k,.10,.12-.012*k,2)],18)
        loft(b3,[(dx+.2,y,0,.38,.15,2.6),(dx+.2,y,.05,.38,.15,2.6)],24);cil(b2,dx+.0,y+.15,.16,.2,.03,.03,8)
    lisa(o,bm,1);lisa(o2,b2,1);cob(b3);fim(o3,b3,.01)
    for x in (o,o2,o3):x.rotation_euler=(0,0,.785)
def amuleto():
    o,bm=malha('o',OURO());R=.40
    n=40
    def toro(b,c,Rg,r,eixo):
        A=[]
        for i in range(n):
            t=6.283*i/n;l=[]
            for j in range(10):
                s=6.283*j/10;q=Rg+r*math.cos(s);a,z=q*math.cos(t),q*math.sin(t);d=r*math.sin(s);l.append(b.verts.new((c[0]-a*.707+d*.707,c[1]+a*.707+d*.707,c[2]+z)))
            A.append(l)
        for i in range(n):
            for j in range(10):b.faces.new((A[i][j],A[(i+1)%n][j],A[(i+1)%n][(j+1)%10],A[i][(j+1)%10]))
    toro(bm,(0,0,.55),.36,.055,0);toro(bm,(0,0,.55),.24,.03,0);toro(bm,(0,0,.99),.075,.022,0)
    for k in range(8):
        a=6.283*k/8+.39;x,z=.36*math.cos(a),.36*math.sin(a);cil(bm,-x*.707+.03,x*.707+.03,.55+z-.05,.55+z+.05,.045,.045,8)
    for k in range(13):  # corrente
        for s in (-1,1):f=k/12;a=s*(.08+.42*math.sin(f*1.5));toro(bm,(-a*.707,a*.707,1.06+.62*f),.04,.012,0) if k%2 else None;cil(bm,-a*.707,a*.707,1.03+.62*f,1.09+.62*f,.018,.018,6)
    cob(bm);fim(o,bm,0,suave=True)
    m=bpy.data.materials.new('saf');b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.01,.10,.62,1);b.inputs['Roughness'].default_value=.05;b.inputs['Transmission Weight'].default_value=.35;b.inputs['Emission Color'].default_value=(.02,.15,.8,1);b.inputs['Emission Strength'].default_value=.5
    o,bm=malha('g',m);N=8;f=Vector((.707,.707,0));r=Vector((-.707,.707,0));A=[]
    for rr,d in ((.205,0),(.19,.05),(.10,.10)):A.append([bm.verts.new(Vector((0,0,.55))+r*rr*math.cos(6.283*i/N+.39)+Vector((0,0,1))*rr*math.sin(6.283*i/N+.39)+f*d) for i in range(N)])
    for a,b2 in zip(A,A[1:]):
        for i in range(N):bm.faces.new((a[i],a[(i+1)%N],b2[(i+1)%N],b2[i]))
    bm.faces.new(A[-1]);cob(bm);fim(o,bm,0)
if __name__=='__main__':
    peca(espada,'gear_0',-46,-74,46,18);peca(elmo,'gear_1',-40,-72,40,18);peca(peitoral,'gear_2',-40,-52,40,20);peca(calcas,'gear_3',-36,-62,36,18);peca(botas,'gear_4',-34,-38,42,26);peca(amuleto,'gear_5',-38,-72,38,4)

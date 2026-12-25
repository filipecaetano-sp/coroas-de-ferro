# Plataforma do castelo, lotes, fonte, canal, cascata, braseiro, estandarte, Poço dos Desejos, Salão de Guerra e tendas.
from base3d import *
def coroa(bm,eixo,face,a0,a1,z,larg=.3,alt=.12):
    n=max(1,round((a1-a0)/.62))
    for i in range(n):
        p,q=a0+(a1-a0)*i/n+.006,a0+(a1-a0)*(i+1)/n-.006
        if eixo=='x':caixa(bm,p,q,face-larg,face+.05,z,z+alt,.006)
        else:caixa(bm,face-larg,face+.05,p,q,z,z+alt,.006)
VER=lambda:mat('vermelho',(.155,.010,.014),None,varia=.08,relevo=.25,sujo=.35)
OURO=lambda:mat('ouro',(.78,.48,.13),None,varia=.05,relevo=.1,sujo=.4,metal=.75,rug=.38)
FERRO=lambda:mat('ferro',(.06,.055,.05),None,varia=.2,metal=.75,rug=.5)
FOGO=lambda:mat('fogo',(1,.27,.03),None,varia=.3,relevo=0,sujo=0,emit=3)
AGUA=lambda:agua()
def agua():
    m=bpy.data.materials.get('agua')
    if m:return m
    m=bpy.data.materials.new('agua');n=m.node_tree.nodes;L=m.node_tree.links;b=n['Principled BSDF']
    b.inputs['Base Color'].default_value=(.018,.10,.125,1);b.inputs['Roughness'].default_value=.09;b.inputs['Specular IOR Level'].default_value=.9
    t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=5.5;t.inputs['Detail'].default_value=5;tc=n.new('ShaderNodeTexCoord');L.new(tc.outputs['Object'],t.inputs['Vector'])
    bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.5;bp.inputs['Distance'].default_value=.06;L.new(t.outputs[0],bp.inputs['Height']);L.new(bp.outputs[0],b.inputs['Normal'])
    cr=n.new('ShaderNodeValToRGB');cr.color_ramp.elements[0].color=(.012,.07,.09,1);cr.color_ramp.elements[1].color=(.05,.24,.27,1);L.new(t.outputs[0],cr.inputs[0]);L.new(cr.outputs[0],b.inputs['Base Color']);return m
def espuma():return mat('espuma',(.72,.86,.88),None,varia=.15,relevo=.8,sujo=0,rug=.3)
def cob(bm,m=None):
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
def prisma(bm,pts,z0,z1):
    a=[bm.verts.new((x,y,z0)) for x,y in pts];b=[bm.verts.new((x,y,z1)) for x,y in pts]
    bm.faces.new(a);bm.faces.new(b)
    for i in range(len(a)):bm.faces.new((a[i],a[(i+1)%len(a)],b[(i+1)%len(a)],b[i]))
def folhagem(nome,pontos,r=.14,cor=(.09,.15,.035)):
    """Buquês de folhas soltas."""
    o,bm=malha(nome,mat(nome,cor,None,varia=.6,relevo=0,sujo=.45))
    for (x,y,z,e) in pontos:
        for _ in range(int(130*e)):
            v=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized()*r*e*random.uniform(.55,1);v.z*=.8
            c=Vector((x,y,z+r*e*.6))+v;a=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized();b=a.cross(v).normalized();s=.032*e**.5
            q=[bm.verts.new(c+a*s),bm.verts.new(c+b*s*.6),bm.verts.new(c-a*s),bm.verts.new(c-b*s*.6)];bm.faces.new(q)
    fim(o,bm,0)
def flores(pontos,cor,r=.14):
    o,bm=malha('flor',mat('flor'+str(cor),cor,None,varia=.3,relevo=0,sujo=.1))
    for (x,y,z,e) in pontos:
        for _ in range(int(16*e)):
            v=Vector((random.gauss(0,1),random.gauss(0,1),abs(random.gauss(0,1)))).normalized()*r*e;c=Vector((x,y,z+r*e*.6))+v
            caixa(bm,c.x-.014,c.x+.014,c.y-.014,c.y+.014,c.z-.012,c.z+.012)
    fim(o,bm,0)
def pano(bm,x,y,z0,z1,l,eixo='x',ponta=.12,onda=.02):
    """Estandarte vertical com ondulação leve; eixo = direção da largura."""
    n=8;m=6;G=[]
    for j in range(n+1):
        z=z1-(z1-z0)*j/n;lin=[]
        for i in range(m+1):
            t=i/m-.5;d=onda*math.sin(i*1.9+j*.7);zz=z-(ponta*(1-abs(t)*2) if j==n else 0)
            lin.append(bm.verts.new((x+t*l,y+d,zz) if eixo=='x' else (x+d,y+t*l,zz)))
        G.append(lin)
    for j in range(n):
        for i in range(m):bm.faces.new((G[j][i],G[j+1][i],G[j+1][i+1],G[j][i+1]))
def leao(bm,x,y,z,l,eixo):
    """Coroa de ouro aplicada no pano."""
    def q(a0,a1,z0,z1,d=.035):
        caixa(bm,*((x+a0*l,x+a1*l,y+.0,y+d) if eixo=='x' else (x,x+d,y+a0*l,y+a1*l)),z+z0*l,z+z1*l)
    q(-.28,.28,-.14,-.02)
    for a in (-.28,-.07,.14):q(a,a+.14,0,.16 if a!=-.07 else .24)
def braseiro_em(x,y,z,e=1,fogo=True):
    o,bm=malha('bra',FERRO());cil(bm,x,y,z,z+.12*e,.05*e,.05*e,10);cil(bm,x,y,z+.12*e,z+.26*e,.09*e,.19*e,14);fim(o,bm,.004)
    if fogo:
        o,bm=malha('fg',FOGO())
        for k in range(7):
            a=k*2.4;r=.07*e;cil(bm,x+r*math.cos(a),y+r*math.sin(a),z+.2*e,z+(.31+.07*(k%3))*e,.055*e,.012*e,7)
        fim(o,bm,0)
        l=bpy.data.lights.new('b','POINT');l.energy=7*e;l.color=(1,.5,.18);l.shadow_soft_size=.1;ob=bpy.data.objects.new('b',l);ob.location=(x,y,z+.55*e);bpy.context.scene.collection.objects.link(ob)
def escadaria(eixo,c,larg,f0,alt,corr,m,g=.2,mg=None):
    """Lance encostado na face f0; centro c; guardas laterais."""
    n=max(5,round(alt/.13));o,bm=malha('es',m)
    def cx(b,a0,a1,p0,p1,z0,z1,j=.004):caixa(b,*((a0,a1,p0,p1) if eixo=='x' else (p0,p1,a0,a1)),z0,z1,j)
    A,B=c-larg/2,c+larg/2
    for k in range(n):
        z1=alt*(n-k)/n;p0=f0+corr*k/n-.03;p1=f0+corr*(k+1)/n;q=max(2,round(larg/.9));w=(B-A)/q;d=random.uniform(-.15,.15)*w
        for i in range(q):
            a,b=A+w*i+(d if i else 0),A+w*(i+1)+(d if i<q-1 else 0);cx(bm,a+.004,b-.004,p0,p1,max(0,z1-alt/n*1.5),z1)
    fim(o,bm,.018)
    o,bm=malha('gu',mg or clara())
    for a0 in (A-g,B):
        q=max(2,round(corr/.35))
        for k in range(q):
            z=alt*(1-k/q)+.12;cx(bm,a0,a0+g,f0+corr*k/q+.004,f0+corr*(k+1)/q-.004,0,z,.004);cx(bm,a0-.03,a0+g+.03,f0+corr*k/q+.002,f0+corr*(k+1)/q-.002,z+.004,z+.08,.004)
        cx(bm,a0-.05,a0+g+.05,f0+corr-.05,f0+corr+.22,0,.36);cx(bm,a0-.09,a0+g+.09,f0+corr-.09,f0+corr+.26,.36,.45)
    fim(o,bm,.018);return A-g/2,B+g/2
def plataforma(n):
    """Plataforma do castelo 5×5, em quatro estágios: rústica, de pedra, nobre e imperial. Origem = canto de trás (0,0)."""
    limpar();random.seed(20+n);T=5;alt=[.62,1.0,1.45,1.75][n-1];b=.06
    p=[lambda:pedra(.55,'pl',(.98,.93,.84)),lambda:pedra(.35,'pl',(1.05,1.02,.96)),lambda:clara('pl',musgo=.16),lambda:clara('pl',musgo=.05)][n-1]()
    o,bm=malha('mu',p);com=[.5,.62,.8,.95][n-1];fi=[.21,.26,.32,.36][n-1];jt=[.03,.014,.008,.006][n-1]
    bloco_muro(bm,'x',T-b,b,T-b,0,alt,fi,com,jit=jt);bloco_muro(bm,'y',T-b,b,T-b,0,alt,fi,com,jit=jt);fim(o,bm,[.04,.024,.016,.014][n-1])
    o,bm=malha('ba',escura());bloco_muro(bm,'x',T+.02,0,T+.02,0,.17,.17,.8);bloco_muro(bm,'y',T+.02,0,T+.02,0,.17,.17,.8);fim(o,bm,.03)
    if n>1:
        o,bm=malha('co',clara());coroa(bm,'x',T-b,b,T-b,alt-.02,.3,.12);coroa(bm,'y',T-b,b,T-b,alt-.02,.3,.12)
        caixa(bm,b,.3,b,T-b,alt-.02,alt+.1);caixa(bm,.3,T-b,b,.3,alt-.02,alt+.1);fim(o,bm,.02)
    # piso
    o,bm=malha('pi',[lambda:mat('tp',(1.0,.88,.70),'realm_earth',.3,varia=.1,relevo=.8,musgo=.4),lambda:pedra(.2,'pi',(1.12,1.08,1)),lambda:clara('pi',musgo=.1),lambda:clara('pi',musgo=.03)][n-1]())
    if n==1:caixa(bm,b,T-.1,b,T-.1,0,alt-.02)
    else:
        q=[0,6,5,5][n-1]
        for i in range(q):
            for j in range(q):
                w=(T-.5)/q;caixa(bm,.25+w*i+.01,.25+w*(i+1)-.01,.25+w*j+.01,.25+w*(j+1)-.01,0,alt+random.uniform(0,.012),.006)
    fim(o,bm,.014)
    c=T/2;L_=[1.15,1.5,2.0,2.3][n-1];cor=[.62,.85,1.05,1.2][n-1]
    dg=[lambda:madeira('dg',(.24,.145,.07)),lambda:pedra(.1,'dg',(1.25,1.2,1.12)),lambda:clara('dg',musgo=.05),lambda:clara('dg',musgo=.02)][n-1]()
    for e in 'xy':
        escadaria(e,c,L_,T-b,alt,cor,dg,mg=pedra(.4,'gg') if n==1 else None)
        if n>=3:
            o,bm=malha('tp'+e,VER());o2,b2=malha('to'+e,OURO());k_=max(5,round(alt/.13))
            for k in range(k_):
                z1=alt*(k_-k)/k_;p0=T-b+cor*k/k_-.03;p1=T-b+cor*(k+1)/k_;w=.42
                for B_,x0,x1,d in ((bm,c-w,c+w,.012),(b2,c-w-.04,c-w,.016),(b2,c+w,c+w+.04,.016)):caixa(B_,*((x0,x1,p0,p1+d) if e=='x' else (p0,p1+d,x0,x1)),z1-alt/k_-.005,z1+d)
            fim(o,bm,.003);fim(o2,b2,.003)
    # cantos: pedestais com braseiros; contrafortes; panos
    cantos=[(T-.2,T-.2),(T-.2,.25),(.25,T-.2)]
    if n>=2:
        o,bm=malha('ped',clara())
        for x,y in cantos:
            t=.21;caixa(bm,x-t,x+t,y-t,y+t,alt+.08,alt+.4);caixa(bm,x-t-.05,x+t+.05,y-t-.05,y+t+.05,alt+.4,alt+.49)
        if n>=3:
            for a in (.55,T-.62):
                for e in 'xy':
                    k=.17;caixa(bm,*((a-k,a+k,T-.1,T+.14) if e=='x' else (T-.1,T+.14,a-k,a+k)),0,alt+.06)
        fim(o,bm,.018)
        for x,y in cantos:braseiro_em(x,y,alt+.49,.95 if n<4 else 1.1)
    else:
        o,bm=malha('po',madeira('po',(.22,.13,.06)))
        for x,y in cantos:cil(bm,x,y,0,alt+.75,.07,.06,9)
        fim(o,bm,.008)
        for x,y in cantos:braseiro_em(x,y,alt+.75,.7)
    if n>=3:
        o,bm=malha('pn',VER());o2,b2=malha('pno',OURO())
        for a in (1.02,T-1.08):
            for e in 'xy':
                x,y=(a,T+.0) if e=='x' else (T+.0,a);z=alt*.5
                pano(bm,x,y+.015 if e=='x' else y,.24,alt-.05,.44,e,.1,.008) if e=='x' else pano(bm,x+.015,y,.24,alt-.05,.44,'y',.1,.008)
                leao(b2,x,y+.0,z,.5,e)
        cob(bm);fim(o,bm,0);fim(o2,b2,.004)
    # canteiros
    if n>=2:
        pts=[]
        for e in 'xy':
            for a in ((.5,1.05) if n==2 else (.3,)):
                for d in (a,T-a):pts.append(((d,T+.2,0,1.0) if e=='x' else (T+.2,d,0,1.0)))
        folhagem('arb',pts,.17);flores(pts,(.62,.05,.06),.17)
    sombra();quadro(f'plataforma_{n}',-T*32-30,-(alt+1.3)*ALT,T*32+44,(T+T/1.0)*20+30)
def lote(t):
    """Pátio preparado para obra (t×t células): laje, borda de pedra e gramado aparado em volta."""
    limpar();random.seed(60+t);b=.1;z=.1
    o,bm=malha('gr',mat('gr',(1.1,1.1,.62),'realm_ground',.25,varia=0,relevo=.9,sat=.65));caixa(bm,.02,t-.02,.02,t-.02,0,.05);fim(o,bm,.03)
    o,bm=malha('bo',pedra(.3,'bo'));w=.13
    for a0,a1,fx in ((b,t-b,b),(b,t-b,t-b-w)):
        n=round((a1-a0)/.42)
        for k in range(n):
            p,q=a0+(a1-a0)*k/n+.008,a0+(a1-a0)*(k+1)/n-.008;caixa(bm,p,q,fx,fx+w,0,z,.007);caixa(bm,fx,fx+w,p,q,0,z,.007)
    fim(o,bm,.02)
    m=b+w+.02;o,bm=malha('la',pedra(.2,'la',(1.2,1.15,1.06)));q=t*2 if t<3 else 5
    for i in range(q):
        for j in range(q):
            k=(t-2*m)/q
            if random.random()<.04:continue
            caixa(bm,m+k*i+.01,m+k*(i+1)-.01,m+k*j+.01,m+k*(j+1)-.01,0,.075+random.uniform(0,.018),.008)
    fim(o,bm,.016)
    o,bm=malha('mc',clara());r=t*.17;c=t/2
    if t>1:
        anel(bm,c,c,.05,.115,r,r+.09,20);
        for a in range(4):
            x,y=c+math.cos(a*math.pi/2)*r*.5,c+math.sin(a*math.pi/2)*r*.5;l=r*.42
            caixa(bm,*((x-l,x+l,y-.04,y+.04) if a%2==0 else (x-.04,x+.04,y-l,y+l)),.05,.112)
    cob(bm);fim(o,bm,.008)
    folhagem('tf',[(random.uniform(.04,t-.04),e,0,random.uniform(.25,.5)) for e in (.05,t-.05) for _ in range(5*t)]+[(e,random.uniform(.04,t-.04),0,random.uniform(.25,.5)) for e in (.05,t-.05) for _ in range(5*t)],.12,(.10,.16,.04))
    sombra();quadro(f'lote_{t}',-t*32-10,-16,t*32+14,t*40+10,2.5)
def canteiro_base(t):
    """Base de terra e grama aparada sob cada construção, com guia de pedra."""
    limpar();random.seed(80+t)
    o,bm=malha('gr',mat('gr',(1.05,1.05,.6),'realm_ground',.25,varia=0,relevo=.9,sat=.62,musgo=.2));caixa(bm,.03,t-.03,.03,t-.03,0,.07);fim(o,bm,.03)
    o,bm=malha('bo',pedra(.35,'bo'));w=.12
    for fx in (.0,t-w):
        n=round(t/.36)
        for k in range(n):
            p,q=t*k/n+.008,t*(k+1)/n-.008;caixa(bm,p,q,fx,fx+w,0,.13,.008);caixa(bm,fx,fx+w,p,q,0,.13,.008)
    fim(o,bm,.022)
    folhagem('tf',[(random.uniform(.15,t-.15),t-.2,.05,random.uniform(.3,.6)) for _ in range(5*t)]+[(t-.2,random.uniform(.15,t-.15),.05,random.uniform(.3,.6)) for _ in range(5*t)],.12,(.10,.16,.04))
    sombra();quadro(f'base_{t}',-t*32-10,-16,t*32+18,t*40+10,2.5)
def fonte():
    limpar();random.seed(7);m=clara('fo',musgo=.22)
    o,bm=malha('a',m);anel(bm,0,0,0,.12,0.0001,1.25,16);anel(bm,0,0,.0,.40,.84,1.04,20);anel(bm,0,0,.40,.49,.78,1.1,20);cob(bm);fim(o,bm,.016)
    o,bm=malha('w',agua());cil(bm,0,0,.1,.33,.86,.86,40);cil(bm,0,0,.9,1.0,.42,.42,28);cil(bm,0,0,1.44,1.5,.2,.2,20);fim(o,bm,0)
    o,bm=malha('c',m)
    cil(bm,0,0,.1,.3,.3,.26,20);cil(bm,0,0,.3,.72,.17,.13,20);cil(bm,0,0,.72,.95,.16,.5,28);anel(bm,0,0,.93,1.02,.42,.52,20,g=0.002);cil(bm,0,0,.95,1.3,.11,.08,18);cil(bm,0,0,1.3,1.47,.09,.26,22);anel(bm,0,0,1.45,1.52,.2,.28,16,g=.001);cil(bm,0,0,1.45,1.7,.07,.05,12);cil(bm,0,0,1.7,1.84,.1,.02,12);cob(bm);fim(o,bm,.01,seg=2)
    o,bm=malha('e',espuma())
    for r,z0,z1,n in ((.5,.33,.93,22),(.27,.98,1.46,14)):
        for i in range(n):
            a=6.283*i/n+.1;k=7;an=None
            for j in range(k+1):
                f=j/k;R=r+.10*math.sin(f*1.57);z=z1-(z1-z0)*f*f;w=.010*(1+f*1.4);p=(R*math.cos(a),R*math.sin(a),z);t=(-math.sin(a)*w,math.cos(a)*w)
                q=[bm.verts.new((p[0]+t[0],p[1]+t[1],p[2])),bm.verts.new((p[0]-t[0],p[1]-t[1],p[2]))]
                if an:bm.faces.new((an[0],an[1],q[1],q[0]))
                an=q
    fim(o,bm,0)
    pts=[(1.16*math.cos(a),1.16*math.sin(a),.1,.55) for a in [i*6.283/14 for i in range(14)]];folhagem('fl',pts,.13);flores(pts,(.65,.06,.07),.13)
    sombra();quadro('fonte',-64,-(2.05)*ALT-8,74,64,2.5)
def canal(lado):
    """Canal ao pé de um muro: 5 células de comprimento, 0,75 de largura."""
    limpar();random.seed(9);e='x' if lado=='d' else 'y';C=5;w=.78
    o,bm=malha('b',clara('bc',musgo=.45));bloco_muro(bm,e,w+.24,0,C,0,.1,.1,.75,esp=.26)
    for k in range(0):pass
    fim(o,bm,.02)
    o,bm=malha('a',agua());caixa(bm,*((0,C,.02,w) if e=='x' else (.02,w,0,C)),-.02,.03);fim(o,bm,0)
    for ob in [x for x in bpy.context.scene.collection.objects if x.type=='MESH']:
        for d in (-C,C):
            c=ob.copy();bpy.context.scene.collection.objects.link(c);c.location=(d,0,0) if e=='x' else (0,d,0)
    # parede invisível que sombreia a água como o muro faria
    o,bm=malha('p',pedra());caixa(bm,*((-C,2*C,-.4,-.01) if e=='x' else (-.4,-.01,-C,2*C)),0,H);fim(o,bm,0);o.visible_camera=False
    sombra()
    if lado=='d':quadro('canal_d',-C*32-40,-16,64,C*20+44)
    else:quadro('canal_e',-40,-16,C*32+40,C*20+44)
def cascata():
    """Queda d'água de um patamar, na face esquerda (+v), com 2,2 células de largura."""
    limpar();random.seed(14);L_=2.2
    o,bm=malha('m',escura('mm',musgo=.8))
    for a in (-.32,L_):
        for k in range(5):caixa(bm,.0-.1,.34,a+random.uniform(-.05,.0),a+.36,H*k/5,H*(k+1)/5-.012,.02)
    for k in range(9):
        x,y=random.uniform(.25,.8),random.uniform(-.1,L_+.1);r=random.uniform(.09,.2);caixa(bm,x-r,x+r,y-r,y+r,0,r*1.2,.05,.3)
    fim(o,bm,.05,seg=2)
    m=espuma();o,bm=malha('q',m);n=60;G=[]
    for i in range(n+1):
        y=L_*i/n;l=[]
        for j in range(14):
            f=j/13;d=.05+.26*math.sin(f*1.5)+noise.noise(Vector((y*7,f*1.4,0)))*.07;l.append(bm.verts.new((d-.1,y,H*(1-f**1.6)+.02)))
        G.append(l)
    for i in range(n):
        for j in range(13):bm.faces.new((G[i][j],G[i][j+1],G[i+1][j+1],G[i+1][j]))
    fim(o,bm,0,suave=True)
    # fios de água mais escura
    o,bm=malha('q2',agua())
    for i in range(26):
        y=random.uniform(.05,L_-.05);w=random.uniform(.01,.045);an=None
        for j in range(10):
            f=j/9*random.uniform(.92,1);d=.05+.26*math.sin(f*1.5)+.025;q=[bm.verts.new((d-.07,y-w,H*(1-f**1.6)+.03)),bm.verts.new((d-.07,y+w,H*(1-f**1.6)+.03))]
            if an:bm.faces.new((an[0],an[1],q[1],q[0]))
            an=q
    fim(o,bm,0)
    o,bm=malha('es',mat('nevoa',(.85,.93,.95),None,varia=.1,relevo=.3,sujo=0))
    for _ in range(70):
        x,y=.28+abs(random.gauss(0,.12)),random.uniform(0,L_);r=random.uniform(.02,.07);cil(bm,x,y,0,r*.7,r,r*.4,8)
    fim(o,bm,.01)
    sombra();quadro('cascata',-L_*0-60,-H*ALT-16,L_*32+44,L_*20+44) if False else quadro('cascata',-40,-H*ALT-20,L_*32+50,L_*20+40)
def estandarte():
    limpar();random.seed(3)
    o,bm=malha('b',clara());caixa(bm,-.2,.2,-.2,.2,0,.14);caixa(bm,-.14,.14,-.14,.14,.14,.26);fim(o,bm,.015)
    o,bm=malha('h',madeira());cil(bm,0,0,.2,2.3,.035,.03,10);cil(bm,0,0,2.0,2.02,.03,.03);caixa(bm,-.03,.03,-.36,.36,2.08,2.13);fim(o,bm,.004)
    o,bm=malha('o',OURO());cil(bm,0,0,2.3,2.46,.055,0,8);leao(bm,.05,0,1.55,.6,'y')
    for y in (-.36,.36):cil(bm,0,y,2.06,2.16,.04,.04,8)
    fim(o,bm,.004)
    o,bm=malha('p',VER());pano(bm,.045,0,.95,2.08,.62,'y',.16,.02);cob(bm);fim(o,bm,0)
    sombra();quadro('estandarte',-26,-2.6*ALT,40,18,3)
def braseiro():
    limpar();random.seed(3);o,bm=malha('b',clara());caixa(bm,-.2,.2,-.2,.2,0,.12);caixa(bm,-.13,.13,-.13,.13,.12,.5);caixa(bm,-.18,.18,-.18,.18,.5,.58);fim(o,bm,.015);braseiro_em(0,0,.58,1.05);sombra();quadro('braseiro',-22,-1.45*ALT,34,16,3)
def jardim():
    limpar();random.seed(31);o,bm=malha('b',pedra(.4,'jb'))
    for e in (0,1):
        for f in (-.42,.34):
            for k in range(2):a=-.42+.42*k;caixa(bm,*((a+.006,a+.414,f,f+.09) if e else (f,f+.09,a+.006,a+.414)),0,.16,.006)
    fim(o,bm,.015);pts=[(random.uniform(-.28,.28),random.uniform(-.28,.28),.08,random.uniform(.5,.9)) for _ in range(9)];folhagem('f',pts,.15);flores(pts,(.7,.08,.08),.15);flores(pts[:5],(.8,.68,.2),.16)
    sombra();quadro('jardim',-34,-26,42,24,3)
if __name__=='__main__':
    q=sys.argv[1:];tem=lambda k:not q or k in q
    if tem('plataforma'):[plataforma(n) for n in (1,2,3,4)]
    if tem('lote'):[lote(t) for t in (2,3)]
    if tem('base'):[canteiro_base(t) for t in (1,2,3)]
    if tem('agua'):fonte();[canal(l) for l in 'de'];cascata()
    if tem('enfeite'):estandarte();braseiro();jardim()

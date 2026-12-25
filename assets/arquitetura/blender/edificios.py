# Salão de Guerra, Poço dos Desejos e tendas militares: quatro estágios cada, no ângulo das demais construções.
from pecas import *
def telhas(bm,x0,x1,y0,y1,z0,zc,eixo='x',beiral=.12,larg=.115,fil=.13,esp=.028):
    """Telhado de duas águas com telhas soltas; cumeeira ao longo do eixo."""
    a0,a1,b0,b1=(x0,x1,y0,y1) if eixo=='x' else (y0,y1,x0,x1)
    m=(b0+b1)/2;half=(b1-b0)/2+beiral;alt=zc-z0;L_=math.hypot(half,alt*half/(half-beiral));n=max(3,round(L_/fil));slope=alt/(half-beiral)
    for s in (-1,1):
        for k in range(n):
            f0,f1=k/n,(k+1.35)/n
            d0,d1=half*f0,min(half,half*f1);za,zb=zc-slope*d0,zc-slope*d1
            q=max(3,round((a1-a0+2*beiral)/larg));w=(a1-a0+2*beiral)/q;off=(k%2)*w*.5
            for i in range(q+1):
                p=max(a0-beiral,a0-beiral+w*i-off);r=min(a1+beiral,a0-beiral+w*(i+1)-off)
                if r-p<.02:continue
                e=esp*random.uniform(.7,1.4);jz=random.uniform(-.006,.01);vs=[]
                for (d,z) in ((d0,za),(d1,zb)):
                    for t in (p+.004,r-.004):
                        for h in (0,e):
                            b=m+s*d;zz=z+h+(esp*.9 if d==d1 else 0)+jz
                            vs.append(bm.verts.new((t,b,zz) if eixo=='x' else (b,t,zz)))
                A=vs;fs=((0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(1,5,7,3),(0,2,6,4))
                for f in fs:bm.faces.new([A[i2] for i2 in f])
    q=max(3,round((a1-a0+2*beiral)/.2))
    for i in range(q):
        p=a0-beiral+(a1-a0+2*beiral)*i/q;r=p+(a1-a0+2*beiral)/q-.008;h=.05
        caixa(bm,*((p,r,m-.055,m+.055) if eixo=='x' else (m-.055,m+.055,p,r)),zc-.01,zc+h,.004)
def oitao(bm,x,y0,y1,z0,zc,esp,eixo):
    m=(y0+y1)/2;vs=[]
    for d in (0,-esp):
        for (y,z) in ((y0,z0),(y1,z0),(m,zc)):vs.append(bm.verts.new((x+d,y,z) if eixo=='x' else (y,x+d,z)))
    bm.faces.new(vs[:3]);bm.faces.new(vs[3:][::-1])
    for i in range(3):bm.faces.new((vs[i],vs[3+i],vs[3+(i+1)%3],vs[(i+1)%3]))
def paredes(mt,x0,x1,y0,y1,z0,z1,fi=.17,co=.36,ch=.014):
    o,bm=malha('par',mt);bloco_muro(bm,'x',y1,x0,x1,z0,z1,fi,co);bloco_muro(bm,'y',x1,y0,y1,z0,z1,fi,co);caixa(bm,x0,x1-.15,y0,y1-.15,z0,z1);fim(o,bm,ch)
def tabuas(mt,x0,x1,y0,y1,z0,z1,w=.13):
    o,bm=malha('tab',mt)
    n=round((x1-x0)/w)
    for i in range(n):caixa(bm,x0+(x1-x0)*i/n+.004,x0+(x1-x0)*(i+1)/n-.004,y1-.06,y1+random.uniform(0,.012),z0,z1)
    n=round((y1-y0)/w)
    for i in range(n):caixa(bm,x1-.06,x1+random.uniform(0,.012),y0+(y1-y0)*i/n+.004,y0+(y1-y0)*(i+1)/n-.004,z0,z1)
    caixa(bm,x0,x1-.07,y0,y1-.07,z0,z1);fim(o,bm,.008)
def vigas(x0,x1,y0,y1,z0,z1,t=.05,cruz=True):
    o,bm=malha('vig',madeira('viga',(.095,.052,.026)));s=.02
    for y in (y0,(y0+y1)/2,y1):caixa(bm,x1-t,x1+s,y-t/2-.01,y+t/2+.01,z0,z1)
    for x in (x0,(x0+x1)/2,x1):caixa(bm,x-t/2-.01,x+t/2+.01,y1-t,y1+s,z0,z1)
    for z in (z0,z1-t):caixa(bm,x0,x1+s+.005,y1-t,y1+s+.005,z,z+t);caixa(bm,x1-t,x1+s+.005,y0,y1+s+.005,z,z+t)
    fim(o,bm,.008)
def janela(x,y,z,w,h,eixo,luz=True):
    """eixo 'y': na face +X; 'x': na face +Y."""
    o,bm=malha('jv',mat('vidro',(1,.55,.16),None,varia=.15,relevo=0,sujo=0,emit=1.7) if luz else mat('escuro',(.02,.02,.022),None,varia=0,relevo=0,sujo=0))
    def c(b,a0,a1,z0,z1,d0,d1):caixa(b,*((x+d0,x+d1,y+a0,y+a1) if eixo=='y' else (x+a0,x+a1,y+d0,y+d1)),z0,z1)
    c(bm,-w/2,w/2,z,z+h,-.02,.022);fim(o,bm,0)
    o,bm=malha('jm',clara());k=.045;c(bm,-w/2-k,-w/2,z-.02,z+h,0,.05);c(bm,w/2,w/2+k,z-.02,z+h,0,.05);c(bm,-w/2-k-.02,w/2+k+.02,z-.07,z-.01,0,.075);c(bm,-w/2-k,w/2+k,z+h,z+h+.06,0,.06);fim(o,bm,.008)
    o,bm=malha('jg',FERRO());c(bm,-.012,.012,z,z+h,.02,.035);c(bm,-w/2,w/2,z+h*.5-.01,z+h*.5+.01,.02,.035);fim(o,bm,0)
def porta(x,y,z,w,h,eixo):
    o,bm=malha('pt',madeira('porta',(.115,.058,.025)))
    def c(b,a0,a1,z0,z1,d0,d1):caixa(b,*((x+d0,x+d1,y+a0,y+a1) if eixo=='y' else (x+a0,x+a1,y+d0,y+d1)),z0,z1)
    n=6
    for i in range(n):c(bm,-w/2+w*i/n+.004,-w/2+w*(i+1)/n-.004,z,z+h*(1-.10*abs(i-2.5)/2.5),-.02,.03)
    fim(o,bm,.006);o,bm=malha('pf',FERRO())
    for f in (.22,.7):c(bm,-w/2,w/2,z+h*f,z+h*f+.035,.03,.042)
    for s in (-1,1):c(bm,s*.05-.018,s*.05+.018,z+h*.45,z+h*.52,.03,.06)
    fim(o,bm,.003);o,bm=malha('pp',clara());q=6
    for s in (-1,1):
        for k in range(4):c(bm,*sorted((s*w/2,s*(w/2+.09+.02*(k%2)))),z+h*.86*k/4+.004,z+h*.86*(k+1)/4-.004,-.02,.07)
    for i in range(7):
        t0,t1=math.pi*i/7+.03,math.pi*(i+1)/7-.03;vs=[]
        for d in (-.02,.075):
            for r,t in ((1,t0),(1.24,t0),(1.24,t1),(1,t1)):
                a=r*w/2*math.cos(t);zz=z+h*.84+r*w/2*.62*math.sin(t);vs.append(bm.verts.new((x+d,y+a,zz) if eixo=='y' else (x+a,y+d,zz)))
        p,r2=vs[:4],vs[4:];bm.faces.new(p);bm.faces.new(r2)
        for k in range(4):bm.faces.new((p[k],r2[k],r2[(k+1)%4],p[(k+1)%4]))
    cob(bm);fim(o,bm,.008)
def ameias(mt,x0,x1,y0,y1,z,h=.17,w=.15,esp=.09):
    o,bm=malha('am',mt)
    for (a0,a1,f,e) in ((x0,x1,y1,'x'),(x0,x1,y0+esp,'x'),(y0,y1,x1,'y'),(y0,y1,x0+esp,'y')):
        r=esp+.002 if e=='y' else 0
        caixa(bm,*((a0,a1,f-esp,f) if e=='x' else (f-esp,f,a0+r,a1-r)),z,z+h*.45);n=max(2,round((a1-a0)/(w*1.8)));g=(a1-a0-w*n)/(n-1) if n>1 else 0
        for i in range(n):
            if e=='y' and i in (0,n-1):continue
            p=a0+i*(w+g);caixa(bm,*((p,p+w,f-esp,f) if e=='x' else (f-esp,f,p,p+w)),z+h*.45,z+h)
    fim(o,bm,.012)
def torre(mt,x,y,t,z0,z1,tel=None,band=True):
    paredes(mt,x-t,x+t,y-t,y+t,z0,z1,.16,.3);o,bm=malha('cn',clara());caixa(bm,x-t-.05,x+t+.05,y-t-.05,y+t+.05,z1-.02,z1+.06);caixa(bm,x-t-.04,x+t+.04,y-t-.04,y+t+.04,z0,z0+.12);fim(o,bm,.012)
    ameias(mt,x-t-.05,x+t+.05,y-t-.05,y+t+.05,z1+.06,.19,.11)
    if tel:
        o,bm=malha('ct',tel);n=6;R=t*1.02;h=.62
        for k in range(n):
            r0=R*(1-k/n);r1=R*(1-(k+1.25)/n);q=18
            for i in range(q):
                a0,a1=6.283*(i+(k%2)*.5)/q+.01,6.283*(i+1+(k%2)*.5)/q-.01;za,zb=z1+.1+h*k/n,z1+.1+h*min(1,(k+1.25)/n);vs=[]
                for rr,zz in ((r0,za),(max(r1,.004),zb)):
                    for a in (a0,a1):vs+=[bm.verts.new((x+rr*math.cos(a),y+rr*math.sin(a),zz)),bm.verts.new((x+(rr+.028)*math.cos(a),y+(rr+.028)*math.sin(a),zz+.02))]
                for f in ((0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(1,5,7,3)):bm.faces.new([vs[j] for j in f])
        cob(bm);fim(o,bm,0);o,bm=malha('fi',OURO());cil(bm,x,y,z1+.1+h,z1+.1+h+.2,.035,0,8);fim(o,bm,0)
    if band:mastro(x,y,z1+(.9 if tel else .2),.5)
def mastro(x,y,z,h):
    o,bm=malha('mt',madeira('mst',(.12,.07,.035)));cil(bm,x,y,z-.1,z+h,.016,.012,7);fim(o,bm,0)
    o,bm=malha('bd',VER());n=7;G=[]
    for i in range(n+1):
        f=i/n;d=.05*math.sin(f*6);w=.13*(1-f*.55);G.append((bm.verts.new((x-.38*f*.72,y+.38*f*.72+d,z+h-.02)),bm.verts.new((x-.38*f*.72,y+.38*f*.72+d,z+h-.02-w*2*(1-.25*f)))))
    for i in range(n):bm.faces.new((G[i][0],G[i][1],G[i+1][1],G[i+1][0]))
    cob(bm);fim(o,bm,0)
def espadas(x,y,z,l,eixo):
    """Escudo com duas espadas cruzadas: a marca do Salão de Guerra."""
    def pl(b,pts,d0,d1):
        vs=[]
        for d in (d0,d1):
            for a,zz in pts:vs.append(b.verts.new((x+d,y+a,z+zz) if eixo=='y' else (x+a,y+d,z+zz)))
        n=len(pts);b.faces.new(vs[:n]);b.faces.new(vs[n:])
        for i in range(n):b.faces.new((vs[i],vs[(i+1)%n],vs[n+(i+1)%n],vs[n+i]))
    o,bm=malha('la',mat('aco',(.55,.58,.62),None,varia=.05,relevo=.1,sujo=.2,metal=.8,rug=.3));o2,b2=malha('cb',OURO())
    for s in (-1,1):
        t=.82;u=(s*math.sin(t),math.cos(t));p=(-u[1],u[0])
        def r(a0,a1,w,b,d0,d1):pl(b,[(u[0]*a0+p[0]*w,u[1]*a0+p[1]*w),(u[0]*a0-p[0]*w,u[1]*a0-p[1]*w),(u[0]*a1-p[0]*w,u[1]*a1-p[1]*w),(u[0]*a1+p[0]*w,u[1]*a1+p[1]*w)],d0,d1)
        r(-l*.5,l*.62,.026*l/.5,bm,.03+.01*s,.05+.01*s);r(-l*.52,-l*.46,.1*l/.5,b2,.03,.07);r(-l*.72,-l*.5,.02*l/.5,b2,.03,.06)
    cob(bm);cob(b2);fim(o,bm,.003);fim(o2,b2,.003)
    o,bm=malha('es',VER());o2,b2=malha('esb',OURO());R=l*.36;pts=[(-R*.8,R*.8),(R*.8,R*.8),(R*.8,0),(0,-R*1.15),(-R*.8,0)]
    pl(bm,pts,.06,.1);pl(b2,[(a*1.16,z2*1.14) for a,z2 in pts],.05,.085);q=R*.5
    pl(b2,[(-q*.8,-q*.35),(q*.8,-q*.35),(q*.95,q*.55),(q*.35,q*.05),(0,q*.75),(-q*.35,q*.05),(-q*.95,q*.55)],.1,.12);cob(bm);cob(b2);fim(o,bm,.004);fim(o2,b2,.004)
def armas(x,y,eixo):
    """Cavalete de lanças e escudos."""
    o,bm=malha('cv',madeira());
    for d in (-.24,.24):
        a,b=(x+d,y) if eixo=='x' else (x,y+d);cil(bm,a,b,0,.42,.022,.02,7)
    caixa(bm,*((x-.27,x+.27,y-.02,y+.02) if eixo=='x' else (x-.02,x+.02,y-.27,y+.27)),.36,.4);fim(o,bm,.004)
    o,bm=malha('ln',madeira('ln',(.25,.15,.08)));o2,b2=malha('pt',mat('aco',(.5,.53,.58),None,varia=.05,relevo=.1,metal=.8,rug=.3))
    for i in range(5):
        d=-.2+.1*i;a,b=(x+d,y+.05) if eixo=='x' else (x+.05,y+d);cil(bm,a,b,0,.78,.011,.011,6);cil(b2,a,b,.78,.9,.026,0,6)
    fim(o,bm,0);fim(o2,b2,0)
def piso(t,m,z=.08):
    o,bm=malha('ps',m);q=t*2
    for i in range(q):
        for j in range(q):caixa(bm,t*i/q+.012,t*(i+1)/q-.012,t*j/q+.012,t*(j+1)/q-.012,0,z+random.uniform(0,.014),.01)
    fim(o,bm,.018)
AZUL=lambda:mat('telhaA',(.085,.115,.165),None,varia=.32,relevo=.5,sujo=.4)
MARR=lambda:mat('telhaM',(.21,.095,.045),None,varia=.35,relevo=.6,sujo=.45)
VERDE=lambda:mat('telhaV',(.045,.155,.145),None,varia=.28,relevo=.4,sujo=.4)
def salao(n):
    """Salão de Guerra 2×2. n: 1 madeira e pedra, 2 pedra, 3 nobre, 4 imperial."""
    limpar();random.seed(100+n);T=2
    par=[lambda:pedra(.2,'par',(1.05,1,.9)),lambda:pedra(.18,'par',(1.18,1.12,1.0)),lambda:clara('par',musgo=.06),lambda:clara('par',musgo=.02)][n-1]()
    tel=[MARR,AZUL,AZUL,VERDE][n-1]();piso(T,pedra(.25,'pso',(1.0,.96,.9)))
    x0,x1,y0,y1=.22,1.42,.22,1.62;z1=[.78,.92,1.05,1.15][n-1];zc=z1+[.72,.74,.78,.8][n-1]
    if n==1:
        paredes(par,x0,x1,y0,y1,.05,.42);o,bm=malha('rb',mat('reboco',(.62,.52,.38),None,varia=.05,relevo=.5));caixa(bm,x0+.02,x1-.02,y0+.02,y1-.02,.42,z1);fim(o,bm,.01);vigas(x0,x1-.02,y0,y1-.02,.42,z1)
    else:
        paredes(par,x0,x1,y0,y1,.05,z1);o,bm=malha('cr',clara());caixa(bm,x0-.02,x1+.05,y0-.02,y1+.05,z1-.07,z1);caixa(bm,x0,x1+.05,y0,y1+.05,.05,.17);fim(o,bm,.012)
    # empena voltada para a esquerda da tela (+X)
    o,bm=malha('oi',par if n>1 else mat('reboco',(.62,.52,.38),None,varia=.05,relevo=.5));oitao(bm,x1,y0,y1,z1-.01,zc-.03,.12,'x');cob(bm);fim(o,bm,0)
    o,bm=malha('tl',tel);telhas(bm,x0,x1,y0,y1,z1,zc,'x',.11);cob(bm);fim(o,bm,0)
    # caibro da empena
    o,bm=malha('cb2',madeira('viga',(.095,.052,.026)) if n<3 else OURO())
    for s in (-1,1):
        m=(y0+y1)/2;a=(x1+.10,m,zc+.0);b=(x1+.10,m+s*((y1-y0)/2+.13),z1-.10)
        vs=[]
        for p in (a,b):
            for dx,dz in ((0,0),(.05,0),(.05,.085),(0,.085)):vs.append(bm.verts.new((p[0]+dx,p[1],p[2]+dz)))
        for i in range(4):bm.faces.new((vs[i],vs[(i+1)%4],vs[4+(i+1)%4],vs[4+i]))
        bm.faces.new(vs[:4]);bm.faces.new(vs[4:])
    cob(bm);fim(o,bm,.004)
    ym=(y0+y1)/2
    porta(x1+.0,ym,.08,.36,.52,'y');espadas(x1+.02,ym,z1+.22,.46+.04*n,'y')
    for d in (-.45,.45):janela(x1,ym+d,.4 if n>1 else .52,.13,.28 if n>1 else .18,'y')
    for d in (.3,.72,1.14) if n>1 else (.42,1.05):janela(d+.02 if n>1 else d,y1,.42 if n>1 else .52,.14,.3 if n>1 else .18,'x')
    # torres
    if n>=2:
        tt=.21 if n==2 else .23;zt=z1+[0,.32,.62,.85][n-1]
        torre(par,x1-.02,y1+.08,tt,.0,zt,tel if n>=3 else None)
        if n>=3:torre(par,x1-.02,y0-.02,tt,.0,zt-.12,tel,band=n==4)
    if n==1:mastro(x1-.1,y1+.1,.9,.7);o,bm=malha('ms',madeira());cil(bm,x1-.1,y1+.1,0,1.7,.03,.025,8);fim(o,bm,0)
    # estandartes da fachada, braseiros e armas
    o,bm=malha('pn',VER());o2,b2=malha('pd',OURO())
    for d in (-.31,.31):pano(bm,x1+.055,ym+d,.30 if n>1 else .30,z1-.06 if n>1 else .76,.15,'y',.07,.008);leao(b2,x1+.06,ym+d,.55 if n>1 else .5,.2,'y')
    cob(bm);fim(o,bm,0);fim(o2,b2,.002)
    for d in (-.34,.34):braseiro_em(1.78,ym+d,.06,.62)
    armas(.55,1.86,'x')
    if n>=2:
        o,bm=malha('dg',clara());
        for k in range(3):caixa(bm,x1,x1+.32-.09*k,ym-.32+.05*k,ym+.32-.05*k,.06+.045*k,.06+.045*(k+1))
        fim(o,bm,.01)
    if n>=3:folhagem('ar',[(1.85,.2,.06,.8),(1.85,1.85,.06,.8),(1.2,1.88,.06,.7),(.18,1.88,.06,.7)],.13);flores([(1.85,.2,.06,.8),(1.85,1.85,.06,.8)],(.6,.05,.06),.13)
    folhagem('tf',[(random.uniform(0,2),2.0,0,.4) for _ in range(6)]+[(2.0,random.uniform(0,2),0,.4) for _ in range(6)],.1,(.10,.16,.04))
    sombra();quadro(f'salao_guerra_{n}',-T*32-16,-(zc+1.25)*ALT+20,T*32+58,T*40+10,3)
def poco(n):
    """Poço dos Desejos: pátio redondo, anel de pedra, água luminosa e cobertura."""
    limpar();random.seed(200+n);T=2;c=1.0
    m=[pedra,lambda *a,**k:pedra(.2,'pdd',(1.18,1.12,1.0)),lambda *a,**k:clara('pdd',musgo=.08),lambda *a,**k:clara('pdd',musgo=.02)][n-1]();tel=[MARR,MARR,AZUL,VERDE][n-1]()
    o,bm=malha('pa',pedra(.3,'pa',(1.02,.98,.9)))
    for r0,r1,q in ((.0001,.34,8),(.35,.62,14),(.63,.92,20)):anel(bm,c,c,0,.07,r0,r1,q,jit=.012,g=.016)
    cob(bm);fim(o,bm,.018)
    if n>=2:
        o,bm=malha('pd',m);anel(bm,c,c,.05,.16,.0001,.74,18);cob(bm);fim(o,bm,.018)
    b=.07 if n==1 else .16
    o,bm=malha('an',m)
    for k in range(3):anel(bm,c,c,b+.14*k,b+.14*(k+1)-.01,.31,.46+(.01 if k%2 else 0),13,ang0=k*.24,ang1=k*.24+6.2832,jit=.01,g=.014)
    cob(bm);fim(o,bm,.022);o,bm=malha('bo',clara() if n>1 else m);anel(bm,c,c,b+.42,b+.49,.29,.5,16,jit=.004);cob(bm);fim(o,bm,.014)
    # água mágica
    w=agua();o,bm=malha('ag',mat('brilho',(.030,.150,.185),None,varia=0,relevo=.5,sujo=0,emit=.35,rug=.08));cil(bm,c,c,b+.2,b+.33,.31,.31,26);fim(o,bm,0)
    l=bpy.data.lights.new('az','POINT');l.energy=1.6;l.color=(.45,.8,.95);l.shadow_soft_size=.12;ob=bpy.data.objects.new('az',l);ob.location=(c,c,b+.62);bpy.context.scene.collection.objects.link(ob)
    zt=b+.49;zp=[1.42,1.52,1.56,1.64][n-1]
    pm=madeira('pst',(.15,.085,.042)) if n<3 else clara()
    o,bm=malha('po',pm);R=.43
    pos=[(c,c-R),(c,c+R)] if n<3 else [(c-R*.72,c-R*.72),(c+R*.72,c-R*.72),(c-R*.72,c+R*.72),(c+R*.72,c+R*.72)]
    for x,y in pos:
        if n<3:caixa(bm,x-.045,x+.045,y-.045,y+.045,b+.1,zp+.02)
        else:cil(bm,x,y,zt,zt+.08,.085,.07,12);cil(bm,x,y,zt+.08,zp-.06,.05,.045,12);cil(bm,x,y,zp-.06,zp+.02,.05,.085,12)
    if n<3:caixa(bm,c-.04,c+.04,c-R-.08,c+R+.08,zp-.04,zp+.04)
    else:caixa(bm,c-.42,c+.42,c-.42,c+.42,zp,zp+.09)
    fim(o,bm,.01)
    o,bm=malha('tl',tel);h=[.36,.42,.5,.58][n-1]
    if n<3:telhas(bm,c-.30,c+.30,c-R-.06,c+R+.06,zp,zp+h*.8,'y',.06,.09,.09);cob(bm);fim(o,bm,0)
    else:
        bm.free();bpy.data.objects.remove(o)
        o,bm=malha('tl',tel);q=7;R0=.58
        for k in range(q):
            for s in range(4):
                a0,a1=math.pi/4+s*math.pi/2,math.pi/4+(s+1)*math.pi/2;r0=R0*1.18*(1-k/q)**1.15+.0;r1=R0*1.18*(1-min(1,(k+1.3)/q))**1.15;za=zp+.08+h*k/q;zb=zp+.08+h*min(1,(k+1.3)/q);p0=Vector((math.cos(a0),math.sin(a0)));p1=Vector((math.cos(a1),math.sin(a1)));t=max(1,round(r0*1.41/.1))
                for i in range(t):
                    f0,f1=i/t+.01,(i+1)/t-.01;vs=[]
                    for r,z in ((r0,za),(max(r1,.01),zb)):
                        for f in (f0,f1):
                            p=(p0*(1-f)+p1*f);vs+=[bm.verts.new((c+p.x*r,c+p.y*r,z)),bm.verts.new((c+p.x*(r+.025),c+p.y*(r+.025),z+.028))]
                    for f in ((0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(1,5,7,3)):bm.faces.new([vs[j] for j in f])
        cob(bm);fim(o,bm,0);o,bm=malha('fi',OURO());cil(bm,c,c,zp+.06+h,zp+.16+h,.05,.03,10);cil(bm,c,c,zp+.16+h,zp+.34+h,.05,0,10);fim(o,bm,.004)
    # sarilho, corda, balde e moedas
    o,bm=malha('sa',madeira('sar',(.2,.12,.06)))
    if n<3:
        for i in range(14):a=6.283*i/14;caixa(bm,c+.06*math.cos(a)-.014,c+.06*math.cos(a)+.014,c-R+.05,c+R-.05,b+.86+.06*math.sin(a)-.014,b+.86+.06*math.sin(a)+.014)
    cil(bm,c+.0,c+.02,b+.55,b+.69,.055,.075,12);fim(o,bm,.004)
    o,bm=malha('co',mat('corda',(.36,.27,.15),None,varia=.1));cil(bm,c,c+.02,b+.69,zp if n>2 else b+.86,.01,.01,6);fim(o,bm,0)
    o,bm=malha('mo',OURO())
    for _ in range(16+8*n):
        a=random.uniform(0,6.28);r=random.uniform(.36,.47) if random.random()<.6 else random.uniform(.55,.8);z=b+.49 if r<.5 else (.16 if n>1 and r<.73 else .075);cil(bm,c+r*math.cos(a),c+r*math.sin(a),z,z+.014,.028,.028,10)
    fim(o,bm,0)
    pts=[(c+.88*math.cos(a),c+.88*math.sin(a),.03,random.uniform(.45,.85)) for a in [6.283*i/10+.2 for i in range(10)]];folhagem('fo',pts,.13);flores(pts,[(.75,.75,.7),(.72,.6,.15),(.6,.06,.08),(.25,.2,.65)][n-1],.13)
    if n>=2:
        for x,y in ((1.72,.62),(.62,1.72)):braseiro_em(x,y,.0,.7)
    sombra();quadro(f'poco_desejos_{n}',-T*32-10,-(zp+h+.55)*ALT+30,T*32+44,T*40+8,3)
def tenda(n):
    """Tenda militar: lona, estrado, estandarte e suprimentos; cresce a cada estágio."""
    limpar();random.seed(300+n);T=2;c=1.0
    lona=mat('lona',(.70,.60,.43),None,varia=.04,relevo=.5,sujo=.4);fx=mat('faixa',[(.34,.20,.10),(.155,.010,.014),(.155,.010,.014),(.03,.07,.17)][n-1],None,varia=.05,relevo=.4,sujo=.4)
    if n>=3:piso(T,pedra(.25,'pso',(1.0,.96,.9)),.06)
    else:
        o,bm=malha('es',madeira('estr',(.23,.145,.075)))
        for i in range(13):caixa(bm,.25+1.5*i/13+.006,.25+1.5*(i+1)/13-.006,.2+random.uniform(-.03,.03),1.8,0,.07)
        fim(o,bm,.008)
    q=[8,12,14,16][n-1];R=[.68,.72,.76,.8][n-1];z1=[.42,.55,.62,.7][n-1];zc=[1.3,1.5,1.7,1.9][n-1]
    A,ba=malha('ln',lona);B,bb=malha('fx',fx);sub=4
    for i in range(q*sub):
        a0,a1=6.283*i/(q*sub),6.283*(i+1)/(q*sub);seg=i//sub
        if seg in ((q-1) if False else -1,):continue
        porta_=abs(((a0+a1)/2)-0.0)<.30 or abs((a0+a1)/2-6.283)<.30
        def rr(a):
            t=(a*q/6.283)%1;return 1-.035*math.sin(t*math.pi)
        b=(ba,bb)[seg%2]
        if not porta_:
            v=[(R*rr(a0)*math.cos(a0),R*rr(a0)*math.sin(a0),.05),(R*rr(a1)*math.cos(a1),R*rr(a1)*math.sin(a1),.05),(R*rr(a1)*math.cos(a1),R*rr(a1)*math.sin(a1),z1),(R*rr(a0)*math.cos(a0),R*rr(a0)*math.sin(a0),z1)];b.faces.new([b.verts.new((c+x,c+y,z)) for x,y,z in v])
        m=8;an=None
        for k in range(m+1):
            f=k/m;r=(R+.1)*(1-f)**1.18;z=z1-.03+(zc-z1)*(f**.82);sag=1-.05*math.sin(((a0*q/6.283)%1)*math.pi)*(1-f)
            ql=[b.verts.new((c+r*sag*math.cos(a0),c+r*sag*math.sin(a0),z)),b.verts.new((c+r*(1-.05*math.sin(((a1*q/6.283)%1 or 0)*math.pi)*(1-f))*math.cos(a1),c+r*(1-.05*math.sin(((a1*q/6.283)%1 or 0)*math.pi)*(1-f))*math.sin(a1),z))]
            if an:b.faces.new((an[0],an[1],ql[1],ql[0]))
            an=ql
        # lambrequim
        r=(R+.1)*(1-.05*math.sin(((a0*q/6.283)%1)*math.pi));f0=.09+.05*math.sin(((i%sub)+.5)/sub*math.pi)
        o_=(bb,ba)[seg%2];o_.faces.new([o_.verts.new((c+(r+.004)*math.cos(x),c+(r+.004)*math.sin(x),z)) for x,z in ((a0,z1-.03),(a1,z1-.03),(a1,z1-.03-f0),(a0,z1-.03-f0))])
    for o,b in ((A,ba),(B,bb)):cob(b);fim(o,b,0)
    o,bm=malha('in',mat('escuro',(.02,.015,.012),None,varia=0,relevo=0,sujo=0));cil(bm,c,c,.05,z1-.02,R*.86,R*.86,20);fim(o,bm,0)
    # abas da entrada
    o,bm=malha('ab',lona)
    for s in (-1,1):
        v=[(R*math.cos(.30),s*R*math.sin(.30),.05),(R+.16,s*(R*math.sin(.30)+.12),.05),(R+.04,s*R*math.sin(.30)*.5,z1),(R*math.cos(.30),s*R*math.sin(.30),z1)];bm.faces.new([bm.verts.new((c+x,c+y,z)) for x,y,z in v])
    cob(bm);fim(o,bm,0)
    o,bm=malha('ou',OURO() if n>1 else madeira());cil(bm,c,c,zc-.03,zc+.06,.05,.04,10);cil(bm,c,c,zc+.06,zc+.16,.045,0,10);fim(o,bm,.004);mastro(c,c,zc+.1,.42)
    # cordas e estacas
    o,bm=malha('cd',mat('corda',(.42,.33,.2),None,varia=.1))
    for i in range(q//2):
        a=6.283*(i+.25)/(q//2);p0=Vector((c+(R+.1)*math.cos(a),c+(R+.1)*math.sin(a),z1-.03));p1=Vector((c+(R+.27)*math.cos(a),c+(R+.27)*math.sin(a),.02));d=(p1-p0).normalized();s=d.cross(Vector((0,0,1))).normalized()*.008;u=s.cross(d).normalized()*.008
        A4=[bm.verts.new(p+e) for p in (p0,p1) for e in (s,u,-s,-u)]
        for k in range(4):bm.faces.new((A4[k],A4[(k+1)%4],A4[4+(k+1)%4],A4[4+k]))
        cil(bm,p1.x,p1.y,0,.09,.016,.016,6)
    fim(o,bm,0)
    armas(1.82,.5,'y')
    if n>=2:
        o,bm=malha('cx',madeira('cx',(.24,.15,.075)))
        for x,y,s in ((.35,1.82,.13),(.62,1.86,.1),(.4,1.8,.09)):z=0 if s!=.09 else .27;caixa(bm,x-s,x+s,y-s,y+s,z,z+2*s)
        fim(o,bm,.012)
    if n>=2:braseiro_em(1.85,1.35,0,.62)
    if n>=3:braseiro_em(1.85,.95 if n<4 else .92,0,.62);espadas(c+R+.12,c,z1+.18,.4,'y')
    folhagem('tf',[(random.uniform(0,2),1.98,0,.4) for _ in range(6)]+[(1.98,random.uniform(0,2),0,.4) for _ in range(6)],.1,(.10,.16,.04))
    sombra();quadro(f'tenda_{n}',-T*32-10,-(zc+.62)*ALT+20,T*32+54,T*40+10,3)
if __name__=='__main__':
    q=sys.argv[1:]
    for f,k in ((salao,'salao'),(poco,'poco'),(tenda,'tenda')):
        if not q or k in q:
            for n in (1,2,3,4):
                if len(q)<2 or str(n) in q:f(n)

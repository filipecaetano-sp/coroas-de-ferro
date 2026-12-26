# Prédios principais em seis estágios, com as peças de produtivos.py: quartel, depósito, academia, campo de tiro, estábulo,
# oficina, embaixada, praça de reunião, mercado, ferraria e taverna. Uso: python principais.py [tipo] [estágio] [amostras]
import produtivos as pr
from produtivos import *
def predio(n,x0,x1,y0,y1,z1,zc,lp=.24,vaos=2,porta_=True,madeirado=None,meio=None,janelas=True):
    """Casa de cumeeira em X no material do estágio: tábua, enxaimel sobre pedra ou cantaria."""
    vm=(y0+y1)/2
    if n==1:tabuas(PAREDE(),x0,x1,y0,y1,0,z1,.10)
    elif n<=3:
        f=meio or (.36 if n==2 else .52);paredes(PEDRA(n),x0,x1,y0,y1,0,z1*f,.09,.18,.008);enxaimel(x0+.01,x1-.005,y0,y1-.005,z1*f,z1,max(3,round((x1-x0)/.30)))
    else:
        paredes(PEDRA(n),x0,x1,y0,y1,0,z1,.095,.20,.008);o,bm=malha('cnt',clara());q=vaos+1
        for i in range(q+1):x=x0+.04+(x1-x0-.08)*i/q;caixa(bm,x-.032,x+.032,y1,y1+.055,0,z1*.86,.004)
        caixa(bm,x0-.03,x1+.03,y1,y1+.035,z1-.05,z1);caixa(bm,x1,x1+.035,y0-.03,y1+.03,z1-.05,z1);caixa(bm,x0-.03,x1+.04,y1,y1+.05,0,.06);caixa(bm,x1,x1+.05,y0-.03,y1+.04,0,.06);fim(o,bm,.008)
    if porta_:porta(x1+.012,vm,0,lp,z1*.72,'y')
    if janelas:[janela(x0+(x1-x0)*(i+.5)/vaos,y1+.005,z1*(.44 if n!=3 else .60),.13,.15,'x',True) for i in range(vaos)]
    empena(x1+.005,y0,y1,z1,zc-.02,PAREDE() if n<4 else PEDRA(n),n<4);cobertura(n,x0,x1,y0,y1,z1,zc)
def lucarna(n,lx,y1,z1,l=.12,h=.22):
    o,bm=malha('luc',REBOCO() if n<4 else PEDRA(n));caixa(bm,lx-l,lx+l,y1-.28,y1-.04,z1+.02,z1+h);fim(o,bm,.004);janela(lx,y1-.04,z1+.05,.12,.13,'x',True);o,bm=malha('tel2',TELHA(max(2,n)));telhas(bm,lx-l,lx+l,y1-.36,y1-.02,z1+h,z1+h+.16,'y',.05,.08,.08,.02);fim(o,bm,.003)
def piramide(tel,cx,cy,r,z0,h,q=7):
    o,bm=malha('tpi',tel)
    for k in range(q):
        a,b=r*(1-k/q),max(.004,r*(1-(k+1.3)/q));za,zb=z0+h*k/q,z0+h*min(1,(k+1.3)/q);V0=[(-1,-1),(1,-1),(1,1),(-1,1)]
        for i in range(4):
            p,s=V0[i],V0[(i+1)%4];m=max(1,round(a/.05))
            for j in range(m):
                f0,f1=j/m+.012,(j+1)/m-.012;L=lambda r_,f,z,e:(cx+(p[0]+(s[0]-p[0])*f)*(r_+e),cy+(p[1]+(s[1]-p[1])*f)*(r_+e),z+e);bm.faces.new([bm.verts.new(v) for v in(L(a,f0,za,.017),L(a,f1,za,.017),L(b,f1,zb,.009),L(b,f0,zb,.009))])
    cob(bm);fim(o,bm,0);o,bm=malha('ouc',OURO());cil(bm,cx,cy,z0+h-.02,z0+h+.10,.032,0,9);fim(o,bm,0)
def torreao(n,cx,cy,t,tz,telh=True,z0=0,h=.46,jan=True):
    """Torre quadrada de cantaria com cimalha; telhado de pirâmide ou ameias."""
    paredes(PEDRA(n),cx-t,cx+t,cy-t,cy+t,z0,tz,.10,.17,.007);o,bm=malha('cns',clara());caixa(bm,cx-t-.03,cx+t+.03,cy-t-.03,cy+t+.03,tz,tz+.05);caixa(bm,cx-t-.02,cx+t+.02,cy-t-.02,cy+t+.02,z0,z0+.07)
    fim(o,bm,.007)
    if jan:janela(cx+t+.002,cy,tz-.30,.10,.17,'y',True);janela(cx,cy+t+.002,tz-.30,.10,.17,'x',True)
    if telh:piramide(TELHA(n),cx,cy,t+.07,tz+.05,h)
    else:ameias(PEDRA(n),cx-t-.04,cx+t+.04,cy-t-.04,cy+t+.04,tz+.05,.15,.09,.06)
def cupula(m,cx,cy,r,z,h=.95,nervos=12,ouro=True):
    o,bm=malha('cup',m);q=9;N=nervos*3
    for k in range(q):
        a,b=1.5708*k/q,1.5708*(k+1)/q
        for i in range(N):
            t0,t1=6.2832*i/N,6.2832*(i+1)/N;bm.faces.new([bm.verts.new((cx+r*math.cos(p)*math.cos(t),cy+r*math.cos(p)*math.sin(t),z+r*h*math.sin(p))) for p,t in((a,t0),(a,t1),(b,t1),(b,t0))][:4 if k<q-1 else 4])
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0006);cob(bm);fim(o,bm,0,True);o,bm=malha('cpn',OURO() if ouro else clara())
    for i in range(nervos):
        t=6.2832*i/nervos
        for k in range(q):a,b=1.5708*k/q,1.5708*(k+1)/q;f=lambda p:(cx+(r+.006)*math.cos(p)*math.cos(t),cy+(r+.006)*math.cos(p)*math.sin(t),z+(r*h+.006)*math.sin(p));ripa(bm,f(a),f(b),.007,.007)
    anel(bm,cx,cy,z-.025,z+.025,r*.96,r*1.05,24,jit=0,g=0);cil(bm,cx,cy,z+r*h-.01,z+r*h+.05,.04,.03,10);cil(bm,cx,cy,z+r*h+.05,z+r*h+.18,.035,0,10);cob(bm);fim(o,bm,0)
def esfera(cx,cy,z,r):
    """Esfera armilar sobre pedestal."""
    o,bm=malha('ped',clara());cil(bm,cx,cy,0,.05,.13,.13,8);cil(bm,cx,cy,.05,z-r-.03,.075,.060,8);cil(bm,cx,cy,z-r-.03,z-r,.095,.095,8);fim(o,bm,.005);o,bm=malha('esf',OURO());n=26
    for ex in(Vector((1,0,0)),Vector((0,1,0)),Vector((.35,.2,.92)).normalized(),Vector((-.5,.6,.62)).normalized()):
        u=ex.cross(Vector((0,0,1)));u=(u if u.length>.1 else Vector((0,1,0))).normalized();v=ex.cross(u)
        for i in range(n):a,b=6.2832*i/n,6.2832*(i+1)/n;c=Vector((cx,cy,z));ripa(bm,c+(u*math.cos(a)+v*math.sin(a))*r,c+(u*math.cos(b)+v*math.sin(b))*r,.008,.014,ex)
    bmesh.ops.create_icosphere(bm,subdivisions=2,radius=r*.28,matrix=Matrix.Translation((cx,cy,z)));fim(o,bm,0,True)
def lajes(x0,x1,y0,y1,p=.29,falta=.0,m=None,z=.036):
    o,bm=malha('pso',m or pedra(.22,'pso',(1.04,1.0,.92)));nx,ny=max(1,round((x1-x0)/p)),max(1,round((y1-y0)/p))
    for i in range(nx):
        for j in range(ny):
            if (i in(0,nx-1) or j in(0,ny-1)) and R_.random()<falta:continue
            caixa(bm,x0+(x1-x0)*i/nx+.006,x0+(x1-x0)*(i+1)/nx-.006,y0+(y1-y0)*j/ny+.006,y0+(y1-y0)*(j+1)/ny-.006,-.03,z+R_.uniform(0,.010),.007)
    fim(o,bm,.010)
def manequim(x,y,e=1,alvo=None):
    """Boneco de treino: poste, travessa e torso de palha."""
    o,bm=malha('mqp',VIGA());cil(bm,x,y,0,.46*e,.020,.018,8);ripa(bm,(x+.12*e,y-.12*e,.32*e),(x-.12*e,y+.12*e,.32*e),.014,.014);[ripa(bm,(x+a*.11,y+b*.11,.012),(x,y,.012),.016,.014) for a,b in((1,0),(-1,0),(0,1),(0,-1))];fim(o,bm,0)
    o,bm=malha('mqt',PALHA());cil(bm,x,y,.16*e,.25*e,.052*e,.066*e,12);cil(bm,x,y,.25*e,.38*e,.066*e,.056*e,12);bmesh.ops.create_icosphere(bm,subdivisions=2,radius=.045*e,matrix=Matrix.Translation((x,y,.44*e)));fim(o,bm,0,True);o,bm=malha('mqc',CORDA());[anel(bm,x,y,z*e,z*e+.014,.055*e,.071*e,14,jit=0,g=0) for z in(.20,.30)];fim(o,bm,0)
    escudo(x+.075*e,y+.075*e,.30*e,.075*e,alvo or CARMIM())
def escudo(x,y,z,r,m,d=(1,1,0)):
    d=Vector(d).normalized();u=Vector((-d.y,d.x,0));v=Vector((0,0,1));c=Vector((x,y,z))
    for mm,k,e in((OURO(),1.0,0),(m,.84,.010)):
        o,bm=malha('esr'+str(e),mm);N=20;A=[bm.verts.new(c+d*(e+.010)+(u*math.cos(6.2832*i/N)+v*math.sin(6.2832*i/N))*r*k) for i in range(N)];B=[bm.verts.new(c+d*(e-.012)+(u*math.cos(6.2832*i/N)+v*math.sin(6.2832*i/N))*r*k) for i in range(N)];bm.faces.new(A);[bm.faces.new((A[i],A[(i+1)%N],B[(i+1)%N],B[i])) for i in range(N)];cob(bm);fim(o,bm,0)
    o,bm=malha('ouc',OURO());bmesh.ops.create_icosphere(bm,subdivisions=2,radius=r*.24,matrix=Matrix.Translation(c+d*.02));fim(o,bm,0,True)
def alvo(x,y,r=.17,giro=0):
    """Alvo de palha virado para +X, em cavalete, com flechas cravadas."""
    z=r+.13;o,bm=malha('avp',VIGA());[ripa(bm,(x-.10,y+s*r*.75,0),(x+.015,y+s*r*.45,z+r*.8),.015,.015) for s in(-1,1)];ripa(bm,(x-.24,y,0),(x,y,z+r*.6),.014,.014);ripa(bm,(x-.03,y-r*.8,z-r*.72),(x-.03,y+r*.8,z-r*.72),.013,.013);fim(o,bm,0)
    o,bm=malha('ava',PALHA());rolo(bm,(x-.035,y,z),(x+.035,y,z),r,24);cob(bm);fim(o,bm,.006)
    for k,(m,q) in enumerate(((LINHO(),.93),(ANIL(),.72),(LINHO(),.52),(CARMIM(),.34),(OURO(),.14))):o,bm=malha('avc%d'%k,m);rolo(bm,(x+.03,y,z),(x+.038+.0022*k,y,z),r*q,24);fim(o,bm,0)
    o,bm=malha('flc',TABUA());o2,b2=malha('flp',LINHO())
    for _ in range(3):
        a=R_.uniform(0,6.28);d=r*R_.uniform(.1,.7);p=Vector((x+.03,y+d*math.cos(a),z+d*math.sin(a)));q=p+Vector((.15,R_.uniform(-.02,.02),R_.uniform(.0,.03)));ripa(bm,p,q,.004,.004)
        for s in(0,1.57):ripa(b2,q-(q-p)*.22,q,.013 if not s else .002,.002 if not s else .013)
    fim(o,bm,0);fim(o2,b2,0)
def aljava(x,y,n=7):
    o,bm=malha('brl',TABUA());cil(bm,x,y,0,.19,.062,.070,12);fim(o,bm,0);o,bm=malha('flc',madeira('ln',(.25,.15,.08)));o2,b2=malha('flp',LINHO())
    for _ in range(n):a=R_.uniform(0,6.28);d=.040*R_.random();p=Vector((x+d*math.cos(a),y+d*math.sin(a),.14));q=p+Vector((R_.uniform(-.03,.03),R_.uniform(-.03,.03),.22));ripa(bm,p,q,.004,.004);ripa(b2,q-(q-p)*.22,q,.012,.002)
    fim(o,bm,0);fim(o2,b2,0)
def sacos(pts,m=None):
    o,bm=malha('sac',m or mat('estopa',(.52,.40,.235),None,varia=.18,relevo=.5,sujo=.4))
    for x,y,z,e in pts:V=bmesh.ops.create_icosphere(bm,subdivisions=3,radius=.085*e,matrix=Matrix.Identity(4))['verts'];k=R_.uniform(0,9);[setattr(v,'co',Vector((v.co.x*1.0*(1+.12*noise.noise(v.co*14+Vector((k,0,0))))+x,v.co.y*.85+y,max(-.045*e,v.co.z*.95)+z+.045*e+(.03*e if v.co.z>.075*e else 0)))) for v in V]
    fim(o,bm,0,True)
def bigorna(x,y,z=0):
    o,bm=malha('tr',TORA());cil(bm,x,y,z,z+.13,.075,.070,12);fim(o,bm,.006);o,bm=malha('big',FERRO());caixa(bm,x-.045,x+.045,y-.030,y+.030,z+.13,z+.155);caixa(bm,x-.028,x+.028,y-.020,y+.020,z+.155,z+.185);caixa(bm,x-.075,x+.075,y-.036,y+.036,z+.185,z+.225);V=bmesh.ops.create_cone(bm,segments=10,radius1=.030,radius2=.004,depth=.09,cap_ends=True,matrix=Matrix.Translation((x+.118,y,z+.207))@Matrix.Rotation(1.5708,4,'Y'));fim(o,bm,.003)
def mesa(x,y,l=.20,w=.11,z=.17,bancos=True,eixo='x',pano_=None):
    P=(lambda a0,a1,b0,b1,c,d:(x+a0,x+a1,y+b0,y+b1,c,d)) if eixo=='x' else (lambda a0,a1,b0,b1,c,d:(x+b0,x+b1,y+a0,y+a1,c,d));o,bm=malha('mes',TABUA())
    for i in range(3):caixa(bm,*P(-l,l,-w+2*w*i/3+.003,-w+2*w*(i+1)/3-.003,z,z+.020))
    for a in(-.75,.75):caixa(bm,*P(a*l-.012,a*l+.012,-w*.8,w*.8,0,z))
    if bancos:
        for s in(-1,1):caixa(bm,*P(-l*.95,l*.95,s*(w+.09)-.032,s*(w+.09)+.032,.090,.106));[caixa(bm,*P(a*l-.010,a*l+.010,s*(w+.09)-.026,s*(w+.09)+.026,0,.09)) for a in(-.7,.7)]
    fim(o,bm,.003)
    if pano_:o,bm=malha('mpn',pano_);caixa(bm,*P(-l*1.03,l*1.03,-w*1.05,w*1.05,z+.018,z+.026));caixa(bm,*P(-l*1.03,l*1.03,w*1.05,w*1.05+.006,z-.075,z+.026));caixa(bm,*P(l*1.03,l*1.03+.006,-w*1.05,w*1.05,z-.075,z+.026));fim(o,bm,0)
def canecas(pts):
    o,bm=malha('can',mat('barro',(.36,.14,.065),None,varia=.4,relevo=.1,rug=.5));[cil(bm,x,y,z,z+.040,.016,.018,9) for x,y,z in pts];fim(o,bm,0)
def barraca_feira(x,y,w,d,cor,frutas,z=.40,eixo='y'):
    """Banca de feira: balcão com caixas de mercadoria e toldo listrado; frente para +Y."""
    o,bm=malha('bca',TABUA());caixa(bm,x-w/2,x+w/2,y-.02,y+.13,0,.17);caixa(bm,x-w/2-.015,x+w/2+.015,y-.035,y+.15,.17,.185);fim(o,bm,.003);o,bm=malha('bcp',VIGA())
    for a in(-1,1):ripa(bm,(x+a*w/2,y-d*.55,0),(x+a*w/2,y-d*.55,z+.10),.016,.016);ripa(bm,(x+a*w/2,y+.16,0),(x+a*w/2,y+.16,z-.05),.016,.016)
    cob(bm);fim(o,bm,0);n=6;o,bm=malha('tla'+str(id(cor)),cor);o2,b2=malha('tlb2',LINHO())
    for i in range(n):
        a,b=x-w/2-.03+(w+.06)*i/n,x-w/2-.03+(w+.06)*(i+1)/n;B=(bm,b2)[i%2]
        for j in range(5):
            f0,f1=j/5,(j+1)/5;P=lambda q,f:(q,y-d*.60+(d*.60+.24)*f,z+.11-.17*f-.022*math.sin(f*3.14));B.faces.new([B.verts.new(v) for v in(P(a,f0),P(b,f0),P(b,f1),P(a,f1))])
        c=(a+b)/2;yy,zz=y+.24,z-.06;B.faces.new([B.verts.new(v) for v in((a,yy,zz),(b,yy,zz),(b,yy+.004,zz-.045),(c,yy+.005,zz-.068),(a,yy+.004,zz-.045))])
    cob(bm);cob(b2);fim(o,bm,0);fim(o2,b2,0);k=len(frutas)
    for i,c in enumerate(frutas):
        fx=x-w/2+w*(i+.5)/k;o,bm=malha('cxf',PAREDE());h=w/k*.44;[caixa(bm,*v) for v in((fx-h,fx+h,y,y+.012,.185,.215),(fx-h,fx+h,y+.115,y+.127,.185,.215),(fx-h,fx-h+.010,y,y+.127,.185,.215),(fx+h-.010,fx+h,y,y+.127,.185,.215))];fim(o,bm,0);o,bm=malha('frt'+str(c),mat('frt'+str(c),c,None,varia=.35,relevo=0,sujo=.3,rug=.5))
        for _ in range(20):bmesh.ops.create_icosphere(bm,subdivisions=1,radius=.0165,matrix=Matrix.Translation((fx+R_.uniform(-h*.75,h*.75),y+R_.uniform(.022,.105),.205+R_.uniform(0,.020))))
        fim(o,bm,0,True)
FRU=[(.60,.075,.030),(.70,.40,.045),(.16,.34,.055),(.55,.20,.035),(.42,.055,.115),(.62,.52,.10)]
def catapulta(x,y,e=1,pronta=True):
    """Catapulta de torção apontada para +X."""
    o,bm=malha('ctp',VIGA());o2,b2=malha('cfe',FERRO());L=.34*e;w=.15*e
    for s in(-1,1):ripa(bm,(x-L,y+s*w,.12*e),(x+L,y+s*w,.12*e),.024*e,.030*e);ripa(bm,(x+.02*e,y+s*w,.12*e),(x+.02*e,y+s*w,.46*e),.022*e,.022*e);ripa(bm,(x-.20*e,y+s*w,.14*e),(x+.01*e,y+s*w,.42*e),.016*e,.016*e);ripa(bm,(x+.24*e,y+s*w,.14*e),(x+.03*e,y+s*w,.42*e),.016*e,.016*e)
    for t in(-.9,-.25,.35,.9):ripa(bm,(x+t*L,y-w,.12*e),(x+t*L,y+w,.12*e),.020*e,.022*e)
    ripa(bm,(x+.02*e,y-w*1.15,.47*e),(x+.02*e,y+w*1.15,.47*e),.026*e,.024*e)
    if pronta:a=Vector((x-.05*e,y,.15*e));b=Vector((x-.40*e,y,.50*e));ripa(bm,a,b,.020*e,.022*e);cil(bm,b.x,b.y,b.z-.02*e,b.z+.03*e,.030*e,.055*e,10);rolo(b2,(x-.05*e,y-w,.16*e),(x-.05*e,y+w,.16*e),.030*e,10)
    cob(bm);cob(b2);fim(o,bm,.003);fim(o2,b2,0)
    for s in(-1,1):
        for t in(-.68,.68):roda_deitada(x+t*L,y+s*(w+.045*e),.095*e,.095*e)
    if pronta:o,bm=malha('blc',BLOCO());bmesh.ops.create_icosphere(bm,subdivisions=2,radius=.045*e,matrix=Matrix.Translation((x-.40*e,y,.55*e)));fim(o,bm,0,True)
def roda_deitada(x,y,z,r):
    """Roda com eixo em Y."""
    o,bm=malha('rda2',VIGA());n=18
    for i in range(n):a,b=6.283*i/n,6.283*(i+1)/n;ripa(bm,(x+r*math.cos(a),y,z+r*math.sin(a)),(x+r*math.cos(b),y,z+r*math.sin(b)),.013,.015,(0,1,0))
    for i in range(6):a=6.283*i/6;ripa(bm,(x,y,z),(x+r*math.cos(a),y,z+r*math.sin(a)),.009,.009,(0,1,0))
    rolo(bm,(x,y-.022,z),(x,y+.022,z),.024,10);cob(bm);fim(o,bm,.002)
def arcada(n,x0,x1,yc,ha,m,ya=None,za=None):
    """Galeria de arcos paralela a X; com ya/za ganha telhado de uma água até a parede."""
    o,bm=malha('arc',clara());l=(x1-x0)/m
    for i in range(m+1):x=x0+l*i;caixa(bm,x-.034,x+.034,yc-.034,yc+.034,0,ha-.12);caixa(bm,x-.048,x+.048,yc-.048,yc+.048,0,.045);caixa(bm,x-.046,x+.046,yc-.046,yc+.046,ha-.14,ha-.11)
    for i in range(m):
        cx=x0+l*(i+.5);r=l/2-.030
        for k in range(8):
            t0,t1=math.pi*k/8+.02,math.pi*(k+1)/8-.02;V=[bm.verts.new((cx+rr*math.cos(t),yc+d,ha-.11+rr*math.sin(t)*.9)) for d in(-.035,.040) for rr,t in((r,t0),(r+.055,t0),(r+.055,t1),(r,t1))];bm.faces.new(V[:4]);bm.faces.new(V[4:]);[bm.faces.new((V[j],V[(j+1)%4],V[4+(j+1)%4],V[4+j])) for j in range(4)]
    cob(bm);caixa(bm,x0-.05,x1+.05,yc-.045,yc+.050,ha+.095,ha+.145);fim(o,bm,.007)
    if ya is not None:meia_agua(x0-.07,x1+.07,ya,yc+.09,za,ha+.14,TELHA(n))
def brasao(x,y,z,l,cor,eixo='y'):
    """Escudo de armas em relevo: campo de cor, faixa e coroa."""
    pts=[(-.5,.5),(.5,.5),(.5,-.05),(.28,-.42),(0,-.62),(-.28,-.42),(-.5,-.05)];P=(lambda a,b,d:(x+d,y+a*l,z+b*l)) if eixo=='y' else (lambda a,b,d:(x+a*l,y+d,z+b*l))
    for m,k,d in((OURO(),1.16,.014),(cor,1.0,.026)):o,bm=malha('brs'+str(d),m);A=[bm.verts.new(P(a*k,b*k,0)) for a,b in pts];B=[bm.verts.new(P(a*k,b*k,d)) for a,b in pts];bm.faces.new(A);bm.faces.new(B);[bm.faces.new((A[i],A[(i+1)%7],B[(i+1)%7],B[i])) for i in range(7)];cob(bm);fim(o,bm,0)
    o,bm=malha('ouc',OURO());pts=[(-.26,-.12),(.26,-.12),(.32,.26),(.14,.06),(0,.32),(-.14,.06),(-.32,.26)];A=[bm.verts.new(P(a,b,.026)) for a,b in pts];B=[bm.verts.new(P(a,b,.036)) for a,b in pts];bm.faces.new(A);bm.faces.new(B);[bm.faces.new((A[i],A[(i+1)%7],B[(i+1)%7],B[i])) for i in range(7)];cob(bm);fim(o,bm,0)
def forja(x,y,z=.0):
    """Fornalha acesa voltada para +Y."""
    o,bm=malha('frj',PEDRA(3));caixa(bm,x-.17,x+.17,y-.13,y+.10,z,z+.17,.006);caixa(bm,x-.17,x-.11,y-.13,y+.10,z+.17,z+.34,.006);caixa(bm,x+.11,x+.17,y-.13,y+.10,z+.17,z+.34,.006);caixa(bm,x-.18,x+.18,y-.14,y+.11,z+.34,z+.40,.006);fim(o,bm,.012);o,bm=malha('fg',FOGO());[cil(bm,x-.08+.03*i,y+.02+.02*(i%3),z+.17,z+.21+.045*(i%3),.026,.003,6) for i in range(6)];fim(o,bm,0);o,bm=malha('brs_',mat('brasa',(1,.16,.015),None,varia=.5,relevo=0,sujo=0,emit=2.2));[bmesh.ops.create_icosphere(bm,subdivisions=1,radius=.022,matrix=Matrix.Translation((x+R_.uniform(-.09,.09),y+R_.uniform(-.05,.08),z+.18))) for _ in range(18)];fim(o,bm,0)
    l=bpy.data.lights.new('b','POINT');l.energy=6;l.color=(1,.42,.12);l.shadow_soft_size=.08;ob=bpy.data.objects.new('b',l);ob.location=(x,y+.20,z+.28);bpy.context.scene.collection.objects.link(ob)
def tabuleta(x,y,z,simbolo,eixo='y'):
    """Tabuleta pendurada em haste de ferro na parede voltada para +X."""
    o,bm=malha('ltf',FERRO());ripa(bm,(x,y,z),(x+.22,y,z),.009,.009);ripa(bm,(x,y,z-.10),(x+.13,y,z),.006,.006);[ripa(bm,(x+a,y,z),(x+a,y,z-.045),.003,.003) for a in(.07,.19)];fim(o,bm,0);o,bm=malha('tbl',TABUA());caixa(bm,x+.045,x+.215,y-.012,y+.012,z-.19,z-.045);fim(o,bm,.006);o,bm=malha('ouc',OURO());f=y+.012;c=x+.13;h=z-.118
    if simbolo=='caneca':caixa(bm,c-.030,c+.022,f,f+.010,h-.042,h+.036);caixa(bm,c+.022,c+.042,f,f+.008,h-.024,h-.014);caixa(bm,c+.022,c+.042,f,f+.008,h+.012,h+.022);caixa(bm,c+.036,c+.044,f,f+.008,h-.024,h+.022)
    elif simbolo=='martelo':caixa(bm,c-.040,c+.040,f,f+.010,h+.008,h+.040);caixa(bm,c-.009,c+.009,f,f+.008,h-.048,h+.010)
    else:[ripa(bm,(c+.040*math.cos(a),f+.005,h+.044*math.sin(a)),(c+.040*math.cos(a+.45),f+.005,h+.044*math.sin(a+.45)),.009,.006,(0,1,0)) for a in[-1.0+.45*i for i in range(11)]]
    fim(o,bm,.001)
def fecha(nome,n,zt,tuf=16):beirada(tuf,.24);sombra();quadro(f'{nome}_{n}',*QUAD(max(zt,1.2)),pr.AM)
# ---------- quartel ----------
def quartel(n):
    limpar();R_.seed(1100+n);z1=[.46,.54,.60,.70,.76,.82][n-1];zc=[.92,1.04,1.12,1.22,1.32,1.40][n-1];chao(1.05,1.05);C=CARMIM()
    x0,x1,y0,y1=.12,[1.30,1.36,1.40,1.34,1.34,1.34][n-1],.12,.76;predio(n,x0,x1,y0,y1,z1,zc,.26,3)
    escudo(x1+.05,(y0+y1)/2,z1+.10,.10,C,(1,0,0)) if n<3 else espadas(x1+.03,(y0+y1)/2,z1+.12,.30,'y')
    if n>=3:lucarna(n,x0+.36,y1,z1);lucarna(n,x0+.86,y1,z1)
    if n>=5:lajes(.98,1.90,1.00,1.90,.23,.25)
    armas(1.74,1.02,'y') if n<4 else armas(1.80,.86,'y');manequim(1.40,1.50,1.0);manequim(1.02,1.66,1.0,ANIL())
    if n>=2:escudos(.64,.98,'x',3,[C,ANIL()])
    if n>=3:manequim(1.66,1.74,1.0)
    if n<4:barril(.24,1.02,0,.075,.18);caixote(.42,1.34,0,.095,.2);pendao(1.60,.30,1.05,C)
    zt=zc+.1
    if n>=4:
        t=[.21,.225,.24][n-4];tz=[1.18,1.34,1.50][n-4];torreao(n,.34,1.46,t,tz,n!=4);porta(.34+t+.012,1.46,0,.18,.34,'y');flamula(.34+t+.03,1.46,tz-.40,.15,.32) if n>4 else None;mastro(.34,1.46,tz+[.20,.52,.52][n-4],.34);zt=tz+.9;pendao(1.62,.14,1.20,C);pendao(1.62,.74,1.20,C)
    if n==6:torreao(n,.26,.26,.17,1.66,True);zt=2.35;[lanterna(x1+.06,(y0+y1)/2+s*.22,z1*.62) for s in(-1,1)]
    fecha('quartel',n,zt)
# ---------- depósito ----------
def deposito(n):
    limpar();R_.seed(1200+n);z1=[.54,.62,.70,.80,.86,.92][n-1];zc=[1.04,1.18,1.28,1.40,1.50,1.58][n-1];chao(1.05,1.05);x0,x1,y0,y1=.14,[1.16,1.24,1.28,1.30,1.32,1.34][n-1],.14,[.94,1.0,1.04,1.06,1.08,1.10][n-1];vm=(y0+y1)/2
    predio(n,x0,x1,y0,y1,z1,zc,.42,3);z=z1+.22
    # viga de içar na empena, com saco pendurado
    o,bm=malha('gru',VIGA());ripa(bm,(x1-.1,vm,zc-.16),(x1+.30,vm,zc-.16),.026,.028);ripa(bm,(x1+.01,vm,zc-.36),(x1+.20,vm,zc-.17),.016,.016);cob(bm);fim(o,bm,.003);o,bm=malha('cda',CORDA());ripa(bm,(x1+.26,vm,zc-.17),(x1+.26,vm,z1*.98),.006,.006);fim(o,bm,0);sacos([(x1+.26,vm,z1*.98-.17,1.0)])
    q=[3,4,5,6,7,8][n-1];P=[(1.52,1.18,0,.13),(1.52,1.46,0,.12),(1.24,1.34,0,.11),(1.52,1.18,.26,.10),(1.70,1.72,0,.11),(1.24,1.62,0,.11),(1.52,1.46,.24,.09),(1.24,1.34,.22,.085)]
    for k,(x,y,zz,s) in enumerate(P[:q]):caixote(x,y,zz,s,R_.uniform(-.12,.12))
    for k in range(min(5,n+1)):barril(.26+.20*k,1.30+(.0 if k%2 else .05),0,.080,.20)
    sacos([(.32+.17*k,1.64+.05*(k%2),0,1.0) for k in range(min(5,n+1))]+([(.40+.17*k,1.65,.11,.95) for k in range(min(4,n))] if n>1 else []))
    zt=zc+.1
    if n>=3:lucarna(n,(x0+x1)/2,y1,z1,.14,.24)
    if n>=4:carroca(1.78,.70,0,.90,False);torreao(n,.30,.30,[.16,.18,.20][n-4],[1.50,1.64,1.80][n-4],True);zt=[2.05,2.2,2.36][n-4]
    if n>=5:flamula(x1+.05,vm-.34,z1-.04,.14,.32);flamula(x1+.05,vm+.34,z1-.04,.14,.32);lajes(1.10,1.90,1.10,1.90,.23,.3)
    if n==6:o,bm=malha('ouc',OURO());[cil(bm,1.72+.05*math.cos(a),1.30+.05*math.sin(a),0,.03+.012*(i%3),.028,.028,10) for i,a in enumerate([0,1.2,2.5,3.8,5.0])];fim(o,bm,0)
    fecha('deposito',n,zt)
# ---------- academia ----------
def academia(n):
    limpar();R_.seed(1300+n);z1=[.52,.60,.66,.78,.86,.94][n-1];zc=[1.02,1.14,1.24,1.34,1.44,1.54][n-1];chao(1.03,1.03,1,1,(.200,.165,.110),.85);x0,x1,y0,y1=.14,[1.02,1.12,1.18,1.22,1.24,1.26][n-1],.14,[.82,.86,.88,.90,.92,.94][n-1];vm=(y0+y1)/2;predio(n,x0,x1,y0,y1,z1,zc,.24,3)
    A=ANIL();flamula(x1+.045,vm,zc-.16,.20,.34,'y',A);o,bm=malha('liv',OURO());xx=x1+.064;[caixa(bm,xx,xx+.008,vm+s*.040-.030,vm+s*.040+.030,zc-.36,zc-.30) for s in(-1,1)];fim(o,bm,0)
    zt=zc+.1;esfera(1.50,1.42,[.40,.44,.48,.52,.56,.60][n-1],[.13,.14,.15,.16,.17,.18][n-1])
    if n>=2:lajes(1.16,1.84,1.10,1.76,.17,.3)
    mesa(.62,1.36,.20,.10,.17,True);o,bm=malha('pap',LINHO());[caixa(bm,.50+.11*i,.57+.11*i,1.32,1.41,.19,.197,.004) for i in range(3)];fim(o,bm,0);folhagem('bux',[(.22,1.10,0,.8),(.22,1.70,0,.9),(1.76,.30,0,.9)]+([(1.76,.76,0,.9)] if n>1 else []),.12,(.075,.150,.036))
    if n==2:t=.17;torreao(3,.32,.32,t,1.10,True);zt=1.75
    if n==3:torreao(3,.34,.34,.20,1.24,True);zt=1.95
    if n>=4:
        r=[.27,.30,.33][n-4];h=[1.18,1.32,1.48][n-4];cx,cy=.42,.40;o,bm=malha('tmo',PEDRA(n));fi=round(h/.11);[anel(bm,cx,cy,h*k/fi+.004,h*(k+1)/fi-.003,r*.72,r,16,k*.37,k*.37+6.283,.004,.007) for k in range(fi)];fim(o,bm,.010);o,bm=malha('cns',clara());anel(bm,cx,cy,h-.02,h+.06,r*.8,r*1.12,22,jit=0,g=0);fim(o,bm,.006);cupula(mat('cupA',(.055,.110,.215),None,varia=0,relevo=.05,sujo=.3,rug=.45,metal=.2),cx,cy,r*1.02,h+.06,.92,12);zt=h+r+.35
        for a in(.0,.785,1.57):janela(cx+(r+.004)*math.cos(a),cy+(r+.004)*math.sin(a),h-.34,.09,.17,'y' if a<.7 else 'x',True) if a!=.785 else None
        arcada(n,x0+.06,x1-.04,y1+.34,z1*.60,4,y1-.01,z1-.03);
        o,bm=malha('lun',OURO());a=Vector((cx+.06,cy+.10,h+.30));b=a+Vector((.26,.26,.20));rolo(bm,a,b,.030,12);rolo(bm,b-(b-a)*.1,b,.040,12);cob(bm);fim(o,bm,0)
    if n>=5:[lanterna(x1+.05,vm+s*.21,z1*.62) for s in(-1,1)]
    fecha('academia',n,zt)
# ---------- campo de tiro ----------
def campo_tiro(n):
    limpar();R_.seed(1400+n);chao(1.05,1.05,1,1,(.215,.165,.090),.90);C=CARMIM();z1=[.34,.40,.46,.54,.58,.62][n-1];x0,x1,y0,y1=.12,.66,.12,1.06
    # abrigo dos arqueiros ao fundo, com a frente aberta para o campo
    if n==1:toldo(.14,1.20,.16,.56,.62,.46,LONA(),C);zt=1.05
    else:
        yb=.62;fundo(.14,1.36,.16,yb,z1,PAREDE() if n<4 else PEDRA(n));esteios([(.18,yb),(.76,yb),(1.32,yb)],0,z1,.036 if n<4 else .044,None if n<4 else clara());cobertura(n,.14,1.36,.14,yb+.04,z1,z1+[0,.34,.38,.42,.46,.50][n-1],.10);empena(1.365,.14,yb+.04,z1,z1+[0,.32,.36,.40,.44,.48][n-1],PAREDE() if n<4 else PEDRA(n),n<4);zt=z1+.75
    mesa(.60,.42,.16,.07,.15,False);aljava(1.06,.46);aljava(1.22,.44)
    k=[2,3,3,3,4,4][n-1]
    for i in range(k):alvo(.42+.0*i,1.06+.80*i/(k-1 if k>1 else 1)*(1 if k>2 else .8),[.165,.165,.17,.175,.150,.155][n-1]) if k<4 else alvo(.42,.98+.29*i,.135)
    # raias: linha de tiro, cordas e estacas
    o,bm=malha('cal',mat('cal',(.80,.76,.66),None,varia=.1,relevo=0,sujo=.2))
    for i in range(k+1):y=.90+1.0*i/k;ripa(bm,(.62,y,.010),(1.62,y,.010),.012,.003)
    ripa(bm,(1.62,.90,.010),(1.62,1.90,.010),.016,.003);fim(o,bm,0);[aljava(1.76,.98+.88*i/(k-1)) for i in range(k)]
    cercado([(.10,.90),(.10,1.94),(1.0,1.94)],0,.20,.25);
    if n>=3:manequim(1.50,.34,.95);arcos(1.72,.62)
    else:arcos(1.62,.52)
    if n>=2:pendao(1.86,.80,.98,C,.85)
    if n>=4:torreao(n,.30,.34,[.20,.215,.23][n-4],[1.16,1.30,1.44][n-4],n!=4);zt=[1.75,2.05,2.2][n-4];mastro(.30,.34,[1.42,1.80,1.94][n-4],.30)
    if n>=5:flamula(1.40,.38,z1+.10,.16,.30,'y',C);pendao(1.86,1.94,.98,ANIL(),.85)
    if n==6:o,bm=malha('ouc',OURO());fim(o,bm,0);braseiro_em(1.86,.36,0,.7);escudo(.55,.34,1.12,.09,C,(1,0,0))
    fecha('campo_tiro',n,zt)
def arcos(x,y):
    """Cavalete com arcos longos."""
    o,bm=malha('cve',VIGA());ripa(bm,(x,y-.17,.26),(x,y+.17,.26),.012,.012);[ripa(bm,(x,y+s*.17,0),(x,y+s*.17,.27),.013,.013) for s in(-1,1)];fim(o,bm,0);o,bm=malha('arq',madeira('ln',(.30,.17,.08)));o2,b2=malha('crd',LINHO())
    for i in range(4):
        b=y-.12+.08*i;q=9;f=lambda t:(x+.03+.075*math.cos(t),b,.25+.23*math.sin(t));[ripa(bm,f(-1.45+2.9*j/q),f(-1.45+2.9*(j+1)/q),.007,.007,(0,1,0)) for j in range(q)];ripa(b2,f(-1.45),f(1.45),.0025,.0025)
    fim(o,bm,0);fim(o2,b2,0)
# ---------- estábulo ----------
def cavalo(x,y,giro=0,cor=(.20,.095,.045),e=1,manta=None):
    """Cavalo parado: volumes lisos unidos por remalha; crina e cauda de fios."""
    o,bm=malha('cav',mat('cav'+str(cor),cor,None,varia=0,relevo=.05,sujo=.35,rug=.6));S=lambda p,r,q=(1,1,1):bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1,matrix=Matrix.Translation(p)@Matrix.Diagonal((r*q[0],r*q[1],r*q[2],1)))
    S((0,0,.255),.070,(1.75,.92,1.0));S((.085,0,.262),.068,(1,.92,1.08));S((-.090,0,.268),.070,(1,.95,1.05))
    for t in range(7):f=t/6;S((.125+.075*f,0,.295+.125*f),.044-.013*f,(1,.72,1.1))
    S((.215,0,.425),.029,(1.1,.85,1));S((.245,0,.400),.023,(1.2,.8,1));S((.268,0,.380),.017,(1.1,.85,1));[S((.200,s*.014,.462),.008,(.8,.6,1.9)) for s in(-1,1)]
    for a in(.105,-.110):
        for s in(-1,1):
            d=.014 if a>0 else -.010
            for t in range(9):f=t/8;S((a+d*math.sin(f*3.14)*(1 if a>0 else 1.6),s*.036,.225-.215*f),.027-.014*min(1,f*1.7))
            S((a+.004,s*.036,.010),.015,(1.1,1,.8))
    M=Matrix.Translation((x,y,0))@Matrix.Rotation(giro,4,'Z')@Matrix.Scale(e,4)
    fim(o,bm,0,True);r=o.modifiers.new('r','REMESH');r.mode='VOXEL';r.voxel_size=.0075;r.use_smooth_shade=True;s_=o.modifiers.new('s','SMOOTH');s_.iterations=3;o.matrix_world=M
    o,bm=malha('crn',mat('crina',(.035,.022,.015),None,varia=.4,relevo=0,sujo=.2))
    for _ in range(150):
        f=R_.random();p=Vector((.105+.090*f,R_.uniform(-.004,.004),.335+.120*f));q=p+Vector((-.030-.02*R_.random(),R_.choice((-1,1))*.020,-.045*R_.random()-.01));u=Vector((.006,0,.006));bm.faces.new([bm.verts.new(v) for v in(p-u,p+u,q+u*.4,q-u*.4)])
    for _ in range(90):p=Vector((-.155,R_.uniform(-.008,.008),.300));q=p+Vector((-.040-.03*R_.random(),R_.uniform(-.02,.02),-.15-.05*R_.random()));m_=(p+q)/2+Vector((-.022,0,.03));u=Vector((0,.006,0));bm.faces.new([bm.verts.new(v) for v in(p-u,p+u,m_+u,m_-u)]);bm.faces.new([bm.verts.new(v) for v in(m_-u,m_+u,q+u*.3,q-u*.3)])
    fim(o,bm,0);o.matrix_world=M
    if manta:
        o,bm=malha('mnt',manta);q=8
        for i in range(q):a,b=-1.25+2.5*i/q,-1.25+2.5*(i+1)/q;f=lambda t,X:(X,.074*math.sin(t),.262+.078*math.cos(t));bm.faces.new([bm.verts.new(v) for v in(f(a,-.075),f(a,.070),f(b,.070),f(b,-.075))])
        cob(bm);fim(o,bm,0);o.matrix_world=M;o,bm=malha('sel',mat('couro',(.23,.115,.055),None,varia=.2,sujo=.4));bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1,matrix=Matrix.Translation((0,0,.338))@Matrix.Diagonal((.045,.034,.014,1)));fim(o,bm,0,True);o.matrix_world=M
BAIO,CASTANHO,TORDILHO,NEGRO=(.30,.150,.060),(.185,.080,.038),(.52,.50,.47),(.050,.040,.036)
def estabulo(n):
    limpar();R_.seed(1500+n);z1=[.46,.52,.56,.62,.66,.70][n-1];zc=[.88,1.0,1.08,1.16,1.24,1.32][n-1];chao(1.05,1.05,1,1,(.205,.150,.080),.95);x0,x1,y0,y1=.12,1.50,.12,.70
    # baias abertas para o terreiro
    fundo(x0,x1,y0,y1,z1,PAREDE() if n<3 else PEDRA(n));k=4;l=(x1-x0)/k;mm=clara() if n>=4 else VIGA();esteios([(x0+.04+(x1-x0-.08)*i/k,y1) for i in range(k+1)],0,z1,.036 if n<4 else .046,mm)
    o,bm=malha('fre',VIGA());ripa(bm,(x0-.05,y1,z1-.01),(x1+.05,y1,z1-.01),.030,.032);[ripa(bm,(x0+l*i+l/2,y1+.004,.20),(x0+l*i+l/2+.0,y1+.004,.215),l*.42,.006) for i in range(0)];cob(bm);fim(o,bm,.003)
    for i in range(k):
        a,b=x0+l*i+.075,x0+l*(i+1)-.045
        if i==1:continue
        o,bm=malha('mpr',TABUA());[ripa(bm,(a,y1+.012,.045+.052*j),(b,y1+.012,.045+.052*j),.007,.023) for j in range(5)];ripa(bm,(a+.01,y1+.022,.03),(b-.01,y1+.022,.26),.006,.014,(0,1,0));cob(bm);fim(o,bm,.002)
    empena(x1+.005,y0,y1+.03,z1,zc-.02,PAREDE() if n<4 else PEDRA(n),n<4);paredes(PEDRA(n),x1-.05,x1,y0,y1,0,z1,.09,.18,.008) if n>=3 else tabuas(PAREDE(),x1-.05,x1,y0,y1,0,z1,.10);cobertura(n,x0,x1,y0,y1+.03,z1,zc)
    tabuleta(x1+.01,(y0+y1)/2+.02,z1+.24,'ferradura');C=CARMIM()
    cavalo(x0+l*2.5,y1-.13,1.5708,CASTANHO,1.0);cavalo(1.28,1.34,2.5,BAIO,1.12,C if n>=3 else None)
    if n>=2:cavalo(.62,1.44,.5,TORDILHO,1.12,ANIL() if n>=4 else None)
    if n>=5:cavalo(x0+l*3.5,y1-.13,1.5708,NEGRO,1.0)
    cercado([(1.92,1.02),(1.92,1.92),(.16,1.92),(.16,1.02)],0,.23,.25)
    # cocho e feno
    o,bm=malha('tq',PEDRA(3) if n>=3 else PAREDE());X=.94;caixa(bm,X-.20,X+.20,1.66,1.70,0,.13);caixa(bm,X-.20,X+.20,1.80,1.84,0,.13);caixa(bm,X-.20,X-.16,1.66,1.84,0,.13);caixa(bm,X+.16,X+.20,1.66,1.84,0,.13);fim(o,bm,.008);o,bm=malha('ag',AGUA());caixa(bm,X-.17,X+.17,1.69,1.81,0,.10);fim(o,bm,0)
    meda(1.74,.36,0,.17,.38);zt=zc+.1
    if n>=2:meda(1.76,.72,0,.13,.26)
    if n>=3:lucarna(n,x0+.44,y1+.03,z1,.12,.22);lucarna(n,x0+.98,y1+.03,z1,.12,.22)
    if n>=4:torreao(n,x0+.18,y0+.18,[.17,.185,.20][n-4],[1.26,1.40,1.56][n-4],True);zt=[1.85,2.0,2.15][n-4]
    if n>=5:flamula(x1+.05,.24,z1+.02,.13,.30);flamula(x1+.05,.62,z1+.02,.13,.30)
    if n==6:pendao(1.92,.98,1.05,C);pendao(1.92,1.92,1.05,ANIL())
    fecha('estabulo',n,zt)
# ---------- oficina ----------
def oficina(n):
    limpar();R_.seed(1600+n);z1=[.56,.62,.68,.76,.82,.88][n-1];zc=[.98,1.10,1.18,1.28,1.38,1.46][n-1];chao(1.05,1.05);x0,x1,y0,y1=.12,1.18,.12,.86;solo('srg',[(.20,1.0),(1.1,1.0),(1.2,1.7),(.3,1.75)],.010,SERRAGEM())
    fundo(x0,x1,y0,y1,z1,PAREDE() if n<3 else PEDRA(n));mm=VIGA() if n<4 else clara();esteios([(x1-.04,y1),((x0+x1)/2,y1),(x0+.04,y1),(x1-.04,y0+.05)],0,z1,.042 if n<4 else .052,mm);o,bm=malha('fre',VIGA());ripa(bm,(x0-.05,y1,z1-.01),(x1+.05,y1,z1-.01),.034,.034);ripa(bm,(x1-.04,y0-.02,z1-.01),(x1-.04,y1+.05,z1-.01),.034,.034)
    for x,s in((x1-.04,-1),((x0+x1)/2,-1),((x0+x1)/2,1),(x0+.04,1)):ripa(bm,(x,y1,z1-.22),(x+s*.18,y1,z1-.02),.018,.022)
    cob(bm);fim(o,bm,.004);empena(x1+.005,y0-.02,y1+.02,z1,zc-.02,PAREDE() if n<4 else PEDRA(n),n<4);cobertura(n,x0,x1,y0-.02,y1+.02,z1,zc);tabuleta(x1+.02,(y0+y1)/2,z1+.18,'martelo')
    mesa(.50,.66,.22,.09,.17,False);roda_deitada(.90,.80,.15,.15);bigorna(.86,.58)
    # máquina de cerco no pátio
    catapulta(1.42,1.36,[.86,.92,.98,1.04,1.08,1.12][n-1],n>1);tabuado(.52,1.50,0,.50,.22,[2,3,3,4,4,5][n-1]);[roda_deitada(.36+.13*i,1.80,.13,.13) for i in range(min(4,n+1))]
    zt=zc+.1
    if n>=2:barril(1.62,.92,0,.075,.18);toras(.46,1.24,0,.52,.052,[3,2] if n<4 else [4,3,2])
    if n>=3:grua(1.70,.44,0,1.08,.50,1.9);blocos(1.46,.52,0,2,1,1,.11)
    if n>=4:chamine(x0+.20,y0+.16,zc-.36,zc+.14,.070,PEDRA(n));lucarna(n,(x0+x1)/2,y1+.02,z1,.13,.23);sacos([(1.84,1.02,0,.8)])
    if n>=5:torreao(n,x0+.18,y0+.18,[.18,.20][n-5],[1.60,1.76][n-5],True);zt=[2.2,2.35][n-5];flamula(x1+.05,y0+.12,z1+.02,.13,.30)
    if n==6:pendao(1.90,1.84,1.10,CARMIM());pendao(1.90,.86,1.10,CARMIM())
    fecha('oficina',n,zt)
# ---------- embaixada ----------
CORES=lambda:[CARMIM(),ANIL(),mat('verde',(.035,.120,.045),None,varia=.08,rug=.85,relevo=.25,sujo=.32),mat('ambar',(.52,.270,.035),None,varia=.08,rug=.85,relevo=.25,sujo=.32),mat('roxo',(.110,.030,.140),None,varia=.08,rug=.85,relevo=.25,sujo=.32)]
def embaixada(n):
    limpar();R_.seed(1700+n);K=CORES();z1=[.56,.64,.72,.84,.92,1.0][n-1];zc=[1.06,1.18,1.28,1.38,1.48,1.58][n-1];chao(1.04,1.04,1,1,(.200,.165,.110),.85);x0,x1,y0,y1=.16,[1.10,1.18,1.22,1.26,1.28,1.30][n-1],.20,[.92,.96,1.0,1.02,1.04,1.06][n-1];vm=(y0+y1)/2
    predio(n,x0,x1,y0,y1,z1,zc,.28,3);brasao(x1+.03,vm,z1+.13,.17,K[0]);[flamula(x1+.045,vm+s*.27,z1-.03,.13,.32,'y',K[1+(s>0)]) for s in(-1,1)] if n>=2 else None
    if n>=2:lajes(1.18,1.90,.34,1.86,.18,.30)
    # bandeiras dos aliados em arco no adro
    q=[2,3,4,5,5,5][n-1];P=[(1.74,.36),(1.80,.78),(1.74,1.20),(1.46,1.52),(1.06,1.72)];[pendao(*P[i],[1.0,1.08,1.14,1.2,1.26,1.32][n-1],K[i]) for i in range(q)]
    o,bm=malha('deg',clara());[caixa(bm,x1,x1+.20-.06*i,vm-.22+.03*i,vm+.22-.03*i,.035*i,.035*(i+1),.004) for i in range(3)];fim(o,bm,.006)
    folhagem('bux',[(x0+.16+.30*i,y1+.16,0,.75) for i in range(4)],.12,(.075,.150,.036));flores([(x0+.16+.30*i,y1+.18,.04,.7) for i in range(4)],(.62,.06,.08),.13)
    if n>=3:mesa(.66,1.52,.20,.10,.17,True,'x',K[1]);canecas([(.58,1.50,.196),(.74,1.54,.196)])
    if n<3:barril(.34,1.50,0,.075,.18);caixote(.56,1.58,0,.09,.2)
    zt=zc+.1
    if n>=3:lucarna(n,(x0+x1)/2,y1,z1,.15,.26)
    if n>=4:
        t=[.17,.185,.20][n-4];[torreao(n,x0+.10,yy,t,[1.44,1.58,1.74][n-4],True) for yy in((y0+.10,) if n==4 else (y0+.10,y1-.04))];zt=[2.05,2.2,2.4][n-4]
        if n==6:arcada(n,x0+.34,x1-.04,y1+.30,z1*.56,3,y1-.01,z1-.06)
    if n>=5:[braseiro_em(x1+.30,vm+s*.32,.036,.62) for s in(-1,1)]
    if n>=5:
        o,bm=malha('tpt',K[0]);caixa(bm,x1+.20,1.90,vm-.10,vm+.10,.036,.056);fim(o,bm,0)
    fecha('embaixada',n,zt)
# ---------- praça de reunião ----------
def praca_reuniao(n):
    limpar();R_.seed(1800+n);K=CORES();C=K[0];chao(1.06,1.06,1,1,(.200,.160,.100),.92);zt=1.5
    if n>=2:lajes(.16,1.86,.16,1.86,.24,.22 if n<4 else .06,None if n<4 else clara('psc',musgo=.1))
    # estrado de comando com o estandarte do reino
    h=[.12,.16,.20,.24,.28,.32][n-1];o,bm=malha('etr',TABUA() if n<3 else PEDRA(n));x0,x1,y0,y1=.24,.96,.30,1.06
    if n<3:[caixa(bm,x0+(x1-x0)*i/9+.004,x0+(x1-x0)*(i+1)/9-.004,y0,y1,h-.03,h) for i in range(9)];[caixa(bm,x,x+.05,y,y+.05,0,h-.03) for x in(x0+.02,x1-.07) for y in(y0+.02,(y0+y1)/2,y1-.07)]
    else:
        for i in range(5):
            for j in range(5):caixa(bm,x0+(x1-x0)*i/5+.004,x0+(x1-x0)*(i+1)/5-.004,y0+(y1-y0)*j/5+.004,y0+(y1-y0)*(j+1)/5-.004,0,h,.006)
    fim(o,bm,.008);o,bm=malha('deg',PEDRA(3) if n>1 else TABUA());[caixa(bm,x1,x1+.21-.07*i,.50,.86,h*i/3,h*(i+1)/3,.004) for i in range(3)];fim(o,bm,.006)
    H=h+[1.05,1.18,1.30,1.44,1.56,1.70][n-1];o,bm=malha('pnh',VIGA());cil(bm,.42,.68,h,H,.030,.022,10);ripa(bm,(.45,.36,H-.08),(.45,1.0,H-.08),.018,.018);[ripa(bm,(.42+a*.16,.68+b*.16,h),(.42,.68,h+.34),.016,.016) for a,b in((1,0),(-1,0),(0,1),(0,-1))];cob(bm);fim(o,bm,.002);o,bm=malha('pnp',C);pano(bm,.475,.68,H-.10-[.56,.62,.70,.78,.84,.92][n-1],H-.10,.52,'y',.15,.022);fim(o,bm,0)
    o,bm=malha('ouc',OURO());cil(bm,.42,.68,H,H+.12,.045,0,10);[cil(bm,.45,.68+s*.33,H-.09,H-.05,.026,.026,8) for s in(-1,1)];ripa(bm,(.49,.42,H-.095),(.49,.94,H-.095),.006,.014);fim(o,bm,0);brasao(.50,.68,H-.10-[.24,.27,.30,.34,.37,.40][n-1],.24,C)
    # mesa de campanha com mapa
    mesa(1.36,1.30,.20,.13,.18,False,'y');o,bm=malha('pap',mat('perg',(.62,.48,.28),None,varia=.05,relevo=.1,sujo=.3));caixa(bm,1.25,1.47,1.14,1.46,.200,.206,.002);fim(o,bm,0);o,bm=malha('mpc',C);[cil(bm,1.30+.05*i,1.22+.09*i,.206,.236,.012,.004,8) for i in range(3)];fim(o,bm,0);o,bm=malha('mpd',ANIL());[cil(bm,1.42-.04*i,1.24+.08*i,.206,.236,.012,.004,8) for i in range(3)];fim(o,bm,0)
    q=[(1.62,.40),(.36,1.62),(1.72,1.72),(1.02,1.76)];[braseiro_em(x,y,0,[.7,.75,.8,.85,.9,.95][n-1]) for x,y in q[:[1,2,2,3,4,4][n-1]]]
    armas(1.76,.86,'y');escudos(.86,1.44,'x',3,[C,ANIL()])
    if n>=3:[pendao(x,y,1.05,K[k],.9) for k,(x,y) in((1,(1.20,.22)),(2,(.22,1.24)))]
    if n>=4:
        # pórtico de pedra ao fundo
        o,bm=malha('cns',clara());X=.13;[caixa(bm,X,X+.11,y,y+.11,0,1.02+.10*(n-4)) for y in(.20,1.06)];caixa(bm,X-.02,X+.13,.16,1.21,1.02+.10*(n-4),1.14+.10*(n-4));fim(o,bm,.010);[escudo(X+.13,y+.055,.78+.08*(n-4),.075,ANIL(),(1,0,0)) for y in(.20,1.06)]
    if n>=5:[boneco(x,y,.036,1.05,K[k]) for k,(x,y) in enumerate(((1.04,.24),(1.04,1.12)))]
    if n==6:
        o,bm=malha('ped',clara());caixa(bm,1.50,1.74,1.10,1.12,0,.02);fim(o,bm,0);espadas(.985,.68,.17,.26,'y')
    fecha('praca_reuniao',n,H+.15)
# ---------- mercado ----------
def mercado(n):
    limpar();R_.seed(1900+n);K=CORES();chao(1.06,1.06,1,1,(.215,.170,.105),.92);zt=1.05
    if n>=3:lajes(.16,1.88,.16,1.88,.21,.25 if n<5 else .08)
    if n<=2:
        P=[(.52,.62,.62,K[0],FRU[:3]),(1.34,.56,.62,K[1],FRU[3:6]),(.60,1.42,.62,K[2],[FRU[1],FRU[4],FRU[2]])];[barraca_feira(x,y,w,.36,c,f,.46) for x,y,w,c,f in P[:n+1]];carroca(1.62,1.34,0,1.0,False)
        [cesto(1.10+.15*i,1.60+.03*(i%2),0,.07,FRU[i]) for i in range(3)];barril(.20,1.0,0,.075,.18);sacos([(1.02,.98,0,.9),(1.18,1.02,0,.8)])
    else:
        z1=[0,0,.60,.68,.76,.84][n-1];zc=z1+[0,0,.52,.56,.62,.66][n-1];x0,x1,y0,y1=.14,1.36,.14,.80
        if n==3:predio(3,x0,x1,y0,y1,z1,zc,.30,3)
        else:
            # lonja: salão sobre arcada aberta
            predio(n,x0,x1,y0,y1-.02,z1,zc,.30,3,True,None,None,False);arcada(n,x0+.04,x1-.02,y1+.28,z1*.66,4,y1-.03,z1-.02)
        barraca_feira(.46,1.36,.52,.30,K[0],FRU[:3],.42);barraca_feira(1.10,1.42,.52,.30,K[2] if n<5 else K[1],FRU[3:6],.42);tabuleta(x1+.02,(y0+y1)/2+.18,z1+.10,'caneca') if False else brasao(x1+.03,(y0+y1)/2,z1+.12,.15,K[3])
        carroca(1.72,.46,0,.95,False);[cesto(1.56+.0*i,1.0+.15*i,0,.065,FRU[i]) for i in range(3)];sacos([(1.76,1.16,0,.9),(1.80,1.34,0,.8)]);barril(1.78,1.62,0,.075,.18);zt=zc+.1;lucarna(n,x0+.40,y1-.02,z1,.13,.23);lucarna(n,x0+.88,y1-.02,z1,.13,.23)
        if n>=4:barraca_feira(1.66,1.80,.40,.24,K[3],[FRU[2],FRU[5]],.38) if n>=5 else None
        if n>=5:torreao(n,x0+.17,y0+.17,[.17,.19][n-5],[1.60,1.78][n-5],True);zt=[2.2,2.4][n-5];flamula(x1+.05,y0+.10,z1-.02,.13,.30,'y',K[3])
        if n==6:pendao(1.92,.86,1.10,K[3]);pendao(1.92,.10,1.10,K[0])
    fecha('mercado',n,zt)
# ---------- ferraria ----------
def ferraria(n):
    limpar();R_.seed(2000+n);z1=[.54,.60,.66,.74,.80,.86][n-1];zc=[.96,1.08,1.18,1.28,1.36,1.46][n-1];chao(1.03,1.03,1,1,(.140,.110,.080),.95);x0,x1,y0,y1=.12,1.02,.12,.90;C=CARMIM()
    predio(n,x0,x1,y0,y1,z1,zc,.24,2,True,None,None,False);chamine(x0+.62,y0+.30,zc-.40,zc+[.18,.22,.26,.30,.34,.38][n-1],.095,PEDRA(max(3,n)));tabuleta(x1+.02,y1-.16,z1*.96,'martelo')
    # telheiro da forja
    yb=1.46;za=z1-.03;zb=z1-.20;meia_agua(x0-.02,x1+.02,y1-.01,yb+.06,za,zb,TELHA(max(2,n)));esteios([(x0+.05,yb),((x0+x1)/2,yb),(x1-.05,yb)],0,zb-.02,.034 if n<4 else .044,None if n<4 else clara());forja(x0+.30,y1+.17);bigorna(x0+.66,y1+.34);barril(x0+.12,yb-.10,0,.070,.17)
    if n>=2:forja(x1+.32,y0+.30) if n>=5 else None;barril(1.24,1.30,0,.08,.19)
    armas(1.60,.72,'y');boneco(1.44,1.50,0,1.05,C);zt=zc+.45
    if n>=2:escudos(.60,1.72,'x',3,[C,ANIL()]);boneco(1.66,1.64,0,1.05,ANIL())
    if n>=3:monte_minerio(1.64,.28,.17,.14,60);lucarna(n,x0+.24,y1,z1,.11,.20)
    if n<3:monte_minerio(1.52,.30,.14,.10,40);toras(1.12,1.76,0,.36,.045,[3,2])
    if n>=4:vagonete(1.34,.98,.012,'y');lajes(1.14,1.86,1.26,1.86,.18,.3);caixote(1.22,1.72,0,.085,.3)
    if n>=5:torreao(n,x0+.16,y0+.16,[.17,.185][n-5],[1.56,1.70][n-5],True);zt=[2.1,2.3][n-5];flamula(x1+.05,y0+.13,z1-.02,.13,.30)
    if n==6:pendao(1.88,1.20,1.10,C);pendao(1.88,.42,1.10,C);[lanterna(x1+.06,(y0+y1)/2+s*.19,z1*.6) for s in(-1,1)]
    fecha('ferraria',n,zt)
# ---------- taverna ----------
def taverna(n):
    limpar();R_.seed(2100+n);z1=[.52,.74,.80,.88,.94,1.0][n-1];zc=z1+[.48,.50,.52,.56,.60,.64][n-1];chao(1.03,1.03,1,1,(.200,.150,.090),.92);x0,x1,y0,y1=.14,[1.16,1.22,1.26,1.28,1.30,1.32][n-1],.14,[.90,.92,.94,.96,.98,1.0][n-1];vm=(y0+y1)/2
    if n==1:predio(1,x0,x1,y0,y1,z1,zc,.24,3)
    else:
        # térreo de pedra, sobrado de enxaimel em balanço
        zp=z1*.50;paredes(PEDRA(n),x0,x1,y0,y1,0,zp,.09,.18,.008);enxaimel(x0-.03,x1+.05,y0-.03,y1+.05,zp,z1,5);[janela(x0+(x1-x0)*(i+.5)/3,y1+.055,zp+.10,.13,.16,'x',True) for i in range(3)];[janela(x0+(x1-x0)*(i+.5)/3,y1+.005,zp*.36,.11,.13,'x',True) for i in(0,2)];porta(x1+.012,vm,0,.24,zp*.84,'y');[janela(x1+.055,vm+s*.22,zp+.10,.12,.15,'y',True) for s in(-1,1)];empena(x1+.055,y0-.03,y1+.05,z1,zc-.02,REBOCO(),True);janela(x1+.075,vm,z1+.10,.12,.14,'y',True);cobertura(n,x0-.03,x1+.05,y0-.03,y1+.05,z1,zc,.10)
    tabuleta(x1+(.05 if n>1 else .01),y1-.10,z1*(.50 if n>1 else .92)-.0,'caneca');chamine(x0+.26,y0+.22,zc-.34,zc+.16,.075,PEDRA(max(3,n)));lanterna(x1+.07,vm+.20,z1*.34)
    if n>=2:lajes(1.10,1.90,1.10,1.90,.22,.4)
    M=[(.52,1.46,'x'),(1.52,1.52,'y'),(1.62,.60,'y'),(1.02,1.70,'x')][:[1,2,3,3,4,4][n-1]]
    for x,y,e in M:mesa(x,y,.17,.095,.16,True,e);canecas([(x+R_.uniform(-.06,.06),y+R_.uniform(-.06,.06),.186) for _ in range(4)])
    barril(.24,1.24,0,.085,.21);barril(.24,1.78,0,.085,.21) if n>1 else None;o,bm=malha('cer',PALHA());fim(o,bm,0);zt=zc+.25
    if n>=3:
        # parreiral sobre as mesas
        o,bm=malha('prg',VIGA());[ripa(bm,(x,y,0),(x,y,.44),.018,.018) for x in(.26,.80) for y in(1.24,1.70)];[ripa(bm,(x,1.16,.45),(x,1.78,.45),.014,.016) for x in(.26,.44,.62,.80)];[ripa(bm,(.18,y,.42),(.88,y,.42),.014,.016) for y in(1.24,1.70)];cob(bm);fim(o,bm,.002);folhagem('vid',[(R_.uniform(.22,.84),R_.uniform(1.18,1.76),.42,.34) for _ in range(15)],.12,(.085,.170,.040));lucarna(n,(x0+x1)/2,y1+.05,z1,.14,.24)
    if n>=4:o,bm=malha('brg',TABUA());[rolo(bm,(1.80,.98+.15*i,.075+.13*k),(1.62,.98+.15*i,.075+.13*k),.070,14) for k in range(2) for i in range(3-k)];cob(bm);fim(o,bm,.006)
    if n>=5:torreao(n,x0+.12,y1-.02,[.17,.185][n-5],[1.56,1.70][n-5],True);zt=[2.15,2.35][n-5];folhagem('bux',[(1.44,.16,0,.9),(1.44,1.0,0,.7)],.12,(.075,.150,.036))
    if n==6:pendao(1.90,.22,1.12,CARMIM());pendao(1.90,1.86,1.12,CARMIM());lucarna(n,x0+.26,y1+.05,z1,.11,.20)
    fecha('taverna',n,zt)
TIPOS={f.__name__:f for f in(quartel,deposito,academia,campo_tiro,estabulo,oficina,embaixada,praca_reuniao,mercado,ferraria,taverna)}
if __name__=='__main__':
    q=sys.argv[1:];pr.AM=int(q[2]) if len(q)>2 else 48
    for k,f in TIPOS.items():
        if not q or k in q[0].split(','):
            for n in range(1,7):
                if len(q)<2 or q[1]=='0' or str(n) in q[1].split(','):TOM[0]=OFICIO[k];f(n);print(k,n,flush=True)

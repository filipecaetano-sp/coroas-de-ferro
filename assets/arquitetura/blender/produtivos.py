# Serraria, fazenda, hospital, tenda militar, pedreira e mina: seis estágios cada, na luz, na escala e nos materiais da cidade.
# Base de 2×2 células (origem no canto de trás); o jogo ajusta ao lote. Uso: python produtivos.py [tipo] [estágio] [amostras]
from obras import *
R_=random
# ---------- materiais ----------
def TORA():return mat('tora',(.135,.080,.042),None,varia=.35,rug=.95,relevo=1.0,sujo=.5)
def CORTE():return mat('corte',(.58,.37,.17),None,varia=.25,rug=.85,relevo=.35,sujo=.15)
def TABUA():return mat('tabua',(.46,.29,.14),None,varia=.32,rug=.85,relevo=.4,sujo=.3)
def VIGA():return madeira('viga',(.115,.062,.030))
def PAREDE():return madeira('parede',(.235,.142,.075))
def REBOCO():return mat('reboco',(.66,.575,.42),None,varia=.05,rug=.95,relevo=.5,sujo=.55,musgo=.06)
def PALHA():return mat('palha',(.60,.42,.155),None,varia=.55,rug=.95,relevo=0,sujo=.5)
def COLMO():return mat('colmo',(.40,.285,.125),None,varia=.55,rug=.95,relevo=0,sujo=.55)
def TRIGO():return mat('trigo',(.74,.50,.135),None,varia=.55,rug=.9,relevo=0,sujo=.62)
def TERRA():return mat('terra',(.150,.095,.052),None,varia=.2,rug=1,relevo=1.2,sujo=.3)
def SERRAGEM():return mat('serragem',(.52,.36,.18),None,varia=.3,rug=1,relevo=1,sujo=.3)
def LONA():return mat('lona',(.70,.61,.445),None,varia=.05,rug=.95,relevo=.35,sujo=.42)
def LINHO():return mat('linho',(.82,.78,.68),None,varia=.06,rug=.9,relevo=.25,sujo=.3)
def CARMIM():return mat('carmim',(.245,.016,.020),None,varia=.08,rug=.85,relevo=.25,sujo=.32)
def ANIL():return mat('anil',(.030,.075,.200),None,varia=.08,rug=.85,relevo=.25,sujo=.32)
def CORDA():return mat('corda',(.47,.36,.21),None,varia=.15,relevo=.2,sujo=.2)
def ACO():return mat('aco',(.55,.58,.62),None,varia=.06,relevo=.1,sujo=.25,metal=.85,rug=.32)
def ESCURO():return mat('escuro',(.028,.020,.015),None,varia=0,relevo=0,sujo=0)
# A cor do telhado identifica o ofício a partir do estágio 4 (antes disso, colmo, tábua e telha de barro).
FAMILIA={'azul':((.088,.118,.170),(.060,.110,.200),(.050,.085,.190)),'jade':((.075,.135,.130),(.040,.165,.150),(.030,.150,.140)),'rubro':((.240,.085,.050),(.270,.060,.040),(.255,.035,.032)),'verde':((.095,.130,.060),(.080,.150,.055),(.055,.135,.050)),
    'violeta':((.115,.105,.155),(.105,.078,.158),(.092,.056,.152)),'chumbo':((.095,.100,.110),(.075,.082,.100),(.060,.068,.095)),'ambar':((.270,.135,.050),(.330,.150,.040),(.340,.140,.030))}
OFICIO={'serraria':'verde','fazenda':'rubro','hospital':'jade','tenda':'azul','pedreira':'azul','mina':'chumbo','quartel':'rubro','deposito':'azul','academia':'azul','campo_tiro':'verde','estabulo':'ambar','oficina':'chumbo','embaixada':'violeta','praca_reuniao':'azul','mercado':'jade','ferraria':'chumbo','taverna':'rubro'}
TOM=['azul']
def TELHA(n):
    if n<=3:return [None,mat('telhaT',(.215,.115,.058),None,varia=.42,relevo=.6,sujo=.45),mat('telhaM',(.29,.105,.050),None,varia=.38,relevo=.6,sujo=.45)][n-1]
    return mat('telha%s%d'%(TOM[0],n),FAMILIA[TOM[0]][n-4],None,varia=.34,relevo=.5,sujo=.4)
def PEDRA(n):return [pedra(.42,'pdp',(1.0,.96,.88)),pedra(.35,'pdp',(1.05,1.0,.92)),pedra(.22,'pdp',(1.18,1.12,1.0)),clara('pdp',musgo=.14),clara('pdp',musgo=.10)][max(0,min(4,n-2))]
# ---------- peças ----------
def ripa(bm,a,b,l,e,cima=(0,0,1)):
    """Barra de seção l × e entre dois pontos."""
    a,b=Vector(a),Vector(b);d=(b-a).normalized();s=d.cross(Vector(cima));s=(s if s.length>.01 else Vector((1,0,0))).normalized();u=s.cross(d).normalized();A=[bm.verts.new(p+x) for p in(a,b) for x in(s*l+u*e,s*l-u*e,-s*l-u*e,-s*l+u*e)]
    bm.faces.new(A[:4]);bm.faces.new(A[4:][::-1]);[bm.faces.new((A[k],A[4+k],A[4+(k+1)%4],A[(k+1)%4])) for k in range(4)]
def rolo(bm,a,b,r,n=12):
    """Cilindro entre dois pontos quaisquer."""
    a,b=Vector(a),Vector(b);d=(b-a).normalized();s=d.cross(Vector((0,0,1)));s=(s if s.length>.01 else Vector((1,0,0))).normalized();u=s.cross(d).normalized()
    A=[bm.verts.new(a+(s*math.cos(6.2832*i/n)+u*math.sin(6.2832*i/n))*r) for i in range(n)];B=[bm.verts.new(b+(s*math.cos(6.2832*i/n)+u*math.sin(6.2832*i/n))*r) for i in range(n)]
    for i in range(n):bm.faces.new((A[i],A[(i+1)%n],B[(i+1)%n],B[i]))
    bm.faces.new(A);bm.faces.new(B)
def toras(x,y,z,comp,r,linhas,eixo='x'):
    """Pilha de toras com casca e topo claro; linhas = toras por fiada, de baixo para cima."""
    o,bm=malha('tr',TORA());o2,b2=malha('tc',CORTE())
    for k,q in enumerate(linhas):
        for i in range(q):
            rr=r*R_.uniform(.88,1.08);d=(i-(q-1)/2)*2*r*1.01;zz=z+r+k*r*1.74;l0,l1=-comp/2+R_.uniform(-.04,.04),comp/2+R_.uniform(-.04,.04)
            P=(lambda t:(x+t,y+d,zz)) if eixo=='x' else (lambda t:(x+d,y+t,zz))
            rolo(bm,P(l0),P(l1),rr,11);rolo(b2,P(l0-.004),P(l0+.01),rr*.86,11);rolo(b2,P(l1-.01),P(l1+.006),rr*.86,11)
            rolo(bm,P(l1+.004),P(l1+.009),rr*.16,6)
    cob(bm);fim(o,bm,.006,True);cob(b2);fim(o2,b2,0)
    o,bm=malha('cal',VIGA())
    q=linhas[0]
    for s in (-1,1):
        for t in (-.3,.3):
            a=(x+t*comp,y+s*(q*r+.02)) if eixo=='x' else (x+s*(q*r+.02),y+t*comp);cil(bm,a[0],a[1],z,z+r*2.6,.018,.014,6)
    fim(o,bm,0)
def tabuado(x,y,z,comp,larg,fiadas,eixo='x'):
    """Tábuas serradas empilhadas com sarrafos entre as fiadas."""
    o,bm=malha('tb',TABUA())
    for k in range(fiadas):
        zz=z+.03+k*.058;n=max(2,round(larg/.095))
        for t in (-.36,0,.36):ripa(bm,*(((x+t*comp,y-larg/2,zz-.018),(x+t*comp,y+larg/2,zz-.018)) if eixo=='x' else ((x-larg/2,y+t*comp,zz-.018),(x+larg/2,y+t*comp,zz-.018))),.016,.010)
        for i in range(n):
            d=-larg/2+larg*(i+.5)/n;j=R_.uniform(-.035,.035);ripa(bm,*(((x-comp/2+j,y+d,zz+.010),(x+comp/2+j,y+d,zz+.010)) if eixo=='x' else ((x+d,y-comp/2+j,zz+.010),(x+d,y+comp/2+j,zz+.010))),larg/n*.47,.017)
    cob(bm);fim(o,bm,.003)
def esteios(pts,z0,z1,e=.045,m=None):
    o,bm=malha('est',m or VIGA())
    for x,y in pts:caixa(bm,x-e,x+e,y-e,y+e,z0,z1,.004)
    fim(o,bm,.008)
    o,bm=malha('sap',PEDRA(3))
    for x,y in pts:caixa(bm,x-e*1.7,x+e*1.7,y-e*1.7,y+e*1.7,0,z0+.07,.008)
    fim(o,bm,.012)
def tesoura(x,y0,y1,z0,zc,eixo='x',e=.032):
    """Tesoura de telhado à vista na empena."""
    P=(lambda b,z:(x,b,z)) if eixo=='x' else (lambda b,z:(b,x,z));m=(y0+y1)/2;o,bm=malha('tes',VIGA())
    ripa(bm,P(y0-.04,z0),P(y1+.04,z0),e,e);ripa(bm,P(y0-.05,z0),P(m,zc-.03),e,e);ripa(bm,P(y1+.05,z0),P(m,zc-.03),e,e);ripa(bm,P(m,z0),P(m,zc-.06),e*.9,e*.9)
    for s in(-1,1):ripa(bm,P(m,z0+.05),P(m+s*(y1-y0)*.25,z0+(zc-z0)*.5),e*.7,e*.7)
    cob(bm);fim(o,bm,.005)
def colmo(x0,x1,y0,y1,z0,zc,eixo='x',beiral=.13,dens=1.0,m=None):
    """Telhado de colmo: base macia e milhares de hastes em fiadas."""
    P=(lambda a,b,z:(a,b,z)) if eixo=='x' else (lambda a,b,z:(b,a,z));a0,a1,b0,b1=(x0,x1,y0,y1) if eixo=='x' else (y0,y1,x0,x1);c=(b0+b1)/2;h=(b1-b0)/2+beiral;inc=(zc-z0)/((b1-b0)/2)
    m=m or COLMO();o,bm=malha('cob0',m);v=[]
    for a in(a0-beiral,a1+beiral):v.append([bm.verts.new(P(a,c+s*h*f,zc-inc*h*f*(1 if f else 0)+e)) for s,f,e in((-1,1,-.05),(-1,1,.02),(-1,0,.06),(1,1,.02),(1,1,-.05),(1,0,-.06))])
    for k in range(6):bm.faces.new((v[0][k],v[0][(k+1)%6],v[1][(k+1)%6],v[1][k]))
    bm.faces.new(v[0]);bm.faces.new(v[1]);cob(bm);fim(o,bm,0)
    o,bm=malha('cobp',m);fi=max(5,round(math.hypot(h,inc*h)/.085));n=int((a1-a0+2*beiral)/.013*dens)
    for s in(-1,1):
        for k in range(fi+1):
            f0=k/fi
            for i in range(n):
                a=a0-beiral+(a1-a0+2*beiral)*(i+R_.random())/n;f1=min(1.10,f0+R_.uniform(.13,.21));fa=max(0,f0-R_.uniform(0,.05));z=.062+R_.uniform(0,.014)
                q=(P(a,c+s*h*fa,zc-inc*h*fa+z+.012),P(a+R_.uniform(-.02,.02),c+s*h*f1,zc-inc*h*f1+z-.012));w=R_.uniform(.006,.011)
                e=Vector(P(w,0,0));A=Vector(q[0]);B=Vector(q[1]);bm.faces.new([bm.verts.new(t) for t in(A-e,A+e,B+e*.6,B-e*.6)])
    for i in range(n*2):   # cumeeira trançada
        a=a0-beiral+(a1-a0+2*beiral)*(i+R_.random())/(n*2);s=R_.choice((-1,1));A=Vector(P(a,c-s*.03,zc+.085));B=Vector(P(a+R_.uniform(-.05,.05),c+s*.15,zc-inc*.15+.085));e=Vector(P(.009,0,0));bm.faces.new([bm.verts.new(t) for t in(A-e,A+e,B+e,B-e)])
    fim(o,bm,0)
    o,bm=malha('cor',VIGA())
    for s in(-1,1):ripa(bm,P(a0-beiral,c+s*.13,zc-inc*.13+.095),P(a1+beiral,c+s*.13,zc-inc*.13+.095),.010,.010)
    fim(o,bm,0)
def fios(bm,x,y,z,n,r,comp,incl=.5):
    """Tufo de hastes inclinadas para fora."""
    for _ in range(n):
        a=R_.uniform(0,6.283);d=Vector((math.cos(a)*incl,math.sin(a)*incl,1)).normalized()*comp*R_.uniform(.6,1);p=Vector((x+math.cos(a)*r*R_.random(),y+math.sin(a)*r*R_.random(),z));e=Vector((-math.sin(a),math.cos(a),0))*.007;bm.faces.new([bm.verts.new(t) for t in(p-e,p+e,p+d+e*.4,p+d-e*.4)])
def meda(x,y,z,r,h,m=None):
    """Meda de feno: domo de hastes caídas."""
    o,bm=malha('mdb',m or PALHA());cil(bm,x,y,z,z+h*.35,r*.86,r*.90,16);cil(bm,x,y,z+h*.35,z+h*.72,r*.90,r*.5,16);cil(bm,x,y,z+h*.72,z+h*.95,r*.5,.02,16);fim(o,bm,0)
    o,bm=malha('mdp',m or PALHA())
    for _ in range(int(2600*r*h/.12)):
        a=R_.uniform(0,6.283);t=R_.random()**.8;zz=z+h*(1-t);rr=r*(min(1,1.35*t**.62) if t<.62 else 1-.06*(t-.62));l=R_.uniform(.07,.14);b=min(1.02,t+l/h);rb=r*(min(1,1.35*b**.62) if b<.62 else 1-.06*(b-.62))+.012;e=.007
        A=Vector((x+rr*math.cos(a),y+rr*math.sin(a),zz+.008));B=Vector((x+rb*math.cos(a+R_.uniform(-.1,.1)),y+rb*math.sin(a),max(z,z+h*(1-b))));s=Vector((-math.sin(a),math.cos(a),0))*e;bm.faces.new([bm.verts.new(q) for q in(A-s,A+s,B+s,B-s)])
    fios(bm,x,y,z+h*.93,40,.03,.13,.5);fim(o,bm,0)
def plantacao(x0,x1,y0,y1,z,alt=.24,dens=1.0,seco=True):
    """Trigal em linhas: hastes, espigas e terra entre os sulcos."""
    o,bm=malha('ter',TERRA());n=max(3,round((y1-y0)/.095));k=16
    for i in range(n):
        y=y0+(y1-y0)*(i+.5)/n;l=(y1-y0)/n*.5
        for j in range(k):
            a,b=x0+(x1-x0)*j/k,x0+(x1-x0)*(j+1)/k;caixa(bm,a,b,y-l*.98,y+l*.98,z-.02,z+.028+R_.uniform(-.006,.008),.006,.25)
    fim(o,bm,0)
    o,bm=malha('trg',TRIGO());o2,b2=malha('hst',mat('haste',(.46,.36,.10),None,varia=.4,relevo=0,sujo=.75))
    for i in range(n):
        y=y0+(y1-y0)*(i+.5)/n
        for j in range(int((x1-x0)/.0155*dens)):
            x=x0+(x1-x0)*R_.random();yy=y+R_.gauss(0,.020);vento=.035+.03*math.sin(x*5+i*.7);h=alt*R_.uniform(.80,1.08)*(.93+.10*math.sin(x*3.1+y*2.3));t=Vector((x+R_.uniform(-.03,.03)-vento*.4,yy+R_.uniform(-.03,.03)+vento,z+h));a=R_.uniform(0,3.14);e=Vector((math.cos(a),math.sin(a),0))
            b2.faces.new([b2.verts.new(q) for q in(Vector((x,yy,z))-e*.004,Vector((x,yy,z))+e*.004,t+e*.003,t-e*.003)])
            d=Vector((R_.uniform(-.2,.2)-vento,R_.uniform(-.2,.2)+vento*3,1)).normalized()*R_.uniform(.055,.080);w=e*.013;w2=Vector((-e.y,e.x,0))*.013;m=t+d*.45;P=[t-d*.12,m+w,t+d,m-w,m+w2,m-w2];V=[bm.verts.new(p) for p in P]
            for q in((0,1,4),(1,2,4),(2,3,4),(3,0,4),(0,5,1),(1,5,2),(2,5,3),(3,5,0)):bm.faces.new([V[c] for c in q])
    fim(o,bm,0);fim(o2,b2,0)
def horta(x0,x1,y0,y1,z,linhas=3,cor=(.075,.155,.035),bagas=None):
    """Canteiro de hortaliças em leiras de terra."""
    o,bm=malha('ter',TERRA())
    for i in range(linhas):y=y0+(y1-y0)*(i+.5)/linhas;l=(y1-y0)/linhas*.42;caixa(bm,x0,x1,y-l,y+l,z-.02,z+.045,.008,.18)
    fim(o,bm,.01);pts=[]
    for i in range(linhas):
        y=y0+(y1-y0)*(i+.5)/linhas;n=max(3,round((x1-x0)/.105))
        for j in range(n):pts.append((x0+(x1-x0)*(j+.5)/n,y,z+.03,R_.uniform(.40,.55)))
    folhagem('hrt'+str(cor),pts,.105,cor)
    if bagas:flores([(x,y,q+.02,e*.8) for x,y,q,e in pts],bagas,.10)
def cercado(pts,z,alt=.24,passo=.26,m=None,pular=()):
    o,bm=malha('cer',m or madeira('cerca',(.26,.165,.090)))
    for k in range(len(pts)-1):
        if k in pular:continue
        a,b=Vector((*pts[k],z)),Vector((*pts[k+1],z));n=max(1,round((b-a).length/passo))
        for i in range(n+1):
            p=a+(b-a)*i/n;h=alt*R_.uniform(.94,1.1);caixa(bm,p.x-.021,p.x+.021,p.y-.021,p.y+.021,z-.02,z+h,.003);caixa(bm,p.x-.014,p.x+.014,p.y-.014,p.y+.014,z+h,z+h+.022,.002,.6)
        for i in range(n):
            for f in(.42,.80):ripa(bm,a+(b-a)*(i-.06)/n+Vector((0,0,alt*f+R_.uniform(-.012,.012))),a+(b-a)*(i+1.06)/n+Vector((0,0,alt*f+R_.uniform(-.012,.012))),.010,.019)
    cob(bm);fim(o,bm,.003)
def barril(x,y,z,r=.085,h=.21):
    o,bm=malha('brl',TABUA());n=14
    for i in range(n):
        a0,a1=6.283*i/n+.02,6.283*(i+1)/n-.02
        for (z0,r0,z1,r1) in((0,.84,.5,1),(.5,1,1,.84)):bm.faces.new([bm.verts.new((x+r*q*math.cos(a),y+r*q*math.sin(a),z+h*w)) for a,q,w in((a0,r0,z0),(a1,r0,z0),(a1,r1,z1),(a0,r1,z1))])
    cil(bm,x,y,z+h-.02,z+h-.012,r*.8,r*.8,14);cob(bm);fim(o,bm,0);o,bm=malha('bra2',FERRO());[anel(bm,x,y,z+h*f-.009,z+h*f+.009,r*.80,r*g_,18,jit=0,g=0) for f,g_ in((.14,.93),(.34,1.0),(.66,1.0),(.86,.93))];fim(o,bm,0)
def cesto(x,y,z,r=.07,cor=(.55,.10,.03),q=16):
    o,bm=malha('cst',PALHA());cil(bm,x,y,z,z+r*1.1,r*.78,r,12);anel(bm,x,y,z+r*1.0,z+r*1.2,r*.86,r*1.08,14,jit=0,g=0);fim(o,bm,0)
    o,bm=malha('frt'+str(cor),mat('frt'+str(cor),cor,None,varia=.35,relevo=0,sujo=.3,rug=.5))
    for _ in range(q):a=R_.uniform(0,6.283);d=r*.7*R_.random()**.5;c=Vector((x+d*math.cos(a),y+d*math.sin(a),z+r*1.15+(r*.35)*(1-d/r)));bmesh.ops.create_icosphere(bm,subdivisions=1,radius=r*.27,matrix=Matrix.Translation(c))
    fim(o,bm,0,True)
def carroca(x,y,z,e=1,feno=True):
    """Carroça de duas rodas, eixo ao longo de X."""
    o,bm=malha('car',PAREDE());l,w=.30*e,.17*e;zb=z+.17*e
    for i in range(5):t=-w+2*w*(i+.5)/5;ripa(bm,(x+t,y-l,zb),(x+t,y+l,zb),w/5*.94,.014)
    for s in(-1,1):
        for h in(.05,.11):ripa(bm,(x+s*w*1.05,y-l,zb+h*e),(x+s*w*1.12,y+l,zb+h*e),.010,.020*e)
        for t in(-.95,0,.95):ripa(bm,(x+s*w*1.05,y+t*l,zb),(x+s*w*1.12,y+t*l,zb+.15*e),.013,.013)
        ripa(bm,(x+s*w*.7,y-l,zb),(x+s*w*.5,y-l-.34*e,z+.03),.015,.015)
    cob(bm);fim(o,bm,.003)
    for s in(-1,1):roda_carro(x+s*(w+.05*e),y+.02,z+.16*e,.16*e)
    if feno:
        o,bm=malha('fno',PALHA())
        for _ in range(420):fios(bm,x+R_.uniform(-w,w),y+R_.uniform(-l,l),zb+.02+R_.uniform(0,.11)*e,1,.01,.11*e,1.4)
        fim(o,bm,0)
def roda_carro(x,y,z,r):
    o,bm=malha('rda',VIGA());n=18
    for i in range(n):
        a,b=6.283*i/n,6.283*(i+1)/n;ripa(bm,(x,y+r*math.cos(a),z+r*math.sin(a)),(x,y+r*math.cos(b),z+r*math.sin(b)),.016,.016,(1,0,0))
    for i in range(8):a=6.283*i/8;ripa(bm,(x,y,z),(x,y+r*math.cos(a),z+r*math.sin(a)),.010,.010,(1,0,0))
    rolo(bm,(x-.03,y,z),(x+.03,y,z),.030,10);cob(bm);fim(o,bm,.002)
def roda_dagua(x,y,z,r,l=.16,pas=16):
    """Roda d'água com eixo em X: dois aros, raios e cochos."""
    o,bm=malha('rag',VIGA());o2,b2=malha('rag2',PAREDE());n=pas*2
    for s in(-1,1):
        for q in(1,.80):
            for i in range(n):a,b=6.283*i/n,6.283*(i+1)/n;ripa(bm,(x+s*l/2,y+q*r*math.cos(a),z+q*r*math.sin(a)),(x+s*l/2,y+q*r*math.cos(b),z+q*r*math.sin(b)),.026 if q==1 else .018,.018,(1,0,0))
        for i in range(8):a=6.283*i/8+.1;ripa(bm,(x+s*l/2,y,z),(x+s*l/2,y+r*.98*math.cos(a),z+r*.98*math.sin(a)),.020,.015,(1,0,0))
    for i in range(pas):
        a=6.283*i/pas;c,s=math.cos(a),math.sin(a);c2,s2=math.cos(a+.16),math.sin(a+.16);ripa(b2,(x-l/2,y+r*.90*c,z+r*.90*s),(x+l/2,y+r*.90*c,z+r*.90*s),r*.13,.009,(0,-s2,c2))
    rolo(bm,(x-l*1.6,y,z),(x+l*.95,y,z),.045,12);cob(bm);cob(b2);fim(o,bm,.004);fim(o2,b2,.002);o,bm=malha('rfe',FERRO());rolo(bm,(x+l*.55,y,z),(x+l*.62,y,z),.062,12);fim(o,bm,.002)
def cata_vento(x,y,z,r,frente=.14,giro=.35,vela=None):
    """Quatro velas de moinho viradas para +X, com treliça e pano."""
    o,bm=malha('vlm',VIGA());o2,b2=malha('vlp',vela or LINHO());X=x+frente
    rolo(bm,(x-.1,y,z),(X+.05,y,z),.040,10)
    for k in range(4):
        a=giro+k*math.pi/2;d=Vector((0,math.cos(a),math.sin(a)));p=Vector((0,-math.sin(a),math.cos(a)));c=Vector((X,y,z));ripa(bm,c,c+d*r,.017,.017,(1,0,0));w=r*.27
        for i in range(9):t=.20+.78*i/8;ripa(bm,c+d*r*t+Vector((.01,0,0)),c+d*r*t+p*w+Vector((.045,0,0)),.006,.006,(1,0,0))
        ripa(bm,c+d*r*.20+p*w+Vector((.045,0,0)),c+d*r*.98+p*w+Vector((.045,0,0)),.008,.008,(1,0,0));q=8
        for i in range(q):
            t0,t1=.21+.76*i/q,.21+.76*(i+1)/q;f=lambda t,s:c+d*r*t+p*w*s+Vector((.012+.040*s+.018*math.sin(s*3.14),0,0))
            for j in range(3):b2.faces.new([b2.verts.new(v) for v in(f(t0,j/3+.03),f(t1,j/3+.03),f(t1,(j+1)/3),f(t0,(j+1)/3))])
    cob(bm);fim(o,bm,.002);fim(o2,b2,0);o,bm=malha('vlo',OURO());rolo(bm,(X+.02,y,z),(X+.07,y,z),.05,12);fim(o,bm,.004)
def torre_moinho(x,y,r0,r1,z1,mt,tel,n):
    """Torre redonda de moinho com alvenaria e capelo."""
    o,bm=malha('tmo',mt);fi=max(4,round(z1/.115))
    for k in range(fi):z0=z1*k/fi;ra=r0+(r1-r0)*k/fi;anel(bm,x,y,z0+.004,z1*(k+1)/fi-.003,ra*.72,ra,max(9,round(6.283*ra/.19)),k*.37,k*.37+6.283,.006,.007)
    fim(o,bm,.012);o,bm=malha('tmc',tel);q=7;R=r1*1.22;h=r1*1.5
    for k in range(q):
        ra=R*math.cos(k/q*1.5);rb=R*math.cos(min(1.57,(k+1.3)/q*1.5));za=z1+h*math.sin(k/q*1.5);zb=z1+h*math.sin(min(1.57,(k+1.3)/q*1.5));m=20
        for i in range(m):
            a0,a1=6.283*(i+(k%2)*.5)/m+.012,6.283*(i+1+(k%2)*.5)/m-.012;vs=[]
            for rr,zz in((ra,za),(max(rb,.004),zb)):
                for a in(a0,a1):vs+=[bm.verts.new((x+rr*math.cos(a),y+rr*math.sin(a),zz)),bm.verts.new((x+(rr+.026)*math.cos(a),y+(rr+.026)*math.sin(a),zz+.016))]
            for f in((0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(1,5,7,3)):bm.faces.new([vs[j] for j in f])
    cob(bm);fim(o,bm,0);o,bm=malha('tmf',OURO() if n>4 else VIGA());cil(bm,x,y,z1+h-.01,z1+h+.13,.03,0,8);fim(o,bm,0);o,bm=malha('tmv',VIGA());anel(bm,x,y,z1-.03,z1+.03,r1*.9,r1*1.14,16,jit=0,g=0);fim(o,bm,.004)
def cruz(x,y,z,l,eixo='y',m=None,esp=.02):
    """Cruz de oito pontas aplicada (hospitalários)."""
    o,bm=malha('crz',m or LINHO());P=(lambda a,b,d:(x+d,y+a,z+b)) if eixo=='y' else (lambda a,b,d:(x+a,y+d,z+b))
    for k in range(4):
        t=k*math.pi/2;q=[(0,.04),(-.36,.96),(0,.74),(.36,.96)];r=[(a*math.cos(t)-b*math.sin(t),a*math.sin(t)+b*math.cos(t)) for a,b in q]
        A=[bm.verts.new(P(a*l/2,b*l/2,0)) for a,b in r];B=[bm.verts.new(P(a*l/2,b*l/2,esp)) for a,b in r];bm.faces.new(A);bm.faces.new(B);[bm.faces.new((A[i],A[(i+1)%4],B[(i+1)%4],B[i])) for i in range(4)]
    cob(bm);fim(o,bm,0)
def flamula(x,y,z,l,h,eixo='y',m=None,borda=None):
    """Pano pendurado na parede, com barra e cruz."""
    o,bm=malha('flm',m or CARMIM());pano(bm,x,y,z-h,z,l,'y' if eixo=='y' else 'x',.10,.012);fim(o,bm,0)
    o,bm=malha('flb',borda or OURO());a=((x+.01,y-l*.58,z+.01),(x+.01,y+l*.58,z+.01)) if eixo=='y' else ((x-l*.58,y+.01,z+.01),(x+l*.58,y+.01,z+.01));ripa(bm,*a,.013,.013);fim(o,bm,0)
def leito(x,y,z,eixo='x',cor=None):
    o,bm=malha('lei',VIGA());P=(lambda a0,a1,b0,b1,c,d:(x+a0,x+a1,y+b0,y+b1,z+c,z+d)) if eixo=='x' else (lambda a0,a1,b0,b1,c,d:(x+b0,x+b1,y+a0,y+a1,z+c,z+d))
    for a in(-.19,.17):
        for b in(-.09,.07):caixa(bm,*P(a,a+.02,b,b+.02,0,.17 if a<0 else .12))
    caixa(bm,*P(-.19,.19,-.09,.09,.06,.085));fim(o,bm,.003)
    o,bm=malha('lin',LINHO());caixa(bm,*P(-.18,.18,-.082,.082,.085,.125),.004);caixa(bm,*P(-.175,-.10,-.065,.065,.125,.155),.004,.2);fim(o,bm,.012,False,2)
    o,bm=malha('mta',cor or CARMIM());caixa(bm,*P(-.04,.185,-.092,.092,.092,.134),.004);fim(o,bm,.010,False,2)
def toldo(x0,x1,y0,y1,z0,z1,m,borda=None,eixo='y',n=10):
    """Toldo de pano: preso no alto (y0) e apoiado em esteios (y1), com barriga e barra recortada."""
    P=(lambda a,b,z:(a,b,z)) if eixo=='y' else (lambda a,b,z:(b,a,z));o,bm=malha('tld',m);q=6
    f=lambda i,j:P(x0+(x1-x0)*i/n,y0+(y1-y0)*j/q,z0+(z1-z0)*j/q-.035*math.sin(j/q*3.14)-.018*math.sin(i/n*3.14*2)**2*(j/q))
    for i in range(n):
        for j in range(q):bm.faces.new([bm.verts.new(f(a,b)) for a,b in((i,j),(i+1,j),(i+1,j+1),(i,j+1))])
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0005);fim(o,bm,0,True);o,bm=malha('tlb',borda or m)
    for i in range(n*3):
        a,b=x0+(x1-x0)*i/(n*3),x0+(x1-x0)*(i+1)/(n*3);z=z1-.004;h=.055+.030*abs(math.sin(i*math.pi/3+.5));bm.faces.new([bm.verts.new(P(*v)) for v in((a,y1+.004,z),(b,y1+.004,z),(b,y1+.010,z-h),(a,y1+.010,z-h))])
    fim(o,bm,0);o,bm=malha('tle',VIGA())
    for a in(x0+.03,(x0+x1)/2,x1-.03):p,s=P(a,y1-.02,0),P(a,y1-.02,z1);ripa(bm,p,s,.018,.018,(1,0,0))
    fim(o,bm,.003)
def chamine(x,y,z0,z1,e=.075,mt=None):
    paredes(mt or PEDRA(3),x-e,x+e,y-e,y+e,z0,z1,.075,.12,.006);o,bm=malha('chc',clara());caixa(bm,x-e*1.3,x+e*1.3,y-e*1.3,y+e*1.3,z1,z1+.035);fim(o,bm,.006);o,bm=malha('chf',ESCURO());caixa(bm,x-e*.6,x+e*.6,y-e*.6,y+e*.6,z1+.03,z1+.040);fim(o,bm,0)
def enxaimel(x0,x1,y0,y1,z0,z1,n=3):
    """Parede rebocada com madeiramento cruzado nas duas faces visíveis."""
    o,bm=malha('reb',REBOCO());caixa(bm,x0,x1,y0,y1,z0,z1);fim(o,bm,.006);o,bm=malha('enx',VIGA());e=.024
    for z in(z0+e,z1-e):ripa(bm,(x0,y1+.004,z),(x1+.01,y1+.004,z),.020,e);ripa(bm,(x1+.004,y0,z),(x1+.004,y1+.01,z),.020,e)
    for i in range(n+1):x=x0+(x1-x0)*i/n;ripa(bm,(x,y1+.004,z0),(x,y1+.004,z1),e,.020,(0,1,0))
    m=max(2,n-1)
    for i in range(m+1):y=y0+(y1-y0)*i/m;ripa(bm,(x1+.004,y,z0),(x1+.004,y,z1),e,.020,(1,0,0))
    for i in(0,n-1):a,b=x0+(x1-x0)*i/n,x0+(x1-x0)*(i+1)/n;ripa(bm,(a if i else b,y1+.002,z1),(b if i else a,y1+.002,z0),e*.8,.014,(0,1,0))
    ripa(bm,(x1+.002,y0,z0),(x1+.002,y0+(y1-y0)/m,z1),e*.8,.014,(1,0,0));ripa(bm,(x1+.002,y1,z0),(x1+.002,y1-(y1-y0)/m,z1),e*.8,.014,(1,0,0));cob(bm);fim(o,bm,.003)
def empena(x,y0,y1,z0,zc,mt,madeirado=True):
    """Triângulo da empena voltado para +X, com tábuas verticais ou alvenaria."""
    m=(y0+y1)/2
    if not madeirado:oi,bm=malha('emp',mt);oitao(bm,x,y0,y1,z0,zc,.10,'x');fim(oi,bm,.008);return
    o,bm=malha('emp',mt);n=max(5,round((y1-y0)/.085))
    for i in range(n):
        a,b=y0+(y1-y0)*i/n+.003,y0+(y1-y0)*(i+1)/n-.003;h=lambda y:z0+(zc-z0)*(1-abs(y-m)/((y1-y0)/2));V=[bm.verts.new((x+d,yy,zz)) for d in(-.05,R_.uniform(0,.010)) for yy,zz in((a,z0),(b,z0),(b,max(z0+.005,h(b))),(a,max(z0+.005,h(a))))];bm.faces.new(V[:4]);bm.faces.new(V[4:]);[bm.faces.new((V[k],V[(k+1)%4],V[4+(k+1)%4],V[4+k])) for k in range(4)]
    cob(bm);fim(o,bm,.003);o,bm=malha('empv',VIGA());ripa(bm,(x+.012,y0-.02,z0),(x+.012,y1+.02,z0),.022,.026)
    for s in(y0-.05,y1+.05):ripa(bm,(x+.016,s,z0-.05*(zc-z0)/((y1-y0)/2)),(x+.016,m,zc),.020,.026)
    cob(bm);fim(o,bm,.003)
def solo(nome,pts,z,m,q=1):
    """Mancha irregular de chão, quase rente ao terreno."""
    o,bm=malha(nome,m);c=Vector((sum(p[0] for p in pts)/len(pts),sum(p[1] for p in pts)/len(pts),0));A=[]
    for k in range(len(pts)):
        a,b=Vector((*pts[k],0)),Vector((*pts[(k+1)%len(pts)],0))
        for i in range(6):p=a+(b-a)*i/6;d=(p-c).normalized();A.append(p+d*(noise.noise(p*4.1)*.09+R_.uniform(-.02,.02)))
    T=[bm.verts.new((p.x,p.y,z)) for p in A];B=[bm.verts.new((c.x+(p.x-c.x)*1.05,c.y+(p.y-c.y)*1.05,-.01)) for p in A];bm.faces.new(T);[bm.faces.new((T[i],T[(i+1)%len(T)],B[(i+1)%len(T)],B[i])) for i in range(len(T))];cob(bm);fim(o,bm,0)
def lascas(x0,x1,y0,y1,n=70):
    o,bm=malha('lsc',CORTE())
    for _ in range(n):x,y=R_.uniform(x0,x1),R_.uniform(y0,y1);a=R_.uniform(0,3.14);e=Vector((math.cos(a),math.sin(a),0))*R_.uniform(.012,.03);ripa(bm,(x,y,.012),(x+e.x,y+e.y,.016),.007,.004)
    fim(o,bm,0)
def capim(pts,e=.30):
    o,bm=malha('cap',mat('capim',(.185,.270,.060),None,varia=.55,relevo=0,sujo=.35))
    for x,y in pts:fios(bm,x,y,0,int(40*e/.28),.050,.095*R_.uniform(.8,1.25),.62)
    fim(o,bm,0)
def chao(rx=1.02,ry=1.02,cx=1.0,cy=1.0,cor=(.175,.120,.068),forte=.92):
    """Terra batida em volta da construção: a borda se desfaz no terreno."""
    m=bpy.data.materials.new('chao_t');nt=m.node_tree;n=nt.nodes;L=nt.links;b=n['Principled BSDF'];b.inputs['Roughness'].default_value=1
    tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Location'].default_value=(-cx/rx,-cy/ry,0);mp.inputs['Scale'].default_value=(1/rx,1/ry,1);L.new(tc.outputs['Object'],mp.inputs['Vector'])
    sx=n.new('ShaderNodeSeparateXYZ');L.new(mp.outputs[0],sx.inputs[0])
    def M(op,a,c=None):
        x=n.new('ShaderNodeMath');x.operation=op
        for i,v in enumerate((a,c)):
            if v is None:continue
            if isinstance(v,(int,float)):x.inputs[i].default_value=v
            else:L.new(v,x.inputs[i])
        return x.outputs[0]
    d=M('POWER',M('ADD',M('POWER',M('ABSOLUTE',sx.outputs[0]),3.2),M('POWER',M('ABSOLUTE',sx.outputs[1]),3.2)),1/3.2)
    ns=n.new('ShaderNodeTexNoise');ns.inputs['Scale'].default_value=3.4;ns.inputs['Detail'].default_value=7;L.new(tc.outputs['Object'],ns.inputs['Vector'])
    d=M('ADD',d,M('MULTIPLY',M('SUBTRACT',ns.outputs[0],.5),.62));r=n.new('ShaderNodeMapRange');r.interpolation_type='SMOOTHSTEP';r.inputs[1].default_value=.70;r.inputs[2].default_value=1.0;r.inputs[3].default_value=forte;r.inputs[4].default_value=0;L.new(d,r.inputs[0]);L.new(r.outputs[0],b.inputs['Alpha'])
    n2=n.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=9;n2.inputs['Detail'].default_value=9;L.new(tc.outputs['Object'],n2.inputs['Vector']);cr=n.new('ShaderNodeValToRGB');e=cr.color_ramp.elements;e[0].position=.32;e[1].position=.70;e[0].color=(*[c*.62 for c in cor],1);e[1].color=(*[min(1,c*1.35) for c in cor],1);L.new(n2.outputs[0],cr.inputs[0]);L.new(cr.outputs[0],b.inputs['Base Color'])
    bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.55;bp.inputs['Distance'].default_value=.03;L.new(n2.outputs[0],bp.inputs['Height']);L.new(bp.outputs[0],b.inputs['Normal'])
    me=bpy.data.meshes.new('chao_t');k=1.25;me.from_pydata([(cx-rx*k,cy-ry*k,.004),(cx+rx*k,cy-ry*k,.004),(cx+rx*k,cy+ry*k,.004),(cx-rx*k,cy+ry*k,.004)],[],[(0,1,2,3)]);me.materials.append(m);o=bpy.data.objects.new('chao_t',me);bpy.context.scene.collection.objects.link(o)
    # pedrinhas soltas
    o,bm=malha('seixo',pedra(.1,'seixo',(1.1,1.05,.95)))
    for _ in range(26):a=R_.uniform(0,6.283);q=R_.uniform(.62,.96);s=R_.uniform(.008,.020);bmesh.ops.create_icosphere(bm,subdivisions=1,radius=s,matrix=Matrix.Translation((cx+rx*q*math.cos(a),cy+ry*q*math.sin(a),s*.5))@Matrix.Diagonal((1.3,1,.7,1)))
    fim(o,bm,0)
def beirada(q,e=.28,s=0):
    """Tufos presos ao contorno da base: amarram a peça ao terreno."""
    P=[]
    for _ in range(q):
        t=R_.uniform(.05,1.95);P.append(R_.choice(((t,1.97+R_.uniform(-.03,.05)),(1.97+R_.uniform(-.03,.05),t),(t,.03),(.03,t))))
    capim(P,e)
QUAD=lambda zt:(-T_*32-16,-(zt+.10)*ALT,T_*32+62,T_*40+12,3)
T_=2
def meia_agua(x0,x1,ya,yb,za,zb,tel,eixo='y',larg=.115,fil=.12,esp=.026):
    """Telheiro de uma água: desce de (ya,za) até (yb,zb); eixo = direção da queda."""
    P=(lambda a,b,z:(a,b,z)) if eixo=='y' else (lambda a,b,z:(b,a,z));o,bm=malha('mag',tel);n=max(2,round(math.hypot(yb-ya,za-zb)/fil));q=max(3,round((x1-x0)/larg));w=(x1-x0)/q
    for k in range(n):
        f0,f1=k/n,min(1.03,(k+1.35)/n)
        for i in range(q+1):
            p=max(x0,x0+w*(i-(k%2)*.5));r=min(x1,x0+w*(i+1-(k%2)*.5))
            if r-p<.02:continue
            e=esp*R_.uniform(.7,1.3);V=[bm.verts.new(P(t,ya+(yb-ya)*f,za+(zb-za)*f+h+(.012 if f==f1 else 0))) for f in(f0,f1) for t in(p+.004,r-.004) for h in(0,e)]
            for f in((0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(1,5,7,3),(0,2,6,4)):bm.faces.new([V[j] for j in f])
    cob(bm);fim(o,bm,.004);o,bm=malha('mav',VIGA())
    for i in range(max(3,round((x1-x0)/.28))+1):x=x0+.03+(x1-x0-.06)*i/max(3,round((x1-x0)/.28));ripa(bm,P(x,ya,za-.03),P(x,yb,zb-.03),.016,.020)
    fim(o,bm,.002)
def cobertura(n,x0,x1,y0,y1,z0,zc,beiral=.12):
    if n==1:colmo(x0,x1,y0,y1,z0,zc,'x',beiral);return
    o,bm=malha('tel',TELHA(n));telhas(bm,x0,x1,y0,y1,z0,zc,'x',beiral);fim(o,bm,.004)
    if n>=5:
        o,bm=malha('ouc',OURO())
        for x in(x0-beiral+.02,x1+beiral-.02):cil(bm,x,(y0+y1)/2,zc+.03,zc+.08,.035,.030,10);cil(bm,x,(y0+y1)/2,zc+.08,zc+.20,.040,0,10)
        ripa(bm,(x0-beiral,(y0+y1)/2,zc+.052),(x1+beiral,(y0+y1)/2,zc+.052),.016,.012);fim(o,bm,.004)
def serra_vertical(x,y,z,n):
    """Serra de quadro: carro com a tora, dois montantes e a lâmina no caixilho."""
    o,bm=malha('bnc',VIGA());c=.46
    for s in(-1,1):
        ripa(bm,(x-c,y+s*.085,z+.19),(x+c,y+s*.085,z+.19),.022,.022)
        for t in(-.9,-.3,.3,.9):ripa(bm,(x+t*c,y+s*.11,z),(x+t*c,y+s*.080,z+.18),.018,.018)
        ripa(bm,(x+.04,y+s*.19,z),(x+.04,y+s*.19,z+.72),.026,.026)
    ripa(bm,(x+.04,y-.22,z+.73),(x+.04,y+.22,z+.73),.030,.026);cob(bm);fim(o,bm,.004)
    o,bm=malha('cxl',TABUA())
    for zz in(z+.60,z+.30-.12):ripa(bm,(x+.04,y-.165,zz),(x+.04,y+.165,zz),.020,.018)
    for s in(-1,1):ripa(bm,(x+.04,y+s*.15,z+.17),(x+.04,y+s*.15,z+.61),.014,.014)
    cob(bm);fim(o,bm,.003);o,bm=malha('lam',ACO());ripa(bm,(x+.04,y,z+.18),(x+.04,y,z+.60),.004,.026,(1,0,0))
    for k in range(9):t=z+.20+k*.044;bm.faces.new([bm.verts.new(p) for p in((x+.064,y,t),(x+.090,y,t+.018),(x+.064,y,t+.036))])
    fim(o,bm,0);o,bm=malha('tr',TORA());o2,b2=malha('tc',CORTE());zz=z+.19+.085+.02;rolo(bm,(x+.05,y,zz),(x+c*1.02,y,zz),.085,12);rolo(b2,(x+c*1.02-.01,y,zz),(x+c*1.02+.006,y,zz),.074,12)
    for d in(-.045,0,.045):ripa(b2,(x-c*1.0,y+d,zz),(x+.03,y+d,zz),.018,.070)
    cob(bm);cob(b2);fim(o,bm,.004,True);fim(o2,b2,.002)
def cepo(x,y):
    o,bm=malha('tr',TORA());cil(bm,x,y,0,.13,.085,.078,12);fim(o,bm,.006);o,bm=malha('tc',CORTE());cil(bm,x,y,.128,.136,.070,.070,12);fim(o,bm,0);o,bm=malha('cbm',TABUA());ripa(bm,(x-.02,y+.01,.16),(x+.17,y-.05,.30),.010,.010);fim(o,bm,0);o,bm=malha('mch',ACO());ripa(bm,(x-.035,y+.055,.155),(x-.015,y-.04,.150),.028,.008);fim(o,bm,.002)
def grua(x,y,z,alt,braco,giro=.6,n=3):
    """Pau de carga com roldana e tora suspensa."""
    o,bm=malha('gru',VIGA());d=Vector((math.cos(giro),math.sin(giro),0));p=Vector((x,y,z));t=p+Vector((0,0,alt));f=t+d*braco+Vector((0,0,.10))
    ripa(bm,p,t+Vector((0,0,.10)),.034,.034);ripa(bm,t-d*.16-Vector((0,0,.05)),f,.024,.028);ripa(bm,p+Vector((0,0,alt*.52)),t+d*braco*.62+Vector((0,0,.03)),.018,.020)
    for s in(-1,1):ripa(bm,p+Vector((-.18*d.y*s-.0,.18*d.x*s,0)),p+Vector((0,0,alt*.42)),.016,.016)
    cob(bm);fim(o,bm,.004);o,bm=malha('cd',CORDA());q=f-Vector((0,0,.04))-d*.03;b=q-Vector((0,0,alt*.46));ripa(bm,q,b,.006,.006);l=Vector((-d.y,d.x,0))*.13
    for s in(-1,1):ripa(bm,b,b+l*s-Vector((0,0,.10)),.005,.005)
    fim(o,bm,0);o,bm=malha('tr',TORA());rolo(bm,b-l*1.7-Vector((0,0,.15)),b+l*1.7-Vector((0,0,.15)),.055,11);fim(o,bm,.004,True);o,bm=malha('tc',CORTE());rolo(bm,b+l*1.7-Vector((0,0,.15)),b+l*1.72-Vector((0,0,.15)),.048,11);fim(o,bm,0)
def calha(x,y0,y1,z,xp,yp):
    """Calha d'água de tábuas sobre cavaletes; a água cai sobre a roda."""
    o,bm=malha('clh',PAREDE());l=.085
    for i in range(3):ripa(bm,(x-l*.66+l*.66*i,y0,z),(x-l*.66+l*.66*i,y1,z),l*.32,.010)
    for s in(-1,1):ripa(bm,(x+s*l,y0,z+.05),(x+s*l,y1,z+.05),.010,.055)
    for y in(y0+.12,y1-.10):
        for s in(-1,1):ripa(bm,(x+s*.11,y,0),(x+s*.06,y,z),.018,.018)
        ripa(bm,(x-.12,y,z-.03),(x+.12,y,z-.03),.016,.016)
    cob(bm);fim(o,bm,.003);o,bm=malha('ag',AGUA());ripa(bm,(x,y0,z+.055),(x,y1+.01,z+.055),l*.86,.006);fim(o,bm,0)
    o,bm=malha('esp',espuma());q=8
    for k in range(4):
        d=-.055+.037*k
        for i in range(q):f0,f1=i/q,(i+1)/q;g_=lambda f:Vector((x+d+R_.uniform(-.006,.006),y1+.015+.10*f,z+.055-(.02+.30*f)*f*1.2));ripa(bm,g_(f0),g_(f1),.013,.004,(0,1,0))
    fim(o,bm,0)
def tanque(x0,x1,y0,y1,h=.11):
    o,bm=malha('tq',PEDRA(4));
    for a0,a1,b0,b1 in((x0,x1,y0,y0+.07),(x0,x1,y1-.07,y1),(x0,x0+.07,y0+.07,y1-.07),(x1-.07,x1,y0+.07,y1-.07)):
        L=max(a1-a0,b1-b0);n=max(1,round(L/.17))
        for i in range(n):caixa(bm,*((a0+(a1-a0)*i/n+.004,a0+(a1-a0)*(i+1)/n-.004,b0,b1) if a1-a0>b1-b0 else (a0,a1,b0+(b1-b0)*i/n+.004,b0+(b1-b0)*(i+1)/n-.004)),0,h+R_.uniform(-.008,.012),.006)
    fim(o,bm,.012);o,bm=malha('ag',AGUA());caixa(bm,x0+.05,x1-.05,y0+.05,y1-.05,0,h*.62);fim(o,bm,0)
    o,bm=malha('esp',espuma())
    for _ in range(46):a,b=R_.uniform(x0+.09,x1-.09),R_.uniform((y0+y1)/2-.02,y1-.09);bmesh.ops.create_icosphere(bm,subdivisions=1,radius=R_.uniform(.008,.022),matrix=Matrix.Translation((a,b,h*.62))@Matrix.Diagonal((1,1,.35,1)))
    fim(o,bm,0)
def lanterna(x,y,z):
    o,bm=malha('ltf',FERRO());caixa(bm,x-.026,x+.026,y-.026,y+.026,z-.008,z);caixa(bm,x-.030,x+.030,y-.030,y+.030,z+.075,z+.085);cil(bm,x,y,z+.085,z+.115,.024,.004,8);[ripa(bm,(x+a*.024,y+b*.024,z),(x+a*.024,y+b*.024,z+.08),.004,.004) for a in(-1,1) for b in(-1,1)];fim(o,bm,0);o,bm=malha('ltl',mat('vela',(1,.50,.14),None,varia=.1,relevo=0,sujo=0,emit=2.4));caixa(bm,x-.019,x+.019,y-.019,y+.019,z+.004,z+.070);fim(o,bm,0)
def fundo(x0,x1,y0,y1,z1,m):
    """Paredes de trás de um galpão aberto, com a face interna à vista, e o piso escuro."""
    o,bm=malha('tab',m);w=.10
    for i in range(round((x1-x0)/w)):a=x0+w*i;caixa(bm,a+.003,min(x1,a+w)-.003,y0-.05,y0+R_.uniform(0,.010),0,z1)
    for i in range(round((y1-y0)/w)):a=y0+w*i;caixa(bm,x0-.05,x0+R_.uniform(0,.010),a+.003,min(y1,a+w)-.003,0,z1)
    fim(o,bm,.003);solo('ter',[(x0,y0),(x1,y0),(x1,y1),(x0,y1)],.012,TERRA())
# ---------- serraria ----------
def serraria(n):
    limpar();R_.seed(410+n);z1=[.60,.68,.74,.80,.84,.90][n-1];zc=[1.02,1.16,1.28,1.36,1.46,1.56][n-1];x0,x1,y0,y1=.14,[1.16,1.24,1.28,1.14,1.16,1.18][n-1],.16,[.92,1.0,1.04,1.02,1.04,1.06][n-1];zt=zc
    chao(1.02,1.0);solo('srg',[(.30,1.02),(1.60,1.02),(1.72,1.62),(.45,1.72)],.010,SERRAGEM())
    fundo(x0,x1,y0,y1,z1,PAREDE())
    if n>=4:
        paredes(PEDRA(n),x0-.02,x1,y0-.04,y0+.12,0,z1*.62,.10,.20,.008);o,bm=malha('mur',PEDRA(n));bloco_muro(bm,'y',x1+.02,y0,y0+.34,0,z1,.10,.18,.12);fim(o,bm,.008)
    esteios([(x1-.03,y1),((x0+x1)/2,y1),(x0+.03,y1)]+([(x1-.03,y0+.04)] if n<4 else []),0,z1,.040 if n<3 else .046)
    o,bm=malha('fre',VIGA());ripa(bm,(x0-.05,y1,z1-.01),(x1+.05,y1,z1-.01),.034,.034);ripa(bm,(x1-.03,y0-.02,z1-.01),(x1-.03,y1+.05,z1-.01),.034,.034)
    for x,s in((x1-.03,-1),((x0+x1)/2,-1),((x0+x1)/2,1),(x0+.03,1)):ripa(bm,(x,y1,z1-.22),(x+s*.19,y1,z1-.02),.018,.022)
    ripa(bm,(x1-.03,y1,z1-.22),(x1-.03,y1-.19,z1-.02),.018,.022);cob(bm);fim(o,bm,.004)
    if n<=2:tesoura(x1+.0,y0-.02,y1+.02,z1+.02,zc)
    else:empena(x1+.01,y0-.02,y1+.02,z1+.02,zc-.02,PAREDE() if n<5 else REBOCO(),n<5);janela(x1+.02,(y0+y1)/2,z1+.13,.13,.15,'y',True)
    cobertura(n,x0,x1,y0-.02,y1+.02,z1+.02,zc)
    serra_vertical(.64 if n<4 else .60,[.80,.86,.90,.86,.88,.90][n-1],.02,n)
    # pátio: toras à direita, tábuas à frente
    toras(.52,1.70 if n>1 else 1.60,.0,[.72,.78,.84,.84,.88,.92][n-1],[.070,.074,.074,.076,.076,.080][n-1],[[3,2],[4,3,2],[4,3,2],[4,3,2,1],[4,3,2,1],[4,3,2,1]][n-1])
    if n==1:cepo(1.45,.62);tabuado(1.50,1.30,0,.52,.24,2,'y')
    else:tabuado(1.40,1.52,0,.62,.30,[0,3,4,4,5,6][n-1],'x')
    if n==2:cepo(1.62,.55);barril(1.56,.95,0)
    if n==3:
        meia_agua(x0+.02,x1-.30,y1+.02,y1+.30,z1-.02,z1-.17,TELHA(n));esteios([(x0+.08,y1+.28),(x1-.36,y1+.28)],0,z1-.18,.030);grua(1.62,.52,0,1.02,.46,.75);barril(1.52,1.02,0);tabuado(1.70,1.05,0,.40,.18,3,'y')
    if n>=4:
        r=[.40,.44,.48][n-4];cx=x1+.20;tanque(cx-.17,cx+.19,.16,1.06+.02*(n-4));roda_dagua(cx,.60,.50+.04*(n-4),r,.17,16);calha(cx,-.02,.50,.50+.04*(n-4)+r+.045,cx,.60)
        o,bm=malha('man',PEDRA(n));caixa(bm,cx+.10,cx+.19,.52,.68,0,.50+.04*(n-4)-.02,.004);fim(o,bm,.012);chamine(.36,y0+.10,zc-.30,zc+.17,.070,PEDRA(n))
        grua(1.78,1.30,0,.95,.40,2.6)
        zt=zc+.2
    if n>=5:
        o,bm=malha('est',CARMIM());fim(o,bm,0);flamula(x1+.045,(y0+y1)/2+.30,z1-.02,.15,.30);lanterna(x1+.03,y1+.05,z1-.20)
        # lucarna
        lx=(x0+x1)/2+.10;lz=z1+.16;o,bm=malha('luc',REBOCO());caixa(bm,lx-.11,lx+.11,y1-.26,y1-.06,lz-.05,lz+.15);fim(o,bm,.004);janela(lx,y1-.06,lz,.11,.12,'x',True);o,bm=malha('tel2',TELHA(n));telhas(bm,lx-.11,lx+.11,y1-.34,y1-.04,lz+.15,lz+.30,'y',.05,.08,.08,.02);fim(o,bm,.003)
    if n==6:
        # torre do guincho
        paredes(PEDRA(6),.16,.44,.14,.42,0,1.62,.11,.18,.008);enxaimel(.13,.47,.11,.45,1.62,1.92,2);o,bm=malha('tpi',TELHA(6));q=6
        for k in range(q):
            a,b=.27*(1-k/q),.27*(1-(k+1.3)/q);b=max(.004,b);za,zb=1.92+.42*k/q,1.92+.42*min(1,(k+1.3)/q);V0=[(-1,-1),(1,-1),(1,1),(-1,1)]
            for i in range(4):
                p,s=V0[i],V0[(i+1)%4];m=max(1,round(a/.05))
                for j in range(m):
                    f0,f1=j/m+.01,(j+1)/m-.01;L=lambda r,f,z,e:(.30+(p[0]+(s[0]-p[0])*f)*(r+e),.28+(p[1]+(s[1]-p[1])*f)*(r+e),z+e);bm.faces.new([bm.verts.new(v) for v in(L(a,f0,za,.018),L(a,f1,za,.018),L(b,f1,zb,.010),L(b,f0,zb,.010))])
        cob(bm);fim(o,bm,0);mastro(.30,.28,2.34,.34);o,bm=malha('ouc',OURO());cil(bm,.30,.28,2.32,2.42,.035,0,8);fim(o,bm,0);zt=2.62
    lascas(.35,1.70,1.05,1.62);beirada(16)
    sombra();quadro(f'serraria_{n}',*QUAD(max(zt,1.2)),AM)
# ---------- fazenda ----------
def fazenda(n):
    limpar();R_.seed(520+n);z1=[.46,.54,.60,.66,.70,.74][n-1];zc=[.98,1.10,1.22,1.30,1.40,1.48][n-1];x0,x1,y0,y1=[(.16,.96,.14,.78),(.14,1.06,.12,.82),(.14,1.10,.12,.84),(.12,.90,.10,.84),(.12,.94,.10,.84),(.12,.98,.10,.86)][n-1];zt=zc
    if n<=2:tabuas(PAREDE(),x0,x1,y0,y1,0,z1,.10)
    elif n==3:paredes(PEDRA(3),x0,x1,y0,y1,0,z1*.42,.09,.18,.008);enxaimel(x0+.01,x1-.005,y0,y1-.005,z1*.42,z1,4)
    else:paredes(PEDRA(n),x0,x1,y0,y1,0,z1,.095,.20,.008)
    vm=(y0+y1)/2
    if n<=2:
        o,bm=malha('vig',VIGA())
        for x in(x0,x1):ripa(bm,(x,y1+.006,0),(x,y1+.006,z1),.030,.026,(0,1,0))
        for y in(y0,y1):ripa(bm,(x1+.006,y,0),(x1+.006,y,z1),.030,.026,(1,0,0))
        ripa(bm,(x1+.004,y0,z1-.02),(x1+.004,y1,z1-.02),.026,.030);ripa(bm,(x0,y1+.004,z1-.02),(x1,y1+.004,z1-.02),.026,.030);cob(bm);fim(o,bm,.003)
    porta(x1+.012,vm,0,.24,z1*.74,'y');janela(x0+(x1-x0)*.30,y1+.005,z1*.40,.13,.15,'x',True);janela(x0+(x1-x0)*.72,y1+.005,z1*.40,.13,.15,'x',True)
    empena(x1+.005,y0,y1,z1,zc-.02,PAREDE() if n<4 else PEDRA(n),n<4)
    o,bm=malha('pal',mat('vidro',(1,.55,.16),None,varia=.15,relevo=0,sujo=0,emit=1.7));fim(o,bm,0);janela(x1+.02,vm,z1+.12,.12,.13,'y',n>2)
    cobertura(n,x0,x1,y0,y1,z1,zc)
    if n>=3:chamine(x0+.22,y0+.14,zc-.36,zc+.12,.062,PEDRA(n))
    # trigal à direita e à frente
    a0,a1,b0,b1=[(.34,1.62,1.14,1.84),(.22,1.80,1.12,1.86),(.16,1.86,1.10,1.88),(.14,1.12,1.10,1.88),(.14,1.12,1.10,1.88),(.14,1.12,1.10,1.88)][n-1]
    plantacao(a0,a1,b0,b1,.0,.235,1.0);cercado([(a1+.07,b0-.05),(a1+.07,b1+.07),(a0-.07,b1+.07),(a0-.07,b0-.05)],0,.22,.25)
    if n>=4:horta(1.30,1.86,1.12,1.86,0,4,(.070,.170,.045),(.62,.16,.03) if n==5 else (.55,.45,.12));cercado([(1.93,1.06),(1.93,1.93),(1.24,1.93)],0,.20,.24)
    # terreiro
    meda(1.50,.40,0,[.21,.23,.22,.0,.0,.0][n-1] or .2,.46) if n<=3 else None
    if n==1:cepo(1.30,.92);barril(1.18,.18,0)
    if n==2:meda(1.76,.74,0,.15,.32);barril(1.24,.22,0);cesto(1.36,.86,0)
    if n==3:meda(1.80,.72,0,.15,.32);carroca(1.40,.88,0,.85) if False else cesto(1.32,.86,0,.07);cesto(1.46,.90,0,.06,(.60,.42,.06));barril(1.26,.20,0)
    if n>=4:
        r=[.23,.25,.27][n-4];h=[.98,1.12,1.26][n-4];cx,cy=1.40,.44;torre_moinho(cx,cy,r,r*.72,h,PEDRA(n),TELHA(n),n);cata_vento(cx,cy,h+.10,[.62,.68,.74][n-4],r*.72+.09,.42,LINHO() if n<6 else LONA());porta(cx+r*.96,cy,0,.15,.26,'y');janela(cx+r*.86,cy,h*.52,.09,.12,'y',True)
        meda(1.10,.16,0,.13,.30);cesto(1.06,.98,0,.06);cesto(1.18,.97,0,.055,(.60,.42,.06));barril(1.80,.92,0,.075,.18);zt=h+.10+[.62,.68,.74][n-4]
    if n>=5:flamula(x1+.05,vm+.25,z1-.02,.13,.26,'y',CARMIM());lanterna(x1+.05,vm-.19,z1*.70)
    if n==6:
        lx=(x0+x1)/2;o,bm=malha('luc',PEDRA(6));caixa(bm,lx-.12,lx+.12,y1-.28,y1-.04,z1+.02,z1+.24);fim(o,bm,.004);janela(lx,y1-.04,z1+.07,.12,.13,'x',True);o,bm=malha('tel2',TELHA(6));telhas(bm,lx-.12,lx+.12,y1-.36,y1-.02,z1+.24,z1+.40,'y',.05,.08,.08,.02);fim(o,bm,.003)
    # espantalho
    ex,ey=(a0+a1)*.5-.1,(b0+b1)*.5;o,bm=malha('esv',VIGA());ripa(bm,(ex,ey,0),(ex,ey,.44),.012,.012);ripa(bm,(ex+.11,ey-.11,.35),(ex-.11,ey+.11,.35),.010,.010);fim(o,bm,0);o,bm=malha('esr',ANIL() if n>2 else LONA());ripa(bm,(ex+.095,ey-.095,.345),(ex-.095,ey+.095,.345),.024,.020);cil(bm,ex,ey,.20,.36,.050,.036,9);fim(o,bm,0);o,bm=malha('esc',LONA());bmesh.ops.create_icosphere(bm,subdivisions=2,radius=.036,matrix=Matrix.Translation((ex,ey,.42)));fim(o,bm,0,True);o,bm=malha('esp2',PALHA());cil(bm,ex,ey,.435,.450,.070,.066,12);cil(bm,ex,ey,.450,.50,.036,.016,10);fim(o,bm,0)
    chao(1.02,1.02,1.0,.98);beirada(20,.26)
    sombra();quadro(f'fazenda_{n}',*QUAD(max(zt,1.15)+.12),AM)
# ---------- hospital ----------
def hospital(n):
    limpar();R_.seed(630+n);z1=[.54,.60,.66,.74,.78,.84][n-1];zc=[1.04,1.16,1.24,1.34,1.42,1.50][n-1];x0,x1,y0,y1=[(.18,1.14,.16,.84),(.16,1.24,.14,.88),(.16,1.30,.14,.90),(.16,1.34,.14,.90),(.16,1.36,.14,.90),(.16,1.38,.14,.92)][n-1];vm=(y0+y1)/2;zt=zc
    if n==1:tabuas(PAREDE(),x0,x1,y0,y1,0,z1,.10)
    elif n==2:paredes(PEDRA(2),x0,x1,y0,y1,0,z1*.36,.09,.18,.008);enxaimel(x0+.01,x1-.005,y0,y1-.005,z1*.36,z1,4)
    elif n==3:paredes(PEDRA(3),x0,x1,y0,y1,0,z1*.55,.09,.18,.008);enxaimel(x0+.01,x1-.005,y0,y1-.005,z1*.55,z1,4)
    else:
        paredes(PEDRA(n),x0,x1,y0,y1,0,z1,.095,.20,.008);o,bm=malha('cnt',clara());q=5
        for i in range(q):x=x0+.04+(x1-x0-.08)*i/(q-1);caixa(bm,x-.035,x+.035,y1,y1+.075,0,z1*.80);caixa(bm,x-.028,x+.028,y1,y1+.045,z1*.80,z1*.92)
        caixa(bm,x0-.03,x1+.03,y1,y1+.035,z1-.05,z1);caixa(bm,x1,x1+.035,y0-.03,y1+.03,z1-.05,z1);fim(o,bm,.008)
    empena(x1+.005,y0,y1,z1,zc-.02,PAREDE() if n<4 else PEDRA(n),n<4);cobertura(n,x0,x1,y0,y1,z1,zc)
    # entrada com alpendre e a cruz da ordem no alto
    porta(x1+.012,vm,.0,.24,z1*.70,'y');flamula(x1+.040,vm,zc-.13 if n<4 else zc-.16,.26,.36,'y',CARMIM());cruz(x1+.062,vm,(zc-.13 if n<4 else zc-.16)-.17,.19,'y')
    if n>=2:
        for s in(-1,1):lanterna(x1+.06,vm+s*.22,z1*.62)
    # enfermaria aberta à direita: toldo de linho, leitos e bancada
    if n<=3:
        toldo(x0+.06,x1-.04,y1+.01,y1+.46,z1-.05,z1-.21,LINHO(),CARMIM());leito(x0+.30,y1+.24,0)
        if n>=2:leito(x0+.74,y1+.24,0,'x',ANIL() if n==2 else CARMIM())
        o,bm=malha('rap',VIGA());bx=x1-.20;caixa(bm,bx-.10,bx+.10,y1+.10,y1+.26,.15,.17);[caixa(bm,bx+a*.085-.01,bx+a*.085+.01,y1+.18+b*.065-.01,y1+.18+b*.065+.01,0,.15) for a in(-1,1) for b in(-1,1)];fim(o,bm,.002)
        o,bm=malha('fra',mat('barro',(.36,.14,.065),None,varia=.4,relevo=.1,rug=.5));[cil(bm,bx-.06+.055*i,y1+.18+.02*(i%2),.17,.22+.012*(i%3),.020,.012,8) for i in range(3)];fim(o,bm,0)
        janela(x0+(x1-x0)*.28,y1+.005,z1*.44,.12,.15,'x',True) if n<3 else None
    else:
        # claustro: arcada de pedra com leitos à sombra
        yc=y1+.40;ha=z1*.62;o,bm=malha('arc',clara());m=4;l=(x1-x0-.04)/m
        for i in range(m+1):x=x0+.02+l*i;caixa(bm,x-.034,x+.034,yc-.034,yc+.034,0,ha-.12);caixa(bm,x-.048,x+.048,yc-.048,yc+.048,0,.045);caixa(bm,x-.046,x+.046,yc-.046,yc+.046,ha-.14,ha-.11)
        for i in range(m):
            cx=x0+.02+l*(i+.5);r=l/2-.030
            for k in range(8):
                t0,t1=math.pi*k/8+.02,math.pi*(k+1)/8-.02;V=[bm.verts.new((cx+rr*math.cos(t),yc+d,ha-.11+rr*math.sin(t)*.9)) for d in(-.035,.040) for rr,t in((r,t0),(r+.055,t0),(r+.055,t1),(r,t1))];bm.faces.new(V[:4]);bm.faces.new(V[4:]);[bm.faces.new((V[j],V[(j+1)%4],V[4+(j+1)%4],V[4+j])) for j in range(4)]
        cob(bm);caixa(bm,x0-.03,x1+.01,yc-.045,yc+.050,ha+.095,ha+.145);fim(o,bm,.007)
        o,bm=malha('fna',PEDRA(n));bloco_muro(bm,'x',yc+.02,x0,x1-.02,ha+.02,ha+.10,.08,.2,.05,furo=lambda a,z:False);fim(o,bm,.004)
        meia_agua(x0-.05,x1+.03,y1-.01,yc+.09,z1-.03,ha+.14,TELHA(n));leito(x0+.28,y1+.21,0);leito(x0+.80,y1+.21,0,'x',ANIL());solo('pso2',[(x0,y1),(x1,y1),(x1,yc),(x0,yc)],.014,PEDRA(4))
    # jardim de ervas
    if n>=2:
        g0=[0,1.52,1.56,1.60,1.62,1.62][n-1];horta(.30,.82,g0,1.86,0,2 if n<4 else 2,(.085,.180,.070),(.42,.22,.55));horta(1.0,1.52,g0,1.86,0,2,(.110,.175,.045),(.80,.70,.22) if n<5 else (.75,.10,.12));cercado([(1.60,g0-.05),(1.60,1.93),(.22,1.93),(.22,g0-.05)],0,.13,.23)
    else:horta(.40,1.02,1.54,1.80,0,2,(.085,.180,.070),(.42,.22,.55));barril(1.24,1.30,0,.080,.19)
    barril(1.52,.24,0) if n<4 else None
    if n==3:barril(1.62,1.05,0);cesto(1.50,1.16,0,.06,(.15,.28,.05))
    if n>=4:
        # torre sineira no canto de trás
        t=[.150,.160,.175][n-4];tz=[1.46,1.62,1.78][n-4];cx,cy=x0+.17,y0+.17;paredes(PEDRA(n),cx-t,cx+t,cy-t,cy+t,z1*.5,tz,.10,.16,.007);o,bm=malha('cns',clara());caixa(bm,cx-t-.03,cx+t+.03,cy-t-.03,cy+t+.03,tz,tz+.045);caixa(bm,cx-t-.02,cx+t+.02,cy-t-.02,cy+t+.02,tz-.36,tz-.33)
        fim(o,bm,.007);janela(cx+t+.002,cy,tz-.27,.12,.18,'y',False);janela(cx,cy+t+.002,tz-.27,.12,.18,'x',False);o,bm=malha('sin',OURO());cil(bm,cx+t+.012,cy,tz-.25,tz-.15,.045,.026,12);fim(o,bm,0);o,bm=malha('tpi',TELHA(n));q=7;hh=[.42,.50,.58][n-4]
        for k in range(q):
            a,b=(t+.06)*(1-k/q),max(.004,(t+.06)*(1-(k+1.3)/q));za,zb=tz+.045+hh*k/q,tz+.045+hh*min(1,(k+1.3)/q);V0=[(-1,-1),(1,-1),(1,1),(-1,1)]
            for i in range(4):
                p,s=V0[i],V0[(i+1)%4];m=max(1,round(a/.045))
                for j in range(m):
                    f0,f1=j/m+.012,(j+1)/m-.012;L=lambda r,f,z,e:(cx+(p[0]+(s[0]-p[0])*f)*(r+e),cy+(p[1]+(s[1]-p[1])*f)*(r+e),z+e);bm.faces.new([bm.verts.new(v) for v in(L(a,f0,za,.016),L(a,f1,za,.016),L(b,f1,zb,.008),L(b,f0,zb,.008))])
        cob(bm);fim(o,bm,0);o,bm=malha('ouc',OURO());cil(bm,cx,cy,tz+hh+.02,tz+hh+.10,.030,.012,9);fim(o,bm,0);cruz(cx,cy,tz+hh+.17,.15,'y',OURO(),.018);zt=tz+hh+.24
    if n>=5:
        # poço de água limpa no adro
        wx,wy=1.72,1.22;o,bm=malha('poc',PEDRA(5));[anel(bm,wx,wy,.055*k,.055*(k+1)-.004,.095,.15,12,k*.2,k*.2+6.283,.004,.03) for k in range(4)];fim(o,bm,.010);o,bm=malha('ag',AGUA());cil(bm,wx,wy,.12,.16,.10,.10,16);fim(o,bm,0)
        o,bm=malha('trs',VIGA());[ripa(bm,(wx+s*.12,wy-s*.12,.1),(wx+s*.12,wy-s*.12,.52),.016,.016) for s in(-1,1)];ripa(bm,(wx-.14,wy+.14,.52),(wx+.14,wy-.14,.52),.018,.018);fim(o,bm,0);folhagem('bux',[(1.60,.24,0,1.1),(1.62,.86,0,1.1)],.13,(.055,.115,.030))
    if n==6:
        # transepto de frente para a rua
        o,bm=malha('ros',mat('vidro',(1,.55,.16),None,varia=.15,relevo=0,sujo=0,emit=1.7));fim(o,bm,0);lx=(x0+x1)/2+.16;o,bm=malha('luc',PEDRA(6));caixa(bm,lx-.15,lx+.15,y1-.34,y1-.03,z1,z1+.24);oitao(bm,y1-.03,lx-.15,lx+.15,z1+.24,z1+.44,.08,'y');fim(o,bm,.005);janela(lx,y1-.03,z1+.08,.15,.17,'x',True);o,bm=malha('tel2',TELHA(6));telhas(bm,lx-.15,lx+.15,y1-.46,y1-.02,z1+.24,z1+.44,'y',.05,.08,.09,.02);fim(o,bm,.003)
    o,bm=malha('deg',PEDRA(3));caixa(bm,x1,x1+.16,vm-.20,vm+.20,0,.035,.004);caixa(bm,x1,x1+.09,vm-.16,vm+.16,.035,.065,.004);fim(o,bm,.008);chao(1.0,1.0,.98,.98,(.200,.160,.105),.85);beirada(18)
    sombra();quadro(f'hospital_{n}',*QUAD(max(zt,1.2)+.05),AM)
# ---------- tenda militar ----------
def corda(bm,a,b):ripa(bm,a,b,.006,.006)
def costura(bm,a,b):ripa(bm,a,b,.005,.003)
def barraca(x0,x1,y0,y1,zw,zr,lona,barra,ouro=False,porta_=.15,meio=False,fechada=False):
    """Barraca de cumeeira ao longo de X: lona com barriga entre os paus, paredes dobradas, lambrequim e cordas."""
    c=(y0+y1)/2;h=(y1-y0)/2;L=x1-x0;n=22;m=9
    bar=lambda f:math.sin(math.pi*(f*2%1)) if meio else math.sin(math.pi*f)
    def topo(f,s,t):return Vector((x0-.03+(L+.06)*f,c+s*h*1.09*t,zw+(zr-zw)*(1-t)**1.20-.052*bar(f)*(1-t*.55)+.005*math.sin(f*31+t*5)*t))
    o,bm=malha('lon',lona);o2,b2=malha('lcs',mat('costura',(.40,.33,.23),None,varia=.1,relevo=0,sujo=.2))
    for s in(-1,1):
        G=[[bm.verts.new(topo(i/n,s,j/m)) for j in range(m+1)] for i in range(n+1)]
        for i in range(n):
            for j in range(m):bm.faces.new((G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1]))
        for f in(.0,.25,.5,.75,1.0):
            for j in range(m):costura(b2,topo(f,s,j/m)+Vector((0,s*.004,.005)),topo(f,s,(j+1)/m)+Vector((0,s*.004,.005)))
        # parede lateral com pregas
        q=60;W=[]
        for i in range(q+1):
            f=i/q;d=.014*math.sin(f*q*.62)+.006*math.sin(f*q*1.7);W.append([bm.verts.new((x0+L*f,c+s*(h*(.985+.06*(1-g_))+d*(1.2-g_)),zw*g_)) for g_ in(0,.5,1)])
        for i in range(q):
            for j in(0,1):bm.faces.new((W[i][j],W[i+1][j],W[i+1][j+1],W[i][j+1]))
    # empenas: dois panos que deixam a entrada aberta
    for X,s_ in((x1,1),(x0,-1)):
        ab=porta_ if s_>0 and not fechada else .0
        for s in(-1,1):
            q=12;W=[]
            for i in range(q+1):
                t=i/q;b0=ab+(h*1.02-ab)*t;bt=ab*.12+(h-ab*.12)*t;zt=zw+(zr-zw)*(1-bt/h)**1.20 if bt<h else zw;d=.016*math.sin(i*1.9)
                W.append([bm.verts.new((X+s_*(.035*(1-g_)+d*(1-g_*.7)),c+s*(b0+(bt-b0)*g_**.7),(zt-.012)*g_)) for g_ in(0,.35,.7,1)])
            for i in range(q):
                for j in range(3):bm.faces.new((W[i][j],W[i+1][j],W[i+1][j+1],W[i][j+1]))
            if ab:
                # aba recolhida e amarrada
                A=[(X+.03,c+s*ab*.95,.0),(X+.15,c+s*(ab+.10),.0),(X+.10,c+s*(ab+.055),zw*.55),(X+.05,c+s*ab*.42,zw+.10),(X+.015,c+s*ab*.40,zw+.10)];bm.faces.new([bm.verts.new(v) for v in A])
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0004);cob(bm);fim(o,bm,0,True);fim(o2,b2,0)
    if not fechada:
        o,bm=malha('dnt',ESCURO());caixa(bm,x0+.04,x1-.10,c-h*.86,c+h*.86,.004,zw*.96);V=[bm.verts.new(v) for v in((x1-.09,c-h*.8,zw*.9),(x1-.09,c+h*.8,zw*.9),(x1-.09,c,zr-.08))];bm.faces.new(V);fim(o,bm,0)
    # lambrequim recortado e barra do rodapé
    o,bm=malha('lbq',barra);o2,b2=malha('lbo',OURO() if ouro else barra);q=round(L/.075)
    for s in(-1,1):
        for i in range(q*3):
            f0,f1=i/(q*3),(i+1)/(q*3);p,r=topo(f0,s,1),topo(f1,s,1);e=Vector((0,s*.006,0));k=(i%3+.5)/3;d=.055+.030*math.sin(k*math.pi);bm.faces.new([bm.verts.new(v) for v in(p+e,r+e,r+e*2-Vector((0,0,d)),p+e*2-Vector((0,0,d)))])
        ripa(b2,topo(0,s,1)+Vector((0,s*.010,.002)),topo(1,s,1)+Vector((0,s*.010,.002)),.007,.008)
    for X,s_ in((x1+.034,1),):
        for s in(-1,1):
            g=16
            for i in range(g):
                f=lambda t:Vector((X,c+s*h*1.09*t,zw+(zr-zw)*(1-t)**1.20-.004));a,b=f(i/g),f((i+1)/g);d=.040+.022*math.sin(((i%2)+.5)/2*math.pi);bm.faces.new([bm.verts.new(v) for v in(a,b,b-Vector((-.006,0,d)),a-Vector((-.006,0,d)))]);ripa(b2,a+Vector((.004,0,.004)),b+Vector((.004,0,.004)),.007,.006,(1,0,0))
    fim(o,bm,0);cob(b2);fim(o2,b2,0)
    o,bm=malha('mas',VIGA());[ripa(bm,(X,c,0),(X,c,zr+.10),.020,.020) for X in(x0-.02,x1+.055)]
    if meio:ripa(bm,((x0+x1)/2,c,zr-.02),((x0+x1)/2,c,zr+.10),.018,.018)
    fim(o,bm,.003);o,bm=malha('ouc',OURO() if ouro else FERRO());[cil(bm,X,c,zr+.09,zr+.17,.028,0,8) for X in([x0-.02,x1+.055]+([(x0+x1)/2] if meio else []))];fim(o,bm,0)
    o,bm=malha('cda',CORDA());o2,b2=malha('estk',TABUA())
    for s in(-1,1):
        for f in(.03,.35,.66,.97):
            p=topo(f,s,1);e=Vector((p.x,c+s*(h*1.09+.17),.015));corda(bm,p,e);ripa(b2,e-Vector((0,0,.02)),e+Vector((0,s*.015,.07)),.011,.011)
    p=Vector((x0-.02,c,zr+.06));e=Vector((x0-.24,c,.01));corda(bm,p,e);fim(o,bm,0);cob(b2);fim(o2,b2,0)
def pavilhao(cx,cy,R,zw,zr,lona,barra,ouro=True,gomos=12,ent=None):
    """Pavilhão redondo de um pau: teto côncavo com gomos, saia com pregas e barra de cor."""
    s4=6;N=gomos*s4;m=9;o,bm=malha('lon',lona);o2,b2=malha('lbq',barra);o3,b3=malha('lbo',OURO() if ouro else barra);o4,b4=malha('lcs',mat('costura',(.40,.33,.23),None,varia=.1,relevo=0,sujo=.2));barra_=lambda a:1-.050*math.sin(((a*gomos/6.2832)%1)*math.pi)
    P=lambda a,t:Vector((cx+(R*1.10)*t**.92*(1-(1-barra_(a))*t)*math.cos(a),cy+(R*1.10)*t**.92*(1-(1-barra_(a))*t)*math.sin(a),zw+(zr-zw)*(1-t)**1.55));ent=0.0 if ent is None else ent
    G=[[bm.verts.new(P(6.2832*i/N,max(.012,j/m))) for j in range(m+1)] for i in range(N)]
    for i in range(N):
        for j in range(m):bm.faces.new((G[i][j],G[(i+1)%N][j],G[(i+1)%N][j+1],G[i][j+1]))
    q=N*2
    for i in range(q):
        a,b=6.2832*i/q,6.2832*(i+1)/q;dif=lambda x:abs((x-ent+math.pi)%6.2832-math.pi)
        if dif((a+b)/2)<.27:continue
        w=lambda x,g_:R*(.97+.075*(1-g_)+.016*math.sin(x*gomos*3)*(1.25-g_))
        for g0,g1,B in((0,.16,b2),(.16,.60,bm),(.60,1,bm)):B.faces.new([B.verts.new((cx+w(x,g_)*math.cos(x),cy+w(x,g_)*math.sin(x),zw*g_)) for x,g_ in((a,g0),(b,g0),(b,g1),(a,g1))])
    for i in range(N):
        a,b=6.2832*i/N,6.2832*(i+1)/N;p,r=P(a,1),P(b,1);u=Vector((math.cos(a),math.sin(a),0))*.007;d=.055+.032*math.sin(((i%s4)+.5)/s4*math.pi);b2.faces.new([b2.verts.new(v) for v in(p+u,r+u,r+u*1.5-Vector((0,0,d)),p+u*1.5-Vector((0,0,d)))]);ripa(b3,p+u*1.4,r+u*1.4,.008,.008)
    for i in range(gomos):
        a=6.2832*i/gomos
        for j in range(m):costura(b4,P(a,max(.02,j/m))+Vector((0,0,.006)),P(a,(j+1)/m)+Vector((0,0,.006)))
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0004);cob(bm);fim(o,bm,0,True);fim(o2,b2,0);cob(b3);fim(o3,b3,0);fim(o4,b4,0)
    o,bm=malha('dnt',ESCURO());cil(bm,cx,cy,.004,zw*.98,R*.88,R*.88,24);fim(o,bm,0);o,bm=malha('aba',lona)
    for s in(-1,1):
        a=ent+s*.27;A=Vector((cx+R*math.cos(a),cy+R*math.sin(a),0));u=Vector((math.cos(ent),math.sin(ent),0));v=Vector((-u.y,u.x,0))*s;bm.faces.new([bm.verts.new(p) for p in(A+u*.02,A+u*.13+v*.09,A+u*.09+v*.05+Vector((0,0,zw*.55)),A-v*R*.14+u*.05+Vector((0,0,zw)),A+Vector((0,0,zw)))])
    fim(o,bm,0);o,bm=malha('ouc',OURO() if ouro else FERRO());cil(bm,cx,cy,zr-.05,zr+.03,.048,.036,10);cil(bm,cx,cy,zr+.03,zr+.13,.042,0,10);fim(o,bm,.003)
    o,bm=malha('cda',CORDA());o2,b2=malha('estk',TABUA())
    for i in range(gomos):
        a=6.2832*(i+.5)/gomos
        if abs((a-ent+math.pi)%6.2832-math.pi)<.35:continue
        p=P(a,1);e=Vector((cx+(R*1.10+.19)*math.cos(a),cy+(R*1.10+.19)*math.sin(a),.01));corda(bm,p,e);ripa(b2,e-Vector((0,0,.02)),e+Vector((.012*math.cos(a),.012*math.sin(a),.065)),.010,.010)
    fim(o,bm,0);cob(b2);fim(o2,b2,0)
def fogueira(x,y,e=1,tripe=True):
    o,bm=malha('fgp',PEDRA(3));n=9
    for i in range(n):a=6.283*i/n;bmesh.ops.create_icosphere(bm,subdivisions=1,radius=.034*e*R_.uniform(.85,1.15),matrix=Matrix.Translation((x+.115*e*math.cos(a),y+.115*e*math.sin(a),.014)))
    fim(o,bm,.004);o,bm=malha('fgl',mat('carvao',(.030,.020,.014),None,varia=.4,relevo=.6,sujo=0))
    for i in range(6):a=6.283*i/6;ripa(bm,(x+.095*e*math.cos(a),y+.095*e*math.sin(a),.015),(x-.01*math.cos(a),y-.01*math.sin(a),.085*e),.014*e,.014*e)
    fim(o,bm,.002);o,bm=malha('fg',FOGO())
    for k in range(7):a=k*2.4;r=.040*e;cil(bm,x+r*math.cos(a),y+r*math.sin(a),.03,(.10+.045*(k%3))*e+.03,.030*e,.004,7)
    fim(o,bm,0);l=bpy.data.lights.new('b','POINT');l.energy=5*e;l.color=(1,.5,.18);l.shadow_soft_size=.1;ob=bpy.data.objects.new('b',l);ob.location=(x,y,.30*e);bpy.context.scene.collection.objects.link(ob)
    if tripe:
        o,bm=malha('trp',FERRO());t=Vector((x,y,.40*e));[ripa(bm,(x+.16*e*math.cos(a),y+.16*e*math.sin(a),0),t,.007,.007) for a in(.3,2.4,4.5)];ripa(bm,t,t-Vector((0,0,.12*e)),.004,.004);cil(bm,x,y,.19*e,.27*e,.050*e,.062*e,12);fim(o,bm,0)
def boneco(x,y,z,e=1,m=None):
    """Armadura em cabide."""
    o,bm=malha('cbd',VIGA());ripa(bm,(x,y,z),(x,y,z+.36*e),.013,.013);ripa(bm,(x-.07*e,y-.0,z+.012),(x+.07*e,y,z+.012),.012,.012);ripa(bm,(x,y-.07*e,z+.012),(x,y+.07*e,z+.012),.012,.012);fim(o,bm,0);o,bm=malha('arm',ACO());cil(bm,x,y,z+.16*e,z+.27*e,.050*e,.066*e,12);cil(bm,x,y,z+.27*e,z+.32*e,.066*e,.030*e,12);bmesh.ops.create_icosphere(bm,subdivisions=2,radius=.036*e,matrix=Matrix.Translation((x,y,z+.375*e))@Matrix.Diagonal((1,1,1.15,1)));fim(o,bm,0,True)
    o,bm=malha('sai',m or CARMIM());cil(bm,x,y,z+.07*e,z+.17*e,.066*e,.050*e,12);fim(o,bm,0)
def escudos(x,y,eixo,n,cores):
    """Fila de escudos apoiados num cavalete baixo."""
    P=(lambda a,b,z:(x+a,y+b,z)) if eixo=='x' else (lambda a,b,z:(x+b,y+a,z));o,bm=malha('cve',VIGA());w=.15*n;ripa(bm,P(-w/2,-.02,.21),P(w/2,-.02,.21),.013,.013);[ripa(bm,P(s*w/2,-.08,0),P(s*w/2,-.02,.22),.013,.013) for s in(-1,1)];cob(bm);fim(o,bm,0)
    for i in range(n):
        a=-w/2+w*(i+.5)/n;pts=[(-.058,.0),(.058,.0),(.058,-.080),(.032,-.135),(0,-.165),(-.032,-.135),(-.058,-.080)]
        for m,k,d in((OURO(),1.0,0),(cores[i%len(cores)],.84,.006)):
            o,bm=malha('esd',m);f=lambda q,e:P(a+q[0]*k,.030+(q[1]+.07)*-.32+d+e,.225+(q[1]+.07)*k-.07);A=[bm.verts.new(f(q,0)) for q in pts];B=[bm.verts.new(f(q,.012)) for q in pts];bm.faces.new(A);bm.faces.new(B);[bm.faces.new((A[j],A[(j+1)%7],B[(j+1)%7],B[j])) for j in range(7)];cob(bm);fim(o,bm,0)
def pendao(x,y,h,m,e=1):
    """Estandarte alto com pano comprido."""
    o,bm=malha('pnh',VIGA());cil(bm,x,y,0,h,.017,.013,8);ripa(bm,(x-.012,y-.10*e,h-.05),(x-.012,y+.10*e,h-.05),.009,.009);fim(o,bm,0);o,bm=malha('pnp',m);pano(bm,x+.012,y,h-.06-.40*e,h-.06,.18*e,'y',.10,.018);fim(o,bm,0);o,bm=malha('ouc',OURO());cil(bm,x,y,h-.01,h+.07,.026,0,8);fim(o,bm,0);o,bm=malha('pne',OURO());caixa(bm,x+.030,x+.036,y-.05*e,y+.05*e,h-.24*e-.03,h-.24*e);[caixa(bm,x+.030,x+.036,y+k*.042*e-.010,y+k*.042*e+.010,h-.24*e,h-.24*e+.045) for k in(-1,0,1)];fim(o,bm,0)
def palicada(pts,alt=.30):
    o,bm=malha('plc',madeira('estaca',(.235,.150,.085)))
    for k in range(len(pts)-1):
        a,b=Vector((*pts[k],0)),Vector((*pts[k+1],0));n=max(2,round((b-a).length/.072))
        for i in range(n):p=a+(b-a)*(i+.5)/n;h=alt*R_.uniform(.90,1.10);cil(bm,p.x,p.y,0,h,.033,.031,8);cil(bm,p.x,p.y,h,h+.06,.031,.003,8)
    fim(o,bm,0);o,bm=malha('cda',CORDA())
    for k in range(len(pts)-1):a,b=pts[k],pts[k+1];ripa(bm,(a[0]+.03,a[1]+.03,alt*.70),(b[0]+.03,b[1]+.03,alt*.70),.009,.009)
    fim(o,bm,0)
def caixote(x,y,z,s,giro=0):
    o,bm=malha('cxt',TABUA());V=caixa(bm,-s,s,-s,s,0,2*s);bmesh.ops.transform(bm,matrix=Matrix.Translation((x,y,z))@Matrix.Rotation(giro,4,'Z'),verts=V);fim(o,bm,.006);o,bm=malha('cxv',VIGA());V=[]
    for q in(-1,1):V+=caixa(bm,q*s-.014,q*s+.014,s-.01,s+.014,0,2*s);V+=caixa(bm,s-.01,s+.014,q*s-.014,q*s+.014,0,2*s)
    for z0 in(0,2*s-.028):V+=caixa(bm,-s,s,s-.01,s+.012,z0,z0+.028);V+=caixa(bm,s-.01,s+.012,-s,s,z0,z0+.028)
    bmesh.ops.transform(bm,matrix=Matrix.Translation((x,y,z))@Matrix.Rotation(giro,4,'Z'),verts=V);fim(o,bm,.003)
def tenda(n):
    limpar();R_.seed(740+n);L=LONA();C=CARMIM();zt=1.2
    chao(1.06,1.06)
    if n>=5:
        # adro de lajes, com a beira gasta
        o,bm=malha('pso',pedra(.22,'pso',(1.04,1.0,.92)));q=6;w=1.72/q
        for i in range(q):
            for j in range(q):
                if (i in(0,q-1) or j in(0,q-1)) and R_.random()<.22:continue
                caixa(bm,.16+w*i+.007,.16+w*(i+1)-.007,.16+w*j+.007,.16+w*(j+1)-.007,-.03,.036+R_.uniform(0,.012),.008)
        fim(o,bm,.012)
    if n==1:
        barraca(.42,1.32,.34,1.10,.20,.86,L,mat('couro',(.23,.115,.055),None,varia=.2,sujo=.4),False,.15);fogueira(1.56,1.50,1.0);armas(1.62,.42,'y');caixote(.42,1.52,0,.10,.3);barril(.66,1.62,0,.075,.18);zt=.98
        o,bm=malha('mta',C);rolo(bm,(1.02,1.72,.05),(1.26,1.70,.05),.045,10);fim(o,bm,0,True)
    elif n==2:
        barraca(.26,1.30,.26,1.10,.30,1.06,L,C,False,.16);fogueira(1.62,1.40,1.05);armas(1.70,.36,'y');escudos(1.10,1.62,'x',3,[C,ANIL()]);caixote(.36,1.56,0,.11,.2);caixote(.60,1.66,0,.085,.7);caixote(.38,1.55,.22,.075,.5);pendao(1.52,1.02,1.10,C);zt=1.20
    elif n==3:
        barraca(.18,1.30,.16,1.06,.36,1.22,L,C,True,.17,True);barraca(.34,.92,1.40,1.86,.16,.62,L,C,False,.09);fogueira(1.66,1.22,1.1);armas(1.72,.34,'y');escudos(1.36,1.80,'x',3,[C,ANIL()]);caixote(1.10,1.40,0,.095,.3);barril(1.22,1.62,0,.075,.18);pendao(1.52,.98,1.20,C);pendao(1.52,.24,1.20,C);zt=1.38
    elif n==4:
        palicada([(.06,1.94),(.06,.06),(1.94,.06)],.30);barraca(.24,1.14,1.12,1.74,.24,.84,L,C,True,.12);pavilhao(.84,.60,.50,.44,1.36,L,C,True,12);boneco(1.62,1.62,0,1.0);boneco(1.40,1.74,0,1.0,ANIL());fogueira(1.66,1.16,1.1);escudos(1.70,.42,'y',3,[C,ANIL()]);caixote(1.36,1.30,0,.08,.4);pendao(1.50,.20,1.24,C);pendao(1.50,.98,1.24,C);zt=1.56
    elif n==5:
        palicada([(.05,1.95),(.05,.05),(1.95,.05)],.30);pavilhao(.78,.72,.58,.50,1.56,L,C,True,14);pavilhao(.62,1.62,.27,.28,.86,L,ANIL(),True,10);boneco(1.60,1.72,.045,1.05);boneco(1.36,1.80,.045,1.05,ANIL());braseiro_em(1.62,1.08,.045,.62);braseiro_em(1.62,.36,.045,.62);escudos(1.78,1.44,'y',3,[C,ANIL()]);caixote(1.06,1.72,.045,.085,.4);armas(1.12,1.46,'x');pendao(1.50,.18,1.32,C);pendao(1.50,1.26,1.32,C);zt=1.78
        o,bm=malha('tpt',C);caixa(bm,1.30,1.96,.58,.86,.045,.066);fim(o,bm,0);o,bm=malha('tpo',OURO());[caixa(bm,1.30,1.96,y,y+.018,.060,.072) for y in(.59,.832)];fim(o,bm,0)
    else:
        palicada([(.05,1.95),(.05,.05),(1.95,.05)],.32);barraca(.20,1.14,.98,1.52,.36,1.08,L,ANIL(),True,.13,True);pavilhao(.80,.66,.60,.56,1.76,LINHO(),C,True,16);pavilhao(.56,1.72,.21,.26,.80,L,C,True,10);boneco(1.62,1.74,.045,1.05);boneco(1.40,1.82,.045,1.05,ANIL());braseiro_em(1.66,1.02,.045,.70);braseiro_em(1.66,.30,.045,.70);escudos(1.80,1.42,'y',3,[C,ANIL()]);armas(1.12,1.72,'x');pendao(1.52,.14,1.50,C,1.15);pendao(1.52,1.22,1.50,C,1.15);espadas(1.42,.66,.72,.34,'y');zt=1.98
        o,bm=malha('tpt',C);caixa(bm,1.34,1.97,.52,.80,.045,.068);fim(o,bm,0);o,bm=malha('tpo',OURO());[caixa(bm,1.34,1.97,y,y+.018,.062,.074) for y in(.53,.772)];fim(o,bm,0)
    if n>=4:mastro({4:.84,5:.78,6:.80}[n],{4:.60,5:.72,6:.66}[n],zt-.10,.34)
    beirada(18,.27);sombra();quadro(f'tenda_{n}',*QUAD(zt+.18),AM)
# ---------- rocha ----------
def ROCHA(q=0):return mat('rocha'+str(q),[(.42,.375,.300),(.270,.235,.200)][q],None,varia=.10,rug=.95,relevo=1.5,sujo=.75,musgo=.22)
def BLOCO():return mat('bloco',(.70,.63,.50),None,varia=.16,rug=.9,relevo=.45,sujo=.35)
def macico(f,x0,x1,y0,y1,m,passo=.034,deg=.0,rug=.10,sem=0):
    """Maciço rochoso: malha de altura com fraturas; deg>0 talha degraus."""
    o,bm=malha('mac',m);nx,ny=round((x1-x0)/passo),round((y1-y0)/passo);V=[]
    for i in range(nx+1):
        l=[]
        for j in range(ny+1):
            x,y=x0+(x1-x0)*i/nx,y0+(y1-y0)*j/ny;h=f(x,y);p=Vector((x*2.6+sem,y*2.6,sem*.7))
            if h>0:
                h*=1+rug*3*noise.noise(p)+rug*1.3*noise.noise(p*2.7);c=noise.voronoi(p*1.5)[0];h-=min(.05,max(0,.10-(c[1]-c[0]))*.9)*min(1,h*4)
                if deg:h=(math.floor(h/deg)+max(0,min(1,((h/deg)%1-.80)/.20)))*deg
            l.append(bm.verts.new((x+(noise.noise(p*3.1)*.030 if h>0 else 0),y+(noise.noise(p*3.1+Vector((9,3,1)))*.030 if h>0 else 0),max(-.02,h))))
        V.append(l)
    for i in range(nx):
        for j in range(ny):
            q=(V[i][j],V[i+1][j],V[i+1][j+1],V[i][j+1])
            if max(v.co.z for v in q)>0:bm.faces.new(q)
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS');cob(bm);fim(o,bm,0)
def monte(cx,cy,rx,ry,h,p=2.2):return lambda x,y:h*(1-min(1.4,(abs((x-cx)/rx)**p+abs((y-cy)/ry)**p)))
def pedregulho(pts,m):
    o,bm=malha('pdg',m)
    for x,y,s in pts:
        V=bmesh.ops.create_icosphere(bm,subdivisions=2,radius=s,matrix=Matrix.Identity(4))['verts'];k=R_.uniform(0,50)
        for v in V:v.co*=1+.42*noise.noise(v.co/s*1.1+Vector((k,0,0)));v.co=Vector((v.co.x*1.15+x,v.co.y+y,v.co.z*.78+s*.45))
    fim(o,bm,.006)
def blocos(x,y,z,nx,ny,nz,s=.14,falta=0,m=None):
    """Pilha de blocos aparelhados, com cunhas entre as fiadas."""
    o,bm=malha('blc',m or BLOCO())
    for k in range(nz):
        for i in range(nx):
            for j in range(ny):
                if k==nz-1 and (i+j*nx)>=nx*ny-falta:continue
                a,b,c=x+(i-nx/2)*s*1.5,y+(j-ny/2)*s,z+k*s*.92;r=R_.uniform(-.008,.008);caixa(bm,a+.006+r,a+s*1.5-.006+r,b+.005,b+s-.005,c+.004,c+s*.90,.006)
    fim(o,bm,.012)
def cabrea(x,y,alt,braco,giro,n=1,carga=True,z=0):
    """Guindaste de pedreira: mastro, lança, roda de tambor e bloco suspenso."""
    o,bm=malha('gru',VIGA());d=Vector((math.cos(giro),math.sin(giro),0));l=Vector((-d.y,d.x,0));p=Vector((x,y,z));t=p+Vector((0,0,alt))
    for s in(-1,1):ripa(bm,p+l*.16*s-d*.05,t+l*.03*s,.026,.026);ripa(bm,p-d*.42+l*.12*s,t,.020,.020)
    ripa(bm,p+l*.18-d*.05,p-l*.18-d*.05,.022,.022);f=p+d*braco+Vector((0,0,alt*1.10));ripa(bm,p+Vector((0,0,alt*.34)),f,.028,.030);ripa(bm,p+l*.10+Vector((0,0,alt*.45)),p-l*.10+Vector((0,0,alt*.45)),.016,.016)
    cob(bm);fim(o,bm,.003);o,bm=malha('cda',CORDA());ripa(bm,t,f,.006,.006);b=f-Vector((0,0,alt*.52));ripa(bm,f,b,.006,.006);c=Vector((p.x,p.y,p.z+.20))-d*.20;ripa(bm,t,c,.006,.006)
    if carga:
        for i in(-1,1):ripa(bm,b,b+Vector((.09*i,0,-.10)),.005,.005)
    fim(o,bm,0)
    if carga:o,bm=malha('blc',BLOCO());caixa(bm,b.x-.11,b.x+.11,b.y-.075,b.y+.075,b.z-.24,b.z-.10,.006);fim(o,bm,.012)
    if n>=2:roda_dagua_seca(c.x,c.y,.24+z,.23)
def roda_dagua_seca(x,y,z,r):
    o,bm=malha('rse',VIGA());n=26
    for s in(-1,1):
        for i in range(n):a,b=6.283*i/n,6.283*(i+1)/n;ripa(bm,(x+s*.08,y+r*math.cos(a),z+r*math.sin(a)),(x+s*.08,y+r*math.cos(b),z+r*math.sin(b)),.016,.020,(1,0,0))
        for i in range(6):a=6.283*i/6+.2;ripa(bm,(x+s*.08,y,z),(x+s*.08,y+r*math.cos(a),z+r*math.sin(a)),.012,.012,(1,0,0))
    for i in range(n):a=6.283*(i+.5)/n;ripa(bm,(x-.08,y+r*.97*math.cos(a),z+r*.97*math.sin(a)),(x+.08,y+r*.97*math.cos(a),z+r*.97*math.sin(a)),.022,.006,(0,-math.sin(a),math.cos(a)))
    rolo(bm,(x-.16,y,z),(x+.16,y,z),.030,10);cob(bm);fim(o,bm,.002)
def casinha(n,x0,x1,y0,y1,z1,zc,porta_='y'):
    """Oficina de apoio, no material do estágio."""
    vm=(y0+y1)/2
    if n<=2:tabuas(PAREDE(),x0,x1,y0,y1,0,z1,.09)
    else:paredes(PEDRA(n),x0,x1,y0,y1,0,z1,.09,.17,.008)
    porta(x1+.012,vm,0,.19,z1*.76,'y');janela((x0+x1)/2,y1+.005,z1*.42,.11,.13,'x',True);empena(x1+.005,y0,y1,z1,zc-.02,PAREDE() if n<4 else PEDRA(n),n<4);cobertura(n,x0,x1,y0,y1,z1,zc,.09)
def vagonete(x,y,z,eixo='x',cor=0):
    """Vagonete de minério sobre rodas de ferro."""
    P=(lambda a,b,c:(x+a,y+b,z+c)) if eixo=='x' else (lambda a,b,c:(x+b,y+a,z+c));o,bm=malha('vag',PAREDE());o2,b2=malha('vaf',FERRO())
    for s in(-1,1):
        for k in range(3):f=.07+k*.045;ripa(bm,P(-.13-k*.010,s*(.075+k*.010),f),P(.13+k*.010,s*(.075+k*.010),f),.008,.020);ripa(bm,P(s*(.13+k*.010),-.075-k*.010,f),P(s*(.13+k*.010),.075+k*.010,f),.008,.020)
        for t in(-.09,.09):ripa(b2,P(t,s*.085,.05),P(t,s*.108,.20),.010,.004);rolo(b2,P(t,s*.060,.035),P(t,s*.080,.035),.036,12)
    ripa(bm,P(-.13,0,.055),P(.13,0,.055),.075,.012);cob(bm);cob(b2);fim(o,bm,.002);fim(o2,b2,.002);minerio([P(R_.uniform(-.10,.10),R_.uniform(-.055,.055),.155+R_.uniform(0,.055)) for _ in range(26)],.034)
def VEIO():return mat('veio',(.27,.125,.070),None,varia=.45,rug=.55,relevo=.5,sujo=.3,metal=.35)
def minerio(pts,s):
    o,bm=malha('min',VEIO());o2,b2=malha('min2',mat('hulha',(.115,.110,.120),None,varia=.4,rug=.5,relevo=.5,sujo=.3,metal=.3))
    for i,(x,y,z) in enumerate(pts):
        B=(bm,b2)[i%3==0];V=bmesh.ops.create_icosphere(B,subdivisions=1,radius=s*R_.uniform(.7,1.2),matrix=Matrix.Identity(4))['verts'];k=R_.uniform(0,40)
        for v in V:v.co*=1+.6*noise.noise(v.co*20+Vector((k,0,0)));v.co+=Vector((x,y,z))
    fim(o,bm,0);fim(o2,b2,0)
def monte_minerio(x,y,r,h,q=90):minerio([(x+d*math.cos(a),y+d*math.sin(a),h*(1-d/r)*R_.uniform(.75,1)) for a,d in((R_.uniform(0,6.283),r*R_.random()**.6) for _ in range(q))],.036)
def trilho(pts,z=.006):
    o,bm=malha('dor',VIGA());o2,b2=malha('tri',FERRO())
    for k in range(len(pts)-1):
        a,b=Vector((*pts[k],z)),Vector((*pts[k+1],z));d=(b-a).normalized();l=Vector((-d.y,d.x,0));n=max(2,round((b-a).length/.10))
        for i in range(n):p=a+(b-a)*(i+.5)/n;ripa(bm,p-l*.115,p+l*.115,.020,.010)
        for s in(-1,1):ripa(b2,a+l*.070*s+Vector((0,0,.018)),b+l*.070*s+Vector((0,0,.018)),.007,.010)
    cob(bm);cob(b2);fim(o,bm,.002);fim(o2,b2,0)
def boca(x,y,l,h,n):
    """Boca de mina voltada para +X: escuro, escoras (madeira) ou arco de cantaria."""
    o,bm=malha('dnt',ESCURO());caixa(bm,x-.30,x-.02,y-l/2,y+l/2,0,h);fim(o,bm,0)
    if n<4:
        o,bm=malha('gru',VIGA())
        for dx in(0,-.13):
            for s in(-1,1):ripa(bm,(x+dx,y+s*(l/2+.03),0),(x+dx,y+s*(l/2-.005),h),.036,.036)
            ripa(bm,(x+dx,y-l/2-.09,h+.02),(x+dx,y+l/2+.09,h+.02),.040,.036)
        for s in(-1,1):ripa(bm,(x,y+s*(l/2),h-.12),(x,y+s*(l/2-.10),h),.020,.020)
        cob(bm);fim(o,bm,.006);lanterna(x+.06,y+l/2-.02,h-.15)
    else:
        o,bm=malha('arc',clara());r=l/2;zb=h-r*.75
        for s in(-1,1):
            for k in range(4):caixa(bm,x-.14,x+.05+.02*(k%2),y+s*r-(.0 if s>0 else .11),y+s*r+(.11 if s>0 else 0),zb*k/4+.003,zb*(k+1)/4-.003,.005)
        q=9
        for k in range(q):
            t0,t1=math.pi*k/q+.02,math.pi*(k+1)/q-.02;e=.13 if k!=q//2 else .18;V=[bm.verts.new((x+d,y+rr*math.cos(t),zb+rr*.80*math.sin(t))) for d in(-.14,.06 if k!=q//2 else .085) for rr,t in((r,t0),(r+e,t0),(r+e,t1),(r,t1))];bm.faces.new(V[:4]);bm.faces.new(V[4:]);[bm.faces.new((V[j],V[(j+1)%4],V[4+(j+1)%4],V[4+j])) for j in range(4)]
        cob(bm);fim(o,bm,.012)
        for s in(-1,1):lanterna(x+.10,y+s*(r+.06),zb+.02)
def cavalete(x,y,alt,r,n):
    """Castelete do poço: quatro pernas inclinadas e roda de içar."""
    o,bm=malha('gru',VIGA())
    for a in(-1,1):
        for b in(-1,1):ripa(bm,(x+a*r,y+b*r,0),(x+a*r*.45,y+b*r*.45,alt),.030,.030)
        for f in(.34,.68):q=r*(1-.55*f);ripa(bm,(x+a*q,y-q,alt*f),(x+a*q,y+q,alt*f),.018,.018);ripa(bm,(x-q,y+a*q,alt*f),(x+q,y+a*q,alt*f),.018,.018)
        q0,q1=r*(1-.55*.34),r*(1-.55*.68);ripa(bm,(x+q0,y-a*q0,alt*.34),(x+q1,y+a*q1,alt*.68),.013,.013);ripa(bm,(x-a*q0,y+q0,alt*.34),(x+a*q1,y+q1,alt*.68),.013,.013)
    for b in(-1,1):ripa(bm,(x-r*.6,y+b*r*.45,alt),(x+r*.6,y+b*r*.45,alt),.026,.024)
    cob(bm);fim(o,bm,.004);roda_dagua_seca(x,y,alt+.10,.17);o,bm=malha('cda',CORDA());ripa(bm,(x,y+.17,alt+.10),(x,y+.10,.05),.006,.006);fim(o,bm,0)
    o,bm=malha('brc',PEDRA(3));anel(bm,x,y,0,.09,.13,.21,12,g=.004);fim(o,bm,.010);o,bm=malha('dnt',ESCURO());cil(bm,x,y,.0,.06,.14,.14,14);fim(o,bm,0)
def pedreira(n):
    limpar();R_.seed(850+n);h=[.62,.78,.90,1.0,1.08,1.16][n-1];zt=1.15;chao(1.04,1.04,1,1,(.255,.215,.150),.95)
    f0=monte(.30,.62,.66,.86,h,2.6);f1=monte(.92,.22,.70,.40,h*.78,2.6);f=lambda x,y:max(f0(x,y),f1(x,y)) if not(x>.50 and y>.42 and x-.50+y-.42>.10) else min(max(f0(x,y),f1(x,y)),h*.26)
    macico(f,-.30,1.60,-.12,1.45,ROCHA(),.030,h/[4,5,5,6,6,7][n-1],.075,n*3.0)
    pedregulho([(1.52,.34,.09),(1.62,.52,.055),(.20,1.52,.085),(.36,1.60,.05),(1.44,.16,.06)],ROCHA())
    # frentes de corte: blocos já marcados na rocha
    blocos(.74,.62,h*.20,2,2,[1,2,2,2,3,3][n-1],.135,[1,2,1,1,2,1][n-1])
    blocos(1.52,1.52,0,2,2,[1,2,2,3,3,3][n-1],.145,[1,2,1,3,2,1][n-1])
    if n==1:cepo(1.12,1.60);o,bm=malha('mrt',FERRO());ripa(bm,(1.10,1.10,.02),(1.30,1.16,.02),.010,.010);fim(o,bm,0);blocos(1.40,.92,0,1,1,1,.13)
    if n>=2:cabrea([1.20,1.18,1.18,1.20,1.22,1.22][n-1],[.92,.90,.86,.86,.84,.84][n-1],[0,.86,.98,1.08,1.18,1.26][n-1],.52,[.9,.9,.9,1.0,1.0,1.0][n-1],1 if n<4 else 2,True);zt=1.30
    if n==2:toldo(.38,.98,1.38,1.80,.52,.42,LONA(),CARMIM());o,bm=malha('blc',BLOCO());caixa(bm,.60,.84,1.52,1.68,0,.13,.008);fim(o,bm,.012)
    if n>=3:casinha(n,.22,.86,1.28,1.76,[.40,.46,.50,.54][n-3],[.76,.86,.94,1.02][n-3]);barril(1.02,1.74,0,.075,.18)
    if n>=4:
        o,bm=malha('col',clara());
        for i in range(n-3):x=1.72;y=.86+.20*i;cil(bm,x,y,0,.045,.075,.075,14);cil(bm,x,y,.045,.40+.05*i,.055,.050,14);cil(bm,x,y,.40+.05*i,.45+.05*i,.072,.078,14)
        fim(o,bm,.006)
    if n>=5:pendao(1.78,1.22,.95,CARMIM(),.8);lanterna(.90,1.40,.30)
    if n==6:
        o,bm=malha('est',mat('marmore',(.80,.77,.70),None,varia=.03,rug=.5,relevo=.15,sujo=.45));x,y=1.72,.50;caixa(bm,x-.12,x+.12,y-.12,y+.12,0,.12,.004);cil(bm,x,y,.12,.36,.085,.060,14);cil(bm,x,y,.36,.44,.060,.075,14);cil(bm,x,y,.44,.50,.075,.028,14);bmesh.ops.create_icosphere(bm,subdivisions=2,radius=.045,matrix=Matrix.Translation((x,y,.545)));ripa(bm,(x+.055,y+.075,.14),(x+.055,y+.075,.46),.010,.010);fim(o,bm,.004,False)
    o,bm=malha('lsc',BLOCO())
    for _ in range(60):x,y=R_.uniform(.95,1.75),R_.uniform(.95,1.75);s=R_.uniform(.008,.020);caixa(bm,x,x+s,y,y+s*.8,0,s*.7,.003,.4)
    fim(o,bm,0);beirada(16,.26);sombra();quadro(f'pedreira_{n}',*QUAD(max(zt,h+.1)),AM)
def mina(n):
    limpar();R_.seed(960+n);h=[.78,.92,1.02,1.12,1.20,1.28][n-1];zt=h+.15;chao(1.04,1.04,1,1,(.150,.105,.070),.95)
    bx,by=[.98,1.0,1.0,1.0,1.0,1.0][n-1],.62;l=[.30,.32,.34,.36,.38,.42][n-1];bh=[.38,.42,.44,.52,.55,.60][n-1]
    f0=monte(.42,.62,.78,.74,h,2.3);f1=monte(.34,1.18,.55,.50,h*.52,2.2)
    def f(x,y):
        v=max(f0(x,y),f1(x,y))
        if abs(y-by)<l/2+.12:v=min(v,max(-.02,(bx-.02-x)*14)) if x>bx-.10 else max(v,bh+.10)
        return v
    macico(f,-.45,1.35,-.20,1.80,ROCHA(1),.030,h/[7,7,8,8,9,9][n-1],.10,n*5.0+20);boca(bx,by,l,bh,n)
    folhagem('mto',[(.30,.30,h*.80,.5),(.18,.85,h*.66,.6),(.45,1.15,h*.42,.5)],.12,(.070,.125,.030));pedregulho([(1.12,.20,.085),(1.24,.30,.05),(1.02,1.12,.075),(.70,1.62,.07)],ROCHA(1))
    trilho([(bx-.08,by),(1.92,by)]);vagonete(1.56,by,.022,'x');monte_minerio(*((1.52,1.54) if n<4 else (1.66,1.16)),[.20,.23,.24,.25,.26,.27][n-1],[.15,.19,.21,.23,.25,.26][n-1],[70,90,100,110,120,130][n-1])
    if n<=2:barril(1.28,1.02,0,.08,.19);armas_p(1.72,.22);caixote(1.26,1.24,0,.075,.3)
    if n==1:lanterna(1.72,1.08,0)
    if n==2:
        cavalete(1.02,1.44,.62,.20,n)
    if n==3:casinha(n,.92,1.40,1.38,1.80,.36,.68)
    if n==3:barril(1.62,1.12,0,.075,.18)
    if n>=4:
        cavalete(.46,1.62,[.86,1.0,1.12][n-4],.24,n);casinha(n,.94,1.42,1.42,1.82,[.38,.42,.46][n-4],[.70,.78,.84][n-4]);chamine(1.04,1.50,.55,[.92,1.0,1.08][n-4],.055,PEDRA(n));caixote(1.80,.30,0,.085,.2);caixote(1.80,.30,.17,.065,.7)
    if n>=5:flamula(bx+.10,by-l/2-.20,bh+.10,.13,.30);flamula(bx+.10,by+l/2+.20,bh+.10,.13,.30)
    if n==6:espadas(bx+.11,by,bh+.24,.30,'y')
    beirada(16,.26);sombra();quadro(f'mina_{n}',*QUAD(zt),AM)
def armas_p(x,y):
    """Picaretas e pás encostadas."""
    o,bm=malha('cbm',TABUA());o2,b2=malha('mch',ACO())
    for i in range(3):q=y+.10*i;a=(x,q,0);b=(x-.05,q+.02,.34);ripa(bm,a,b,.010,.010);ripa(b2,(b[0]-.075,b[1],b[2]-.018),(b[0]+.075,b[1],b[2]-.018),.012,.010) if i%2==0 else caixa(b2,b[0]-.03,b[0]+.03,b[1]-.008,b[1]+.008,b[2]-.02,b[2]+.07)
    ripa(bm,(x-.02,y-.06,.20),(x-.02,y+.28,.20),.012,.012);[ripa(bm,(x-.02,q,0),(x-.02,q,.20),.012,.012) for q in(y-.06,y+.28)];fim(o,bm,0);cob(b2);fim(o2,b2,0)
AM=64
TIPOS={'serraria':serraria,'fazenda':fazenda,'hospital':hospital,'tenda':tenda,'pedreira':pedreira,'mina':mina}
if __name__=='__main__':
    q=sys.argv[1:]
    if len(q)>2:AM=int(q[2])
    for k,f in TIPOS.items():
        if not q or k in q[0].split(','):
            for n in range(1,7):
                if len(q)<2 or q[1]=='0' or str(n) in q[1].split(','):TOM[0]=OFICIO[k];f(n);print(k,n,flush=True)

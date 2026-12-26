# Molduras de interface forjadas (vista de cima, luz do canto superior esquerdo) e ícones de itens.
from edificios import *
def ambiente_metal():
    w=bpy.context.scene.world;nt=w.node_tree;n=nt.nodes;L=nt.links
    tc=n.new('ShaderNodeTexCoord');sp=n.new('ShaderNodeSeparateXYZ');L.new(tc.outputs['Generated'],sp.inputs[0]);r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=(.05,.045,.04,1);r.color_ramp.elements[0].position=.25;r.color_ramp.elements[1].color=(1.0,.93,.8,1);r.color_ramp.elements[1].position=.8
    m=n.new('ShaderNodeMath');m.operation='ADD';L.new(sp.outputs[1],m.inputs[0]);L.new(sp.outputs[0],m.inputs[1]);L.new(m.outputs[0],r.inputs[0]);L.new(r.outputs[0],n['Background'].inputs[0]);n['Background'].inputs[1].default_value=1.15
def tela(nome,w,h,px,am=48):
    """Plano XY: x para a direita, y para cima, centro na origem; w×h unidades, px por unidade."""
    sc=bpy.context.scene;c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=max(w,h);c.clip_end=100;o=bpy.data.objects.new('c',c);sc.collection.objects.link(o);sc.camera=o;o.location=(0,0,30)
    for l in [x for x in sc.collection.objects if x.type=='LIGHT']:l.rotation_euler=Vector((-.8,.9,1.25)).to_track_quat('Z','Y').to_euler();l.data.energy=2.6
    sc.render.resolution_x=round(w*px);sc.render.resolution_y=round(h*px);sc.cycles.samples=am;sc.render.filepath=os.path.join(SAIDA,nome+'.png');bpy.ops.render.render(write_still=True)
BRONZE=lambda:mat('bronze',(.42,.265,.105),None,varia=.05,relevo=.28,sujo=.75,metal=.85,rug=.36)
OUROV=lambda:mat('ourov',(.80,.52,.17),None,varia=.04,relevo=.15,sujo=.7,metal=.9,rug=.3)
ACOE=lambda:mat('acoe',(.085,.082,.078),None,varia=.05,relevo=.5,sujo=.6,metal=.75,rug=.48)
def quadro_ret(bm,w,h,t,z0,z1,canto=0):
    x,y=w/2,h/2;f=lambda d:[(-x+d+canto,-y+d),(x-d-canto,-y+d),(x-d,-y+d+canto),(x-d,y-d-canto),(x-d-canto,y-d),(-x+d+canto,y-d),(-x+d,y-d-canto),(-x+d,-y+d+canto)]
    A,B=f(0),f(t);c0=[bm.verts.new((*p,z0)) for p in A];c1=[bm.verts.new((*p,z1)) for p in A];d0=[bm.verts.new((*p,z0)) for p in B];d1=[bm.verts.new((*p,z1)) for p in B];n=len(A)
    for i in range(n):
        j=(i+1)%n
        for q in ((c0[i],c0[j],c1[j],c1[i]),(c1[i],c1[j],d1[j],d1[i]),(d1[i],d1[j],d0[j],d0[i])):
            try:bm.faces.new(q)
            except ValueError:pass
def rebite(bm,x,y,r,z):
    n=12
    for k in range(4):
        a0,a1=k/4*1.5708,(k+1)/4*1.5708;cil(bm,x,y,z+r*.7*math.sin(a0),z+r*.7*math.sin(a1),r*math.cos(a0),max(.001,r*math.cos(a1)),n)
def losango(bm,x,y,r,z0,z1):
    b=[bm.verts.new((x+r*math.cos(a),y+r*math.sin(a),z0)) for a in (0,1.5708,3.1416,4.7124)];t=bm.verts.new((x,y,z1))
    for i in range(4):bm.faces.new((b[i],b[(i+1)%4],t))
def folha_canto(bm,sx,sy,x,y,e,z):
    """Ornamento de canto: três volutas."""
    for (a,l,w) in ((.12,1.0,.16),(1.45,1.0,.16),(.785,.62,.2)):
        p=Vector((x,y));d=Vector((math.cos(a)*sx,math.sin(a)*sy))*l*e;n_=Vector((-d.y,d.x)).normalized()*w*e;v=[bm.verts.new((p.x,p.y,z)),bm.verts.new(((p+d*.45+n_).x,(p+d*.45+n_).y,z)),bm.verts.new(((p+d).x,(p+d).y,z)),bm.verts.new(((p+d*.45-n_).x,(p+d*.45-n_).y,z)),bm.verts.new(((p+d*.42).x,(p+d*.42).y,z+.13*e))]
        for i in range(4):bm.faces.new((v[i],v[(i+1)%4],v[4]))
def ini():limpar();random.seed(1);ambiente_metal()
def painel(nome,w,h,t,px,fundo=None,canto=.0,orn=.5,m1=None,duplo=True):
    ini();m1=m1 or BRONZE()
    if fundo:o,bm=malha('fu',fundo);caixa(bm,-w/2+t*.6,w/2-t*.6,-h/2+t*.6,h/2-t*.6,-.2,-.05);fim(o,bm,0)
    o,bm=malha('q',ACOE());quadro_ret(bm,w-.02,h-.02,t*1.25,-.1,.02,canto);cob(bm);fim(o,bm,.01)
    o,bm=malha('q1',m1);quadro_ret(bm,w-.05,h-.05,t*.42,0,.1,canto);cob(bm);fim(o,bm,.03,seg=2)
    if duplo:o,bm=malha('q2',m1);quadro_ret(bm,w-t*1.6,h-t*1.6,t*.22,0,.07,canto);cob(bm);fim(o,bm,.015,seg=2)
    if orn:
        o,bm=malha('or',OUROV())
        for sx in (-1,1):
            for sy in (-1,1):x,y=-sx*(w/2-t*.35),-sy*(h/2-t*.35);folha_canto(bm,sx,sy,x,y,orn,.09);rebite(bm,x+sx*orn*.13,y+sy*orn*.13,orn*.17,.1)
        cob(bm);fim(o,bm,.006)
    tela(nome,w,h,px)
def retrato():
    ini();w,h=2.0,2.35
    o,bm=malha('a',ACOE());quadro_ret(bm,w-.05,h-.05,.26,-.1,.03,.12);cob(bm);fim(o,bm,.02)
    o,bm=malha('b',BRONZE());quadro_ret(bm,w-.08,h-.08,.10,0,.13,.12);quadro_ret(bm,w-.42,h-.42,.055,0,.09,.05);cob(bm);fim(o,bm,.03,seg=2)
    o,bm=malha('c',OUROV());
    for sx in (-1,1):
        for sy in (-1,1):x,y=-sx*(w/2-.15),-sy*(h/2-.15);folha_canto(bm,sx,sy,x,y,.5,.1);rebite(bm,x+.04*sx,y+.04*sy,.09,.12)
    # coroa no topo
    for i,(a,hh) in enumerate(((-.24,.2),(0,.27),(.24,.2))):
        v=[bm.verts.new((a-.1,h/2-.2,.12)),bm.verts.new((a+.1,h/2-.2,.12)),bm.verts.new((a,h/2-.2+hh,.12)),bm.verts.new((a,h/2-.12,.24))];bm.faces.new((v[0],v[1],v[3]));bm.faces.new((v[1],v[2],v[3]));bm.faces.new((v[2],v[0],v[3]));rebite(bm,a,h/2-.2+hh,.045,.12)
    caixa(bm,-.36,.36,h/2-.27,h/2-.17,.1,.2);cob(bm);fim(o,bm,.008);tela('ui_retrato',w,h,90)
def placa():
    ini();w,h=5.0,1.0;m=mat('veludo',(.018,.045,.032),None,varia=.02,relevo=.5,sujo=.5,rug=.95)
    def ph(d):return [(-2.3+d*1.2,0),(-1.95+d*.6,.36-d),(1.95-d*.6,.36-d),(2.3-d*1.2,0),(1.95-d*.6,-.36+d),(-1.95+d*.6,-.36+d)]
    o,bm=malha('f',m);prisma(bm,ph(.05),-.1,.01);cob(bm);fim(o,bm,0)
    o,bm=malha('b',BRONZE());A,B=ph(0),ph(.075);n=6
    for i in range(n):
        j=(i+1)%n;v=[bm.verts.new((*A[i],0)),bm.verts.new((*A[j],0)),bm.verts.new((*B[j],0)),bm.verts.new((*B[i],0)),bm.verts.new((*A[i],.1)),bm.verts.new((*A[j],.1)),bm.verts.new((*B[j],.1)),bm.verts.new((*B[i],.1))]
        for q in ((4,5,6,7),(0,1,5,4),(2,3,7,6)):bm.faces.new([v[k] for k in q])
    cob(bm);fim(o,bm,.02,seg=2)
    o,bm=malha('o',OUROV())
    for s in (-1,1):
        losango(bm,s*2.3,0,.17,.08,.24);folha_canto(bm,s,1,s*2.05,.12,.42,.08);folha_canto(bm,s,-1,s*2.05,-.12,.42,.08)
    for a in (-.14,0,.14):losango(bm,a,-.36,.085 if a else .12,.09,.2)
    cob(bm);fim(o,bm,.004);tela('ui_placa',w,h,80)
def slots():
    for n,(nome,cor,mt) in enumerate((('comum',(.24,.235,.22),.8),('incomum',(.07,.26,.095),.75),('raro',(.055,.15,.42),.75),('epico',(.24,.06,.36),.75),('lendario',(.85,.47,.09),.95))):
        ini();w=2;o,bm=malha('fu',mat('couro',tuple(.030+c*.12 for c in cor),None,varia=.02,relevo=.28,sujo=.6,rug=.8));caixa(bm,-.86,.86,-.86,.86,-.2,-.06);fim(o,bm,0)
        o,bm=malha('a',ACOE());quadro_ret(bm,1.98,1.98,.24,-.1,.03,.1);cob(bm);fim(o,bm,.02)
        o,bm=malha('b',mat('fr',cor,None,varia=.03,relevo=.25,sujo=.65,metal=mt,rug=.34));quadro_ret(bm,1.94,1.94,.115,0,.13,.1);cob(bm);fim(o,bm,.035,seg=2)
        o,bm=malha('c',OUROV() if n>1 else mat('fr2',cor,None,varia=.03,relevo=.2,sujo=.6,metal=mt,rug=.34))
        for sx in (-1,1):
            for sy in (-1,1):
                x,y=-sx*.84,-sy*.84
                if n>=2:folha_canto(bm,sx,sy,x,y,.3+.04*n,.1)
                rebite(bm,x+.02*sx,y+.02*sy,.085,.1)
        if n==4:
            for x,y in ((0,.9),(0,-.9),(.9,0),(-.9,0)):losango(bm,x,y,.12,.1,.26)
        cob(bm);fim(o,bm,.006);tela('ui_slot_'+nome,w,w,64)
def almofada(bm,w,h,z0,z1,nx=36,ny=14,p=2.6):
    """Chapa levemente abaulada: o brilho corre na vertical, sem textura que dispute com o texto."""
    G=[[bm.verts.new((-w/2+w*i/nx,-h/2+h*j/ny,z0+(z1-z0)*(1-abs(2*i/nx-1)**10)*(1-abs(2*j/ny-1)**p))) for j in range(ny+1)] for i in range(nx+1)]
    for i in range(nx):
        for j in range(ny):bm.faces.new((G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1]))
def botoes():
    for nome,cor,met,rg in (('ouro',(.60,.335,.075),.70,.36),('ferro',(.040,.082,.066),.45,.42),('rubro',(.235,.022,.020),.45,.42)):
        ini();w,h=4,1.2;m=mat('mf',cor,None,varia=.0,relevo=.05,sujo=.18,metal=met,rug=rg);o,bm=malha('f',m);quadro_ret(bm,w-.12,h-.12,.17,-.05,.05,.08);cob(bm);fim(o,bm,.05,seg=3);o,bm=malha('g',m);almofada(bm,w-.34,h-.34,-.02,.13);cob(bm);fim(o,bm,0,True)
        o,bm=malha('b',BRONZE() if nome!='ouro' else OUROV());quadro_ret(bm,w-.03,h-.03,.085,-.05,.1,.1);quadro_ret(bm,w-.36,h-.36,.030,0,.075,.06);cob(bm);fim(o,bm,.02,seg=2)
        o,bm=malha('r',OUROV())
        for sx in (-1,1):
            for sy in (-1,1):rebite(bm,sx*(w/2-.17),sy*(h/2-.17),.055,.07)
        cob(bm);fim(o,bm,0);tela('ui_botao_'+nome,w,h,56)
def aceleracao():
    """Medalhão de aceleração gratuita: anel lavrado, esmalte verde e ampulheta com duas setas. Lê-se a 44 px."""
    ini();o,bm=malha('es',mat('esm',(.012,.135,.075),None,varia=.02,relevo=.04,sujo=.25,metal=.25,rug=.24));n=40
    for k in range(5):a0,a1=k/5*1.5708,(k+1)/5*1.5708;cil(bm,0,0,.10*math.sin(a0),.10*math.sin(a1),.84*math.cos(a0)+.0,max(.001,.84*math.cos(a1)),n)
    cob(bm);fim(o,bm,0,True)
    o,bm=malha('an',OUROV());anel(bm,0,0,-.05,.17,.80,.99,48,g=0,jit=0);anel(bm,0,0,.17,.215,.855,.925,48,g=0,jit=0);cob(bm);fim(o,bm,.028,seg=3)
    o,bm=malha('pt',OUROV())
    for q in range(8):
        a=q*math.pi/4;losango(bm,.895*math.cos(a),.895*math.sin(a),.115 if q%2==0 else .075,.18,.31 if q%2==0 else .25)
    cob(bm);fim(o,bm,.006)
    br=mat('brilho_o',(1,.80,.34),None,varia=.02,relevo=0,sujo=.05,metal=.55,rug=.28,emit=.22);o,bm=malha('am',br);X=-.16
    for s in (1,-1):
        caixa(bm,X-.335,X+.335,min(s*.47,s*.585),max(s*.47,s*.585),.16,.30)
        v=[(X-.265,s*.47),(X+.265,s*.47),(X+.045,0),(X-.045,0)];v=v if s<0 else v[::-1];prisma(bm,v,.14,.21)
    cob(bm);fim(o,bm,.022,seg=2)
    o,bm=malha('ar',mat('areia',(1,.96,.80),None,varia=0,relevo=0,sujo=0,emit=1.0))
    prisma(bm,[(X+.0,-.03),(X-.135,.25),(X+.135,.25)][::-1],.2,.245);prisma(bm,[(X-.20,-.42),(X+.20,-.42),(X,-.17)],.2,.245);cob(bm);fim(o,bm,.008)
    o,bm=malha('st',br)
    for d in (.0,.235):
        x=.20+d;prisma(bm,[(x,.30),(x+.13,.30),(x+.31,0),(x+.13,-.30),(x,-.30),(x+.18,0)][::-1],.13,.27)
    cob(bm);fim(o,bm,.018,seg=2);tela('medal_acelera',2.2,2.2,130)
# ---------- Ícones de itens (vista do jogo) ----------
def icone(nome,x0,y0,x1,y1):quadro('icone_'+nome,x0,y0,x1,y1,240/max(x1-x0,y1-y0),72)
def disco(cor):
    o,bm=malha('dk',pedra(.05,'dk',(1.1,1.05,1)));anel(bm,0,0,0,.16,.0001,1.0,16);cob(bm);fim(o,bm,.02)
    o,bm=malha('ru',mat('runa',cor,None,varia=.05,relevo=0,sujo=0,emit=2.6))
    anel(bm,0,0,.13,.175,.78,.86,36,g=0,jit=0);anel(bm,0,0,.13,.175,.58,.61,36,g=0,jit=0)
    for i in range(12):a=6.283*i/12;caixa(bm,.70*math.cos(a)-.035,.70*math.cos(a)+.035,.70*math.sin(a)-.035,.70*math.sin(a)+.035,.13,.175)
    cob(bm);fim(o,bm,0);l=bpy.data.lights.new('r','POINT');l.energy=16;l.color=tuple(min(1,c+.25) for c in cor);l.shadow_soft_size=.3;ob=bpy.data.objects.new('r',l);ob.location=(.75,.75,.5);bpy.context.scene.collection.objects.link(ob)
def castelinho(tel):
    torre(clara('pc',musgo=.02),0,0,.3,.17,.98,tel,band=False)
    for x,y in ((.36,-.34),(-.34,.36),(.38,.38)):torre(clara('pc',musgo=.02),x,y,.15,.17,.62,tel,band=False)
    porta(.30,.0,.17,.2,.3,'y')
def tps():
    for nome,cor,tel,ex in (('tpStart',(.12,.85,.35),VERDE,'estrela'),('tpRandom',(.18,.45,1),AZUL,'dado'),('tpAlliance',(.95,.6,.12),MARR,'bandeira'),('tpTarget',(.7,.2,1),AZUL,'alvo')):
        limpar();random.seed(5);disco(cor);castelinho(tel());o,bm=malha('ex',OURO())
        if ex=='estrela':
            for i in range(5):
                a=1.5708+i*1.2566;pr=[];c=Vector((.0,0,1.95))
                p=[(0,0),(.12,a-.63),(.30,a),(.12,a+.63)];v=[bm.verts.new((c.x-r_*math.cos(t)*.707,c.y+r_*math.cos(t)*.707,c.z+r_*math.sin(t))) for r_,t in p]+[bm.verts.new((c.x+.05,c.y+.05,c.z))];bm.faces.new((v[1],v[2],v[4]));bm.faces.new((v[2],v[3],v[4]))
        elif ex=='dado':caixa(bm,.55,.95,.55,.95,.18,.58);b2o,b2=malha('pt',ACOE());[cil(b2,.75+x,.75+y,.575,.592,.045,.045,10) for x,y in ((-.1,-.1),(.1,.1),(0,0),(-.1,.1),(.1,-.1))];fim(b2o,b2,0)
        elif ex=='bandeira':
            cil(bm,.8,.8,.15,1.25,.03,.025,8);cil(bm,.8,.8,1.25,1.4,.05,0,8);b2o,b2=malha('pn',mat('pn',(.03,.085,.24),None,varia=.05,relevo=.3));pano(b2,.83,.8,.6,1.2,.42,'y',.12,.02);cob(b2);fim(b2o,b2,0)
        else:
            anel(bm,.72,.72,.17,.25,.24,.3,24,g=0,jit=0)
            for a,b in ((.36,0),(-.36,0),(0,.36),(0,-.36)):caixa(bm,.72+a-.09 if a else .69,.72+a+.09 if a else .75,.72+b-.09 if b else .69,.72+b+.09 if b else .75,.17,.25)
        cob(bm);fim(o,bm,.008);icone('item_'+nome,-50,-68 if ex!='estrela' else -80,50,40)
def bonus():
    limpar();random.seed(3)  # feixe de trigo
    o,bm=malha('t',mat('palha',(.62,.38,.075),None,varia=.35,relevo=.1,sujo=.4));o2,b2=malha('g',mat('grao',(.80,.50,.10),None,varia=.3,relevo=.1,sujo=.4))
    for i in range(64):
        a=random.uniform(0,6.28);r=.17*math.sqrt(random.random());inc=random.uniform(.15,.42);x0,y0=r*math.cos(a)*1.5,r*math.sin(a)*1.5;x1,y1=r*math.cos(a)+inc*math.cos(a),r*math.sin(a)+inc*math.sin(a);h=random.uniform(1.25,1.6);an=None
        def pt(f):q=(f-.42);return Vector((r*math.cos(a)*.75+(abs(q)**1.3)*inc*2.0*math.cos(a),r*math.sin(a)*.75+(abs(q)**1.3)*inc*2.0*math.sin(a),h*f))
        for k in range(7):
            p=pt(k/6);q=[bm.verts.new(p+Vector((.011,0,0))),bm.verts.new(p+Vector((-.006,.01,0))),bm.verts.new(p+Vector((-.006,-.01,0)))]
            if an:
                for j in range(3):bm.faces.new((an[j],an[(j+1)%3],q[(j+1)%3],q[j]))
            an=q
        for k in range(7):
            p=pt(.80+.035*k)
            for s in (0,2.09,4.18):cil(b2,p.x+.022*math.cos(s+k),p.y+.022*math.sin(s+k),p.z,p.z+.075,.017,.004,5)
    cob(bm);fim(o,bm,0);cob(b2);fim(o2,b2,0);o,bm=malha('f',VER());anel(bm,0,0,.52,.72,.12,.21,24,g=0,jit=.004);caixa(bm,.17,.23,-.07,.07,.5,.74);cob(bm);fim(o,bm,.01);icone('item_buffProd8',-34,-70,34,14)
    limpar();random.seed(3)  # espadas sobre estandarte
    o,bm=malha('p',VER());pano(bm,-.08,0,.1,1.6,1.05,'y',.22,.04);cob(bm);fim(o,bm,0);o,bm=malha('h',madeira());caixa(bm,-.1,-.05,-.62,.62,1.6,1.67);fim(o,bm,.01);o,bm=malha('o',OURO());[cil(bm,-.075,y,1.55,1.72,.06,.06,10) for y in (-.64,.64)];fim(o,bm,.01);espadas(.02,0,.92,1.25,'y');icone('item_buffAtk1',-36,-78,36,14)
    limpar();random.seed(3)  # escudo
    def sh(b,R,d0,d1,x=.0):
        pts=[(-R,R*1.05),(-R*.5,R*1.18),(0,R*1.05),(R*.5,R*1.18),(R,R*1.05),(R,.05),(R*.62,-R*.75),(0,-R*1.3),(-R*.62,-R*.75),(-R,.05)];v=[b.verts.new((d0,y,1+z)) for y,z in pts]+[b.verts.new((d1,y*.96,1+z*.96)) for y,z in pts];n=len(pts);c=b.verts.new((d1+.08,0,1.02))
        for i in range(n):b.faces.new((v[i],v[(i+1)%n],v[n+(i+1)%n],v[n+i]));b.faces.new((v[n+i],v[n+(i+1)%n],c))
    o,bm=malha('b',OURO());sh(bm,.72,0,.06);cob(bm);fim(o,bm,.012);o,bm=malha('a',mat('esm',(.022,.075,.26),None,varia=.02,relevo=.25,sujo=.4,metal=.45,rug=.35));sh(bm,.61,.05,.1);cob(bm);fim(o,bm,.01);o,bm=malha('c',OURO());caixa(bm,.12,.2,-.055,.055,.5,1.55);caixa(bm,.12,.2,-.36,.36,1.08,1.19);leao(bm,.12,0,1.36,.0001,'y');[rebite_y(bm,.2,y,z) for y,z in ((0,1.135),)];cob(bm);fim(o,bm,.012);icone('item_buffDef4',-36,-80,36,4)
def rebite_y(bm,x,y,z):
    for k in range(4):
        a0,a1=k/4*1.57,(k+1)/4*1.57;r=.1;n=14;A=[bm.verts.new((x-.02+r*.6*math.sin(a0),y+r*math.cos(a0)*math.cos(6.283*i/n),z+r*math.cos(a0)*math.sin(6.283*i/n))) for i in range(n)];B=[bm.verts.new((x-.02+r*.6*math.sin(a1),y+r*max(.01,math.cos(a1))*math.cos(6.283*i/n),z+r*max(.01,math.cos(a1))*math.sin(6.283*i/n))) for i in range(n)]
        for i in range(n):bm.faces.new((A[i],A[(i+1)%n],B[(i+1)%n],B[i]))
def materiais():
    limpar();random.seed(2)  # couro curtido: rolos amarrados
    o,bm=malha('c',mat('couro',(.27,.115,.04),None,varia=.25,relevo=.6,sujo=.5,rug=.7))
    for y,z in ((-.3,.24),(.3,.24),(0,.66)):
        n=40;an=None
        for i in range(n+1):
            a=i/n*4*math.pi;r=.09+.15*i/n;q=[bm.verts.new((s,y+r*math.cos(a),z+r*math.sin(a))) for s in (-.62,.62)]
            if an:bm.faces.new((an[0],an[1],q[1],q[0]))
            an=q
    fim(o,bm,0);s=o.modifiers.new('s','SOLIDIFY');s.thickness=.045
    o,bm=malha('k',mat('tira',(.09,.045,.02),None))
    for x in (-.32,.3):
        for y,z in ((-.3,.24),(.3,.24),(0,.66)):
            for i in range(20):
                a,b=6.283*i/20,6.283*(i+1)/20;v=[(x-.05,.29,a),(x+.05,.29,a),(x+.05,.29,b),(x-.05,.29,b)];bm.faces.new([bm.verts.new((p,y+r*math.cos(t),z+r*math.sin(t))) for p,r,t in v])
    fim(o,bm,0);icone('item_mat1',-44,-44,44,34)
    for nome,cor,rg,br in (('item_mat2',(.23,.22,.21),.52,False),('item_mat3',(.55,.62,.70),.2,True)):
        limpar();random.seed(2);ambiente_metal();o,bm=malha('i',mat('lg',cor,None,varia=.12,relevo=.35 if not br else .12,sujo=.45,metal=.9,rug=rg))
        def ing(x,y,z,g):
            v=[]
            for zz,f in ((0,1),(.2,.74)):
                for a,b in ((-.5,-.2),(.5,-.2),(.5,.2),(-.5,.2)):
                    a*=f if zz else 1;b*=f if zz else 1;v.append(bm.verts.new((x+a*math.cos(g)-b*math.sin(g),y+a*math.sin(g)+b*math.cos(g),z+zz)))
            bm.faces.new(v[:4]);bm.faces.new(v[4:]);[bm.faces.new((v[k],v[(k+1)%4],v[4+(k+1)%4],v[4+k])) for k in range(4)]
        for y in (-.46,0,.46):ing(0,y,0,0)
        for x in (-.24,.24):ing(x,0,.21,1.5708)
        ing(0,0,.42,.15);cob(bm);fim(o,bm,.028,seg=2)
        if br:
            o,bm=malha('b',OURO());caixa(bm,-.06,.06,-.17,.17,.61,.64);cob(bm);fim(o,bm,.004)
        icone(nome,-46,-46,46,34)
    limpar();random.seed(2);ambiente_metal()  # gema
    m=bpy.data.materials.new('gema');b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.32,.03,.62,1);b.inputs['Roughness'].default_value=.06;b.inputs['Transmission Weight'].default_value=.45;b.inputs['IOR'].default_value=1.7;b.inputs['Emission Color'].default_value=(.35,.04,.7,1);b.inputs['Emission Strength'].default_value=.35
    o,bm=malha('g',m);n=8;C=(0,0,.95);an=[(.34,.33),(.62,.12),(.66,.0),(.02,-.82)];R=[[bm.verts.new((r*math.cos(6.283*(i+(k%2)*.5)/n),r*math.sin(6.283*(i+(k%2)*.5)/n),C[2]+z)) for i in range(n)] for k,(r,z) in enumerate(an)]
    bm.faces.new(R[0])
    for k in range(3):
        for i in range(n):
            j=(i+1)%n;a,b2=R[k],R[k+1]
            if k%2==0:bm.faces.new((a[i],a[j],b2[i]));bm.faces.new((a[j],b2[j],b2[i]))
            else:bm.faces.new((a[i],a[j],b2[j]));bm.faces.new((a[i],b2[j],b2[i]))
    cob(bm);fim(o,bm,0);o,bm=malha('e',OURO())
    for i in range(4):a=.785+i*1.5708;cil(bm,.3*math.cos(a),.3*math.sin(a),.0,.62,.05,.03,8)
    cil(bm,0,0,0,.1,.5,.42,24);cob(bm);fim(o,bm,.01);icone('item_mat4',-36,-58,36,18)
    limpar();random.seed(2);ambiente_metal()  # relíquia: coroa antiga
    o,bm=malha('c',OURO());anel(bm,0,0,0,.24,.5,.58,40,g=0,jit=0);anel(bm,0,0,-.03,.05,.48,.62,40,g=0,jit=0);anel(bm,0,0,.2,.27,.48,.61,40,g=0,jit=0)
    for i in range(8):
        a=6.283*i/8;h=.42 if i%2==0 else .26;x,y=.54*math.cos(a),.54*math.sin(a);cil(bm,x,y,.25,.25+h,.1,.02,10);cil(bm,x,y,.25+h,.25+h+.1,.05,.05,10)
    cob(bm);fim(o,bm,.008);cs=((.45,.01,.02),(.02,.12,.45),(.03,.35,.1))
    for i in range(8):
        a=6.283*(i+.5)/8;o,bm=malha('j'+str(i),mat('jo'+str(i%3),cs[i%3],None,varia=0,relevo=0,sujo=0,rug=.08));x,y=.6*math.cos(a),.6*math.sin(a);cil(bm,x,y,.07,.12,.03,.06,10);cil(bm,x,y,.12,.17,.06,.03,10);fim(o,bm,0)
    o,bm=malha('v',VER());cil(bm,0,0,.02,.3,.47,.36,24);cil(bm,0,0,.3,.42,.36,.05,24);cob(bm);fim(o,bm,0);icone('item_mat5',-38,-46,38,30)
if __name__=='__main__':
    q=sys.argv[1:];tem=lambda k:not q or k in q
    if tem('ui'):
        retrato();placa();slots()
    if tem('ui') or tem('botoes'):botoes()
    if tem('ui'):
        painel('ui_painel',6,6,.42,64,None,.12,.75)
        painel('ui_barra',8,1.6,.26,64,mat('mm',(.03,.028,.024),None) if False else None,.0,.0)
        painel('ui_cartao',4,4,.2,56,None,.08,.0,duplo=False)
    if tem('acelera'):aceleracao()
    if tem('icones'):tps();bonus();materiais()

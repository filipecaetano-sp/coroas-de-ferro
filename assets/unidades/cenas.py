# O que cada folha anima. cena(ob, quadro, total, direcao) monta um quadro no espaço local da unidade.
from modelos import *

FOLHAS={}
def folha(nome,quadros,ms,janela,passo=0,dirs=None):
    def dec(fn):
        d=dict(cena=fn,quadros=quadros,ms=ms,janela=janela,passo=passo)
        if dirs:d['dirs']=dirs
        FOLHAS[nome]=d;return fn
    return dec
QUATRO=[1,3,5,7]
# janelas de renderização (largura, altura, âncora x, âncora y); a montagem recorta o que sobrar
HUM=(130,118,65,88);QUEDA=(190,130,95,82);CAV=(230,220,115,150);CARRO=(220,180,110,112)

# ------------------------------------------------------------------ infantaria (espada, escudo)
SOLD=roupa_soldado()
def armas_inf(ob,j,espd=(.75,-.12,.62),norm=(.55,.85,.05),cima=(0,0,1)):
    espada(ob,j['maoD'],espd)
    n=Vector(norm).normalized();escudo(ob,j['maoE']+n*.07,n,cima,esc=.98)

def marcha_inf(f):
    p=pose_andar(f);c=math.cos(TAU*f)
    p['maoE']=V(.17-.05*c,.30,1.05);p['cotE']=V(-.6,1,-.5)
    p['maoD']=V(.08+.11*c,-.32,.93);p['cotD']=V(-1,-.5,-.1)
    return p
@folha('infantaria_andar',8,105,HUM,ANDAR_P)
def _(ob,q,n,d):
    p=marcha_inf(q/n);j=humano(ob,p,SOLD);armas_inf(ob,j,(.30+.08*math.cos(TAU*q/n),-.30,.90))

def guarda():
    p=pose_base()
    p.update(pelvis=V(0,0,.87),lean=.10,peE=V(.24,.16,TORNO),peD=V(-.22,-.17,TORNO),giroQ=-.15,giroO=-.2,cab=.2,
             maoE=V(.27,.20,1.08),cotE=V(-.3,1,-.6),maoD=V(-.02,-.34,.98),cotD=V(-1,-.6,-.2))
    return p
@folha('infantaria_parado',4,260,HUM)
def _(ob,q,n,d):
    s=math.sin(TAU*q/n);p=pose_base()
    p.update(pelvis=V(0,0,.915+.008*s),peE=V(.10,.15,TORNO),peD=V(-.08,-.15,TORNO),lean=.03+.012*s,cab=.30*math.sin(TAU*q/n+1.6)*(1 if q==3 else .15),
             maoE=V(.19,.30,1.0+.015*s),maoD=V(.06,-.33,.90+.012*s),vento=.12,onda=TAU*q/n)
    j=humano(ob,p,SOLD);armas_inf(ob,j,(.35,-.18,.92))

@folha('infantaria_atacar',6,100,(170,150,85,104))
def _(ob,q,n,d):
    K=lambda **k:dict(maoD=V(*k['m']),espd=V(*k['e']),pel=V(*k['p']),giro=k['g'],lean=k['l'],peE=V(*k['fe']),maoE=V(*k['me']))
    k=[K(m=(-.02,-.34,1.0),e=(.6,-.1,.75),p=(0,0,.88),g=-.15,l=.08,fe=(.22,.16,TORNO),me=(.27,.20,1.10)),
       K(m=(-.20,-.36,1.55),e=(-.55,-.1,.80),p=(-.07,0,.89),g=-.55,l=-.08,fe=(.20,.16,TORNO),me=(.30,.17,1.14)),
       K(m=(-.10,-.28,1.78),e=(-.80,.05,.55),p=(-.04,0,.90),g=-.50,l=-.05,fe=(.30,.16,.16),me=(.30,.18,1.14)),
       K(m=(.50,-.14,1.38),e=(.92,.12,.20),p=(.14,0,.83),g=.25,l=.28,fe=(.46,.16,TORNO),me=(.20,.33,1.02)),
       K(m=(.40,.06,.78),e=(.72,.30,-.55),p=(.16,0,.80),g=.50,l=.38,fe=(.46,.16,TORNO),me=(.10,.38,1.00)),
       K(m=(.12,-.26,.95),e=(.75,0,.45),p=(.05,0,.86),g=.0,l=.15,fe=(.30,.16,TORNO),me=(.24,.24,1.08))][q]
    p=guarda();p.update(maoD=k['maoD'],pelvis=k['pel'],giroO=k['giro'],giroQ=k['giro']*.5,lean=k['lean'],peE=k['peE'],maoE=k['maoE'],cab=-k['giro']*.6,vento=.35 if q>2 else .1,onda=q*1.3,cotD=V(-.5,-1,-.3))
    j=humano(ob,p,SOLD);armas_inf(ob,j,k['espd'])
    if q in (3,4):   # rastro do golpe: lâmina anterior em fio claro
        pts=[j['maoD']+V(*v) for v in ([(.05,0,.55),(.34,0,.42),(.56,.03,.20),(.66,.06,-.05)] if q==3 else [(.55,-.05,.45),(.62,0,.22),(.60,.05,-.02),(.50,.10,-.30)])]
        ob.tubo('bandagem',pts,[(.004,.004),(.012,.005),(.018,.006),(.004,.004)],n=5)

def cair(ob,q,roupa,armar,soltas,dir_queda=1):
    """Queda para trás: recuo, joelhos cedem, tomba, fica no chão."""
    rot=[.10,.22,.66,1.20,1.54][q];avanco=[0,.05,.30,.66,.84][q];altura=[0,0,.02,.11,.17][q]
    p=pose_base()
    p.update(pelvis=V([-.04,-.06,-.03,0,0][q],0,[.90,.72,.70,.90,.93][q]),lean=[-.22,.16,-.12,-.05,0][q],
             peE=V([.14,.22,.20,.12,.10][q],.16,[TORNO,TORNO,TORNO,.12,TORNO][q]),peD=V([-.20,-.10,.06,.02,-.04][q],-.17,TORNO),
             maoE=V(*[(.20,.45,1.20),(.34,.40,.95),(.18,.55,1.05),(.02,.56,1.05),(.06,.55,1.00)][q]),
             maoD=V(*[(-.18,-.50,1.22),(.30,-.40,.90),(.10,-.56,1.10),(.00,-.58,1.20),(-.04,-.56,1.20)][q]),
             cab=[.2,.3,.25,.3,.55][q],cabp=[-.25,.3,-.2,-.1,0][q],cotE=V(-.3,1,-.3),cotD=V(-.3,-1,-.3),vento=[.3,.15,.1,0,0][q],onda=q*1.7)
    ob.push(T(avanco,0,altura)@Ry(-rot))
    j=humano(ob,p,roupa)
    if q<2:armar(ob,j,q)
    ob.pop()
    if q>=2:soltas(ob,q)

def soltas_inf(ob,q):
    z=[.55,.20,.035][q-2];a=[.7,.3,0][q-2]
    espada(ob,V(.35+.1*(q-2),-.55,z),(1,.25,a))
    escudo(ob,V(.20,.62,z),(.25*a,.35*a,1),(-1,.35,a*.4),esc=.95)
@folha('infantaria_cair',5,130,QUEDA)
def _(ob,q,n,d):
    cair(ob,q,dict(SOLD),lambda ob,j,q:armas_inf(ob,j,(.3,-.6,.3),(.1,1,.3)),soltas_inf)

# ------------------------------------------------------------------ arqueiro
ARQ=dict(tunica='time',manga='linho',calca='terra',chapeu='capuz',capuz_mat='time',emblema=False,saia_comp=.30,bracal='couro',barra='couro')
def arq_marcha(ob,f,cap=ARQ):
    p=pose_andar(f);c=math.cos(TAU*f)
    p['maoE']=V(.10-.12*c,.33,.95);p['maoD']=V(.03+.2*c,-.30,.93)
    j=humano(ob,p,cap);aljava(ob,j['MT']);arco(ob,j['maoE'],(.75,.2,-.3),(.25,0,.95))
@folha('arqueiro_andar',8,105,HUM,ANDAR_P)
def _(ob,q,n,d):arq_marcha(ob,q/n)
@folha('arqueiro_parado',4,280,HUM)
def _(ob,q,n,d):
    s=math.sin(TAU*q/n);p=pose_base()
    p.update(pelvis=V(0,0,.915+.008*s),peE=V(.10,.15,TORNO),peD=V(-.08,-.15,TORNO),maoE=V(.14,.33,.95+.012*s),maoD=V(.05,-.30,.90),
             cab=[0,.35,0,-.35][q],vento=.1,onda=TAU*q/n)
    j=humano(ob,p,ARQ);aljava(ob,j['MT']);arco(ob,j['maoE'],(.8,.3,0),(.15,0,1))
@folha('arqueiro_atirar',6,130,(160,140,80,100))
def _(ob,q,n,d):
    # de lado para o alvo: ombro esquerdo à frente
    p=pose_base()
    p.update(pelvis=V(0,0,.90),peE=V(.28,.10,TORNO),peD=V(-.26,-.12,TORNO),giroQ=-.6,giroO=-1.15,cab=1.05,lean=0,onda=q,vento=.12,
             cotE=V(0,1,-.4),cotD=V(-.3,-1,.05))
    alvo=V(.56,0,1.42)
    maoE=[V(.34,.10,1.02),alvo,alvo,alvo,alvo+V(.03,0,0),V(.42,.10,1.15)][q]
    maoD=[V(.12,-.22,1.02),V(.34,-.06,1.40),V(.08,-.08,1.45),V(-.10,-.10,1.46),V(-.24,-.20,1.47),V(-.06,-.34,1.62)][q]
    p['maoE']=maoE;p['maoD']=maoD
    if q in (0,1,5):p['cotD']=V(-.6,-1,-.3)
    j=humano(ob,p,ARQ);aljava(ob,j['MT'])
    puxa=[0,.2,.7,1,0,0][q]
    corda=j['maoD'] if q in (1,2,3) else None
    fr=V(1,0,-.35) if q==0 else V(1,0,0);cima=V(.3,0,1) if q in(0,5) else V(0,0,1)
    arco(ob,j['maoE'],fr,cima,puxa,corda,flecha=q in (1,2,3))
    if q==0:ob.tubo('corte',[j['maoD'],j['maoD']+V(.55,.12,.05)],.009,n=5)
    if q==4:   # flecha saindo
        a=j['maoE']+V(.25,.02,.02);ob.tubo('corte',[a,a+V(.62,0,0)],.011,n=5);ob.tubo('aco',[a+V(.62,0,0),a+V(.71,0,0)],[.026,.002],n=6)
        ob.grade('bandagem',[[a,a+V(.12,0,0)],[a+V(0,0,.05),a+V(.09,0,.04)]])
@folha('arqueiro_cair',5,130,QUEDA)
def _(ob,q,n,d):
    def segura(ob,j,q):aljava(ob,j['MT']);arco(ob,j['maoE'],(.6,.5,-.4),(.2,.3,.9))
    def solta(ob,q):
        z=[.5,.2,.04][q-2];a=[.8,.3,0][q-2]
        arco(ob,V(.25,.66,z),(.1,.3*a+.02,1) if q<4 else (0,1,0.02),(1,.1,a*.3))
        ob.tubo('couro',[V(-.55,-.55,.07),V(-.20,-.62,.07+a*.3)],[.055,.075],n=10)
        for i in range(3):ob.tubo('corte',[V(-.05+i*.04,-.55-i*.07,.02),V(.45+i*.04,-.62-i*.10,.02)],.010,n=4)
    cair(ob,q,ARQ,segura,solta)

# ------------------------------------------------------------------ cavalaria
CAVR=roupa_soldado(capa='time',capa_comp=.92,ombreira='aco',calca='malha',joelheira='aco',saia_comp=.24,emblema=True)
def cavaleiro(ob,pt,p_extra,o={}):
    """Cavaleiro sentado: pernas nos estribos por IK."""
    base=pt['W'];sela=pt['sela']
    p=pose_base()
    p['pelvis']=sela+V(0,0,.07)
    for s,k in ((1,'E'),(-1,'D')):
        p['pe'+k]=base(V(.22,s*.43,1.03));p['joe'+k]=V(.6,s*.8,.35);p['pit'+k]=-.1
    p.update(p_extra)
    for k in ('maoE','maoD'):p[k]=p[k]+sela
    j=humano(ob,p,o.get('roupa',CAVR))
    for s,k in ((1,'E'),(-1,'D')):
        ob.aro('ferro',j['tornozelo'+k]+V(.05,0,-.05),(1,0,0),.075,.012,n=12)
        ob.tubo('couro2',[base(V(.05,s*.34,1.46)),j['tornozelo'+k]+V(.05,0,.02)],.015,n=5)
    ob.estrela('ouro',V(*(j['MT']@V(.155,0,.30))),j['MT'].to_3x3()@V(1,0,0),(0,0,1),.07)
    return j
def redeas(ob,pt,mao):
    m=pt['focinho']
    for s in (1,-1):
        meio=m.lerp(mao,.5)+V(0,s*.13,-.06)
        ob.tubo('couro2',[m+V(0,s*.06,0),meio,mao],.011,n=4)

def cav_quadro(ob,f,modo,extra,lanc,ov={},punho=None):
    o=dict(chave=ob.ilha,pelo='baio',estrela=True,f=f);o.update(ov)
    pt=cavalo(ob,f,modo,o);xairel(ob,pt,o)
    j=cavaleiro(ob,pt,extra)
    redeas(ob,pt,j['maoE'])
    n=V(.30,1,.0).normalized();escudo(ob,j['maoE']+V(.0,.14,-.02),n,esc=.80)
    lanca(ob,j['maoD'],lanc,antes=.55,depois=1.30,flamula='time',onda=TAU*f,vento=.9 if modo=='galope' else .15)
    return pt,j

@folha('cavalaria_galope',8,80,CAV,3.0)
def _(ob,q,n,d):
    f=q/n
    cav_quadro(ob,f,'galope',dict(lean=.30+.07*math.sin(TAU*f),vento=1.0,onda=TAU*f,maoE=V(.34,.12,.24),maoD=V(.14,-.36,.26+.03*math.sin(TAU*f)),
        cotE=V(-.4,.8,-.6),cotD=V(-1,-.6,-.3)),(.76,-.08,.64))
@folha('cavalaria_parado',4,320,CAV)
def _(ob,q,n,d):
    f=q/n;s=math.sin(TAU*f)
    cav_quadro(ob,f,'parado',dict(lean=.02+.015*s,vento=.12,onda=TAU*f,cab=[0,.35,0,-.3][q],maoE=V(.32,.12,.22),maoD=V(.16,-.38,.30),cotE=V(-.4,.8,-.6),cotD=V(-1,-.6,-.3)),(.08,-.04,1))
@folha('cavalaria_atacar',6,100,(250,220,125,150))
def _(ob,q,n,d):
    lean=[.10,-.05,.02,.45,.50,.18][q]
    mao=[V(.12,-.38,.30),V(-.22,-.40,.50),V(-.28,-.38,.55),V(.55,-.34,.34),V(.62,-.30,.22),V(.20,-.38,.34)][q]
    dire=[(.85,-.05,.52),(.97,0,.25),(.98,0,.20),(1,.05,-.06),(.96,.08,-.26),(.85,0,.45)][q]
    emp=[0,-.16,-.30,-.04,0,0][q]
    cav_quadro(ob,[0,0,0,.45,.55,.0][q],'parado' if q in (0,5) else ('galope' if q in (3,4) else 'parado'),
        dict(lean=lean-emp*.5,vento=[.2,.3,.5,1,.8,.4][q],onda=q*1.4,maoE=V(.34,.12,.26),maoD=mao,cotE=V(-.4,.8,-.6),cotD=V(-1,-.7,-.2)),dire,
        ov=dict(empina=emp) if emp else {})

@folha('cavalaria_cair',5,140,(270,230,135,140))
def _(ob,q,n,d):
    if q<2:
        emp=[-.22,-.12][q]
        o=dict(chave=ob.ilha,pelo='baio',estrela=True,f=0,empina=emp)
        ob.push(T(0,0,[0,-.22][q])@Rx([0,.22][q]))
        pt=cavalo(ob,0,'parado',o);xairel(ob,pt,o)
        j=cavaleiro(ob,pt,dict(lean=[-.35,-.55][q],roll=[.1,.35][q],vento=.5,onda=q*2,maoE=V(.15,.45,.55),maoD=V(-.15,-.55,.65),cotE=V(0,1,-.3),cotD=V(0,-1,-.3),cabp=-.2))
        lanca(ob,j['maoD'],(.5,-.3,.8),antes=.55,depois=1.2,flamula='time',onda=q,vento=.4)
        escudo(ob,j['maoE']+V(0,.1,0),(.3,1,.2),esc=.8)
        ob.pop()
        return
    # cavalo deita de lado; cavaleiro tomba para o outro
    ang=[.70,1.20,1.45][q-2];o=dict(chave=ob.ilha,pelo='baio',estrela=True,f=0,pesc=[.3,.6,.85][q-2],arreio=True)
    ob.push(T(0,[-.25,-.55,-.62][q-2],[.02,.0,.02][q-2])@T(0,-.30,0)@Rx(ang)@T(0,.30,0)@T(0,0,[-.05,-.10,-.12][q-2]))
    pt=cavalo(ob,0,'parado',o);xairel(ob,pt,o);ob.pop()
    p=pose_base()
    p.update(peE=V(.16,.18,TORNO),peD=V(-.05,-.17,.14),maoE=V(.0,.55,1.0),maoD=V(-.05,-.55,1.15),cotE=V(-.3,1,-.3),cotD=V(-.3,-1,-.3),cab=.3,vento=0)
    rot=[.80,1.30,1.54][q-2]
    ob.push(T([.20,.35,.45][q-2],[.50,.68,.72][q-2],[.22,.14,.17][q-2])@Ry(-rot))
    humano(ob,p,CAVR);ob.pop()
    a=[.6,.2,0][q-2]
    lanca(ob,V(.45,-1.05+.0,.04+a*.6),(1,.15,a),antes=.7,depois=1.0,flamula='time',onda=q,vento=.1)
    escudo(ob,V(.95,.75,.05+a*.4),(0,.3*a,1),(-1,.3,0),esc=.8)

# ------------------------------------------------------------------ carroças
PCARRO=1.30;RODA=PCARRO/(3*TAU/8)   # três raios por ciclo: fecha o laço sem roda "parada"
def cama_carroca(ob,quebrada=False):
    z=.70
    for i,y in enumerate((-.42,-.21,0,.21,.42)):
        ob.caixa('madeira' if i%2 else 'madeira2',V(-.05,y,z),(1.60,.195,.07))
    for s in (1,-1):
        ob.caixa('madeira2',V(-.05,s*.50,z-.05),(1.72,.09,.11))
        for x in (-.80,-.42,0,.40,.72):ob.caixa('madeira2',V(x,s*.55,z+.16),(.07,.06,.42))
        for k,zz in enumerate((z+.12,z+.30)):
            if quebrada and s>0 and k==1:
                ob.caixa('madeira',V(-.52,s*.56,zz-.02),(.66,.05,.12),rot=Ry(.10))
                ob.caixa('madeira',V(.45,s*.62,zz-.14),(.62,.05,.12),rot=Ry(.42)@Rx(.3))
            else:ob.caixa('madeira',V(-.04,s*.565,zz),(1.66,.05,.13))
        ob.caixa('ferro',V(-.80,s*.58,z+.20),(.09,.03,.34));ob.caixa('ferro',V(.72,s*.58,z+.20),(.09,.03,.34))
    for zz in (z+.12,z+.30):ob.caixa('madeira',V(.76,0,zz),(.05,1.10,.13))
    ob.caixa('madeira',V(-.86,0,z+.12),(.05,1.10,.13))
    ob.tubo('ferro',[V(-.12,-.66,RODA),V(-.12,.66,RODA)],.045,n=8)

def carga(ob,tipo,sac):
    z=.74
    if tipo=='madeira':
        for x,(yy,zz,r) in enumerate([(-.34,.14,.15),(-.02,.14,.16),(.31,.14,.14),(-.19,.40,.15),(.15,.41,.15),(-.02,.66,.13)]):
            tora(ob,V(-1.05+(x%3)*.07,yy,z+zz+sac),V(.72-(x%2)*.09,yy+.02*(x%3-1),z+zz+sac),r)
        for xx in (-.45,.35):
            ob.tubo('corda',[V(xx,-.56,z+.1),V(xx,-.42,z+.55),V(xx,-.05,z+.83+sac),V(xx,.14,z+.83+sac),V(xx,.42,z+.55),V(xx,.56,z+.1)],.022,n=6)
    elif tipo=='pedra':
        for i,(x,y,zz,t,g) in enumerate([(-.50,-.24,.20,(.46,.40,.34),.08),(-.48,.24,.19,(.42,.40,.32),-.1),(.04,-.22,.18,(.44,.42,.30),-.05),(.05,.26,.21,(.48,.38,.36),.12),(.52,0,.18,(.36,.56,.30),.05),(-.28,0,.52,(.50,.40,.30),.22),(.25,.05,.50,(.40,.42,.28),-.3)]):
            bloco(ob,V(x,y,z+zz+sac*.4),t,g,i)
    elif tipo=='ferro':
        rnd=random.Random(7)
        for i in range(46):
            x=rnd.uniform(-.68,.22);y=rnd.uniform(-.36,.36);h=.34*max(0,1-((x+.23)/.55)**2-(y/.52)**2)
            pedregulho(ob,V(x,y,z+.10+rnd.uniform(0,h)+sac*.3),rnd.uniform(.11,.17),'ferrugem' if i%5==0 else 'minerio',i)
        for i,(x,y) in enumerate(((.50,-.22),(.52,.22),(.36,0))):saco(ob,V(x,y,z+.20+(.16 if i==2 else 0)+sac),.19,'saco',sem=i)
    elif tipo=='comida':
        for i,(x,y,zz,g) in enumerate([(-.55,-.22,.13,.1),(-.50,.24,.13,-.2),(-.52,.0,.36,1.5),(.05,.30,.12,.3)]):saco(ob,V(x,y,z+zz+sac),.20,deitado=True,rot=g,sem=i)
        saco(ob,V(.50,-.24,z+.22+sac),.19,'linho',sem=8);saco(ob,V(.52,.20,z+.22+sac),.18,'saco',sem=9)
        cesto(ob,V(.02,-.24,z+.18+sac),.23,sem=1);cesto(ob,V(-.10,.14,z+.42+sac),.20,sem=2)
        rnd=random.Random(3)
        for i in range(170):      # feixe de feno
            x=rnd.uniform(-.82,-.30);y=rnd.uniform(-.46,.46);zz=z+.48+rnd.uniform(-.06,.14)*(1-abs(y))+sac
            a=V(x,y,zz);ob.tubo('palha',[a,a+V(rnd.uniform(-.28,.10),rnd.uniform(-.12,.12),rnd.uniform(-.08,.08))],[.028,.008],n=4)
    elif tipo=='quebrada':
        ob.caixa('madeira',V(-.45,-.15,z+.09),(.80,.13,.05),rot=Rz(.5)@Ry(.06))
        ob.caixa('madeira2',V(-.20,.20,z+.13),(.95,.12,.05),rot=Rz(-.6)@Ry(-.10))
        ob.caixa('madeira',V(-.95,.20,.55),(.60,.12,.045),rot=Ry(-.75)@Rz(.3))
        saco(ob,V(.40,.14,z+.14),.17,deitado=True,rot=2.2,sem=4);cesto(ob,V(.25,-.20,z+.15),.18,cheio=False)
    else:   # vazia: cordas enroladas e um saco dobrado
        ob.aro('corda',V(-.35,.12,z+.07),(0,0,1),.20,.030,n=18);ob.aro('corda',V(-.33,.14,z+.11),(0,0,1),.16,.028,n=18)
        saco(ob,V(.42,-.20,z+.09),.13,'linho',deitado=True,rot=.5,sem=2)

CONDUTOR=dict(tunica='terra',manga='linho',chapeu='gorro',chapeu_mat='time',emblema=False,saia_comp=.30,barra='couro',capa=None,gola='time')
def carroca(ob,q,n,tipo):
    f=q/n;quebr=tipo=='quebrada'
    sac=.012*math.sin(TAU*2*f)
    ang=-TAU*3/8*f
    # conjunto centrado na âncora
    ob.push(T(-.62,0,0))
    ob.push(T(0,0,sac)@(T(0,0,.62)@Rx(.17+.055*math.sin(TAU*f))@Ry(-.035*math.sin(TAU*2*f))@T(0,0,-.62) if quebr else Matrix.Identity(4)))
    cama_carroca(ob,quebr);carga(ob,tipo,sac)
    ob.pop()
    for s in (1,-1):
        ruim=quebr and s<0
        roda(ob,V(-.12,s*(.66),RODA-(.11+.05*math.sin(TAU*f) if ruim else 0)),ang,R=RODA,torta=.20 if ruim else 0,fase_torta=ang,quebrada=ruim)
    # cavalo de tração entre os varais
    ob.push(T(1.90,0,0))
    o=dict(chave=ob.ilha,pelo='tracao',grosso=1.12,calcado=True,estrela=True,f=f)
    pt=cavalo(ob,f,'passo',o)
    W=pt['W']
    ob.aro('couro',W(V(.58,0,1.30)),(1,0,-.45),.385,.060,n=22)
    ob.aro('ouro',W(V(.63,0,1.29)),(1,0,-.45),.37,.018,n=22)
    ob.tubo('time',[W(V(.10,.34,1.02)),W(V(.10,.32,1.38)),W(V(.10,0,1.57)),W(V(.10,-.32,1.38)),W(V(.10,-.34,1.02))],[(.075,.018)]*5,n=8,ref=(1,0,0))
    ob.tubo('couro2',[W(V(-.50,.33,1.20)),W(V(-.52,0,1.66)),W(V(-.50,-.33,1.20))],.028,n=6)
    ob.pop()
    for s in (1,-1):
        ob.tubo('madeira2',[V(.66,s*.46,.68+sac),V(1.45,s*.44,.90+sac),V(2.36,s*.40,1.08+pt['dz'])],.042,n=8)
        ob.tubo('couro2',[V(2.36,s*.40,1.08+pt['dz']),V(2.45,s*.20,1.22+pt['dz'])],.022,n=5)
    # condutor a pé junto à cabeça
    ob.push(T(2.62,.70,0))
    p=pose_andar(f+.1,PCARRO)
    p['maoD']=V(.16,-.36,1.14);p['cotD']=V(-.6,-.6,-.7)
    j=humano(ob,p,CONDUTOR)
    mao=j['maoD']
    # vara de tocar na outra mão
    ob.tubo('madeira',[j['maoE']+V(-.05,0,-.45),j['maoE']+V(.12,.0,.62)],.017,n=6)
    ob.pop()
    a=V(2.62,.70,0)+mao;m=V(1.90,0,0)+pt['focinho']
    ob.tubo('couro2',[a,a.lerp(m,.5)+V(0,0,-.16),m+V(0,.06,0)],.014,n=5)
    ob.pop()
    ob.pop() if ob.pilha and False else None

for _t in ('vazia','madeira','pedra','ferro','comida','quebrada'):
    folha('carroca_%s_andar'%_t,8,120,CARRO,PCARRO)(lambda ob,q,n,d,t=_t:carroca(ob,q,n,t))

# ------------------------------------------------------------------ catapulta
OPER=roupa_soldado(emblema=False,manga='linho',joelheira=None,calca='terra')
def estrutura_catapulta(ob,braco,ang_roda,pedra,tremor=0):
    zr=RODA*.82;R=RODA*.82
    ob.push(T(0,0,tremor))
    for s in (1,-1):
        ob.caixa('madeira2',V(0,s*.46,.60),(2.05,.17,.20))
        ob.caixa('ferro',V(1.02,s*.46,.60),(.09,.20,.23));ob.caixa('ferro',V(-1.02,s*.46,.60),(.09,.20,.23))
        ob.tubo('madeira',[V(.66,s*.44,.66),V(.14,s*.40,1.56)],.075,n=8)
        ob.tubo('madeira',[V(-.32,s*.44,.66),V(.14,s*.40,1.56)],.062,n=8)
        ob.bola('ferro',V(.14,s*.40,1.56),.095,n=10,m=7)
        ob.tubo('corda',[V(-.36,s*.36,.74),V(-.36,s*.58,.74)],.14,n=12)
        ob.aro('ferro',V(-.36,s*.59,.74),(0,1,0),.12,.022,n=14)
    for x in (-.92,.0,.90):ob.caixa('madeira',V(x,0,.58),(.17,.95,.14))
    ob.tubo('madeira',[V(.14,-.42,1.56),V(.14,.42,1.56)],.085,n=10)
    ob.tubo('saco',[V(.14,-.22,1.56),V(.14,.22,1.56)],.13,n=10)
    ob.tubo('corda',[V(-.36,-.34,.74),V(-.36,.34,.74)],.11,n=12)
    ob.tubo('madeira2',[V(-.92,-.52,.80),V(-.92,.52,.80)],.075,n=10)
    ob.tubo('corda',[V(-.92,-.20,.80),V(-.92,.20,.80)],.095,n=10)
    # braço: ângulo medido do chão, do eixo de torção para trás
    piv=V(-.36,0,.74);d=V(-math.cos(braco),0,math.sin(braco))
    tip=piv+d*1.62
    ob.tubo('madeira',[piv-d*.10,piv+d*.9,tip],[.11,.085,.065],n=10)
    for t in (.45,1.05):ob.aro('ferro',piv+d*t,d,.10-.012*t,.02,n=14)
    nor=V(math.sin(braco),0,math.cos(braco))
    ob.tubo('madeira2',[tip+d*.02-nor*.0,tip+d*.02+nor*.12],[.11,.24],n=14)
    ob.aro('ferro',tip+d*.02+nor*.12,nor,.235,.025,n=18)
    if pedra:pedregulho(ob,tip+d*.02+nor*.22,.21,'pedra',3)
    ob.tubo('corda',[tip-d*.12,V(-.92,0,.82)] if braco<.5 else [tip-d*.3,tip-d*.6+V(0,.06,-.55),tip-d*.5+V(0,.1,-.85)],.020,n=5)
    # flâmula da equipe na frente
    ob.tubo('madeira',[V(.98,.46,.68),V(.98,.46,2.10)],.028,n=7)
    ob.bola('ouro',V(.98,.46,2.14),.05,n=8,m=6)
    on=ang_roda*4
    lin=[[V(.96-.72*k/6,.46+.06*math.sin(on-k)*k/6,2.06-.04*k/6) for k in range(7)],[V(.96-.72*k/6,.46+.06*math.sin(on-k-.5)*k/6,1.66+.14*k/6+.02*math.sin(on-k)) for k in range(7)]]
    ob.grade('time',lin)
    for s in (1,-1):
        ob.grade('time',[[V(-.62+1.10*k/6,s*.56,.66) for k in range(7)],[V(-.62+1.10*k/6,s*.585,.36+.02*math.sin(on+k*2)) for k in range(7)]])
        ob.estrela('ouro',V(-.07,s*.60,.52),(0,s,0),(0,0,1),.12)
    ob.pop()
    for s in (1,-1):
        for x in (-.66,.66):roda(ob,V(x,s*.66,zr),ang_roda,R=R)

PCAT=3*TAU/8*RODA*.82
@folha('catapulta_andar',8,130,(260,210,130,140),PCAT)
def _(ob,q,n,d):
    f=q/n
    ob.push(T(.30,0,0))
    estrutura_catapulta(ob,.16,-TAU*3/8*f,True,.008*math.sin(TAU*2*f))
    for s,des in ((1,0),(-1,.45)):
        ob.push(T(-1.46,s*.34,0))
        p=pose_andar(f+des,PCAT)
        p['lean']=.50;p['pelvis']=V(-.10,0,.86)
        p['maoE']=V(.40,.20,1.04);p['maoD']=V(.40,-.20,1.04);p['cotE']=V(-.2,1,-.8);p['cotD']=V(-.2,-1,-.8);p['cabp']=-.3;p['vento']=.2
        humano(ob,p,OPER);ob.pop()
    ob.pop()
@folha('catapulta_disparar',6,110,(280,250,140,170))
def _(ob,q,n,d):
    ang=[.16,.14,.95,1.85,1.62,.80][q]
    ob.push(T(.30,0,0))
    estrutura_catapulta(ob,ang,0,q in (0,1,2),[0,0,0,.035,-.02,0][q])
    if q in (3,4):
        t=V(*[(0,0,0),(0,0,0),(0,0,0),(.45,0,2.55),(1.30,0,2.85)][q]);pedregulho(ob,t,.21,'pedra',3)
        for i in range(1,4):ob.bola('linho',t+V(-.17*i,0,-.07*i*(2 if q==3 else 1)),.07-.015*i,n=6,m=4)
    # operador ao lado puxa a trava
    ob.push(T(-1.05,1.20,0)@Rz(-1.25))
    p=pose_base()
    p.update(pelvis=V(0,0,[.82,.84,.86,.92,.90,.80][q]),lean=[.35,.20,-.15,-.20,.0,.45][q],peE=V(.20,.16,TORNO),peD=V(-.20,-.16,TORNO),
             maoD=V(*[(.42,-.12,.90),(.34,-.20,1.00),(-.10,-.45,1.10),(.10,-.42,1.45),(.10,-.34,1.15),(.40,-.20,.80)][q]),
             maoE=V(*[(.40,.12,.88),(.36,.16,.95),(.20,.42,1.05),(.34,.30,1.55),(.20,.35,1.15),(.40,.16,.80)][q]),cabp=[0,0,-.2,-.45,-.35,0][q],vento=.2,onda=q)
    humano(ob,p,OPER);ob.pop()
    ob.pop()

# ------------------------------------------------------------------ trabalhadores
LENH=dict(tunica='verde',manga='linho',calca='terra',chapeu='gorro',chapeu_mat='time',emblema=False,saia_comp=.26,barra='couro2',gola='time',manga_longa=False,bracal='couro')
MINE=dict(tunica='azulado',manga='terra',calca='calca',chapeu='couro',emblema=False,saia_comp=.24,barra='couro',gola='time',joelheira='couro',ombreira='couro2')
COLH=dict(tunica='ocre',manga='linho',calca='terra',chapeu='palha',fita='time',emblema=False,saia_comp=.32,barra='time',gola='time',manga_longa=False,barba=False)
CONS=dict(tunica='terra',manga='linho',calca='calca',chapeu='couro',emblema=False,saia_comp=.28,barra='couro2',gola='time',manga_longa=False)

def ombro_ferramenta(ob,f,roupa,qual):
    p=pose_andar(f);c=math.cos(TAU*f)
    p['maoD']=V(.30,-.33,1.15+.012*math.sin(TAU*2*f));p['cotD']=V(.1,-1,-.8)
    j=humano(ob,p,roupa)
    if roupa is COLH:mochila(ob,j['MT'])
    if qual is None:return
    m=j['maoD'];ombro=j['ombroD']+V(-.04,-.07,.15)
    d=(ombro-m).normalized()
    if qual is machado:machado(ob,m,d,(.0,0,1),antes=.14,depois=.74,grande=1.15)
    elif qual is picareta:picareta(ob,m,d,(1,0,.4),antes=.14,depois=.74)
    elif qual is foice:foice(ob,m,d,(-.3,-1,.1),antes=.10,depois=.52)
    elif qual is martelo:martelo(ob,m,d,(1,0,.3))
    elif qual is None:pass
def mochila(ob,MT):
    saco(ob,MT@V(-.19,0,.20),.11,'linho',sem=3)

def base_trabalho():
    p=pose_base()
    p.update(pelvis=V(0,0,.86),peE=V(.24,.18,TORNO),peD=V(-.20,-.19,TORNO),cotE=V(-.3,1,-.6),cotD=V(-.3,-1,-.6))
    return p
def duas_maos(p,a,dire,sep=.24):
    """a = ponto da mão de trás; a outra segue o cabo."""
    d=Vector(dire).normalized();p['maoD']=Vector(a);p['maoE']=Vector(a)+d*sep

def tronco_alvo(ob):
    c=V(.86,.04,0)
    ob.tubo('casca',[c,c+V(0,0,.50),c+V(0,0,.70)],[.20,.165,.15],n=12)
    ob.tubo('corte',[c+V(0,0,.70),c+V(0,0,.712)],.13,n=12)
    ob.tubo('corte',[c+V(-.155,0,.66),c+V(-.172,0,.60)],[(.085,.012),(.02,.008)],n=8)
    for a in (0,2.1,4.3):ob.tubo('casca',[c+V(0,0,.10),c+V(.27*math.cos(a),.27*math.sin(a),.01)],[.09,.03],n=7)
@folha('lenhador_trabalhar',8,95,(180,140,90,96),0,QUATRO)
def _(ob,q,n,d):
    ob.push(T(-.25,0,0))
    # recuo -> máximo -> golpe lateral -> impacto -> puxa
    mao=[V(.14,-.30,1.06),V(-.04,-.40,1.14),V(-.18,-.40,1.20),V(-.22,-.36,1.22),V(.02,-.42,1.06),V(.28,-.24,.96),V(.30,-.18,.95),V(.22,-.26,1.02)][q]
    dire=[(.55,-.55,.45),(-.15,-.90,.38),(-.62,-.66,.40),(-.75,-.55,.38),(.25,-.96,.05),(.97,-.10,-.20),(.95,.05,-.22),(.75,-.35,.25)][q]
    g=[-.15,-.55,-.85,-.95,-.35,.30,.40,.12][q]
    p=base_trabalho();duas_maos(p,mao,dire,.22)
    p.update(giroO=g,giroQ=g*.35,cab=-g*.8,lean=[.14,.08,.05,.05,.15,.24,.26,.18][q])
    j=humano(ob,p,LENH)
    machado(ob,j['maoD'],dire,fio=Rz(1.57)@Vector(dire),antes=.10,depois=.66,grande=1.1)
    tronco_alvo(ob)
    if q in (5,6):
        for i in range(7):
            a=V(.66,-.06,.66)+V(-.08-.03*i*(q-4),-.22+.07*i,.10+.05*((i*3)%4)*(q-4))
            ob.caixa('corte',a,(.06,.035,.02),rot=Rz(i)@Rx(i*2))
    ob.pop()

def rocha_alvo(ob):
    for i,(x,y,z,r) in enumerate([(.95,.0,.22,.34),(1.08,.32,.14,.22),(.92,-.30,.12,.20),(1.12,-.08,.45,.20)]):pedregulho(ob,V(x,y,z),r,'pedra',i+2)
    pedregulho(ob,V(.90,.02,.47),.09,'minerio',9)
@folha('minerador_trabalhar',8,95,(180,160,90,116),0,QUATRO)
def _(ob,q,n,d):
    ob.push(T(-.30,0,0))
    mao=[V(.34,-.10,1.00),V(.20,-.13,1.30),V(-.02,-.14,1.62),V(-.10,-.14,1.70),V(.14,-.13,1.66),V(.42,-.10,1.08),V(.44,-.08,.84),V(.40,-.09,.90)][q]
    dire=[(.80,.0,.20),(.20,.04,.98),(-.55,.06,.84),(-.78,.06,.62),(.30,.02,.95),(.96,0,.15),(.88,0,-.47),(.90,0,-.35)][q]
    d_=Vector(dire).normalized();p=base_trabalho();duas_maos(p,mao,d_,.20)
    p.update(lean=[.22,.08,-.10,-.16,-.02,.30,.46,.38][q],giroO=-.1,cabp=[0,-.1,-.2,-.2,-.1,.1,.15,.1][q],pelvis=V([0,-.02,-.05,-.06,0,.07,.10,.07][q],0,[.86,.88,.91,.92,.90,.84,.80,.82][q]))
    j=humano(ob,p,MINE)
    picareta(ob,j['maoD'],d_,fio=(-d_.z,0,d_.x),antes=.10,depois=.64)
    rocha_alvo(ob)
    if q in (6,7):
        for i in range(8):
            a=V(.78,0,.55)+V(-.06*(i%3)*(q-5),-.28+.08*i,.06*((i*5)%4)*(q-5)+.04)
            pedregulho(ob,a,.035,'pedra' if i%3 else 'linho',i)
    ob.pop()

def trigo(ob,q):
    rnd=random.Random(11)
    for i in range(230):
        x=rnd.uniform(.55,1.12);y=rnd.uniform(-.55,.55)
        ceif=q>=5 and y>-.55+(q-4)*.0 and x<.95 and y<([.0,.30,.55][min(q-5,2)])
        h=.16 if ceif else rnd.uniform(.48,.66)
        a=V(x,y,0);b=V(x+rnd.uniform(-.06,.06),y+rnd.uniform(-.06,.06),h)
        ob.tubo('palha',[a,b],[.012,.008],n=4)
        if not ceif:ob.tubo('palha',[b,b+V(rnd.uniform(-.02,.02),rnd.uniform(-.02,.02),.09)],[.022,.010],n=5)
@folha('colhedor_trabalhar',8,110,(180,130,90,88),0,QUATRO)
def _(ob,q,n,d):
    ob.push(T(-.35,0,0))
    a=[-.9,-1.25,-1.35,-.85,-.25,.35,.80,.20][q]   # ângulo da varrida
    p=base_trabalho()
    p.update(pelvis=V(0,0,.80),lean=[.50,.45,.44,.55,.62,.55,.45,.48][q],giroO=a*.45,giroQ=a*.15,cab=-a*.3,cabp=.1)
    mao=V(.26+.26*math.cos(a),-.02+.40*math.sin(a),.62 if q not in (0,1,2,7) else .76)
    p['maoD']=mao;p['maoE']=V(.48,.20+.12*max(0,a),.72)
    if q in (5,6,7):p['maoE']=V(.52,.16,.58)
    j=humano(ob,p,COLH);mochila(ob,j['MT'])
    d_=V(math.cos(a),math.sin(a),-.30)
    foice(ob,j['maoD'],d_,curva=(-math.sin(a),math.cos(a),0),antes=.08,depois=.24)
    if q in (5,6):
        for i in range(9):
            b=j['maoE']+V(-.02+.012*i,.012*(i%3),-.06);ob.tubo('palha',[b,b+V(.05+.01*i,.05*(i%4),.36)],[.012,.016],n=4)
    trigo(ob,q)
    ob.pop()

def carregando(ob,f,roupa,tipo):
    p=pose_andar(f,1.10);c=math.cos(TAU*f);dz=.012*math.sin(TAU*2*f)
    if tipo=='tora':
        p['lean']=.12;p['maoD']=V(.36,-.22,1.34+dz);p['cotD']=V(.2,-1,-.8);p['maoE']=V(.06-.16*c,.33,.92);p['roll']+=.04
        j=humano(ob,p,roupa)
        o=j['ombroD']+V(0,.03,.17)
        tora(ob,o+V(-.78,-.06,-.09),o+V(.66,-.02,.05),.135)
    elif tipo=='bloco':
        p['lean']=.48;p['pelvis']=p['pelvis']+V(-.08,0,-.04);p['cabp']=-.35
        p['maoE']=V(.00,.17,1.36+dz);p['maoD']=V(.00,-.17,1.36+dz);p['cotE']=V(.6,1,-.3);p['cotD']=V(.6,-1,-.3)
        j=humano(ob,p,roupa);MT=j['MT']
        ob.caixa('pedra',MT@V(-.28,0,.42),(.30,.44,.36),rot=MT,chanfro=.14)
        for s in (1,-1):ob.tubo('couro2',[MT@V(-.30,s*.13,.22),MT@V(-.05,s*.18,.56),j['mao'+('E' if s>0 else 'D')]],.020,n=5)
    else:
        p['lean']=-.06;p['maoE']=V(.40,.17,1.06+dz);p['maoD']=V(.40,-.17,1.06+dz);p['cotE']=V(-.4,1,-.5);p['cotD']=V(-.4,-1,-.5);p['giroO']*=.3
        j=humano(ob,p,roupa);mochila(ob,j['MT'])
        cesto(ob,j['MT']@V(.36,0,.18),.20,sem=4)

for _n,_r,_f,_c,_t in (('lenhador',LENH,machado,'tora',None),('minerador',MINE,picareta,'bloco',None),('colhedor',COLH,foice,'cesto',None)):
    folha(_n+'_andar',8,110,(150,130,75,96),ANDAR_P)(lambda ob,q,n,d,r=_r,f=_f:ombro_ferramenta(ob,q/n,r,f))
    folha(_n+'_carregar',8,125,(160,140,80,100),1.10)(lambda ob,q,n,d,r=_r,c=_c:carregando(ob,q/n,r,c))

# ------------------------------------------------------------------ construtor
folha('construtor_andar',8,110,(150,130,75,96),ANDAR_P)(lambda ob,q,n,d:ombro_ferramenta(ob,q/n,CONS,martelo))
def cavalete(ob):
    c=V(.66,-.05,0)
    ob.caixa('madeira',c+V(0,0,.66),(.34,.95,.13))
    for y in (-.34,.34):
        for x in (-.18,.18):ob.tubo('madeira2',[c+V(x*1.3,y,0),c+V(x*.5,y,.60)],.035,n=6)
    ob.caixa('madeira2',c+V(.30,.30,.04),(.12,.90,.07),rot=Rz(.3))
@folha('construtor_martelar',8,90,(160,140,80,100),0,QUATRO)
def _(ob,q,n,d):
    ob.push(T(-.22,0,0))
    mao=[V(.42,-.20,.95),V(.30,-.26,1.15),V(.12,-.30,1.42),V(.02,-.30,1.52),V(.20,-.28,1.45),V(.42,-.20,1.06),V(.46,-.17,.84),V(.45,-.19,.93)][q]
    dire=[(.90,0,.10),(.55,0,.83),(-.20,0,.98),(-.55,0,.83),(.25,0,.97),(.90,0,.40),(.93,0,-.36),(.95,0,-.08)][q]
    p=base_trabalho();p.update(maoD=mao,maoE=V(.50,.14,.84),lean=[.26,.18,.08,.05,.12,.26,.34,.30][q],giroO=[0,-.2,-.35,-.4,-.25,.05,.1,.05][q],cabp=.12,cotD=V(-.5,-1,-.1))
    j=humano(ob,p,CONS)
    d_=Vector(dire).normalized();martelo(ob,j['maoD'],d_,fio=(d_.z,0,-d_.x))
    cavalete(ob)
    if q==6:
        for i in range(5):ob.tubo('ouro',[V(.68,-.16,.76),V(.68+.1*math.cos(i*1.3),-.16+.14*math.sin(i*1.3),.80+.03*i)],[.010,.002],n=4)
    ob.pop()

# ------------------------------------------------------------------ feridos
FER=roupa_soldado(chapeu='faixa',emblema=True,joelheira=None,gola=None,bracal='bandagem')
def pose_manca(f):
    p=pose_andar(f,.80)
    # perna direita quase não dobra e passa rente; o corpo cai sobre a boa e apoia na haste
    x,z,pt=passada(f+.5,.80,APOIO,.05);p['peD']=V(x,-.14,TORNO+z);p['pitD']=pt*.4
    c=math.cos(TAU*(f-.3))
    p['pelvis']=V(0,.045*c,.875-.045*max(0,-c));p['roll']=.10*c;p['lean']=.22;p['cabp']=.22;p['giroO']*=.4;p['vento']=.15
    return p
@folha('ferido_andar',8,150,(150,130,75,96),.80)
def _(ob,q,n,d):
    f=q/n;p=pose_manca(f)
    x,z,_=passada(f+.5,.80,APOIO,.20)
    p['maoD']=V(.12+x*.55,-.38,1.02+z*.4);p['cotD']=V(-1,-.8,-.2)
    p['maoE']=V(.24,.02,1.08);p['cotE']=V(-.3,1,-.6)      # braço na tipoia
    j=humano(ob,p,FER);MT=j['MT']
    ob.tubo('bandagem',[MT@V(-.02,-.11,.53),MT@V(.13,.05,.30),j['maoE']+V(0,0,-.05)],.030,n=8)
    ob.tubo('bandagem',[j['cotE'].lerp(j['maoE'],.25),j['cotE'].lerp(j['maoE'],.75)],[.070,.062],n=10)
    ob.tubo('bandagem',[j['quadrilD'].lerp(j['joelhoD'],.45),j['quadrilD'].lerp(j['joelhoD'],.80)],[.096,.090],n=10)
    pe=V(x*.9+.10,-.42,z*.6+.02);dire=(j['maoD']-pe).normalized()
    ob.tubo('madeira',[pe,pe+dire*1.75],.024,n=7)
    ob.tubo('aco',[pe+dire*1.73,pe+dire*1.98],[.045,.003],n=8)

@folha('maca_andar',8,135,(230,150,115,96),.95)
def _(ob,q,n,d):
    f=q/n;z=.83+.015*math.sin(TAU*2*f)
    for x,des,ferr in ((.92,0,False),(-.92,.5,False)):
        ob.push(T(x,0,0))
        p=pose_andar(f+des,.95)
        bx=-.22 if x>0 else .25
        p['maoE']=V(bx,.27,z);p['maoD']=V(bx,-.27,z);p['cotE']=V(-.3,1,.0);p['cotD']=V(-.3,-1,.0);p['lean']=.03 if x>0 else .12;p['giroO']*=.3;p['vento']=.15
        humano(ob,p,roupa_soldado(emblema=False,chapeu='elmo',joelheira=None));ob.pop()
    for s in (1,-1):ob.tubo('madeira',[V(-.90,s*.27,z),V(.92,s*.27,z)],.032,n=7)
    ob.grade('saco',[[V(x,y,z-.02-.035*(1-(y/.26)**2)) for y in (-.26,-.13,0,.13,.26)] for x in (-.62,-.3,0,.3,.62)])
    # ferido deitado, cabeça para trás
    p=pose_base();p.update(peE=V(.02,.11,TORNO),peD=V(-.03,-.12,TORNO),maoE=V(.10,.16,1.05),maoD=V(.02,-.27,.84),cab=.4,vento=0)
    ob.push(T(.86,0,z+.10)@Ry(-1.57)@T(0,0,-.02))
    ob.push(Matrix.Scale(.93,4))
    r=roupa_soldado(chapeu='faixa',saia_comp=.26,joelheira=None,gola=None,emblema=False)
    j=humano(ob,p,r);ob.pop();ob.pop()
    ob.grade('linho',[[V(x,y,z+.27-.14*(y/.26)**2) for y in (-.27,-.14,0,.14,.27)] for x in (.05,.30,.55,.74)])

@folha('cavalo_cansado_andar',8,160,(230,160,115,108),1.10)
def _(ob,q,n,d):
    f=q/n
    ob.push(T(-.45,0,0))
    o=dict(chave=ob.ilha,pelo='baio',estrela=True,f=f)
    pt=cavalo(ob,f,'cansado',o);xairel(ob,pt,o)
    W=pt['W']
    ob.tubo('bandagem',[W(V(-.55,.30,1.25)),W(V(-.62,.31,1.05))],[(.05,.015),(.045,.014)],n=8)
    ob.pop()
    ob.push(T(1.12,.55,0))
    p=pose_andar(f+.1,1.10);p['lean']=.18;p['cabp']=.2
    p['maoD']=V(-.24,-.26,1.02);p['cotD']=V(-.5,-1,-.4);p['vento']=.15
    j=humano(ob,p,roupa_soldado(chapeu='cabelo',joelheira=None,gola='malha'))
    lanca(ob,j['maoE'],(.05,0,1),antes=.80,depois=.85)
    mao=j['maoD'];ob.pop()
    a=V(1.12,.55,0)+mao;m=V(-.45,0,0)+pt['focinho']
    ob.tubo('couro2',[a,a.lerp(m,.5)+V(0,0,-.16),m+V(0,.05,0)],.015,n=5)

# ------------------------------------------------------------------ espião e sentinela
ESP=dict(tunica='capuz',manga='capuz',calca='couro2',chapeu='capuz',capuz_mat='capuz',emblema=False,saia_comp=.34,barra='couro2',capa='capuz',capa_comp=.92,gola=None,barba=True)
@folha('espiao_andar',8,135,(160,130,80,92),1.10)
def _(ob,q,n,d):
    f=q/n;p=pose_andar(f,1.10);c=math.cos(TAU*f)
    p['pelvis']=p['pelvis']+V(-.06,0,-.17);p['lean']=.55;p['cabp']=-.35;p['cab']=.35*math.sin(TAU*f)
    p['maoE']=V(.34-.10*c,.30,.92);p['maoD']=V(.14+.12*c,-.32,.78);p['vento']=.30
    j=humano(ob,p,ESP);MT=j['MT']
    ob.tubo('time',[MT@V(.12,-.15,.07),MT@V(.14,0,.075),MT@V(.12,.15,.07)],[(.012,.035)]*3,n=8)
    ob.tubo('time',[MT@V(.08,.16,.07),MT@V(.10,.20,-.12),MT@V(.06-.05*c,.21,-.22)],[(.012,.035),(.010,.028),(.004,.008)],n=8)
    espada(ob,j['maoD'],(.55,-.1,-.75),comp=.36)

SENT=roupa_soldado(ombreira='aco',saia_comp=.38,capa=None)
def sentinela(ob,p,incl=(.02,0,1)):
    j=humano(ob,p,SENT);alabarda(ob,j['maoD'],incl,p['onda'])
    return j
@folha('sentinela_parado',6,420,(150,160,75,120),0,QUATRO)
def _(ob,q,n,d):
    s=math.sin(TAU*q/n);p=pose_base()
    p.update(pelvis=V(0,0,.92+.008*s),lean=.01+.012*s,peE=V(.03,.15,TORNO),peD=V(-.03,-.15,TORNO),
             cab=[0,.55,.75,0,-.55,-.75][q],giroO=[0,.05,.10,0,-.05,-.10][q],
             maoD=V(.18,-.36,1.08+.006*s),maoE=V(.02,.30,.92+.012*s),cotD=V(-.6,-1,-.4),vento=.1,onda=TAU*q/n)
    sentinela(ob,p,(0,0,1))
@folha('sentinela_andar',8,115,(150,160,75,120),ANDAR_P)
def _(ob,q,n,d):
    f=q/n;p=pose_andar(f);p['maoD']=V(.20,-.33,1.12+.015*math.sin(TAU*2*f));p['cotD']=V(-.6,-1,-.5)
    sentinela(ob,p,(.06+.03*math.cos(TAU*f),0,1))

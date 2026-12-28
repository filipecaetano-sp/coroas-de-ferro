# Etapas da reconstrução da cidade (executado por cenas.py, antes de fechar as malhas). Uso: ETAPA=0|1|2 python3 cenario.py 1.5 28 [recorte]
# 0 = fortaleza abandonada; 1 = reconstrução com madeira e andaimes; 2 = pedra refeita, ainda sem o tapete e o luxo. Sem ETAPA: a cidade pronta.
# Nada da planta muda: lotes, ruas, escadas e portão ficam no lugar. Os blocos arruinados descem para fora da vista, em vez de sumir, para que
# a cor de cada pedra que sobrou continue a mesma da cidade pronta.
RT=random.Random(65+ETAPA);FORA=-900
def ondas(t,s,f=1.0):return noise.fractal(Vector((t*f+s*7.7,s*3.1,s)),1,2,4)
def ilhas(bm):
    """Peças soltas de uma malha: listas de vértices ligados entre si."""
    bm.verts.ensure_lookup_table();bm.verts.index_update();vis=set();out=[]
    for v in bm.verts:
        if v.index in vis:continue
        pi=[v];vis.add(v.index);il=[]
        while pi:
            a=pi.pop();il.append(a)
            for e in a.link_edges:
                o=e.other_vert(a)
                if o.index not in vis:vis.add(o.index);pi.append(o)
        out.append(il)
    return out
def centro(il):
    n=len(il);return sum(q.co.y for q in il)/n,sum(q.co.x for q in il)/n,sum(q.co.z for q in il)/n
def tamanho(il):
    xs=[q.co.x for q in il];ys=[q.co.y for q in il];zs=[q.co.z for q in il];return max(max(xs)-min(xs),max(ys)-min(ys)),max(zs)-min(zs),max(zs)
def afunda(il):
    for q in il:q.co.z+=FORA
def torce(il,ang=.10,desce=.03):
    """Bloco fora do prumo."""
    u,v,z=centro(il);c=Vector((v,u,z));M=Matrix.Rotation(RT.uniform(-ang,ang),3,'X')@Matrix.Rotation(RT.uniform(-ang,ang),3,'Y')@Matrix.Rotation(RT.uniform(-ang,ang)*1.6,3,'Z');d=RT.uniform(-desce,desce*.3)
    for q in il:q.co=M@(q.co-c)+c+Vector((0,0,d))
# ---------- quanto sobrou de cada trecho ----------
ZT=Z(PAR)-.45;ZB=Z(A['rio'])-.6;K=[1.0,.34][ETAPA] if ETAPA<2 else 0
# brechas da muralha: (posição ao longo, meia largura, quanto caiu)
BR_U=[(-21.5,2.6,.92),(-9.6,2.0,.62),(6.4,1.7,.55),(15.4,2.6,.80)]      # lado do portão (corre em v)
BR_V=[(15.6,2.2,.58),(5.2,2.8,.88),(-3.0,1.5,.40),(-13.6,2.8,.74),(-25,2.5,.7)]   # lado do rio (corre em u)
def resta(t,brs,s):
    q=0
    for c,w,d in brs:
        a=abs(t-c+.35*ondas(t,s,1.3))/w
        if a<1.35:q=max(q,d*(1-max(0,(a-.45)/.9)**1.3 if a>.45 else d))
    alto=(ZT-ZB)+.8
    return ZB+alto*(1-q*K)-(.42*max(0,ondas(t,s+3,.8)+.25)*K)
TORRES=[(MU+.45,MV+.45,1.35,70,.55,(-.6,.8)),(MU-.3,pg['v']-GL-1.12,1.12,104,.42,(.2,-1)),(MU-.3,pg['v']+GL+1.12,1.12,104,.18,(.5,.6)),(MU+.5,-14.9,1.15,70,.80,(.3,1)),(-7.7,MV+.5,1.15,70,.36,(1,.2)),(-21.5,MV+.5,1.15,70,.70,(.7,.2)),(MU+.5,10.7,1.15,70,.62,(.1,-1))]
def corte_torre(tu,tv,r,alt,d,dr,u,v,k):
    zt=Z(alt)+.95;h=zt-ZB;a=((u-tu)*dr[0]+(v-tv)*dr[1])/(r*1.2)
    return zt-h*d*k*(.62+.38*max(-1,min(1,a)))-.35*k*(ondas(u*1.7+v*2.3,k+tu,1.1)+.3)
def limite(u,v):
    for t in TORRES:
        if abs(u-t[0])<t[2]+.42 and abs(v-t[1])<t[2]+.42:
            k=K*(1 if ETAPA==0 else (1.9 if t[4]>.6 else 0));return corte_torre(*t,u,v,min(1,k))
    if u>MU-ESP-.45 and v<MV+.8:
        if abs(v-pg['v'])<GL+.05:return Z(96)-.05 if ETAPA==0 else 99
        return resta(v,BR_U,1)
    if v>MV-ESP-.45 and u<MU+.8:return resta(u,BR_V,2)
    return None
def falha(u,v,z,f=.5,s=0):return noise.fractal(Vector((u*f+s,v*f-s,z*f*1.6+s)),1,2,4)
# corte: quanto do ruído cai (menor = cai mais). None = não mexe.
# Caminhos: a pedra resiste mais onde se anda, então as ruas continuam ligadas mesmo na ruína (nada de placas soltas no meio do mato).
def pisado(u,v,z):
    h=min(A.values(),key=lambda h:abs(Z(h)-z));d=rua_dist(u,v,h);return .34*max(0,1-max(0,d-.75)/.75) if ETAPA==0 else .26*max(0,1-max(0,d-.8)/.7)
CORTE={'adro':(.30,.62),'adro_guia':(.22,.58),'patio_guia':(.06,.44),'patio_marco':(.05,.5),'muralha':(.36,.62),'borda':(-.04,.42),'guarda':(-.16,.24),'muro':(.38,.62),'laje':(-.02,.36),'laje2':(-.02,.36),'laje3':(.06,.40),'via':(.06,.46),'via2':(.04,.46),'fund':(.04,.40),'degrau':(.24,.60),'corda':(-.9,.3),'miolo':(None,None)}
def luxo(nome):return any(k in nome for k in('ouro','brasa'))
if ETAPA<2:
    fora_dec={1,2,3,5,6,8,9,10,11,4} if ETAPA==0 else {1,2,3,5,8,9,10}
    for ch,(o,bm,b) in list(GR.items()):
        dec=o.get('decor');nome=ch.split('_',1)[1] if dec else ch
        if dec in fora_dec:
            GR.pop(ch);bm.free();continue
        if dec:continue
        co=CORTE.get(nome,(None,None))[ETAPA]
        if nome in('fundo',):          # miolo das muralhas e torres: refeito abaixo, na altura que sobrou
            for il in ilhas(bm):
                u,v,z=centro(il)
                if u>MU-ESP-1 or v>MV-ESP-1:
                    if not(abs(v-pg['v'])<GL+.1 and u>MU-2):afunda(il)
            continue
        if nome=='madeira' and ETAPA==0:   # porta arrombada: sobra uma folha torta
            for il in ilhas(bm):
                u,v,z=centro(il)
                if u>MU-1 and v>pg['v']-.1:afunda(il)
                elif u>MU-1:torce(il,.05)
            continue
        if nome=='agua2' :
            for il in ilhas(bm):
                u,v,z=centro(il)
                if ETAPA==0:afunda(il)      # fonte e espelho secos
            continue
        if nome=='ouro' and ETAPA<2:
            for q in bm.verts:q.co.z+=FORA
            continue
        if nome=='ferro' and ETAPA==0:
            for il in ilhas(bm):
                u,v,z=centro(il)
                if u>MU-1 and abs(v-pg['v'])<1.2:afunda(il)
            continue
        if co is None and nome not in('emb2',):continue
        for il in ilhas(bm):
            u,v,z=centro(il);la,al,zt_=tamanho(il)
            L_=limite(u,v)
            if la>1.9 and nome not in('borda','muralha'):        # peças contínuas (núcleo da escada, chão); o piso das torres cai com elas
                if L_ is not None and z>L_-.05 and nome=='laje2' and not(abs(v-pg['v'])<GL and ETAPA):afunda(il)
                continue
            if L_ is not None and z>Z(A['rio'])-.8:
                if z>L_:afunda(il)
                elif co is not None and z>L_-1.0 and falha(u,v,z,1.1,4)>.12/K-.1:afunda(il)
                elif co is not None and falha(u,v,z,.9,8)>co+.12 and nome!='borda':afunda(il)
                elif ETAPA==0 and z>L_-1.4:torce(il,.07)
                continue
            if co is None:continue
            fonte=math.hypot(u-fu,v-fv)
            if fonte<1.35 and nome=='borda' and z>Z(A['praca'])+.98 and ETAPA==0:afunda(il);continue
            if fonte<fr+.3 and nome=='borda':
                if falha(u,v,z,1.6,5)>co+.30:afunda(il)
                elif ETAPA==0 and la<1:torce(il,.07)
                continue
            if nome in('borda','laje2','fund') and lote_em(u,v,min(A.values(),key=lambda h:abs(Z(h)-z)),.0):
                if falha(u,v,z,1.3,3)>co+.16:afunda(il)
                elif ETAPA==0 and RT.random()<.5:torce(il,.06)
                continue
            n=falha(u,v,z,.62 if nome in('laje','laje2','laje3','via','via2','adro','adro_guia') else .8,2)
            if nome in('laje','laje2','laje3','via','borda') and al<.6:n-=pisado(u,v,z)
            if n>co:afunda(il)
            elif ETAPA==0 and n>co-.22:torce(il,.085 if nome in('muro','guarda','borda') else .05,.05)
            elif ETAPA==0 and RT.random()<.35:torce(il,.03,.02)
    # figuras decorativas soltas e pinturas presas aos espaços que ainda não existem
    for o in list(sc.collection.objects):
        if o.get('decor') in fora_dec:bpy.data.objects.remove(o);continue
        if o.type=='MESH' and len(o.data.materials) and o.data.materials[0] and ETAPA==0:
            n_=o.data.materials[0].name
            if n_.startswith('p_terrain_flores') or n_.startswith('p_terrain_urze'):
                q=o.data.vertices[0].co if len(o.data.vertices) else None
                if q is not None and q.y<MU and q.x<MV and RT.random()<.7:bpy.data.objects.remove(o)
# ---------- peças novas ----------
mad=lambda:madeira('madeira_nova',(.30,.185,.095));mad2=lambda:madeira('madeira2',(.21,.135,.07))
def bm_m():return g('et_madeira',mad,.006)
def bm_t():return g('et_tora',lambda:madeira('tora',(.235,.150,.082)),.006)
def bm_p():return g('et_pedra',lambda:mat('et_pedra',(1.06,1.01,.92),'plaza_stone',.28,varia=.28,musgo=.30 if ETAPA==0 else .05,sat=.6,sujo=.5,relevo=.45),.02)
def bm_e():return g('et_miolo',lambda:mat('et_miolo',(.86,.78,.64),'plaza_stone',.42,varia=.34,musgo=.42,sat=.8,sujo=.75,relevo=.7),.03)
def viga(bm,a,b,w=.05,h=None):
    """Peça reta de madeira entre dois pontos (u,v,z)."""
    p,q=Vector((a[1],a[0],a[2])),Vector((b[1],b[0],b[2]));d=(q-p).normalized();s=d.cross(Vector((0,0,1)));s=s.normalized() if s.length>.05 else Vector((1,0,0));t=s.cross(d).normalized();h=h or w
    A4=[bm.verts.new(p+s*x*w+t*y*h) for x,y in((-1,-1),(1,-1),(1,1),(-1,1))];B4=[bm.verts.new(q+s*x*w+t*y*h) for x,y in((-1,-1),(1,-1),(1,1),(-1,1))]
    bm.faces.new(A4[::-1]);bm.faces.new(B4);[bm.faces.new((A4[k],A4[(k+1)%4],B4[(k+1)%4],B4[k])) for k in range(4)]
def bloco_solto(bm,u,v,z,a,b,c):
    vs=caixa(bm,-a/2,a/2,-b/2,b/2,0,c,min(a,b)*.07);M=Matrix.Rotation(RT.uniform(0,6.28),3,'Z')@Matrix.Rotation(RT.uniform(-.38,.38),3,'X')@Matrix.Rotation(RT.uniform(-.38,.38),3,'Y')
    for q in vs:q.co=M@q.co+Vector((v,u,z))
def entulho(u,v,z,r=.9,n=26,alto=.42,ritmo=1.0,plantas=True):
    """Monte de pedras caídas: grandes embaixo, miúdas por cima e em volta, com mato nas beiras."""
    for i in range(n):
        d=r*math.sqrt(RT.random())*ritmo;a=RT.uniform(0,6.28);t=max(0,1-d/r);e=RT.uniform(.16,.40)*(1 if i<n*.55 else .55)
        bloco_solto(bm_p(),u+d*math.cos(a),v+d*math.sin(a),z-.06+alto*t*RT.uniform(.35,1),e*1.35,e,e*.72)
    for i in range(n):
        d=r*1.35*math.sqrt(RT.random());a=RT.uniform(0,6.28);e=RT.uniform(.05,.12);bloco_solto(bm_e(),u+d*math.cos(a),v+d*math.sin(a),z-.02,e*1.3,e,e*.8)
    if plantas and ETAPA==0:
        for i in range(3):a=RT.uniform(0,6.28);pintura(RT.choice(MATO),u+r*math.cos(a),v+r*math.sin(a),0,RT.uniform(24,38),RT.random()<.5,.22,z=z)
MATO=['terrain_capim_baixo','terrain_samambaias','terrain_arbustos_baixos','terrain_grama_solo','terrain_sub_bosque','terrain_tapete_musgo','terrain_folhas_secas']
def andaime(u,v,z0,z1,du,dv,larg=2.0,prof=.62,escada_=True):
    """Andaime encostado a uma face: prumos, travessas, pranchas, escoras cruzadas e escada."""
    f=(du,dv);a=(-dv,du);P=lambda x,y,z:(u+a[0]*x+f[0]*y,v+a[1]*x+f[1]*y,z);n=max(1,round(larg/1.05));niv=max(1,round((z1-z0)/1.05));bt=bm_t();bm=bm_m()
    for i in range(n+1):
        x=-larg/2+larg*i/n
        for y in(.10,prof):viga(bt,P(x+RT.uniform(-.02,.02),y,z0-.1),P(x+RT.uniform(-.03,.03),y+RT.uniform(-.02,.02),z1+RT.uniform(.18,.42)),.036)
    for k in range(1,niv+1):
        z=z0+(z1-z0)*k/niv
        for y in(.10,prof):viga(bt,P(-larg/2-.12,y,z-.06),P(larg/2+.12,y,z-.06+RT.uniform(-.015,.015)),.028)
        for i in range(n+1):x=-larg/2+larg*i/n;viga(bt,P(x,.02,z-.10),P(x,prof+.10,z-.10),.026)
        for j in range(4):
            y=.12+(prof-.10)*j/3.2;viga(bm,P(-larg/2-.10+RT.uniform(-.06,.04),y,z),P(larg/2+.10+RT.uniform(-.04,.08),y,z+RT.uniform(-.008,.008)),.066,.014)
        viga(bt,P(-larg/2-.05,prof+.03,z+.36),P(larg/2+.05,prof+.03,z+.36),.020)
    for i in range(n):
        if (i+int(u))%2 and n>1:continue
        x0,x1=-larg/2+larg*i/n,-larg/2+larg*(i+1)/n;viga(bt,P(x0,prof+.03,z0),P(x1,prof+.03,z0+(z1-z0)/niv),.020);viga(bt,P(x1,prof+.05,z0),P(x0,prof+.05,z0+(z1-z0)/niv),.020)
    if escada_:
        x=larg/2-.28
        for s in(-.10,.10):viga(bm,P(x+s,prof+.34,z0-.02),P(x+s,prof+.04,z0+(z1-z0)/niv+.30),.020)
        q=max(4,round((z1-z0)/niv/.20))
        for k in range(q):t=(k+.6)/(q+.4);zz=z0+((z1-z0)/niv+.30)*t;y=prof+.34-.30*t;viga(bm,P(x-.11,y,zz),P(x+.11,y,zz),.014)
def palicada(u0,v0,u1,v1,z,alt=1.5):
    """Toras apontadas fechando uma brecha."""
    l=math.hypot(u1-u0,v1-v0);n=max(2,round(l/.20));bt=bm_t()
    for i in range(n):
        t=(i+.5)/n;u,v=u0+(u1-u0)*t+RT.uniform(-.015,.015),v0+(v1-v0)*t+RT.uniform(-.015,.015);h=alt+RT.uniform(-.12,.12);cil(bt,v,u,z-.2,z+h,.098,.088,8);cil(bt,v,u,z+h,z+h+.24,.088,.008,8)
    for f in(.35,.78):viga(bm_m(),(u0,v0,z+alt*f),(u1,v1,z+alt*f+RT.uniform(-.05,.05)),.045)
def escora(u,v,z0,z1,du,dv,afast=.9):
    """Escora inclinada segurando um muro."""
    viga(bm_t(),(u+du*afast,v+dv*afast,z0-.05),(u+du*.05,v+dv*.05,z1),.062);viga(bm_t(),(u+du*afast*.55,v+dv*afast*.55,z0-.05),(u+du*.05,v+dv*.05,z0+(z1-z0)*.55),.05)
    a=(-dv,du);viga(bm_m(),(u+du*.05-a[0]*.4,v+dv*.05-a[1]*.4,z1-.05),(u+du*.05+a[0]*.4,v+dv*.05+a[1]*.4,z1-.05),.06,.05);caixa(bm_m(),v+dv*afast-.16,v+dv*afast+.16,u+du*afast-.16,u+du*afast+.16,z0-.05,z0+.06,.006)
def remendo(u,v,z0,z1,du,dv,larg):
    """Tabuado que fecha um rombo no muro."""
    a=(-dv,du);n=max(3,round(larg/.17))
    for i in range(n):
        x=-larg/2+larg*(i+.5)/n;viga(bm_m(),(u+a[0]*x+du*.08,v+a[1]*x+dv*.08,z0+RT.uniform(-.04,.04)),(u+a[0]*x+du*.08,v+a[1]*x+dv*.08,z1+RT.uniform(-.10,.10)),.075,.022)
    for f in(.25,.75):zz=z0+(z1-z0)*f;viga(bm_t(),(u-a[0]*(larg/2+.1)+du*.12,v-a[1]*(larg/2+.1)+dv*.12,zz),(u+a[0]*(larg/2+.1)+du*.12,v+a[1]*(larg/2+.1)+dv*.12,zz+RT.uniform(-.04,.04)),.034)
def toras(u,v,z,n=3,comp=1.1,eixo='v'):
    bt=bm_t();k=0
    for c in range(n,0,-1):
        for i in range(c):
            y=(i-(c-1)/2)*.19;zz=z+.09+k*.165;a,b=((u+y,v-comp/2+RT.uniform(-.06,.06),zz),(u+y,v+comp/2+RT.uniform(-.06,.06),zz)) if eixo=='v' else ((u-comp/2,v+y,zz),(u+comp/2,v+y,zz));p,q=Vector((a[1],a[0],a[2])),Vector((b[1],b[0],b[2]));d=(q-p).normalized();s=d.cross(Vector((0,0,1))).normalized();t=Vector((0,0,1));m=9
            A4=[bt.verts.new(p+s*.088*math.cos(6.283*j/m)+t*.088*math.sin(6.283*j/m)) for j in range(m)];B4=[bt.verts.new(q+s*.082*math.cos(6.283*j/m)+t*.082*math.sin(6.283*j/m)) for j in range(m)];bt.faces.new(A4[::-1]);bt.faces.new(B4);[bt.faces.new((A4[j],A4[(j+1)%m],B4[(j+1)%m],B4[j])) for j in range(m)]
        k+=1
def blocos(u,v,z,n=(3,2,2)):
    """Pilha de pedra lavrada, pronta para a obra."""
    bm=g('et_lavrada',lambda:mat('et_lavrada',(1.50,1.42,1.26),'plaza_stone',.25,varia=.12,musgo=.02,sat=.55,sujo=.45),.012)
    for k in range(n[2]):
        for i in range(n[0]-(k%2)):
            for j in range(n[1]):x,y=v+(i-(n[0]-1-(k%2))/2)*.31+RT.uniform(-.01,.01),u+(j-(n[1]-1)/2)*.23+RT.uniform(-.01,.01);caixa(bm,x-.145,x+.145,y-.105,y+.105,z+k*.165,z+k*.165+.155,.008)
def caixote(u,v,z,e=.30):
    bm=bm_m();caixa(bm,v-e/2,v+e/2,u-e/2,u+e/2,z,z+e*.9,.006)
    for zz in(.06,.78):caixa(bm_t(),v-e/2-.015,v+e/2+.015,u-e/2-.015,u+e/2+.015,z+e*zz,z+e*(zz+.10),.003)
def barril(u,v,z,e=1.0):
    bm=bm_m();cil(bm,v,u,z,z+.20*e,.115*e,.145*e,12);cil(bm,v,u,z+.20*e,z+.40*e,.145*e,.115*e,12);f=g('ferro',m_ferro,.01)
    for zz in(.07,.32):anel(f,v,u,z+zz*e,z+(zz+.035)*e,.10*e,.147*e,12,jit=.001,g=0)
def lona(u,v,z,du,dv,larg=1.3,comp=1.5,alt=.95):
    """Barraca de lona crua: duas águas, varas e estacas."""
    bm=g('et_lona',lambda:mat('et_lona',(.52,.44,.30),None,varia=.10,relevo=.5,sujo=.55,rug=.98),0);a=(-dv,du);P=lambda x,y,zz:Vector((v+a[1]*x+dv*y,u+a[0]*x+du*y,z+zz));q=9
    for s in(-1,1):
        G=[]
        for i in range(q+1):
            t=i/q;lin=[]
            for j in range(q+1):
                r=j/q;x=s*larg/2*r;zz=alt*(1-r)**.92-.05*math.sin(math.pi*t)*(1-r)-.05*math.sin(math.pi*r)+.012*math.sin(9*t+5*r);lin.append(bm.verts.new(P(x,-comp/2+comp*t,max(.02,zz))))
            G.append(lin)
        for i in range(q):
            for j in range(q):bm.faces.new((G[i][j],G[i][j+1],G[i+1][j+1],G[i+1][j]))
    fu_=[bm.verts.new(P(x,-comp/2+.02,zz)) for x,zz in((-larg/2,.02),(larg/2,.02),(0,alt-.03))];bm.faces.new(fu_)
    for y in(-comp/2,comp/2):p=P(0,y,0);viga(bm_t(),(p.y,p.x,z-.02),(p.y,p.x,z+alt+.14),.022)
def carrinho(u,v,z):
    bm=bm_m();caixa(bm,v-.34,v+.30,u-.20,u+.20,z+.20,z+.26,.004)
    for s in(-1,1):caixa(bm,v-.34,v+.30,u+s*.20-.02,u+s*.20+.02,z+.20,z+.42,.004);viga(bm_t(),(u+s*.16,v+.28,z+.24),(u+s*.16,v+.78,z+.16),.02)
    for s in(-1,1):
        n=12;c=(v-.10,u+s*.25,z+.17);[viga(bm_t(),(c[1],c[0]+.17*math.cos(6.283*i/n),c[2]+.17*math.sin(6.283*i/n)),(c[1],c[0]+.17*math.cos(6.283*(i+1)/n),c[2]+.17*math.sin(6.283*(i+1)/n)),.020) for i in range(n)]
    for i in range(5):bloco_solto(bm_p(),u+RT.uniform(-.10,.10),v-.05+RT.uniform(-.18,.18),z+.25,.20,.15,.12)
def grua(u,v,z,alt=2.6,du=0,dv=1):
    """Guindaste de madeira: mastro, lança, tirantes, corda e pedra içada."""
    bt=bm_t();viga(bt,(u,v,z-.1),(u,v,z+alt),.07)
    for a in(0,1.57,3.14,4.71):viga(bt,(u+.55*math.cos(a+.6),v+.55*math.sin(a+.6),z-.02),(u,v,z+alt*.42),.04)
    p=(u+du*1.35,v+dv*1.35,z+alt+.55);viga(bt,(u-du*.6,v-dv*.6,z+alt-.32),p,.052);viga(bm_m(),(u,v,z+alt+.05),(u,v,z+alt+.40),.05)
    co=g('corda',lambda:mat('corda',(.42,.33,.20),None,varia=.05,relevo=0,sujo=.2),0);viga(co,p,(p[0],p[1],z+1.15),.011);viga(co,(u,v,z+alt+.40),(p[0],p[1],p[2]),.010);b=g('et_lavrada',lambda:mat('et_lavrada',(1.50,1.42,1.26),'plaza_stone',.25,varia=.12,musgo=.02,sat=.55,sujo=.45),.012);caixa(b,p[1]-.16,p[1]+.16,p[0]-.13,p[0]+.13,z+.92,z+1.12,.01)
def hera(u,v,z,du,dv,larg,alt,n):
    """Trepadeira: figuras de folhagem coladas à face, descendo do alto."""
    a=(-dv,du)
    for i in range(n):x=RT.uniform(-larg/2,larg/2);zz=z-alt*RT.random()**1.4;pintura(RT.choice(['terrain_bank_bush','terrain_arbustos_baixos','terrain_samambaias','terrain_tapete_musgo']),u+a[0]*x+du*.10,v+a[1]*x+dv*.10,0,RT.uniform(20,36),RT.random()<.5,.35,z=zz,frente=.12)
def rachadura(u,v,du,dv,z0,z1,x=0,larg=.05):
    """Fenda em zigue-zague na face de um muro."""
    bm=g('et_fenda',m_escuro,0);a=(-dv,du);y=.055;p=[];zz=z1;xx=x
    while zz>z0:p.append((xx,zz,larg*(.35+.65*(zz-z0)/(z1-z0))));zz-=RT.uniform(.10,.20);xx+=RT.uniform(-.13,.13)
    q=lambda xx,zz:Vector((v+a[1]*xx+dv*y,u+a[0]*xx+du*y,zz))
    for (x0,za,w0),(x1,zb,w1) in zip(p,p[1:]):bm.faces.new([bm.verts.new(q(*k)) for k in((x0-w0,za),(x0+w0,za),(x1+w1,zb),(x1-w1,zb))])
def livre_chao(u,v,folga=.35,rua=.95):
    """Altura do piso se o ponto está livre: fora de lote, de rua, de escada, de água e de espaço decorativo já feito."""
    s=solto(u,v)
    if not s or s[1]<.35:return None
    h=s[0]
    if lote_em(u,v,h,folga) or rua_dist(u,v,h)<rua:return None
    if any(-.4<(u-e['u'])*e['du']+(v-e['v'])*e['dv']<e['corr']+.5 and abs((v-e['v'])*e['du']-(u-e['u'])*e['dv'])<e['larg']/2+.3 for e in ESC):return None
    if h==A['rei'] and no_adro(u,v,.35) or h==A['praca'] and no_patio(u,v,.45):return None
    if max(abs(u-cu0),abs(v-cv0))<3.2 and h==A['rei'] or math.hypot(u-fu,v-fv)<2.4 and h==A['praca']:return None
    return Z(h)
if ETAPA<2:
    # miolo exposto das muralhas: terra e pedra miúda até a altura que sobrou
    pas=.34
    for lado in(0,1):
        t=-30.0;ate_=MU-.4
        while t<ate_:
            c=t+pas/2;u,v=((MU,c) if lado==0 else (c,MV));L_=limite(u-.2 if lado==0 else u,v if lado==0 else v-.2);t+=pas
            if L_ is None or lado==0 and abs(c-pg['v'])<GL+2.3 or any(abs((u if lado else MU)-q[0])<q[2]+.1 and abs((v if lado==0 else MV)-q[1])<q[2]+.1 for q in TORRES):continue
            for y0,y1 in((-.30,-.02),(-.62,-.30),(-.96,-.62),(-ESP,-.96)):
                zt_=min(L_-.10,ZT-.02)-RT.uniform(0,.22)*K-(.10*K if y0>-.4 else 0)
                x0,x1=c-pas/2,c+pas/2
                if lado==0:caixa(bm_e(),x0,x1,MU+y0,MU+y1,ZB,zt_,.02)
                else:caixa(bm_e(),MV+y0,MV+y1,x0,x1,ZB,zt_,.02)
    for q in TORRES:
        r=q[2]-.2;n=6
        for i in range(n):
            for j in range(n):
                u,v=q[0]-r+2*r*(i+.5)/n,q[1]-r+2*r*(j+.5)/n;zt_=min(limite(u,v)-.12-RT.uniform(0,.25)*K,Z(q[3])-.02);caixa(bm_e(),v-r/n-.01,v+r/n+.01,u-r/n-.01,u+r/n+.01,ZB,zt_,.02)
    zr=Z(A['rio'])
    for c,w,d in BR_U:
        if ETAPA==0:
            entulho(MU+1.1,c,zr+.05,1.0+w*.35,int(30+w*14),.75);entulho(MU-ESP-.55,c+.3,0,.55+w*.18,int(16+w*6),.38);hera(MU+.1,c+w*1.25,resta(c+w*1.25,BR_U,1)-.1,1,0,1.6,1.6,7)
        elif d>.5:palicada(MU-1.12,c-w*.95,MU-1.12,c+w*.95,-.05,1.25);andaime(MU+.12,c,zr+.1,ZT-.2,1,0,min(3.2,w*1.6))
    for c,w,d in BR_V:
        if c<-20 and ETAPA:continue
        if ETAPA==0:
            entulho(c,MV+1.1,zr+.05,1.0+w*.35,int(30+w*14),.75);entulho(c+.2,MV-ESP-.55,0,.55+w*.18,int(16+w*6),.38);hera(c+w*1.25,MV+.1,resta(c+w*1.25,BR_V,2)-.1,0,1,1.6,1.6,7)
        elif d>.5:palicada(c-w*.95,MV-1.12,c+w*.95,MV-1.12,-.05,1.25);andaime(c,MV+.12,zr+.1,ZT-.2,0,1,min(3.2,w*1.6))
    if ETAPA==0:
        # brecha grande fechada às pressas com toras; portão barrado
        palicada(MU-1.15,14.0,MU-1.1,16.4,-.05,1.15);palicada(3.9,MV-1.15,6.0,MV-1.1,-.05,1.15)
        for i in range(6):     # laje do portão desabada: entulho em cima do vão
            for j in range(8):u,v=MU-1.9+1.7*(i+.5)/6,pg['v']-GL+2*GL*(j+.5)/8;caixa(bm_e(),v-GL/8-.01,v+GL/8+.01,u-.15,u+.15,Z(58),Z(88)-RT.uniform(0,.35),.02)
        entulho(MU-1.0,pg['v']+.3,Z(84),.8,22,.3)
        if not PORTAO:palicada(MU-.2,pg['v']+.05,MU-.2,pg['v']+.95,-.05,1.55)
        for c in(-6.2,-17.2,3.6,13.0,19.0):rachadura(MU+.02,c,1,0,zr+.3+RT.uniform(0,.8),limite(MU,c)-.15,0,.055)
        for c in(18.8,10.6,1.6,-5.0,-10.4,-17.5):rachadura(c,MV+.02,0,1,zr+.3+RT.uniform(0,.8),limite(c,MV)-.15,0,.055)
        for q in TORRES[:1]+TORRES[3:]:rachadura(q[0]+q[2]+.05,q[1]+.2,1,0,zr+.4,limite(q[0]+q[2],q[1])-.2,0,.05);rachadura(q[0]-.2,q[1]+q[2]+.05,0,1,zr+.6,limite(q[0],q[1]+q[2])-.2,0,.05)
        for q in TORRES:entulho(q[0]+q[2]+.7,q[1]+(1.6 if abs(q[1]-pg['v'])>4 else 2.1*(1 if q[1]>pg['v'] else -1)),zr+.05,.85,24,.5)
        escora(MU+.05,9.0,zr,zr+2.4,1,0,1.0);escora(MU+.05,18.4,zr,zr+2.5,1,0,1.0);escora(9.0,MV+.05,zr,zr+2.4,0,1,1.0);escora(-9.8,MV+.05,zr,zr+2.3,0,1,1.0)
        # patamares: rachaduras e entulho ao pé, telas de madeira nos rombos
        for u,v,du,dv,h0,h1 in((4.5,-.9+3.0,1,0,-20,108),(4.5,-4.7,1,0,-20,108),(-9.6,-16.2,1,0,118,226),(-9.6,-13.0,1,0,118,226),(-17.0,-8.1,0,1,118,226),(-14.4,-8.1,0,1,118,226),(-2.0,4.5,0,1,52,108),(2.0,4.5,0,1,52,108),(-15.0,9.0,0,1,76,108),(-11.0,14.5,0,1,3,68),(-6.5,14.5,0,1,3,45),(0,14.5,0,1,3,45),(4.5,10.8,1,0,3,45),(8.0,-7.6,0,1,-20,68),(12.0,-13.0,1,0,3,68)):
            rachadura(u,v,du,dv,Z(h0),Z(h1),RT.uniform(-.4,.4),.05)
            if h0>0:entulho(u+du*.62,v+dv*.62,Z(h0-4),.42,12,.24)
        remendo(-9.6,-14.7,Z(128),Z(196),1,0,1.5);remendo(-16.0,-8.1,Z(120),Z(186),0,1,1.3);escora(-9.55,-11.9+.2,Z(116),Z(205),1,0,.0+.8);escora(1.0,4.52,Z(48),Z(100),0,1,.9);remendo(-7.9,14.5,Z(2),Z(40),0,1,1.4)
    else:
        # torres ainda em obra: andaimes e grua; muros refeitos com remendo de tábua
        for q in TORRES:
            if q[4]>.6:andaime(q[0]+q[2]+.05,q[1],zr+.1,Z(62),1,0,1.9);andaime(q[0],q[1]+q[2]+.05,zr+.1,Z(62),0,1,1.9,escada_=False)
        grua(MU-2.2,-14.6,0,2.7,1,0);grua(-20.6+1.2,MV-2.4,0,2.7,0,1)
        andaime(-9.55,-14.9,Z(116),Z(222),1,0,2.9);andaime(-16.2,-8.05,Z(116),Z(222),0,1,2.6);andaime(1.6,4.55,Z(48),Z(104),0,1,2.2);andaime(4.55,3.0-.9,Z(-20),Z(104),1,0,1.0,.5,False)
        remendo(-7.9,14.5,Z(2),Z(40),0,1,1.3);remendo(-14.6,9.0,Z(76),Z(106),0,1,1.3)
    # canteiros de obra e acampamento, só em chão livre
    def poe(u,v,f,folga=.5,rua=.95):
        z=livre_chao(u,v,folga,rua)
        if z is None:print('sem lugar',u,v,flush=True);return
        f(z)
    if ETAPA==0:
        # o povo que chegou: barracas em volta do antigo largo do fundador, com fogueira
        poe(-2.9,-5.0,lambda z:lona(-2.9,-5.0,z,.7,.7));poe(-.9,-5.1,lambda z:lona(-.9,-5.1,z,-.1,1,1.2,1.4,.88));poe(-3.1,-3.0,lambda z:lona(-3.1,-3.0,z,1,.1,1.15,1.35,.85))
        poe(-1.5,-3.4,lambda z:[caixa(bm_t(),-3.4+.26*math.cos(a)-.05,-3.4+.26*math.cos(a)+.05,-1.5+.26*math.sin(a)-.05,-1.5+.26*math.sin(a)+.05,z-.02,z+.09,.02) for a in(0,.9,1.8,2.7,3.6,4.5,5.4)]+[viga(bm_t(),(-1.5+.2*math.cos(a),-3.4+.2*math.sin(a),z),(-1.5,-3.4,z+.24),.03) for a in(.3,1.6,2.9,4.2,5.4)],.2,.6)
        poe(-.4,-3.2,lambda z:(barril(-.4,-3.2,z),barril(-.15,-3.45,z,.9),caixote(-.35,-2.85,z)),.2,.6);poe(-1.9,-2.2,lambda z:carrinho(-1.9,-2.2,z),.2,.6)
        for u,v in((-12.4,4.4),(-15.2,5.9),(15.6,-.4),(14.7,.7),(13.6,10.2),(13.4,11.9),(17.4,-5.4),(17.2,-7.0),(8.2,-16.2),(9.6,-15.2),(6.8,-15.4),(-10.8,-17.0),(-18.8,-10.4),(1.6,-2.0),(-7.0,3.2),(-8.0,-15.0),(-1.2,-17.1),(-3.9,17.5),(3.4,1.5),(-19.6,-5.0),(-10.4,2.8),(-10.6,6.5),(-14.2,-9.4),(-10.6,-14.9)):
            poe(u,v,lambda z:entulho(u,v,z,RT.uniform(.5,.95),RT.randrange(14,26),RT.uniform(.22,.42)),.25,.85)
        for u,v,ei in((-13.6,3.6,'u'),(14.4,-1.6,'v'),(3.2,3.2,'u')):poe(u,v,lambda z:toras(u,v,z,2,1.0,ei),.2,.8)
        # colunas caídas onde ficarão os espaços nobres
        for u,v,a in((13.2,9.4,.4),(8.9,-16.9,1.9),(15.9,.9,2.6),(-1.2,-16.0,.9)):
            z=livre_chao(u,v,.1,.6)
            if z is not None:
                for k in range(3):
                    cu_,cv_=u+math.cos(a)*k*.46,v+math.sin(a)*k*.46;p=Vector((cv_,cu_,z+.12));d=Vector((math.sin(a+RT.uniform(-.2,.2)),math.cos(a),0)).normalized();s=d.cross(Vector((0,0,1)));bm=bm_p();m=12
                    A4=[bm.verts.new(p-d*.19+s*.15*math.cos(6.283*j/m)+Vector((0,0,.15*math.sin(6.283*j/m)))) for j in range(m)];B4=[bm.verts.new(p+d*.19+s*.145*math.cos(6.283*j/m)+Vector((0,0,.145*math.sin(6.283*j/m)))) for j in range(m)];bm.faces.new(A4[::-1]);bm.faces.new(B4);[bm.faces.new((A4[j],A4[(j+1)%m],B4[(j+1)%m],B4[j])) for j in range(m)]
        # fonte seca: limo no fundo, taça tombada ao lado
        cil(g('et_limo',lambda:mat('et_limo',(.10,.115,.05),None,varia=.2,relevo=.8,sujo=.4),0),fv,fu,Z(A['praca'])+.05,Z(A['praca'])+.16,fr-.24,fr-.24,40);entulho(fu+1.25,fv+1.0,Z(A['praca'])+.05,.55,14,.24)
    else:
        for u,v,f in((-1.9,-3.9,'b'),(-.6,-3.0,'t'),(-3.1,-4.9,'c'),(-12.6,4.4,'t'),(15.4,-.3,'b'),(14.2,.9,'c'),(17.2,-6.4,'t'),(8.3,-15.9,'b'),(9.7,-15.0,'t'),(-10.8,-17.0,'b'),(-18.8,-10.4,'t'),(-7.0,3.2,'b'),(1.7,-2.0,'b'),(3.3,1.5,'t')):
            poe(u,v,lambda z:(blocos(u,v,z,(3,2,3)),blocos(u+.62,v+.30,z,(2,1,1))) if f=='b' else toras(u,v,z,3,1.15,'v') if f=='t' else (carrinho(u,v,z),caixote(u+.6,v-.2,z)),.2,.75)
        poe(-2.6,-2.7,lambda z:lona(-2.6,-2.7,z,.7,.7,1.3,1.5),.2,.6)
    # mato: denso no abandono, resto de beira na reconstrução
    k=0;pos=[]
    for _ in range(9000):
        if k>=(560 if ETAPA==0 else 120):break
        u,v=RT.uniform(-20.3,MU-1.4),RT.uniform(-18.4,MV-1.4);z=livre_chao(u,v,.12,.50)
        if z is None or any(math.hypot(u-a,v-b)<.42 for a,b in pos[-240:]):continue
        if ruido(u,v,.35,33)<(-.18 if ETAPA==0 else .02):continue
        pos.append((u,v));k+=1;pintura(RT.choice(MATO[:5] if ETAPA==0 else MATO),u,v,0,RT.uniform(24,46),RT.random()<.5,.24,z=z)
    if ETAPA==0:
        for u,v,du,dv,z,l_,a_,n in((-9.6,-15.4,1,0,Z(228),4.5,2.2,16),(-16.4,-8.1,0,1,Z(228),4.5,2.0,16),(4.5,-5.0,1,0,Z(108),4.6,1.8,14),(4.5,3.2,1,0,Z(108),1.6,1.6,7),(-1.0,4.5,0,1,Z(108),5.5,1.2,15),(-15.0,9.0,0,1,Z(108),5.0,.8,10),(-12.5,14.5,0,1,Z(68),4.5,1.4,12),(-1.0,14.5,0,1,Z(46),5.0,1.0,10),(4.5,9.5,1,0,Z(46),4.0,1.0,9),(8.2,-7.6,0,1,Z(68),4.0,1.8,10),(MU+.5+1.15,-14.9,1,0,Z(40),2.0,2.4,8),(MU+.45+1.35,MV+.45,1,0,Z(40),2.2,2.4,9),(MU+.45,MV+1.8,0,1,Z(40),2.2,2.4,9)):hera(u,v,z,du,dv,l_,a_,n)

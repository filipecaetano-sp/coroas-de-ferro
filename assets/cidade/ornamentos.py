# Ornamentos e espaços decorativos permanentes (executado por cenas.py). Dentro de decor(k) ficam as peças altas,
# que o jogo desenha na mesma ordem de profundidade das construções; o que é rente ao chão fica na pintura.
DD={d['nome']:d for d in P['decor']}
FL=['terrain_bank_bush','terrain_flores_vermelhas','terrain_arbustos_baixos','terrain_flores_brancas','terrain_urze']
def canteiro(u,v,w,d,h,plantas=FL,esc=30,z=None):
    z=Z(h) if z is None else z;guia2=g('borda',m_borda,.02)
    for x0,x1,y0,y1 in((-d/2,d/2,-w/2,-w/2+.12),(-d/2,d/2,w/2-.12,w/2),(-d/2,-d/2+.12,-w/2,w/2),(d/2-.12,d/2,-w/2,w/2)):caixa(guia2,v+x0,v+x1,u+y0,u+y1,z-.05,z+.2,.006)
    caixa(g('grama',m_gr,0),v-d/2+.1,v+d/2-.1,u-w/2+.1,u+w/2-.1,z-.05,z+.13);nu,nv=max(1,round(w/.42)),max(1,round(d/.42))
    for i in range(nu):
        for j in range(nv):pintura(plantas[(i+j*2)%len(plantas)],u-w/2+w*(i+.5)/nu+R.uniform(-.06,.06),v-d/2+d*(j+.5)/nv+R.uniform(-.06,.06),h,esc*R.uniform(.85,1.2),R.random()<.5,.18,z=z+.1)
def flores_anel(u,v,r,h,a0=0,a1=360,esc=26,passo=.36,ps=FL):
    n=max(1,int(math.radians(a1-a0)*r/passo))
    for i in sorted(range(n),key=lambda i:math.sin(math.radians(a0+(a1-a0)*(i+.5)/n))+math.cos(math.radians(a0+(a1-a0)*(i+.5)/n))):t=math.radians(a0+(a1-a0)*(i+.5)/n);pintura(ps[i%len(ps)],u+r*math.cos(t),v+r*math.sin(t),h,esc*R.uniform(.85,1.2),R.random()<.5,.18,z=Z(h)+.08)
def rosacea(u,v,h,r,centro=0):
    """Piso circular: anéis de pedra alternados."""
    z=Z(h);k=0;q=r
    while q>centro+.12:
        w=.20 if k%3==0 else .42;w=min(w,q-centro);n=max(6,round(2*math.pi*q/(.42 if k%3==0 else .62)));anel(g('borda',m_borda,.02) if k%3==0 else g('laje' if k%3==1 else 'laje2',m_clara if k%3==1 else m_media,.022),v,u,z-.1,z+.035+(.012 if k%3==0 else 0),max(.02,q-w+.012),q,n,ang0=k*.21,ang1=2*math.pi+k*.21,jit=.004);q-=w;k+=1
def coluna(u,v,z,alt=1.9,r=.13,quebra=False):
    bm=g('borda',m_borda,.018);x,y=v,u;caixa(bm,x-r*1.7,x+r*1.7,y-r*1.7,y+r*1.7,z-.05,z+.14,.004);cil(bm,x,y,z+.14,z+.22,r*1.5,r*1.25,16)
    n=18;T=5;an=[]
    for t in range(T+1):
        rr=r*(1-.16*t/T);zz=z+.22+(alt-.42)*t/T;an.append([bm.verts.new((x+rr*(1 if i%2 else .88)*math.cos(2*math.pi*i/n),y+rr*(1 if i%2 else .88)*math.sin(2*math.pi*i/n),zz+(R.uniform(-.09,.09) if quebra and t==T else 0))) for i in range(n)])
    for a,b in zip(an,an[1:]):[bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i])) for i in range(n)]
    bm.faces.new(an[-1])
    if not quebra:cil(bm,x,y,z+alt-.20,z+alt-.10,r*.9,r*1.45,16);caixa(bm,x-r*1.6,x+r*1.6,y-r*1.6,y+r*1.6,z+alt-.10,z+alt,.003)
def pedestal(u,v,z,r0=.62,alt=1.3,degraus=2):
    bm=g('borda',m_borda,.018);x,y=v,u;zz=z-.04
    for k in range(degraus):q=r0+.20*(degraus-k);caixa(bm,x-q,x+q,y-q,y+q,zz,zz+.15,.004);zz+=.145
    for q,a,b in((r0+.10,0,.12),(r0+.03,.12,.20),(r0-.06,.20,alt-.24),(r0+.02,alt-.24,alt-.17),(r0+.12,alt-.17,alt-.05),(r0+.05,alt-.05,alt)):caixa(bm,x-q,x+q,y-q,y+q,zz+a,zz+b,.003)
    # almofadas e filete dourado nas duas faces visíveis
    q=r0-.06
    for (du,dv) in((1,0),(0,1)):
        with local(g('laje',m_clara,.012),u+du*q,v+dv*q,du,dv) as b2:caixa(b2,-q+.10,q-.10,-.02,.025,zz+.30,zz+alt-.34,.002)
        with local(g('ouro',m_ouro,.004),u+du*q,v+dv*q,du,dv) as b2:
            c=zz+.30+(alt-.64)/2;[caixa(b2,a,b,.02,.045,c+e_,c+f,.0) for a,b,e_,f in((-.15,.15,-.05,.0),(-.15,-.08,.0,.12),(-.035,.035,.0,.16),(.08,.15,.0,.12))]
    return zz+alt
BRONZE=(.300,.235,.118);PEDRA=(.255,.235,.170)
def figura(i,u,v,z,w,cor=BRONZE,esp=False,pe=.03):pintura(i,u,v,0,w,esp,pe,z=z,cor=cor,cinza=True,luz=1.0)
def banco(u,v,z,du,dv,l=1.0):
    with local(g('borda',m_borda,.018),u,v,du,dv) as bm:
        for s in(-1,1):caixa(bm,s*(l/2-.14)-.07,s*(l/2-.14)+.07,-.13,.13,z,z+.20,.004)
        caixa(bm,-l/2,l/2,-.17,.17,z+.20,z+.28,.004)
def urna(u,v,z,e=1,planta='terrain_flores_vermelhas'):
    bm=g('borda',m_borda,.014);x,y=v,u;caixa(bm,x-.17*e,x+.17*e,y-.17*e,y+.17*e,z,z+.22*e,.003);cil(bm,x,y,z+.22*e,z+.30*e,.07*e,.06*e,10);cil(bm,x,y,z+.30*e,z+.52*e,.09*e,.21*e,14);anel(bm,x,y,z+.50*e,z+.56*e,.17*e,.24*e,12,jit=.001,g=0);pintura(planta,u,v,0,24*e,R.random()<.5,.2,z=z+.54*e)
def solo(nome,d,cor,folga=.05,pas=.2):
    a,b=d['du']/2-folga,d['dv']/2-folga;chapa(nome,[(d['u']-a,d['v']-b),(d['u']+a,d['v']-b),(d['u']+a,d['v']+b),(d['u']-a,d['v']+b)],Z(d['h'])+.012,MC,cor,pas)
# ---------- jardins do rei e da rainha ----------
def jardim(nome,eixo,d):
    u,v,h=d['u'],d['v'],d['h'];z=Z(h);a,b=d['du']/2-.12,d['dv']/2-.12;solo('jd'+eixo,d,lambda p,q:(-.2,0,0))
    for q in((-a,-b,a,-b),(a,-b,a,b),(a,b,-a,b),(-a,b,-a,-b)):sebe3(u+q[0],v+q[1],u+q[2],v+q[3],z,.26,.26)
    anel(g('borda',m_borda,.02),v,u,z-.02,z+.10,.30,.46,16);urna(u,v,z+.05,1.15,'terrain_flores_brancas')
    for k in(-.62,-.36,.36,.62):
        p,q=(u,v+k*2*b*.78) if eixo!='u' else (u+k*2*a*.78,v)
        for s in(-.24,.24):pintura(FL[int(abs(k*10))%5],p+(s if eixo!='u' else 0),q+(0 if eixo!='u' else s),h,24*R.uniform(.9,1.2),R.random()<.5,.2,z=z+.03)
    with decor(d['id']):
        for s in(-1,1):topiaria(*((u,v+s*(b-.30)) if eixo!='u' else (u+s*(a-.30),v)),z,.30,1.25)
jardim('Jardim da Rainha','v',DD['Jardim da Rainha']);gasta(lambda:jardim('Jardim do Rei','u',dict(id=2,u=-11.6,v=-17.3,du=3.4,dv=1.7,h=A['rei'])))
with novo(703):jardim('Jardim do Rei','r',DD['Jardim do Rei'])
canteiro(-10.25,-14.6,.7,2.3,A['rei'],FL,28);canteiro(-16.4,-8.75,2.6,.7,A['rei'],FL,28)
# ---------- fonte real ----------
d=DD['Fonte Real'];z=Z(d['h'])
for a0,a1 in((22,68),(112,158),(202,248),(292,338)):flores_anel(fu,fv,fr+1.32,d['h'],a0,a1,22,.34)
with decor(d['id']):
    for a_,b_ in((-1,1),(1,-1)):topiaria(fu+a_*2.05,fv+b_*2.25,z,.34,.72,'esfera')
for a_,b_ in((-1,1),(1,-1)):anel(g('borda',m_borda,.02),fv+b_*2.25,fu+a_*2.05,z-.02,z+.12,.32,.48,14)
# ---------- mirante da cachoeira ----------
d=DD['Mirante da Cachoeira'];u,v,h=d['u'],d['v'],d['h'];z=Z(h);rosacea(u,v,h,1.22);banco(u-.35,v+.98,z+.03,0,-1,1.0);banco(u+1.02,v-.1,z+.03,-1,0,.9)
with decor(d['id']):
    for a_ in(-1.28,1.28):
        for b_ in(-1.08,.05):coluna(u+a_,v+b_,z,1.55,.10)
    bm=g('madeira2',lambda:madeira('madeira2',(.21,.135,.07)),.006)
    for a_ in(-1.28,1.28):caixa(bm,v-1.35,v+.32,u+a_-.05,u+a_+.05,z+1.55,z+1.66,.004)
    for k in range(6):b_=-1.25+k*.29;caixa(bm,v+b_-.035,v+b_+.035,u-1.52,u+1.52,z+1.66,z+1.75,.004)
    for k in range(9):pintura(['terrain_bank_bush','terrain_urze','terrain_sub_bosque'][k%3],u-1.35+k*.33,v-1.1+(k*7%5)*.27,0,24*R.uniform(.85,1.2),R.random()<.5,.3,z=z+1.70)
# ---------- praça do rei fundador ----------
d=DD['Praça do Rei Fundador'];u,v,h=d['u'],d['v'],d['h'];z=Z(h);rosacea(u,v,h,2.02,1.1)
for k in range(3):cil(g('borda',m_borda,.02),v,u,z-.05,z+.13*(k+1),1.30-.20*k,1.30-.20*k,32)
with decor(d['id']):
    t=pedestal(u,v,z+.37,.50,1.35,1);figura('hero_governor',u,v,t-.02,66,BRONZE,False,.0)
    for a0,a1 in((15,75),(105,165),(195,255),(285,345)):flores_anel(u,v,1.60,h,a0,a1,22,.32)
# ---------- pátio de treino ----------
d=DD['Pátio de Treino'];u,v,h=d['u'],d['v'],d['h'];z=Z(h);a,b=d['du']/2,d['dv']/2;solo('areia',d,lambda p,q:(1.0+.3*ruido(p,q,.8,3),0,0));mw=lambda:madeira('madeira2',(.21,.135,.07))
def cerca(u0,v0,u1,v1,z,alt=.42):
    l=math.hypot(u1-u0,v1-v0);n=max(1,round(l/.8));bm=g('madeira2',mw,.006);dx,dy=(v1-v0)/l,(u1-u0)/l
    for i in range(n+1):t=i/n;cil(bm,v0+(v1-v0)*t,u0+(u1-u0)*t,z-.05,z+alt+R.uniform(-.02,.05),.045,.036,7)
    for i in range(n):
        p,q=(u0+(u1-u0)*i/n,v0+(v1-v0)*i/n),(u0+(u1-u0)*(i+1)/n,v0+(v1-v0)*(i+1)/n)
        for f in(.45,.85):
            w=.022;zz=z+alt*f;A4=[bm.verts.new((p[1]-dy*s*w,p[0]+dx*s*w,zz+o*.035+R.uniform(-.01,.01))) for s,o in((-1,-1),(1,-1),(1,1),(-1,1))];B4=[bm.verts.new((q[1]-dy*s*w,q[0]+dx*s*w,zz+o*.035+R.uniform(-.01,.01))) for s,o in((-1,-1),(1,-1),(1,1),(-1,1))];[bm.faces.new((A4[e],A4[(e+1)%4],B4[(e+1)%4],B4[e])) for e in range(4)]
a-=.15;b-=.15;cerca(u-a,v-b,u+a,v-b,z);cerca(u-a,v-b,u-a,v-.7,z);cerca(u-a,v+.7,u-a,v+b,z);cerca(u-a,v+b,u+a,v+b,z,.36);cerca(u+a,v-b,u+a,v+b,z,.36)
with decor(d['id']):
    bm=g('madeira2',mw,.006);pal=g('palha',lambda:mat('palha',(.42,.31,.14),None,varia=.2,relevo=.8,sujo=.4),.01)
    def alvo(p,q):
        for s in(-1,1):cil(bm,q+s*.22,p-.10,z,z+.80,.028,.022,6)
        cil(bm,q,p-.38,z,z+.74,.026,.02,6)
        for k,(r_,m_n,c_) in enumerate(((.34,'palha',None),(.28,'alvo1',(.62,.58,.50)),(.20,'alvo2',(.42,.05,.04)),(.11,'alvo3',(.62,.58,.50)),(.05,'alvo4',(.42,.05,.04)))):
            b2=pal if k==0 else g(m_n,lambda c_=c_,m_n=m_n:mat(m_n,c_,None,varia=.05,relevo=.1,sujo=.1),0);n=20;y0=p-(.12 if k==0 else .0)+.004*k;y1=p+.004*(k+1);A4=[b2.verts.new((q+r_*math.cos(2*math.pi*i/n),y0,z+.62+r_*math.sin(2*math.pi*i/n))) for i in range(n)];B4=[b2.verts.new((q+r_*math.cos(2*math.pi*i/n),y1,z+.62+r_*math.sin(2*math.pi*i/n))) for i in range(n)];b2.faces.new(B4);[b2.faces.new((A4[i],A4[(i+1)%n],B4[(i+1)%n],B4[i])) for i in range(n)]
    for q in(-1.45,-.35,.75):alvo(u-a+.55,v+q+.3)
    def boneco(p,q):
        cil(bm,q,p,z,z+1.0,.04,.035,7);caixa(bm,q-.30,q+.30,p-.03,p+.03,z+.66,z+.73,.004);cil(pal,q,p,z+.36,z+.80,.11,.14,10);cil(pal,q,p,z+.86,z+1.06,.09,.075,10);caixa(g('escudo',lambda:mat('escudo',(.24,.025,.02),None,varia=.05,relevo=.2,sujo=.3),.01),q+.16,q+.34,p+.05,p+.09,z+.52,z+.80,.004)
    for p,q in((.55,-1.35),(1.55,-.45),(1.75,-1.65)):boneco(u+p,v+q)
    # armeiro com lanças
    caixa(bm,v+1.15,v+2.0,u-1.55,u-1.49,z+.36,z+.42,.003);caixa(bm,v+1.15,v+2.0,u-1.55,u-1.49,z+.66,z+.71,.003)
    for k in range(5):q=v+1.2+k*.18;cil(bm,q,u-1.46,z,z+1.12,.016,.014,6);cil(g('ferro',m_ferro,.01),q,u-1.46,z+1.12,z+1.27,.03,.004,6)
    for s in(1.17,1.98):cil(bm,v+s,u-1.55,z,z+.78,.035,.03,7)
# ---------- grande carvalho ----------
d=DD['Grande Carvalho'];u,v,h=d['u'],d['v'],d['h'];z=Z(h);solo('carv',d,lambda p,q:(.05+.3*ruido(p,q,.6,3)-.1+.5*max(0,1-math.hypot(p-u,q-v)/1.5),0,0))
anel(g('borda',m_borda,.02),v,u,z-.05,z+.12,1.62,1.86,30);[banco(u+1.98*math.cos(t),v+1.98*math.sin(t),z,-math.cos(t),-math.sin(t),.9) for t in(math.radians(0),math.radians(90),math.radians(180))]
flores_anel(u,v,1.40,h,-60,200,24,.36);[pintura('terrain_folhas_secas',u+R.uniform(-1.1,1.1),v+R.uniform(-1.1,1.1),h,R.uniform(22,32),R.random()<.5,.3) for _ in range(9)]
with decor(d['id']):pintura('carvalho',u+.42,v+.42,h,176,False,.012,z=z+.02)
# ---------- memorial dos guerreiros ----------
d=DD['Memorial dos Guerreiros'];u,v,h=d['u'],d['v'],d['h'];z=Z(h);solo('mem',d,lambda p,q:(.0,0,.0));rosacea(u,v+.15,h,1.55,.5)
for k in range(2):caixa(g('borda',m_borda,.02),v-1.55+k*.16,v-1.05-k*.16,u-2.35+k*.16,u+2.35-k*.16,z-.05,z+.12*(k+1),.004)
with decor(d['id']):
    zc=z+.24
    for k in range(6):coluna(u-2.0+k*.80,v-1.30,zc,1.62,.115,quebra=k==5)
    bm=g('borda',m_borda,.018);[caixa(bm,v-1.30-.20,v-1.30+.20,u-2.0+k*.80+.01-.2,u-2.0+(k+1)*.80-.2-.01+(.2 if k==3 else 0),zc+1.62,zc+1.82,.004) for k in range(5) if k<4];caixa(bm,v-1.55,v-1.05,u-2.26,u+1.02,zc+1.82,zc+1.92,.004)
    t=pedestal(u,v+.15,z+.02,.46,1.10,2);figura('infantaria',u,v+.15,t-.03,56,PEDRA,False,.02);topiaria(u-2.3,v+1.1,z,.26,1.05);topiaria(u+2.3,v+1.1,z,.26,1.05)
    braseiro(u+1.15,v+1.25,z+.02,1.0)
for s in(-1,1):caixa(g('laje',m_clara,.02),v+.7,v+.86,u+s*1.55-.30,u+s*1.55+.30,z-.05,z+.52,.008)
for s in(-1,1):canteiro(u+s*1.62,v+1.38,.7,.42,h,FL,22)
# ---------- largo do cavaleiro ----------
d=DD['Largo do Cavaleiro'];u,v,h=d['u'],d['v'],d['h'];z=Z(h);rosacea(u,v,h,2.55,1.0)
anel(g('borda',m_borda,.02),v,u,z-.05,z+.16,1.50,1.62,30);cil(g('grama',m_gr,0),v,u,z-.05,z+.08,1.5,1.5,30)
with decor(d['id']):t=pedestal(u,v,z,.66,1.55,2);figura('cavalaria',u,v,t-.04,104,BRONZE,False,.03);flores_anel(u,v,1.36,h,0,360,24,.34)
# ---------- jardim do espelho ----------
d=DD['Jardim do Espelho'];u,v,h=d['u'],d['v'],d['h'];z=Z(h);solo('esp',d,lambda p,q:(-.15,0,0))
bm=g('borda',m_borda,.02);a,b=.62,1.55
for x0,x1,y0,y1 in((-b-.2,b+.2,-a-.2,-a),(-b-.2,b+.2,a,a+.2),(-b-.2,-b,-a,a),(b,b+.2,-a,a)):
    l_=max(x1-x0,y1-y0);q=max(1,round(l_/.5))
    for i in range(q):
        if x1-x0>y1-y0:caixa(bm,v+x0+(x1-x0)*i/q+.005,v+x0+(x1-x0)*(i+1)/q-.005,u+y0,u+y1,z-.05,z+.20,.005)
        else:caixa(bm,v+x0,v+x1,u+y0+(y1-y0)*i/q+.005,u+y0+(y1-y0)*(i+1)/q-.005,z-.05,z+.20,.005)
caixa(g('agua2',lambda:AG2,0),v-b,v+b,u-a,u+a,z-.02,z+.10)
for q in((-1.2,-2.45,1.2,-2.45),(1.2,-2.45,1.2,2.45),(1.2,2.45,.45,2.45),(-1.2,2.45,-1.2,.6),(-1.2,-.6,-1.2,-2.45)):sebe3(u+q[0],v+q[1],u+q[2],v+q[3],z,.24,.28)
[pintura('terrain_flores_brancas' if k%2 else 'terrain_urze',u+s*.98,v-1.7+k*.42,h,20,k%2,.2) for k in range(9) for s in(-1,1)]
with decor(d['id']):[topiaria(u+a_*.95,v+b_*2.18,z,.24,.95) for a_,b_ in((-1,-1),(1,-1),(1,1))]
# ---------- colunata dos heróis ----------
d=DD['Colunata dos Heróis'];u,v,h=d['u'],d['v'],d['h'];z=Z(h);solo('col',d,lambda p,q:(.1,0,1.0-1.2*max(0,abs(q-v)-1.9)));lajes('laje',[(u-1.25,v-2.4),(u+1.25,v-2.4),(u+1.25,v+2.4),(u-1.25,v+2.4)],0,m_clara,(.5,.7),(.6,.9),margem=0,z=.03,falta=lambda p,q:abs(p-u)<.35 and abs(q-v)>.6 or ruido(p,q,.8,2)>.30)
with decor(d['id']):
    for s in(-1,1):
        for q in(-2.1,-.85,.85,2.1):coluna(u+s*1.0,v+q,z,1.62,.12,quebra=s==1 and q==2.1)
        bm=g('borda',m_borda,.018)
        for q0_,q1_ in((-2.1,-.85),(.85,2.1)):
            if s==1 and q0_>0:continue
            caixa(bm,v+q0_-.18,v+q1_+.18,u+s*1.0-.17,u+s*1.0+.17,z+1.62,z+1.80,.004);caixa(bm,v+q0_-.24,v+q1_+.24,u+s*1.0-.22,u+s*1.0+.22,z+1.80,z+1.88,.004)
[pintura(FL[k%5],u+R.uniform(-.25,.25),v+s*(1.2+k*.3),h,22,k%2,.2) for k in range(4) for s in(-1,1)]
# ---------- jardim de pedra ----------
d=DD['Jardim de Pedra'];u,v,h=d['u'],d['v'],d['h'];z=Z(h);solo('jp',d,lambda p,q:(.55,.45,0));bm=g('areia2',lambda:mat('areia2',(.62,.56,.44),None,varia=.04,relevo=.4,sujo=.3),0)
for k in range(9):caixa(bm,v-.85,v+.85,u-.95+k*.21,u-.95+k*.21+.12,z-.02,z+.045,.006,.2)
rochedo(u-.45,v-.35,z-.15,.42,1.25);rochedo(u+.35,v+.1,z-.12,.30,1.0);rochedo(u-.15,v+.55,z-.1,.20,.8);[pintura(k_,u+a_,v+b_,h,w_,False,.2) for k_,a_,b_,w_ in(('terrain_samambaias',-.95,.6,30),('terrain_tapete_musgo',.1,-.7,28),('terrain_urze',.8,.75,26),('terrain_flores_brancas',.75,-.65,24))]
# ---------- recanto do outono ----------
d=DD['Recanto do Outono'];u,v,h=d['u'],d['v'],d['h'];z=Z(h);solo('out',d,lambda p,q:(.25+.4*ruido(p,q,.8,3),0,0));banco(u-.95,v+.35,z,1,0,.9)
for _ in range(8):pintura('terrain_folhas_secas',u+R.uniform(-1.1,1.1),v+R.uniform(-.95,.95),h,R.uniform(20,30),R.random()<.5,.3)
with decor(d['id']):pintura('ward_nature_4',u+.45,v+.35,h,112,False,.012,z=z+.02)
# ---------- canteiros soltos ----------
canteiro(-6.0,-10.2,.7,1.7,A['praca'],FL,28);canteiro(-7.7,2.95,1.7,.7,A['praca'],FL,28);canteiro(3.75,3.05,.55,.55,A['praca'],FL,26);canteiro(-19.75,.0,.6,1.5,A['oeste'],FL,28)
# ---------- estandartes, pendões e piras ----------
za=Z(A['rei'])
for a,b in((-10.3,-12.6),(-14.1,-8.8)):estandarte(a,b,za,2.9,0,1.15)
for a,b in((-9.1,-4.1),(-5.6,-7.6)):estandarte(a,b,Z(A['praca']),2.5,0,1.0)
for b in(-2.55,2.05):estandarte(3.9,b,Z(A['praca']),2.3,0,.85)
for b in(-2.55,2.05):estandarte(12.3,b,0,2.4,1,.95)
for b in(-16.7,-13.25):pendente(-9.6+.17,b,za-.62,'u',1.0)
for a in(-18.1,-14.7):pendente(a,-8.1+.17,za-.62,'v',1.0)
for s in(-1,1):pendente(MU-.3+1.12+.06,P['portao']['v']+s*(1.35+1.12),Z(104)-.75,'u',1.0)
for (u,v,al,k) in((MU+.45,MV+.45,70,1.0),(MU-.3,P['portao']['v']-2.47,104,.9),(MU-.3,P['portao']['v']+2.47,104,.9),(-7.7,MV+.5,70,.85),(-21.5,MV+.5,70,.85),(MU+.5,10.7,70,.85)):estandarte(u,v,Z(al)+.18,1.9,1,k)
for s in(-1,1):
    e=ESC[0];braseiro(e['u']+e['du']*(e['corr']+.1)-e['dv']*s*(e['larg']/2-.18),e['v']+e['dv']*(e['corr']+.1)+e['du']*s*(e['larg']/2-.18),Z(A['praca'])+.73,1.2);braseiro(e['u']-.085-e['dv']*s*(e['larg']/2-.18),e['v']-.085+e['du']*s*(e['larg']/2-.18),za+.73,1.2)
    e=[q for q in ESC if q['id']=='avenida'][0];braseiro(e['u']-.12,e['v']+s*(e['larg']/2-.18),Z(A['praca'])+.73,1.05);braseiro(e['u']+e['corr']+.1,e['v']+s*(e['larg']/2-.18),.73,1.05)

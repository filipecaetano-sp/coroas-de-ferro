def deco_em(u,v,h,folga=0):
    for d in P['decor']:
        if d['h']==h and abs(u-d['u'])<d['du']/2+folga and abs(v-d['v'])<d['dv']/2+folga:return d
# Composição da cidade (executado por cenario.py).
MU,MV,ESP,PAR=P['muro']['u'],P['muro']['v'],P['muro']['esp'],P['muro']['parapeito']
def abertura(e_id,poly_ed):
    """Intervalos ocupados por escadas numa borda (coordenada local ao longo)."""
    u,v,du,dv,l=poly_ed;out=[]
    for e in ESC:
        if abs((e['u']-u)*du+(e['v']-v)*dv)<.12 and abs(e['du']*du+e['dv']*dv-1)<.02:
            c=(e['u']-u)*(-dv)+(e['v']-v)*du;c=-c if False else c
            # ao longo = perpendicular usada em local(): a=(dir_y,-dir_x) no plano (v,u)
            ax,ay=du,-dv;c=(e['v']-v)*ax+(e['u']-u)*ay
            if abs(c)<l/2+.1:out.append((c-e['larg']/2-.02,c+e['larg']/2+.02))
    return out
# ---------- relevo natural ----------
BACIAS=[[(3.2,-8.7),(11.6,-8.7),(11.6,-1.4),(3.2,-1.4)],[(3.2,.9),(11.6,.9),(11.6,7.2),(10.6,8.2),(3.2,8.2)]]   # avançam por baixo dos muros
def baixo_de(u,v):
    """Altura (px) do chão natural em volta e sob a cidade."""
    fora=max(u-MU,v-MV)
    n=ruido(u,v,.12,3);n2=ruido(u,v,.45,9)
    if any(dentro(p,u,v) for p in BACIAS):return A['lago']-60
    if fora>-.75:  # rio e margem oposta
        d=max(0,fora-.2);margem=4.7+1.1*ruido(u,v,.16,31)
        if d<margem:return A['rio']-26*math.sin(min(1,d/margem)*math.pi)-4
        return A['rio']+min(40,(d-margem)*26)+14*n+9*n2
    # fundo: encostas atrás do castelo e dos dois lados
    e=0
    if u<-20.2:e=max(e,min(1,(-20.2-u)/(6.5 if not -8.2<v<-5.3 else .5))*(150+90*n)+112)
    bacia=-9.7<u<5.2
    if bacia and v<-18.4:
        q=min(1,min(u+9.7,5.2-u)/1.1);f=v+23.3+.5*ruido(u,v,.5,12)
        e=max(e,(A['praca']-34)+(max(0,min(1,-f/.55))*(205+30*n)+max(0,-f-.55)*24)+(1-q)*60 if f<0 else (A['praca']-34)*q+(1-q)*(A['praca']+40))
    elif v<-18.4:e=max(e,min(1,(-18.4-v)/6.0)*(190+90*n)+(70 if u>4.6 else 100))
    if u>12.2 and v<-17:e=max(e,min(1,(-17-v)/4)*(90+40*n)) if v<-17 else e
    if u<-18.7 and v>8.6:e=max(e,72*min(1,(-18.7-u)/1.5)+20*n*min(1,(-18.7-u)/4)) if u<-18.7 else e
    if e:return e+(40*abs(n2)+30*max(0,ruido(u,v,.9,5))+9*ruido(u,v,2.3,15))*min(1,(e-60)/60 if e>60 else 0)
    return 0
def terreiro(u,v,h):
    """Terra batida dos lotes, de contorno irregular (sem moldura)."""
    m=0
    for l in LOTES:
        if l['h']!=h:continue
        a,b=abs(u-l['u']),abs(v-l['v']);q=l['n']/2
        if a>q+.6 or b>q+.6:continue
        d=q-max(a,b,(a+b)*.72)+.30*ruido(u,v,.9,l['id']);m=max(m,min(1,.35+d*1.5))
    return m
def cor_natural(u,v):
    h=baixo_de(u,v);d=.35;s=abs(baixo_de(u+d,v)-h)+abs(baixo_de(u,v+d)-h)
    fora=max(u-MU,v-MV);roc=max(0,min(1,(s-15)/22));ter=.22+.2*ruido(u,v,.2,8)
    if fora>-.75:
        if h<A['rio']+16:ter,roc=.85,.35
        else:
            r=abs(v-P['portao']['v']-.35*math.sin(u*.5));ter=max(ter,1.15-r*.55) if u>MU else ter
        return (ter,roc)
    if -20.2<u<MU and -18.4<v<MV:  # bairro baixo
        k=rua_dist(u,v,0);ter=max(.30+.25*ruido(u,v,.35,2),1.0-k*.60);cal=.86-k*.72+.16*ruido(u,v,.6,12)
        t=terreiro(u,v,0);ter=max(ter,t)
        if deco_em(u,v,0,.1):ter=min(ter,.30)
        return (ter,.0,max(0,cal))
    return (ter,roc)
MC=m_chao('natureza')
chapa('natureza',[(-58,-58),(62,-58),(62,62),(-58,62)],lambda u,v:Z(baixo_de(u,v)),MC,cor_natural,.24)
# água: rio, lagos e fosso
AG=m_agua('agua',(.010,.030,.030),(.042,.095,.085));AG2=m_agua('agua2',(.008,.036,.042),(.040,.125,.128))
chapa('rio',[(MU-.2,-58),(62,-58),(62,62),(-44,62),(-44,MV-.2),(MU-.2,MV-.2)],Z(A['rio']),AG)
for p in P['lagos']:chapa('lago',p,Z(A['lago']),AG2)
chapa('fosso',[(-20.5,-19.0),(-5.9,-19.0),(-5.9,-5.0),(-20.5,-5.0)],Z(A['fosso']),AG2)
chapa('lagoa',[(-9.9,-24.4),(5.4,-24.4),(5.4,-19.2),(4.6,-18.4),(-9.9,-18.3)],Z(A['praca']-13),AG2)
# ---------- patamares ----------
for nome,poly in PAT.items():
    h=A[nome]
    # corpo de terra e chão
    me=bpy.data.meshes.new('corpo');k=len(poly);enc=[(a,b) for a,b in poly]
    cx,cy=sum(p[0] for p in poly)/k,sum(p[1] for p in poly)/k;ins=[(a+(.3 if a<cx else -.3),b+(.3 if b<cy else -.3)) for a,b in enc]
    me.from_pydata([(v,u,Z(h)-.12) for u,v in ins]+[(v,u,Z(-120)) for u,v in ins],[],[tuple(range(k))]+[(i,(i+1)%k,(i+1)%k+k,i+k) for i in range(k)]);o=bpy.data.objects.new('corpo',me);me.materials.append(mat('terra',(.09,.075,.05),None));sc.collection.objects.link(o)
    ge={'rei':(-.2,0),'praca':(-.05,0),'oeste':(.34,0),'encosta':(.15,0),'leste':(.12,0),'sul':(.12,0)}[nome]
    def cr(u,v,h=h,ge=ge):
        r=rua_dist(u,v,h);t=terreiro(u,v,h);d=deco_em(u,v,h,.05)
        if d:return (min(.28,ge[0]+.2*ruido(u,v,.4,4)),0,0)
        cal=(.90-r*.78+.16*ruido(u,v,.6,12)) if nome in('sul','encosta','leste','oeste') else 0
        return (max(ge[0]+.28*ruido(u,v,.4,4),.85-r*.5 if nome not in('rei','praca') or ETAPA in(0,1) else .2,t),0,max(0,cal))
    chapa('chao_'+nome,poly,Z(h)-.035,MC,cr,.3)
    for u,v,du,dv,l in arestas(poly):
        meio=(u+du*.4,v+dv*.4)
        # até onde o muro desce: o piso vizinho mais baixo
        viz=[A[n] for n,p in PAT.items() if n!=nome and dentro(p,*meio)]
        def piso(q):
            a=u+du*.4+(-dv)*q;b=v+dv*.4+du*q
            for n,p in PAT.items():
                if n!=nome and dentro(p,a,b):return A[n]
            for p in P['lagos']:
                if dentro(p,a,b):return A['lago']-30
            if -20.5<a<-5.9 and -18.6<b<-5.0:return A['fosso']-30
            return 0
        # reparte a borda onde o piso vizinho muda
        n=max(4,int(l/.25));cort=[-l/2];ult=piso(l/2-.05 if False else (-l/2+.05)*-1 if False else 0)
        amostra=[]
        for i in range(n):
            q=-l/2+l*(i+.5)/n;ax,ay=du,-dv   # ao longo no plano (v,u)
            b=v+dv*.4+ax*q;a=u+du*.4+ay*q;hh=None
            for m_,p in PAT.items():
                if m_!=nome and dentro(p,a,b):hh=A[m_]
            if hh is None:
                hh=0
                for p in P['lagos']:
                    if dentro(p,a,b):hh=A['lago']-30
                if nome=='rei':hh=A['fosso']-30
            amostra.append(hh)
        i=0;ab=abertura(None,(u,v,du,dv,l))
        while i<n:
            j=i
            while j<n and amostra[j]==amostra[i]:j+=1
            a0,a1=-l/2+l*i/n,-l/2+l*j/n;c=(a0+a1)/2;cu,cv=u+(-dv)*c,v+du*c;lg=a1-a0;ev=[(x-c,y-c) for x,y in ab if y>a0 and x<a1]
            if amostra[i]<h:
                desn=h-amostra[i];arcs=()
                if desn>=100 and lg>3 and amostra[i]<A['praca']:
                    q=max(1,int(lg/1.75));arcs=[(-lg/2+lg*(t+.5)/q) for t in range(q)];arcs=[t for t in arcs if not any(x-.75<t<y+.75 for x,y in ev)]
                ra=.58 if nome!='rei' else .5
                zb=Z(amostra[i]);zi=(Z(A['lago'])+Z(38)) if amostra[i]<0 else (Z(A['fosso'])+.75 if nome=='rei' else None)
                muro_contencao(cu,cv,du,dv,lg,zb,Z(h),arcs,ra,zi,evita=ev,moldura=nome in('rei','praca'))
            elif True:guarda(cu,cv,du,dv,lg,Z(h),ev) if amostra[i]!=h and False else None
            i=j
# bordas de trás: parapeito de pedra e transição com a rocha, no lugar da antiga faixa reta de relva
def costas(poly):
    out=[];area=sum(poly[i][0]*poly[(i+1)%len(poly)][1]-poly[(i+1)%len(poly)][0]*poly[i][1] for i in range(len(poly)))
    for i in range(len(poly)):
        a,b=poly[i],poly[(i+1)%len(poly)];d=(b[0]-a[0],b[1]-a[1]);l=math.hypot(*d);n=(d[1]/l,-d[0]/l) if area>0 else (-d[1]/l,d[0]/l)
        if n[0]+n[1]<-.05:out.append(((a[0]+b[0])/2,(a[1]+b[1])/2,n[0],n[1],l))
    return out
for nome,poly in PAT.items():
    for u,v,du,dv,l in costas(poly):
        # só onde não encosta em outro patamar
        n=max(4,int(l/.3));liv=[]
        for i in range(n):
            q=-l/2+l*(i+.5)/n;a,b=u+du*.4+(-dv)*q,v+dv*.4+du*q;liv.append(not any(m_!=nome and dentro(p,a,b) for m_,p in PAT.items()) and not any(math.hypot(a-du*.4-e['u']-e['du']*e['corr'],b-dv*.4-e['v']-e['dv']*e['corr'])<e['larg']/2+.12 for e in ESC))
        i=0
        while i<n:
            j=i
            while j<n and liv[j]==liv[i]:j+=1
            if liv[i] and (j-i)*l/n>.8:
                a0,a1=-l/2+l*i/n,-l/2+l*j/n;c=(a0+a1)/2;cu,cv=u+(-dv)*c,v+du*c;lg=a1-a0
                with local(g('muro',m_muro,.022),cu,cv,du,dv) as bm:bloco_muro(bm,'x',0,-lg/2,lg/2,Z(A[nome])-1.4,Z(A[nome])-.02,fiada=.27,comp=.62)
                with local(g('borda',m_borda,.02),cu,cv,du,dv) as bm:coroa(bm,-lg/2,lg/2,Z(A[nome])-.05,.42,.15)
                guarda(cu,cv,du,dv,lg,Z(A[nome]),nobre=nome in('rei','praca'))
            i=j
# cantos: pilares fortes
for nome,poly in PAT.items():
    h=A[nome]
    for i,(u,v) in enumerate(poly):
        a,b=poly[i-1],poly[(i+1)%len(poly)]
        if u+v<=min(a[0]+a[1],b[0]+b[1])+.01:continue
        z0=Z(min([0 if nome!='rei' else A['fosso']]+[A['lago'] for p in P['lagos'] if dentro(p,u+.3,v+.3) or dentro(p,u+.3,v-.3) or dentro(p,u-.3,v+.3)]))-.3;x,y=v-.05,u-.05
        bm=g('muro',m_muro,.022);zz=z0
        while zz<Z(h)-.05:
            t=min(Z(h),zz+.29);caixa(bm,x-.36,x+.36,y-.36,y+.36,zz+.006,t-.006,.012);zz=t
        bm=g('borda',m_borda,.02);caixa(bm,x-.44,x+.44,y-.44,y+.44,Z(h),Z(h)+.15,.008);caixa(bm,x-.30,x+.30,y-.30,y+.30,Z(h)+.15,Z(h)+.62,.008);caixa(bm,x-.38,x+.38,y-.38,y+.38,Z(h)+.62,Z(h)+.74,.008)
        perto_esc=any(math.hypot(u-e['u']-e['du']*q,v-e['v']-e['dv']*q)<e['larg']/2+1.4 for e in ESC for q in(0,e['corr']))
        if nome in('rei','praca') and not perto_esc:braseiro(u-.05,v-.05,Z(h)+.74,1.05)
        elif not(nome=='rei' and perto_esc):cil(bm,x,y,Z(h)+.74,Z(h)+1.12,.26,.03,4)
for e in ESC:escada(e)
# ---------- pisos ----------
fu,fv,fr=P['fonte']['u'],P['fonte']['v'],P['fonte']['r'];cu0,cv0=P['estrado'];CV=(-15.0,-13.5)   # CV: centro do estrado até a 0.69, só para gastar o mesmo sorteio
# eixo cerimonial: da escadaria real à avenida, em pedra mais clara e fiada contínua
_vr=[(-8.6,-7.1),(-6.4,-4.2),(-4.3,-1.2),(-2.2,-.45),(4.3,-.25)]
def via_regia(u,v,larg=.95):
    m=9e9
    for (a,b),(c,d) in zip(_vr,_vr[1:]):
        l=(c-a)**2+(d-b)**2;t=max(0,min(1,((u-a)*(c-a)+(v-b)*(d-b))/l));m=min(m,math.hypot(a+(c-a)*t-u,b+(d-b)*t-v))
    return m-larg
m_via=lambda:mat('via',(1.62,1.52,1.33),'plaza_stone',.16,liso=.55,varia=.10,musgo=.05,sat=.6,sujo=.5,relevo=.2)
for (a,b),(c,d) in zip(_vr,_vr[1:]):
    l=math.hypot(c-a,d-b);k=max(1,round(l/.62));al=((c-a)/l,(d-b)/l);pe=(-al[1],al[0]);h2=l/k/2-.01
    for i in range(k):
        t=(i+.5)/k;cu_,cv_=a+(c-a)*t,b+(d-b)*t;me_=R.uniform(-.22,.22)
        for m0,m1,ma in((-.95,-.74,'borda'),(-.72,me_-.01,'via'),(me_+.01,.72,'via'),(.74,.95,'borda')):
            bm=g(ma,m_borda if ma=='borda' else m_via,.018);zt=Z(A['praca'])+.035+R.uniform(0,.012)
            P4=[(cu_+al[0]*x+pe[0]*y,cv_+al[1]*x+pe[1]*y) for x,y in((-h2,m0),(h2,m0),(h2,m1),(-h2,m1))];A4=[bm.verts.new((q_[1],q_[0],zt-.2)) for q_ in P4];B4=[bm.verts.new((q_[1],q_[0],zt)) for q_ in P4];bm.faces.new(B4);[bm.faces.new((A4[e],A4[(e+1)%4],B4[(e+1)%4],B4[e])) for e in range(4)]
for a,b in _vr[1:-1]:anel(g('borda',m_borda,.02),b,a,Z(A['praca'])-.1,Z(A['praca'])+.058,.02,.98,12)
def eixo_real(u,v):
    """Posição em relação à escadaria real: (à frente do primeiro degrau, para o lado)."""
    e=ESC[0];return (u-e['u'])*e['du']+(v-e['v'])*e['dv'],(v-e['v'])*e['du']-(u-e['u'])*e['dv']
def no_adro(u,v,folga=0):
    f,l=eixo_real(u,v);return ADRO['ini']-.4<f<.1 and abs(l)<ADRO['meia']+folga or math.hypot(f-ADRO['centro'],l)<ADRO['r']+folga
JV=(-11.6,-17.3,3.4,1.7)   # Jardim do Rei até a 0.69
gasta(lambda:lajes('laje',PAT['rei'],A['rei'],m_clara,(.8,1.0),(.9,1.5),falta=lambda u,v:deco_em(u,v,A['rei'],.12) and u<-13.4 or abs(u-JV[0])<JV[2]/2+.12 and abs(v-JV[1])<JV[3]/2+.12 or max(abs(u-CV[0]),abs(v-CV[1]))<ESTRADO['r']-.5))
with novo(701):
    lajes('laje',PAT['rei'],A['rei'],m_clara,(.8,1.0),(.9,1.5),falta=lambda u,v:deco_em(u,v,A['rei'],.12) or max(abs(u-cu0),abs(v-cv0))<ESTRADO['r']-.5 or no_adro(u,v,.05))
    # adro: a escadinha pintada do salão chega a um caminho calçado e a um medalhão redondo, no eixo da escadaria
    e=ESC[0];pe=(-e['dv'],e['du']);z=Z(A['rei']);m_adro=lambda:mat('adro',(1.62,1.52,1.33),'plaza_stone',.16,liso=.55,varia=.10,musgo=.05,sat=.6,sujo=.5,relevo=.2);m_guia=lambda:mat('adro_guia',(1.72,1.64,1.47),'plaza_stone',.25,varia=.12,musgo=.12,sat=.5,sujo=.55)
    f=ADRO['ini']
    while f<-.36:
        c=min(-.34-f,R.uniform(.50,.64));me_=R.uniform(-.25,.25)
        for m0,m1,ma in((-ADRO['meia'],-ADRO['meia']+.2,'adro_guia'),(-ADRO['meia']+.22,me_-.01,'adro'),(me_+.01,ADRO['meia']-.22,'adro'),(ADRO['meia']-.2,ADRO['meia'],'adro_guia')):
            q=[(f+a,b) for a,b in((.01,m0),(c-.01,m0),(c-.01,m1),(.01,m1))]
            if math.hypot(f+c/2-ADRO['centro'],(m0+m1)/2)<ADRO['r']-(.1 if ma=='adro' else -.1):continue
            bm=g(ma,m_guia if ma=='adro_guia' else m_adro,.018);zt=z+.03+R.uniform(0,.012);P4=[(e['u']+e['du']*a+pe[0]*b,e['v']+e['dv']*a+pe[1]*b) for a,b in q]
            A4=[bm.verts.new((v_,u_,zt-.2)) for u_,v_ in P4];B4=[bm.verts.new((v_,u_,zt)) for u_,v_ in P4];n_=(B4[1].co-B4[0].co).cross(B4[2].co-B4[1].co).z>0;bm.faces.new(B4 if n_ else B4[::-1]);[bm.faces.new((A4[i],A4[(i+1)%4],B4[(i+1)%4],B4[i])) for i in range(4)]
        f+=c
    mu_,mv_=e['u']+e['du']*ADRO['centro'],e['v']+e['dv']*ADRO['centro'];r_=ADRO['r'];cil(g('adro_guia',m_guia,.018),mv_,mu_,z-.1,z+.05,.24,.24,16)
    for r0,r1,n_,ma in((.26,.62,8,'adro'),(.64,1.10,15,'adro'),(1.12,r_,22,'adro_guia')):anel(g(ma,m_guia if ma=='adro_guia' else m_adro,.018),mv_,mu_,z-.1,z+(.04 if ma=='adro' else .055),r0,r1,n_,ang0=r0,ang1=r0+2*math.pi,jit=.004)
def no_patio(u,v,folga=0):return dentro(P['patio'],u,v) or folga and borda(P['patio'],u,v)<folga
_bm=g('laje',m_clara,.022);_n=len(_bm.verts)
lajes('laje',PAT['praca'],A['praca'],m_clara,(.8,1.1),(.9,1.6),falta=lambda u,v:math.hypot(u-fu,v-fv)<fr+1.15 or via_regia(u,v)<.0 or lote_em(u,v,A['praca'],.0) or deco_em(u,v,A['praca'],-.1) or (borda(PAT['praca'],u,v)<1.1 and ruido(u,v,.6,2)>.24))
with novo(702):
    z=Z(A['praca']);q_=P['patio'];chapa('patio',[(-10.35,-4.1),(-5.35,-4.1),(-5.35,.0),(-10.35,.0)],lambda u,v:z+(.012+.014*ruido(u,v,1.1,3) if no_patio(u,v,.26) else -.3),MC,lambda u,v:(.86+.22*ruido(u,v,.6,41),0,max(0,.95-borda(P['patio'],u,v)*2.0+.30*ruido(u,v,.8,46))),.13)
    for (a,b),(c,d) in zip(q_,q_[1:]+q_[:1]):
        l=math.hypot(c-a,d-b);k=max(1,round(l/.62));dx,dy=(c-a)/l,(d-b)/l
        for i in range(k):
            t0,t1=l*i/k+.008,l*(i+1)/k-.008;zt=z+.045+R.uniform(0,.014);P4=[(a+dx*s_-dy*w,b+dy*s_+dx*w) for s_,w in((t0,-.11),(t1,-.11),(t1,.11),(t0,.11))];bm=g('patio_guia',m_borda,.018)
            A4=[bm.verts.new((v_,u_,zt-.2)) for u_,v_ in P4];B4=[bm.verts.new((v_,u_,zt)) for u_,v_ in P4];n_=(B4[1].co-B4[0].co).cross(B4[2].co-B4[1].co).z>0;bm.faces.new(B4 if n_ else B4[::-1]);[bm.faces.new((A4[e_],A4[(e_+1)%4],B4[(e_+1)%4],B4[e_])) for e_ in range(4)]
    for a,b in q_:
        bm=g('patio_marco',m_borda,.018);caixa(bm,b-.17,b+.17,a-.17,a+.17,z-.05,z+.12,.005);caixa(bm,b-.12,b+.12,a-.12,a+.12,z+.12,z+.30,.005,.12)
chapa('uniao',[(-10.2,-5.2),(-8.8,-5.2),(-8.8,4.4),(-10.2,4.4)],Z(A['praca'])-.05,MC,lambda u,v:(.5,0),.3)
lajes('laje',[(-10.0,-5.0),(-9.0,-5.0),(-9.0,4.2),(-10.0,4.2)],A['praca'],m_clara,(.9,1.0),(.8,1.4),margem=0,z=.006)
lajes('laje2',PAT['oeste'],A['oeste'],m_media,(.7,1.0),(.8,1.4),falta=lambda u,v:lote_em(u,v,A['oeste'],-.1) or deco_em(u,v,A['oeste']) or (rua_dist(u,v,A['oeste'])>.95 and ruido(u,v,.45,6)>-.02) or rua_dist(u,v,A['oeste'])<.62 or borda(PAT['oeste'],u,v)<.9 and ruido(u,v,.9,2)>-.1)
for n_,t in(('sul',.02),('encosta',-.05),('leste',.02)):
    lajes('laje3',PAT[n_],A[n_],m_rust,(.55,.85),(.6,1.1),falta=lambda u,v,n_=n_,t=t:lote_em(u,v,A[n_],-.05) or deco_em(u,v,A[n_]) or rua_dist(u,v,A[n_])<.7 or ruido(u,v,.5,7)>t-.22)
# patamar de chegada da escadaria real e soleira entre o fosso e a lagoa
lajes('laje',[(-9.6,-6.2),(-7.6,-8.2),(-6.2,-7.0),(-6.4,-5.0),(-8.4,-4.8)],A['praca'],m_clara,(.7,.9),(.8,1.2),margem=0,z=.012)
# pátio militar: as lajes que caíam ali saem; entram saibro batido, moldura de pedra e marcos baixos nos cantos
_bm.verts.ensure_lookup_table();_vs=list(_bm.verts)[_n:]
for i in range(0,len(_vs),8):
    q=_vs[i:i+8]
    if no_patio(sum(a.co.y for a in q)/8,sum(a.co.x for a in q)/8,.30):[_bm.verts.remove(a) for a in q]
me=bpy.data.meshes.new('pat');me.from_pydata([(v,u,Z(A['praca'])-.07) for u,v in((-10.3,-6.0),(-7.6,-8.7),(-6.0,-7.0),(-8.4,-4.6))]+[(v,u,Z(40)) for u,v in((-10.3,-6.0),(-7.6,-8.7),(-6.0,-7.0),(-8.4,-4.6))],[],[(0,1,2,3),(0,1,5,4)]);o=bpy.data.objects.new('pat',me);me.materials.append(m_muro());sc.collection.objects.link(o)
with local(g('muro',m_muro,.022),-7.9,-18.35,0,1) as bm:bloco_muro(bm,'x',0,-2.2,2.2,Z(A['fosso'])-.5,Z(A['praca']-8),fiada=.26,comp=.6)
with local(g('borda',m_borda,.02),-7.9,-18.35,0,1) as bm:coroa(bm,-2.2,2.2,Z(A['praca']-8),.5,.14)
# avenida até o portão e largo
AV=[(7.6,-2.0),(MU-.6,-2.0),(MU-.6,1.5),(7.6,1.5)]
lajes('laje2',AV,0,m_media,(.75,1.0),(.8,1.35),margem=.1,falta=lambda u,v:deco_em(u,v,0) or u>18.2 and ruido(u,v,.7,3)>.36)
chapa('deque',[(6.9,-1.95),(12.0,-1.95),(12.0,1.45),(6.9,1.45)],-.045,m_media())
LARGO=[(12.4,-2.7),(MU-1,-2.7),(MU-1,2.2),(12.4,2.2)]
# ruas de terra ganham pedras soltas
lajes('laje3',[(-18,14.6),(12.4,14.6),(12.4,18.6),(-18,18.6)],0,m_rust,(.4,.7),(.45,.8),falta=lambda u,v:not .62<rua_dist(u,v,0)<1.0 or ruido(u,v,.8,5)>-.12 or lote_em(u,v,0,.1) or deco_em(u,v,0,.1))
lajes('laje3',[(14.4,-17),(16.4,-17),(16.4,18.6),(14.4,18.6)],0,m_rust,(.4,.7),(.45,.8),falta=lambda u,v:not .62<rua_dist(u,v,0)<1.0 or ruido(u,v,.8,5)>-.12 or lote_em(u,v,0,.1) or deco_em(u,v,0,.1) or -2.1<v<1.6)
# ponte da avenida sobre os lagos: laterais em arco
for s in (-1,1):
    c=-.25+s*1.78
    with local(g('muro',m_muro,.022),9.65,c,0,s) as bm:
        ar=[-1.0,1.0]
        def vz(a,z):return any(abs(a-q)<.72*(1 if z<Z(-22) else math.sqrt(max(0,1-((z-Z(-22))/.72)**2)) if z<Z(-22)+.72 else 0) for q in ar)
        bloco_muro(bm,'x',0,-2.0,2.0,Z(A['lago'])-.4,-.02,fiada=.2,comp=.36,furo=vz)
    with local(g('fundo',m_escuro,0),9.65,c,0,s) as bm:caixa(bm,-2,2,-1.5,-1.4,Z(A['lago'])-.4,-.05)
    with local(g('borda',m_borda,.02),9.65,c,0,s) as bm:
        coroa(bm,-2.0,2.0,-.05,.4,.15)
        for q in ar:arco(bm,None,q,.62,Z(-22))
    guarda(9.65,c,0,s,4.0,0)
# margens dos lagos no nível baixo
for p in P['lagos']:
    vs=[b for a,b in p];us=[a for a,b in p]
    for a,b in zip(p,p[1:]+p[:1]):
        l=math.hypot(b[0]-a[0],b[1]-a[1]);mu_,mv_=(a[0]+b[0])/2,(a[1]+b[1])/2
        if mu_<5 or abs(mv_-1.7)<.05 or abs(mv_+2.2)<.05 or mv_<-7.4:continue
        n=((b[1]-a[1])/l,-(b[0]-a[0])/l)
        with local(g('borda',m_borda,.02),mu_,mv_,-n[0],-n[1]) as bm:coroa(bm,-l/2,l/2,-.05,.5,.16);
        guarda(mu_,mv_,-n[0],-n[1],l,0)
# ---------- fonte da praça ----------
x,y,z=fv,fu,Z(A['praca'])
o=g('borda',m_borda,.02);anel(o,x,y,z-.02,z+.12,fr+.55,fr+1.05,34);anel(o,x,y,z,z+.42,fr-.25,fr+.05,28);anel(o,x,y,z+.42,z+.5,fr-.32,fr+.12,28)
anel(g('laje',m_clara,.02),x,y,z-.05,z+.03,fr+.02,fr+.56,26)
cil(g('agua2',lambda:AG2,0),x,y,z+.05,z+.33,fr-.24,fr-.24,40)
cil(o,x,y,z,z+.95,.34,.22,14);cil(o,x,y,z+.95,z+1.05,.30,.95,24);anel(o,x,y,z+1.05,z+1.17,.80,.98,22);cil(g('agua2'),x,y,z+1.0,z+1.12,.82,.82,26);cil(o,x,y,z+1.05,z+1.6,.17,.12,12);cil(o,x,y,z+1.6,z+1.68,.14,.46,18);cil(g('agua2'),x,y,z+1.68,z+1.70,.38,.38,18);cil(o,x,y,z+1.68,z+2.0,.10,.07,10);cil(g('ouro',m_ouro,.004),x,y,z+2.0,z+2.22,.10,.01,8)
def quadrado(bm,u,v,r,c,z0,z1,mt=None):
    """Prisma de planta quadrada com cantos cortados."""
    q=[(-r,-r+c),(-r+c,-r),(r-c,-r),(r,-r+c),(r,r-c),(r-c,r),(-r+c,r),(-r,r-c)];a=[bm.verts.new((v+y,u+x,z0)) for x,y in q];b=[bm.verts.new((v+y,u+x,z1)) for x,y in q]
    bm.faces.new(b);[bm.faces.new((a[i],a[(i+1)%8],b[(i+1)%8],b[i])) for i in range(8)]
# estrado do castelo: dois degraus largos que assentam o edifício do rei no pátio
def oitavado(bm,u,v,r0,c,z0,z1,larg,comp=.62):
    q=[(-r0,-r0+c),(-r0+c,-r0),(r0-c,-r0),(r0,-r0+c),(r0,r0-c),(r0-c,r0),(-r0+c,r0),(-r0,r0-c)]
    for i in range(8):
        a,b=q[i],q[(i+1)%8];l=math.hypot(b[0]-a[0],b[1]-a[1]);d=((b[0]-a[0])/l,(b[1]-a[1])/l);nn=(d[1],-d[0]);k=max(1,round(l/comp))
        if nn[0]*(a[0]+b[0])+nn[1]*(a[1]+b[1])<0:nn=(-nn[0],-nn[1])
        for j in range(k):
            t0,t1=l*j/k+.006,l*(j+1)/k-.006;P4=[(a[0]+d[0]*t-nn[0]*w,a[1]+d[1]*t-nn[1]*w) for t,w in((t0,0),(t1,0),(t1,larg),(t0,larg))];jz=R.uniform(-.004,.006)
            A4=[bm.verts.new((v+y,u+x,z0)) for x,y in P4];B4=[bm.verts.new((v+y,u+x,z1+jz)) for x,y in P4];bm.faces.new(B4);[bm.faces.new((A4[e],A4[(e+1)%4],B4[(e+1)%4],B4[e])) for e in range(4)]
_z=Z(A['rei']);_e=ESTRADO
for k in range(2):oitavado(g('borda',m_borda,.02),cu0,cv0,_e['r']-k*_e['passo'],_e['c']-k*.13,_z-.1,_z+_e['alt']*(k+1),.42)
quadrado(g('miolo',m_media,0),cu0,cv0,_e['r']-_e['passo']-.3,_e['c']-.2,_z-.1,_z+_e['alt']*2-.03)
_i=_e['r']-_e['passo']-.42
lajes('via2',[(cu0-_i,cv0-_i),(cu0+_i,cv0-_i),(cu0+_i,cv0+_i),(cu0-_i,cv0+_i)],0,m_clara,(.7,.9),(.8,1.2),margem=0,z=_z+_e['alt']*2,falta=lambda u,v:abs(u-cu0)+abs(v-cv0)>2*_i-_e['c']-.05)
# ---------- lotes ----------
m_gr=lambda:m_grama
m_grama=m_chao('grama')
def guia(bm,u,v,r,c,larg,z0,z1,n=4):
    q=[(-r,-r+c),(-r+c,-r),(r-c,-r),(r,-r+c),(r,r-c),(r-c,r),(-r+c,r),(-r,r-c)]
    for i in range(8):
        a,b=q[i],q[(i+1)%8];l=math.hypot(b[0]-a[0],b[1]-a[1]);d=((b[0]-a[0])/l,(b[1]-a[1])/l);nn=(d[1],-d[0]);k=max(1,round(l/(2*r/n)))
        if (nn[0]*(a[0]+b[0])+nn[1]*(a[1]+b[1]))<0:nn=(-nn[0],-nn[1])
        for j in range(k):
            t0,t1=l*j/k+.012,l*(j+1)/k-.012;P4=[(a[0]+d[0]*t-nn[0]*w,a[1]+d[1]*t-nn[1]*w) for t,w in((t0,0),(t1,0),(t1,larg),(t0,larg))];jz=R.uniform(-.012,.015)
            A4=[bm.verts.new((v+y+R.uniform(-.008,.008),u+x+R.uniform(-.008,.008),z0)) for x,y in P4];B4=[bm.verts.new((v+y+R.uniform(-.008,.008),u+x+R.uniform(-.008,.008),z1+jz)) for x,y in P4]
            bm.faces.new(B4);[bm.faces.new((A4[e],A4[(e+1)%4],B4[(e+1)%4],B4[e])) for e in range(4)]
def estaca(u,v,z,alt=.34):cil(g('madeira2',lambda:madeira('madeira2',(.21,.135,.07)),.006),v,u,z-.05,z+alt+R.uniform(-.04,.05),.035,.028,7)
def corda(a,b,z):
    bm=g('corda',lambda:mat('corda',(.42,.33,.20),None,varia=.05,relevo=0,sujo=.2),0);q=9
    for i in range(q):
        f=lambda t:(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,z-.10*math.sin(math.pi*t));p,o=f(i/q),f((i+1)/q);w=.012
        A4=[bm.verts.new((p[1]+x*w,p[0]-x*w,p[2]+y*w)) for x,y in((-1,-1),(1,-1),(1,1),(-1,1))];B4=[bm.verts.new((o[1]+x*w,o[0]-x*w,o[2]+y*w)) for x,y in((-1,-1),(1,-1),(1,1),(-1,1))];[bm.faces.new((A4[e],A4[(e+1)%4],B4[(e+1)%4],B4[e])) for e in range(4)]
def pilha(u,v,z,tipo):
    if tipo==0:   # blocos lavrados à espera da obra
        bm=g('borda',m_borda,.02);[caixa(bm,v-.22+i*.24,v+i*.24,u-.13,u+.13,z,z+.15,.012) for i in range(2)];caixa(bm,v-.10,v+.13,u-.12,u+.12,z+.155,z+.30,.012)
    else:         # toras
        bm=g('madeira2',lambda:madeira('madeira2',(.21,.135,.07)),.006);q=8
        for dy,dz in((-.12,0),(0,0),(.12,0),(-.06,.105),(.06,.105)):
            A4=[bm.verts.new((v-.36+R.uniform(-.03,.03),u+dy+.055*math.cos(2*math.pi*k/q),z+.06+dz+.055*math.sin(2*math.pi*k/q))) for k in range(q)];B4=[bm.verts.new((a_.co.x+.72,a_.co.y,a_.co.z)) for a_ in A4];bm.faces.new(A4);bm.faces.new(B4);[bm.faces.new((A4[k],A4[(k+1)%q],B4[(k+1)%q],B4[k])) for k in range(q)]
for l,pt in zip(LOTES,P['portas']):
    u,v,n,h=l['u'],l['v'],l['n'],l['h'];z=Z(h);r=n/2;R2=random.Random(l['id']*17);ent=(pt[3]-u,pt[4]-v);var=l['id']%4
    if l['uso']=='principal':
        # alicerce baixo de pedra, aberto para a rua, com chão de saibro e lajes de espera
        chapa(f'lote{l["id"]}',[(u-r+.05,v-r+.05),(u+r-.05,v-r+.05),(u+r-.05,v+r-.05),(u-r+.05,v+r-.05)],lambda a,b,z=z:z+.012+.02*ruido(a,b,1.2,3),MC,lambda a,b,l=l:(.72+.35*ruido(a,b,.7,l['id']),0,.40+.55*ruido(a,b,.5,l['id']+5)),.22)
        bm=g('fund',lambda:mat('fund',(1.36,1.29,1.15),'plaza_stone',.24,varia=.2,musgo=.24,sat=.55,sujo=.6,relevo=.35),.022);rr=r-.20
        for (du,dv) in((1,0),(0,1),(-1,0),(0,-1)):
            q=max(3,round(2*rr/.42));eb=(ent[0]*du+ent[1]*dv)>r*.86
            for i in range(q):
                c=-rr+2*rr*(i+.5)/q;pu,pv=u+du*rr+(-dv)*c,v+dv*rr+du*c
                if eb and math.hypot(pu-pt[3],pv-pt[4])<.62 or R2.random()<.08:continue
                w=rr/q-.012;hh=.13+R2.uniform(-.02,.04);caixa(bm,pv-(w if du else .13),pv+(w if du else .13),pu-(.13 if du else w),pu+(.13 if du else w),z-.05,z+hh,.014)
        for a_,b_ in((-1,-1),(1,-1),(1,1),(-1,1)):caixa(g('borda',m_borda,.02),v+b_*rr-.19,v+b_*rr+.19,u+a_*rr-.19,u+a_*rr+.19,z-.05,z+.24,.01)
        q=5;s_=(n-.9)/q;b2=g('laje2',m_media,.022)
        for i in range(q):
            for j in range(q):
                if (ruido(u+i*.9,v+j*.9,.7,l['id'])+(.25 if var in(0,3) else -.05))<.02:continue
                cx=u-(n-.9)/2+s_*(i+.5);cy=v-(n-.9)/2+s_*(j+.5);caixa(b2,cy-s_/2+.012,cy+s_/2-.012,cx-s_/2+.012,cx+s_/2-.012,z-.05,z+.045+R2.uniform(0,.015),.016)
        pilha(u-r+.62,v-r+.62,z+.03,var%2)
        for a_,b_ in((1,-1),(-1,1)):
            if R2.random()<.7:pintura(R2.choice(['terrain_grama_solo','terrain_capim_baixo','terrain_flores_brancas']),u+a_*(r-.12),v+b_*(r-.12),h,R2.uniform(22,30),R2.random()<.5,.22)
    else:
        # gleba do bairro: terra batida irregular, estacas com corda, sulcos ou pedras conforme a variação
        q=r-.16;ct=[(-q,-q),(q,-q),(q,q),(-q,q)];[estaca(u+a_,v+b_,z) for a_,b_ in ct]
        for k in range(4):
            a_,b_=ct[k],ct[(k+1)%4];mid=((a_[0]+b_[0])/2,(a_[1]+b_[1])/2)
            if mid[0]*ent[0]+mid[1]*ent[1]>q*r*.8 or (k+l['id'])%4==0:continue
            corda((u+a_[0],v+a_[1]),(u+b_[0],v+b_[1]),z+.29)
        if var==1:   # sulcos de arado
            bm=g('sulco',lambda:mat('sulco',(.80,.68,.50),'realm_earth',.3,varia=.12,musgo=.12,sat=.8,sujo=.6),.03)
            for i in range(5):
                c=-.72+i*.36;m_=14
                for j in range(m_):
                    if R2.random()<.10:continue
                    x0=-.85+1.7*j/m_;caixa(bm,v+x0,v+x0+1.7/m_+.02,u+c-.09,u+c+.09,z-.06,z+.055+R2.uniform(-.012,.012),.02,.35)
        elif var==2: # algumas lajes gastas
            bm=g('laje3',m_rust,.02);s_=.56
            for i in range(3):
                for j in range(3):
                    if R2.random()<.45:continue
                    cx,cy=u+(i-1)*s_,v+(j-1)*s_;caixa(bm,cy-s_/2+.02,cy+s_/2-.02,cx-s_/2+.02,cx+s_/2-.02,z-.05,z+.03+R2.uniform(0,.02),.03)
        elif var==3:pilha(u-.55,v-.35,z+.01,1)
        else:pilha(u-.45,v-.45,z+.01,0)
        for a_,b_ in((-1,-1),(1,-1),(-1,1),(1,1)):
            if R2.random()<.55:pintura(R2.choice(['terrain_capim_baixo','terrain_grama_solo','terrain_tapete_musgo','terrain_pedras_musgo']),u+a_*(r+.02),v+b_*(r+.02),h,R2.uniform(24,34),R2.random()<.5,.25)
# ---------- muralha única ----------
def ala(u,v,du,dv,l,evita=()):
    zb,zt=Z(A['rio'])-.6,Z(PAR)-.45
    with local(g('muralha',m_muralha,.024),u,v,du,dv) as bm:
        for a,b in partes(l,evita):
            bloco_muro(bm,'x',0,a,b,zb,zt,fiada=.33,comp=.72,esp=.3,jit=.014,sal=.035)
            q=max(1,round((b-a)/3.6))
            for i in range(q+1):
                c=a+(b-a)*i/q
                for k,(w,s) in enumerate(((.42,.62),(.36,.46),(.3,.30),(.25,.17))):caixa(bm,max(a,c-w),min(b,c+w),-.1,s,zb+k*(zt-zb)*.21,zb+(k+1)*(zt-zb)*.21,.012)
    with local(g('emb2',lambda:mat('emb2',(.55,.55,.53),'plaza_stone',.28,varia=.25,musgo=.75,sat=.6),.03),u,v,du,dv) as bm:bloco_muro(bm,'x',.16,-l/2,l/2,zb,Z(A['rio'])+.45,fiada=.36,comp=.95)
    with local(g('fundo',m_escuro,0),u,v,du,dv) as bm:
        for a,b in partes(l,evita):caixa(bm,a,b,-ESP+.1,-.28,zb,zt-.05)
    with local(g('borda',m_borda,.02),u,v,du,dv) as bm:
        for a,b in partes(l,evita):
            coroa(bm,a,b,zt-.02,.3,.14,.9,.16);q=round((b-a)/.62)
            for i in range(q):
                c=a+(b-a)*(i+.5)/q;caixa(bm,c-.09,c+.09,-.05,.14,zt-.26,zt-.02,.004)   # mísulas
    with local(g('muralha',m_muralha,.024),u,v,du,dv) as bm:
        for a,b in partes(l,evita):
            q=max(1,round((b-a)/.86));p=(b-a)/q
            for i in range(q):
                c=a+p*(i+.5);caixa(bm,a+p*i+.005,a+p*(i+1)-.005,-.14,.13,zt+.12,zt+.34,.008);caixa(bm,c-.26,c+.26,-.15,.14,zt+.34,zt+.70,.010);
            # parapeito de dentro
            n=max(1,round((b-a)/1.1))
            for i in range(n):caixa(bm,a+(b-a)*i/n+.006,a+(b-a)*(i+1)/n-.006,-ESP-.05,-ESP+.12,-.3,zt+.24,.01)
    with local(g('borda',m_borda,.02),u,v,du,dv) as bm:
        for a,b in partes(l,evita):
            q=max(1,round((b-a)/.86));p=(b-a)/q
            for i in range(q):c=a+p*(i+.5);caixa(bm,c-.30,c+.30,-.19,.18,zt+.70,zt+.79,.006)
    with local(g('laje2',m_media,.022),u,v,du,dv) as bm:
        for a,b in partes(l,evita):
            n=max(1,round((b-a)/.8))
            for i in range(n):caixa(bm,a+(b-a)*i/n+.01,a+(b-a)*(i+1)/n-.01,-ESP+.1,-.12,zt-.12,zt+.02+R.uniform(0,.015),.008)
def partes(l,evita):
    out=[];x=-l/2
    for a,b in sorted(evita):out.append((x,a));x=b
    out.append((x,l/2));return [(a,b) for a,b in out if b-a>.3]
def torre(u,v,r,alt,base=None,redonda=False,telhado=False):
    zb=Z(A['rio'])-.6;zt=Z(alt);bm=g('muralha',m_muralha,.024);x,y=v,u;zz=zb;k=0;be=g('borda',m_borda,.02)
    while zz<zt-.02:
        t=min(zt,zz+.33);tal=.22*max(0,1-(zz-zb)/2.4);rr=r+tal
        for (du,dv) in((1,0),(0,1),(-1,0),(0,-1)):
            if du+dv<0 and not zz>Z(PAR)-.6:continue
            with local(bm,u+du*rr,v+dv*rr,du,dv) as b2:
                ct=[-rr,-rr*.38+(k%2)*.3*r,rr*.35+(k%2)*.24*r,rr]
                for a,b in zip(ct,ct[1:]):caixa(b2,a+.008,b-.008,-.3,R.uniform(0,.03),zz+.008,t-.006,.012)
        zz=t;k+=1
    caixa(g('fundo',m_escuro,0),x-r+.25,x+r-.25,y-r+.25,y+r-.25,zb,zt-.1)
    # faixa, mísulas e ameias
    for a,b,c,d in((zt,zt+.16,.16,0),(Z(PAR)-.2,Z(PAR)-.06,.07,0)):
        for (du,dv) in((1,0),(0,1),(-1,0),(0,-1)):
            with local(be,u+du*(r+c),v+dv*(r+c),du,dv) as b2:coroa(b2,-r-c,r+c,a,.4,b-a,.8,0)
    for (du,dv) in((1,0),(0,1),(-1,0),(0,-1)):
        with local(be,u+du*r,v+dv*r,du,dv) as b2:
            q=round(2*r/.42)
            for i in range(q):c=-r+2*r*(i+.5)/q;caixa(b2,c-.07,c+.07,-.05,.16,zt-.26,zt,.004)
        rr=r+.14
        with local(bm,u+du*rr,v+dv*rr,du,dv) as b2:
            caixa(b2,-rr,rr,-.24,0,zt+.16,zt+.42,.01);q=3
            for i in range(q):c=-rr+2*rr*(i+.5)/q;w=rr/q*.62;caixa(b2,c-w,c+w,-.25,.01,zt+.42,zt+.84,.012)
        with local(be,u+du*rr,v+dv*rr,du,dv) as b2:
            for i in range(3):c=-rr+2*rr*(i+.5)/3;w=rr/3*.68;caixa(b2,c-w,c+w,-.29,.05,zt+.84,zt+.93,.006)
    caixa(g('laje2',m_media,.022),x-r,x+r,y-r,y+r,zt+.1,zt+.18,.0)
    # seteiras
    for (du,dv) in((1,0),(0,1)):
        with local(g('fundo',m_escuro,0),u+du*(r+.035),v+dv*(r+.035),du,dv) as b2:
            for zc in(zt-.95,):caixa(b2,-.05,.05,-.02,.012,zc-.28,zc+.28);caixa(b2,-.13,.13,-.02,.012,zc-.04,zc+.04)
UC,VC=-44,-44
pg=P['portao'];GL=1.35;PORTAO=bool(os.environ.get('PORTAO'))     # portao.py põe folhas soltas e passagem no lugar da porta pintada
ala(MU,(MV+(-30))/2,1,0,MV+30,[( (pg['v']-(MV-30)/2)-GL-1.2,(pg['v']-(MV-30)/2)+GL+1.2)])
ala((MU-34)/2,MV,0,1,MU+34)
# Torres projetadas para fora e baixas por dentro: não escondem nenhum lote.
torre(MU+.45,MV+.45,1.35,70)
for s in(-1,1):torre(MU-.3,pg['v']+s*(GL+1.12),1.12,104)
for u,v in((MU+.5,-14.9),(-7.7,MV+.5),(-21.5,MV+.5),(MU+.5,10.7)):torre(u,v,1.15,70)
# portão entre as torres
with local(g('muralha',m_muralha,.024),MU+.1,pg['v'],1,0) as bm:
    zi=1.15;rp=.98
    def vp(a,z):return abs(a)<(rp+.1)*(1 if z<zi else math.sqrt(max(0,1-((z-zi)/(rp+.1))**2)) if z<zi+rp+.1 else 0)
    bloco_muro(bm,'x',0,-GL,GL,Z(A['rio'])-.6,Z(96),fiada=.22,comp=.42,esp=.4,furo=vp)
    for i in range(3):c=-GL+2*GL*(i+.5)/3;caixa(bm,c-.28,c+.28,-.2,.12,Z(96)+.14,Z(96)+.55,.012)
    if not PORTAO:caixa(bm,-GL,GL,-2.2,-1.9,-.2,Z(96),.0)
with local(g('borda',m_borda,.02),MU+.1,pg['v'],1,0) as bm:
    arco(bm,None,0,rp,zi,larg=.22,sal=.1);coroa(bm,-GL,GL,Z(96),.35,.14,.7,.14)
    for s in(-1,1):caixa(bm,s*(rp+.11)-.11,s*(rp+.11)+.11,-.25,.1,-.1,zi,.006)
    # brasão da coroa
    caixa(bm,-.3,.3,-.02,.08,zi+rp+.32,zi+rp+.95,.004)
with local(g('ouro',m_ouro,.004),MU+.1,pg['v'],1,0) as bm:
    for a,b,c,d in((-.2,.2,.42,.5),(-.2,-.12,.5,.72),(-.05,.05,.5,.8),(.12,.2,.5,.72)):caixa(bm,a,b,.06,.12,zi+rp+c,zi+rp+d,.0)
if not PORTAO:
  with local(g('fundo',m_escuro,0),MU+.1,pg['v'],1,0) as bm:caixa(bm,-GL,GL,-1.6,-1.5,-.1,Z(90))
  with local(g('madeira',lambda:madeira('madeira',(.16,.09,.042)),.012),MU+.1,pg['v'],1,0) as bm:
      for i in range(8):c=-rp+2*rp*(i+.5)/8;hh=zi+math.sqrt(max(0,rp**2-c*c));caixa(bm,c-rp/8+.006,c+rp/8-.006,-.34,-.24,-.05,hh,.003)
  with local(g('ferro',m_ferro,.01),MU+.1,pg['v'],1,0) as bm:
      for q in(.35,.95,1.5):caixa(bm,-rp,rp,-.25,-.21,q,q+.09,.001)
      for s in(-1,1):caixa(bm,s*.1-.03,s*.1+.03,-.22,-.16,.75,.95,.001)
with local(g('laje2',m_media,.022),MU+.1,pg['v'],1,0) as bm:caixa(bm,-GL,GL,-2.0,-.1,Z(96)-.1,Z(96)+.1,.0)
# ponte de fora
with local(g('laje2',m_media,.022),MU+.1,pg['v'],1,0) as bm:
    for i in range(12):
        c0=.0+i*.52
        for j in range(3):caixa(bm,-1.15+j*.767+.01,-1.15+(j+1)*.767-.01,c0+.01,c0+.51,-.12-.02*i,.02-.02*i+R.uniform(0,.02),.01)
with local(g('muralha',m_muralha,.024),MU+.1,pg['v'],1,0) as bm:
    for i in range(12):
        for s in(-1,1):caixa(bm,s*1.24-.12,s*1.24+.12,i*.52+.01,i*.52+.51,-.5-.02*i,.34-.02*i,.012)
    for f in(1.6,3.3,5.0):caixa(bm,-1.3,1.3,f-.28,f+.28,Z(A['rio'])-.8,-.5,.02)
with local(g('borda',m_borda,.02),MU+.1,pg['v'],1,0) as bm:
    for i in range(12):
        for s in(-1,1):caixa(bm,s*1.24-.17,s*1.24+.17,i*.52+.005,i*.52+.515,.34-.02*i,.43-.02*i,.006)
exec(open(os.path.join(DIR,'ornamentos.py')).read())
# cerca viva ao pé dos muros
def sebe(u0,v0,u1,v1,h,esc=36,passo=.55,ps=FL,z=None,falha=-9):
    l=math.hypot(u1-u0,v1-v0);n=int(l/passo)
    for i in range(n):
        t=(i+R.uniform(.2,.8))/n;u,v=u0+(u1-u0)*t+R.uniform(-.1,.1),v0+(v1-v0)*t+R.uniform(-.1,.1)
        if ruido(u,v,.33,21)<falha:continue
        pintura(R.choice(ps),u,v,h,esc*R.uniform(.75,1.25),R.random()<.5,.2,z=z)
VD=['terrain_bank_bush','terrain_arbustos_baixos','terrain_sub_bosque','terrain_samambaias','terrain_flores_brancas','terrain_capim_baixo']
sebe(-9.2,14.75,-4.6,14.75,0,30,.5,VD);sebe(-2,14.75,2.4,14.75,0,30,.5,VD);sebe(4.75,8.6,4.75,12.2,0,30,.5,VD);sebe(-17,14.75,-9.6,14.75,0,32,.5,VD)
sebe(12.3,-17,12.3,-9.6,0,30,.5,VD);sebe(10.6,-7.6+.2,12.2,-9.2+.2,0,30,.5,VD);sebe(-9,4.75,-8,4.75,A['sul'],28,.4,VD);sebe(-4.4,4.75,2.4,4.75,A['sul'],28,.5,VD);sebe(4.75,-7.3,4.75,-7.2,0,28,.5,VD)
sebe(-18.2,9.3,-11.6,9.3,A['encosta'],28,.5,VD)
# ao pé da muralha, por fora
sebe(MU+.95,-20,MU+.95,-2.6,A['rio'],52,.8,VD+['terrain_urze','terrain_flores_vermelhas'],Z(A['rio'])+.05,-.02);sebe(MU+.95,2.2,MU+.95,MV,A['rio'],52,.8,VD+['terrain_urze'],Z(A['rio'])+.05,-.02);sebe(-26,MV+.95,MU,MV+.95,A['rio'],52,.8,VD+['terrain_urze','terrain_flores_vermelhas'],Z(A['rio'])+.05,-.02)
# ---------- natureza ----------
def altz(u,v):return Z(baixo_de(u,v))
def arvore(u,v):
    k=ruido(u,v,.13,40);q=RA.random()
    if k>.22:return RA.choice(['pinheiros','ward_nature_2','ward_nature_2','pinheiros'])
    if k<-.42 or -24<u<-20 and v<2 and q<.45 or q<.05:return RA.choice(['ward_nature_4','carvalho'])
    return RA.choice(['ward_nature_1','ward_nature_3','ward_nature_3','ward_nature_1','ward_nature_2'])
PED=['ward_nature_5','map_rock','ward_nature_6','terrain_pedras_musgo','prop_bush','ward_nature_7']
RA=random.Random(77);postos=[]
def declive(u,v,d=.45):
    q=[baixo_de(u+a,v+b) for a,b in((-d,0),(d,0),(0,-d),(0,d))];return max(q)-min(q)
def livre(u,v,d):
    if any(math.hypot(u-a,v-b)<max(d,c) for a,b,c in postos):return False
    postos.append((u,v,d));return True
for _ in range(6800):
    u,v=RA.uniform(-40,54),RA.uniform(-44,54);x,y=32*(u-v),20*(u+v)
    if abs(x)>1330 or y<-1500 or y>1500:continue
    dentro_muro=u<MU+.4 and v<MV+.4;h=baixo_de(u,v)
    if not dentro_muro:
        if h<A['rio']+10:continue
        if abs(v-pg['v'])<1.9 and u>MU:continue
        if RA.random()<.82:
            if declive(u,v)<46 and ruido(u,v,.2,60)>-.34 and livre(u,v,1.7):pintura(arvore(u,v),u,v,h,RA.uniform(135,215),RA.random()<.5,.09,z=altz(u,v)-.05,cor=RA.choice([(1,1,1),(.86,.92,.86),(.94,.97,.88)]))
        elif livre(u,v,1.3):pintura(RA.choice(PED),u,v,h,RA.uniform(70,130),RA.random()<.5,.1,z=altz(u,v)-.05)
        continue
    if u<-20.9 or v<-19.2:
        if -9.6<u<4.6 and v>-24.2:continue
        if u<-20.9 and 9<v<15 and u>-22:continue
        if RA.random()<.74:
            if declive(u,v)<60 and ruido(u,v,.22,61)>-.30 and livre(u,v,1.5):pintura(arvore(u,v),u,v,h,RA.uniform(120,205),RA.random()<.5,.09,z=altz(u,v)-.06,cor=RA.choice([(1,1,1),(.82,.90,.84),(.92,.96,.88)]))
        elif livre(u,v,1.3):pintura(RA.choice(PED),u,v,h,RA.uniform(80,170),RA.random()<.5,.1,z=altz(u,v)-.08)
k=0
for _ in range(11000):
    if k>640:break
    u,v=RA.uniform(-40,52),RA.uniform(-44,52);x,y=32*(u-v),20*(u+v)
    if abs(x)>1180 or not(u<-20.9 or v<-19.4 or u>MU+3 or v>MV+3) or -9.9<u<5.4 and v>-24.2 and v<-18:continue
    h=baixo_de(u,v)
    if h<A['rio']+12 or y-h<-1400 or y-h>1180 or abs(v-pg['v'])<1.7 and u>MU:continue
    if any(math.hypot(u-a,v-b)<.7 for a,b,_c in postos[-260:]):continue
    postos.append((u,v,.3));k+=1;pintura(RA.choice(['terrain_sub_bosque','terrain_samambaias','terrain_arbustos_baixos','terrain_pedras_musgo','terrain_rochas_plana','terrain_bank_stones','terrain_grama_solo','terrain_urze','terrain_flores_brancas']),u,v,h,RA.uniform(44,86),RA.random()<.5,.2,z=altz(u,v)+.02)
exec(open(os.path.join(DIR,'rochas.py')).read())
# relva, pedras e flores soltas
SOLTOS=['terrain_capim_baixo','terrain_grama_solo','terrain_tapete_musgo','terrain_pedras_musgo','terrain_trevo_flor_amarela','terrain_flores_brancas','terrain_folhas_secas','terrain_samambaias','terrain_bank_stones','terrain_urze']
def solto(u,v):
    for n_,p in PAT.items():
        if dentro(p,u,v):return A[n_],borda(p,u,v)
    if any(dentro(p,u,v) for p in P['lagos']):return None
    if -20.5<u<-5.9 and -18.6<v<-5:return None
    return 0,9
k=0
for _ in range(9000):
    if k>620:break
    u,v=RA.uniform(-20,MU-1.5),RA.uniform(-18,MV-1.5);s=solto(u,v)
    if not s or s[1]<.75 or lote_em(u,v,s[0],.18) or deco_em(u,v,s[0],.2):continue
    h=s[0];rd=rua_dist(u,v,h)
    if abs(u-v+1.5)<2.6 and -29<u+v<-12 or h==A['praca'] and via_regia(u,v)<.35:continue
    if rd<.55 or h==0 and -2.6<v<2.1 and u>5 or h==0 and (u<MU-4.4 and False):continue
    if h in(A['rei'],A['praca']) and not(s[1]<1.3):continue
    if h==A['oeste'] and rd<1.0 or math.hypot(u-fu,v-fv)<4 and h==A['praca']:continue
    if any(math.hypot(u-a,v-b)<.6 for a,b,_c in postos[-160:]):continue
    postos.append((u,v,.3));o=pintura(RA.choice(SOLTOS),u,v,h,RA.uniform(24,46)*(1.25 if h==0 else 1),RA.random()<.5,.22);k+=1
    if h==A['praca'] and no_patio(u,v,.4):bpy.data.objects.remove(o)      # sai depois de sorteada: as outras continuam onde estavam
if ETAPA is not None:exec(open(os.path.join(DIR,'etapas.py')).read())   # estágios da reconstrução
fechar()

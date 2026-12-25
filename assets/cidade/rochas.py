# Rochas naturais: paredão das cachoeiras, encostos dos patamares e margens (executado por cenas.py).
R3=random.Random(91)
def fila(u0,v0,u1,v1,passo,tam,zf,alto=(.9,1.5),desv=.35,desce=.35):
    l=math.hypot(u1-u0,v1-v0);n=max(1,int(l/passo))
    for i in range(n):
        t=(i+R3.uniform(.15,.85))/n;u,v=u0+(u1-u0)*t+R3.uniform(-desv,desv),v0+(v1-v0)*t+R3.uniform(-desv,desv);k=R3.uniform(*tam);rochedo(u,v,(zf(u,v) if callable(zf) else zf)-k*desce,k,R3.uniform(*alto))
natz=lambda u,v:Z(baixo_de(u,v))
# paredão da lagoa: camadas de rocha com recuos, deixando os três leitos das quedas
QUEDAS=P.get('quedas') or [(-4.5,-23.2,1.35),(-1.9,-23.3,.55),(1.3,-23.2,.85)]
def leito(u,folga=.25):return any(abs(u-a)<w+folga for a,b,w in QUEDAS)
for (zz,dv_,ta) in((A['praca']-25,.15,(.55,1.0)),(A['praca']+45,-.1,(.6,1.1)),(A['praca']+110,-.35,(.6,1.1)),(A['praca']+175,-.65,(.6,1.2))):
    u=-10.4
    while u<6.4:
        if not leito(u):rochedo(u,-23.55+dv_+R3.uniform(-.2,.2),Z(zz)-.4,R3.uniform(*ta),R3.uniform(1.0,1.7))
        u+=R3.uniform(.55,.95)
# degraus de rocha dentro das quedas e blocos molhados no pé
for a,b,w in QUEDAS:
    for q in(.33,.62):rochedo(a+R3.uniform(-w,w)*.6,b-.25,Z(A['praca']-13+(188*q)),R3.uniform(.22,.34),R3.uniform(.6,.9))
    for _ in range(int(3+w*4)):rochedo(a+R3.uniform(-w-.5,w+.5),b+R3.uniform(.35,.9),Z(A['praca']-13)-.18,R3.uniform(.16,.36),R3.uniform(.6,.95))
# margens da lagoa e do fosso
fila(-10.0,-23.0,-10.0,-19.2,.7,(.35,.8),lambda u,v:Z(A['praca']-30),(.8,1.3));fila(5.3,-23.2,5.3,-18.9,.6,(.4,.9),lambda u,v:Z(A['praca']-30),(.9,1.5))
# atrás do patamar do rei, dos lados e atrás dos outros patamares: rocha que sobe até o parapeito
fila(-20.75,-18.9,-20.75,-8.6,.75,(.55,1.15),Z(A['rei'])-1.5,(1.0,1.7),.25);fila(-20.3,-19.25,-9.9,-19.25,.8,(.55,1.1),Z(A['rei'])-1.9,(1.0,1.7),.25)
fila(-21.0,-5.3,-21.0,8.8,.8,(.4,.9),Z(A['oeste'])-.75,(.8,1.4),.25);fila(-19.1,9.2,-19.1,13.6,.7,(.35,.7),Z(A['encosta'])-.6,(.8,1.2),.2)
fila(5.2,-19.0,12.4,-19.0,.8,(.4,.9),Z(A['leste'])-.6,(.8,1.4),.25)
fila(12.7,-18.6,19.5,-18.6,.55,(.22,.5),natz,(.6,.95),.45,.55)
for _ in range(26):u_,v_=R3.uniform(12.8,20.6),R3.uniform(-20.5,-15.2);pintura(R3.choice(['terrain_bank_bush','terrain_arbustos_baixos','terrain_samambaias','terrain_sub_bosque','terrain_urze','terrain_flores_brancas']),u_,v_,0,R3.uniform(34,58),R3.random()<.5,.2,z=natz(u_,v_)) if not lote_em(u_,v_,0,.3) else None
fila(-17.8,15.2,-20.2,17.8,.9,(.25,.5),natz,(.7,1.1),.4)
# vegetação que quebra o encontro entre rocha e pedra lavrada
def tufos(u0,v0,u1,v1,passo,h,esc=(30,52),ps=('terrain_bank_bush','terrain_arbustos_baixos','terrain_samambaias','terrain_sub_bosque','terrain_urze','terrain_capim_baixo')):
    l=math.hypot(u1-u0,v1-v0);n=max(1,int(l/passo))
    for i in range(n):t=(i+R3.uniform(.1,.9))/n;u,v=u0+(u1-u0)*t+R3.uniform(-.18,.18),v0+(v1-v0)*t+R3.uniform(-.18,.18);pintura(R3.choice(ps),u,v,h,R3.uniform(*esc),R3.random()<.5,.2)
tufos(-20.45,-18.6,-20.45,-8.4,.62,A['rei']-4);tufos(-20.0,-18.95,-9.8,-18.95,.62,A['rei']-4);tufos(-20.9,-5.0,-20.9,8.8,.7,A['oeste']-2);tufos(5.0,-18.9,11.8,-18.9,.6,A['leste']-2);tufos(-18.9,9.0,-18.9,13.2,.6,A['encosta']-2)
for (u,v,w,i) in((-21.6,-15.5,150,'pinheiros'),(-21.9,-10.6,140,'ward_nature_2'),(-17.4,-20.2,150,'ward_nature_3'),(-12.4,-20.3,140,'pinheiros'),(-21.9,-1.4,150,'ward_nature_1'),(-22.0,4.6,150,'ward_nature_3'),(8.4,-20.4,150,'ward_nature_2'),(11.6,-20.6,150,'ward_nature_1')):pintura(i,u,v,0,w,R3.random()<.5,.09,z=max(natz(u,v),Z(A['rei'] if u<-11 and v<-8 else 60))-.35)
# pedras no encontro da muralha com o rio
for u0,v0,u1,v1 in((MU+1.0,-22,MU+1.0,-3.6),(MU+1.0,3.2,MU+1.0,MV+.6),(-26,MV+1.0,MU+.6,MV+1.0)):fila(u0,v0,u1,v1,1.35,(.16,.42),Z(A['rio'])-.10,(.6,1.0),.28,.3)

# Gente da cidade: guarda, pátio militar e o comandante escolhido no cadastro, com corpo inteiro.
# Mesmos ossos e passos das tropas do mapa (modelos.py), em folha maior porque a câmera da cidade chega mais perto.
# O comandante repete o que se vê no retrato de cada personagem (pele, cabelo, barba, coroa, manto e armadura). Só os 24 retratos
# próprios do jogo têm corpo: foto enviada pelo jogador nunca vira modelo.
from modelos import *
from cenas import cavaleiro,redeas,folha,FOLHAS,HUM,CAV,SOLD,ARQ,armas_inf,marcha_inf,arq_marcha,cav_quadro,sentinela
ESC=1.3
OITO=list(range(8));QUATRO=[1,3,5,7]
HUMP=(90,100,45,80)            # janela justa: só o corpo, a capa e a lâmina erguida
def cidade(nome,quadros,ms,janela=HUMP,passo=0,dirs=None):
    d=folha(nome,quadros,ms,janela,passo,dirs)
    def dec(fn):r=d(fn);FOLHAS[nome]['escala']=ESC;return r
    return dec
S_=lambda q,n:math.sin(TAU*q/n)

# ------------------------------------------------------------------ cores dos personagens
MATS.update({
 'p_escura':((.150,.066,.032),.6,0,.08,20,0),'p_media':((.300,.150,.078),.65,0,.08,20,0),'p_morena':((.430,.225,.125),.7,0,.08,20,0),'p_clara':((.600,.345,.225),.7,0,.08,20,0),
 'c_preto':((.014,.010,.008),.55,0,.4,40,.8),'c_castanho':((.070,.034,.015),.7,0,.45,40,.8),'c_grisalho':((.270,.260,.250),.8,0,.35,40,.8),'c_ruivo':((.330,.075,.014),.7,0,.4,40,.8),
 'c_loiro':((.520,.325,.100),.7,0,.35,40,.8),'c_branco':((.700,.680,.620),.8,0,.2,40,.8),
 'm_azul':((.016,.032,.095),.95,0,.3,10,.6),'m_verde':((.018,.072,.026),.95,0,.3,10,.6),'m_ferrugem':((.300,.068,.018),.95,0,.3,10,.6),'m_ocre':((.430,.240,.035),.95,0,.3,10,.6),
 'm_vinho':((.150,.012,.020),.95,0,.3,10,.6),'m_rubro':((.270,.018,.018),.95,0,.3,10,.6),'m_roxo':((.070,.018,.100),.95,0,.3,10,.6),'m_marrom':((.105,.056,.026),.95,0,.35,10,.7),
 'm_marfim':((.640,.545,.390),.95,0,.15,10,.5),'m_musgo':((.022,.060,.030),.95,0,.3,10,.6),
 'placa':((.300,.290,.270),.34,.85,.25,8,.2),'placa_escura':((.075,.072,.078),.34,.85,.35,8,.3),'pelagem':((.270,.205,.140),.98,0,.6,30,1.0),
})
def cabeca_nobre(ob,MH,r):
    pele=r['pele'];pelo=r.get('pelo','c_castanho');fem=r.get('fem');R3=MH.to_3x3()
    ob.bola(pele,MH@V(0,0,0),(.098,.088 if fem else .093,.115 if fem else .119),rot=MH)
    ob.bola(pele,MH@V(.052,0,-.070),(.050,.050 if fem else .066,.042 if fem else .052),rot=MH,n=10,m=7)       # queixo
    ob.bola(pele,MH@V(.096,0,-.006),(.024,.015,.028),rot=MH,n=8,m=6)
    for s in (1,-1):
        ob.bola('olho',MH@V(.090,s*.033,.020),(.008,.015,.009),rot=MH,n=6,m=4)
        ob.tubo(pelo,[MH@V(.094,s*.018,.042),MH@V(.090,s*.052,.044)],.0065,n=5)                              # sobrancelha
        ob.bola(pele,MH@V(-.005,s*.092,0),(.020,.013,.028),rot=MH,n=8,m=6)
        if r.get('brinco'):ob.bola('ouro',MH@V(.004,s*.100,-.045),(.010,.010,.020),n=6,m=5)
    # barba
    b=r.get('barba_tipo')
    if b in ('cheia','longa','trancada'):
        ob.bola(pelo,MH@V(.046,0,-.074),(.064,.076,.060),rot=MH,rugoso=.2);ob.tubo(pelo,[MH@V(.092,.040,-.040),MH@V(.108,0,-.030),MH@V(.092,-.040,-.040)],.013,n=6)
        if b=='longa':ob.tubo(pelo,[MH@V(.070,0,-.10),MH@V(.105,0,-.20),MH@V(.095,0,-.30)],[(.070,.045),(.062,.040),(.018,.014)],n=10)
        if b=='trancada':
            for s in (1,-1):ob.tubo(pelo,[MH@V(.080,s*.022,-.11),MH@V(.110,s*.026,-.18),MH@V(.104,s*.024,-.25)],[.024,.019,.012],n=7);ob.bola('ouro',MH@V(.106,s*.025,-.235),.017,n=7,m=5)
    elif b=='curta':ob.bola(pelo,MH@V(.044,0,-.070),(.062,.073,.050),rot=MH,rugoso=.1);ob.tubo(pelo,[MH@V(.092,.034,-.042),MH@V(.106,0,-.034),MH@V(.092,-.034,-.042)],.009,n=6)
    elif b=='bigode':ob.tubo(pelo,[MH@V(.080,.055,-.058),MH@V(.108,0,-.034),MH@V(.080,-.055,-.058)],[.010,.018,.010],n=7)
    elif b=='cavanhaque':ob.bola(pelo,MH@V(.086,0,-.096),(.022,.026,.036),rot=MH,n=8,m=6);ob.tubo(pelo,[MH@V(.092,.032,-.044),MH@V(.106,0,-.034),MH@V(.092,-.032,-.044)],.007,n=6)
    # cabelo
    c=r.get('cabelo','curto')
    if c!='calvo':
        vol={'cacheado':1.13,'volume':1.30}.get(c,1.0);ob.bola(pelo,MH@V(-.026,0,.032),(.106*vol,.104*vol,.106*vol),rot=MH,rugoso={'cacheado':.42,'volume':.42}.get(c,.16),semente=3)
    if c in ('longo','tranca','trancas'):
        ob.tubo(pelo,[MH@V(-.055,0,.05),MH@V(-.115,0,-.06),MH@V(-.135,0,-.20),MH@V(-.120,0,-.34 if fem else -.24)],[(.092,.070),(.108,.058),(.098,.048),(.040,.022)],n=12,ref=R3@V(0,1,0))
        for s in (1,-1):ob.tubo(pelo,[MH@V(.020,s*.090,.040),MH@V(.000,s*.112,-.07),MH@V(-.030,s*.122,-.18)],[.034,.036,.016],n=8)
    if c in ('tranca','trancas'):
        lados=(1,-1) if c=='trancas' else (-1,)
        for s in lados:
            pts=[MH@V(.030,s*.100,-.03+(-.055*i))+V(.018*i,0,0) for i in range(8)]
            ob.tubo(pelo if s<0 or not r.get('mecha') else r['mecha'],pts,[.026+.007*(i%2) for i in range(7)]+[.010],n=8);ob.bola('ouro',pts[-2],.022,n=7,m=5)
    if c=='coque':ob.bola(pelo,MH@V(-.135,0,.045),(.055,.062,.055),rot=MH,rugoso=.2);ob.tubo(pelo,[MH@V(.060,.060,.085),MH@V(-.01,.108,.055),MH@V(-.10,.070,.02)],[.022,.026,.020],n=7);ob.tubo(pelo,[MH@V(.060,-.060,.085),MH@V(-.01,-.108,.055),MH@V(-.10,-.070,.02)],[.022,.026,.020],n=7)
    if c=='no':ob.bola(pelo,MH@V(-.045,0,.160),(.042,.042,.046),rot=MH);ob.tubo('ouro',[MH@V(-.12,.03,.158),MH@V(.03,-.03,.162)],.008,n=6);ob.tubo(pelo,[MH@V(-.06,0,.04),MH@V(-.12,0,-.08),MH@V(-.13,0,-.24)],[(.080,.060),(.085,.045),(.030,.020)],n=10,ref=R3@V(0,1,0))
    # o que vai sobre a cabeça
    t=r.get('topo');ref=R3@V(1,0,0)
    if t in ('coroa','coroa_ferro'):
        m='ouro' if t=='coroa' else 'ferro';ob.tubo(m,[MH@V(-.012,0,.066),MH@V(-.012,0,.108)],[(.118,.112),(.124,.118)],n=20,ref=ref,tampas=False)
        for i in range(8):
            a=TAU*i/8;q=V(-.012+.122*math.cos(a),.116*math.sin(a),.104);ob.tubo(m,[MH@q,MH@(q+V(.006*math.cos(a),.006*math.sin(a),.050))],[.017,.004],n=6)
            if i%2==0:ob.bola('m_rubro',MH@(q+V(.004*math.cos(a),.004*math.sin(a),-.018)),.011,n=6,m=4)
    elif t=='tiara':ob.tubo('ouro',[MH@V(.106,0,.088),MH@V(.065,.082,.092),MH@V(-.03,.118,.085)],.011,n=6);ob.tubo('ouro',[MH@V(.106,0,.088),MH@V(.065,-.082,.092),MH@V(-.03,-.118,.085)],.011,n=6);ob.bola('m_rubro',MH@V(.112,0,.098),.016,n=7,m=5);ob.tubo('ouro',[MH@V(.106,0,.094),MH@V(.100,0,.132)],[.013,.003],n=6)
    elif t=='turbante':
        ob.bola('m_vinho',MH@V(-.020,0,.095),(.135,.132,.088),rot=MH,n=14,m=10)
        for i,(z,rr) in enumerate(((.060,.128),(.088,.142),(.118,.132))):ob.tubo('m_vinho' if i!=1 else 'm_ocre',[MH@V(-.018+(rr)*math.cos(a),(rr-.004)*math.sin(a),z+.018*math.sin(a*1+i*1.3)) for a in [TAU*k/18 for k in range(19)]],.024 if i!=1 else .016,n=7,tampas=False)
        ob.tubo('m_vinho',[MH@V(-.10,-.07,.05),MH@V(-.13,-.10,-.10),MH@V(-.10,-.12,-.26)],[(.040,.022),(.050,.022),(.030,.014)],n=8)
    elif t=='capuz':
        m=r['capa'];ob.bola(m,MH@V(-.040,0,.034),(.132,.130,.136),rot=MH,n=14,m=10);ob.tubo(m,[MH@V(-.10,0,.07),MH@V(-.165,0,.00),MH@V(-.18,0,-.09)],[.082,.048,.010],n=10)
        ob.aro(m,MH@V(.046,0,.004),R3@V(1,0,-.1),.110,.027,n=18);anel_torso(ob,m,MH,[(-.20,.140,.185,-.015),(-.115,.110,.130,-.015),(-.06,.088,.098,-.02)],tampa=False)
    elif t=='veu':
        m='m_marfim';ob.bola(m,MH@V(-.034,0,.040),(.126,.122,.126),rot=MH,n=14,m=10);ob.grade(m,[[MH@V(-.050-.085*math.cos(a)*(1+.1*i),(.118+.030*i)*math.sin(a),.05-.105*i) for a in [(-.62+k*.155)*PI for k in range(9)]] for i in range(5)])
        ob.aro('ouro',MH@V(.040,0,.012),R3@V(1,0,-.1),.112,.011,n=18);ob.bola('ouro',MH@V(.106,0,.075),.013,n=6,m=5)

def nobre(**k):
    fem=k.get('fem');capa=k.get('capa');r=dict(cabeca=cabeca_nobre,chapeu=None,barba=False,manga=k.get('tunica'),calca='couro2' if fem else 'calca',emblema=False,correia=not fem,barra='ouro',luva='couro2',saia_comp=.66 if fem else .40,capa_comp=.98,gola='ouro' if not k.get('armadura') else None)
    r.update(k)
    if k.get('armadura'):r.update(manga=k.get('manga','malha'),ombreira=k['armadura'] if k['armadura']!='malha' else None,luva=k['armadura'] if k['armadura']!='malha' else 'couro',joelheira=k['armadura'] if k['armadura']!='malha' else None,calca='malha',saia_comp=.32)
    if k.get('robe'):r['saia_comp']=.62
    return r
F=dict(fem=True,brinco=True)
PERSONAGENS={
 'alda':nobre(**F,pele='p_escura',pelo='c_grisalho',cabelo='cacheado',tunica='m_azul',capa='m_azul'),
 'iara':nobre(**F,pele='p_morena',pelo='c_preto',cabelo='longo',topo='tiara',tunica='m_verde',capa='m_verde'),
 'maura':nobre(**F,pele='p_clara',pelo='c_ruivo',cabelo='longo',tunica='m_ferrugem',capa='m_ferrugem',gola='couro'),
 'cora':nobre(**F,pele='p_clara',pelo='c_preto',cabelo='curto',topo='capuz',tunica='m_ocre',capa='m_ocre'),
 'nara':nobre(**F,pele='p_escura',pelo='c_preto',cabelo='tranca',tunica='m_vinho',capa='m_vinho'),
 'elisa':nobre(**F,pele='p_clara',pelo='c_loiro',cabelo='tranca',tunica='m_musgo',capa='m_musgo',gola='m_marfim'),
 'governador':nobre(pele='p_morena',pelo='c_castanho',cabelo='curto',barba_tipo='cheia',topo='coroa_ferro',tunica='m_vinho',capa='m_vinho'),
 'rui':nobre(pele='p_morena',pelo='c_preto',cabelo='cacheado',tunica='malha',armadura='malha',gola='malha',barra='couro'),
 'raul':nobre(pele='p_morena',pelo='c_preto',cabelo='calvo',barba_tipo='cheia',tunica='couro',manga='m_marrom',capa='m_marrom',gola='couro2',capa_comp=.7),
 'enzo':nobre(pele='p_clara',pelo='c_castanho',cabelo='cacheado',tunica='placa_escura',armadura='placa_escura',capa='m_roxo'),
 'gil':nobre(pele='p_clara',pelo='c_grisalho',cabelo='curto',barba_tipo='bigode',topo='capuz',tunica='m_marrom',capa='m_marrom',gola='couro',robe=True),
 'bento':nobre(pele='p_morena',pelo='c_preto',cabelo='cacheado',barba_tipo='cheia',tunica='malha',armadura='malha',capa='m_rubro',barra='couro'),
 'rainha':nobre(**F,pele='p_escura',pelo='c_preto',cabelo='volume',topo='tiara',tunica='m_vinho',capa='m_vinho'),
 'matriarca':nobre(**F,pele='p_clara',pelo='c_grisalho',cabelo='coque',tunica='m_azul',capa='m_azul'),
 'maritima':nobre(**F,pele='p_clara',pelo='c_preto',cabelo='trancas',mecha='c_grisalho',tunica='m_vinho',capa='m_marrom'),
 'princesa':nobre(**F,pele='p_morena',pelo='c_preto',cabelo='curto',topo='veu',tunica='m_vinho',capa='m_marfim'),
 'loba':nobre(**F,pele='p_clara',pelo='c_ruivo',cabelo='tranca',tunica='m_vinho',capa='m_vinho',peles=True,gola=None),
 'capita':nobre(fem=True,pele='p_clara',pelo='c_preto',cabelo='cacheado',tunica='placa',armadura='placa',capa='m_vinho'),
 'guardiao':nobre(pele='p_escura',pelo='c_preto',cabelo='curto',barba_tipo='curta',tunica='m_marrom',capa='m_ocre'),
 'velhorei':nobre(pele='p_clara',pelo='c_branco',cabelo='longo',barba_tipo='longa',topo='coroa',tunica='m_vinho',capa='m_vinho',robe=True),
 'mestre':nobre(pele='p_clara',pelo='c_preto',cabelo='no',barba_tipo='cavanhaque',tunica='m_vinho',capa=None,robe=True),
 'emir':nobre(pele='p_morena',pelo='c_preto',cabelo='calvo',barba_tipo='cheia',topo='turbante',tunica='m_marrom',capa='m_vinho',robe=True),
 'jarl':nobre(pele='p_clara',pelo='c_loiro',cabelo='longo',barba_tipo='trancada',tunica='m_marrom',capa='m_marrom',peles=True,gola=None),
 'campeao':nobre(pele='p_clara',pelo='c_castanho',cabelo='cacheado',barba_tipo='curta',tunica='placa_escura',armadura='placa_escura',capa=None),
}
def comandante(ob,p,r):
    j=humano(ob,p,r);MT=j['MT'];MQ=j['MQ']
    if r.get('peles'):
        for i in range(13):
            a=TAU*i/13;ob.bola('pelagem',MT@V(-.015+.135*math.cos(a),.205*math.sin(a),.475+.025*math.cos(a*2)),(.075,.070,.055),rugoso=.5,semente=i,n=9,m=7)
        ob.bola('ouro',MT@V(.165,.06,.40),(.018,.040,.040),rot=MT,n=8,m=6)
    elif r.get('capa'):ob.bola('ouro',MT@V(.130,.085,.455),(.018,.034,.034),rot=MT,n=8,m=6)                  # broche do manto
    # espada embainhada no lado esquerdo
    a=MQ@V(.06,.215,.04);b=MQ@V(-.36,.265,-.44);d=(b-a).normalized()
    ob.tubo('couro2',[a,b],[(.030,.016),(.020,.011)],n=8);ob.tubo('ouro',[b-d*.05,b],[(.024,.014),(.012,.008)],n=8);ob.tubo('ouro',[a-V(.0,0,0)-d*.015,a+d*.03],[(.035,.020)]*2,n=8)
    ob.tubo('ouro',[a-d*.03+V(.0,-.085,.02),a-d*.03+V(.0,.085,-.02)],.013,n=6);ob.tubo('couro',[a-d*.03,a-d*.17],.017,n=7);ob.bola('ouro',a-d*.19,.026,n=8,m=6)
    j['pomo']=a-d*.17;return j
def base_com(q,n):
    s=S_(q,n);p=pose_base();p.update(pelvis=V(0,0,.918+.007*s),peE=V(.07,.13,TORNO),peD=V(-.07,-.14,TORNO),lean=.0+.010*s,maoE=V(.10,.26,.98),cotE=V(-.6,1,-.2),maoD=V(.04,-.30,.90+.010*s),vento=.12,onda=TAU*q/n);return p
def _cria(id,r):
    @cidade('com_%s_parado'%id,4,300,dirs=QUATRO)
    def _(ob,q,n,d,r=r):
        p=base_com(q,n);p['cab']=[0,.28,0,-.22][q];comandante(ob,p,r)
    @cidade('com_%s_andar'%id,8,118,passo=ANDAR_P*.92,dirs=QUATRO)
    def _(ob,q,n,d,r=r):
        p=pose_andar(q/n,ANDAR_P*.92);c=math.cos(TAU*q/n);p['maoE']=V(.10-.05*c,.27,.97);p['cotE']=V(-.6,1,-.2);p['vento']=.42;p['lean']=.04;comandante(ob,p,r)
    # 0-3 ordem (ergue, aponta, sustenta, baixa) · 4-6 punho ao peito, em resposta à continência
    @cidade('com_%s_ordem'%id,7,170,dirs=[1,3,7])
    def _(ob,q,n,d,r=r):
        p=base_com(q%4,4);m=[V(.18,-.30,1.25),V(.50,-.16,1.62),V(.54,-.12,1.58),V(.24,-.30,1.15),V(.20,-.16,1.18),V(.17,-.02,1.27),V(.17,-.02,1.26)][q];p.update(maoD=m,cotD=V(-.4,-1,-.3) if q in (0,3) else V(.1,-1,-.6),giroO=[.06,.20,.20,.06,0,0,0][q],cab=[0,-.12,-.12,0,0,0,0][q],lean=[0,.05,.05,.02,0,.05,.03][q],cabp=.12 if q==5 else 0);comandante(ob,p,r)
for _id,_r in PERSONAGENS.items():_cria(_id,_r)

# ------------------------------------------------------------------ tropa do pátio
def firme(q,n):
    """Posição de sentido, com o peso trocando devagar."""
    s=S_(q,n);p=pose_base();p.update(pelvis=V(0,0,.922+.006*s),peE=V(.03,.09,TORNO),peD=V(.0,-.09,TORNO),lean=.0+.006*s,vento=.08,onda=TAU*q/n);return p
@cidade('pinf_parado',4,300,dirs=QUATRO)
def _(ob,q,n,d):
    p=firme(q,n);p.update(maoE=V(.17,.27,1.04),maoD=V(.07,-.28,.90),cab=[0,0,.22,0][q]);j=humano(ob,p,SOLD);armas_inf(ob,j,(.05,-.04,.99))
@cidade('pinf_andar',8,105,passo=ANDAR_P,dirs=OITO)
def _(ob,q,n,d):
    j=humano(ob,marcha_inf(q/n),SOLD);armas_inf(ob,j,(.10+.05*math.cos(TAU*q/n),-.12,.98))
@cidade('pinf_continencia',4,190,dirs=QUATRO)
def _(ob,q,n,d):   # a espada sobe à frente do rosto, sustenta e volta
    p=firme(q,n);p.update(maoE=V(.17,.27,1.04),maoD=[V(.14,-.26,1.05),V(.24,-.05,1.36),V(.24,-.04,1.38),V(.16,-.24,1.08)][q],cotD=V(-.2,-1,-.5));j=humano(ob,p,SOLD);armas_inf(ob,j,(.02,0,1))
@cidade('pinf_treino',6,120,(130,120,58,90),dirs=QUATRO)
def _(ob,q,n,d):FOLHAS['infantaria_atacar']['cena'](ob,q,n,d)
@cidade('parq_parado',4,320,dirs=QUATRO)
def _(ob,q,n,d):
    p=firme(q,n);p.update(maoE=V(.13,.30,.98),maoD=V(.04,-.27,.90),cab=[0,-.22,0,0][q]);j=humano(ob,p,ARQ);aljava(ob,j['MT']);arco(ob,j['maoE'],(.8,.3,0),(.06,0,1))
@cidade('parq_andar',8,105,passo=ANDAR_P,dirs=OITO)
def _(ob,q,n,d):arq_marcha(ob,q/n)
@cidade('parq_treino',6,170,(150,110,72,86),dirs=QUATRO)
def _(ob,q,n,d):FOLHAS['arqueiro_atirar']['cena'](ob,q,n,d)
@cidade('pcav_parado',4,340,(150,170,75,128),dirs=QUATRO)
def _(ob,q,n,d):FOLHAS['cavalaria_parado']['cena'](ob,q*FOLHAS['cavalaria_parado']['quadros']//n,FOLHAS['cavalaria_parado']['quadros'],d)
@cidade('pcav_andar',8,120,(170,176,85,134),passo=1.5,dirs=OITO)
def _(ob,q,n,d):cav_quadro(ob,q/n,'passo',{},(.05,-.05,1))
OFI=roupa_soldado(capa='time',capa_comp=.92,ombreira='ouro',joelheira='aco',emblema=True,gola='ouro')
def penacho(ob,j):
    MH=j['MH']
    for i in range(5):ob.bola('time',MH@V(.03-.05*i,0,.215-.018*(i-1.2)**2),(.045,.026,.050),rugoso=.3,semente=i,n=8,m=6)
def porta(ob,j,q,n):
    """Porta-estandarte: haste firme e pano que respira."""
    m=j['maoD'];d=V(.03,-.02,1).normalized();a=m-d*.95;b=m+d*1.35;ob.tubo('madeira',[a,b],.021,n=7);ob.bola('ouro',b+d*.03,(.030,.030,.045),n=8,m=6);ob.tubo('madeira',[b-d*.06+V(0,-.02,0),b-d*.06+V(0,-.50,0)],.014,n=6)
    on=TAU*q/n;ob.grade('time',[[b-d*(.07+.11*i)+V(.035*(i/6)*math.sin(on-i*.8+k*.7),-.03-.46*k/5,-.05*(1-abs(k-2.5)/2.5)*(i==6)) for k in range(6)] for i in range(7)])
    ob.estrela('ouro',b-d*.40+V(.02,-.26,0),V(1,0,0),V(0,0,1),.12)
@cidade('pest_parado',4,260,(100,150,50,130),dirs=QUATRO)
def _(ob,q,n,d):p=firme(q,n);p.update(maoD=V(.22,-.24,1.10),maoE=V(.08,.27,.92));j=humano(ob,p,SOLD);porta(ob,j,q,n)
@cidade('pest_andar',8,105,(100,150,50,130),passo=ANDAR_P,dirs=OITO)
def _(ob,q,n,d):p=pose_andar(q/n);p.update(maoD=V(.24,-.22,1.10),cotD=V(-.4,-1,-.4));j=humano(ob,p,SOLD);porta(ob,j,q,n)
@cidade('pofi_parado',4,300,dirs=QUATRO)
def _(ob,q,n,d):p=firme(q,n);p.update(maoE=V(.10,.26,.98),maoD=V(.06,-.28,.92),cab=[0,.2,0,-.2][q]);j=humano(ob,p,OFI);penacho(ob,j);espada(ob,j['maoD'],(.05,-.04,.99))
@cidade('pofi_andar',8,110,passo=ANDAR_P,dirs=OITO)
def _(ob,q,n,d):p=marcha_inf(q/n);p['maoE']=V(.10,.27,.96);j=humano(ob,p,OFI);penacho(ob,j);espada(ob,j['maoD'],(.10,-.12,.98))
# guarda da cidade: a mesma sentinela do mapa, com as oito direções da ronda
@cidade('gua_parado',6,420,(84,130,42,112),dirs=QUATRO)
def _(ob,q,n,d):FOLHAS['sentinela_parado']['cena'](ob,q,n,d)
@cidade('gua_andar',8,115,(84,130,42,112),passo=ANDAR_P,dirs=OITO)
def _(ob,q,n,d):FOLHAS['sentinela_andar']['cena'](ob,q,n,d)

# ------------------------------------------------------------------ batedor montado (espionagem): um só cavaleiro, leve, sem lança nem escudo
MATS.update({'tordilho':((.300,.290,.270),.62,0,.28,5,.25),'crina_cinza':((.055,.052,.050),.75,0,.4,30,.6)})
BAT=dict(tunica='capuz',manga='couro',calca='couro2',chapeu='capuz',capuz_mat='capuz',emblema=False,saia_comp=.30,barra='couro2',capa='capuz',capa_comp=.80,gola='time',barba=False,luva='couro2')
CAVB=(176,146,88,112)
def batedor(ob,f,modo,extra,ov={}):
    o=dict(chave=ob.ilha,pelo='tordilho',crina='crina_cinza',estrela=False,f=f,grosso=.93,meias=True);o.update(ov)
    pt=cavalo(ob,f,modo,o);xairel(ob,pt,o)
    j=cavaleiro(ob,pt,dict(maoE=V(.36,.10,.20),maoD=V(.34,-.12,.20),cotE=V(-.5,.7,-.6),cotD=V(-.5,-.7,-.6))|extra,dict(roupa=BAT))
    redeas(ob,pt,j['maoE']);MT=j['MT'];on=TAU*f
    # faixa nas cores do reino, alforje e a ponta do cachecol ao vento
    ob.tubo('time',[MT@V(.12,-.16,.10),MT@V(.15,0,.28),MT@V(.08,.17,.44)],[(.012,.045)]*3,n=8)
    k={'galope':1.0,'passo':.35,'parado':.10}[modo]
    ob.tubo('time',[MT@V(-.10,.03,.46),MT@V(-.22-.16*k,.05+.03*math.sin(on),.40+.05*k),MT@V(-.30-.42*k,.05+.07*math.sin(on-1),.20+.24*k+.05*k*math.sin(on-1.6))],[(.040,.026),(.052,.016),(.010,.006)],n=8)
    W=pt['W']
    for s in (1,-1):ob.bola('couro',W(V(-.44,s*.40,1.16)),(.15,.07,.13),n=10,m=7);ob.tubo('couro2',[W(V(-.44,s*.47,1.24)),W(V(-.44,s*.475,1.10))],.018,n=5)
    ob.tubo('couro2',[W(V(-.50,-.24,1.56)),W(V(-.50,.24,1.56))],.085,n=10)
    return pt,j
@cidade('batedor_galope',10,64,CAVB,3.0)
def _(ob,q,n,d):
    f=q/n;c=math.sin(TAU*(f-.1));batedor(ob,f,'galope',dict(lean=.52+.09*c,cabp=-.34-.05*c,vento=1.0,onda=TAU*f,maoE=V(.42+.05*c,.10,.17),maoD=V(.40+.05*c,-.12,.17)))
@cidade('batedor_passo',8,120,CAVB,1.30)
def _(ob,q,n,d):
    f=q/n;batedor(ob,f,'passo',dict(lean=.10+.02*math.sin(TAU*2*f),vento=.25,onda=TAU*f,cab=.18*math.sin(TAU*f)))
@cidade('batedor_parado',8,300,CAVB)
def _(ob,q,n,d):
    f=q/n;s=math.sin(TAU*f);olha=[0,.10,.45,.62,.50,.05,-.40,-.30][q];alto=[0,0,.5,1,1,.4,0,0][q]
    # vigia: a mão sobe à testa enquanto olha em volta
    batedor(ob,f,'parado',dict(lean=.03+.015*s,vento=.12,onda=TAU*f,cab=olha,maoD=V(.34-.06*alto,-.12-.10*alto,.20+.62*alto),cotD=V(-.3,-1,-.2)))
@cidade('batedor_partir',6,95,CAVB)
def _(ob,q,n,d):
    emp=[-.05,-.20,-.32,-.20,0,0][q];batedor(ob,[0,0,0,.05,.42,.62][q],'parado' if q<4 else 'galope',dict(lean=[.10,.30,.44,.40,.40,.48][q],cabp=-.2,vento=[.2,.3,.5,.7,.9,1][q],onda=q*1.3),dict(empina=emp) if emp else {})

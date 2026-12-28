# Monta os sons do jogo: mistura gravações livres (fontes/), toques compostos aqui (tocados pelo FluidSynth) e vento, água, fogo e pedrisco sintetizados.
# Cada fonte tem autor, licença e endereço em catalogo.json; docs/CREDITOS.md e a tela de créditos saem do mesmo catálogo.
# Uso: python assets/sons/montar.py [FluidR3_GM.sf2]   (exige ffmpeg e fluidsynth; grava sons-dados.js na raiz)
import base64,json,os,struct,subprocess,sys,tempfile
import numpy as np
from scipy.signal import butter,sosfilt
AQUI=os.path.dirname(os.path.abspath(__file__));RAIZ=os.path.join(AQUI,'..','..');SR=48000;SF=sys.argv[1] if len(sys.argv)>1 else '/usr/share/sounds/sf2/FluidR3_GM.sf2'
CAT=json.load(open(os.path.join(AQUI,'catalogo.json')));USADAS=set()
def pcm(args):
    r=subprocess.run(['ffmpeg','-v','error',*args,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True);return np.frombuffer(r.stdout,np.float32).copy()
def f(nome,g=1.0,vel=1.0):
    p=next(os.path.join(AQUI,'fontes',nome+e) for e in ('.mp3','.ogg') if os.path.exists(os.path.join(AQUI,'fontes',nome+e)));USADAS.add(os.path.basename(p));a=pcm(['-i',p]);a=a/max(1e-6,np.abs(a).max())
    if vel!=1:a=np.interp(np.arange(0,len(a)-1,vel),np.arange(len(a)),a).astype(np.float32)
    return a*g
def mix(*partes,dur=None):
    """(instante em segundos, som)"""
    n=max(round(t*SR)+len(a) for t,a in partes);n=round(dur*SR) if dur else n;o=np.zeros(n,np.float32)
    for t,a in partes:
        i=round(t*SR);k=min(len(a),n-i)
        if k>0:o[i:i+k]+=a[:k]
    return o
def filtro(a,tipo,hz,ordem=2):return sosfilt(butter(ordem,hz,tipo,fs=SR,output='sos'),a).astype(np.float32)
def sala(a,g=.18,cauda=.5,semente=1):
    """Eco curto de pátio de pedra: ruído que decai, para as peças soltas soarem no mesmo lugar."""
    n=round(cauda*SR);r=np.random.default_rng(semente).standard_normal(n).astype(np.float32)*np.exp(-np.arange(n)/SR*9/cauda*.8);r=filtro(r,'lowpass',3200);r/=np.sqrt((r**2).sum())
    m=len(a)+n;w=np.fft.irfft(np.fft.rfft(a,m)*np.fft.rfft(r,m),m).astype(np.float32);o=np.zeros(m,np.float32);o[:len(a)]=a;return o+w*g
def desce(a,s):n=min(len(a),round(s*SR));a=a.copy();a[-n:]*=np.linspace(1,0,n)**1.5;return a
def nivel(a,rms,pico=.89):
    """Volume pela parte que soa (RMS de 50 ms mais alto), com teto de pico."""
    k=round(.05*SR);e=np.sqrt(np.convolve(a**2,np.ones(k)/k,'same').max());a=a*(rms/max(e,1e-6));p=np.abs(a).max();return a*min(1,pico/p) if p>pico else a
# ---------- toques compostos ----------
def toque(notas,dur,ganho=.7):
    """notas: (programa GM, canal, instante, duração, nota MIDI, força). Composição própria, em ré."""
    ev=[];vistos={}
    for pr,ch,t,d,n,v in notas:
        if vistos.get(ch)!=pr:ev.append((0,0,bytes([0xC0|ch,pr])));vistos[ch]=pr
        ev+=[(t,2,bytes([0x90|ch,n,v])),(t+d,1,bytes([0x80|ch,n,0]))]
    ev.sort(key=lambda e:(e[0],e[1]));b=b'';at=0
    def vl(x):
        o=[x&127];x>>=7
        while x:o.insert(0,(x&127)|128);x>>=7
        return bytes(o)
    for t,_,d in ev:q=round(t*960);b+=vl(q-at)+d;at=q
    b+=vl(960)+b'\xff\x2f\x00';mid=b'MThd'+struct.pack('>IHHH',6,0,1,480)+b'MTrk'+struct.pack('>I',len(b)+7)+b'\x00\xff\x51\x03\x07\xa1\x20'+b
    with tempfile.TemporaryDirectory() as d:
        m,w=os.path.join(d,'t.mid'),os.path.join(d,'t.wav');open(m,'wb').write(mid);subprocess.run(['fluidsynth','-ni','-q','-g',str(ganho),'-r',str(SR),'-F',w,SF,m],check=True,capture_output=True);a=pcm(['-i',w])
    USADAS.add('toques próprios');k=np.nonzero(np.abs(a)>.002)[0];a=a[max(0,k[0]-240):];return desce(a[:round(dur*SR)],.35)
TROMPA,TROMPETE,TIMPANO,HARPA,METAIS,SINO,CORDAS,CELESTA=60,56,47,46,61,14,48,8
LACOS=('vento','agua','fogo','chuva','aves','feira','cachoeira','passos_p','passos_m','passos_g','cascos','rodas','turba')
def rufo(t0,t1,n,v0,v1,passo=.055):
    k=int((t1-t0)/passo);return [(TIMPANO,2,t0+i*passo,.05,n,round(v0+(v1-v0)*i/max(1,k-1))) for i in range(k)]
# ---------- vento ----------
def vento(seg,semente,grave,agudo,vol=1.0):
    n=round(seg*SR);r=np.random.default_rng(semente);b=r.standard_normal(n).astype(np.float32);F=np.fft.rfft(b);w=np.fft.rfftfreq(n,1/SR);F*=1/np.maximum(w,30)**.55;b=np.fft.irfft(F,n).astype(np.float32)
    # rajadas periódicas no laço: soma de poucos ciclos inteiros
    t=np.arange(n)/n;g=.55+sum(a*np.sin(2*np.pi*(k*t+p)) for k,a,p in ((1,.16,.1),(2,.13,.43),(3,.08,.7),(5,.05,.2)))
    def faixa(lo,hi):G=np.fft.rfft(b)*(1/(1+(lo/np.maximum(w,1))**4))*(1/(1+(w/hi)**4));return np.fft.irfft(G,n).astype(np.float32)
    base=faixa(90,grave);asso=faixa(agudo*.8,agudo*1.25);base/=np.sqrt((base**2).mean());asso/=np.sqrt((asso**2).mean());USADAS.add('vento próprio');return (base*g+asso*.10*g**3).astype(np.float32)*vol
def laco(a,seg,troca=1.0):
    """Trecho que emenda em si mesmo: o fim se mistura ao começo; 0,1 s a mais serve de margem para o ponto de laço."""
    n=round(seg*SR);k=round(troca*SR);a=a[:n+k];q=np.linspace(0,1,k,dtype=np.float32);o=a[:n].copy();o[:k]=a[:k]*np.sqrt(q)+a[n:n+k]*np.sqrt(1-q);return np.concatenate([o,o[:round(.1*SR)]])
# ---------- água, fogo e terra: síntese própria ----------
def volta(partes,seg):
    """Soma peças num laço de `seg` segundos: o que passa do fim continua no começo, então não há emenda."""
    n=round(seg*SR);o=np.zeros(n,np.float32)
    for t,a in partes:np.add.at(o,(round(t*SR)+np.arange(len(a)))%n,a)
    return np.concatenate([o,o[:round(.1*SR)]])
def ruido(seg,semente,lo,hi,cor=.5):
    """Ruído contínuo no laço (feito na frequência), entre lo e hi, mais grave quanto maior a cor."""
    n=round(seg*SR);w=np.maximum(np.fft.rfftfreq(n,1/SR),1);q=np.random.default_rng(semente);G=w**-cor/(1+(lo/w)**4)/(1+(w/hi)**4);a=np.fft.irfft(G*np.exp(2j*np.pi*q.random(len(w))),n).astype(np.float32);return a/np.sqrt((a**2).mean())
def agua_laco(seg=14):
    """Córrego: bolhas (seno curto que sobe de tom enquanto apaga) sobre um chiado baixo."""
    q=np.random.default_rng(21);p=[]
    for _ in range(round(seg*62)):
        hz=float(np.exp(q.uniform(np.log(330),np.log(2400))));d=.012+18/hz*q.uniform(.6,1.5);t=np.arange(round(d*5*SR))/SR;p.append((q.random()*seg,(np.sin(2*np.pi*hz*(t+q.uniform(1,5)*t*t))*np.exp(-t/d)*np.minimum(1,t/.002)*q.uniform(.15,1)**2*(420/hz)**.35).astype(np.float32)))
    b=volta(p,seg);b/=np.sqrt((b**2).mean());n=ruido(seg,22,260,3200,.75);n=np.concatenate([n,n[:round(.1*SR)]]);t=np.arange(len(n))/(seg*SR);USADAS.add('água própria');return (b*.8+n*(.62+.14*np.sin(2*np.pi*3*t)+.08*np.sin(2*np.pi*(7*t+.3)))).astype(np.float32)
def fogo_laco(seg=9):
    """Fogueira: sopro grave que ondula e estalos secos de tamanhos diferentes, às vezes em rajada."""
    q=np.random.default_rng(31);p=[]
    for _ in range(round(seg*9)):
        t0=q.random()*seg
        for k in range(1 if q.random()<.7 else int(q.integers(2,6))):d=float(np.exp(q.uniform(np.log(.0015),np.log(.011))));n=round(d*7*SR)+32;e=filtro(q.standard_normal(n).astype(np.float32)*np.exp(-np.arange(n)/SR/d),'bandpass',[float(q.uniform(600,1800)),5200]);p.append((t0+k*q.uniform(.02,.07),e/max(1e-6,np.abs(e).max())*q.uniform(.12,1)**2))
    n=ruido(seg,32,70,620,.9);n=np.concatenate([n,n[:round(.1*SR)]]);t=np.arange(len(n))/(seg*SR);USADAS.add('fogo próprio');return (volta(p,seg)*2.6+n*.42*(1+.3*np.sin(2*np.pi*5*t)+.2*np.sin(2*np.pi*(11*t+.2)))).astype(np.float32)
def terra(seg=.42,semente=41):
    """Pedrisco que rola e assenta: muitos grãos curtos, cada vez mais raros."""
    q=np.random.default_rng(semente);p=[]
    for _ in range(110):t=seg*q.random()**1.8;n=round(q.uniform(.002,.009)*SR);p.append((t,filtro(q.standard_normal(n+40).astype(np.float32)*np.exp(-np.arange(n+40)/n*4),'bandpass',[500,float(q.uniform(1800,5200))])*q.uniform(.1,1)*(1-t/seg*.7)))
    USADAS.add('pedrisco próprio');a=mix(*p);return a/np.abs(a).max()
# ---------- criaturas: síntese própria ----------
def garganta(dur,tom,bocas,aspero=.35,ar=.25,semente=51,forca=None):
    """Voz de bicho: pulso da garganta com altura e força irregulares, passado por ressonâncias da boca. `tom` e `forca`: pontos (instante 0 a 1, valor)."""
    n=round(dur*SR);q=np.random.default_rng(semente);u=np.linspace(0,1,n);linha=lambda p:np.interp(u,[a for a,_ in p],[b for _,b in p])
    lento=lambda hz:np.interp(np.arange(n)/SR,np.arange(0,dur+1/hz,1/hz),q.standard_normal(len(np.arange(0,dur+1/hz,1/hz))))
    hz=linha(tom)*(1+aspero*.10*lento(38)+.02*lento(7));fase=np.cumsum(hz)/SR;pulso=(1-2*(fase%1))+.55*(1-2*((fase*.5)%1))*aspero*2
    pulso*=1+aspero*.8*lento(55);sopro=q.standard_normal(n)*(.35+.65*np.abs(np.sin(np.pi*fase)));x=(pulso*(1-ar)+sopro*ar*1.6).astype(np.float32);o=np.zeros(n,np.float32)
    for f0,larg,g in bocas:o+=filtro(x,'bandpass',[f0-larg/2,f0+larg/2])*g
    env=linha(forca or [(0,0),(.08,1),(.7,.8),(1,0)]);o*=env.astype(np.float32);USADAS.add('criaturas próprias');return o/max(1e-6,np.abs(o).max())
def lufada(dur,lo,hi,semente=61,pico=.4):
    """Ar cortado: ruído numa faixa que sobe e desce (flecha, arma pesada)."""
    n=round(dur*SR);u=np.linspace(0,1,n);a=np.random.default_rng(semente).standard_normal(n).astype(np.float32);b=filtro(a,'bandpass',[lo,hi]);e=np.where(u<pico,u/pico,(1-u)/(1-pico))**2;b*=e.astype(np.float32);USADAS.add('criaturas próprias');return b/np.abs(b).max()
def baque(hz=62,dur=.5,semente=71):
    n=round(dur*SR);x=np.arange(n)/SR;USADAS.add('criaturas próprias');a=np.sin(2*np.pi*(hz*x+hz*.6*(1-np.exp(-x*18))/18))*np.exp(-x*9)+filtro(np.random.default_rng(semente).standard_normal(n).astype(np.float32),'lowpass',420)*np.exp(-x*22)*.8;return (a/np.abs(a).max()).astype(np.float32)
def bolhas(dur=.7,semente=81):
    q=np.random.default_rng(semente);p=[]
    for k in range(9):hz=float(q.uniform(260,620)*(1+k*.07));m=round(.07*SR);x=np.arange(m)/SR;p.append((.06+k*.065+q.uniform(0,.02),(np.sin(2*np.pi*(hz*x+hz*3*x*x))*np.exp(-x*46)).astype(np.float32)*q.uniform(.5,1)))
    USADAS.add('criaturas próprias');return mix(*p,dur=dur)
# ---------- matéria: madeira, pedra, metal, palha e pano (síntese própria, 0.70) ----------
def modal(parciais,dur,semente=90,batida=.0):
    """Corpo sólido que soa ao ser batido: soma de senos que se apagam. `parciais`: (hz, segundos até quase sumir, força)."""
    n=round(dur*SR);x=np.arange(n)/SR;q=np.random.default_rng(semente);o=sum(g*np.sin(2*np.pi*h*x+q.uniform(0,6.28))*np.exp(-x*5/d) for h,d,g in parciais)*np.minimum(1,x/.0006)
    if batida:o=o+filtro(q.standard_normal(n).astype(np.float32)*np.exp(-x*260),'highpass',900)*batida
    USADAS.add('matéria própria');return (o/max(1e-6,np.abs(o).max())).astype(np.float32)
def ferro(hz=620,dur=1.1,semente=91,g=.5):return modal([(hz,dur,.9),(hz*2.32,dur*.8,.75),(hz*4.25,dur*.55,.55),(hz*6.63,dur*.35,.35),(hz*9.38,dur*.2,.22),(hz*1.004,dur*.9,.5)],dur,semente,g)
def lenho(hz=240,dur=.22,semente=92,g=.55):return modal([(hz,dur,1),(hz*2.57,dur*.5,.5),(hz*5.1,dur*.22,.28)],dur+.05,semente,g)
def rocha(hz=170,dur=.20,semente=93):return modal([(hz,dur*.8,1),(hz*1.83,dur*.5,.7),(hz*3.4,dur*.3,.6),(hz*7.1,dur*.12,.45)],dur+.06,semente,1.3)
def graos(seg,n,lo,hi,semente,curto=.004,longo=.02,curva=1.0):
    """Muitos grãos curtos de ruído: palha, folha seca, grão caindo no saco, cota de malha."""
    q=np.random.default_rng(semente);p=[]
    for _ in range(n):
        u=q.random()**curva;m=round(q.uniform(curto,longo)*SR);a=filtro(q.standard_normal(m+60).astype(np.float32)*np.hanning(m+60),'bandpass',[lo*q.uniform(.8,1.2),hi*q.uniform(.75,1.0)]);p.append((u*seg,a*q.uniform(.15,1)**1.5*np.sin(np.pi*min(1,max(.02,u)))**.4))
    USADAS.add('matéria própria');a=mix(*p,dur=seg+longo+.02);return a/max(1e-6,np.abs(a).max())
def serrada(vez,semente):
    """Uma ida (ou volta) do serrote: dentes na madeira, mais rápidos no meio do curso."""
    d=.30 if vez%2==0 else .25;n=round(d*SR);u=np.linspace(0,1,n);q=np.random.default_rng(semente+vez);v=np.sin(np.pi*u)**.7;dente=.5+.5*np.sign(np.sin(2*np.pi*np.cumsum(70+95*v)/SR));a=q.standard_normal(n).astype(np.float32)*(.3+.7*dente)*v
    USADAS.add('matéria própria');o=filtro(a,'bandpass',[700 if vez%2==0 else 1000,4600])+filtro(a,'bandpass',[240,420])*.8;return (o/np.abs(o).max()).astype(np.float32)
def estalo(semente=94,forca=1.0):
    """Madeira que cede: estalidos que se juntam e um baque seco."""
    q=np.random.default_rng(semente);p=[(.02+.20*q.random()**.5,lenho(float(q.uniform(420,1500)),.05,int(q.integers(1e6)),1.6)*q.uniform(.2,.7)) for _ in range(11)];return mix(*p,(.21,lenho(150,.22,semente,1.4)*forca),dur=.6)
def ceifada(semente=95):return mix((0,lufada(.26,1700,8200,semente,.62)*.7),(.12,graos(.26,34,2200,8800,semente+1)*.8),dur=.5)
def saco(semente=96):return mix((0,baque(82,.22,semente)*.9),(0,graos(.30,46,1600,6000,semente,.003,.012,1.7)*.35),(.01,f(C_+'dropLeather',.30)),dur=.5)
C_='kenney_'
def pergaminho(semente=97):return mix((0,f(C_+'bookOpen',.7,.92)),(.05,graos(.34,60,1800,7600,semente,.002,.010)*.5),dur=.6)
def pena(semente=98):
    q=np.random.default_rng(semente);p=[];at=0
    for k in range(7):d=float(q.uniform(.05,.12));n=round(d*SR);a=filtro(q.standard_normal(n+20).astype(np.float32)*np.hanning(n+20),'bandpass',[2600,7200]);p.append((at,a/np.abs(a).max()*float(q.uniform(.4,1))));at+=d+float(q.uniform(.01,.05))
    USADAS.add('matéria própria');return mix(*p)
# ---------- gente, tropa e bichos do lugar ----------
VOGAL={'a':[(730,170,1),(1180,210,.6),(2500,420,.22)],'o':[(480,140,1),(860,170,.55),(2400,420,.14)],'e':[(470,140,1),(1850,260,.45),(2550,420,.25)],'u':[(340,110,1),(760,150,.35),(2300,400,.08)]}
def voz(v,dur,tom,semente,aspero=.12,cai=.86,ar=.10):return garganta(dur,[(0,tom*.94),(.18,tom*1.04),(1,tom*cai)],VOGAL[v],aspero,ar,semente,[(0,0),(.10,1),(.62,.8),(1,0)])
def brado(vozes,semente,silabas=(('e',.16,1.06),('o',.42,.92)),tom=138):
    """Ordem gritada ou resposta da tropa: várias gargantas quase juntas."""
    q=np.random.default_rng(semente);p=[]
    for k in range(vozes):
        t=float(q.uniform(0,.018*min(9,vozes)));h=tom*float(q.uniform(.82,1.22))
        for v,d,m in silabas:p.append((t,voz(v,d*float(q.uniform(.9,1.15)),h*m,int(q.integers(1e6)),.16,.88)*float(q.uniform(.5,1))));t+=d*.92
    a=mix(*p);USADAS.add('gente própria');return a/np.abs(a).max()
def murmurio(seg,vozes,semente,laco_=True):
    """Conversa ao longe: sílabas sem palavra, com pausas, de várias pessoas."""
    q=np.random.default_rng(semente);p=[]
    for _ in range(vozes):
        h=float(q.choice([112,124,138,196,214]))*float(q.uniform(.93,1.07));at=float(q.uniform(0,1.2))
        while at<seg-.3:
            for _k in range(int(q.integers(3,9))):
                d=float(q.uniform(.08,.20));p.append((at,voz(str(q.choice(list('aoeu'))),d,h*float(q.uniform(.88,1.16)),int(q.integers(1e6)),.10,float(q.uniform(.86,1.06)),.16)*float(q.uniform(.25,1))));at+=d*float(q.uniform(.85,1.15))
                if at>seg-.25:break
            at+=float(q.uniform(.35,1.5))
    USADAS.add('gente própria');a=volta(p,seg) if laco_ else mix(*p,dur=seg);a=filtro(a,'lowpass',2300);return a/np.abs(a).max()
def passada(semente,peso=1.0,grama=True):
    q=np.random.default_rng(semente);a=f(C_+('footstep_grass_00%d'%int(q.integers(1,4)) if grama else 'footstep_concrete_000'),1,float(q.uniform(.88,1.12)));return mix((0,a*.8),(0,baque(float(q.uniform(60,78)),.12,semente)*.5*peso))
def malha(semente,g=1.0):return graos(.13,16,3600,11000,semente,.002,.009,1.4)*g      # cota e fivelas a cada passo
def coluna_a_pe(homens,seg,cad,solto,semente,ferro_=.5,grave=.0):
    """Laço de marcha: `homens` figuras pisando na cadência `cad` (s), cada uma com seu atraso (`solto`)."""
    q=np.random.default_rng(semente);p=[];passos=round(seg/cad);base=[passada(semente+k,1+grave) for k in range(9)];cota=[malha(semente+40+k) for k in range(6)]
    for _ in range(homens):
        d=float(q.normal(0,solto));g=float(q.uniform(.35,1))
        for k in range(passos):
            t=(k*cad+d+float(q.normal(0,solto*.22)))%seg;p.append((t,base[int(q.integers(9))]*g))
            if q.random()<ferro_:p.append(((t+.03)%seg,cota[int(q.integers(6))]*g*.30))
    if grave:
        for k in range(passos):p.append((k*cad,baque(48,.30,semente+k%4)*grave*homens**.5*.8))
    USADAS.add('gente própria');a=volta(p,seg);return a/np.abs(a).max()
def casco(semente):q=np.random.default_rng(semente);return mix((0,lenho(float(q.uniform(560,820)),.06,semente,.4)*.8),(0,baque(float(q.uniform(70,92)),.12,semente)*.6))
def trote(cavalos,seg=1.92,semente=120,galope=False):
    q=np.random.default_rng(semente);p=[];B=[casco(semente+k) for k in range(8)];per=.48;pat=(0,.16,.27) if galope else (0,.125,.24,.365)
    for _ in range(cavalos):
        d=float(q.uniform(0,per));g=float(q.uniform(.4,1))
        for k in range(round(seg/per)):
            for u in pat:p.append(((k*per+u+d+float(q.normal(0,.007)))%seg,B[int(q.integers(8))]*g*float(q.uniform(.7,1))))
        for k in range(2):p.append(((d+k*seg/2)%seg,graos(.12,9,3000,9000,semente+k,.002,.008)*.18))
    USADAS.add('gente própria');a=volta(p,seg);return a/np.abs(a).max()
def rodado(seg=3.2,semente=130,carga=1.0):
    """Carro de madeira: rolar grave, solavancos do eixo e rangido."""
    q=np.random.default_rng(semente);r=ruido(seg,semente,45,260,.8);r=np.concatenate([r,r[:round(.1*SR)]])*.30;p=[(float(q.random()*seg),lenho(float(q.uniform(110,230)),.12,int(q.integers(1e6)),.5)*float(q.uniform(.3,.9))) for _ in range(round(seg*5))]
    p+=[(k*seg/3+.2,f(C_+'creak1',.42,float(q.uniform(.75,1.0)))) for k in range(3)];USADAS.add('gente própria');a=volta(p,seg)+r*carga;return a/np.abs(a).max()
def pio(notas,semente=140):
    """Canto de pássaro: assobios curtos que mudam de altura. notas: (instante, duração, hz inicial, hz final, força)."""
    p=[]
    for t,d,a,b,g in notas:n=round(d*SR);u=np.linspace(0,1,n);h=a+(b-a)*u+.012*a*np.sin(2*np.pi*34*u*d);p.append((t,(np.sin(2*np.pi*np.cumsum(h)/SR)*np.sin(np.pi*u)**.8*g).astype(np.float32)))
    USADAS.add('bichos próprios');return mix(*p)
def canto(semente):
    q=np.random.default_rng(semente);t=0;n=[];h=float(q.uniform(2500,4300));tipo=int(q.integers(3))
    for k in range(int(q.integers(3,8))):
        d=float(q.uniform(.05,.14));a=h*float(q.uniform(.85,1.2));n.append((t,d,a,a*float(q.uniform(.72,1.35)) if tipo else a*.8,float(q.uniform(.4,1))));t+=d+float(q.uniform(.02,.13))*(1+tipo*.5)
    return pio(n,semente)
def corvo(semente=150,n=3):
    q=np.random.default_rng(semente);p=[(k*.44+float(q.uniform(0,.05)),garganta(.30,[(0,520),(.2,610),(1,470)],[(900,420,1),(1650,520,.9),(2900,900,.35)],1.0,.34,semente+k,[(0,0),(.08,1),(.7,.75),(1,0)])*(1-.14*k)) for k in range(n)];USADAS.add('bichos próprios');return mix(*p)
def coruja():
    p=[]
    for t,d,g in((0,.22,.7),(.42,.16,.6),(.66,.62,1)):n=round(d*SR);u=np.linspace(0,1,n);h=372*(1+.03*np.sin(np.pi*u))+4*np.sin(2*np.pi*6*u*d);w=2*np.pi*np.cumsum(h)/SR;p.append((t,((np.sin(w)+.18*np.sin(2*w))*np.sin(np.pi*u)**.6*g).astype(np.float32)))
    USADAS.add('bichos próprios');return mix(*p)
def grilos(seg=2.6,semente=160):
    q=np.random.default_rng(semente);p=[]
    for hz,g in((4300,1),(4720,.55),(3950,.4)):
        at=float(q.uniform(0,.3))
        while at<seg-.2:
            for k in range(4):n=round(.017*SR);p.append((at+k*.028,(np.sin(2*np.pi*hz*np.arange(n)/SR)*np.hanning(n)*g).astype(np.float32)))
            at+=float(q.uniform(.24,.46))
    USADAS.add('bichos próprios');return mix(*p,dur=seg)
def relincho(semente=170):
    d=1.25;n=round(d*SR);u=np.linspace(0,1,n);x=garganta(d,[(0,620),(.12,980),(.45,860),(1,430)],[(1100,520,1),(2100,700,.7),(3300,900,.3)],.35,.16,semente,[(0,0),(.08,1),(.6,.7),(1,0)]);USADAS.add('bichos próprios');return (x*(.55+.45*np.sin(2*np.pi*(11.5*u*d-1.6*u*u)))).astype(np.float32)
# ---------- laços do lugar ----------
def chuva_laco(seg=11):
    """Chuva: véu de ruído, gotas em folha e pedra, e pingos que estalam na poça."""
    q=np.random.default_rng(181);p=[]
    for _ in range(round(seg*150)):m=round(q.uniform(.002,.007)*SR);p.append((float(q.random()*seg),filtro(q.standard_normal(m+40).astype(np.float32)*np.exp(-np.arange(m+40)/m*4),'bandpass',[float(q.uniform(900,2600)),float(q.uniform(4200,9000))])*float(q.uniform(.05,.8))**2.2*.7))
    for _ in range(round(seg*7)):hz=float(q.uniform(700,1700));n=round(.05*SR);x=np.arange(n)/SR;p.append((float(q.random()*seg),(np.sin(2*np.pi*(hz*x+hz*5*x*x))*np.exp(-x*90)*.12*q.random()).astype(np.float32)))
    n=ruido(seg,182,500,7000,.35);n=np.concatenate([n,n[:round(.1*SR)]]);g=volta(p,seg);g/=np.sqrt((g**2).mean());t=np.arange(len(n))/(seg*SR);USADAS.add('água própria');return (n*(.72+.10*np.sin(2*np.pi*2*t)+.06*np.sin(2*np.pi*(5*t+.3)))+g*.55).astype(np.float32)
def aves_laco(seg=15):
    """Bando nas árvores: cantos de altura e distância diferentes, com silêncio entre eles."""
    q=np.random.default_rng(191);p=[]
    for k in range(17):a=canto(200+k%9);d=float(q.uniform(.15,1));p.append((float((k+q.uniform(.1,.9))*seg/17),filtro(a,'lowpass',2600+5200*d)*d**1.3))
    n=ruido(seg,192,1800,6000,.6);n=np.concatenate([n,n[:round(.1*SR)]]);return (volta(p,seg)+n*.012).astype(np.float32)
def feira_laco(seg=12):
    """Feira: conversa de muita gente, madeira batendo, moedas e uma roda que passa."""
    q=np.random.default_rng(193);m=murmurio(seg,15,194);p=[(float(q.random()*seg),lenho(float(q.uniform(170,420)),.1,int(q.integers(1e6)))*float(q.uniform(.05,.22))) for _ in range(14)]+[(2.4,f(C_+'handleCoins',.09)),(8.1,f(C_+'handleCoins2',.09)),(5.2,f(C_+'creak2',.07))]
    return (m+volta(p,seg)*.8).astype(np.float32)
def cachoeira_laco(seg=9):
    """Queda alta: massa grave que respira e o chiado da água partida."""
    a=ruido(seg,195,60,900,.55);b=ruido(seg,196,900,6500,.4);n=len(a);t=np.arange(n)/n;a=a*(1+.16*np.sin(2*np.pi*3*t)+.10*np.sin(2*np.pi*(8*t+.4)))+b*.42*(1+.14*np.sin(2*np.pi*(5*t+.2)));USADAS.add('água própria');return np.concatenate([a,a[:round(.1*SR)]]).astype(np.float32)
def expansao():
    seg=7.4;n=round(seg*SR);u=np.arange(n)/SR;ar=vento(seg,770,900,1300);ar=ar/np.abs(ar).max()*np.interp(u,[0,1.1,2.6,4.6,seg],[0,.55,1,.35,0]).astype(np.float32)
    def coro(hz,entra,sai,v,semente):
        # Som sustentado de vozes ao longe: harmônicos com vibrato desencontrado, sem ataque.
        q=np.random.default_rng(semente);o=np.zeros(n,np.float32)
        for k in range(5):
            f0=hz*float(q.uniform(.995,1.005));fase=2*np.pi*np.cumsum(f0*(1+.004*np.sin(2*np.pi*float(q.uniform(4.2,5.6))*u+float(q.uniform(0,6)))))/SR
            for h,g in ((1,1),(2,.55),(3,.34),(4,.13),(5,.08)):o+=(np.sin(h*fase+float(q.uniform(0,6)))*g).astype(np.float32)
        return filtro(o,'lowpass',1900)*np.interp(u,[0,entra,entra+1.5,sai-1.3,sai],[0,0,1,.8,0]).astype(np.float32)*v/9
    acorde=sum(coro(h,e,x,v,771+k) for k,(h,e,x,v) in enumerate(((146.8,.7,7.0,.9),(220,1.1,7.1,.7),(293.7,2.0,7.2,.62),(370,2.7,7.3,.5),(440,3.2,7.3,.34))))
    USADAS.update({'vento próprio','gente própria'})
    return sala(mix((0,ar*.55),(0,acorde),(.75,baque(44,1.1,781)*.8),(2.55,baque(52,.9,782)*.6),(2.62,modal([(587.3,3.4,1),(1174.7,2.3,.5),(1479,1.8,.34),(1762,1.3,.22)],3.4,783,.05)*.26),(3.5,modal([(880,2.8,1),(1762,1.7,.4),(2637,1.0,.2)],2.8,784,.04)*.13),dur=seg),.30,1.3)
C='kenney_';SONS={
 # interface: madeira, couro e papel, sempre baixos
 'toque':(lambda:mix((0,filtro(f(C+'impactWood_light_000',1,1.25),'lowpass',5200)),(0,f(C+'handleSmallLeather',.10,1.3)),dur=.16),.10),
 'abrir':(lambda:mix((0,f(C+'bookFlip2',.8)),(.02,f(C+'cloth1',.25,1.2)),dur=.42),.085),
 'fechar':(lambda:f(C+'bookClose',1,1.05),.085),
 'confirma':(lambda:mix((0,f(C+'metalLatch')),(.03,f(C+'impactWood_medium_000',.5))),.13),
 'nega':(lambda:mix((0,f(C+'impactSoft_medium_000',1,.8)),(.13,f(C+'impactSoft_medium_000',.8,.68))),.17),
 'pegar':(lambda:mix((0,f(C+'creak1',.5,1.35)),(.12,f(C+'impactPlank_medium_002',.8,1.15)),dur=.5),.13),
 'soltar':(lambda:mix((0,f(C+'impactPlank_medium_000',1,.9)),(.02,terra()*.35)),.16),
 # obras
 'obra':(lambda:sala(mix((0,f(C+'chop',.9)),(.30,f(C+'impactWood_heavy_001',.7,1.1)),(.58,f(C+'impactPlank_medium_000',.55,1.1)),(.92,f(C+'chop',.8,1.08)),(1.20,f(C+'impactWood_heavy_003',.6,1.05))),.12),.16),
 'canteiro':(lambda:filtro(sala(mix((0,f(C+'impactMetal_medium_001',.7,.95)),(.44,f(C+'impactMetal_medium_001',.6,.99)),(.90,f(C+'impactMining_000',.6,1.1)),(1.5,f(C+'impactMetal_medium_001',.7,.93))),.32,.8),'lowpass',2600),.07),
 # acabamento: a última pancada, a peça que assenta e um acorde de harpa. Sem metais: fanfarra fica para vitória e evolução do castelo.
 'pronta':(lambda:mix((0,lenho(310,.16,301)*.55),(.17,lenho(330,.16,302)*.6),(.36,rocha(140,.22,303)*.55),(.38,terra(.3,304)*.12),(.50,toque([(HARPA,0,0,1.0,62,84),(HARPA,0,.09,1.0,69,84),(HARPA,0,.18,1.1,74,92),(CELESTA,1,.27,1.0,78,62)],1.5)*1.25)),.12),
 'evolucao':(lambda:toque([(TROMPETE,0,.36,.16,69,96),(TROMPETE,0,.54,.16,69,96),(TROMPETE,0,.72,.34,74,108),(TROMPETE,0,1.10,.18,73,98),(TROMPETE,0,1.30,1.35,74,114),(TROMPETE,1,.72,.34,69,96),(TROMPETE,1,1.10,.18,69,92),(TROMPETE,1,1.30,1.35,66,104),(TROMPA,3,.72,.55,62,96),(TROMPA,3,1.30,1.35,57,98),(TROMPA,4,1.30,1.35,50,96),(TIMPANO,2,1.30,.9,38,116),(TIMPANO,2,.72,.3,45,96)]+rufo(0,.66,38,42,92),3.4),.17),
 # tropas e guerra
 'treino':(lambda:sala(mix((0,f(C+'drawKnife1',.8)),(.26,f(C+'beltHandle1',.35)),(.44,f(C+'footstep_concrete_000',.7)),(.66,f(C+'footstep_concrete_000',.75,.95)),(.88,f(C+'footstep_concrete_000',.7,1.04)),(1.10,f(C+'footstep_concrete_000',.75,.97))),.15),.13),
 'tropa':(lambda:sala(mix((0,passada(311,1.2,False)*.7),(.22,passada(312,1.2,False)*.8),(.44,passada(313,1.4,False)),(.46,f(C+'impactPlate_heavy_000',.34,1.1)),(.60,brado(7,314,(('e',.20,1.05),),146)*.55),(.62,baque(70,.3,315)*.5)),.18),.14),
 # saída, chegada e volta mudam de composição com o tamanho da tropa; os laços acompanham a coluna no mapa
 'saida_p':(lambda:mix((0,f(C+'beltHandle1',.5)),(.18,brado(1,431,(('e',.14,1.08),('a',.26,.94)),142)*.42),(.62,passada(432)*.7),(1.06,passada(433)*.6),(1.50,passada(434)*.45)),.11),
 'saida_m':(lambda:sala(mix((0,brado(1,435,(('e',.16,1.06),('o',.36,.9)),134)*.6),(.60,mix(*[(k*.012,passada(440+k,1.1)) for k in range(8)])*.35),(1.10,mix(*[(k*.012,passada(450+k,1.1)) for k in range(8)])*.35),(1.60,mix(*[(k*.014,passada(460+k,1.1)) for k in range(8)])*.30),(.60,malha(436)*.25),(1.10,malha(437)*.25),(.60,baque(92,.16,438)*.3),(1.10,baque(92,.16,439)*.3)),.16),.13),
 'saida_g':(lambda:sala(mix((0,brado(1,471,(('e',.18,1.05),('o',.46,.88)),128)*.6),(.72,brado(16,472,(('o',.34,1.0),),132)*.75),(1.16,baque(52,.5,473)*.8),(1.66,baque(52,.5,474)*.8),(2.16,baque(52,.6,475)*.7),(1.16,coluna_a_pe(26,1.5,.50,.030,476,.5,.3)[:round(1.45*SR)]*.5)),.22,.7),.15),
 'chegada':(lambda:sala(mix((0,mix(*[(k*.016,passada(480+k,1.2)) for k in range(6)])*.4),(.30,f(C+'impactPlate_heavy_000',.32,.95)),(.38,f(C+'impactWood_heavy_003',.4,.9)),(.55,f(C+'cloth1',.25))),.14),.11),
 'retorno':(lambda:sala(mix((0,brado(10,491,(('e',.22,1.06),('a',.55,.92)),150)*.7),(.12,brado(8,492,(('a',.62,1.0),),176)*.4),(.70,f(C+'impactPlate_medium_002',.25))),.2,.6),.12),
 'marcha':(lambda:mix((0,baque(92,.2,495)*.5),(.16,baque(92,.2,496)*.35),(.32,baque(74,.35,497)*.6),(.34,mix(*[(k*.013,passada(500+k)) for k in range(5)])*.45),(.80,mix(*[(k*.013,passada(510+k)) for k in range(5)])*.35)),.12),
 'galope':(lambda:mix((0,relincho(501)*.30),(.55,trote(5,1.92,502,True)[:round(1.9*SR)]*np.linspace(1,.25,round(1.9*SR),dtype=np.float32))),.12),
 'combate':(lambda:sala(mix((0,f(C+'drawKnife3',.7)),(.28,f(C+'impactMetal_light_002',.5)),(.46,f(C+'knifeSlice',.5)),(.70,f(C+'impactMetal_heavy_000',.8)),(.74,f(C+'impactPlate_light_001',.4,1.1)),(1.04,f(C+'impactPlate_heavy_000',.6)),(1.22,f(C+'knifeSlice2',.45)),(1.44,f(C+'impactMetal_light_004',.55,1.05)),(1.62,f(C+'impactMetal_medium_001',.7))),.22,.7),.16),
 'alerta':(lambda:toque([(TROMPA,0,0,.42,50,112),(TROMPA,0,.46,.62,57,118),(TROMPA,1,0,.42,45,100),(TROMPA,1,.46,.62,50,108),(TROMPA,0,1.20,.42,50,112),(TROMPA,0,1.66,.90,57,120),(TROMPA,1,1.20,.42,45,100),(TROMPA,1,1.66,.90,50,110),(TIMPANO,2,.46,.4,38,108),(TIMPANO,2,1.66,.6,38,114)],3.0),.18),
 'vitoria':(lambda:toque([(TROMPETE,0,0,.16,62,96),(TROMPETE,0,.18,.16,66,98),(TROMPETE,0,.36,.16,69,102),(TROMPETE,0,.54,.40,74,112),(TROMPETE,0,.98,.16,71,100),(TROMPETE,0,1.16,1.3,74,116),(TROMPETE,1,1.16,1.3,69,104),(TROMPA,3,.54,.40,62,100),(TROMPA,3,1.16,1.3,57,102),(TROMPA,4,1.16,1.3,50,98),(TIMPANO,2,.54,.3,45,100),(TIMPANO,2,1.16,.9,38,116)],3.0),.16),
 'derrota':(lambda:toque([(TROMPA,0,0,.55,57,92),(TROMPA,0,.60,.55,53,88),(TROMPA,0,1.20,1.4,50,90),(TROMPA,1,0,.55,50,80),(TROMPA,1,.60,.55,46,78),(TROMPA,1,1.20,1.4,45,82),(TIMPANO,2,0,.5,38,78),(TIMPANO,2,1.20,.9,38,88)],3.0),.13),
 # coleta: três versões por recurso, sorteadas na hora; tocam no ponto do mapa onde a tropa trabalha
 'madeira1':(lambda:sala(mix(*[(k*.33,serrada(k,321)*.55) for k in range(5)],(1.72,estalo(322)*.8)),.12),.12),
 'madeira2':(lambda:sala(mix((0,f(C+'chop')),(.03,lenho(190,.2,323)*.5),(.55,f(C+'chop',.9,.94)),(.58,lenho(182,.2,324)*.5),(1.10,f(C+'chop',.95,1.05)),(1.14,estalo(325,1.2)*.9)),.14),.14),
 'madeira3':(lambda:mix((0,lenho(150,.24,326)*.8),(.05,terra(.2,327)*.15),(.42,lenho(172,.24,328)*.9),(.83,lenho(138,.26,329)),(.88,f(C+'impactPlank_medium_002',.4,.85)),(1.16,f(C+'creak2',.25,1.1))),.13),
 'comida1':(lambda:mix(*[(k*.52,ceifada(331+k*3)*(.8+.1*k)) for k in range(3)]),.10),
 'comida2':(lambda:mix((0,ceifada(341)),(.50,graos(.42,70,1500,6800,342)*.55),(.86,f(C+'cloth1',.4,1.2)),(1.0,baque(110,.14,343)*.35)),.10),
 'comida3':(lambda:mix((0,graos(.62,190,1900,7200,344,.002,.007,.8)*.45),(.60,saco(345)),(1.05,saco(346)*.7)),.12),
 'pedra1':(lambda:sala(mix((0,f(C+'impactMining_000')),(.01,rocha(210,.16,351)*.5),(.52,f(C+'impactMining_001',.9)),(.53,rocha(190,.16,352)*.5),(1.04,f(C+'impactMining_000',.95,1.06)),(1.08,terra(.5,353)*.35)),.17),.14),
 'pedra2':(lambda:sala(mix((0,rocha(160,.25,354)),(.04,estalo(355,.4)*.35),(.16,baque(58,.4,356)*.7),(.22,terra(.8,357)*.5),(.62,rocha(120,.22,358)*.45)),.16),.15),
 'pedra3':(lambda:mix((0,terra(.7,359)*.55),(.10,rocha(260,.12,360)*.35),(.34,rocha(215,.12,361)*.4),(.62,rocha(180,.16,362)*.5),(.66,baque(75,.2,363)*.35)),.12),
 'ferro1':(lambda:sala(mix((0,ferro(520,.8,371)*.7),(0,f(C+'impactMining_000',.5)),(.58,ferro(548,.8,372)*.65),(.58,f(C+'impactMining_001',.45)),(1.16,ferro(505,.9,373)*.7),(1.20,terra(.35,374)*.22)),.2),.11),
 'ferro2':(lambda:sala(mix((0,f(C+'impactMetal_medium_001',.7,1.05)),(.02,rocha(230,.15,375)*.5),(.44,f(C+'impactMetal_light_002',.6)),(.80,ferro(760,.6,376)*.5),(.84,rocha(200,.15,377)*.4)),.2),.12),
 'ferro3':(lambda:mix((0,terra(.6,378)*.45),*[(.05+k*.10,ferro(900+k*137,.22,380+k)*(.32-.03*k)) for k in range(6)],(.66,f(C+'impactMetal_light_004',.35))),.11),
 # recebimento: assinatura curta de cada bem, diferente do trabalho no ponto
 'rec0':(lambda:mix((0,lenho(293.7,.20,401)*.8),(.11,lenho(440,.20,402)*.85),(.24,lenho(370,.24,403)*.6),(.25,baque(95,.12,404)*.25)),.11),
 'rec1':(lambda:mix((0,saco(405)*.8),(.12,graos(.28,70,2200,7000,406,.002,.006,1.5)*.4),(.10,toque([(HARPA,0,0,.6,66,66),(HARPA,0,.10,.7,69,66)],.9)*.8)),.11),
 'rec2':(lambda:mix((0,rocha(196,.16,407)*.8),(.12,rocha(147,.22,408)*.9),(.15,terra(.28,409)*.30),(.16,baque(73,.2,410)*.35)),.12),
 'rec3':(lambda:mix((0,ferro(587.3,.45,411)*.6),(.12,ferro(440,.6,412)*.65),(.13,rocha(260,.08,413)*.2)),.09),
 'moedas':(lambda:mix((0,f(C+'handleCoins2',.8)),(.13,f(C+'handleCoins',.6)),(.05,ferro(2350,.35,414,.1)*.16),(.19,ferro(2790,.4,415,.1)*.16)),.11),
 'equip':(lambda:sala(mix((0,f(C+'beltHandle1',.5)),(.14,f(C+'drawKnife2',.7)),(.38,ferro(830,.9,416)*.42),(.42,toque([(HARPA,0,0,.8,74,80),(HARPA,0,.10,.9,81,84)],1.1)*.8)),.15),.12),
 'estudo':(lambda:mix((0,pergaminho()*.8),(.42,pena()*.32),(1.05,toque([(HARPA,0,0,1.0,62,74),(HARPA,0,.12,1.0,66,74),(HARPA,0,.24,1.0,71,78),(HARPA,0,.36,1.2,74,84),(CORDAS,1,.1,1.3,50,44),(CORDAS,1,.1,1.3,57,44)],1.8)*1.1)),.11),
 'cura':(lambda:mix((0,f(C+'cloth1',.45,.9)),(.16,bolhas(.6,421)*.35),(.40,toque([(HARPA,0,0,1.0,57,66),(HARPA,0,.14,1.0,62,68),(HARPA,0,.28,1.3,66,72),(CORDAS,1,0,1.6,50,48),(CORDAS,1,0,1.6,57,46)],2.0)*1.2)),.10),
 'receber':(lambda:mix((0,saco(422)*.55),(.10,lenho(350,.14,423)*.3),(.16,f(C+'handleCoins2',.5)),(.28,f(C+'handleCoins',.35))),.11),
 'bau':(lambda:mix((0,f(C+'metalLatch',.7)),(.14,f(C+'creak2',.55)),(.18,f(C+'doorOpen_1',.35)),(.86,f(C+'handleCoins',.7)),(.98,toque([(HARPA,0,i*.075,.7,n,78+i*4) for i,n in enumerate((62,66,69,74,78,81))],1.5)*1.3)),.13),
 'premio':(lambda:mix((0,toque([(HARPA,0,i*.07,.8,n,84+i*4) for i,n in enumerate((62,69,74,78,81))]+[(SINO,1,.35,1.0,86,48)],1.6)),(.05,f(C+'handleCoins',.10))),.12),
 'nivel':(lambda:toque([(HARPA,0,i*.06,.9,n,84+i*3) for i,n in enumerate((50,57,62,66,69,74,78,81,86))]+[(CORDAS,1,.30,1.2,62,58),(CORDAS,1,.30,1.2,69,58),(SINO,2,.54,1.2,81,56)],2.2),.13),
 'pagina':(lambda:f(C+'bookOpen'),.08),
 # laços de marcha: quem está na coluna decide o que se ouve
 'passos_p':(lambda:coluna_a_pe(4,2.4,.60,.16,521,.35),.07),
 'passos_m':(lambda:coluna_a_pe(16,2.2,.55,.038,522,.6,.10),.08),
 'passos_g':(lambda:coluna_a_pe(46,2.0,.50,.052,523,.5,.34),.10),
 'cascos':(lambda:trote(6),.08),
 'rodas':(lambda:rodado(),.07),
 'turba':(lambda:murmurio(5,22,524)*.8+np.pad(coluna_a_pe(18,5,.62,.2,525,.8),(0,0))*.5,.07),
 # caçadas: cada espécie tem voz de ameaça e voz de dor; repouso, perseguição, ataque e queda mudam altura, corte e força na hora
 'lobo_dor':(lambda:garganta(.42,[(0,520),(.15,980),(1,430)],[(900,420,1),(1900,700,.6)],.25,.12,531,[(0,0),(.06,1),(.5,.6),(1,0)]),.12),
 'batedor':(lambda:mix((0,garganta(.26,[(0,210),(.3,262),(1,190)],[(620,260,1),(1500,500,.7),(2700,800,.3)],.7,.24,532)),(.27,garganta(.34,[(0,236),(.2,250),(1,150)],[(540,260,1),(1300,500,.6)],.8,.26,533)*.9)),.12),
 'batedor_dor':(lambda:garganta(.40,[(0,260),(.12,330),(1,150)],[(760,320,1),(1500,520,.6),(2700,800,.3)],.7,.3,534,[(0,0),(.05,1),(.4,.6),(1,0)]),.12),
 'guerreiro':(lambda:mix((0,garganta(.72,[(0,120),(.2,158),(.7,136),(1,92)],[(480,260,1),(1050,420,.8),(2300,900,.35)],.85,.22,535)),(0,garganta(.72,[(0,61),(.25,79),(1,46)],[(260,160,1)],.6,.1,536)*.4)),.14),
 'guerreiro_dor':(lambda:garganta(.52,[(0,170),(.1,205),(1,84)],[(560,300,1),(1100,440,.7),(2300,900,.3)],.9,.3,537,[(0,0),(.05,1),(.45,.6),(1,0)]),.13),
 'arqueiro':(lambda:mix((0,garganta(.50,[(0,150),(.3,186),(1,140)],[(720,300,.9),(1700,560,1),(3100,900,.6)],.6,.58,538)),(.40,f(C+'creak1',.30,1.5))),.11),
 'arqueiro_dor':(lambda:garganta(.40,[(0,220),(.12,280),(1,120)],[(820,320,1),(1800,560,.8),(3100,900,.4)],.6,.5,539,[(0,0),(.05,1),(.4,.5),(1,0)]),.12),
 'ogro':(lambda:sala(mix((0,garganta(1.25,[(0,62),(.22,92),(.65,78),(1,48)],[(300,180,1),(700,320,.7),(1500,700,.25)],.95,.28,541)),(.02,garganta(1.2,[(0,41),(.25,58),(1,34)],[(170,120,1)],.6,.1,542)*.6)),.2,.6),.15),
 'ogro_dor':(lambda:mix((0,garganta(.85,[(0,104),(.12,138),(1,52)],[(360,220,1),(820,380,.7)],1.0,.34,543,[(0,0),(.06,1),(.5,.6),(1,0)])),(.05,baque(50,.4,544)*.3)),.15),
 'chefe':(lambda:sala(mix((0,garganta(1.0,[(0,96),(.15,142),(.5,128),(1,72)],[(430,240,1),(960,400,.9),(2100,800,.4)],.9,.2,545)),(.03,garganta(.95,[(0,48),(.2,71),(1,36)],[(220,150,1)],.6,.1,546)*.6),(.30,brado(9,547,(('u',.55,1.0),),104)*.35)),.24,.8),.16),
 'chefe_dor':(lambda:sala(garganta(.75,[(0,140),(.1,176),(1,64)],[(500,280,1),(1000,420,.8),(2100,800,.3)],1.0,.3,548,[(0,0),(.05,1),(.5,.6),(1,0)]),.2),.15),
 'gigante_dor':(lambda:sala(mix((0,rocha(90,.4,551)),(.03,estalo(552,1.5)*.4),(.08,garganta(1.3,[(0,58),(.2,70),(1,30)],[(140,110,1),(330,220,.7),(800,420,.3)],1.0,.36,553)*.8),(.20,terra(.9,554)*.5)),.28,.9),.16),
 'rei':(lambda:sala(mix((0,garganta(1.7,[(0,58),(.14,88),(.5,80),(1,44)],[(330,190,1),(780,340,.8),(1750,700,.35)],.9,.24,561)),(.02,garganta(1.6,[(0,38),(.2,52),(1,30)],[(150,110,1)],.5,.1,562)*.7),(.10,toque([(CORDAS,0,0,1.6,38,92),(CORDAS,0,0,1.6,39,70),(TIMPANO,1,0,.5,33,96)],2.0)*.55)),.32,1.1),.17),
 'rei_dor':(lambda:sala(mix((0,garganta(1.1,[(0,96),(.1,122),(1,40)],[(380,220,1),(860,380,.8),(1800,700,.3)],1.0,.32,563,[(0,0),(.05,1),(.5,.65),(1,0)])),(.06,ferro(310,1.2,564)*.25)),.28,.9),.16),
 'uivo':(lambda:sala(mix((0,garganta(1.9,[(0,300),(.16,430),(.42,520),(.78,500),(1,330)],[(520,260,1),(1050,420,.55),(2300,900,.12)],.05,.10,52,[(0,0),(.14,.8),(.5,1),(.85,.7),(1,0)])),(.55,garganta(1.3,[(0,360),(.3,560),(1,400)],[(620,280,1),(1250,420,.5)],.05,.10,53,[(0,0),(.2,.5),(.6,.45),(1,0)])*.35)),.45,1.0),.10),
 'rosnado':(lambda:mix((0,garganta(.62,[(0,120),(.25,175),(1,95)],[(420,300,1),(1150,600,.8),(2500,1200,.4)],1.0,.38,54,[(0,0),(.10,1),(.55,.7),(1,0)])),(.44,f(C+'impactSoft_medium_000',.45,1.2))),.14),
 'pedra':(lambda:sala(mix((0,garganta(1.5,[(0,40),(.3,58),(1,34)],[(130,110,1),(310,220,.7),(760,420,.25)],1.0,.34,57,[(0,0),(.22,1),(.7,.8),(1,0)])),(.10,terra(.9,42)*.40),(.70,f(C+'impactMining_001',.30,.62)),(1.05,terra(.5,43)*.25)),.28,.9),.16),
 'flechas':(lambda:mix(*[(i*.055+((i*37)%11)*.004,lufada(.24,1500+i*170,5200,62+i,.25)*(.6+.05*i)) for i in range(5)],*[(.30+i*.07,f(C+'impactWood_light_000',.35,1.1+i*.07)) for i in range(3)]),.11),
 'golpe':(lambda:sala(mix((0,lufada(.16,500,2600,66,.7)*.4),(.11,f(C+'impactPlate_heavy_000',.6)),(.12,f(C+'impactMetal_light_002',.45)),(.13,baque(74,.35)*.6)),.14),.15),
 'pancada':(lambda:sala(mix((0,lufada(.26,160,1100,67,.75)*.5),(.19,baque(52,.6)),(.20,f(C+'impactWood_heavy_001',.45,.75)),(.24,terra(.4,44)*.35)),.18),.18),
 'tombo':(lambda:sala(mix((0,baque(46,.7)),(.03,f(C+'impactSoft_medium_000',.7,.6)),(.10,terra(.8,45)*.5),(.42,f(C+'impactPlank_medium_000',.25,.7))),.2),.17),
 'berrante':(lambda:sala(mix((0,toque([(METAIS,0,0,1.0,38,104),(METAIS,0,1.05,1.5,41,112),(TROMPA,1,0,1.0,38,96),(TROMPA,1,1.05,1.5,41,104),(TIMPANO,2,0,.3,33,104),(TIMPANO,2,.5,.3,33,92),(TIMPANO,2,1.05,.4,33,112)],3.0)*1.4)),.24,.8),.15),
 'pocao':(lambda:mix((0,f(C+'impactWood_light_000',.45,1.7)),(.10,bolhas()*.8),(.62,toque([(HARPA,0,i*.06,.7,n,80+i*4) for i,n in enumerate((69,74,78,81))],1.2)*1.1)),.12),
 # batalha à distância e cenas do lugar: soam sozinhas, em intervalos sorteados, no ponto onde a coisa está
 'combate_g':(lambda:sala(mix((0,brado(18,571,(('a',.9,1.0),),142)*.7),*[(.25+k*.19,f(C+('impactMetal_heavy_000','impactMetal_light_002','impactPlate_heavy_000','impactMetal_light_004')[k%4],.35+.1*(k%3),.9+.05*(k%5))) for k in range(9)],(.9,baque(50,.5,572)*.5),(1.35,brado(12,573,(('o',.6,.9),),128)*.45)),.26,.8),.15),
 'batalha_longe':(lambda:filtro(sala(mix((0,brado(14,574,(('a',1.1,1.0),),140)*.6),*[(.3+k*.33,ferro(480+k*53,.5,575+k)*.32) for k in range(6)],(1.1,baque(46,.6,581)*.6),(2.0,baque(46,.6,582)*.5)),.5,1.2),'lowpass',1150),.06),
 'bigorna':(lambda:sala(mix(*[(t_,ferro(610+d_,.9,583+k)*g_) for k,(t_,d_,g_) in enumerate(((0,0,.8),(.30,14,.35),(.62,4,.85),(.92,18,.35),(1.24,-6,.8)))]),.26,.7),.07),
 'martelo':(lambda:sala(mix(*[(t_,lenho(h_,.13,590+k)) for k,(t_,h_) in enumerate(((0,320),(.24,335),(.48,328),(.72,350),(1.15,300)))]),.18,.6),.07),
 'serrote':(lambda:sala(mix(*[(k*.34,serrada(k,596)*.7) for k in range(6)]),.16),.06),
 'conversa':(lambda:sala(murmurio(2.8,3,601,False),.10),.06),
 'riso':(lambda:sala(mix(*[(k*.17,voz('a',.13,196-k*9,605+k,.10,.9,.3)*(1-.12*k)) for k in range(5)],(.3,murmurio(1.6,2,611,False)*.5)),.10),.055),
 'ronda':(lambda:mix(*[(k*.56,passada(620+k,.9,False)*(1-.12*abs(k-2))) for k in range(5)],*[(k*.56+.05,malha(630+k)*.30) for k in range(5)]),.06),
 'carroca':(lambda:(lambda a:a*np.abs(np.sin(np.linspace(0,np.pi,len(a),dtype=np.float32)))**.8)(mix((0,rodado(3.2,641)*.8),(.1,trote(1,2.88,642)*.45),dur=3.2)),.07),
 'cavalo':(lambda:sala(relincho(),.2,.6),.07),
 'corvo':(lambda:sala(corvo(),.22,.7),.07),
 'passaro1':(lambda:canto(204),.05),'passaro2':(lambda:canto(206),.05),'passaro3':(lambda:canto(202),.05),
 'coruja':(lambda:sala(coruja(),.25,.8),.055),
 'grilos':(lambda:grilos(),.035),
 'galho':(lambda:mix((0,estalo(651,.5)*.7),(.30,graos(.4,22,1500,6000,652)*.25)),.06),
 'folhas':(lambda:graos(1.5,150,1300,6200,653,.006,.03)*np.interp(np.arange(round(1.55*SR)),[0,.7*SR,1.55*SR],[0,1,0]).astype(np.float32),.05),
 'uivo_longe':(lambda:filtro(sala(mix((0,garganta(2.2,[(0,290),(.18,420),(.45,500),(.8,470),(1,320)],[(520,260,1),(1050,420,.4)],.05,.08,661,[(0,0),(.2,.8),(.5,1),(.85,.6),(1,0)])),(1.1,garganta(1.5,[(0,340),(.3,540),(1,380)],[(620,280,1)],.05,.08,662)*.5)),.55,1.3),'lowpass',1300),.055),
 'sino':(lambda:modal([(294,3.2,1),(589,2.6,.7),(706,2.2,.55),(882,1.9,.45),(1178,1.5,.35),(1766,.9,.2)],3.0,671,.15),.05),
 # a névoa recua (0.77): o ar se move, a terra responde, um coro abre em ré e o sino marca a chegada da luz
 'expansao':(lambda:expansao(),.15),
 # ambiente: laços longos e baixos
 'chuva':(chuva_laco,.055),
 'aves':(aves_laco,.040),
 'feira':(feira_laco,.045),
 'cachoeira':(cachoeira_laco,.060),
 'vento':(lambda:laco(np.tile(vento(16,11,520,820),2),16,.02),.060),
 'agua':(agua_laco,.055),
 'fogo':(lambda:fogo_laco(),.070),
}
# ---------- docs/CREDITOS.md ----------
MIT="""Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"),
to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense,
and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS
IN THE SOFTWARE."""
def creditos():
    F=CAT['fontes'];nome=lambda a:'`'+a+'`' if '.' in a else a
    L=['# Créditos e licenças do áudio','',f'Gerado por `assets/sons/montar.py` a partir de `assets/sons/catalogo.json`, conferido em {CAT["verificadoEm"]}. A mesma lista aparece no jogo em Ajustes, Créditos dos sons.',
       'Nenhum som foi tirado de outro jogo. Os originais usados estão em `assets/sons/fontes`; o jogo recebe só a mistura final (`sons-dados.js`).','',
       '| Material | Autor | Licença | Atribuição | Uso | Origem |','|---|---|---|---|---|---|']
    L+=[f'| {c["titulo"]} | {c["autor"]} | {c["licenca"]} | {"obrigatória" if c["atribuicaoObrigatoria"] else "não exigida"} | {c["uso"]} | {c["link"] or "projeto"} |' for c in F]
    L+=['','## Arquivos e conferência da licença']+[f'- **{c["titulo"]}** ({", ".join(map(nome,c["arquivos"]))}). {c["verificacao"]}.' for c in F]
    L+=['',"As páginas do Kenney não abriram neste ambiente (rede restrita). A conferência usou a declaração de licença que acompanha o pacote npm de onde os arquivos",
        f'vieram, com nomes e contagem iguais aos dos pacotes originais. Texto da CC0 1.0: {CAT["licencaCC0"]}.','',
        '## Aviso obrigatório: FluidR3 GM (instrumentos das fanfarras)','```','Copyright (c) 2000-2002, 2008 Frank Wen','Copyright (c) 2008 Toby Smithe','',*MIT.split('\n'),'```','',
        '## Sons no jogo',f'{len(SONS)} sons: '+', '.join('`'+n+'`' for n in SONS)+'.','',
        'Volumes separados de Efeitos, Ambiente e Música, mais Silenciar tudo, gravados no aparelho. Nenhum áudio começa antes do primeiro toque. No máximo doze vozes ao',
        'mesmo tempo, com prioridade; uma fanfarra só entra sobre outra se for mais importante, e cada som tem intervalo mínimo (`SOM_REGRAS`, em `sons.js`).','',
        'Até a 0.69 chuva, aves e feira eram gravações do Freesound com licença apenas declarada. Como a página não pôde ser conferida, a 0.70 trocou as três por síntese própria.','',
        '## Pendências','- Os níveis foram equilibrados por medida (RMS e pico). Ninguém ouviu o resultado em aparelho.','']
    open(os.path.join(RAIZ,'docs','CREDITOS.md'),'w').write('\n'.join(L))
def gera(id):
    cria,rms=SONS[id];USADAS.clear();a=np.asarray(cria(),np.float32);laco_=id in LACOS
    if laco_:a=a*(rms/np.sqrt((a**2).mean()));a=a*min(1,.92/max(1e-6,np.abs(a).max()))
    else:a=desce(a,.05);a[:64]*=np.linspace(0,1,64);a=nivel(a,rms)
    with tempfile.TemporaryDirectory() as d:
        w,o=os.path.join(d,'a.f32'),os.path.join(d,id+'.ogg');a.astype(np.float32).tofile(w)
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i',w,'-c:a','libopus','-b:a','32k' if laco_ else '40k','-vbr','on','-map_metadata','-1',o],check=True);b=open(o,'rb').read()
    e=np.abs(np.fft.rfft(a));hz=np.fft.rfftfreq(len(a),1/SR);return id,b,set(USADAS),f'{id:14s} {len(a)/SR:5.2f}s pico {np.abs(a).max():.2f} rms {np.sqrt((a**2).mean()):.3f} centro {(e*hz).sum()/max(1e-9,e.sum()):5.0f} Hz {len(b)/1024:5.1f} KB'
if __name__=='__main__':
    from multiprocessing import Pool
    # --so id: refaz só o som pedido e mantém os demais como estão no arquivo gerado (dispensa o FluidSynth se ele não for usado).
    if '--so' in sys.argv:
        id=sys.argv[sys.argv.index('--so')+1];arq=os.path.join(RAIZ,'sons-dados.js');t=open(arq).read();i=t.index('const SONS_DADOS=')+17;dados,fim=json.JSONDecoder().raw_decode(t[i:])
        _,b,_,linha=gera(id);dados[id]='data:audio/ogg;base64,'+base64.b64encode(b).decode();print(linha);dados={k:dados[k] for k in SONS};open(arq,'w').write(t[:i]+json.dumps(dados,separators=(',',':'))+t[i+fim:]);creditos();sys.exit()
    saida={};total=0;todas=set()
    with Pool() as pool:
        for id,b,usou,linha in pool.imap(gera,SONS):
            todas|=usou;total+=len(b);saida[id]='data:audio/ogg;base64,'+base64.b64encode(b).decode();print(linha,flush=True)
            if '--ouvir' in sys.argv:open(os.path.join(sys.argv[-1],id+'.ogg'),'wb').write(b)
    USADAS|=todas
    declaradas={a for c in CAT['fontes'] for a in c['arquivos']};assert USADAS==declaradas,('fonte sem registro ou registro sem uso',USADAS^declaradas);arq=set(os.listdir(os.path.join(AQUI,'fontes')));assert arq<=declaradas,arq-declaradas
    creditos()
    open(os.path.join(RAIZ,'sons-dados.js'),'w').write('// Gerado por assets/sons/montar.py; não edite à mão. Autores e licenças: assets/sons/catalogo.json e docs/CREDITOS.md.\nconst SONS_DADOS='+json.dumps(saida,separators=(',',':'))+'\nconst SONS_CREDITOS='+json.dumps([{k:c[k] for k in('titulo','autor','licenca','link','uso')} for c in CAT['fontes']],ensure_ascii=False,separators=(',',':'))+'\n');print(len(saida),'sons',total//1024,'KB')

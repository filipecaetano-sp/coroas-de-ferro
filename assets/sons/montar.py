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
TROMPA,TROMPETE,TIMPANO,HARPA,METAIS,SINO,CORDAS=60,56,47,46,61,14,48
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
 'pronta':(lambda:mix((0,f(C+'impactMining_001',.55)),(.05,f(C+'impactPlate_medium_002',.22)),(.10,toque([(TROMPA,0,0,.20,62,88),(TROMPA,0,.20,.20,66,92),(TROMPA,0,.40,.85,69,104),(TROMPA,1,.40,.85,62,86),(TIMPANO,2,0,.3,38,86),(TIMPANO,2,.40,.6,45,104)],1.9)*1.6)),.15),
 'evolucao':(lambda:toque([(TROMPETE,0,.36,.16,69,96),(TROMPETE,0,.54,.16,69,96),(TROMPETE,0,.72,.34,74,108),(TROMPETE,0,1.10,.18,73,98),(TROMPETE,0,1.30,1.35,74,114),(TROMPETE,1,.72,.34,69,96),(TROMPETE,1,1.10,.18,69,92),(TROMPETE,1,1.30,1.35,66,104),(TROMPA,3,.72,.55,62,96),(TROMPA,3,1.30,1.35,57,98),(TROMPA,4,1.30,1.35,50,96),(TIMPANO,2,1.30,.9,38,116),(TIMPANO,2,.72,.3,45,96)]+rufo(0,.66,38,42,92),3.4),.17),
 # tropas e guerra
 'treino':(lambda:sala(mix((0,f(C+'drawKnife1',.8)),(.26,f(C+'beltHandle1',.35)),(.44,f(C+'footstep_concrete_000',.7)),(.66,f(C+'footstep_concrete_000',.75,.95)),(.88,f(C+'footstep_concrete_000',.7,1.04)),(1.10,f(C+'footstep_concrete_000',.75,.97))),.15),.13),
 'tropa':(lambda:mix((0,sala(mix((0,f(C+'drawKnife2',.7)),(.16,f(C+'impactPlate_heavy_000',.35,1.1))),.2)),(.24,toque([(TROMPETE,0,0,.12,69,92),(TROMPETE,0,.14,.12,69,92),(TROMPETE,0,.28,.70,74,104),(TIMPANO,2,.28,.5,38,100)],1.4)*1.5)),.15),
 'marcha':(lambda:mix((0,toque([(TROMPA,0,0,.34,57,96),(TROMPA,0,.36,.95,62,108),(TROMPA,1,.36,.95,57,92),(TIMPANO,2,0,.2,38,92),(TIMPANO,2,.36,.2,38,104),(TIMPANO,2,.70,.2,38,84),(TIMPANO,2,.88,.2,38,88),(TIMPANO,2,1.06,.4,45,104)],2.0)*1.5),(.15,f(C+'footstep_grass_001',.25)),(.60,f(C+'footstep_grass_001',.25,.95)),(1.05,f(C+'footstep_grass_001',.22,1.05))),.15),
 'combate':(lambda:sala(mix((0,f(C+'drawKnife3',.7)),(.28,f(C+'impactMetal_light_002',.5)),(.46,f(C+'knifeSlice',.5)),(.70,f(C+'impactMetal_heavy_000',.8)),(.74,f(C+'impactPlate_light_001',.4,1.1)),(1.04,f(C+'impactPlate_heavy_000',.6)),(1.22,f(C+'knifeSlice2',.45)),(1.44,f(C+'impactMetal_light_004',.55,1.05)),(1.62,f(C+'impactMetal_medium_001',.7))),.22,.7),.16),
 'alerta':(lambda:toque([(TROMPA,0,0,.42,50,112),(TROMPA,0,.46,.62,57,118),(TROMPA,1,0,.42,45,100),(TROMPA,1,.46,.62,50,108),(TROMPA,0,1.20,.42,50,112),(TROMPA,0,1.66,.90,57,120),(TROMPA,1,1.20,.42,45,100),(TROMPA,1,1.66,.90,50,110),(TIMPANO,2,.46,.4,38,108),(TIMPANO,2,1.66,.6,38,114)],3.0),.18),
 'vitoria':(lambda:toque([(TROMPETE,0,0,.16,62,96),(TROMPETE,0,.18,.16,66,98),(TROMPETE,0,.36,.16,69,102),(TROMPETE,0,.54,.40,74,112),(TROMPETE,0,.98,.16,71,100),(TROMPETE,0,1.16,1.3,74,116),(TROMPETE,1,1.16,1.3,69,104),(TROMPA,3,.54,.40,62,100),(TROMPA,3,1.16,1.3,57,102),(TROMPA,4,1.16,1.3,50,98),(TIMPANO,2,.54,.3,45,100),(TIMPANO,2,1.16,.9,38,116)],3.0),.16),
 'derrota':(lambda:toque([(TROMPA,0,0,.55,57,92),(TROMPA,0,.60,.55,53,88),(TROMPA,0,1.20,1.4,50,90),(TROMPA,1,0,.55,50,80),(TROMPA,1,.60,.55,46,78),(TROMPA,1,1.20,1.4,45,82),(TIMPANO,2,0,.5,38,78),(TIMPANO,2,1.20,.9,38,88)],3.0),.13),
 # coleta e recebimento
 'coleta0':(lambda:sala(mix((0,f(C+'chop')),(.42,f(C+'chop',.85,.94)),(.44,f(C+'impactWood_heavy_001',.3)),(.86,f(C+'creak2',.55,1.1))),.15),.15),
 'coleta1':(lambda:mix((0,f(C+'footstep_grass_003')),(.05,f(C+'cloth1',.3,1.3)),(.27,f(C+'footstep_grass_002',.9,1.08)),(.55,f(C+'footstep_grass_003',.95,.93)),(.60,f(C+'cloth1',.25,1.4))),.12),
 'coleta2':(lambda:sala(mix((0,f(C+'impactMining_000')),(.46,f(C+'impactMining_001',.9)),(.80,terra()*.35)),.15),.15),
 'coleta3':(lambda:sala(mix((0,f(C+'impactMining_000',.5,.92)),(.02,f(C+'impactMetal_medium_001',.7,1.08)),(.50,f(C+'impactMetal_light_002',.6)),(.52,f(C+'impactMining_001',.4))),.18),.13),
 'receber':(lambda:mix((0,f(C+'dropLeather',.8)),(.07,f(C+'handleCoins2',.7)),(.20,f(C+'handleCoins',.6))),.12),
 'bau':(lambda:mix((0,f(C+'metalLatch',.7)),(.14,f(C+'creak2',.55)),(.18,f(C+'doorOpen_1',.35)),(.86,f(C+'handleCoins',.7)),(.98,toque([(HARPA,0,i*.075,.7,n,78+i*4) for i,n in enumerate((62,66,69,74,78,81))],1.5)*1.3)),.13),
 'premio':(lambda:mix((0,toque([(HARPA,0,i*.07,.8,n,84+i*4) for i,n in enumerate((62,69,74,78,81))]+[(SINO,1,.35,1.0,86,48)],1.6)),(.05,f(C+'handleCoins',.10))),.12),
 'nivel':(lambda:toque([(HARPA,0,i*.06,.9,n,84+i*3) for i,n in enumerate((50,57,62,66,69,74,78,81,86))]+[(CORDAS,1,.30,1.2,62,58),(CORDAS,1,.30,1.2,69,58),(SINO,2,.54,1.2,81,56)],2.2),.13),
 'pagina':(lambda:f(C+'bookOpen'),.08),
 # caçadas: vozes e golpes
 'uivo':(lambda:sala(mix((0,garganta(1.9,[(0,300),(.16,430),(.42,520),(.78,500),(1,330)],[(520,260,1),(1050,420,.55),(2300,900,.12)],.05,.10,52,[(0,0),(.14,.8),(.5,1),(.85,.7),(1,0)])),(.55,garganta(1.3,[(0,360),(.3,560),(1,400)],[(620,280,1),(1250,420,.5)],.05,.10,53,[(0,0),(.2,.5),(.6,.45),(1,0)])*.35)),.45,1.0),.10),
 'rosnado':(lambda:mix((0,garganta(.62,[(0,120),(.25,175),(1,95)],[(420,300,1),(1150,600,.8),(2500,1200,.4)],1.0,.38,54,[(0,0),(.10,1),(.55,.7),(1,0)])),(.44,f(C+'impactSoft_medium_000',.45,1.2))),.14),
 'rugido':(lambda:sala(mix((0,garganta(1.15,[(0,88),(.2,142),(.6,118),(1,70)],[(360,240,1),(820,420,.8),(1900,1100,.3)],.9,.30,55,[(0,0),(.12,1),(.6,.85),(1,0)])),(.02,garganta(1.1,[(0,60),(.25,92),(1,48)],[(240,180,1),(640,360,.5)],.8,.2,56)*.5)),.22,.7),.15),
 'pedra':(lambda:sala(mix((0,garganta(1.5,[(0,40),(.3,58),(1,34)],[(130,110,1),(310,220,.7),(760,420,.25)],1.0,.34,57,[(0,0),(.22,1),(.7,.8),(1,0)])),(.10,terra(.9,42)*.40),(.70,f(C+'impactMining_001',.30,.62)),(1.05,terra(.5,43)*.25)),.28,.9),.16),
 'flechas':(lambda:mix(*[(i*.055+((i*37)%11)*.004,lufada(.24,1500+i*170,5200,62+i,.25)*(.6+.05*i)) for i in range(5)],*[(.30+i*.07,f(C+'impactWood_light_000',.35,1.1+i*.07)) for i in range(3)]),.11),
 'golpe':(lambda:sala(mix((0,lufada(.16,500,2600,66,.7)*.4),(.11,f(C+'impactPlate_heavy_000',.6)),(.12,f(C+'impactMetal_light_002',.45)),(.13,baque(74,.35)*.6)),.14),.15),
 'pancada':(lambda:sala(mix((0,lufada(.26,160,1100,67,.75)*.5),(.19,baque(52,.6)),(.20,f(C+'impactWood_heavy_001',.45,.75)),(.24,terra(.4,44)*.35)),.18),.18),
 'tombo':(lambda:sala(mix((0,baque(46,.7)),(.03,f(C+'impactSoft_medium_000',.7,.6)),(.10,terra(.8,45)*.5),(.42,f(C+'impactPlank_medium_000',.25,.7))),.2),.17),
 'berrante':(lambda:sala(mix((0,toque([(METAIS,0,0,1.0,38,104),(METAIS,0,1.05,1.5,41,112),(TROMPA,1,0,1.0,38,96),(TROMPA,1,1.05,1.5,41,104),(TIMPANO,2,0,.3,33,104),(TIMPANO,2,.5,.3,33,92),(TIMPANO,2,1.05,.4,33,112)],3.0)*1.4)),.24,.8),.15),
 'pocao':(lambda:mix((0,f(C+'impactWood_light_000',.45,1.7)),(.10,bolhas()*.8),(.62,toque([(HARPA,0,i*.06,.7,n,80+i*4) for i,n in enumerate((69,74,78,81))],1.2)*1.1)),.12),
 # ambiente: laços longos e baixos
 'chuva':(lambda:laco(f('ambiente_chuva'),12,1.5),.060),
 'aves':(lambda:laco(f('ambiente_aves'),16,1.5),.045),
 'feira':(lambda:laco(filtro(f('ambiente_feira'),'lowpass',3400),13,1.5),.045),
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
        'Volumes separados de Efeitos, Ambiente e Música, mais Silenciar tudo, gravados no aparelho. Nenhum áudio começa antes do primeiro toque. No máximo seis vozes ao',
        'mesmo tempo; uma fanfarra só entra sobre outra se for mais importante, e cada som tem intervalo mínimo (`SOM_REGRAS`, em `sons.js`).','',
        '## Pendências','- Chuva, aves e feira vieram do pacote de arte da 0.67.0, que declara CC0 1.0. As páginas do Freesound não abriram neste ambiente: conferir a licença nelas antes de publicar o jogo em loja.',
        '- Os níveis foram equilibrados por medida (RMS e pico). Ninguém ouviu o resultado em aparelho.','']
    open(os.path.join(RAIZ,'docs','CREDITOS.md'),'w').write('\n'.join(L))
if __name__=='__main__':
    saida={};total=0
    with tempfile.TemporaryDirectory() as d:
        for id,(cria,rms) in SONS.items():
            a=cria();laco_=id in('vento','agua','fogo','chuva','aves','feira')
            if laco_:a=a*(rms/np.sqrt((a**2).mean()))
            else:a=desce(a,.05);a[:64]*=np.linspace(0,1,64);a=nivel(a,rms)
            w=os.path.join(d,'a.f32');a.astype(np.float32).tofile(w);o=os.path.join(d,id+'.ogg');subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i',w,'-c:a','libopus','-b:a','40k' if laco_ else '48k','-vbr','on','-map_metadata','-1',o],check=True)
            b=open(o,'rb').read();total+=len(b);saida[id]='data:audio/ogg;base64,'+base64.b64encode(b).decode();print(f'{id:10s} {len(a)/SR:5.2f}s pico {np.abs(a).max():.2f} rms {np.sqrt((a**2).mean()):.3f} {len(b)//1024:4d} KB')
            if '--ouvir' in sys.argv:open(os.path.join(sys.argv[-1],id+'.ogg'),'wb').write(b)
    declaradas={a for c in CAT['fontes'] for a in c['arquivos']};assert USADAS==declaradas,('fonte sem registro ou registro sem uso',USADAS^declaradas);arq=set(os.listdir(os.path.join(AQUI,'fontes')));assert arq<=declaradas,arq-declaradas
    creditos()
    open(os.path.join(RAIZ,'sons-dados.js'),'w').write('// Gerado por assets/sons/montar.py; não edite à mão. Autores e licenças: assets/sons/catalogo.json e docs/CREDITOS.md.\nconst SONS_DADOS='+json.dumps(saida,separators=(',',':'))+'\nconst SONS_CREDITOS='+json.dumps([{k:c[k] for k in('titulo','autor','licenca','link','uso')} for c in CAT['fontes']],ensure_ascii=False,separators=(',',':'))+'\n');print(len(saida),'sons',total//1024,'KB')

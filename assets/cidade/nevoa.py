"""Névoa das regiões fechadas: python assets/cidade/nevoa.py [prévia.jpg]

Gera frames/nevoa_2.webp e nevoa_3.webp (uma por região fechada, já com as bordas naturais e a transparência) e nevoa_fio.webp (véu em
movimento, repetível nos dois sentidos). As máscaras saem dos patamares de plano.json: a névoa encosta no pé dos muros de arrimo, deixa
a muralha externa aflorar e abre espaço no portão, que é construção desde o início. O volume é denso onde a luz não chega: cada ponto
soma a densidade no caminho da luz (alto, à direita, como na pintura) e perde claridade por ela. Sem desfoque em tempo de jogo.
"""
import json,os,sys
import numpy as np,cv2
from scipy.spatial import cKDTree
AQUI=os.path.dirname(os.path.abspath(__file__));F=os.path.join(AQUI,'frames');P=json.load(open(os.path.join(AQUI,'plano.json')))
X0,Y0,LW,LH=P['quadro'];E=.75;W,H=int(LW*E),int(LH*E);AL=P['alturas'];rng=np.random.default_rng(768)
tela=lambda u,v,h:((u-v)*32-X0,(u+v)*20-h-Y0)
def poligono(m,pts,h,desce=0):
    q=np.array([[tela(u,v,h)[0]*E*16,(tela(u,v,h)[1]+desce)*E*16] for u,v in pts]);cv2.fillPoly(m,[q.round().astype(np.int32)],255,cv2.LINE_AA,4)
def suave(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
# Ruído fractal periódico por espectro: sem emenda e sem padrão reconhecível.
def fractal(w,h,maior,exp,estica=1.7):
    fy=np.fft.fftfreq(h)[:,None];fx=np.fft.rfftfreq(w)[None]*estica;r=np.sqrt(fx*fx+fy*fy);r[0,0]=1
    s=np.where(r<1/maior,(r*maior)**2,1)*r**(-exp)*np.exp(1j*rng.uniform(0,2*np.pi,r.shape));s[0,0]=0
    n=np.fft.irfft2(s,(h,w));return (n-n.mean())/n.std()
def torce(n,dx,dy,k):
    h,w=n.shape;y,x=np.mgrid[0:h,0:w].astype(np.float32)
    return cv2.remap(np.pad(n.astype(np.float32),0),((x+dx*k)%w).astype(np.float32),((y+dy*k*.6)%h).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
def novelos(w,h,raio,semente):
    """Bolas de nuvem periódicas: distância suavizada ao centro mais próximo, achatada na vertical (o chão é visto de lado)."""
    r=np.random.default_rng(semente);n=max(6,int(w*h/(raio*raio*.62)));pts=r.uniform(0,1,(n,2))*[w,h/.62];tam=r.uniform(.72,1.25,n)
    y,x=np.mgrid[0:h:2,0:w:2];q=np.stack([x.ravel()%w,(y.ravel()/.62)%(h/.62)],1)
    dd,ii=cKDTree(pts,boxsize=[w,h/.62]).query(q,k=5);bola=np.clip(1-(dd/(raio*tam[ii]))**2,0,1)
    m=1-np.prod(1-bola*.92,axis=1);return cv2.resize(m.reshape(x.shape).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)
def densidade(w,h,maior,semente=1):
    # Volume por camadas: massas largas, novelos em três tamanhos dobrados pelo vento e um véu fino que quebra as bordas.
    a,b=fractal(w,h,maior*1.1,2.3),fractal(w,h,maior*1.1,2.3);base=fractal(w,h,maior,2.2)
    n1=torce(novelos(w,h,maior*.42,semente),a,b,maior*.09);n2=torce(novelos(w,h,maior*.19,semente+1),b,a,maior*.06);n3=torce(novelos(w,h,maior*.085,semente+2),a,b,maior*.03)
    d=.55*base+1.7*n1+1.0*n2*(.35+n1)+.5*n3*(.3+n2)+.12*torce(fractal(w,h,maior*.3,1.7),b,a,maior*.12)
    d=(d-d.mean())/d.std();return .5+.5*np.tanh(d*.62)
def ilumina(d,passos=26,passo=5.0,k=.075):
    # Luz do alto à direita: transmitância pelo volume, mais o realce das cristas voltadas para ela.
    y,x=np.mgrid[0:d.shape[0],0:d.shape[1]].astype(np.float32);soma=np.zeros_like(d,np.float32);D=d.astype(np.float32)
    for i in range(1,passos+1):soma+=cv2.remap(D,(x+i*passo*.80)%d.shape[1],(y-i*passo*.42)%d.shape[0],cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)*np.exp(-i*.07)
    luz=np.exp(-k*soma);luz=(luz-np.percentile(luz,2))/(np.percentile(luz,98)-np.percentile(luz,2))
    g=cv2.GaussianBlur(D,(0,0),3.2);gx=cv2.Sobel(g,cv2.CV_32F,1,0,ksize=5)/48;gy=cv2.Sobel(g,cv2.CV_32F,0,1,ksize=5)/48
    return np.clip(.58*np.clip(luz,0,1)+.42*np.clip(.5-(gx*.75-gy*.66)*11,0,1),0,1)
def cor(l):
    # Cinza-azulado na sombra, branco levemente quente na crista (BGR).
    a,b,c=np.array([150,141,133.]),np.array([206,202,197.]),np.array([243,245,246.]);t=l[...,None]
    return np.where(t<.5,a+(b-a)*t*2,b+(c-b)*(t-.5)*2)
pat=P['patamares'];regiao={1:[],2:[],3:[]}
for n,pts in pat.items():
    h=AL[n];regiao[1 if h>=112 else 2 if h>=48 else 3].append((pts,h))
def mascara(lista,desce):
    m=np.zeros((H,W),np.uint8)
    for pts,h in lista:
        for d in range(0,int(desce(h))+1,6):poligono(m,pts,h,d)
    return m
aberta1=mascara(regiao[1]+[([[-21,-19.5],[-3,-19.5],[-3,-4],[-21,-4]],60)],lambda h:46 if h==112 else 90 if h>200 else 0);p2=mascara(regiao[2],lambda h:h*.62)
mu=P['muro']['u'];cidade=np.zeros((H,W),np.uint8);poligono(cidade,[[-21.5,-19.5],[mu,-19.5],[mu,mu],[-21.5,mu]],0)
dist=lambda m:cv2.distanceTransform((m<128).astype(np.uint8),cv2.DIST_L2,5)/E      # px do mundo até a máscara
dentro=lambda m:cv2.distanceTransform((m>127).astype(np.uint8),cv2.DIST_L2,5)/E
d=densidade(W,H,430);l=ilumina(d);borda=densidade(W,H,190,11)-.5;larga=densidade(W,H,420,21)-.5
ruido=borda*46+larga*74
# Fora do recinto e dentro da cidade; a orla se desfaz em línguas, nunca numa linha.
f1=suave(6,82,dist(aberta1)+ruido*.75)
f1=f1*(dist(aberta1)>1)
fora=suave(-26,58,dentro(cidade)-dist(cidade)+ruido*.6+6)
# A muralha aflora: menos névoa sobre o parapeito; no portão, quase nada.
yy,xx=np.mgrid[0:H,0:W]/E;mx,my=xx+X0,yy+Y0
crista=mu*40-np.abs(mx)*.625-56;perto=np.exp(-((my-crista)/52)**2);fora*=1-.62*perto
gx,gy=(P['portao']['u']-P['portao']['v'])*32,(P['portao']['u']+P['portao']['v'])*20
fora*=suave(.62,1.7,np.hypot((mx-gx+26)/150,(my-gy+52)/118)+ruido/220)
A=np.clip(f1*fora,0,1)*(.895+.055*(d-.5)*2+.02*larga*2)
A=np.clip(A,0,.95)
# Divisa entre as duas névoas: a soma das duas é idêntica à névoa inteira; sozinha, a de baixo também termina em línguas.
w=suave(4,78,dist(p2)+ruido*.75)*(dist(p2)>1);a3=A*w;a2=(A-a3)/np.maximum(1-a3,1e-3)
c=cor(l)
dados={}
def grava(r,a,q=80):
    # Só o retângulo com névoa; canto e tamanho em pixels do mundo vão para nevoa-dados.js.
    a=np.where(a<.012,0,a);ys,xs=np.nonzero(a);y0,y1,x0,x1=[int(v) for v in (ys.min()//4*4,min(H,ys.max()//4*4+4),xs.min()//4*4,min(W,xs.max()//4*4+4))]
    im=np.dstack([np.clip(c,0,255),a*255]).round().astype(np.uint8)[y0:y1,x0:x1];n=os.path.join(F,f'nevoa_{r}.webp');cv2.imwrite(n,im,[cv2.IMWRITE_WEBP_QUALITY,q])
    dados[r]=[round(x0/E+X0,2),round(y0/E+Y0,2),round((x1-x0)/E,2),round((y1-y0)/E,2)];print(n,os.path.getsize(n)//1024,'KB','opacidade no miolo %.2f a %.2f'%tuple(np.percentile(a[a>.7],[5,95])))
grava(2,a2);grava(3,a3)
open(os.path.join(AQUI,'..','..','nevoa-dados.js'),'w').write('// Gerado por assets/cidade/nevoa.py; não edite à mão. Lugar de cada névoa na cidade: [x, y, largura, altura] em pixels do mundo.\nconst NEVOA_LUGAR='+json.dumps(dados,separators=(',',':'))+'\n')
# Véu em movimento, repetível: nuvem rala com clarões e sombras próprios.
n=512;v=densidade(n,n,230,31);lv=ilumina(v,16,4);va=suave(.42,.95,v)*.62
cv2.imwrite(os.path.join(F,'nevoa_fio.webp'),np.dstack([cor(np.clip(lv*1.05+.08,0,1)),va*255]).round().astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,78])
if len(sys.argv)>1:
    g=cv2.resize(cv2.imread(os.path.join(F,'cidade_geral.webp')),(W,H)).astype(np.float32)
    tudo=g*(1-A[...,None])+c*A[...,None];so3=g*(1-a3[...,None])+c*a3[...,None];cv2.imwrite(sys.argv[1],np.hstack([tudo,so3]).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,85])

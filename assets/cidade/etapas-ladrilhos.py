# Transforma as pinturas das etapas de reconstrução (cenario.py com ETAPA=0 e 1) em ladrilhos do jogo.
# Só guarda o que muda: cada etapa é misturada à cidade pronta por uma máscara do que difere entre as duas pinturas cruas, e apenas
# os ladrilhos tocados viram arquivo (cidade_e{etapa}_{linha}_{coluna}.webp). O resto do quadro continua sendo o da cidade pronta.
# Uso: python assets/cidade/etapas-ladrilhos.py <pasta das faixas etN_00..05.png + pintura.png> [previa.jpg]
import json,os,sys
import numpy as np,cv2
AQUI=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,AQUI);from luz import gradua
F=os.path.join(AQUI,'frames');P=json.load(open(os.path.join(AQUI,'plano.json')));X,Y,LW,LH=P['quadro'];ESC=1.5;COLS,ROWS=5,6;W,H=round(LW*ESC),round(LH*ESC);D=sys.argv[1];N,FOLGA=6,16;Q=76
def junta(k):
    im=np.zeros((H,W,3),np.uint8);alt=LH/N
    for i in range(N):
        f=cv2.imread(os.path.join(D,f'et{k}_{i:02d}.png'));s=round(FOLGA*ESC);y0=round(i*alt*ESC);y1=H if i==N-1 else round((i+1)*alt*ESC);im[y0:y1]=f[s:s+y1-y0]
    return im
def acaba(im):
    """Mesmo acabamento de pintura de acabamento.py, sem as cachoeiras (que ficam da cidade pronta), seguido da gradação de luz.py."""
    lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB);L=lab[...,0];g=cv2.GaussianBlur(cv2.resize(L,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),(0,0),9);g=cv2.resize(g,(W,H));L=cv2.addWeighted(L,1.18,g,-.18,0)
    lab[...,0]=cv2.LUT(L,np.clip(np.array([i if i<140 else 140+(i-140)*.74 for i in range(256)]),0,255).astype(np.uint8));im=cv2.cvtColor(lab,cv2.COLOR_LAB2BGR)
    t=np.arange(256)/255.;b=np.clip(255*(t+.022*(1-t)**2-.028*t*t),0,255).astype(np.uint8);r=np.clip(255*(t-.012*(1-t)**2+.018*t*t*(1-t)*4),0,255).astype(np.uint8);im=cv2.merge([cv2.LUT(im[...,0],b),im[...,1],cv2.LUT(im[...,2],r)])
    im=cv2.addWeighted(im,1.22,cv2.GaussianBlur(im,(0,0),1.0),-.22,0)
    g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY);k=cv2.GaussianBlur(np.clip((30-g.astype(np.float32))/20,0,1),(0,0),.8)[...,None];ru=cv2.resize(np.random.default_rng(1).random((H//9,W//9)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)[...,None]
    M=np.clip(im.astype(np.float32)*(1-k*.75)+np.array([37,40,41],np.float32)*(.72+.56*ru)*k*.75,0,255).astype(np.float32)/255
    l=M@np.array([.114,.587,.299],np.float32);am=cv2.resize(cv2.GaussianBlur(cv2.resize(l,(W//8,H//8),interpolation=cv2.INTER_AREA),(0,0),11),(W,H),interpolation=cv2.INTER_CUBIC)
    return gradua(M,am)*255
bordas=lambda n,t:[round(i*t*ESC/n) for i in range(n+1)]
BX,BY=bordas(COLS,LW),bordas(ROWS,LH)
if __name__=='__main__':
    pronta=np.vstack([np.hstack([cv2.imread(os.path.join(F,f'cidade_{r}_{c}.webp')) for c in range(COLS)]) for r in range(ROWS)]).astype(np.float32);crua=cv2.imread(os.path.join(D,'pintura.png'));assert pronta.shape==crua.shape==(H,W,3),(pronta.shape,crua.shape)
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32);wx,wy=xx/ESC+X,yy/ESC+Y
    # Cachoeiras, lagoa alta e penhasco do canto direito: sempre os da cidade pronta (é onde o jogo anima os véus de água).
    queda=(wy<(-674+(wx-285)*(282/451)))&(wx>150);previas=[]
    if '--conferir' in sys.argv:d=np.abs(acaba(crua)-pronta);print('acabamento repetido, diferença média',d.mean(),'p99',np.percentile(d,99))
    base=acaba(crua);total=0
    def grava(k,im,m):
        global total
        n=0
        for r in range(ROWS):
            for c in range(COLS):
                sl=(slice(BY[r],BY[r+1]),slice(BX[c],BX[c+1]));nome=os.path.join(F,f'cidade_e{k}_{r}_{c}.webp')
                if os.path.exists(nome):os.remove(nome)
                if m[sl].max()<.25:continue
                cv2.imwrite(nome,np.clip(im[sl]+.5,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,Q]);total+=os.path.getsize(nome);n+=1
        cv2.imwrite(os.path.join(F,f'cidade_e{k}_geral.webp'),cv2.resize(np.clip(im,0,255).astype(np.uint8),(COLS*110,ROWS*102),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,72])
        print('etapa',k,n,'ladrilhos',total//1024,'KB acumulados');previas.append(cv2.resize(np.clip(im,0,255).astype(np.uint8),(W//3,H//3),interpolation=cv2.INTER_AREA))
    def mascara(a):
        # Diferença suavizada entre as pinturas cruas, para o ruído do traçado de raios não contar como mudança.
        d=np.abs(cv2.GaussianBlur(a,(0,0),2.2).astype(np.float32)-cv2.GaussianBlur(crua,(0,0),2.2).astype(np.float32)).max(-1);m=(d>9).astype(np.uint8)
        m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8));m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)));m[queda]=0;return cv2.GaussianBlur(m.astype(np.float32),(0,0),6)
    for k in (0,1):
        if not os.path.exists(os.path.join(D,f'et{k}_05.png')):print('sem etapa',k);continue
        a=junta(k);m=mascara(a);v=acaba(a)
        # O que a cidade pronta ganhou depois da pintura (retoques) é preservado: soma-se só a diferença onde ela é pequena.
        grava(k,pronta*(1-m[...,None])+v*m[...,None],m)
    if os.path.exists(os.path.join(D,'tap.png')):
        # Etapa 2: a pedra já é a da cidade pronta; só o tapete ainda não voltou. Recorte (-230,-960)-(130,-60) do mundo.
        t=cv2.imread(os.path.join(D,'tap.png'));x0,y0=round((-230-X)*ESC),round((-960-Y)*ESC);a=crua.copy();h,w=t.shape[:2];a[y0:y0+h,x0:x0+w]=t;m=mascara(a)*((wx>-112)&(wx<16)&(wy>-900)&(wy<-75));m=cv2.GaussianBlur(m,(0,0),3);v=acaba(a);grava(2,pronta*(1-m[...,None])+v*m[...,None],m)
    if len(sys.argv)>2 and sys.argv[2].endswith('.jpg'):cv2.imwrite(sys.argv[2],np.hstack(previas+[cv2.resize(pronta.astype(np.uint8),(W//3,H//3),interpolation=cv2.INTER_AREA)]),[cv2.IMWRITE_JPEG_QUALITY,90])

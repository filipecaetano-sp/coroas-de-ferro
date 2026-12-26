# Gradação de cor da cidade: parte sempre dos ladrilhos da pintura original (commit ORIGEM), nunca do resultado anterior.
# Trabalha no mosaico inteiro para não haver emenda entre ladrilhos. Uso: python assets/cidade/luz.py [previa.jpg]
import json,os,subprocess,sys
import numpy as np,cv2
AQUI=os.path.dirname(os.path.abspath(__file__));F=os.path.join(AQUI,'frames');ORIGEM='d5a9b2b';COLS,ROWS=5,6
def original(nome):
    b=subprocess.run(['git','-C',AQUI,'show',f'{ORIGEM}:assets/cidade/frames/{nome}'],check=True,capture_output=True).stdout
    return cv2.imdecode(np.frombuffer(b,np.uint8),cv2.IMREAD_UNCHANGED)
def suave(x,a,b):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def gradua(bgr,amplo=None):
    """bgr 0..1. Sol de fim de tarde: luz dourada, sombra azulada, folhagem e água com mais cor, pedra quente."""
    b,g,r=[bgr[...,i] for i in range(3)];mx=bgr.max(-1);mn=bgr.min(-1);s=(mx-mn)/np.maximum(mx,.02);l=.114*b+.587*g+.299*r
    verde=suave(np.minimum(g-b,g-r*.93)/np.maximum(mx,.05),.0,.20)                    # folhas e grama
    fogo=suave((r-b)/np.maximum(mx,.05),.42,.66)*suave(r-g,.03,.16)                   # copas de outono e tecidos
    agua=suave((np.minimum(b,g)-r)/np.maximum(mx,.05),.12,.34)                        # canais, lagoa e fontes
    pedra=(1-suave(s,.10,.30))*(1-verde)*(1-agua)
    # curva: abre os meios-tons, segura o branco da pedra
    k=l**.84;k=np.clip(k+.040*np.sin(np.pi*2*(k-.5)*.92)*(k*(1-k)*4),0,1)
    if amplo is not None:k=np.clip(k+(l-amplo)*.12,0,1)                              # relevo entre patamares
    c=bgr*(k/np.maximum(l,.004))[...,None];c=np.minimum(c,1.0+0*c)
    luz=suave(k,.38,.86)[...,None];som=(1-suave(k,.05,.42))[...,None]
    c=c*(1+luz*np.array([-.055,.006,.034],np.float32))*(1+som*np.array([.13,.02,-.05],np.float32))
    c=c*(1+pedra[...,None]*luz*np.array([-.030,.004,.020],np.float32))
    m=(.114*c[...,0]+.587*c[...,1]+.299*c[...,2])[...,None]
    ganho=1.10+.22*verde+.10*fogo+.34*agua;c=m+(c-m)*ganho[...,None]
    c=c*(1+verde[...,None]*np.array([-.10,.055,-.015],np.float32))*(1+agua[...,None]*np.array([.13,.085,-.05],np.float32))
    return np.clip(c,0,1)
if __name__=='__main__':
    T=[[original(f'cidade_{r}_{c}.webp') for c in range(COLS)] for r in range(ROWS)];M=np.vstack([np.hstack(l) for l in T]).astype(np.float32)/255
    H,W=M.shape[:2];l=M@np.array([.114,.587,.299],np.float32);am=cv2.resize(cv2.GaussianBlur(cv2.resize(l,(W//8,H//8),interpolation=cv2.INTER_AREA),(0,0),11),(W,H),interpolation=cv2.INTER_CUBIC)
    R=(gradua(M,am)*255+.5).astype(np.uint8)
    if len(sys.argv)>1:cv2.imwrite(sys.argv[1],np.hstack([cv2.resize((M*255).astype(np.uint8),(W//3,H//3),interpolation=cv2.INTER_AREA),cv2.resize(R,(W//3,H//3),interpolation=cv2.INTER_AREA)]),[cv2.IMWRITE_JPEG_QUALITY,90]);sys.exit()
    # Copas que balançam ao vento: centros das manchas de folhagem mais vivas, fora da cidade murada (px do mundo).
    P=json.load(open(os.path.join(AQUI,'plano.json')));X0,Y0,LW,LH=P['quadro'];e=W/LW;q=cv2.resize(M,(W//6,H//6),interpolation=cv2.INTER_AREA);b,g,r_=[q[...,i] for i in range(3)];mx=np.maximum(q.max(-1),.05)
    fg=suave((r_-b)/mx,.5,.7)*suave(r_-g,.10,.25)*(r_>.35);lq=q@np.array([.114,.587,.299],np.float32);tx=cv2.GaussianBlur(np.abs(lq-cv2.GaussianBlur(lq,(0,0),4)),(0,0),5);vd=suave((np.minimum(r_,g)-b)/mx,.34,.56)*suave(tx,.045,.085)*(g>r_*.86)*(1-fg);COPAS=[]
    for mapa,cor,raio,quantos in ((fg,1,38,26),(vd,0,34,46)):
        s_=cv2.GaussianBlur(mapa.astype(np.float32),(0,0),raio*e/6*.42)
        for _ in range(quantos*3):
            yy,xx=np.unravel_index(np.argmax(s_),s_.shape);v=s_[yy,xx]
            if v<(.22 if cor else .12) or sum(c[3]==cor for c in COPAS)>=quantos:break
            cv2.circle(s_,(int(xx),int(yy)),int(raio*e/6*1.9),0,-1);wx,wy=xx*6/e+X0,yy*6/e+Y0;u,w_=(wx/32+wy/20)/2,(wy/20-wx/32)/2
            if max(abs(u),abs(w_))<21 and u+w_>-26 or -140<wx<50 and -820<wy<-80:continue
            if not(X0+raio<wx<X0+LW-raio and Y0+raio<wy<Y0+LH-raio):continue
            COPAS.append([round(float(wx)),round(float(wy)),raio,cor])
    open(os.path.join(AQUI,'..','..','cidade-copas.js'),'w').write('// Gerado por assets/cidade/luz.py; não edite à mão. Copas da pintura que balançam: [x, y, raio, outono].\nconst CITY_COPAS='+json.dumps(COPAS,separators=(',',':'))+'\n');print(len(COPAS),'copas')
    y=0
    for r in range(ROWS):
        x=0
        for c in range(COLS):h,w=T[r][c].shape[:2];cv2.imwrite(os.path.join(F,f'cidade_{r}_{c}.webp'),R[y:y+h,x:x+w],[cv2.IMWRITE_WEBP_QUALITY,84]);x+=w
        y+=h
    cv2.imwrite(os.path.join(F,'cidade_geral.webp'),cv2.resize(R,(COLS*110,ROWS*102),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,72])
    for k in (1,2,3,4,5,6,7,8,9,10,11,13):
        q=original(f'decor_{k}.webp');c=(gradua(q[...,:3].astype(np.float32)/255)*255+.5).astype(np.uint8);cv2.imwrite(os.path.join(F,f'decor_{k}.webp'),np.dstack([c,q[...,3]]),[cv2.IMWRITE_WEBP_QUALITY,88])
    print(R.shape,sum(os.path.getsize(os.path.join(F,f)) for f in os.listdir(F))//1024,'KB')

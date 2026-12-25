# Folha de efeitos animados da cidade: chama, véu das quedas, espuma, ondulações, margens e respingos da fonte,
# mais os panos de panos.py. Gera frames/cidade_fx.webp e ../../cidade-fx.js (posição de cada quadro).
import json,os,math
import numpy as np,cv2
AQUI=os.path.dirname(os.path.abspath(__file__));F=os.path.join(AQUI,'frames');R=os.path.join(AQUI,'render')
def ruido_per(h,w,ny,nx,sem,oit=4,ganho=.55):
    """Ruído que emenda nas quatro bordas."""
    rg=np.random.default_rng(sem);s=np.zeros((h,w),np.float32);a=1;t=0
    for o in range(oit):
        gy,gx=max(1,ny*2**o),max(1,nx*2**o)
        if gy>h//2 or gx>w//2:break
        g=rg.random((gy,gx)).astype(np.float32);g=np.pad(g,((3,3),(3,3)),'wrap');k=cv2.resize(g,(round((gx+6)*w/gx),round((gy+6)*h/gy)),interpolation=cv2.INTER_CUBIC);oy,ox=round(3*h/gy),round(3*w/gx);s+=a*k[oy:oy+h,ox:ox+w];t+=a;a*=ganho
    s/=t;return (s-s.min())/(s.max()-s.min())
def rampa(v,pts):
    x=[p[0] for p in pts];return np.dstack([np.interp(v,x,[p[1][k] for p in pts]) for k in range(3)])
def rgba(cor,a):return np.dstack([np.clip(cor,0,255),np.clip(a,0,1)*255]).astype(np.uint8)
pecas={}
# ---- chama: 16 quadros de 56×84 (1 px = 1/3 px do mundo na escala 1) ----
def chama(sem,q=16,w=56,h=84):
    S=2;W,H=w*S,h*S;yy,xx=np.mgrid[0:H,0:W].astype(np.float32);y=1-yy/H;x=(xx/W-.5)*2;PH=H*2;n1=ruido_per(PH,W*2,5,5,sem,4);n2=ruido_per(PH,W*2,9,8,sem+1,3);out=[]
    for f in range(q):
        d=int(PH*f/q);a=np.roll(n1,-d,0)[:H,:W];b=np.roll(n2,-2*d,0)[:H,W//2:W//2+W]
        xd=x+(a-.5)*1.15*np.clip(y,0,1)**.8+(b-.5)*.40*y;larg=.62*np.clip(y*9,0,1)**.5*(1-np.clip(y,0,1))**.85+.02;corpo=1-np.abs(xd)/larg
        quebra=np.clip((b*.65+a*.35)-.10-.52*y,0,1)*2.4;i=np.clip(corpo,0,1)**.8*np.clip(quebra+.55*(1-y)**2,0,1.25);i*=np.clip((.98-y)*6,0,1)*np.clip(y*16,0,1)
        cor=rampa(i,[(0,(120,20,4)),(.16,(206,52,8)),(.36,(246,120,18)),(.60,(255,190,62)),(.85,(255,238,158)),(1.2,(255,252,224))]);al=np.clip(i*3.1-.10,0,.97);o=cv2.resize(np.dstack([cor*al[...,None],al]),(w,h),interpolation=cv2.INTER_AREA);aa=o[...,3:4];out.append(rgba(o[...,:3]/np.maximum(aa,1e-3),aa[...,0]))
    return out
pecas['chama']=np.hstack(chama(5));pecas['chama2']=np.hstack(chama(23))
# ---- espuma no pé da queda: 12 quadros ----
def espuma(q=12,w=96,h=44):
    out=[];rg=np.random.default_rng(8);g=[(rg.normal()*.24,rg.uniform(.25,.8),rg.uniform(.10,.24),rg.random(),rg.uniform(-.09,.09)) for _ in range(34)];yy,xx=np.mgrid[0:h*2,0:w*2].astype(np.float32);tx=ruido_per(h*2,w*2,7,14,12,4)
    for f in range(q):
        a=np.zeros((h*2,w*2),np.float32)
        for x,y,r,fa,dv in g:
            t=(f/q+fa)%1;rr=r*(.45+.85*t)*w*1.0;cx=(.5+x+dv*t)*w*2;cy=(y-.20*math.sin(math.pi*t)+.05*t)*h*2;k=math.sin(math.pi*t)**.8*.34;a=1-(1-a)*(1-k*np.exp(-(((xx-cx)/rr)**2+((yy-cy)/(rr*.55))**2)*2.2))
        a*=.55+.75*np.roll(tx,int(f/q*tx.shape[1]),1);bd=np.clip((1-np.abs(xx/(w*2)-.5)*2)*4,0,1)*np.clip(yy/(h*2)*5,0,1)*np.clip((1-yy/(h*2))*5,0,1);out.append(rgba(np.ones((h,w,1),np.float32)*np.array((238,246,247),np.float32),cv2.resize(a*bd,(w,h),interpolation=cv2.INTER_AREA)))
    return out
pecas['espuma']=np.hstack(espuma())
# ---- ondulações: 6 desenhos de cristas curtas, sem brilho duro ----
def onda(sem,w=112,h=40):
    f=ruido_per(h*2,w*2,7,5,sem,4,.6);yy,xx=np.mgrid[0:h*2,0:w*2].astype(np.float32);m=np.clip(1-((xx/(w*2)-.5)*2)**2-((yy/(h*2)-.5)*2.1)**2,0,1)**1.1;g=np.roll(f,2,0)-np.roll(f,-2,0);c=np.clip((g-.045)*9,0,1)*m;e=np.clip((-g-.05)*7,0,1)*m;al=np.clip(c*.85+e*.55,0,1);cor=np.where((c>=e)[...,None],np.array((176,214,214),np.float32),np.array((6,26,34),np.float32));o=cv2.resize(np.dstack([cor*al[...,None],al]),(w,h),interpolation=cv2.INTER_AREA);return rgba(o[...,:3]/np.maximum(o[...,3:4],1e-3),o[...,3])
pecas['onda']=np.hstack([onda(k*7+2) for k in range(6)])
# ---- linha d'água junto às margens (desce para a direita; espelhada, para a esquerda) ----
def margem(sem,w=80,h=60):
    yy,xx=np.mgrid[0:h*2,0:w*2].astype(np.float32);n=ruido_per(h*2,w*2,4,6,sem,4);d=(yy-h-(xx-w)*.625+(n-.5)*15);l=np.exp(-(d/2.6)**2)*.85+np.exp(-((d-9)/3.2)**2)*.40;m=np.clip(1-np.abs(xx/(w*2)-.5)*2.15,0,1)**.7;al=l*m*np.clip((n-.30)*3,0,1);return rgba(np.ones((h,w,1),np.float32)*np.array((206,230,228),np.float32),cv2.resize(al,(w,h),interpolation=cv2.INTER_AREA))
pecas['margem']=np.hstack([margem(k*5+1) for k in range(3)])
# ---- anel que se abre na água (fonte e pé das quedas) ----
yy,xx=np.mgrid[0:96,0:160].astype(np.float32);r=np.hypot((xx-80)/76,(yy-48)/45);pecas['anel']=rgba(np.ones((48,80,1),np.float32)*np.array((214,234,233),np.float32),cv2.resize(np.exp(-((r-.86)/.045)**2)*.9+np.exp(-((r-.66)/.05)**2)*.35,(80,48),interpolation=cv2.INTER_AREA))
# ---- fios de água da fonte: 12 quadros de 160×130 px do mundo; o centro do chão da fonte fica em (80, 85) ----
def fonte(q=12,w=160,h=130):
    out=[];rg=np.random.default_rng(2);S=2
    js=[(a+rg.uniform(-.12,.12),rg.uniform(.94,1.06),rg.random()) for a in np.linspace(0,2*math.pi,20,endpoint=False)]
    for f in range(q):
        im=np.zeros((h*S,w*S),np.float32)
        for a,k,fa in js:
            for (r0,r1,z0,z1,alt) in((2,13,78,62,9),(17,33,60,42,2),(43,54,40,14,2)):
                pts=[]
                for i in range(11):t=i/10;r=(r0+(r1-r0)*t)*k;pts.append((80+math.cos(a)*r,85+math.sin(a)*r*.625-(z0+(z1-z0)*t*t+alt*4*t*(1-t)*.8)))
                for i in range(10):
                    v=.5+.5*math.sin(2*math.pi*(i/10*1.3-f/q*2+fa));v=(.18+.82*v**1.8)*(.62 if math.sin(a)>-.3 else .26);p,q2=pts[i],pts[i+1];l=np.zeros_like(im);cv2.line(l,(int(p[0]*S),int(p[1]*S)),(int(q2[0]*S),int(q2[1]*S)),v,2,cv2.LINE_AA);im=np.maximum(im,l)
        out.append(rgba(np.ones((h,w,1),np.float32)*np.array((226,240,242),np.float32),cv2.resize(cv2.GaussianBlur(im,(0,0),.9)*1.2,(w,h),interpolation=cv2.INTER_AREA)))
    return out
pecas['fonte']=np.hstack(fonte())
quad=dict(chama=16,chama2=16,espuma=12,onda=6,margem=3,anel=1,fonte=12)
# ---- véus das quedas: recorte de cada leito, vindo de acabamento.py ----
QD=json.load(open(os.path.join(R,'quedas.json')))
def quedas(q=16,P=128):
    """16 quadros por queda: duas camadas de fios descem 8 e 16 px por quadro e fecham o ciclo; nada é composto durante o jogo."""
    for k,(x_,y_,w,h,*_r) in enumerate(list(QD)):
        m=cv2.imread(os.path.join(R,f'queda_{k}.png'),0).astype(np.float32)/255;xs=np.where(m.max(0)>.05)[0];ys_=np.where(m.max(1)>.05)[0];a0,a1,b0,b1=xs[0],xs[-1]+1,ys_[0],ys_[-1]+1;m=m[b0:b1,a0:a1];hh,ww=m.shape;QD[k]=[round(x_+a0,1),round(y_+b0,1),int(ww),int(hh),*_r]
        def camada(sem,ny,nx,lim,g):
            a=ruido_per(P,256,ny,nx,sem,3,.6);b=ruido_per(P,256,ny*2,nx*2,sem+3,2,.6);f=a*.6+b*.4;f=(f-f.min())/(f.max()-f.min());return np.clip((f-lim)*g,0,1)**1.2
        c1,c2=camada(3+k*9,2,30,.45,3.0),camada(41+k*9,2,44,.52,3.4);out=[]
        for f in range(q):
            ys=np.arange(hh);A=c1[(ys-f*8)%P][:,(np.arange(ww)+k*37)%256];B=c2[(ys-f*16)%P][:,(np.arange(ww)+k*53+90)%256];al=np.clip(A*.62+B*.70,0,.94)*m;out.append(rgba(np.dstack([232+A*0+B*16,241+B*10,242+B*10]),al))
        pecas[f'queda{k}']=np.hstack(out);quad[f'queda{k}']=q
quedas()
# ---- panos ----
PN=json.load(open(os.path.join(R,'panos.json')));px={}
for k,(fw,x0,y0,h) in PN['tipos'].items():
    im=cv2.imread(os.path.join(R,f'pano_{k}.png'),cv2.IMREAD_UNCHANGED);im=im[...,[2,1,0,3]].copy();b=im[...,:3].astype(np.float32);b=np.where(b<150,b*1.0,b*.94);im[...,:3]=b;e=2.4/PN['escala'];im=cv2.resize(im,(round(fw*2.4)*12,round(h*2.4)),interpolation=cv2.INTER_AREA);pecas['pano'+k]=im;quad['pano'+k]=12;px['pano'+k]=[x0,y0,fw,h]
# ---- folha ---- (testa larguras e fica com a menor área)
def monta(W):
    linhas=[];x=y=mh=0;pos={}
    for n in sorted(pecas,key=lambda n:-pecas[n].shape[0]):
        p=pecas[n];h=p.shape[0];fw=p.shape[1]//quad[n];c=min(quad[n],max(1,(W-x)//fw if (W-x)//fw>=quad[n] else W//fw));ln=math.ceil(quad[n]/c)
        if x+c*fw>W:x=0;y+=mh+2;mh=0
        q=np.zeros((ln*h,c*fw,4),np.uint8)
        for k in range(quad[n]):q[(k//c)*h:(k//c+1)*h,(k%c)*fw:(k%c+1)*fw]=p[:,k*fw:(k+1)*fw]
        pos[n]=[x,y,fw,h,quad[n],c];linhas.append((x,y,q));x+=c*fw+2;mh=max(mh,ln*h)
        if ln>1:x=0;y+=mh+2;mh=0
    return y+mh,linhas,pos
W=min(range(900,1500,20),key=lambda w:w*monta(w)[0]);_h,linhas,pos=monta(W);y,mh=_h,0
S=np.zeros((y+mh,W,4),np.uint8)
for x,y,p in linhas:S[y:y+p.shape[0],x:x+p.shape[1]]=p
cv2.imwrite(os.path.join(F,'cidade_fx.webp'),S[...,[2,1,0,3]],[cv2.IMWRITE_WEBP_QUALITY,90]);cv2.imwrite(__import__('tempfile').gettempdir()+'/fx.png',S[...,[2,1,0,3]])
VIVO=json.load(open(os.path.join(AQUI,'animados.json')));DA=json.load(open(os.path.join(R,'decor_px.json'))) if os.path.exists(os.path.join(R,'decor_px.json')) else {}
open(os.path.join(AQUI,'..','..','cidade-fx.js'),'w').write('// Gerado por assets/cidade/efeitos.py; não edite à mão. [x, y, largura, altura, quadros, por fileira]; panos: [x0, y0, largura, altura] e quedas: [x, y, largura, altura, x do pé, y do pé, largura no pé] em px do mundo.\nconst CITY_FX='+json.dumps(pos,separators=(',',':'))+',CITY_CLOTH='+json.dumps(px,separators=(',',':'))+',CITY_FALLS='+json.dumps(QD,separators=(',',':'))+'\n// Pontos da cidade viva, já conferidos contra a pintura (mapas.py): chamas, panos, ondulações e margens; peças altas dos espaços decorativos [x, y, largura, altura].\nconst CITY_LIVE='+json.dumps(VIVO,separators=(',',':'))+',CITY_DECOR_ART='+json.dumps(DA,separators=(',',':'))+'\n')
print(S.shape,os.path.getsize(os.path.join(F,'cidade_fx.webp'))//1024,'KB')

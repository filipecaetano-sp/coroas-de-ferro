# Etapas de obra do Mercado, da Ferraria e da Taverna: montadas com as próprias artes finais e com as peças pintadas de obra do
# acervo (alicerce, madeiramento, andaimes). Salão, Poço e Tenda são modelados (assets/arquitetura/blender/obras.py). Saída: assets/arquitetura/frames/work_<tipo>_<etapa>.png
import os
import numpy as np,cv2
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..');T=lambda n:cv2.imread(os.path.join(R,'out','textures',n+'.webp'),cv2.IMREAD_UNCHANGED).astype(np.float32)
W,H=360,340
def base():return np.zeros((H,W,4),np.float32)
def cola(d,im,x,y,w,cor=None,esp=False):
    """Cola im com o pé centrado em (x,y) e largura w."""
    h=round(im.shape[0]*w/im.shape[1]);q=cv2.resize(im,(round(w),h),interpolation=cv2.INTER_AREA if w<im.shape[1] else cv2.INTER_CUBIC);q=np.clip(q[:,::-1] if esp else q,0,255);x0,y0=round(x-w/2),round(y-h);X0,Y0,X1,Y1=max(0,x0),max(0,y0),min(W,x0+q.shape[1]),min(H,y0+h);q=q[Y0-y0:Y1-y0,X0-x0:X1-x0];a=q[...,3:]/255;b=d[Y0:Y1,X0:X1];ab=b[...,3:]/255;ao=a+ab*(1-a);b[...,:3]=np.where(ao>0,(q[...,:3]*a+b[...,:3]*ab*(1-a))/np.maximum(ao,1e-4),0);b[...,3:]=ao*255;return d
def corta(im,pts,dentro=False,semente=1,serra=5):
    """Apaga (ou conserva) um polígono, com borda serrilhada de telha ou alvenaria; pts em fração da imagem."""
    h,w=im.shape[:2];rg=np.random.default_rng(semente);P=[]
    for (a,b),(c,d) in zip(pts,pts[1:]+pts[:1]):
        n=max(1,int(np.hypot((c-a)*w,(d-b)*h)/9))
        for i in range(n):t=i/n;o=(serra if i%2 else 0)*rg.uniform(.4,1);l=np.hypot((c-a)*w,(d-b)*h) or 1;P.append([(a+(c-a)*t)*w-(d-b)*h/l*o,(b+(d-b)*t)*h+(c-a)*w/l*o])
    m=np.zeros((h,w),np.uint8);cv2.fillPoly(m,[np.array(P,np.int32)],255,cv2.LINE_AA);m=m[...,None]/255.;o=im.copy();o[...,3:]*=m if dentro else 1-m;return o
def grava(tipo,n,d):
    ys,xs=np.where(d[...,3]>12);y0=ys.min();q=d[max(0,y0-2):ys.max()+3,max(0,xs.min()-2):xs.max()+3];cv2.imwrite(os.path.join(R,'assets','arquitetura','frames',f'work_{tipo}_{n}.png'),np.clip(q,0,255).astype(np.uint8))
def peca(im,x0,y0,x1,y1):
    h,w=im.shape[:2];q=im[int(y0*h):int(y1*h),int(x0*w):int(x1*w)];ys,xs=np.where(q[...,3]>20);return q[ys.min():ys.max()+1,xs.min():xs.max()+1]
def ripado(im,quad,semente=1,cor=((24,34,46),(66,110,158))):
    """Troca um trecho do telhado (cumeeira esq., cumeeira dir., beiral dir., beiral esq.; em fração) por caibros e ripas à vista."""
    h,w=im.shape[:2];tw,th=260,200;rg=np.random.default_rng(semente);t=np.zeros((th,tw,3),np.float32);t[:]=cor[0];t+=rg.normal(0,3,(th,tw,1))
    def pau(x0,y0,x1,y1):
        c=np.array(cor[1],np.float32)*rg.uniform(.88,1.1);l=t[y0:y1,x0:x1];g=np.linspace(1.12,.68,(y1-y0) if x1-x0>y1-y0 else (x1-x0))[:,None];g=g[...,None] if x1-x0>y1-y0 else g.reshape(1,-1,1);l[:]=c*g*(1+rg.normal(0,.04,(l.shape[0],l.shape[1],1)))
    for x in range(8,tw,36):t[:,min(tw,x+9):min(tw,x+15)]*=.6;pau(x,0,min(tw,x+10),th)
    for y in range(6,th,27):t[min(th,y+9):min(th,y+13)]*=.62;pau(0,y,tw,min(th,y+9))
    q=np.array([[a*w,b*h] for a,b in quad],np.float32);M=cv2.getPerspectiveTransform(np.array([[0,0],[tw,0],[tw,th],[0,th]],np.float32),q);v=cv2.warpPerspective(t,M,(w,h),flags=cv2.INTER_LINEAR);m=corta(np.dstack([im[...,:3],np.full((h,w),255,np.float32)]),[tuple(p) for p in quad],True,semente,5)[...,3:]/255;m=m*(im[...,3:]/255);o=im.copy();o[...,:3]=o[...,:3]*(1-m)+v*m;return o
fun,mad,ped=T('stage_foundation'),T('stage_timber'),T('stage_stone');toras=peca(corta(mad,[(.05,.80),(.28,.795),(.43,.90),(.43,1.01),(.30,1.01),(.05,.90)],True,serra=0),0,.7,.5,1);blocos=peca(corta(ped,[(.25,.87),(.40,.77),(.55,.87),(.55,.96),(.41,1.01),(.25,.95)],True,serra=0),.2,.7,.6,1);escadinha=corta(mad,[(.60,.40),(.69,.40),(.80,.93),(.69,.95)],True,serra=0);escadinha=peca(escadinha,.5,.3,.85,1);andaime=peca(ped,.655,.06,1,.98);_b=andaime[...,:3];_s=(_b.max(2)-_b.min(2))/np.maximum(_b.max(2),1);andaime=andaime.copy();andaime[...,3]*=np.clip((cv2.GaussianBlur(_s,(0,0),1.2)-.30)*9,0,1)
C,PE=W/2,H-12
def alicerce(extra=()):
    d=cola(base(),fun,C,PE,322)
    for im,x,y,w in extra:cola(d,im,x,y,w)
    return d
for tipo,arte,mx,mw,my,quad in(('ferraria','era01_ferraria',C-14,284,-22,((.56,.075),(.80,.115),(.975,.40),(.70,.43))),('taverna','era01_taverna',C-10,290,-22,((.56,.07),(.80,.115),(.96,.385),(.68,.40)))):
    a=T(arte);grava(tipo,1,alicerce([(toras,C+88,PE-6,74),(blocos,C-108,PE-30,60)]));chao=corta(a,[(0,.60),(1,.60),(1,1),(0,1)],True,3,4);d=cola(base(),chao,C,PE,326);cola(d,mad,mx,PE+my,mw);cola(d,corta(a,[(0,.80),(1,.80),(1,1),(0,1)],True,4,0),C,PE,326);grava(tipo,2,d)
    d=cola(base(),ripado(a,quad,3),C,PE,326);cola(d,andaime,C+134,PE-20,70);cola(d,toras,C-20,PE+2,66);grava(tipo,3,d)
a=T('era01_mercado');grava('mercado',1,alicerce([(toras,C+88,PE-6,74),(blocos,C-108,PE-30,60)]));postes=corta(mad,[(0,.34),(.46,.34),(.46,.92),(0,.92)],True,serra=0);bancas=corta(a,[(-.02,.50),(.16,.56),(.24,.60),(.55,.62),(.62,.50),(1.02,.50),(1.02,1.02),(-.02,1.02)],True,2,3)
d=cola(base(),mad,C-52,PE-78,168);cola(d,mad,C+62,PE-66,168);cola(d,bancas,C,PE,330);cola(d,toras,C+8,PE+2,70);grava('mercado',2,d)
d=cola(base(),ripado(a,((.60,.22),(.955,.215),(.985,.44),(.635,.46)),5),C,PE,330);cola(d,escadinha,C+122,PE-14,44);cola(d,toras,C-34,PE+2,66);grava('mercado',3,d)

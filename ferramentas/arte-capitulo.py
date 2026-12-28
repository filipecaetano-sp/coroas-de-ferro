# Ilustração do capítulo X (a luz da Academia): cena do próprio jogo ao anoitecer, na moldura dos demais capítulos.
# Entrada: assets/narrativa/academia-vista.png (captura da cidade sem interface). Saída: assets/cacadas/frames/capitulo_12.webp
import pathlib,cv2,numpy as np
from PIL import Image
R=pathlib.Path(__file__).resolve().parent.parent/'assets'
v=cv2.imread(str(R/'narrativa/academia-vista.png'))
m=np.zeros(v.shape[:2],np.uint8);cv2.rectangle(m,(744,608),(812,664),255,-1);v=cv2.inpaint(v,m,7,cv2.INPAINT_TELEA)
x0,y0,w,h=420,292,620,491;c=v[y0:y0+h,x0:x0+w].astype(np.float32)/255
lum=c.mean(2,keepdims=True);noite=(c*.55+lum*.45)*np.array([.74,.5,.4],np.float32)*.8
yy,xx=np.mgrid[0:h,0:w].astype(np.float32);luz=np.zeros((h,w),np.float32)
for px,py,r,f in [(634,474,26,1.),(630,540,34,.8),(765,528,46,.75),(720,560,120,.6),(690,585,40,.45)]:luz+=f*np.exp(-(((xx-px+x0)/r)**2+((yy-py+y0)/(r*.8))**2))
luz=np.clip(luz,0,1.25)[...,None];quente=c*np.array([.5,.86,1.25],np.float32)*1.15+np.array([.02,.10,.17],np.float32)
im=noite*(1-np.clip(luz,0,1))+quente*np.clip(luz,0,1)
im*=1-.55*np.clip(((xx-w/2)/(w*.56))**2+((yy-h/2)/(h*.56))**2-.35,0,1)[...,None]
base=np.array(Image.open(R/'cacadas/frames/capitulo_10.webp').convert('RGBA')).astype(np.float32);H,W=base.shape[:2]
im=cv2.resize(np.clip(im,0,1),(W,int(h*W/w)),interpolation=cv2.INTER_AREA);y=(im.shape[0]-H)//2
im=(im[max(0,y):max(0,y)+H] if y>=0 else cv2.copyMakeBorder(im,-y,H-im.shape[0]+y,0,0,cv2.BORDER_REFLECT))[...,::-1]*255
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);d=np.sqrt(((xx-W/2+.5)/147)**2+((yy-H/2+.5)/110.5)**2);k=np.clip((1-d)*70+.5,0,1)[...,None]
# sombra da moldura sobre a pintura, como nas outras
im*=1-.5*np.clip((d-.9)/.1,0,1)[...,None]
base[...,:3]=base[...,:3]*(1-k)+im*k
Image.fromarray(np.clip(base,0,255).astype(np.uint8)).save(R/'cacadas/frames/capitulo_12.webp',quality=82,method=6)

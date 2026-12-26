# Arte das primeiras semanas do reino, montada só com pintura do próprio jogo:
#   salao_ruina  salão de madeira do castelo 1 e 2 na cidade: o mesmo desenho de throne_1, com os estandartes trocados por pano puído;
#   citadel_0    fortaleza abandonada no mapa do reino (castelo 1 a 3): o terraço do trono da etapa 0 da cidade, com esse salão em cima.
# O resultado vai para assets/cidade/frames, de onde pack.cjs copia tudo.
# Uso: python assets/fortaleza/ruina.py   (exige os ladrilhos cidade_e0_* de assets/cidade/etapas-ladrilhos.py)
import json,os
import numpy as np,cv2
AQUI=os.path.dirname(os.path.abspath(__file__));C=os.path.join(AQUI,'..','cidade','frames');OUT=os.path.join(AQUI,'frames')
def le(p):q=cv2.imread(p,cv2.IMREAD_UNCHANGED);assert q is not None,p;return q
# ---------- salão ----------
t=le(os.path.join(OUT,'throne_1.png')).astype(np.float32);b,g,r=[t[...,i] for i in range(3)];H,W=r.shape
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);K=W/336
# contorno dos três estandartes no desenho (px do original): o fundo é refeito e o pano puído entra por cima, com a barra desfiada
PANOS=[[(94,77),(134,77),(134,144),(125,135),(114,149),(103,135),(94,144)],[(57,134),(76,134),(76,182),(66,189),(57,182)],[(156,138),(175,139),(175,190),(165,196),(156,188)]]
zona=np.zeros((H,W),np.uint8)
for q in PANOS:cv2.fillPoly(zona,[(np.array(q)*K).round().astype(np.int32)],1)
cor=cv2.inpaint(np.clip(t[...,:3],0,255).astype(np.uint8),cv2.dilate(zona,np.ones((3,3),np.uint8)),4,cv2.INPAINT_TELEA).astype(np.float32);t[...,:3]=np.where(zona[...,None]>0,cor,t[...,:3])
rg=np.random.default_rng(4);tr=cv2.resize(rg.random((H//2,W//3)).astype(np.float32),(W,H))-.5;m=np.zeros((H,W),np.float32);pano=np.zeros((H,W,3),np.float32)
for n,q in enumerate(PANOS):
    q=np.array(q);x0,x1,y0,y1=q[:,0].min()*K,q[:,0].max()*K,q[:,1].min()*K,q[:,1].max()*K;fx=(xx-x0)/(x1-x0);fy=(yy-y0)/(y1-y0)
    barra=.80+.13*np.sin(fx*9+n*2)+np.repeat(rg.random((1,W)).astype(np.float32),H,0)*.10;d=(fx>=.03)&(fx<=.97)&(fy>=0)&(fy<barra)
    dobra=np.sin(fx*13+np.sin(fy*4+n)*1.1)*9+np.sin(fx*5+n)*5;l=112+dobra+tr*12-fy*22-14*(np.abs(fx-.5)*2)**4;l=np.where(fy<.05,l*.72,l)
    furo=((fx-.68)/.09)**2+((fy-.55-.1*n)/.05)**2<1;d&=~furo;m[d]=1;pano[d]=l[d][:,None]*np.array([.64,.84,1.0],np.float32)
k=cv2.GaussianBlur(m.astype(np.float32),(0,0),.8)[...,None];t[...,:3]=t[...,:3]*(1-k)+pano*k;sal=np.clip(t,0,255).astype(np.uint8);cv2.imwrite(os.path.join(C,'salao_ruina.webp'),sal,[cv2.IMWRITE_WEBP_QUALITY,92])
# ---------- fortaleza no mapa ----------
im=np.vstack([np.hstack([le(os.path.join(C,f'cidade_e0_{i}_{j}.webp') if os.path.exists(os.path.join(C,f'cidade_e0_{i}_{j}.webp')) else os.path.join(C,f'cidade_{i}_{j}.webp'))[...,:3] for j in range(5)]) for i in range(6)])
im=im[480:1420,1020:2180].astype(np.float32);h,w=im.shape[:2];yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
rd=lambda n,s,f:cv2.GaussianBlur((np.random.default_rng(s).random(n).astype(np.float32)-.5),(1,0) if 0 else (0,0),f)
n1=np.interp(np.arange(w),np.linspace(0,w,70),np.random.default_rng(7).random(70)-.5).astype(np.float32);n2=np.interp(np.arange(w),np.linspace(0,w,190),np.random.default_rng(8).random(190)-.5).astype(np.float32)
# contorno do terraço: dois lados de trás, colunas dos cantos e muros da frente cortados onde ainda são pedra
pol=np.array([(50,300),(92,268),(150,268),(300,186),(440,96),(560,34),(610,34),(690,70),(800,140),(900,196),(1046,268),(1080,256),(1116,300),(1122,470),(1040,520),(900,590),(738,668),(736,742),(444,742),(440,668),(300,600),(150,520),(56,478)],np.int32)
a=np.zeros((h,w),np.uint8);cv2.fillPoly(a,[pol],255);a=a.astype(np.float32)/255
base=np.interp(np.arange(w),[50,440,444,736,740,1122],[478,672,742,742,672,470]).astype(np.float32)+(n1*46+n2*20)
a*=np.clip((base[None]-yy)/3,0,1);a=cv2.GaussianBlur(a,(0,0),1.1)
# os muros escurecem e ganham mato junto ao chão, para assentar na grama do mapa
f=np.clip((yy-(base[None]-70))/70,0,1)[...,None];im=im*(1-f*.18)+np.array([44,86,72],np.float32)*f*.18
px=np.dstack([im,a*255])
s=sal.astype(np.float32);L=470;s=cv2.resize(s,(L,round(H*L/W)),interpolation=cv2.INTER_CUBIC);s=np.clip(s,0,255);sh,sw=s.shape[:2];x0,y0=590-L//2+6,430-sh
som=np.zeros((h,w),np.float32);cv2.ellipse(som,(600,404),(238,74),0,0,360,1,-1);som=cv2.GaussianBlur(som,(0,0),18)*.42;px[...,:3]*=(1-som)[...,None]
k=s[...,3:]/255;q=px[y0:y0+sh,x0:x0+sw];q[...,:3]=q[...,:3]*(1-k)+s[...,:3]*k;q[...,3]=np.maximum(q[...,3],s[...,3])
# entulho e tábuas do acervo de demolição junto ao muro
for nome,cx,cy,lg,esp in (('workfx_rubble_stone',210,560,170,0),('workfx_rubble_wood',930,585,170,1),('workfx_rubble_stone',820,650,130,1),('workfx_rubble_stone',395,690,120,0)):
    e=le(os.path.join(AQUI,'..','demolicao','sprites',nome+'.png')).astype(np.float32);e=cv2.resize(e,(lg,round(e.shape[0]*lg/e.shape[1])),interpolation=cv2.INTER_AREA)
    if esp:e=e[:,::-1]
    y1,x1=cy-e.shape[0]//2,cx-lg//2;k=e[...,3:]/255;q=px[y1:y1+e.shape[0],x1:x1+lg];q[...,:3]=q[...,:3]*(1-k)+e[...,:3]*np.array([.92,1.0,1.06])*k;q[...,3]=np.maximum(q[...,3],e[...,3])
al=px[...,3]>8;ys,xs=np.where(al);px=px[ys.min():ys.max()+1,xs.min():xs.max()+1];esc=502/px.shape[1];pm=px.copy();pm[...,:3]*=px[...,3:]/255;pm=cv2.resize(pm,(502,round(px.shape[0]*esc)),interpolation=cv2.INTER_AREA);A=np.maximum(pm[...,3:],1)/255;pm[...,:3]/=A
pm=np.clip(pm,0,255).astype(np.uint8);cv2.imwrite(os.path.join(C,'citadel_0.webp'),pm,[cv2.IMWRITE_WEBP_QUALITY,90]);print(sal.shape,pm.shape)

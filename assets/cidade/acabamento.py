# Junta as faixas pintadas, dá o acabamento e recorta os ladrilhos do jogo (frames/).
import json,os,sys
import numpy as np,cv2
AQUI=os.path.dirname(os.path.abspath(__file__));R=os.path.join(AQUI,'render');F=os.path.join(AQUI,'frames');os.makedirs(F,exist_ok=True)
P=json.load(open(os.path.join(AQUI,'plano.json')));x,y,w,h=P['quadro'];COLS,ROWS=5,6;ESC=1.5
if len(sys.argv)>1:im=cv2.imread(sys.argv[1])
else:
    m=json.load(open(os.path.join(R,'faixas.json')));e=m['escala'];im=np.zeros((round(h*e),round(w*e),3),np.uint8)
    for i in range(m['n']):
        f=cv2.imread(os.path.join(R,f'faixa_{i:02d}.png'));s=round(m['folga']*e);y0=round(i*m['altura']*e);y1=im.shape[0] if i==m['n']-1 else round((i+1)*m['altura']*e);im[y0:y1]=f[s:s+y1-y0]
W,H=round(w*ESC),round(h*ESC)
if im.shape[1]!=W or im.shape[0]!=H:im=cv2.resize(im,(W,H),interpolation=cv2.INTER_CUBIC)
# acabamento de pintura: contraste local, sombras levemente frias, luzes quentes e nitidez discreta
lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB);L=lab[...,0];g=cv2.GaussianBlur(cv2.resize(L,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),(0,0),9);g=cv2.resize(g,(W,H));L=cv2.addWeighted(L,1.18,g,-.18,0);lab[...,0]=cv2.LUT(L,np.clip(np.array([i if i<140 else 140+(i-140)*.74 for i in range(256)]),0,255).astype(np.uint8));im=cv2.cvtColor(lab,cv2.COLOR_LAB2BGR)
t=np.arange(256)/255.;b=np.clip(255*(t+.022*(1-t)**2-.028*t*t),0,255).astype(np.uint8);r=np.clip(255*(t-.012*(1-t)**2+.018*t*t*(1-t)*4),0,255).astype(np.uint8);im=cv2.merge([cv2.LUT(im[...,0],b),im[...,1],cv2.LUT(im[...,2],r)])
im=cv2.addWeighted(im,1.22,cv2.GaussianBlur(im,(0,0),1.0),-.22,0)
# vãos e recessos: nenhum buraco negro; o fundo dos arcos vira pedra escura com variação
g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY);k_=cv2.GaussianBlur(np.clip((30-g.astype(np.float32))/20,0,1),(0,0),.8)[...,None];ru=cv2.resize(np.random.default_rng(1).random((H//9,W//9)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)[...,None];im=np.clip(im.astype(np.float32)*(1-k_*.75)+np.array([37,40,41],np.float32)*(.72+.56*ru)*k_*.75,0,255).astype(np.uint8)
# tapete do rei: vermelho mais fundo, só no tecido
xa,xb,ya,yb=[round(v*ESC) for v in (-48-46-x,-48+46-x,-760-y,-100-y)];p_=im[ya:yb,xa:xb].astype(np.float32);k_=np.clip((p_[...,2]/np.maximum(p_[...,1],1)-1.45)*3,0,1)*np.clip((p_[...,2]-60)/40,0,1);k_=cv2.GaussianBlur(k_,(0,0),.8)[...,None];p_=p_*(1-k_)+p_*np.array([.62,.58,.74],np.float32)*k_;im[ya:yb,xa:xb]=np.clip(p_,0,255).astype(np.uint8)
# Cachoeiras: leito irregular em fios que se abrem em volta das pedras, água translúcida, crista no alto e pedra molhada.
# A mesma máscara vai para o jogo (render/queda_N.png), onde o véu corre por cima desta base parada.
Sm=cv2.resize(np.load(os.path.join(R,'S.npy')),(W,H),interpolation=cv2.INTER_NEAREST);quedas=[]
def ruido2(rg,hh,ww,gy,gx):return np.clip(cv2.resize(rg.random((max(3,gy),max(3,gx))).astype(np.float32),(ww,hh),interpolation=cv2.INTER_CUBIC),0,1)
def cachoeira(u,v,larg,topo,pe,semente,ilhas,degraus):
    rg=np.random.default_rng(semente);X0=(32*(u-v)-x)*ESC;Yt=(20*(u+v)-topo-y)*ESC;Yb=(20*(u+v)-pe-y)*ESC;lw=larg*32*ESC;hh=int(Yb-Yt);ww=int(lw*1.7)+60;yy,xx=np.mgrid[0:hh,0:ww].astype(np.float32);t=yy/hh;cx=ww/2
    # eixo serpenteia nos degraus; a largura cresce a cada batida na rocha
    eixo=np.zeros(hh,np.float32);lar=np.ones(hh,np.float32)*.62;q=0
    for d,dx,dl in degraus:m=1/(1+np.exp(-(t[:,0]-d)*60));eixo+=m*dx*lw;lar+=m*dl
    eixo+=cv2.GaussianBlur((ruido2(rg,hh,1,9,3)-.5),(1,31),0)[:,0]*lw*.10;b1=cv2.GaussianBlur(ruido2(rg,hh,1,26,3),(1,9),0)[:,0]-.5;b2=cv2.GaussianBlur(ruido2(rg,hh,1,26,3),(1,9),0)[:,0]-.5
    X=xx-cx-eixo[:,None];me=lw/2*lar[:,None];e=np.clip((X+me*(1+.42*b1[:,None]))/7,0,1)*np.clip((me*(1+.42*b2[:,None])-X)/7,0,1)
    fios=.55*ruido2(rg,hh,ww,5,ww//11)+.45*ruido2(rg,hh,ww,14,ww//5);c=np.abs(X)/np.maximum(me,1);al=e*np.clip(1.34-.55*c-(1-fios)*.85+.22,0,1)
    for ix,iy,ir,ic in ilhas:   # pedras que dividem o véu
        dx=(X/(lw*ir));dy=(t-iy)/ic;al*=np.clip((np.hypot(dx,np.where(dy<0,dy*2.6,dy*.8))-.75)*2.6,0,1)
    al*=np.clip((t-.012-(ruido2(rg,1,ww,1,max(3,ww//9))-.35)*.05)*24,0,1);al=np.clip(al,0,1)
    ya,xa=int(Yt),int(X0-cx);Y0,Y1,XA,XB=max(0,ya),min(H,ya+hh),max(0,xa),min(W,xa+ww);fr=np.zeros((hh,ww),np.float32);sl=(slice(Y0-ya,Y1-ya),slice(XA-xa,XB-xa));fr[sl]=(Sm[Y0:Y1,XA:XB]<u+v+.55)|(t[sl]<.12);fr=cv2.GaussianBlur(fr,(0,0),1.1);al*=fr
    # pedra molhada em volta
    molh=cv2.GaussianBlur((al>.15).astype(np.float32),(0,0),9)*fr;p=im[Y0:Y1,XA:XB].astype(np.float32);p*=1-.48*molh[sl][...,None];
    br=np.clip((fios-.38)*2.1,0,1)*(.55+.45*np.clip(1-c,0,1));
    for n_,(d,dx,dl) in enumerate(degraus):of=(ruido2(rg,1,ww,1,max(3,ww//16))-.5)*.16;ft=np.clip((ruido2(rg,1,ww,1,max(3,ww//12))-.30)*2.4,0,1);br=np.maximum(br,np.exp(-((t-d-.02-of)/(.016+.012*ft))**2)*.72*ft)
    br=np.maximum(br,np.clip((t-.88)*6,0,1)*.7);cor=np.array([150,138,104],np.float32)*(1-br[...,None])+np.array([244,240,228],np.float32)*br[...,None];cor*=(.80+.24*np.clip(1-t*1.2,0,1))[...,None]
    m=(al*(.62+.36*br))[sl][...,None];im[Y0:Y1,XA:XB]=np.clip(p*(1-m)+cor[sl]*m,0,255).astype(np.uint8)
    # espuma presa ao pé, desfeita na lagoa
    ew,eh=int(lw*lar[-1]*1.5)+40,int(34*ESC);n=ruido2(rg,eh,ew,eh//5,ew//7)*.6+ruido2(rg,eh,ew,eh//2,ew//3)*.4;yy,xx=np.mgrid[0:eh,0:ew].astype(np.float32);r_=np.hypot((xx-ew/2)/(ew/2),(yy-eh*.42)/(eh*.55));es=np.clip((1.02-r_)*1.7-(1-n)*.85,0,1)*.88;Xp=X0+eixo[-1];ye,xe=int(Yb-eh*.42),int(Xp-ew/2);Y0,Y1,XA,XB=max(0,ye),min(H,ye+eh),max(0,xe),min(W,xe+ew);es=es[Y0-ye:Y1-ye,XA-xe:XB-xe]*cv2.GaussianBlur(((Sm[Y0:Y1,XA:XB]<u+v+2.2)).astype(np.float32),(0,0),1);p=im[Y0:Y1,XA:XB].astype(np.float32);im[Y0:Y1,XA:XB]=np.clip(p*(1-es[...,None])+np.array([240,238,224],np.float32)*es[...,None],0,255).astype(np.uint8)
    cv2.imwrite(os.path.join(R,f'queda_{len(quedas)}.png'),cv2.resize((al*255).astype(np.uint8),(round(ww/ESC),round(hh/ESC)),interpolation=cv2.INTER_AREA));quedas.append([round(float(q_),1) for q_ in (xa/ESC+x,ya/ESC+y,ww/ESC,hh/ESC,Xp/ESC+x,Yb/ESC+y,lw*lar[-1]/ESC)])
for q in ((-4.5,-23.0,2.7,360,97,3,((-.20,.47,.12,.09),(.20,.70,.10,.07)),((.22,-.05,.14),(.50,.05,.16),(.80,.0,.12))),
          (-1.9,-23.1,1.0,366,97,5,(),((.30,.16,.05),(.62,-.14,.20))),
          (-9.0,-21.3,1.05,290,97,11,(),((.28,-.12,.06),(.58,.10,.16)))):cachoeira(*q)
json.dump(quedas,open(os.path.join(R,'quedas.json'),'w'))
# peças altas dos espaços decorativos: mesma curva de tons
DJ=json.load(open(os.path.join(AQUI,'decor.json')));px={}
for k,(x0_,y0_,x1_,y1_,e_) in DJ.items():
    q=cv2.imread(os.path.join(R,f'decor_{k}.png'),cv2.IMREAD_UNCHANGED);lab=cv2.cvtColor(q[...,:3],cv2.COLOR_BGR2LAB);lab[...,0]=cv2.LUT(lab[...,0],np.clip(np.array([i if i<140 else 140+(i-140)*.74 for i in range(256)]),0,255).astype(np.uint8));c=cv2.cvtColor(lab,cv2.COLOR_LAB2BGR);c=cv2.merge([cv2.LUT(c[...,0],b),c[...,1],cv2.LUT(c[...,2],r)]);c=cv2.addWeighted(c,1.2,cv2.GaussianBlur(c,(0,0),1.0),-.2,0);a=q[...,3];a=np.where(a<10,0,a).astype(np.uint8);ys,xs=np.where(a>0);Y0,Y1,XA,XB=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    cv2.imwrite(os.path.join(F,f'decor_{k}.webp'),np.dstack([c,a])[Y0:Y1,XA:XB],[cv2.IMWRITE_WEBP_QUALITY,88]);px[k]=[round(x0_+XA/e_,1),round(y0_+Y0/e_,1),round((XB-XA)/e_,1),round((Y1-Y0)/e_,1)]
json.dump(px,open(os.path.join(R,'decor_px.json'),'w'))
tw,th=w*ESC/COLS,h*ESC/ROWS
for r_ in range(ROWS):
    for c in range(COLS):cv2.imwrite(os.path.join(F,f'cidade_{r_}_{c}.webp'),im[round(r_*th):round((r_+1)*th),round(c*tw):round((c+1)*tw)],[cv2.IMWRITE_WEBP_QUALITY,84])
cv2.imwrite(os.path.join(F,'cidade_geral.webp'),cv2.resize(im,(COLS*110,ROWS*102),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,72])
print(im.shape,sum(os.path.getsize(os.path.join(F,f)) for f in os.listdir(F))//1024,'KB')

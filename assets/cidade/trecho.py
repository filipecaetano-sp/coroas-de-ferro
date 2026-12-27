# Repinta só um trecho da cidade pronta: troca um recorte da pintura crua, refaz o acabamento e regrava apenas os ladrilhos tocados.
# O recorte sai de cenario.py com limites próprios (SAIDA_CIDADE=<pasta>/nova python cenario.py 1.5 <amostras> x0 y0 x1 y1).
# Uso: python assets/cidade/trecho.py <recorte.png> <x0> <y0> <pasta de saída> [previa.jpg]
# Regrava também render/faixa_NN.png (a pintura crua de referência) e deixa <pasta>/pintura.png para etapas-ladrilhos.py.
import importlib.util,json,os,sys
import numpy as np,cv2
AQUI=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,AQUI);R=os.path.join(AQUI,'render')
sp=importlib.util.spec_from_file_location('etapas_l',os.path.join(AQUI,'etapas-ladrilhos.py'))
rec,x0,y0,SAI=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),sys.argv[4]
sys.argv=['etapas-ladrilhos.py',SAI];E=importlib.util.module_from_spec(sp);sp.loader.exec_module(E)
W,H,ESC,X,Y=E.W,E.H,E.ESC,E.X,E.Y
m=json.load(open(os.path.join(R,'faixas.json')));e=m['escala'];s=round(m['folga']*e)
corte=lambda i:(round(i*m['altura']*e),H if i==m['n']-1 else round((i+1)*m['altura']*e))
faixas=[cv2.imread(os.path.join(R,f'faixa_{i:02d}.png')) for i in range(m['n'])];velha=np.zeros((H,W,3),np.uint8)
for i,f in enumerate(faixas):a,b=corte(i);velha[a:b]=f[s:s+b-a]
n=cv2.imread(rec);h,w=n.shape[:2];xa,ya=round((x0-X)*ESC),round((y0-Y)*ESC);nova=velha.copy()
# Junta com a borda esmaecida: o ruído do traçado de raios muda de um render para o outro.
r=np.zeros((h,w),np.float32);r[24:-24,24:-24]=1;r=cv2.GaussianBlur(r,(0,0),8)[...,None];nova[ya:ya+h,xa:xa+w]=np.clip(n*r+velha[ya:ya+h,xa:xa+w]*(1-r)+.5,0,255).astype(np.uint8)
d=np.abs(cv2.GaussianBlur(nova,(0,0),2.2).astype(np.float32)-cv2.GaussianBlur(velha,(0,0),2.2).astype(np.float32)).max(-1);k=(d>9).astype(np.uint8)
k=cv2.morphologyEx(k,cv2.MORPH_OPEN,np.ones((5,5),np.uint8));k=cv2.dilate(k,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)));k=cv2.GaussianBlur(k.astype(np.float32),(0,0),6)
nova=np.where(k[...,None]>0,nova,velha)
def tapete(im):
    """Mesmo vermelho fundo que acabamento.py dá ao tapete do rei."""
    a,b,c,f=[round(v*ESC) for v in (-94-X,-2-X,-760-Y,-100-Y)];p=im[c:f,a:b].astype(np.float32);t=np.clip((p[...,2]/np.maximum(p[...,1],1)-1.45)*3,0,1)*np.clip((p[...,2]-60)/40,0,1);t=cv2.GaussianBlur(t,(0,0),1.2)[...,None]
    return a,b,c,f,t
pronta=np.vstack([np.hstack([cv2.imread(os.path.join(E.F,f'cidade_{l}_{c}.webp')) for c in range(E.COLS)]) for l in range(E.ROWS)]).astype(np.float32)
v=E.acaba(nova);q=E.acaba(velha)
# Retoques que a cidade pronta ganhou depois da pintura (tapete mais fundo): leva a razão medida no tecido antigo ao novo.
a,b,c,f,t=tapete(velha);tn=tapete(nova)[4];g=np.ones(3,np.float32);sel=t[...,0]>.8
if sel.any():g=pronta[c:f,a:b][sel].mean(0)/np.maximum(q[c:f,a:b][sel].mean(0),1)
v[c:f,a:b]*=1-tn+tn*g
final=pronta*(1-k[...,None])+v*k[...,None];n_=0
for l in range(E.ROWS):
    for c_ in range(E.COLS):
        sl=(slice(E.BY[l],E.BY[l+1]),slice(E.BX[c_],E.BX[c_+1]))
        if k[sl].max()<.05:continue
        cv2.imwrite(os.path.join(E.F,f'cidade_{l}_{c_}.webp'),np.clip(final[sl]+.5,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,84]);n_+=1
geral=cv2.imread(os.path.join(E.F,'cidade_geral.webp')).astype(np.float32);kg=cv2.resize(k,(geral.shape[1],geral.shape[0]),interpolation=cv2.INTER_AREA)[...,None]
cv2.imwrite(os.path.join(E.F,'cidade_geral.webp'),np.clip(geral*(1-kg)+cv2.resize(final,(geral.shape[1],geral.shape[0]),interpolation=cv2.INTER_AREA)*kg,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,72])
for i,fx in enumerate(faixas):
    # Guarda o trecho novo também na folga entre faixas.
    a_,b_=corte(i);topo=a_-s;l0,l1=max(0,topo),min(H,topo+fx.shape[0]);fx[l0-topo:l1-topo]=nova[l0:l1];cv2.imwrite(os.path.join(R,f'faixa_{i:02d}.png'),fx)
os.makedirs(SAI,exist_ok=True);cv2.imwrite(os.path.join(SAI,'pintura.png'),nova);print(n_,'ladrilhos regravados; área mudada %.1f%%; tapete x'%(100*(k>.5).mean()),g.round(2))
if len(sys.argv)>2:pass
cv2.imwrite(os.path.join(SAI,'trecho.jpg'),np.hstack([np.clip(z[ya:ya+h,xa:xa+w],0,255).astype(np.uint8) for z in (pronta,final)]),[cv2.IMWRITE_JPEG_QUALITY,88])

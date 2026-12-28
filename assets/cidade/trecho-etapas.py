# Leva às etapas da reconstrução um trecho já trocado na cidade pronta por trecho.py: mistura o recorte da etapa à cidade pronta pela
# mesma máscara de etapas-ladrilhos.py e regrava só os ladrilhos tocados. Rodar depois de trecho.py, com a mesma pasta de saída.
# O recorte sai de cenario.py com ETAPA=0 ou 1. A etapa 2 (só o tapete muda) recebe o próprio trecho da cidade pronta.
# Uso: python assets/cidade/trecho-etapas.py <pasta com pintura.png> <etapa> <recorte.png> <x0> <y0>
import importlib.util,os,sys
import numpy as np,cv2
AQUI=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,AQUI)
SAI,k,rec,x0,y0=sys.argv[1],int(sys.argv[2]),sys.argv[3],float(sys.argv[4]),float(sys.argv[5])
sp=importlib.util.spec_from_file_location('etapas_l',os.path.join(AQUI,'etapas-ladrilhos.py'));sys.argv=['etapas-ladrilhos.py',SAI];E=importlib.util.module_from_spec(sp);sp.loader.exec_module(E)
W,H,ESC=E.W,E.H,E.ESC;crua=cv2.imread(os.path.join(SAI,'pintura.png'))
def ler(pre,l,c):
    nome=os.path.join(E.F,f'cidade_{pre}{l}_{c}.webp');return cv2.imread(nome) if os.path.exists(nome) else None
def mosaico(pre):
    return np.vstack([np.hstack([(lambda a:a if a is not None else ler('',l,c))(ler(pre,l,c)) for c in range(E.COLS)]) for l in range(E.ROWS)]).astype(np.float32)
pronta=mosaico('');velha=mosaico(f'e{k}_');r=cv2.imread(rec);h,w=r.shape[:2];xa,ya=round((x0-E.X)*ESC),round((y0-E.Y)*ESC)
peso=np.zeros((h,w),np.float32);peso[24:-24,24:-24]=1;peso=cv2.GaussianBlur(peso,(0,0),8);P=np.zeros((H,W),np.float32);P[ya:ya+h,xa:xa+w]=peso
if k<2:
    a=crua.copy();a[ya:ya+h,xa:xa+w]=np.clip(r*peso[...,None]+crua[ya:ya+h,xa:xa+w]*(1-peso[...,None])+.5,0,255).astype(np.uint8)
    d=np.abs(cv2.GaussianBlur(a,(0,0),2.2).astype(np.float32)-cv2.GaussianBlur(crua,(0,0),2.2).astype(np.float32)).max(-1);m=(d>9).astype(np.uint8)
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8));m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(25,25)));m=cv2.GaussianBlur(m.astype(np.float32),(0,0),6)[...,None]
    nova=pronta*(1-m)+E.acaba(a)*m
else:nova=pronta
final=velha*(1-P[...,None])+nova*P[...,None];n=0
for l in range(E.ROWS):
    for c in range(E.COLS):
        sl=(slice(E.BY[l],E.BY[l+1]),slice(E.BX[c],E.BX[c+1]));nome=os.path.join(E.F,f'cidade_e{k}_{l}_{c}.webp')
        # Sem ladrilho próprio, a etapa usa o da cidade pronta: só ganha arquivo se de fato diferir dela.
        if P[sl].max()<.05 or not os.path.exists(nome) and np.abs(final[sl]-pronta[sl]).max()<24:continue
        cv2.imwrite(nome,np.clip(final[sl]+.5,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,E.Q]);n+=1
g=os.path.join(E.F,f'cidade_e{k}_geral.webp');geral=cv2.imread(g).astype(np.float32);t=(geral.shape[1],geral.shape[0]);pg=cv2.resize(P,t,interpolation=cv2.INTER_AREA)[...,None]
cv2.imwrite(g,np.clip(geral*(1-pg)+cv2.resize(final,t,interpolation=cv2.INTER_AREA)*pg,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,72])
cv2.imwrite(os.path.join(SAI,f'trecho_e{k}.jpg'),np.clip(final[ya:ya+h,xa:xa+w],0,255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,88]);print('etapa',k,n,'ladrilhos regravados')

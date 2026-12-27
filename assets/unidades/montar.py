# Recorta, reduz, limpa as bordas e grava as folhas WebP + unidades.json a partir dos PNG de render.py.
# Uso: python montar.py DIR_DOS_RENDERS [folha_acao ...]
import json,os,sys,glob,math
import numpy as np
from PIL import Image,ImageFilter
AQUI=os.path.dirname(os.path.abspath(__file__));FR=os.path.join(AQUI,'frames')

def reduzir(a,s):
    """Média por área em alfa pré-multiplicado (sem halo)."""
    h,w,_=a.shape
    pm=a[...,:3]*a[...,3:]
    def red(x):return x.reshape(h//s,s,w//s,s,-1).mean(axis=(1,3))
    al=red(a[...,3:]);rgb=red(pm)/np.maximum(al,1e-5)
    return np.concatenate([rgb,al],axis=2)

def acabar(cel):
    a=cel[...,3];a=np.clip((a-.04)/.93,0,1)
    rgb=cel[...,:3]
    im=Image.fromarray((np.clip(rgb,0,1)*255+.5).astype(np.uint8),'RGB')
    im=im.filter(ImageFilter.UnsharpMask(radius=.8,percent=55,threshold=1))
    rgb=np.asarray(im).astype(np.float32)/255
    # contraste suave e leve ganho para ler sobre grama verde-oliva
    rgb=np.clip((rgb-.42)*1.07+.44,0,1)
    # borda: um fio um pouco mais escuro por dentro do recorte (separa do chão sem contorno desenhado)
    av=Image.fromarray((a*255).astype(np.uint8)).filter(ImageFilter.MinFilter(3))
    borda=np.clip(a-np.asarray(av).astype(np.float32)/255,0,1)
    rgb=rgb*(1-.28*borda[...,None])
    rgb[a<=0]=0
    return np.dstack([(rgb*255+.5).astype(np.uint8),(a*255+.5).astype(np.uint8)])

def montar(nome,dirr):
    m=json.load(open(os.path.join(dirr,nome+'.json')));s=m['sup']
    if 'partes' in m:
        a=np.concatenate([reduzir(np.asarray(Image.open(os.path.join(dirr,'%s.p%d.png'%(nome,i))).convert('RGBA')).astype(np.float32)/255,s) for i in range(m['partes'])],axis=0)
    else:
        a=reduzir(np.asarray(Image.open(os.path.join(dirr,nome+'.png')).convert('RGBA')).astype(np.float32)/255,s)
    cw,ch,nq,nd=m['cw'],m['ch'],m['quadros'],len(m['dirs'])
    cel=[[a[l*ch:(l+1)*ch,q*cw:(q+1)*cw] for q in range(nq)] for l in range(nd)]
    uni=np.zeros((ch,cw),bool)
    for l in cel:
        for c in l:uni|=c[...,3]>.06
    ys,xs=np.nonzero(uni)
    estouro=xs.min()==0 or ys.min()==0 or xs.max()==cw-1 or ys.max()==ch-1
    x0,x1=max(0,xs.min()-1),min(cw,xs.max()+2);y0,y1=max(0,ys.min()-1),min(ch,ys.max()+2)
    w,h=int(x1-x0),int(y1-y0)
    out=Image.new('RGBA',(w*nq,h*nd))
    for l in range(nd):
        for q in range(nq):
            out.paste(Image.fromarray(acabar(cel[l][q][y0:y1,x0:x1]),'RGBA'),(q*w,l*h))
    folha,acao=nome.rsplit('_',1)
    arq='uni_%s_%s.webp'%(folha,acao)
    grande=w>=100                                   # folhas grandes pesam: compressão um pouco maior
    out.save(os.path.join(FR,arq),quality=70 if grande else 82,alpha_quality=60 if grande else 85,method=6)
    info=dict(arquivo='frames/'+arq,celula=[w,h],ancora=[int(m['ax']-x0),int(m['ay']-y0)],
              direcoes=['d%d'%d for d in m['dirs']],quadros=nq,ms=m['ms'])
    if m.get('escala',1)!=1:info['escala']=m['escala']
    if acao in ('andar','galope','carregar','passo') and m['passo']:info['passo']=m['passo']
    print(nome,info['celula'],info['ancora'],os.path.getsize(os.path.join(FR,arq))//1024,'KB','ESTOURO DA JANELA' if estouro else '')
    return folha,acao,info

if __name__=='__main__':
    os.makedirs(FR,exist_ok=True);dirr=sys.argv[1]
    nomes=sys.argv[2:] or sorted(os.path.basename(p)[:-5] for p in glob.glob(os.path.join(dirr,'*.json')))
    pj=os.path.join(AQUI,'unidades.json')
    j=json.load(open(pj)) if os.path.exists(pj) else {}
    j.setdefault('direcoesTela','d0 leste, depois horário na tela: d1 (2,1), d2 baixo, d3, d4 oeste, d5, d6 cima, d7 (2,-1)')
    j.setdefault('pxPorMetro',36.4);F=j.setdefault('folhas',{})
    for n in nomes:
        if not os.path.exists(os.path.join(dirr,n+'.json')):continue
        fo,ac,info=montar(n,dirr);F.setdefault(fo,{})[ac]=info
    json.dump(j,open(pj,'w'),ensure_ascii=False,indent=1)

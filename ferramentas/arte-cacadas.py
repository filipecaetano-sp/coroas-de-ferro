#!/usr/bin/env python3
# Prepara a arte do pacote "As caçadas do vale" (0.67.0): recorta ao conteúdo, corrige o que veio com defeito e reduz ao tamanho
# de uso. Uso: python3 -I ferramentas/arte-cacadas.py <pasta do pacote extraído>. Grava em assets/cacadas/frames e escreve a
# tabela de poses de cacada-arte.js (trecho entre as marcas POSES). Exige numpy, scipy e Pillow.
import sys,os,re,glob,json
import numpy as np
from PIL import Image
from scipy import ndimage
P=sys.argv[1].rstrip('/')+'/';R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';D=R+'assets/cacadas/frames/'
os.makedirs(D,exist_ok=True)
abre=lambda n:Image.open(P+n).convert('RGBA')
def justa(im,folga=2):
    a=np.array(im)[...,3];ys,xs=np.where(a>10);x0,y0=max(0,xs.min()-folga),max(0,ys.min()-folga);return im.crop((x0,y0,min(im.width,xs.max()+1+folga),min(im.height,ys.max()+1+folga)))
def cabe(im,w,h):
    k=min(1,w/im.width,h/im.height);return im if k==1 else im.resize((max(1,round(im.width*k)),max(1,round(im.height*k))),Image.LANCZOS)
def quadro(im,l):
    q=Image.new('RGBA',(l,l),(0,0,0,0));q.alpha_composite(im,((l-im.width)//2,(l-im.height)//2));return q
def grava(im,n,q=80):im.save(D+n+'.webp',quality=q,alpha_quality=92,method=6);return os.path.getsize(D+n+'.webp')
def medalha(im):
    # a fita vinha solta acima do aro: desce até encostar na argola
    a=np.array(im);m=a[...,3]>24;lab,k=ndimage.label(m,np.ones((3,3)))
    if k<2:return im
    tam=ndimage.sum(m,lab,range(1,k+1));aro=np.argmax(tam)+1;fita=np.zeros_like(a);sel=ndimage.binary_dilation(lab!=aro,iterations=2)&(np.arange(a.shape[0])[:,None]<np.where(lab==aro)[0].min()+2);fita[sel&(lab!=aro)]=a[sel&(lab!=aro)]
    vao=np.where(lab==aro)[0].min()-np.where((lab!=aro)&m)[0].max();base=a.copy();base[lab!=aro]=0;d=vao+7
    q=Image.new('RGBA',im.size,(0,0,0,0));q.alpha_composite(Image.fromarray(np.roll(fita,d,0)));q.alpha_composite(Image.fromarray(base));return q
def retrato(im,l=352):
    # enquadra como os retratos antigos: quadrado, busto até as bordas, sem os cantos arredondados do recorte
    a=np.array(im)[...,3];ys,xs=np.where(a>40);w=xs.max()-xs.min();h=ys.max()-ys.min();lado=int(max(w*.9,h*.985));cx=(xs.min()+xs.max())//2;b=ys.max()-int(.015*h)
    q=Image.new('RGBA',(lado,lado),(0,0,0,0));q.paste(im.crop((cx-lado//2,b-lado,cx-lado//2+lado,b)),(0,0));return q.resize((l,l),Image.LANCZOS)
# Tamanho do corpo em cada pose: o pacote ajustou todas à mesma largura, então o golpe encolhia o personagem.
CORPO={'orc_batedor':(1,1.1,1.12),'orc_guerreiro':(1,1.02,1.42),'orc_arqueiro':(1,.98,1.18),'orc_ogro':(1,1.08,1.34),'orc_chefe':(1,1,1.42),'fera_lobo':(1,1.1,1.26),'gigante':(1,1.08,1.24),'rei_orc':(1,1.2,1.3)}
poses={};total=0;n=0
for n0,es in CORPO.items():
    poses[n0]=[];base=None
    for k,e in enumerate(es):
        im=justa(abre(f'png/{n0}.webp' if k==0 else f'animacao/{n0}_{k}.webp'),1);esc=.9*e;im=im.resize((round(im.width*esc),round(im.height*esc)),Image.LANCZOS)
        a=np.array(im)[...,3];pe=np.where(a[int(im.height*.88):]>60)[1];base=base or im.width
        # [largura em relação ao repouso, centro dos pés, altura em relação ao repouso]
        poses[n0].append([round(im.width/base,3),round(float((pe.min()+pe.max())/2/im.width),3)]);total+=grava(im,n0+(f'_{k}' if k else ''),82);n+=1
for f in sorted(glob.glob(P+'png/*.webp')):
    k=os.path.basename(f)[:-5]
    if k in CORPO or k.startswith('icone_app'):continue
    im=abre('png/'+k+'.webp')
    if k.startswith('evento_'):im=im.convert('RGB').resize((760,316),Image.LANCZOS)
    elif k.startswith(('governante_','portrait_')):im=retrato(im)
    elif k.startswith('conquista_'):im=cabe(justa(medalha(im)),230,230)
    elif k.startswith(('pesquisa_','medal_')):im=quadro(cabe(justa(im,0),224,224),224)
    elif k.startswith(('item_','gear_')):im=cabe(justa(im),232,232)
    elif k.startswith('titulo_'):im=cabe(justa(im),300,200)
    elif k.startswith('vip_'):im=cabe(justa(im),200,256)
    elif k.startswith('capitulo_'):im=cabe(justa(im),420,300)
    elif k.startswith('covil_'):im=cabe(justa(im),340,340)
    elif k.startswith('formacao_'):im=cabe(justa(im),264,264)
    else:im=cabe(justa(im),300,330)
    total+=grava(im,k,80 if k.startswith('evento_') else 80);n+=1
print(n,'artes ·',total,'bytes')
f=R+'cacada-arte.js'
if os.path.exists(f):
    t=open(f).read();t=re.sub(r'(/\*POSES\*/).*?(/\*FIM\*/)',lambda m:m[1]+json.dumps(poses,separators=(',',':'))+m[2],t,flags=re.S);open(f,'w').write(t)
else:print(json.dumps(poses))

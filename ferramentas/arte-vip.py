# VIP 5 e 6: prata com safiras. Troca o esmalte e as pedras vermelhas da coroa e da borda por azul; o campo do escudo fica como está.
# Uso (uma vez, sobre os originais da 0.67): python3 ferramentas/arte-vip.py
import colorsys,pathlib,sys
import numpy as np
from PIL import Image
from scipy import ndimage as N
P=pathlib.Path(__file__).resolve().parent.parent/'assets/cacadas/frames'
for n in (5,6):
    f=P/f'vip_{n}.webp';im=Image.open(f).convert('RGBA');a=np.asarray(im).astype(float);r,g,b,al=[a[...,i] for i in range(4)];H,W=r.shape
    rubro=(r>g*1.45)&(r>b*1.35)&(al>20)
    if rubro[:int(H*.28)].sum()<200:print(n,'já está azul');continue
    # Campo do escudo: a mancha vermelha ligada ao centro, fechada para não perder os brilhos.
    l,_=N.label(N.binary_opening(r>g*1.7,iterations=2));campo=N.binary_dilation(l==l[H//2+10,W//2],iterations=5)
    m=N.gaussian_filter((rubro&~campo).astype(float),.7)[...,None]
    # Azul-safira com a mesma luz: o canal forte vira azul, o verde sobe um pouco para o brilho não ficar roxo.
    novo=np.stack([b*.55+g*.25,g*.8+r*.26,np.clip(r*1.12+18,0,255)],-1)
    a[...,:3]=a[...,:3]*(1-m)+novo*m
    Image.fromarray(np.clip(a,0,255).astype('uint8'),'RGBA').save(f,'WEBP',quality=90,method=6);print(n,f.stat().st_size)

#!/usr/bin/env python3
# Ícones que o pacote de arte da 0.67.0 não trazia: troféus (render de assets/arquitetura/blender/trofeus.py) e as quatro
# poções de vigor, variações de item_stamina.webp. Uso: python3 ferramentas/icones-cacadas.py   Exige numpy e Pillow.
import os
import numpy as np
from PIL import Image
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';F=R+'assets/cacadas/frames/'
def ajusta(im,l=184,folga=4):
    im=im.crop(im.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox());k=(l-2*folga)/max(im.size);im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS)
    q=Image.new('RGBA',(l,l),(0,0,0,0));q.alpha_composite(im,((l-im.width)//2,(l-im.height)//2));return q
grava=lambda im,n:im.save(F+'item_'+n+'.webp',quality=84,alpha_quality=92,method=6)
for n in ('presa','insignia','runa','cinza'):
    p=R+'assets/arquitetura/render/icone_item_'+n+'.png'
    if os.path.exists(p):grava(ajusta(Image.open(p).convert('RGBA')),n)
base=Image.open(F+'item_stamina.webp').convert('RGBA')
def liquido(tom,sat=1.,val=1.):
    """Muda só o vidro verde: couro, rolha e metal ficam como estão."""
    a=np.array(base);h=np.array(base.convert('RGB').convert('HSV')).astype(float);m=np.clip((np.minimum(h[...,0]-42,118-h[...,0]))/14,0,1)*np.clip((h[...,1]-60)/50,0,1)
    n=h.copy();n[...,0]=(tom+(h[...,0]-72)*.35)%256;n[...,1]=np.clip(h[...,1]*sat,0,255);n[...,2]=np.clip(h[...,2]*val,0,255)
    c=np.array(Image.fromarray(n.astype('uint8'),'HSV').convert('RGB')).astype(float);a[...,:3]=(a[...,:3]*(1-m[...,None])+c*m[...,None]).astype('uint8');return Image.fromarray(a)
def monta(itens):
    q=Image.new('RGBA',(184,184),(0,0,0,0))
    for im,k,x,y in itens:
        i=ajusta(im,184);i=i.resize((round(184*k),)*2,Image.LANCZOS);q.alpha_composite(i,(round(x),round(y)))
    return q
def halo(cor):
    y,x=np.mgrid[0:184,0:184];d=np.hypot(x-92,y-104)/92;a=np.zeros((184,184,4),'uint8');a[...,:3]=cor;a[...,3]=(np.clip(1-d,0,1)**1.3*190).astype('uint8');return Image.fromarray(a)
ambar,verde,azul,ouro=liquido(22,1.15,1.25),base,liquido(150,1.05,1.15),liquido(32,1.35,1.75)
grava(monta([(ambar,.74,24,44)]),'vigor10')
grava(monta([(verde,1,0,0)]),'vigor25')
grava(monta([(azul,.7,62,2),(azul,.86,-6,26)]),'vigor50')
q=halo((255,196,84));q.alpha_composite(monta([(ouro,.66,-14,34),(ouro,.66,76,34),(ouro,.94,6,8)]));grava(q,'vigor100')

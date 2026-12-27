"""Assenta o busto da Praça do Rei Fundador (decor_5) no meio do pedestal.
O quadro original cortava o busto no canto de trás da laje, e ele parecia flutuar. Aqui a laje ganha o canto que faltava e o busto
desce 27 pontos, com sombra de contato. Roda uma vez sobre a arte do repositório: python3 ferramentas/arte-busto.py entrada saida"""
import sys
import numpy as np
from PIL import Image,ImageFilter
CORTE,DESCE,ESQ,DIR=128,27,95,239
im=Image.open(sys.argv[1]).convert('RGBA');a=np.array(im);H,W=a.shape[:2]
busto=a.copy();busto[CORTE:]=0
base=a.copy();base[:CORTE]=0
# Canto de trás da laje: triângulo com a pedra da própria laje, espelhada, um pouco mais escura no fundo.
meio=(ESQ+DIR)/2;alto=(DIR-ESQ)/2*.5
for y in range(int(CORTE-alto),CORTE):
    m=(DIR-ESQ)/2*(1-(CORTE-y)/alto)
    for x in range(int(meio-m),int(meio+m)+1):
        base[y,x,:3]=(a[min(H-1,CORTE+4+(CORTE-y)),x,:3]*.93).astype(np.uint8);base[y,x,3]=255
fundo=Image.fromarray(base)
desce=np.zeros_like(a);desce[DESCE:]=busto[:H-DESCE]
# A base do busto é reta no original: arredonda de leve e apoia numa sombra curta.
yy,xx=np.mgrid[0:H,0:W];fim=CORTE+DESCE;curva=fim-9*np.clip(np.abs(xx-meio)/((DIR-ESQ)/2),0,1)**2.2
desce[...,3]=np.where(yy>curva,0,desce[...,3])
s=np.zeros((H,W),np.float32);s[((xx-meio)/76)**2+((yy-(fim-3))/13)**2<1]=.62
sombra=Image.fromarray((s*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4));sa=np.array(sombra)*(np.array(fundo)[...,3]>200)
fundo.alpha_composite(Image.merge('RGBA',[Image.new('L',(W,H),v) for v in (28,22,14)]+[Image.fromarray(sa.astype(np.uint8))]))
fundo.alpha_composite(Image.fromarray(desce));fundo.save(sys.argv[2],quality=90,method=6)

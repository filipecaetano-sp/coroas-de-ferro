#!/usr/bin/env python3
"""Dá apoio pintado a cada fogo animado dos covis: o acampamento de guerra ganha a fogueira de pedras (recortada da tenda, mesma mão e mesma
luz) e a fortaleza ganha os braseiros de parede do baluarte. Rodar uma vez sobre as pinturas de assets/cacadas/frames e assets/covis/frames;
os pontos de COVIL_VIDA (cacada-arte.js) usam as mesmas coordenadas. python -I assets/covis/fogueiras.py"""
import os
from PIL import Image,ImageDraw,ImageFilter,ImageChops
R=os.path.dirname(os.path.abspath(__file__))+'/../../'
abre=lambda f:Image.open(R+f).convert('RGBA')
def recorte(f,centro,raio,borda):
    """Elipse de bordas macias em décimos da pintura."""
    a=abre(f);w,h=a.size;cx,cy=centro[0]*w/10,centro[1]*h/10;rx,ry=raio[0]*w/10,raio[1]*h/10
    m=Image.new('L',a.size,0);ImageDraw.Draw(m).ellipse((cx-rx,cy-ry,cx+rx,cy+ry),fill=255);m=m.filter(ImageFilter.GaussianBlur(borda))
    a.putalpha(ImageChops.multiply(a.getchannel('A'),m));return a.crop((round(cx-rx-6),round(cy-ry-6),round(cx+rx+6),round(cy+ry+6)))
def cola(alvos,peca,centro,larg):
    for f in alvos:
        a=abre(f);w,h=a.size;L=round(larg*w/10);p=peca.resize((L,round(peca.height*L/peca.width)),Image.LANCZOS)
        z=Image.new('RGBA',a.size,(0,0,0,0));z.paste(p,(round(centro[0]*w/10-p.width/2),round(centro[1]*h/10-p.height/2)))
        a.alpha_composite(z);a.save(R+f,quality=88,alpha_quality=96,method=6);print(f,a.size,os.path.getsize(R+f))
anel=recorte('out/textures/acampamento.webp',(5.42,7.30),(1.16,.66),1.6)
cola(['assets/cacadas/frames/covil_acampamento.webp','assets/covis/frames/covilv_acampamento.webp'],anel,(3.72,8.72),1.75)
tocha=recorte('out/textures/fortaleza_inimiga.webp',(5.70,8.02),(.20,.42),.8)
for x,y in ((3.42,6.55),(6.86,6.42)):cola(['assets/cacadas/frames/covil_fortaleza.webp','assets/covis/frames/covilv_fortaleza.webp'],tocha,(x,y),.62)

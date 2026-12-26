#!/usr/bin/env python3
# Medalhão do chat (medal_chat): dois recados de pergaminho em forma de fala, montados com o aro, o pergaminho e o lacre
# dos medalhões que o jogo já tem. Uso: python3 ferramentas/icone-chat.py   Exige numpy e Pillow.
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';L=896
abre=lambda p:Image.open(R+p).convert('RGBA').resize((L,L),Image.LANCZOS)
carta,contrato=abre('assets/coroa/frames/medal_mail.png'),abre('assets/cacadas/frames/medal_contratos.webp')
y,x=np.mgrid[0:L,0:L];cx=cy=L/2;raio=np.hypot(x-cx,y-cy)
# Aro inteiro: o miolo é refeito com o verde-escuro do fundo, mais claro no alto.
base=np.array(contrato).astype(float);dentro=np.clip((L*.418-raio)/6,0,1)[...,None]
rng=np.random.default_rng(4);ruido=np.array(Image.fromarray((rng.random((L//8,L//8))*255).astype('uint8')).resize((L,L),Image.BICUBIC)).astype(float)/255-.5
fundo=np.stack([26+ruido*16,38+ruido*20,28+ruido*14],-1)*(1.25-.55*raio/(L*.42))[...,None]
base[...,:3]=base[...,:3]*(1-dentro)+fundo*dentro;base[...,3]=np.maximum(base[...,3],dentro[...,0]*255)
o=Image.fromarray(base.clip(0,255).astype('uint8'))
# Pergaminho: recorte liso da carta, espelhado até cobrir a peça.
p=carta.crop((int(L*.235),int(L*.625),int(L*.40),int(L*.735))).convert('RGB');w,h=p.size
t=Image.new('RGB',(w*2,h*2));t.paste(p,(0,0));t.paste(p.transpose(0),(w,0));t.paste(p.transpose(1),(0,h));t.paste(p.transpose(0).transpose(1),(w,h))
papel=Image.new('RGB',(L,L));[papel.paste(t,(i,j)) for i in range(0,L,w*2) for j in range(0,L,h*2)]
def recado(caixa,cauda,giro,tom,linhas,semente):
    """Balão de fala rasgado nas bordas, com volume, sombra e escrita."""
    global o
    a,b,c,d=caixa;r=np.random.default_rng(semente);m=Image.new('L',(L,L));q=ImageDraw.Draw(m);q.rounded_rectangle(caixa,64,fill=255);q.polygon(cauda,fill=255)
    m=m.filter(ImageFilter.GaussianBlur(9));n=np.array(Image.fromarray((r.random((L//10,L//10))*255).astype('uint8')).resize((L,L),Image.BICUBIC)).astype(float)
    m=Image.fromarray(np.clip((np.array(m).astype(float)-128+(n-128)*.42)*14+128,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2))
    f=papel.copy();q=ImageDraw.Draw(f)
    for k in range(linhas):
        yy=b+64+k*(d-b-110)/max(1,linhas-1);x0=a+62;fim=c-62-(90 if k==linhas-1 else r.integers(0,26))
        while x0<fim:
            l=r.integers(26,64);pts=[(x0+i,yy+np.sin(i*.55+r.random())*4.2-(8 if r.random()<.13 else 0)) for i in range(0,min(l,int(fim-x0)),5)]
            if len(pts)>1:q.line(pts,fill=(74,48,28),width=6,joint='curve')
            x0+=l+16
    ma=np.array(m).astype(float)/255;rel=np.array(m.filter(ImageFilter.GaussianBlur(13))).astype(float);gx,gy=np.gradient(rel,axis=1),np.gradient(rel,axis=0);luz=np.clip(1+(gx*.8+gy*1.15)*.055,.42,1.28)
    v=(np.array(f).astype(float)*np.array(tom)*(1.06-.22*(y-b)/(d-b)).clip(.7,1.1)[...,None]*luz[...,None]).clip(0,255)
    peca=Image.fromarray(np.dstack([v,ma*255]).astype('uint8')).rotate(giro,Image.BICUBIC)
    s=Image.new('RGBA',(L,L));s.putalpha(peca.getchannel('A').filter(ImageFilter.GaussianBlur(12)).point(lambda v:int(v*.78)));o.alpha_composite(s.transform((L,L),Image.AFFINE,(1,0,-10,0,1,-18)))
    borda=Image.new('RGBA',(L,L),(38,22,10,255));borda.putalpha(peca.getchannel('A').filter(ImageFilter.MaxFilter(7)));o.alpha_composite(borda);o.alpha_composite(peca)
recado((330,196,768,486),[(640,450),(742,470),(724,600)],-5,(.80,.72,.62),4,3)
recado((132,356,610,676),[(196,640),(330,660),(204,800)],4,(1.04,1.0,.94),4,8)
# Lacre da carta no canto do recado da frente.
z=carta.crop((345,318,609,582));k=z.size[0];yy,xx=np.mgrid[0:k,0:k];al=np.clip((k*.445-np.hypot(xx-k*.49,yy-k*.49))/5,0,1);za=np.array(z);za[...,3]=(za[...,3]*al).astype('uint8')
z=Image.fromarray(za).resize((190,190),Image.LANCZOS);s=Image.new('RGBA',(L,L));m=Image.new('L',(L,L));m.paste(z.getchannel('A'),(486,590));s.putalpha(m.filter(ImageFilter.GaussianBlur(9)).point(lambda v:int(v*.8)));o.alpha_composite(s);o.alpha_composite(z,(480,578))
o.resize((224,224),Image.LANCZOS).save(R+'assets/cacadas/frames/medal_chat.webp',quality=88,alpha_quality=94,method=6)

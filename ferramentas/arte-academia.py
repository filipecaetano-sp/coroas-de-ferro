#!/usr/bin/env python3
# Ícones dos estudos novos da Academia (0.69) e molduras de feitos, montados só com arte do próprio jogo.
# Medalhão: o disco verde dos 16 estudos antigos, limpo pela mediana entre eles, com a figura do assunto por cima.
# Uso, depois de um build: python3 -I ferramentas/arte-academia.py. Lê out/textures e grava em assets/cacadas/frames e assets/identidade/frames.
import os
import numpy as np
from PIL import Image,ImageFilter,ImageDraw,ImageChops
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';T=R+'out/textures/';D=R+'assets/cacadas/frames/';I=R+'assets/identidade/frames/'
abre=lambda f:Image.open(f).convert('RGBA')
def justa(im):
    a=np.array(im)[...,3];ys,xs=np.where(a>12);return im.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1))
def disco():
    # A mesma peça em 16 medalhas: em cada ponto fica o tom mais comum, então as figuras somem e sobram aro e feltro.
    v=np.stack([np.array(abre(D+f'pesquisa_{k}.webp')) for k in range(16)]).astype(float);n=v.shape[1];m=np.median(v,0)
    yy,xx=np.mgrid[:n,:n];r=np.hypot(xx-n/2+.5,yy-n/2+.5)/(n/2)
    verde=(v[...,1]>=v[...,0]*.98)&(v[...,1]>v[...,2]*1.02)&(v[...,:3].sum(-1)<210)&(v[...,3]>200)
    soma=(v[...,:3]*verde[...,None]).sum(0);q=verde.sum(0);feltro=np.where(q[...,None]>1,soma/np.maximum(q,1)[...,None],np.nan)
    dentro=r<.80;tons=feltro[dentro&(q>3)];base=np.nanmean(tons,0)
    # Feltro contínuo: mais claro no alto, mais escuro na borda, com o grão fino do original.
    luz=1.16-.34*r**2-.16*(yy/n-.5);grao=np.random.default_rng(69).normal(0,3.2,(n,n))
    novo=np.clip(base*luz[...,None]+grao[...,None],0,255);k=np.clip((.82-r)/.05,0,1)[...,None]
    m[...,:3]=m[...,:3]*(1-k)+novo*k;return Image.fromarray(np.clip(m,0,255).astype('uint8'),'RGBA')
FIGURAS={16:('item_food2500',.62),17:('gear_coleta_0',.64),18:('item_stone1250',.62),19:('item_iron625',.60),20:('bau_2',.60),21:('arq_deposito_4',.62),22:('arq_fazenda_4',.64),
  23:('arq_obra_andaime',.62),24:('arq_hospital_4',.62),25:('gear_economia_5',.60),26:('item_campaignChest',.60),27:('item_stamina',.62),28:('gear_militar_0',.66),29:('gear_defensiva_5',.64),
  30:('arqueiro_3',.66),31:('gear_coleta_2',.60),32:('cavalaria_3',.66),33:('tropa_choque',.66),34:('catapulta_3',.64),35:('elmo_2',.58),36:('era05_muralha',.66),37:('tropa_besteiros',.66),
  38:('gear_defensiva_0',.66),39:('arq_obra_pedra',.62),40:('beacon_7',.66),41:('gear_coleta_1',.62),42:('item_wood2500',.62),43:('tropa_arqueiros_cavalo',.66),44:('gear_coleta_5',.62),45:('item_presa',.60),
  46:('bau_5',.60),47:('arq_praca_reuniao_4',.64),48:('gigante',.66)}
def figura(nome):
    for p in (T,D,I):
        for e in ('.webp','.png'):
            if os.path.exists(p+nome+e):return justa(abre(p+nome+e))
    raise SystemExit('sem figura: '+nome)
base=disco();n=base.width;total=0
for k,(nome,parte) in FIGURAS.items():
    f=figura(nome);lado=n*parte*1.12;e=min(lado/f.width,lado/f.height,(n*parte*1.42)/np.hypot(f.width,f.height)*1.0);f=f.resize((max(1,round(f.width*e)),max(1,round(f.height*e))),Image.LANCZOS)
    im=base.copy();x,y=(n-f.width)//2,(n-f.height)//2
    sombra=Image.new('RGBA',(n,n),(0,0,0,0));sombra.paste((6,10,6,190),(x+3,y+6),f.getchannel('A'));sombra=sombra.filter(ImageFilter.GaussianBlur(5));cerca=Image.new('L',(n,n),0);ImageDraw.Draw(cerca).ellipse((n*.09,n*.09,n*.91,n*.91),fill=255)
    sombra.putalpha(ImageChops.multiply(sombra.getchannel('A'),cerca));im.alpha_composite(sombra);im.alpha_composite(f,(x,y))
    im.save(D+f'pesquisa_{k}.webp',quality=80,alpha_quality=92,method=6);total+=os.path.getsize(D+f'pesquisa_{k}.webp')
# Molduras de feitos: o metal ganha outro tom e um emblema no alto do aro.
def tinge(im,cor,forca):
    a=np.array(im).astype(float);l=a[...,:3].mean(-1,keepdims=True)/150;c=np.array(cor,float)*l;a[...,:3]=np.clip(a[...,:3]*(1-forca)+c*forca,0,255);return Image.fromarray(a.astype('uint8'),'RGBA')
def moldura(id,de,cor,forca,simbolo,metal,forcaS,larg=.2,cantos=None):
    m=tinge(abre(I+'moldura_'+de+'.webp'),cor,forca);s=tinge(justa(abre(I+simbolo+'.webp')),metal,forcaS);w=round(m.width*larg);s=s.resize((w,round(s.height*w/s.width)),Image.LANCZOS)
    x,y=(m.width-w)//2,max(0,round(m.height*.105-s.height*.5));z=Image.new('RGBA',m.size,(0,0,0,0));z.paste((8,6,4,170),(x+2,y+4),s.getchannel('A'));m.alpha_composite(z.filter(ImageFilter.GaussianBlur(3)));m.alpha_composite(s,(x,y))
    m.save(I+'moldura_'+id+'.webp',quality=82,alpha_quality=94,method=6);return os.path.getsize(I+'moldura_'+id+'.webp')
total+=moldura('muralha','ferro',(168,158,140),.62,'simbolo_torre',(206,196,176),.5,.17)
total+=moldura('colheita','bronze',(222,176,70),.55,'simbolo_sol',(240,190,70),.7,.22)
total+=moldura('erudito','prata',(110,150,214),.42,'simbolo_lis',(214,222,236),.3,.17)
total+=moldura('cacador','bronze',(120,84,56),.45,'simbolo_lobo',(214,206,190),.35,.2)
print(len(FIGURAS),'ícones e 4 molduras ·',total,'bytes')

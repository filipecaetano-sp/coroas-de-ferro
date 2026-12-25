# Acabamento das peças renderizadas: recorte, máscara, correção de cor e tabela de medidas (arquitetura-geom.js).
# Uso: python3 assets/arquitetura/acabamento.py   (lê render/, grava frames/)
import os,json,math,re
import numpy as np
from PIL import Image,ImageFilter
A=os.path.dirname(os.path.abspath(__file__));R=A+'/render/';F=A+'/frames/';os.makedirs(F,exist_ok=True)
E=math.asin(.625);ALT=math.cos(E)*64/math.sqrt(2);H=48/ALT;G={}
def abre(n):
    if not os.path.exists(R+n+'.png'):print('falta',n);return np.zeros((8,8,4),np.float32)
    return np.asarray(Image.open(R+n+'.png').convert('RGBA')).astype(np.float32)/255
def limpa(a,lim=.10):
    al=np.clip((a[...,3]-lim)/(1-lim),0,1);a=a.copy();a[...,3]=al;return a
def cor(a,g=(1,1,1),sat=1,con=1.06,gama=1):
    c=a[...,:3]*np.array(g,np.float32);l=c@np.array([.3,.59,.11],np.float32);c=l[...,None]+(c-l[...,None])*sat
    c=np.clip(c,0,1)**gama;c=np.clip((c-.42)*con+.42,0,1);b=a.copy();b[...,:3]=c;return b
def nitidez(im,f=70):
    rgb=im.convert('RGB').filter(ImageFilter.UnsharpMask(1.1,f,2));rgb.putalpha(im.getchannel('A'));return rgb
def salva(n,a,x0,y0,esc,saida,corta=True):
    """(x0,y0): canto do quadro em px do jogo; esc: px da imagem por px do jogo; saida: densidade final."""
    im=Image.fromarray((a*255+.5).astype(np.uint8),'RGBA')
    if corta:
        bb=im.getchannel('A').point(lambda v:255 if v>10 else 0).getbbox()
        if not bb:return
        im=im.crop(bb);x0+=bb[0]/esc;y0+=bb[1]/esc
    w,h=im.width/esc,im.height/esc
    if saida!=esc:
        pm=np.asarray(im).astype(np.float32)/255;pm[...,:3]*=pm[...,3:];t=(max(1,round(w*saida)),max(1,round(h*saida)))
        ch=[np.asarray(Image.fromarray(pm[...,k]).resize(t,Image.LANCZOS)) for k in range(4)];al=np.clip(ch[3],0,1)
        o=np.dstack([np.clip(c/np.maximum(al,1e-3),0,1) for c in ch[:3]]+[al]);im=Image.fromarray((o*255+.5).astype(np.uint8),'RGBA')
    nitidez(im).save(F+'arq_'+n+'.png');G['arq_'+n]=[round(w,2),round(h,2),round(x0,2),round(y0,2)]
salva('estandarte',cor(limpa(abre('estandarte'),.16)),-26,-2.6*ALT,3,3)
zc=[1.5,1.66,1.83,1.95];hp=[.36,.42,.5,.58];zp=[1.42,1.52,1.56,1.64];zt=[1.3,1.5,1.7,1.9]
for n in (1,2,3,4):
    salva(f'salao_{n}',cor(limpa(abre(f'salao_guerra_{n}'),.16),(.97,.96,.93),1.02,1.08),-80,-(zc[n-1]+1.25)*ALT+20,3,2.6)
    salva(f'poco_{n}',cor(limpa(abre(f'poco_desejos_{n}'),.16),(.97,.96,.93),1.02,1.08),-74,-(zp[n-1]+hp[n-1]+.55)*ALT+30,3,2.6)
    salva(f'tenda_{n}',cor(limpa(abre(f'tenda_{n}'),.16),(.95,.93,.88),.95,1.08),-74,-(zt[n-1]+.62)*ALT+20,3,2.6)
for n in (1,2,3):   # etapas de obra (blender/obras.py): mesmo quadro do edifício no nível 1
    salva(f'salao_obra_{n}',cor(limpa(abre(f'salao_obra_{n}'),.16),(.97,.96,.93),1.02,1.08),-80,-(zc[0]+1.25)*ALT+20,3,2.6)
    salva(f'poco_obra_{n}',cor(limpa(abre(f'poco_obra_{n}'),.16),(.97,.96,.93),1.02,1.08),-74,-(zp[0]+hp[0]+.55)*ALT+30,3,2.6)
    salva(f'tenda_obra_{n}',cor(limpa(abre(f'tenda_obra_{n}'),.16),(.95,.93,.88),.95,1.08),-74,-(zt[0]+.62)*ALT+20,3,2.6)
# Interface e ícones: sem tabela de medidas, só tamanho final.
def reduz(n,saida,larg,**k):
    if not os.path.exists(R+n+'.png'):print('falta',n);return
    a=cor(limpa(abre(n),.06),**k) if k else limpa(abre(n),.06);im=Image.fromarray((a*255+.5).astype(np.uint8),'RGBA');pm=a.copy();pm[...,:3]*=pm[...,3:]
    h=round(im.height*larg/im.width);ch=[np.asarray(Image.fromarray(pm[...,q]).resize((larg,h),Image.LANCZOS)) for q in range(4)];al=np.clip(ch[3],0,1)
    nitidez(Image.fromarray((np.dstack([np.clip(c/np.maximum(al,1e-3),0,1) for c in ch[:3]]+[al])*255+.5).astype(np.uint8),'RGBA'),60).save(F+saida+'.png')
for n,l in (('retrato',180),('placa',400),('slot_comum',128),('slot_incomum',128),('slot_raro',128),('slot_epico',128),('slot_lendario',128),('botao_ferro',224),('painel',384),('cartao',224)):reduz('ui_'+n,'ui_'+n,l)
reduz('ui_botao_ouro','ui_botao_ouro',224,g=(1.36,1.3,1.16),sat=.84);reduz('ui_botao_rubro','ui_botao_rubro',224,g=(.72,.6,.6))
for n in ('tpStart','tpRandom','tpAlliance','tpTarget','buffProd8','buffAtk1','buffDef4','mat1','mat2','mat3','mat4','mat5'):reduz('icone_item_'+n,'item_'+n,192,con=1.1,sat=1.05)
for n in range(6):reduz(f'icone_gear_{n}',f'gear_{n}',192,con=1.1)
open(os.path.join(A,'..','..','arquitetura-geom.js'),'w').write('// Gerado por assets/arquitetura/acabamento.py: [largura, altura, x, y] em px do jogo a partir da origem de cada peça.\nconst ARQ='+json.dumps(G,separators=(',',':'))+'\n')
print(len(G),'peças')

# Pontos de fumaça e de fogo de cada prédio, lidos dos próprios modelos (sem renderizar): grava ../emissores.json.
# Uso: python emissores.py   (o acabamento.py copia o resultado para arquitetura-geom.js)
import json,os
import produtivos as pr,principais as pn
from base3d import ALT
R={};atual=[None]
def ponto(x,y,z):return [round((y-x)*32,1),round((x+y)*20-z*ALT,1)]
def grava(tipo,x,y,z,e=1):R.setdefault(atual[0],[]).append([tipo,*ponto(x,y,z),round(e,2)])
def espia(m,nome,f):
    o=getattr(m,nome)
    def g(*a,**k):f(*a,**k);return o(*a,**k)
    setattr(m,nome,g)
for m in (pr,pn):
    if hasattr(m,'chamine'):setattr(m,'chamine',lambda x,y,z0,z1,e=.075,mt=None:grava('f',x,y,z1+.05,e/.075))
    if hasattr(m,'fogueira'):setattr(m,'fogueira',lambda x,y,e=1,tripe=True:(grava('c',x,y,.05,e*.55),grava('f',x,y,.30,e*.6)))
    if hasattr(m,'braseiro_em'):setattr(m,'braseiro_em',lambda x,y,z,e=1,fogo=True:grava('c',x,y,z+.24*e,e*.62) if fogo else None)
    if hasattr(m,'forja'):setattr(m,'forja',lambda x,y,z=.0:grava('b',x,y+.02,z+.20,1))   # a fumaça sai pela chaminé, nunca pelas telhas
    m.quadro=lambda *a,**k:None
for m in (pr,pn):
    for k,f in m.TIPOS.items():
        for n in range(1,7):atual[0]=f'arq_{k}_{n}';m.TOM[0]=m.OFICIO[k];f(n)
json.dump(R,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','emissores.json'),'w'),separators=(',',':'))
print(len(R),'artes com emissores')

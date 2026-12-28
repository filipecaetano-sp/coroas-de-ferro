# Planta da cidade: fonte única da geometria. Gera plano.json (Blender) e ../../plano.ts (jogo).
# Coordenadas em células: u desce à direita da tela, v desce à esquerda; altura em px do mundo.
# Na tela: x = 32(u-v), y = 20(u+v) - altura.
import json,math,os
AQUI=os.path.dirname(os.path.abspath(__file__))
def tela(u,v,h=0):return (round(32*(u-v),1),round(20*(u+v)-h,1))
ALT=dict(rei=232,oeste=112,praca=112,encosta=72,leste=72,sul=48,baixo=0,rio=-84,lago=-44,fosso=86)
QUADRO=[-1120,-1340,2240,2480]                 # x, y, largura, altura da pintura
# Patamares. A altura nunca cresce em direção à câmera: nada de trás some atrás de um degrau.
PATAMARES={
 'rei':[(-20,-18.5),(-9.6,-18.5),(-9.6,-11.4),(-12.9,-8.1),(-20,-8.1)],
 'oeste':[(-20.5,-5.3),(-9.5,-5.3),(-9.5,7),(-11.5,9),(-20.5,9)],
 'praca':[(-6.7,-18.5),(4.5,-18.5),(4.5,2.5),(2.5,4.5),(-9.5,4.5),(-9.5,-6.0),(-6.7,-8.8)],
 'encosta':[(-18.5,9),(-9.3,9),(-9.3,14.5),(-17,14.5),(-18.5,13)],
 'leste':[(4.5,-18.5),(12,-18.5),(12,-9.4),(10.2,-7.6),(4.5,-7.6)],
 'sul':[(-9.3,4.5),(4.5,4.5),(4.5,12.5),(2.5,14.5),(-9.3,14.5)],
}
# O castelo pintado olha para +v; a escadaria real desce na diagonal. O que se encontra é a porta: u e v daqui põem o pé da escadinha do
# salão sobre o eixo da escadaria (u-v=-1,5), e a pequena diferença entre as nove portas fica em CASTELO_EIXO (castelo-arte.js).
CASTELO=dict(u=-13.65,v=-13.95,n=5,h=ALT['rei'])
ESTRADO=(-14.6,-14.9)                          # centro da base de pedra, debaixo do edifício
# Pátio militar: chão livre ao pé da escadaria, entre a via régia e os lotes militares. Só formação; nunca vira lote.
PATIO=[(-10.0,-3.75),(-7.25,-3.75),(-5.7,-1.55),(-6.3,-.35),(-10.0,-.35)]
FONTE=dict(u=-1.6,v=-9.9,r=1.75,h=ALT['praca'])
MURO=dict(u=21.6,v=21.6,esp=1.25,parapeito=44)     # duas alas que se encontram na torre da frente
PORTAO=dict(u=21.6,v=-.25,larg=3)
LAGOS=[[(4.5,-7.6),(11.6,-7.6),(11.6,-2.2),(4.5,-2.2)],[(4.5,1.7),(11.6,1.7),(11.6,7.2),(10.6,8.2),(4.5,8.2)]]
# Escadarias: centro da borda alta, direção em que desce, largura e corrida (células), alturas.
r2=math.sqrt(.5)
ESCADAS=[
 dict(id='real',u=-11.25,v=-9.75,du=r2,dv=r2,larg=4.2,corr=3.45,de=ALT['rei'],ate=ALT['praca']),
 dict(id='avenida',u=4.5,v=-.25,du=1,dv=0,larg=3.5,corr=3.3,de=ALT['praca'],ate=0),
 dict(id='sul',u=-6.2,v=4.5,du=0,dv=1,larg=3,corr=2.0,de=ALT['praca'],ate=ALT['sul']),
 dict(id='leste',u=4.5,v=-13.3,du=1,dv=0,larg=2.2,corr=1.15,de=ALT['praca'],ate=ALT['leste']),
 dict(id='leste2',u=12,v=-13.4,du=1,dv=0,larg=2.0,corr=.0,de=ALT['leste'],ate=0),
 dict(id='encosta',u=-9.3,v=11.7,du=1,dv=0,larg=1.8,corr=.75,de=ALT['encosta'],ate=ALT['sul']),
 dict(id='campo',u=-3.35,v=14.5,du=0,dv=1,larg=1.9,corr=1.4,de=ALT['sul'],ate=0),
]
ESCADAS=[e for e in ESCADAS if e['corr']]
# Lotes funcionais: (u, v, tamanho, patamar, nível do castelo que libera, uso). A ordem é a identidade e não pode mudar.
# "principal" recebe as 14 estruturas únicas; cada um abre no nível em que uma delas passa a existir.
# "produtivo" recebe unidades repetíveis (fazenda, serraria, pedreira, mina, hospital, tenda): 34 no total.
G,P=2.9,2.35
L=[]
def lote(u,v,n,pat,nivel,uso,bairro):L.append(dict(id=len(L)+1,u=u,v=v,n=n,h=ALT[pat],nivel=nivel,uso=uso,bairro=bairro))
for u,v,pat,niv,b in [(2.5,-16.6,'praca',1,'administrativo'),(-18.7,-2.8,'oeste',1,'militar'),(-11.6,-2.8,'oeste',2,'militar'),(2.5,-10.2,'praca',3,'administrativo'),
 (-15.2,-2.8,'oeste',3,'militar'),(2.5,-5.2,'praca',3,'administrativo'),(-1.2,2.7,'praca',4,'administrativo'),(-18.7,2.5,'oeste',4,'militar'),
 (-4.9,-16.6,'praca',5,'administrativo'),(-18.7,6.7,'oeste',6,'militar'),(6.6,-10.1,'leste',7,'administrativo'),(10.3,-10.9,'leste',8,'administrativo'),
 (-12.6,12.4,'encosta',8,'militar'),(-16.1,12.4,'encosta',10,'militar')]:lote(u,v,G,pat,niv,'principal',b)
SUL,BX='sul','baixo'
# A ordem de abertura forma vizinhanças: cada nível libera lotes ao lado dos que o jogador já usa, para as unidades
# repetidas crescerem em pares, L e quadras (lotes.ts, clusterScore). A quantidade por nível é a mesma desde a 0.57.
for u,v,pat,niv in [(-7.7,10.2,SUL,2),(-4.9,10.2,SUL,1),(-7.7,13.1,SUL,1),(-4.9,13.1,SUL,3),(-2.7,6.65,SUL,4),(.1,6.65,SUL,1),(2.9,6.65,SUL,1),
 (13.6,4.0,BX,10),(13.6,-4.5,BX,10),(17.2,4.0,BX,12),(17.2,-10.3,BX,20),(13.6,6.8,BX,16),(17.2,6.8,BX,18),(13.6,-7.3,BX,14),
 (17.2,-13.1,BX,26),(6.0,10.6,BX,6),(9.3,10.6,BX,24),(13.6,-10.1,BX,8),(17.2,9.6,BX,22),(6.0,13.6,BX,24),
 (9.3,13.6,BX,22),(17.2,12.4,BX,20),(6.0,17.2,BX,20),(9.3,17.2,BX,24),(13.6,-12.9,BX,18),(1.6,17.2,BX,12),
 (13.6,14.9,BX,28),(-1.3,17.2,BX,14),(17.2,15.2,BX,26),(-6.4,17.2,BX,6),(13.6,17.7,BX,28),(-9.3,17.2,BX,16),(-12.2,17.2,BX,22),(-15.1,17.2,BX,30)]:lote(u,v,P,pat,niv,'produtivo','economico')
# Lotes 49 a 55 (0.77.0): as unidades repetíveis que cabem na região central, no lugar do antigo Pátio de Treino e ao lado da escadaria sul.
for u,v,pat in [(-14.9,2.05,'oeste'),(-12.2,2.05,'oeste'),(-14.9,5.95,'oeste'),(-12.2,5.95,'oeste'),(-8.2,2.95,'praca'),(-4.2,2.95,'praca'),(1.75,2.3,'praca')]:lote(u,v,P,pat,1,'produtivo','economico')
# Lote 56: a décima primeira estrutura única que existe antes da primeira expansão (antigo Mirante da Cachoeira).
lote(-1.2,-16.7,G,'praca',1,'principal','administrativo')
# Território: três regiões abertas pelo castelo. Dentro da região aberta, todo lote está disponível (REGIOES em lotes.ts dá os nomes).
def regiao(l):return 1 if l['h']==112 else 2 if l['h'] in(48,72) else 3
for l in L:l['regiao']=regiao(l)
assert len(L)==56 and sum(l['uso']=='principal' for l in L)==15,len(L)
# Espaços decorativos permanentes: (nome, u, v, largura em u, largura em v, patamar). Nunca viram lote, não têm cadeado nem bônus.
# O número é a identidade (arte decor_N); 4 e 6 deram lugar aos lotes 56 e 49 a 52.
DECOR=[dict(id=k,nome=n,u=u,v=v,du=a,dv=b,h=ALT[p]) for k,n,u,v,a,b,p in [
 (1,'Jardim da Rainha',-18.9,-10.2,1.7,3.4,'rei'),(2,'Jardim do Rei',-10.75,-17.0,1.7,2.6,'rei'),
 (3,'Fonte Real',-1.6,-9.9,5.2,5.6,'praca'),(5,'Praça do Rei Fundador',-1.9,-3.9,4.3,4.3,'praca'),
 (7,'Grande Carvalho',1.1,11.2,4.4,4.3,'sul'),(8,'Memorial dos Guerreiros',8.3,-15.9,5.4,3.6,'leste'),
 (9,'Largo do Cavaleiro',15.4,-.25,5.2,5.2,'baixo'),(10,'Jardim do Espelho',17.2,-6.1,2.7,5.2,'baixo'),(11,'Colunata dos Heróis',13.6,10.85,2.7,5.0,'baixo'),
 (12,'Jardim de Pedra',-3.9,17.5,2.3,2.0,'baixo'),(13,'Recanto do Outono',17.2,18.1,2.8,2.4,'baixo')]]
# Ruas permanentes: nós com altura; as escadas são trechos entre alturas diferentes.
N={}
def no(k,u,v,h):N[k]=(u,v,h)
A=ALT
no('trono',-13.15,-11.65,A['rei']);no('er1',-11.25,-9.75,A['rei']);no('er2',-8.75,-7.25,A['praca'])
no('p0',-6.4,-4.2,A['praca']);no('p1',-4.3,-1.2,A['praca']);no('p2',.75,-.55,A['praca']);no('av1',4.5,-.25,A['praca']);no('av2',7.8,-.25,0)
no('av3',12.6,-.25,0);no('cr',15.4,-2.35,0);no('cr2',15.4,1.85,0);no('av4',18.2,-.25,0);no('portao',21.4,-.25,0);no('fora',26,-.25,-10)
no('f1',-4.75,-7.4,A['praca']);no('f2',-4.75,-12.6,A['praca']);no('f3',-1.4,-13.75,A['praca']);no('f4',.55,-7.35,A['praca']);no('le1',4.5,-13.3,A['praca']);no('le2',5.65,-13.3,A['leste'])
no('le3',8.5,-13.2,A['leste'])
no('w1',-8.6,.45,A['praca']);no('w0',-9.5,.45,A['oeste']);no('w2',-13.4,-.35,A['oeste']);no('w3',-16.95,-.35,A['oeste']);no('w4',-16.95,6.7,A['oeste'])
no('w5',-16.95,4.0,A['oeste']);no('w6',-10.3,4.0,A['oeste']);no('w7',-10.3,.29,A['oeste'])
no('s0',-6.2,1.2,A['praca']);no('s1',-6.2,4.5,A['praca']);no('s2',-6.2,6.5,A['sul']);no('s3',-6.2,8.5,A['sul']);no('s4',-.6,8.5,A['sul']);no('s5',3,8.5,A['sul'])
no('s6',-3.45,8.5,A['sul']);no('s7',-3.35,11.7,A['sul']);no('s10',-1.6,11.4,A['sul']);no('s8',-3.35,14.5,A['sul']);no('c1',-3.35,15.4,0);no('s9',-6.3,11.7,A['sul']);no('e1',-8.55,11.7,A['sul']);no('e2',-9.3,11.7,A['encosta'])
no('c2',4.0,15.4,0);no('c3',11.55,15.4,0);no('c7',7.65,15.4,0);no('c8',7.65,10.2,0);no('c4',11.55,10.85,0);no('c5',-15.1,15.4,0);no('c6',-7.7,15.4,0)
no('r1',15.4,3.7,0);no('r2',15.4,17.6,0);no('l1',15.4,-4.3,0);no('l2',15.4,-13.4,0);no('r4',15.4,10.85,0)
E=[('trono','er1'),('er1','er2'),('er2','p0'),('p0','p1'),('p1','p2'),('p2','av1'),('av1','av2'),('av2','av3'),('av3','cr'),('av3','cr2'),('cr','av4'),('cr2','av4'),('av4','portao'),('portao','fora'),
 ('p0','f1'),('f1','f2'),('f2','f3'),('f1','f4'),('f4','p2'),('f3','le1'),('le1','le2'),('le2','le3'),
 ('p1','s0'),('s0','w1'),('w1','w0'),('w0','w7'),('w7','w2'),('w2','w3'),('w3','w5'),('w5','w4'),('w5','w6'),('w6','w7'),('s0','s1'),('s1','s2'),('s2','s3'),('s3','s6'),('s6','s4'),('s4','s5'),('s6','s7'),('s7','s8'),('s7','s10'),('s8','c1'),('s3','s9'),('s9','e1'),('s9','s7'),('e1','e2'),
 ('c1','c2'),('c2','c7'),('c7','c3'),('c7','c8'),('c3','c4'),('c4','r4'),('c1','c6'),('c6','c5'),('cr2','r1'),('r1','r4'),('r4','r2'),('cr','l1'),('l1','l2')]
nomes=list(N);idx={k:i for i,k in enumerate(nomes)}
# Encosta: rua própria atrás dos lotes
def extra(k,u,v,h,a):
 no(k,u,v,h);nomes.append(k);idx[k]=len(nomes)-1;E.append((a,k))
extra('e3',-9.6,10.2,A['encosta'],'e2');extra('e4',-16.3,10.2,A['encosta'],'e3')
# Porta de cada lote: ponto da rua, no mesmo patamar, mais próximo da borda.
def perto(q,a,b):
 d=(b[0]-a[0],b[1]-a[1]);t=max(0,min(1,((q[0]-a[0])*d[0]+(q[1]-a[1])*d[1])/((d[0]**2+d[1]**2) or 1)));return (a[0]+d[0]*t,a[1]+d[1]*t)
def cruza(a,b,skip):
 for l in L:
  if l['id']==skip:continue
  r=l['n']/2-.08
  for i in range(41):
   t=i/40;x,y=a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t
   if abs(x-l['u'])<r and abs(y-l['v'])<r and l['h']==next(k for k in [l['h']]):return l['id']
 return 0
PORTAS=[]
for l in L:
 best=None
 for e,(a,b) in enumerate(E):
  A_,B_=N[a],N[b]
  if A_[2]!=l['h'] or B_[2]!=l['h']:continue
  p=perto((l['u'],l['v']),A_,B_);d=math.hypot(p[0]-l['u'],p[1]-l['v'])
  if best is None or d<best[0]:
   if cruza(p,(l['u'],l['v']),l['id']):continue
   best=(d,e,p)
 assert best,l
 d,e,p=best;dx,dy=p[0]-l['u'],p[1]-l['v'];r=l['n']/2;k=r/max(abs(dx),abs(dy),1e-6);k=min(1,k)
 PORTAS.append([e,round(p[0],2),round(p[1],2),round(l['u']+dx*k,2),round(l['v']+dy*k,2)])
# Verificações de geometria
def dentro(poly,u,v):
 i=False;j=len(poly)-1
 for k in range(len(poly)):
  (a,b),(c,d)=poly[k],poly[j]
  if (b>v)!=(d>v) and u<(c-a)*(v-b)/(d-b)+a:i=not i
  j=k
 return i
def altura(u,v):
 for k,p in PATAMARES.items():
  if dentro(p,u,v):return ALT[k]
 for p in LAGOS:
  if dentro(p,u,v):return ALT['lago']
 return 0
for d in DECOR:
 for x in (-.5,.5):
  for y in (-.5,.5):assert altura(d['u']+x*d['du']*.98,d['v']+y*d['dv']*.98)==d['h'],('decoração fora do patamar',d['nome'],x,y)
 for l in L:
  if l['h']==d['h']:assert abs(l['u']-d['u'])>=(l['n']+d['du'])/2-.02 or abs(l['v']-d['v'])>=(l['n']+d['dv'])/2-.02,('decoração sobre lote',d['nome'],l)
for i,a in enumerate(L):
 r=a['n']/2
 for x in (-r,r):
  for y in (-r,r):assert altura(a['u']+x,a['v']+y)==a['h'],('fora do patamar',a,x,y,altura(a['u']+x,a['v']+y))
 for b in L[i+1:]:
  m=(a['n']+b['n'])/2
  if abs(a['u']-b['u'])<m+.12 and abs(a['v']-b['v'])<m+.12 and a['h']==b['h']:raise SystemExit(('lotes encostados',a,b))
 for e,(p,q) in enumerate(E):
  for t in range(31):
   x,y=N[p][0]+(N[q][0]-N[p][0])*t/30,N[p][1]+(N[q][1]-N[p][1])*t/30
   assert not(abs(x-a['u'])<r and abs(y-a['v'])<r and N[p][2]==a['h']),('rua sobre lote',p,q,a)
for a,b in E:
 for t in range(31):
  x,y=N[a][0]+(N[b][0]-N[a][0])*t/30,N[a][1]+(N[b][1]-N[a][1])*t/30
  assert N[a][2]!=ALT['praca'] or not dentro(PATIO,x,y),('rua dentro do pátio militar',a,b)
for l in L:
 for u,v in PATIO:assert l['h']!=ALT['praca'] or abs(u-l['u'])>l['n']/2 or abs(v-l['v'])>l['n']/2,('pátio sobre lote',l)
assert all(altura(u,v)==ALT['praca'] for u,v in PATIO)
plano=dict(alturas=ALT,quadro=QUADRO,patamares=PATAMARES,castelo=CASTELO,estrado=ESTRADO,patio=PATIO,fonte=FONTE,muro=MURO,portao=PORTAO,lagos=LAGOS,escadas=ESCADAS,lotes=L,decor=DECOR,nos=[list(N[k]) for k in nomes],ruas=[[idx[a],idx[b]] for a,b in E],portas=PORTAS,trono=idx['trono'],saida=idx['portao'])
json.dump(plano,open(os.path.join(AQUI,'plano.json'),'w'),indent=0)
jogo={k:plano[k] for k in ('quadro','castelo','patio','fonte','portao','muro','lagos','escadas','nos','ruas','portas','trono','saida')};jogo['patamares']={n:[plano['alturas'][n],p] for n,p in plano['patamares'].items()};jogo['lotes']=[[l['u'],l['v'],l['n'],l['h'],l['regiao'],l['uso'],l['bairro']] for l in L];jogo['decor']=[[d['nome'],d['u'],d['v'],d['du'],d['dv'],d['h'],d['id']] for d in DECOR]
open(os.path.join(AQUI,'..','..','plano.ts'),'w').write('// Gerado por assets/cidade/plano.py; não edite à mão.\nconst CITY_PLAN='+json.dumps(jogo,separators=(',',':'))+'\n')
if __name__=='__main__':
 from PIL import Image,ImageDraw
 k=.5;X,Y,W,H_=QUADRO;im=Image.new('RGB',(int(W*k),int(H_*k)),'#5a6b44');d=ImageDraw.Draw(im);S=lambda u,v,h:((tela(u,v,h)[0]-X)*k,(tela(u,v,h)[1]-Y)*k)
 d.polygon([S(*p,0) for p in [(-22,-8),(22,-22),(22,22),(-22,22)]],fill='#8a8264')
 for p in LAGOS:d.polygon([S(*q,-44) for q in p],fill='#2f6f78')
 for n,p in sorted(PATAMARES.items(),key=lambda t:-ALT[t[0]]):
  h=ALT[n]
  for i in range(len(p)):a,b=p[i],p[(i+1)%len(p)];d.polygon([S(*a,h),S(*b,h),S(*b,0),S(*a,0)],fill='#5d584c')
 for n,p in sorted(PATAMARES.items(),key=lambda t:-ALT[t[0]]):d.polygon([S(*q,ALT[n]) for q in p],fill='#b5ac98',outline='white')
 for a,b in E:d.line([S(*N[a]),S(*N[b])],fill='#7a4a20',width=5)
 for l,p in zip(L,PORTAS):
  r=l['n']/2;q=[S(l['u']+a*r,l['v']+b*r,l['h']) for a,b in ((-1,-1),(1,-1),(1,1),(-1,1))];d.polygon(q,fill='#d9cfa8' if l['nivel']==1 else '#a99',outline='black');c=S(l['u'],l['v'],l['h']);d.text((c[0]-8,c[1]-5),f"{l['id']}:{l['nivel']}",fill='black')
  d.line([S(p[1],p[2],l['h']),S(p[3],p[4],l['h'])],fill='#c60',width=3)
 for D in DECOR:
  q=[S(D['u']+a*D['du']/2,D['v']+b*D['dv']/2,D['h']) for a,b in ((-1,-1),(1,-1),(1,1),(-1,1))];d.polygon(q,fill='#6fa35a',outline='white');c=S(D['u'],D['v'],D['h']);d.text((c[0]-20,c[1]-5),D['nome'][:14],fill='black')
 r=2.5;q=[S(CASTELO['u']+a*r,CASTELO['v']+b*r,232) for a,b in ((-1,-1),(1,-1),(1,1),(-1,1))];d.polygon(q,outline='red',fill='#caa')
 d.line([S(22,-22,0),S(22,22,0),S(-22,22,0)],fill='black',width=6)
 im.save(__import__('tempfile').gettempdir()+'/plano.png')

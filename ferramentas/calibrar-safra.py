"""Recebe JSON de safra.js e do roteiro progressao.js. Não edita parâmetros."""
from pathlib import Path
import sys,json
base,partida=[json.loads(Path(n).read_text()) for n in sys.argv[1:3]]
dias=partida['pontos'][-1]['campanha']['niveis']
faixas=[(1,2),(5,10),(20,35),(50,80),(100,150),(180,270),(300,450),(450,650)]
for i,(a,b) in enumerate(faixas):
 n=(i+1)*5
 if str(n) not in dias:break
 obs=dias[str(n)]-dias[str(max(1,n-5))]
 piso=sum(x['piso']/24 for x in base['caminho'] if n-5<x['n']<=n)
 print(n,round(obs,2),round(piso,2),round(((a+b)/2-(sum(faixas[i-1])/2 if i else 0))/max(obs,.01),2))

# Ajuste local da duração após a primeira rodada. A fase inicial é ajustada em horas.
def marcos(nome):
 p=json.loads(Path(nome).read_text())['pontos'][-1]
 return [p['campanha']['niveis'][str(n)] for n in range(5,41,5)]
if len(sys.argv)>3:
 ativo,casual=map(marcos,sys.argv[2:4])
 def perda(f):
  erro=0
  for peso,serie in [(1,ativo),(.25,casual)]:
   for (a,b),x in zip(faixas[1:],serie[1:]):
    y=x*f+.9
    erro+=peso*((max(0,a-y,y-b)/a)**2+0.05*((y-(a+b)/2)/b)**2)
  return erro
 print('Sensibilidade',[(x,round(perda(x),5)) for x in [.8,.9,1,1.1,1.2]])
 print('Escala ideal linear',min([x/100 for x in range(80,121)],key=perda))

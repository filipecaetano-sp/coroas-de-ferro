// Castelo e escadaria monumental: a entrada de cada nível cai no eixo da escadaria, sobre o patamar, nos 40 níveis. Sem navegador.
const fs=require('fs'),vm=require('vm'),A=require('node:assert/strict'),{execFileSync}=require('child_process')
const c=vm.createContext({console,structuredClone,performance});vm.runInContext(fs.readFileSync('core.js','utf8'),c)
const cas=fs.readFileSync('castelo-arte.js','utf8');vm.runInContext(cas.slice(0,cas.indexOf('// ate(lugar) devolve'))+`;globalThis.D={CASTELO_EIXO,CASTELO_BASES,CASTELO_PECAS,CASTELO_MUNDO,ESCADARIA_X,casteloApoioX,casteloMoldura,casteloFaixa,casteloCamadas,CITY_PLAN,parcelPoint}`,c)
const {CASTELO_EIXO,CASTELO_BASES,CASTELO_MUNDO,ESCADARIA_X,casteloApoioX,casteloMoldura,casteloFaixa,CITY_PLAN,parcelPoint}=c.D
A.equal(CASTELO_EIXO.length,CASTELO_BASES.length,'um eixo por base');A.equal(ESCADARIA_X,-48)
const [ax,ay]=parcelPoint(CITY_PLAN.castelo.u+CITY_PLAN.castelo.n*.32,CITY_PLAN.castelo.v+CITY_PLAN.castelo.n*.32,CITY_PLAN.castelo.h)
let maior=0
for(let l=1;l<=40;l++){
  const x=casteloApoioX(l),eixo=x+CASTELO_EIXO[casteloFaixa(l)]*CASTELO_MUNDO,m=casteloMoldura(l),meia=m.w/2*CASTELO_MUNDO
  A.ok(Math.abs(eixo-ESCADARIA_X)<.01,'nível '+l+' fora do eixo');A.ok(Math.abs(x-ax)<=26,'nível '+l+' longe do adro: '+(x-ax).toFixed(1));maior=Math.max(maior,Math.abs(x-ax))
  // O patamar do adro (losango do lote do rei) contém o castelo inteiro, sem passar da balaustrada.
  A.ok(x-meia>-420&&x+meia<330,'nível '+l+' passa do penhasco')
}
// Medida na arte: onde a frente do castelo toca o chão em volta do eixo.
const py=`import sys,json
from PIL import Image
import numpy as np
out=[]
for b,x0,y0,e in json.loads(sys.argv[1]):
    im=Image.open('assets/castelo/frames/cast_base_%d.webp'%b).convert('RGBA');k=im.width/json.loads(sys.argv[2])[str(b)]
    a=np.asarray(im,np.float32);cx=(e-x0)*k
    # No eixo, quanto falta (em unidades) para o desenho chegar ao ponto mais baixo da frente.
    pe=lambda x:np.nonzero(a[:,x,3]>128)[0].max()
    fundo=max(pe(x) for x in range(int(cx-60*k),int(cx+60*k)));out.append([b,round((fundo-max(pe(x) for x in range(int(cx-8*k),int(cx+8*k))))/k,1)])
print(json.dumps(out))`
const larg=Object.fromEntries(CASTELO_BASES.map(b=>[b[1],c.D.CASTELO_PECAS['base_'+b[1]][0]]))
const r=JSON.parse(execFileSync('python3',['-c',py,JSON.stringify(CASTELO_BASES.map((b,i)=>[b[1],b[2],b[3],CASTELO_EIXO[i]])),JSON.stringify(larg)]))
// Ali tem de ser a entrada, com degraus no chão, e não uma parede recuada.
for(const [b,falta] of r)A.ok(falta<=26,'na base '+b+' o eixo não cai na frente do castelo: '+falta)
console.log('Castelo: 40 níveis com a entrada no eixo da escadaria; maior deslocamento do apoio '+maior.toFixed(1)+' unidades; recuo da entrada por base '+JSON.stringify(r))

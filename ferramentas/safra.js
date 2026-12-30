// cat core.js ferramentas/safra.js | node > relatorio.json
// Auditoria sem VIP ou itens. Só considera o primeiro exemplar de cada requisito.
{
const tabela=[],caminho=[],feitos={},peso=typeof SAFRA==="undefined"?[1,1,6,12]:SAFRA.pesos
const valor=v=>v.reduce((s,x,k)=>s+x*peso[k],0)
for(const [nome,id] of Object.entries(TIPO_POR_CHAVE)){
 for(let n=1;n<=MAX_LEVEL;n++){
  const {cost,sec}=levelCost(id,n),hora=unitRate(id,n),delta=hora-unitRate(id,n-1)
  tabela.push({nome,n,cost,sec,hora,dia:24*hora,teto:hora*BALANCE.hoursStored,retorno:delta>0?+(valor(cost)/(peso[PRODUCES[id]]*delta)).toFixed(2):null})
 }
}
for(let n=2;n<=MAX_LEVEL;n++){
 const custo=zero(),lista=[],tempo={}
 function precisa(t,l){
  if(t===0&&l<n)return
  for(let i=(feitos[t]|| (t===0?1:0))+1;i<=l;i++){
   for(const [k,m] of typeRequirements(t,i))precisa(k,m)
   const {sec,cost}=levelCost(t,i)
   cost.forEach((v,j)=>custo[j]+=v)
   lista.push(names[t]+' '+i);tempo[t]=(tempo[t]||0)+sec;feitos[t]=i
  }
 }
 precisa(0,n)
 const filas=buildLimit({levels:[n-1]}),horas=sum(Object.values(tempo))/3600
 caminho.push({n,custo,lista,horas,filas,piso:Math.max(horas/filas,...Object.values(tempo).map(v=>v/3600))})
}
const tropas=[],s=pioneerWorld(Date.UTC(2027,0,1))
s.levels.fill(40)
for(let i=0;i<4;i++)for(let tier=1;tier<=10;tier++){
 s.tier[i]=tier;s.army=zero();s.army[i]=100;s.hurt=s.army.slice()
 tropas.push({i,tier,treino:train(s,i,100),cura:healPlan(100,s),consumo:upkeepPerHour(s),atributos:stats[i]})
}
const estudos=[]
s.tech.fill(0)
for(let i=0;i<ACADEMIA.length;i++){
 for(let n=1;n<=researchLimit(s,i);n++){
  s.tech[i]=n-1
  const {cost,sec}=techPlan(s,i)
  if(![...cost,sec].every(x=>Number.isSafeInteger(x)&&x>=0))throw Error(ACADEMIA[i].nome+n)
  estudos.push({nome:ACADEMIA[i].nome,n,cost,sec})
 }
 s.tech[i]=0
}
const pacotes=LOJA.pacotes.map(p=>({id:p.id,centavos:p.centavos,moedas:p.moedas,mes:p.mes,horas:lojaHoras(p.itens),valor:lojaSoma(p.itens)}))
console.log(JSON.stringify({tabela,caminho,tropas,estudos,pacotes,vip:RULES.vip.niveis}))
}

// cat core.js ferramentas/risco-safra.js | SEMENTE=71 node
// Ensaios condicionais em cidades sintéticas. Sem IA, mapa, prêmios ou gastos concorrentes.
{
const seed=Number(process.env.SEMENTE||71)
let x=seed
const rand=()=>(x=x*48271%2147483647)/2147483647
const resultados=[],base=pioneerWorld(Date.UTC(2027,0,1))
base.bots=[]
for(let nivel=5;nivel<=40;nivel+=5)for(const visitas of [2,4,7,12]){
 const amostra=[]
 for(let tentativa=0;tentativa<80;tentativa++){
  const s=structuredClone(base)
  s.levels[0]=nivel
  for(const i of [2,4,8,...schools])if(nivel>=UNLOCKS[i].nivel)s.levels[i]=nivel
  for(const tipo of [1,5,6,7,3]){
   const quantidade=Math.ceil(unitLimit(s,tipo)*(.45+rand()*.55))
   for(const i of slotsOf(tipo).slice(0,quantidade))s.levels[i]=Math.ceil(nivel*(.6+.4*rand()))
  }
  s.vip.ativoAte=rand()<.5?s.t+rand()*7*24*HOURU:0
  s.tech[1]=Math.floor(rand()*researchLimit(s,1))
  s.r=zero()
  const lotacao=.3+.7*rand()
  s.army=schools.map(()=>Math.floor(armyCapacity(s)*lotacao/4))
  s.tier=s.army.map(()=>Math.min(10,1+Math.floor(nivel*rand()/4)))
  let retirado=zero(),ausente=0
  for(let dia=0;dia<7;dia++){
   const inicio=s.t,falta=rand()<1/(visitas*4)
   if(falta)ausente++
   for(let j=0;j<visitas;j++){
    accrueStock(s,inicio+Math.round(HOURU*(10+14*j/(visitas-1))))
    if(falta)continue
    const anterior=s.r.slice()
    if(s.stock.some((_,k)=>collectable(s,k)))act(s,'collect',{},s)
    s.r.forEach((v,k)=>retirado[k]+=v-anterior[k])
    // Escoar a retirada para isolar o efeito da cadência de acesso ao lote.
    s.r=zero()
   }
  }
  const frac=[.1,.25,.5,1][tentativa%4]
  const left=s.army.map(n=>Math.floor(n*(1-frac))),{w,loss}=harm(s,s.army,left)
  s.army=left;s.hurt=w
  const cura=sum(w)?healPlan(sum(w),s):{cost:zero(),sec:0},custo=cura.cost.slice()
  let fila=cura.sec
  loss.forEach((n,i)=>{if(n){const t=train(s,i,n);t.cost.forEach((v,k)=>custo[k]+=v);fila=Math.max(fila,t.sec)}})
  if([...retirado,...custo,fila].some(v=>v<0||!Number.isFinite(v)))throw Error('Ensaio fora do domínio')
  amostra.push({ausente,retirado,custo,frac,feridos:sum(w),mortos:sum(loss),fila,deficit:liquidoHora(s,1)<0,
   diasEquivalentes:equivalente(retirado)?7*equivalente(custo)/equivalente(retirado):null})
 }
 resultados.push({nivel,visitas,amostra})
}
console.log(JSON.stringify({seed,resultados}))
}

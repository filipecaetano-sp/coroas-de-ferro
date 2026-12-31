// Equipamentos do governante e Ferraria. Seis peças, quatro especializações, cinco raridades e aprimoramento +10.
// Cada peça dá o bônus de UMA especialização: nenhuma combinação é melhor em tudo. O motor é a única autoridade.
const GEAR_SLOTS=['Arma','Elmo','Armadura','Calças','Botas','Acessório']
const GEAR_LINES=[
  {id:'militar',nome:'Militar',efeito:'ataque',set:'Conquista'},
  {id:'defensiva',nome:'Defensiva',efeito:'defesa',set:'Baluarte'},
  {id:'economia',nome:'Economia',efeito:'produção',set:'Prosperidade'},
  {id:'coleta',nome:'Coleta',efeito:'carga e coleta',set:'Caravaneiro'},
]
const GEAR_RARITY=['Comum','Incomum','Rara','Épica','Lendária']
const gearState=s=>s.gear||(s.gear={next:0,items:[],worn:[0,0,0,0,0,0]})
const gearItem=(s,id)=>s.gear?.items.find(x=>x.id===id)
const gearName=x=>GEAR_SLOTS[x.slot]+' '+GEAR_LINES[x.line].set+' '+GEAR_RARITY[x.rarity].toLowerCase()+(x.plus?' +'+x.plus:'')
function gearValue(x){
  const e=RULES.equipamento
  return e.base[x.rarity]*(1+e.porTier*x.tier)*(1+e.porAprimoramento*x.plus)
}
const wornItems=s=>s.gear?s.gear.worn.map(id=>id?gearItem(s,id):null).filter(Boolean):[]
function gearBonus(s,line){
  // Chamada a cada cálculo de produção e combate: sem listas temporárias.
  const g=s.gear;if(!g)return 0
  const e=RULES.equipamento;let n=0,total=0
  for(const id of g.worn){
    if(!id)continue
    for(const x of g.items)if(x.id===id){if(x.line===line){n++;total+=gearValue(x)}break}
  }
  if(!n)return 0
  return Math.min(e.teto[line],total+(n>=6?e.conjunto[1]:n>=3?e.conjunto[0]:0))
}
const lordTier=s=>RULES.equipamento.nivelSenhor.reduce((t,n,i)=>lordLevel(s)>=n?i:t,0)
function forgeCost(s,rarity,tier){
  const e=RULES.equipamento
  return {cost:payable(s,e.custo.map(v=>v*e.porRaridade**rarity*(1+tier))),sec:e.tempoBase*4**rarity*(1+tier),mats:{id:'mat'+(rarity+1),n:e.materiais}}
}
function enhanceCost(s,x){
  const e=RULES.equipamento,n=x.plus+1,f=n*n*(1+x.rarity)*(1+x.tier)
  return {cost:payable(s,e.custoAprimorar.map(v=>v*f)),mats:{id:'mat'+(x.rarity+1),n:Math.ceil(n/3)},forja:n*2}
}
function addGear(s,slot,line,rarity,tier,plus=0){
  const g=gearState(s);check(g.items.length<RULES.equipamento.maximo,'ARMORY_FULL')
  const x={id:++g.next,slot,line,rarity,tier,plus};g.items.push(x);return x
}
// Trocar equipamento com tropas fora permitiria usar o mesmo bônus duas vezes.
const gearLocked=s=>s.jobs.some(j=>j.p)
function equipmentOrder(s,type,d,w){
  const e=RULES.equipamento,forge=s.levels[FERRARIA]||0
  if(type==='equip'){
    const x=gearItem(s,d.n);check(x,'INVALID')
    check(!gearLocked(s),'GEAR_LOCKED')
    check(lordLevel(s)>=e.nivelSenhor[x.tier],'LORD_LEVEL')
    s.gear.worn[x.slot]=x.id
  }else if(type==='unequip'){
    check(Number.isInteger(d.i)&&d.i>=0&&d.i<6&&s.gear?.worn[d.i],'INVALID')
    check(!gearLocked(s),'GEAR_LOCKED');s.gear.worn[d.i]=0
  }else if(type==='forge'){
    const {i:slot,line,rarity,tier}=d
    check([slot,line,rarity,tier].every(Number.isInteger)&&slot>=0&&slot<6&&line>=0&&line<4&&rarity>=0&&rarity<5&&tier>=0&&tier<5,'INVALID')
    check(forge>0&&forge>=e.forjaPorRaridade[rarity]&&forge>=e.forjaPorTier[tier],'REQUIREMENT')
    check(lordLevel(s)>=e.nivelSenhor[tier],'LORD_LEVEL')
    check(!s.jobs.some(j=>j.q==='forge'),'QUEUE_BUSY')
    check(gearState(s).items.length<e.maximo,'ARMORY_FULL')
    const c=forgeCost(s,rarity,tier)
    check(itemCount(s,c.mats.id)>=c.mats.n,'NO_MATERIAL')
    check(c.cost.every((v,k)=>v<=s.r[k]),'INSUFFICIENT_RESOURCES')
    modifyItem(s,c.mats.id,-c.mats.n)
    const j={kind:'forge',q:'forge',i:slot,line,rarity,tier,mats:c.mats,cost:c.cost,id:++s.id,start:s.t,end:s.t+1000*c.sec}
    book(s,c.cost.map(v=>-v),'Forja',custoFila(j))
    s.jobs.push(j)
  }else if(type==='enhance'){
    const x=gearItem(s,d.n);check(x&&x.plus<e.aprimoramentoMax,'REQUIREMENT')
    check(!gearLocked(s),'GEAR_LOCKED')
    const c=enhanceCost(s,x)
    check(forge>=c.forja,'REQUIREMENT')
    check(itemCount(s,c.mats.id)>=c.mats.n,'NO_MATERIAL')
    check(c.cost.every((v,k)=>v<=s.r[k]),'INSUFFICIENT_RESOURCES')
    modifyItem(s,c.mats.id,-c.mats.n)
    book(s,c.cost.map(v=>-v),'Aprimoramento',{classe:'enhance',material:{...c.mats}})
    x.plus++
  }else if(type==='salvage'){
    const x=gearItem(s,d.n);check(x&&!s.gear.worn.includes(x.id),'REQUIREMENT')
    modifyItem(s,'mat'+(x.rarity+1),e.desmanche)
    s.gear.items.splice(s.gear.items.indexOf(x),1)
  }else if(type==='combine'){
    const n=/^mat([1-4])$/.exec(d.item||'')?.[1]
    check(n,'INVALID')
    check(forge>0&&forge>=e.forjaPorRaridade[+n],'REQUIREMENT')
    check(itemCount(s,d.item)>=e.fundir,'NO_MATERIAL')
    modifyItem(s,d.item,-e.fundir);modifyItem(s,'mat'+(+n+1),1)
  }
}
const validForge=(j:any)=>[[j.i,6],[j.line,4],[j.rarity,5],[j.tier,5]].every(([v,n])=>Number.isInteger(v)&&v>=0&&v<n)&&/^mat[1-5]$/.test(j.mats?.id)&&Number.isInteger(j.mats.n)&&j.mats.n>0
function finishForge(s,j){
  if(gearState(s).items.length<RULES.equipamento.maximo){addGear(s,j.i,j.line,j.rarity,j.tier);return}
  // Arsenal cheio (save antigo): a forja nunca falha ao terminar; recursos e materiais voltam.
  devolverCusto(s,j,1,'Forja · arsenal cheio','arsenal')
  devolverMateriais(s,j)
}
function devolverMateriais(s,j){
  const {id,n}=j.mats,cabe=Math.min(n,itemLimit-itemCount(s,id))
  if(cabe)modifyItem(s,id,cabe,'devolucao')
  if(n>cabe&&(s.human||s.story||s.seat===-1)){
    postAdd(s,{id:'forja-'+j.id,cat:'presentes',titulo:'Materiais da forja',importante:true,
      texto:'Libere espaço na mochila para recolher os materiais devolvidos.',itens:{[id]:n-cabe}})
  }
}
function validGear(s){
  if(s.gear===undefined)return true
  const g=s.gear,n=v=>Number.isSafeInteger(v)&&v>=0,e=RULES.equipamento
  return n(g.next)&&Array.isArray(g.items)&&g.items.length<=e.maximo&&new Set(g.items.map(x=>x.id)).size===g.items.length&&
    g.items.every(x=>n(x.id)&&x.id<=g.next&&n(x.slot)&&x.slot<6&&n(x.line)&&x.line<4&&n(x.rarity)&&x.rarity<5&&n(x.tier)&&x.tier<5&&n(x.plus)&&x.plus<=e.aprimoramentoMax)&&
    Array.isArray(g.worn)&&g.worn.length===6&&g.worn.every((id,slot)=>id===0||g.items.some(x=>x.id===id&&x.slot===slot))
}
// Peças do sistema antigo (uma por comandante) viram peças equivalentes, sem perda.
const LEGACY_GEAR=[{slot:0,line:0},{slot:5,line:3},{slot:2,line:1}]
function migrateGear(b){
  const old=b.region?.gear
  if(!Array.isArray(old)||!old.slice(0,3).some(Boolean))return
  LEGACY_GEAR.forEach((d,i)=>{if(old[i]){const x=addGear(b,d.slot,d.line,2,0,4);if(!b.gear.worn[d.slot])b.gear.worn[d.slot]=x.id;old[i]=0}})
}

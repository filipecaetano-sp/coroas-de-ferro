function initial(t: number) {
  return {
    bots: [] as any[],
    base: home.slice(),
    next: 0,
    start: t,
    human: false,
    schema: 3, mapRevision, economyRevision:ECONOMY.revision,
    estates: estates(),
    cup: season(t),
    court:courtState(), royalRole:-1, imperialHistory:[] as any[],
    region: district(t),
    v: 0,
    t,
    id: 0,
    r: [1500, 1500, 600, 200],
    levels: names.map((_, i) => +[0, 2, 4, 13].includes(i)),
    foodCarry: 0,
    tier: [1,1,1,1],
    traps: 0,
    branch: [0,0,0],
    stock: zero(),
    held: names.map(()=>0),
    stockCarry: zero(),
    army: [20, 0, 0, 0],
    hurt: zero(),
    dead: zero(),
    trained: 0,
    lordXP: 0, lordClaimed: 0,
    healed: 0,
    taken: false,
    won: false,
    returned: false,
    second: false,
    tech: research.map(()=>0),
    jobs: [] as any[],
    mail: [] as any[],
    ledger: [] as any[],
    used: {} as Record<string, number>,
    pending: zero(),
    boost: 4,
    inventory: {} as Record<string,number>,
    audit: [] as any[],
    dailyNext: t+day,
    dailyStep: 0,
    activity: activityState(t),
    strategy: strategyState(t),
    reward: 0,
    aid: 0,
    skip: false,
    fav: [] as number[][],
  }
}
type State = ReturnType<typeof initial> & { pioneer?: boolean; story?: any;perfil?: any;layout?: any[]; demolitionPeaks?: number[] }
// Progression constants share one economy between the local game and test server.
function storageAt(l){
  return l<=5 ? 2000+1000*l : l<=10 ? Math.floor(7000*1.55**(l-5)) :
    Math.floor(7000*1.55**5*(1+(l-10)/5)**2)
}
function protectedAt(l){
  return l?storageAt(l):0
}
// Limite numérico de segurança. limiteLocal rege a retirada dos produtores e a abertura de pacotes.
const cap = s => 1e12,
  beds = s => Math.floor(slotsOf(3).reduce((a,i)=>a+HOSPITAL_BEDS*(s.levels[i]||0),0)*(1+RULES.maestria.leitosPorNivel*(s.tech?.[14]||0)+estudo(s,'leitos'))),
  rate10 = (s,i) => Math.round(baseRate(s,i)*10*(1+modifierSum(s,'producao',{k:i}))),
  rate = (s,i) => rate10(s,i)/10
// Teto da produção acumulada: horas das construções produtoras, mais o que Celeiros e silos acrescenta.
const hoursStored=s=>BALANCE.hoursStored*(1+estudo(s,'acumulo'))
function produceCap(s,i){return Math.floor(rate(s,i)*hoursStored(s))}
// Produção por construção: cada produtor acumula o próprio estoque (s.held, em recurso/3.600.000)
// até o teto configurado. s.stock continua sendo o total por recurso.
const HOURU=3600000
function unitRate10(s,i){return unitRate(typeOf(i),s.levels[i]||0)*10*(1+modifierSum(s,'producao',{k:PRODUCES[typeOf(i)]}))}
function unitCap(s,i){return Math.floor(HOURU*unitRate10(s,i)*hoursStored(s)/10)}
// Os lotes produtores nunca mudam: calculados uma vez (a simulação chama isto milhares de vezes).
const PRODUCER_SLOTS=[0,1,2,3].map(k=>names.map((_,i)=>i).filter(i=>PRODUCES[typeOf(i)]===k))
// Produção por hora de cada lote produtor em cada nível (tabela de leitura do trecho mais repetido).
const SLOT_RATES=names.map((_,i)=>PRODUCES[typeOf(i)]===undefined?null:Array.from({length:MAX_LEVEL+1},(_,l)=>unitRate(typeOf(i),l)*10))
function producers(s,k){const a:number[]=[];for(const i of PRODUCER_SLOTS[k])if(s.levels[i]>0)a.push(i);return a}
function balanceHeld(s,de=0,ate=4){
  for(let k=de;k<ate;k++){
    let sum=0,built=0
    for(const i of PRODUCER_SLOTS[k]){
      if(s.levels[i]>0){sum+=s.held[i];built++}else if(s.held[i])s.held[i]=0
    }
    const total=s.stock[k]
    if(!built||total===sum)continue
    const units=producers(s,k)
    // As sobras de arredondamento também são repartidas: sem isso soma e total nunca fechavam e este
    // ajuste caro se repetia a cada passo da simulação.
    if(sum>total){
      let left=total
      for(const i of units){s.held[i]=Math.floor(s.held[i]*(total/sum));left-=s.held[i]}
      for(const i of units)if(left>0&&s.held[i]<unitCap(s,i)){const n=Math.min(left,unitCap(s,i)-s.held[i]);s.held[i]+=n;left-=n}
      continue
    }
    // Estoque sem dono (save antigo, demolição, concessão): vai para quem tem espaço.
    const room=units.map(i=>Math.max(0,unitCap(s,i)-s.held[i]))
    let free=0;for(const v of room)free+=v
    const give=Math.min(total-sum,free)
    if(give>0){
      let left=give
      units.forEach((i,n)=>{const v=Math.min(left,room[n],Math.floor(give*(room[n]/free)));s.held[i]+=v;room[n]-=v;left-=v})
      units.forEach((i,n)=>{if(left>0&&room[n]>0){const v=Math.min(left,room[n]);s.held[i]+=v;left-=v}})
    }
  }
}
// Área de trabalho reaproveitada: a produção é o trecho mais repetido da simulação e não deve alocar.
const RATE_SCRATCH:number[]=[]
function accrueStock(s,end) {
  // Bônus de produção ou VIP que termina no meio do intervalo: acumula em trechos, também offline.
  const fimBonus=s.buffs?.producao||0,fimVip=s.vip?.ativoAte||0
  let corte=fimBonus>s.t?fimBonus:Infinity
  if(fimVip>s.t&&fimVip<corte)corte=fimVip
  if(corte<end){accrueStock(s,corte);return accrueStock(s,end)}
  // Uma conta antiga pode ter mais soldados que o limite atual. Manter
  // consumo × milissegundos exato, mesmo numa ausência de anos. Os cortes
  // numéricos não são viradas extras de atividade nem revisões da cidade.
  if(end-s.t>day){
    const janela=Math.max(1,Math.floor(Number.MAX_SAFE_INTEGER/2/Math.max(1000000,upkeepPerHour(s))))
    while(end-s.t>janela)acumularLotes(s,s.t+janela)
  }
  acumularLotes(s,end)
  syncActivity(s)
  syncStrategy(s)
}
function acumularLotes(s,end){
  const elapsed=Math.max(0,end-s.t),inicio=s.start||0
  balanceHeld(s)
  // O bônus geral de produção é o mesmo para todos os lotes: calculado uma vez por passo. Cada recurso soma o próprio estudo.
  const geral=1+modifierSum(s,'producao'),horas=hoursStored(s)
  const rates=RATE_SCRATCH
  // Só o hospedeiro que pediu conciliação paga pelas cópias de telemetria.
  const anterior=stockWatcher&&elapsed?s.stock.slice():null
  let sustento=0
  for(let k=0;k<4;k++){
    const units=PRODUCER_SLOTS[k],e=ESTUDO_RECURSO[k],bonus=geral+(s.tech[e.i]||0)*e.v
    // Frações legadas em décimos de unidade interna permanecem no save.
    // Só a comida precisa do total de todos os lotes para repartir o consumo.
    let fator=1
    if(k===1){
      let gross=0
      for(let n=0;n<units.length;n++){
        const i=units[n],l=s.levels[i],v=l>0?SLOT_RATES[i]![l]*bonus:0
        rates[n]=v;gross+=v
      }
      const consumo=upkeepPerHour(s),net=gross-10*consumo
      // Consumo integral enquanto há produção suficiente, inclusive com o lote cheio.
      sustento=consumo*elapsed
      if(net<0){
        // Subtrair dois acumulados da produção também no déficit. Arredondar o
        // intervalo isolado perdoava uma fração a cada sincronização.
        const ritmo=gross/10,inteiro=Math.floor(ritmo),fracao=ritmo-inteiro
        const produzido=inteiro*elapsed+(Math.floor(fracao*(end-inicio))-Math.floor(fracao*(s.t-inicio)))
        const need=sustento-produzido,taken=Math.min(s.stock[k],need)
        const rest=need-taken+(s.foodCarry||0)
        s.foodCarry=rest%HOURU
        const piso=Math.min(reserve(s),SAFRA.reservaHoras*consumo,s.r[1])
        const debito=Math.min(s.r[1]-piso,Math.floor(rest/HOURU))
        s.r[1]-=debito
        if(debito&&flowWatcher)flowWatcher([0,-debito,0,0],'Manutenção militar',end,null,s,origemFluxo(s))
        // Ordem estável de lote. Redistribuir proporcionalmente o saldo a cada
        // passo mudava as frações de cada fazenda conforme o número de acessos.
        let falta=taken
        for(let n=0;n<units.length&&falta>0;n++){
          const i=units[n],v=Math.min(s.held[i],falta)
          s.held[i]-=v;falta-=v
        }
        s.stock[k]-=taken
        sustento=produzido+taken
        continue
      }
      if(!(net>0))continue
      fator=net/gross
    }
    for(let n=0;n<units.length;n++){
      const i=units[n],l=s.levels[i]
      if(!l)continue
      const taxa=k===1?rates[n]:SLOT_RATES[i]![l]*bonus
      const have=s.held[i],top=Math.floor(HOURU*taxa*horas/10)
      if(have>=top)continue
      // Diferença de dois acumulados desde o início do reino: a soma das partes é sempre igual ao todo, com qualquer passo.
      const ritmo=taxa*fator/10,next=Math.min(top,have+(elapsed?Math.floor(ritmo*(end-inicio))-Math.floor(ritmo*(s.t-inicio)):0))
      s.held[i]=next
      s.stock[k]+=next-have
    }
  }
  if(anterior){
    const emitido=s.stock.map((v,k)=>v-anterior[k])
    emitido[1]+=sustento
    if(emitido.some(Boolean))stockWatcher(s,'producao',emitido,end)
    if(sustento)stockWatcher(s,'sustento',[0,-sustento,0,0],end)
    if(s.estates.lands.length){
      const de=taxes(s,s.t),tributo=taxes(s,end).map((v,k)=>v-de[k])
      if(tributo.some(Boolean))stockWatcher(s,'tributo',tributo,end)
    }
  }
  s.t=end
}
function lordXPFor(level){let n=Math.max(0,Math.min(LORD_MAX,level)-1);return 50*n*n+60*n}
function lordLevel(s){
  let lo=1,hi=LORD_MAX
  while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(lordXPFor(mid)<=s.lordXP)lo=mid;else hi=mid-1}
  return lo
}
function addLordXP(s,n){
  if(Number.isSafeInteger(n)&&n>0)s.lordXP=Math.min(lordXPFor(LORD_MAX),(s.lordXP||0)+n)
}
function buildXP(i,l){return i===0?100+40*l:40+12*l}
function researchXP(l){return 40+10*l}
function legacyLordXP(s){
  let xp=0
  for(let i=0;i<s.levels.length;i++)for(let l=1;l<=Math.min(MAX_LEVEL,s.levels[i]);l++)if(i||l>1)xp+=buildXP(i,l)
  for(const rank of s.tech)for(let l=1;l<=Math.min(MAX_LEVEL,rank);l++)xp+=researchXP(l)
  return Math.min(lordXPFor(LORD_MAX),xp+Math.min(30000,s.region.wins*40)+Math.min(20000,s.reward*40))
}
function lordPrize(level){
  const n=Math.max(1,Math.floor(level/5))
  const horas=RULES.senhor.aceleracaoInicial[n-1]??n
  return {wood500:n*n,food500:n*n,stone250:n*n,iron125:n*n,...(horas>=1?{speed3600:Math.floor(horas)}:{}),...(horas%1?{speed300:Math.round(horas%1*12)}:{}),...(level%10===0?{shield8:1}:{})}
}
function claimLord(s){
  const level=(s.lordClaimed+1)*5
  check(level<=lordLevel(s)&&level<=LORD_MAX,'REQUIREMENT')
  const prize=lordPrize(level)
  for(const [id,n] of Object.entries(prize))check(itemCount(s,id)+n<=itemLimit,'ITEM_LIMIT')
  for(const [id,n] of Object.entries(prize))modifyItem(s,id,n)
  s.lordClaimed++
}
function economyBonus(n){return ECONOMY.researchEconomyEarly*Math.min(10,n)+ECONOMY.researchEconomyLate*Math.max(0,n-10)}
function armyCapacity(s){
  const l=s.levels[0]
  return ECONOMY.armyBase+ECONOMY.armyCastleLinear*l+ECONOMY.armyCastleSquare*l*l+
    ECONOMY.armySchool*sum(schools.map(i=>s.levels[i]))+ECONOMY.armyAssembly*s.levels[15]
}
// A borrowed reinforcement belongs to its originating city; wounds reserved
// for the hospital are already represented by the loan or a returning march.
function armyCommitted(s){
  return sum(s.army)+sum(s.hurt)+s.region.loan+sum(s.jobs.filter(j=>j.p||j.kind==='train'||j.kind==='heal').flatMap(j=>[...(j.a||[]),...(j.wounds||[])]))
}
function armySpace(s){return Math.max(0,armyCapacity(s)-armyCommitted(s))}
// Os feridos são tratados na ordem das classes; o custo é uma fração do treino no degrau atual.
function healCost(s,n){
  const c=[0,0,0,0];let rest=n
  s.hurt.forEach((v,u)=>{const q=Math.min(v,rest);rest-=q;if(q)payable(s,TRAIN_COST[u]).forEach((x,k)=>c[k]+=x*q*tierPrice(tierOf(s,u))*RULES.tropa.curaFracao)})
  const paga=1-estudo(s,'custoCura');return c.map(v=>Math.max(0,Math.ceil(v*paga-1e-9)))
}
function healMax(s){
  let lo=0,hi=sum(s.hurt)
  // O caso comum é poder pagar por todos: evita a busca.
  if(!hi||healCost(s,hi).every((v,k)=>v<=s.r[k]))return hi
  hi--
  while(lo<hi){const m=Math.ceil((lo+hi)/2);if(healCost(s,m).every((v,k)=>v<=s.r[k]))lo=m;else hi=m-1}
  return lo
}
function healPlan(n,s){
  if(!s)return {cost:[0,n*4,0,0],sec:n*2}
  let faltam=n,treino=0
  for(let i=0;i<4&&faltam;i++){
    const qtd=Math.min(faltam,s.hurt[i]);faltam-=qtd
    if(qtd)treino+=train(s,i,qtd).sec
  }
  const teto=faltam?2*n:Math.max(1,Math.floor(treino*SAFRA.curaMax))
  return {cost:healCost(s,n),sec:Math.min(teto,modifierTime(s,'heal',n*2))}
}
function liquidoHora(s,i){return rate(s,i)-(i===1?upkeepPerHour(s):0)}
function stockFullHours(s,i){
  const r=liquidoHora(s,i)
  if(r<=0)return Infinity
  // O último lote a encher dita a hora. Uma fazenda cheia não repassa a taxa às outras.
  const fator=r/rate(s,i)
  let falta=0
  for(const j of PRODUCER_SLOTS[i])if(s.levels[j]){
    const porHora=unitRate10(s,j)*fator/10
    if(porHora>0)falta=Math.max(falta,(unitCap(s,j)-s.held[j])/HOURU/porHora)
  }
  return falta
}
function funding(s,c){
  // Simulated financing by existing stock/reserve and further production.
  // If the resource cannot fit, it must be unlocked first, never "wait forever".
  const missing=c.map((v,k)=>Math.max(0,v-s.r[k]))
  const available=c.map((v,k)=>Math.floor(s.stock[k]/3600000)+s.pending[k])
  const remaining=missing.map((v,k)=>Math.max(0,v-available[k]))
  const hours=c.map((v,k)=>{
    if(!missing[k])return 0
    if(v>limiteLocal(s,k))return Infinity
    const taxa=liquidoHora(s,k)
    return remaining[k]===0?0:taxa>0?remaining[k]/taxa:Infinity
  })
  return {missing,available,remaining,hours,eta:Math.max(...hours)}
}
function nextInvestment(s,target=0){
  const seen=new Set(),visit=i=>{
    if(seen.has(i)||s.levels[i]>=MAX_LEVEL)return null
    seen.add(i)
    const d=plan(s,i)
    if(s.jobs.some(j=>j.kind==='build'&&j.i===i))return {i,d,inProgress:true}
    for(const [b,n] of d.req)if(s.levels[b]<n){const x=visit(b);if(x)return x}
    return {i,d,inProgress:false}
  }
  return visit(target)
}
function aidPlan(s){
  const l=s.levels[0],scale=1+Math.floor(Math.max(0,l-5)/5)
  return [150,200,90,20].map((v,k)=>{
    const grant=v*scale
    return Math.max(0,Math.min(grant,grant*2-s.r[k]-Math.floor(s.stock[k]/3600000)-s.pending[k]))
  })
}
function aidTroops(s){return (!s.pioneer||s.levels[2])&&!armyCommitted(s)?Math.min(10,armySpace(s)):0}
function buildLimit(s){return s.levels[0]>=20?3:s.levels[0]>=10?2:1}
function freeBuildQueue(s){return ['build','build2','build3'].slice(0,buildLimit(s)).find(q=>!s.jobs.some(j=>j.q===q))}
// Controlled dismantling uses the existing construction queue. Actual level
// changes only at completion, and all requirements are checked again then.
function demolitionBlock(s,i,finishing=false){
  if(!Number.isInteger(i)||i<=0||i>=names.length||!s.levels[i])return 'Construção protegida ou inexistente.'
  if(s.levels[0]<3)return 'Disponível a partir do Castelo nível 3.'
  const l=s.levels[i],target=l-1
  if(!target&&[1,4,5,6,7,12,13].includes(i))return 'O último nível é necessário para a economia ou defesa.'
  if(!finishing&&s.jobs.some(j=>j.kind==='build'&&j.i===i))return 'Já existe uma obra neste edifício.'
  if(!finishing&&!freeBuildQueue(s))return 'Todas as filas de obra estão ocupadas.'
  if((i===3&&s.jobs.some(j=>j.kind==='heal'))||(i===8&&s.jobs.some(j=>j.kind==='tech'))||
    (schools.includes(i)&&s.jobs.some(j=>j.kind==='train'&&schools[j.i]===i)))return 'Conclua a atividade deste edifício primeiro.'
  const shadow={...s,levels:s.levels.slice()};shadow.levels[i]=target
  if(s.tech.some((n,k)=>n>researchLimit(shadow,k)))return 'Este nível é necessário para manter as pesquisas.'
  if(armyCapacity(shadow)<armyCapacity(s)&&armyCommitted(s)>armyCapacity(shadow))return 'O exército excederia a nova capacidade.'
  if(i===3&&beds(shadow)<sum(s.hurt)+s.region.reserved+sum(s.jobs.flatMap(j=>j.wounds||(j.kind==='heal'?j.a:[]))))return 'Não há leitos suficientes.'
  if(i===14&&s.estates.lands.length>territoryLimit(shadow))return 'O limite de territórios seria excedido.'
  if(i===12&&s.region.breach>100*target)return 'Repare o muro antes de reduzir seu nível.'
  // Retain the requirements of the current castle and every existing or
  // queued upgrade; compare before/after so imported starter layouts survive.
  for(let k=0;k<names.length;k++){
    if(k===i)continue
    const l0=s.levels[k],pending=s.jobs.some(j=>j.kind==='build'&&!j.demolition&&j.i===k)
    if(!l0&&!pending)continue
    for(const n of [...new Set([...(l0>(k===0?1:0)?[l0-1]:[]),...(pending?[l0]:[])])]){
      const before={...s,levels:s.levels.slice()},after={...shadow,levels:shadow.levels.slice()}
      before.levels[k]=after.levels[k]=n
      const old=plan(before,k).req.find(([b])=>b===i)?.[1]||0
      const req=plan(after,k).req.find(([b])=>b===i)?.[1]||0
      if(req>old)return names[k]+' depende deste nível.'
    }
  }
  return ''
}
function demolitionPlan(s,i){
  if(!Number.isInteger(i)||i<=0||i>=names.length||!s.levels[i])return {sec:0,target:0}
  const preview={...s,levels:s.levels.slice()};preview.levels[i]--
  return {target:preview.levels[i],sec:Math.max(15,Math.min(14400,Math.ceil(plan(preview,i).sec*.12)))}
}
function trainingLimit(s,u){return Math.max(Math.min(1000,100+Math.max(0,s.levels[schools[u]]-5)*25),Math.floor(armyCapacity(s)*RULES.tropa.loteParcela))+tentBonus(s)[0]}
function marchLimit(s){return Math.min(3,1+s.tech[0])}
function doctrineBonus(n){return .05*Math.min(10,n)+.025*Math.max(0,n-10)}
function logisticsExtra(n){return Math.max(0,n-2)}
function castleRank(l){return l<=10?'Fundação':l<=20?'Expansão':l<=30?'Domínio':'Soberania '+(l-30)}
function talentLimit(s){return Math.min(TALENT_MAX,4+Math.floor(Math.max(0,s.levels[0]-5)/2))}
function talentXP(rank){return rank<=4?20*rank:80+30*(rank-4)*(rank-3)/2}
function collectable(s,i) {return Math.max(0,Math.min(Math.floor(s.stock[i]/3600000),espacoLocal(s,i)))}
function collectableUnit(s,i){const k=PRODUCES[typeOf(i)];return k===undefined?0:Math.max(0,Math.min(Math.floor(s.held[i]/3600000),collectable(s,k)))}
function compactHistory(s){ s.mail=s.mail.slice(0,200); s.ledger=s.ledger.slice(-300) }
function quest(s) {
  if (s.pioneer) return chapter(s)
  return [
    s.levels[1],
    s.taken,
    s.levels[0] >= 2,
    s.trained >= 10,
    s.won,
    s.returned,
    s.levels[3],
    s.healed || (s.returned && !sum(s.hurt) && !s.jobs.some((j) => j.kind === 'heal')),
    s.second,
  ].findIndex((x) => !x)
}
function lateCastleNeeds(n) {
  if(n<10)return [[12,n],[4,n],...([[[8,4],[1,4]],[[3,4],[5,5]],[[8,6],[6,6]],[[2,7],[7,7]],[[8,8],[11,7]]][n-5] || [])]
  // Rotate supporting institutions. Every five levels, economy and academy
  // must be close behind the castle; no circular dependency on the next castle.
  const groups=[[1,5],[6,7],[2,3],[9,10],[8,11,13,14,15]]
  const req=[[12,n],[4,n],...groups[(n-10)%5].map(i=>[i,n-1])]
  if(n%5===0)req.push([8,n-1],[1,n-2],[5,n-2],[6,n-2],[7,n-2])
  return [...new Map(req.map(([i,l])=>[i,[i,Math.max(l,...req.filter(x=>x[0]===i).map(x=>x[1]))]])).values()]
}
function lateFactor(n){return (1+(n-9)/5)**2}
function plan(s,i){
  const n=s.levels[i]
  if(n>=MAX_LEVEL)return {cost:zero(),sec:0,req:[] as number[][]}
  const type=typeOf(i),d=levelCost(type,n+1)
  const req=typeRequirements(type,n+1).filter(([k,l])=>bestLevel(s,k)<l)
  const trava=castleLock(s,i)
  if(trava){const k=req.findIndex(x=>x[0]===0);if(k<0)req.unshift([0,trava]);else req[k]=[0,Math.max(trava,req[k][1])]}
  return {cost:estudoReduz(s,'custoObra',d.cost),sec:royalTime(s,'build',d.sec),req}
}
// Pedra e ferro só entram em custos depois que a produção existe; antes, viram madeira.
function payable(s,c){
  c=c.slice()
  for(const [k,t] of [[2,6],[3,7]])if(!bestLevel(s,t)){c[0]+=c[k];c[k]=0}
  return c
}
// Nível mais alto que a Academia (e, nos estudos novos, o castelo) permite agora.
function researchLimit(s,i){
  const l=s.levels[8]
  if(i>=16){const e=ACADEMIA[i];return l<e.academia||s.levels[0]<(e.castelo||1)?0:Math.min(e.maximo,1+Math.floor((l-e.academia)/(e.passo||1)))}
  if(i>=10){const req=RULES.maestria.requisitos[i-10];return l<req?0:Math.min(10,l-req+1)}
  if(i>=3)return Math.min(10,Math.floor(l/(i===5?3:2)))
  return i===0?(l>=5?2+Math.floor(Math.max(0,l-10)/5):Math.min(1,l)):l
}
// Possibilidades com Academia no nível máximo permitido. Pré-requisitos de cada ramo continuam valendo.
function marcosCastelo(n:number){
  const estudos=(nivel:number)=>({levels:{0:nivel,8:nivel>=UNLOCKS[8].nivel?nivel:0}})
  const antes=estudos(n-1),depois=estudos(n)
  return [...ACADEMIA.filter((_,i)=>!researchLimit(antes,i)&&researchLimit(depois,i)>0).map(e=>e.nome),
    ...CACA_IDS.filter(e=>Math.max(CACA.castelo,cacaEspecie(e).castelo)===n).map(cacaNome)]
}
function techPlan(s,i){
  const rank=s.tech[i],preco=c=>estudoReduz(s,'custoPesquisa',payable(s,c.map(v=>Math.round(v))))
  if(i>=16){const e=ACADEMIA[i],f=ESTUDO_FAIXAS[e.faixa!],m=f.cresce**rank;return {cost:preco(f.custo.map((v,k)=>v*m*(e.peso?.[k]??1))),sec:royalTime(s,'tech',Math.round(f.segundos*f.cresceTempo**rank)),storage:0}}
  if(i>=10){const m=RULES.maestria,f=m.crescimento**rank;return {cost:preco(m.custoBase.map(v=>v*f)),sec:royalTime(s,'tech',m.tempoBase+m.tempoPasso*rank),storage:0}}
  const {base,cresce,segundos,passo}=SAFRA.estudo,ultimo=segundos.length-1
  if(!s.pioneer&&rank<=ultimo)return {cost:preco(base),storage:0,sec:royalTime(s,'tech',24)}
  const factor=rank<=ultimo?cresce**rank:cresce**ultimo*lateFactor(rank)
  const sec=rank<=ultimo?segundos[rank]:segundos[ultimo]+(rank-ultimo)*passo
  return {cost:preco(base.map(v=>v*factor)),sec:royalTime(s,'tech',sec),storage:0}
}
function rallyDelay(s){return Math.max(3,15-2*s.levels[15])}
const TRAIN_COST=SAFRA.treino
function train(s, u, n) {
  return {
    cost: payable(s,TRAIN_COST[u]).map(v=>Math.round(v*n*tierPrice(tierOf(s,u))*(1-estudo(s,'custoTreino')))),
    sec: royalTime(s,'train',Math.ceil((n*(2+u)*tierPrice(tierOf(s,u))*(1+Math.max(0,s.levels[0]-5)*.5))/((1+.2*(s.levels[schools[u]]-1))*(1+tentBonus(s)[1])))),
  }
}
function check(ok, code = 'INVALID') {
  if (!ok) throw Error(code)
}
// Telemetria local: quem hospeda o motor pode observar o fluxo de recursos; o motor não depende disso.
let flowWatcher = null
let stockWatcher = null
// O segundo observador recebe as contas fora do caixa em unidades de 1/HOURU.
let marchWatcher = null
let itemWatcher = null
let valueWatcher = null
// O motor executa cada decisão de modo síncrono. O escopo vale só
// durante a operação, inclusive se ela lançar uma exceção.
let escopoEconomico=''
function comOrigem(origem,executar){
  const anterior=escopoEconomico
  escopoEconomico=anterior||origem
  try{return executar()}finally{escopoEconomico=anterior}
}
const cidadeIA=b=>!b.human&&(!!b.ia||b.seat>=0)
function origemFluxo(b){
  if(escopoEconomico)return escopoEconomico
  if(cidadeIA(b))return 'ia'
  // Pilhas são fungíveis. Depois de uma injeção sintética não atribuir
  // conversões dessa conta à coorte gratuita, mesmo depois de recarregar.
  if(Array.isArray(b.audit)&&b.audit.some(x=>x?.target===0))return 'administracao'
  const c=b.carteira
  if(c?.ambiente==='ensaio'&&c.seq&&Object.keys(c.pedidos||{}).length)return 'ensaio'
  return 'organica'
}
function watchFlows(f,estoques=null,marchas=null,itens=null,valores=null) {
  flowWatcher=f
  stockWatcher=estoques&&((b,evento,d,t)=>estoques(b,evento,d,t,origemFluxo(b)))
  marchWatcher=marchas&&((b,j,evento,d)=>marchas(b,j,evento,d,j.saqueIA?'ia':origemFluxo(b)))
  itemWatcher=itens&&((b,conta,evento,id,n)=>itens(b,conta,evento,id,n,origemFluxo(b)))
  valueWatcher=valores&&((b,conta,evento,d,ator=b)=>valores(b,conta,evento,d,origemFluxo(ator)))
}
function registrarValor(b,conta,evento,n){
  if(valueWatcher&&n)valueWatcher(b,conta,evento,[n,0,0,0])
}
// Retrato sob demanda. A dívida é um passivo, não se soma à carteira.
// As quatro posições de fundo são recursos, as demais contas são escalares.
function posicaoValores(cidades,casas){
  const agregar=(a,n)=>Number.isSafeInteger(a+n)?a+n:String(BigInt(a)+BigInt(n))
  const saldos={carteira:0,divida:0,merito:0,fundo:zero()}
  for(const b of cidades){
    saldos.carteira=agregar(saldos.carteira,b.carteira?.saldo||0)
    saldos.divida=agregar(saldos.divida,b.carteira?.divida||0)
    saldos.merito=agregar(saldos.merito,b.strategy?.merit||0)
  }
  for(const a of casas)a.fundo?.forEach((v,k)=>saldos.fundo[k]=agregar(saldos.fundo[k],v))
  return saldos
}
// Quantidades em trânsito. Enquanto ocupa o ponto, loot é reserva e saque
// viaja à parte. Na volta, o saque já faz parte de loot e só discrimina a origem.
function cargasMarcha(j){
  const partes=[]
  const incluir=(tipo,d)=>{if(d&&d.some(Boolean))partes.push({tipo,d:d.slice()})}
  incluir('caravana',j.load)
  incluir('aliado',j.allyLoot)
  if(j.action==='gather'){
    const reserva=j.kind==='hold'
    if(!reserva&&j.venceu&&j.saque===undefined){
      // Retorno salvo pela versão que somava os dois valores e apagava a parcela.
      incluir('mista-antiga',j.loot)
    }else{
      const local=j.loot?.slice()||zero()
      if(j.saque){
        const k=tile(j.p).k,saque=zero()
        saque[k]=reserva?j.saque:Math.min(j.saque,local[k])
        if(!reserva)local[k]-=saque[k]
        incluir('saque-ponto',saque)
      }
      incluir(reserva?'reserva':'coleta',local)
    }
  }else{
    const tipo=j.alvo?'cacada':j.ponto?'saque-ponto':j.action==='raid'?'saque-cidade':
      j.action==='wrally'||j.rally?'saque-conjunto':'pve'
    incluir(tipo,j.loot)
  }
  return partes
}
// Retrato somente sob demanda. O reforço pertence ao remetente mesmo no
// castelo aliado. Os feridos em trânsito ainda não estão no hospital.
function posicaoMarchas(cidades){
  const cargas={},reforcos={out:zero(),hold:zero(),back:zero(),feridos:zero()}
  for(const b of cidades)for(const j of b.jobs){
    if(!j.p)continue
    for(const {tipo,d} of cargasMarcha(j)){
      const saldo=cargas[tipo]??=zero()
      d.forEach((v,k)=>saldo[k]+=v)
    }
    if(j.action==='assist'){
      j.a.forEach((v,k)=>reforcos[j.kind][k]+=v)
      j.wounds?.forEach((v,k)=>reforcos.feridos[k]+=v)
    }
  }
  return {cargas,reforcos}
}
function registrarCargas(b,j,fase,sinal){
  if(!marchWatcher)return
  for(const {tipo,d} of cargasMarcha(j)){
    if(tipo==='caravana'&&fase==='volta')continue // a carga já saiu de casa
    marchWatcher(b,j,fase+'/'+tipo,sinal===1?d:d.map(v=>v?-v:0))
  }
}
function retiradaEstoque(s,origem,d){
  if(stockWatcher)stockWatcher(s,origem,d.map(v=>-v*HOURU),s.t)
}
// A referência é local à cidade. O pedido pago mantém sua identidade
// mesmo se entrar na fila ativa com outro id ou sobreviver ao extrato.
function custoFila(j){
  const agendada=j.agendada||j.alvo!==undefined&&j.kind===undefined
  const classe=agendada?'agenda':j.demolition?'demolicao':
    ['build','tech','train','heal','trap','forge'].includes(j.kind)?j.kind:'legado'
  const id=Number.isSafeInteger(j.pedido)?j.pedido:j.id
  return {classe,origem:id,...(j.mats?{material:{id:j.mats.id,n:j.mats.n}}:{})}
}
function devolverCusto(s,j,taxa,motivo,evento){
  const recebido=j.cost.map(v=>Math.floor(v*taxa))
  const custo={...custoFila(j),evento,pago:j.cost.slice(),restituido:recebido}
  credit(s,recebido,motivo,custo)
}
function book(s, d, cause, custo:any=null) {
  // Inverter o custo de um componente gratuito produz -0. JSON e o banco
  // armazenam 0. O primeiro recibo deve ser igual ao recuperado.
  if(d.some(v=>Object.is(v,-0)))d=d.map(v=>v===0?0:v)
  s.r = s.r.map((v, i) => v + d[i])
  const linha:any={t:s.t,d,cause}
  const origem=origemFluxo(s)
  if(origem!=='organica')linha.origem=origem
  if(custo)linha.custo={evento:'pagamento',...custo}
  s.ledger.push(linha)
  if (flowWatcher) flowWatcher(d, cause, s.t, linha.custo, s, origem)
}
function credit(s, d, cause, custo:any=null) {
  const a=d.map((v,i)=>Math.min(v,Math.max(0,cap(s)-s.r[i])))
  const sobra=d.map((v,i)=>v-a[i])
  if(sobra.some(Boolean))moverReserva(s,sobra,'excedente')
  book(s,a,cause,custo)
}
// Parcela que não cabe no caixa técnico. Sua retirada é transferência.
function moverReserva(s,d,evento){
  const saldo=s.pending.map((v,k)=>v+d[k])
  check(saldo.every(v=>Number.isSafeInteger(v)&&v>=0),'ITEM_LIMIT')
  s.pending=saldo
  if(itemWatcher)itemWatcher(s,'reserva',evento,null,d)
}
function guard(p, quem: any = null) {
  let a = tile(p)
  // Menos arqueiros que antes do ajuste da classe: o acampamento mantém a mesma força contra infantaria.
  return postoFacil(quem, p) ? [8, 0, 0, 0] : [10 * a.l, 2 * a.l, a.l - 1, 0]
}
function distance(p, base = home) {
  return Math.hypot(p[0] - base[0], p[1] - base[1])
}
const loadArmy = (a) => sum(a.map((n, i) => n * stats[i][4]))
// As ordens de marcha são árvores de dados do save. Conservar uma cópia
// independente mesmo quando a tropa volta e a ordem original é reaproveitada.
function copiaRelato(x:any):any {
  if(x===null||typeof x!=='object')return x
  if(Array.isArray(x))return x.map(copiaRelato)
  const r={...x}
  for(const k of Object.keys(r))if(typeof r[k]==='object')r[k]=copiaRelato(r[k])
  return r
}
function report(s, j, title) {
  s.mail.unshift({ title, t: s.t, ...copiaRelato(j) })
}
function back(s, j, ms) {
  j.kind = 'back'
  registrarCargas(s,j,'volta',1)
  delete j.motionAt;delete j.motionFraction;delete j.travelDuration;delete j.parte;delete j.voltaMs
  j.start = s.t
  j.end = s.t + ms
  s.jobs.push(j)
}
// Toda obra que termina passa a vez à agenda.
function finish(s, j, w = s) {
  const obra = j.kind === 'build'
  concluir(s, j, w)
  if (obra) agendaAvanca(s)
}
function concluir(s, j, w) {
  let { i, kind, a, p } = j
  if(kind==='build'&&j.demolition){
    if(s.levels[i]!==j.from||demolitionBlock(s,i,true)){book(s,zero(),'Demolição interrompida · '+names[i]);return}
    if(!s.demolitionPeaks)s.demolitionPeaks=names.map(()=>0)
    s.demolitionPeaks[i]=Math.max(s.demolitionPeaks[i],s.levels[i])
    s.levels[i]--
    if(s.layout&&!s.levels[i])releaseLot(s,i)
    book(s,zero(),'Demolição concluída · '+names[i]);return
  }
  if (kind === 'build') {
    const rebuilt=(s.demolitionPeaks?.[i]||0)>=s.levels[i]+1
    if(!rebuilt&&!s.levels[i]&&(i===1||i===5&&s.pioneer)){
      const k=PRODUCES[i],v=(i===1?60:RULES.historia.comidaPrimeiraFazenda)*HOURU
      s.stock[k]+=v
      if(stockWatcher){
        const entrada=zero()
        entrada[k]=v
        stockWatcher(s,'estreia',entrada,s.t)
      }
    }
    s.levels[i]++
    if(!rebuilt){addLordXP(s,buildXP(i,s.levels[i]));recordActivity(s,1,1);bump(s,'obras',1);if(!i)conselhoMarco(s,'castelo',0)}
    if(!i&&regiaoDoNivel(s.levels[0]))abreRegioes(s)
  }
  if (kind === 'tech') {
    if(i===ESTUDO_UNICO.tributos.i&&s.estates.lands.length)accrue(s,s.t)
    s.tech[i]++;addLordXP(s,researchXP(s.tech[i]));recordActivity(s,3,1);bump(s,'pesquisa',1);conselhoMarco(s,'estudo',i)}
  if (kind === 'trap') s.traps += j.n
  if (kind === 'forge') { finishForge(s, j); return }
  if (kind === 'train' || kind === 'heal') {
    a.forEach((n, k) => (s.army[k] += n))
    bump(s, kind === 'train' ? 'treino' : 'cura', sum(a))
    if (kind === 'train') {s.trained += a[0];recordActivity(s,2,sum(a))}
    else {s.healed += sum(a);recordActivity(s,2,sum(a))}
  }
  if (kind === 'hold') {
    if (j.rallyHost) { launchRally(w, s, j); s.jobs.push(j); return }
    delete j.capital
    if(j.action==='gather')fecharColeta(w,s,j,sum(j.loot))
    back(s, j, j.duration)
    if(j.action==='gather')report(s,j,'Coleta realizada')
    return
  }
  if (kind === 'out') {
    if (j.action === 'send') { deliverTrade(w, s, j); return }
    if (j.action === 'wrally') { if (j.alvo) chefeResolveConjunto(w, s, j); else resolveRally(w, s, j); return }
    if (j.action === 'cacar') { cacadaChega(w, s, j); return }
    if (j.action === 'capital') {
      contest(w, s, j, j.rally ? rallyMembers(w, s, j.rally) : [])
      return
    }
    if (town(w,p)) {
      cityArrival(w, s, j)
      return
    }
    if(tile(p).k===6){j.original=a.slice();j.loot=zero();j.wounds=zero();j.loss=zero();back(s,j,voltaDe(j));report(s,j,'Distrito imperial · retirada segura');return}
    if(tile(p).k<4&&(j.action==='attack'||j.action==='scout'&&pontoOcupado(w,p))){disputaPonto(w,s,j);return}
    let special = postoFacil(s, p),
      target = tile(p),
      title = 'Exploração concluída',
      ms = voltaDe(j)
    j.loot = zero()
    j.wounds = zero()
    j.loss = zero()
    j.original = a.slice()
    j.guard = target.k === 5 ? fortGuard(w, p) : challengeGuard(p,j.challenge||0,s)
    if (special && s.human && !s.won && j.action === 'attack') delete w.used[String(p)]
    if (
      target.k === 5 &&
      j.action !== 'scout' &&
      (protectedFort(w, s, p) ||
        (j.previous !== undefined && j.previous !== String(owner(w, p)?.base || '')))
    )
      title = 'Bandeira alterada · retirada'
    else if (target.k<4 && j.action==='gather' && pontoOcupado(w,p)) title = 'Ponto ocupado · retorno'
    else if (target.k>3 && w.used[String(p)] > s.t && j.action !== 'scout') title = 'Local já ocupado ou esgotado'
    else if (j.action === 'rally') title = jointFight(w, s, j)
    else if (j.action === 'attack') {
      let bonus = attackSkill(s, j),
        wall = target.k === 5 ? 5 : 0
      let result = fight(a, j.guard, bonus, wall,0,j.formation||0,0,combatKit(s))
      j.battle = { ...result, bonus, wall, rules: 1 }
      title = result.win ? 'Vitória' : 'Derrota'
      let space = freeBeds(s)
      a.forEach((n, k) => {
        let lost = n - result.left[k],
          w = special ? lost : Math.min(space, Math.ceil(0.75 * lost))
        space -= w
        j.wounds[k] = w
        j.loss[k] = lost - w
        s.dead[k] += lost - w
      })
      j.a = result.left
      if (result.win) {
        if (special) s.won = true
        let room = cargo(s, j)
        j.loot = (j.challenge?challengeLoot(j.challenge):[130,80,45,15].map(v=>v*target.l)).map((v) => {
          let n = Math.min(v, room)
          room -= n
          return n
        })
        w.used[String(p)] = s.t + (j.challenge?challengeCooldown(j.challenge):300000)
      }
    } else if (j.action === 'gather') {
      if(iniciarColeta(w,s,j,ms))return
      title = 'Ponto esgotado · retorno'
    }
    if (target.k === 5 && j.battle?.win) {
      const anexou=annex(w,s,j)
      if(anexou)registrarConquista(s,p)
      title = anexou?'Fortaleza conquistada':'Vitória · limite de territórios'
    }
    if((target.k===4||target.k===5)&&j.action!=='scout'&&j.battle?.win&&!special){const achado=claimSite(s,p);if(achado)j.found=achado}
    back(s, j, ms)
    report(s, j, title)
  } else if (kind === 'back') {
    registrarCargas(s,j,'entrega',-1)
    j.a.forEach((n, k) => {
      s.army[k] += n
      s.hurt[k] += j.wounds?.[k] || 0
    })
    if (j.partner) restorePartner(w, j)
    if (j.load) credit(s, j.load, 'Mercado · devolução')
    if (j.action === 'gather') bump(s, 'coleta', sum(j.loot || zero()))
    // Caçada: experiência na medida do vigor gasto; o relatório saiu na batalha e não se repete na volta.
    if (j.alvo && j.gasto) s.region.xp[officers.indexOf(j.q)] = Math.min(Number.MAX_SAFE_INTEGER,s.region.xp[officers.indexOf(j.q)]+Math.round(j.gasto*CACA.xpComandantePorVigor*(j.battle?.win?1:.5)))
    else if (j.battle || sum(j.loot || zero())) s.region.xp[officers.indexOf(j.q)] = Math.min(Number.MAX_SAFE_INTEGER,s.region.xp[officers.indexOf(j.q)]+(j.battle?.win ? 10 : 5))
    if(j.loot){
      if(j.saqueIA)comOrigem('ia',()=>credit(s,j.loot,'Retorno'))
      else credit(s,j.loot,'Retorno')
    }
    if(j.frac===undefined && (j.guard||j.battle||sum(j.loot||zero())) && j.action!=='assist'){recordActivity(s,4,1);if(j.battle?.win||j.venceu)recordActivity(s,5,1);if(j.action==='gather'&&sum(j.loot||zero()))recordActivity(s,7,sum(j.loot))}
    if (j.battle?.win && !j.alvo && itemCount(s,'xp20')<itemLimit) modifyItem(s,'xp20',1)
    challengeReward(s,j)
    if (same(p, primeiroPosto(s)) && j.battle?.win) s.returned = true
    if (!j.alvo) report(s, j, 'Retorno à cidade')
  }
}
function advance(s, t, w = s) {
  const tick = (end) => {
    accrueStock(s,end)
  }
  if (t < s.t) return
  const order = ['build', 'tech', 'train', 'heal', 'trap', 'forge', 'back', 'hold', 'out']
  s.jobs.sort((a, b) => a.end - b.end || order.indexOf(a.kind) - order.indexOf(b.kind) || a.id - b.id)
  while (s.jobs.length && s.jobs[0].end <= t) {
    let j = s.jobs.shift()
    tick(j.end)
    finish(s, j, w)
    s.v++
    s.jobs.sort((a, b) => a.end - b.end || order.indexOf(a.kind) - order.indexOf(b.kind) || a.id - b.id)
  }
  tick(t)
}
function act(s: State, type: string, payload: any, w = s, provaChat=false) {
  check(payload&&typeof payload==='object','INVALID')
  let { i, n, a, p, action, confirm, officer, lot, item, formation=0, challenge=0, post=0 } = payload
  check(i === undefined || Number.isSafeInteger(i))
  if (p !== undefined)
    check(
      Array.isArray(p) && p.length === 2 && p.every((k) => Number.isInteger(k) && k >= 0 && k < size),
    )
  if (type === 'march') check(Array.isArray(a) && Array.isArray(p))
  if (type === 'redirect') check(Array.isArray(p))
  if (['build', 'tech', 'train', 'talent', 'promote', 'specialize'].includes(type))
    check(i >= 0 && i < { build: names.length, tech: research.length, train: 4, promote: 4, specialize: 3, talent: 3 }[type])
  const busy = (q) => s.jobs.some((j) => j.q === q)
  function add(kind, q, { cost, sec }, extra = {}) {
    check(!busy(q), 'QUEUE_BUSY')
    check(
      cost.every((v, k) => s.r[k] >= v),
      'INSUFFICIENT_RESOURCES',
    )
    const j={kind,q,i,cost,id:++s.id,start:s.t,end:s.t+1000*sec,...extra}
    book(s,cost.map(v=>-v),kind,kind==='out'?null:custoFila(j))
    s.jobs.push(j)
  }
  switch (type) {
    case 'legado': legadoInveste(s,i);break
    case 'formation': check(validFormation(i),'INVALID');s.strategy.formation=i;break
    case 'send': case 'troca': case 'rallyStart': case 'rallyJoin': case 'rallyCancel': case 'rallyLeave': case 'contract': case 'wish': case 'wishPaid':
      structureOrder(w,s,type,payload);break
    case 'equip': case 'unequip': case 'forge': case 'enhance': case 'salvage': case 'combine':
      equipmentOrder(s,type,payload,w);break
    case 'allianceBuy': {
      buyAlliance(s,i,n)
      const compras=((s.region as any).compras??=[])
      compras.unshift({t:s.t,i,n,valor:n*allianceStore[i].price});if(compras.length>12)compras.pop()
      break
    }
    case 'royalAppoint': royalOrder(w,s,i,p,n);break
    case 'capitalWithdraw': withdrawCapital(w,s);break
    case 'useItem':
      applyItem(s,item,n,i,w,p,payload.perdaConfirmada)
      break
    case 'claimLord':
      claimLord(s)
      break
    case 'claimDaily':
    case 'claimWeekly':
      claimActivity(s,type==='claimWeekly',i)
      break
    case 'dailyItem':
      check(s.t>=s.dailyNext,'REQUIREMENT')
      modifyItem(s,dailyItems[s.dailyStep%dailyItems.length],1)
      s.dailyNext=s.t+day
      s.dailyStep=(s.dailyStep+1)%dailyItems.length
      break
    case 'tax':
    case 'fortify':
    case 'supply':
    case 'pact':
    case 'offer':
      frontierOrder(w, s, type, i, p, n)
      break
    case 'signup':
      signup(w, s)
      break
     
    case 'allyCouncil':case 'allyAid':
      check((type==='allyAid')===(payload.op==='ajudar'),'INVALID')
      ordemCasa(w,s,payload,provaChat);break
    case 'join':case 'allyCreate':case 'allyRequest':case 'allyWithdraw':case 'allyLeave':case 'allyAccept':case 'allyReject':case 'allyInvite':case 'allyAnswer':case 'allyKick':case 'allyRole':case 'allyTransfer':case 'allyOpen':case 'allyDiplomacy':
      allianceOrder(w,s,type,payload);break
    case 'talent':
    case 'repair':
    case 'support':
    case 'give':
    case 'help':
      regionOrder(s, type, i, w)
      if(['give','help','support'].includes(type))recordActivity(s,6,1)
      break
    case 'agenda': case 'agendaCancelar':
      agendaOrder(s,type,payload);break
    case 'demolish': {
      check(confirm===true&&n===s.levels[i],'DEMOLITION_CONFIRM')
      check(!demolitionBlock(s,i),'DEMOLITION_BLOCKED')
      const d=demolitionPlan(s,i)
      add('build',freeBuildQueue(s),{cost:zero(),sec:d.sec},{demolition:true,from:s.levels[i]})
      break
    }
    case 'build': {
      check(Number.isInteger(i),'INVALID')
      let d = plan(s, i)
      check(s.levels[i] < MAX_LEVEL && !d.req.length, 'REQUIREMENT')
      const q=freeBuildQueue(s)
      check(q&&!s.jobs.some(j=>j.kind==='build'&&j.i===i),'QUEUE_BUSY')
      // Quem administra sem planta desenhada (rivais) segue a mesma conta de lotes.
      // Sem lote na ordem, vale o sugerido: menu, missão, tutorial e servidor escolhem do mesmo jeito.
      const onde = s.layout && !s.levels[i] ? lot === undefined ? suggestParcel(s, i) : lot : lot
      if (!s.levels[i]) check(s.layout ? placeFit(s, i, onde) : i === 0 || i === 12 || lotRoom(s, i).cabe, 'PARCEL')
      add(type, q, d)
      if (s.layout && !s.levels[i]) s.layout[i] = onde
      break
    }
    case 'relocate': {
      check(
        s.layout &&
          Number.isInteger(i) && i!==0 && i!==12 &&
          s.levels[i] &&
          !s.jobs.some((j) => j.kind === 'build' && j.i === i),
        'REQUIREMENT',
      )
      check(placeFit(s, i, lot), 'PARCEL')
      s.layout[i] = lot
      break
    }
    case 'train': {
      check(s.levels[schools[i]] && Number.isInteger(n) && n > 0 && n <= trainingLimit(s,i))
      check(n<=armySpace(s),'ARMY_CAPACITY')
      let troops = zero()
      troops[i] = n
      add(type, type + i, train(s, i, n), { a: troops })
      break
    }
    case 'tech': {
      check(s.tech[i] < researchLimit(s,i)&&!researchMissing(s,i).length,'REQUIREMENT')
      const d=techPlan(s,i)
      add(type,type,d)
      break
    }
    case 'trap': {
      check(s.levels[12]&&Number.isSafeInteger(n)&&n>0&&n<=trapCapacity(s)-s.traps,'REQUIREMENT')
      add('trap','trap',trapPlan(s,n),{n})
      break
    }
    case 'heal': {
      check(s.levels[3]&&sum(s.hurt),'REQUIREMENT')
      const qty=n===undefined?healMax(s):n
      check(Number.isSafeInteger(qty)&&qty>0&&qty<=sum(s.hurt),'REQUIREMENT')
      check(qty<=healMax(s),'INSUFFICIENT_RESOURCES')
      let rest=qty
      const treated=s.hurt.map(v=>{const take=Math.min(v,rest);rest-=take;return take})
      add(type,type,healPlan(qty,s),{a:treated})
      s.hurt=s.hurt.map((v,k)=>v-treated[k])
      break
    }
    case 'finish': {
      const j=s.jobs.find(m=>m.id===i)
      check(freeFinish(s,j),'REQUIREMENT')
      freeGasta(s,j)
      j.end=s.t
      break
    }
    case 'goal': {
      check(Number.isInteger(i)&&i>=0&&i<GOALS.length)
      const m=goalState(s,i)
      check(m.pronta,'REQUIREMENT')
      s.goals=GOALS.map((_,k)=>s.goals?.[k]||0);s.goals[i]++
      premiarAteLimite(s,m.item,m.qtd)
      credit(s,m.recursos,'Meta do reino')
      break
    }
    case 'promote': {
      const d=promotionPlan(s,i)
      check(n===d.tier,'STALE_VERSION')
      check(!d.block,'REQUIREMENT')
      check(d.cost.every((v,k)=>s.r[k]>=v),'INSUFFICIENT_RESOURCES')
      book(s,d.cost.map(v=>-v),'Promoção de tropas',{classe:'promote'})
      s.tier[i]=d.next
      break
    }
    case 'specialize': {
      const d=branchPlan(s,i,n)
      check(!d.block,'REQUIREMENT')
      check(d.cost.every((v,k)=>s.r[k]>=v),'INSUFFICIENT_RESOURCES')
      book(s,d.cost.map(v=>-v),'Especialização de tropas',{classe:'specialize'})
      s.branch[i]=n
      break
    }
    case 'collectUnit': {
      check(Number.isInteger(i)&&i>=0&&i<names.length&&s.levels[i]>0&&PRODUCES[typeOf(i)]!==undefined,'INVALID')
      balanceHeld(s)
      const k=PRODUCES[typeOf(i)],v=collectableUnit(s,i)
      check(v>0,'EMPTY')
      const gain=zero();gain[k]=v
      retiradaEstoque(s,'retirada',gain)
      book(s,gain,'Coleta')
      recordActivity(s,0,v)
      if(k===0)s.taken=true
      s.held[i]-=v*3600000
      s.stock[k]-=v*3600000
      break
    }
    case 'collect': {
      check(i===undefined || (Number.isInteger(i)&&i>=0&&i<4))
      let d=s.stock.map((v,k)=>i===undefined||i===k?collectable(s,k):0)
      check(sum(d), 'EMPTY')
      retiradaEstoque(s,'retirada',d)
      book(s, d, 'Coleta')
      recordActivity(s,0,sum(d))
      if (d[0]) s.taken = true
      d.forEach((v, k) => (s.stock[k] -= v * 3600000))
      balanceHeld(s)
      break
    }
    case 'cancel':
    case 'boost':
    case 'recall': {
      let j = s.jobs.find((m) => m.id === i)
      const harvesting=j?.kind==='hold'&&j.action==='gather'
      const assisting=j?.kind==='hold'&&j.action==='assist'
      check(j && j.kind!=='back'&& (j.kind!=='hold'||(harvesting||assisting)&&type==='recall'))
      if (type === 'boost') {
        applyItem(s,'speed30',1,j.id,w)
        break
      }
      check((type === 'recall') === (j.kind === 'out'||harvesting||assisting))
      s.jobs.splice(s.jobs.indexOf(j), 1)
      if (j.action === 'wrally' || j.action === 'capital' && j.kind === 'out' && j.rally) releaseRally(w, s, j.rally)
      if (s.layout && j.kind === 'build' && !s.levels[j.i]) releaseLot(s, j.i)
      if (type === 'recall') {
        if(assisting){back(s,j,j.duration);report(s,j,'Reforço recolhido · retorno');break}
        if(harvesting){fecharColeta(w,s,j,sum(gatheredSoFar(j,s.t)));back(s,j,j.duration);report(s,j,'Coleta parcial · retorno');break}
        const volta=marchaRetirada(s,j)
        j.frac=marchProgress(j,s.t)
        back(s,j,volta.ms)
        if(volta.parte)j.parte=volta.parte
        report(s, j, 'Retirada')
        if(j.action==='capital')cupEvent(w,'recall',position(w,s))
      } else {
        devolverCusto(s,j,ECONOMY.refundRate,'Cancelamento','cancelamento')
        if (j.kind === 'heal') j.a.forEach((v, k) => (s.hurt[k] += v))
        if (j.kind === 'forge') devolverMateriais(s,j)
      }
      if(j.kind==='build'&&j.i===13&&!s.levels[13])ensureBeacon(s)
      if(j.kind==='build')agendaAvanca(s)
      break
    }
    case 'redirect':marchaDesvia(w,s,payload);break
    case 'march':
    case 'fav': {
      check(Array.isArray(p) && p.length === 2 && p.every((x) => Number.isInteger(x) && x >= 0 && x < size))
      if (type === 'fav') {
        let idx = s.fav.findIndex((m) => same(m, p))
        if (idx < 0) s.fav.push(p)
        else s.fav.splice(idx, 1)
        break
      }
      if (action === 'cacar') {
        check(validFormation(formation),'INVALID')
        cacadaParte(w, s, payload, add, busy)
        if (s.returned) s.second = true
        break
      }
      let k = tile(p).k
      check(validFormation(formation)&&challengeValid(s,p,challenge)&&(!challenge||action==='attack'),'INVALID')
      check(action!=='scout'||sum(a)===1,'REQUIREMENT')
      check(
        inRealm(p) && !same(s.base, p) &&
          a.length === 4 &&
          a.every((v, k) => Number.isInteger(v) && v >= 0 && v <= s.army[k]) &&
          sum(a) > 0 &&
          sum(a) <= marchSize(s),
      )
      let dest = town(w, p)
      check(k!==6||(action==='capital'&&same(p,capital)),'IMPERIAL_SHIELD')
      check(
        (action === 'capital' && same(p, capital)) ||
          (action === 'scout' && k!==6 && tile(p).name !== 'Rio') ||
          ((action === 'attack' || (action === 'rally' && (s === w || s.human) && !same(p, first))) &&
            [4, 5].includes(k)) ||
          (action === 'attack' && k >= 0 && k < 4 && !!pontoOcupado(w, p)) ||
          (action === 'gather' && k >= 0 && k < 4) ||
          (dest && action === 'raid' && !allied(s, dest)) ||
          (dest && action === 'assist' && dest !== s && allied(s, dest)),
      )
      if (k === 5 && action !== 'scout') {
        check(!protectedFort(w,s,p)&&!(w.used[String(p)]>s.t),'PROTECTED')
        check(s.estates.lands.length<territoryLimit(s),'TERRITORY_CAPACITY')
      }
      if (action === 'assist' && (s === w || s.human)) {
        // Capacidade pela Embaixada do aliado: conta o que já está lá e o que vem a caminho.
        check(dest.levels[14]>0,'REQUIREMENT')
        const la=governors(w).flatMap(g=>g.jobs.filter(x=>x.action==='assist'&&x.kind!=='back'&&same(x.p,p))).reduce((n,x)=>n+sum(x.a),0)
        check(la+sum(a)<=RULES.alianca.reforcoPorEmbaixada*dest.levels[14],'ASSIST_FULL')
      }
      const ocupante = action === 'attack' && k < 4 ? pontoOcupado(w, p) : null
      if (action === 'gather') check(!pontoOcupado(w, p), 'OCCUPIED')
      if (ocupante) {
        const motivo = disputaBloqueio(w, s, ocupante.b)
        check(!motivo, motivo)
        check(confirm === true || !(s === w || s.human ? protecaoPerdas(s).length : s.t < s.region.shield), 'SHIELD')
      }
      if (action === 'raid') {
        check(!pact(s, dest, w.t), 'TREATY')
        check(safeUntil(dest) <= s.t, 'PROTECTED')
        check(!newcomer(dest, s.t), 'NEWCOMER')
        // Quem perde proteção ao atacar confirma antes; os rivais decidem sozinhos.
        check(confirm === true || !(s === w || s.human ? protecaoPerdas(s).length : s.t < s.region.shield), 'SHIELD')
      }

      let q = officer ?? officers.find((x) => !busy(x))
      check(
        officers.includes(q) && !busy(q) && s.jobs.filter((j) => j.p).length < marchLimit(s),
        'QUEUE_BUSY',
      )
      let ally = action === 'rally' ? reservePartner(w, s) : null
      let sec = marchSeconds(w,s,p,a,s.base,action)
      if (action === 'capital') {
        check([0,1,2].includes(post),'INVALID');check(canContend(w, s, sec, post), 'CUP')
        launchCapital(w,s)
      }
      add('out', q, { cost: zero(), sec }, { a, p, action, formation, challenge, route: route(p, s.base), ...(action==='capital'?{post}:{}), ...(dest?{who:lordOf(dest)}:ocupante?{who:lordOf(ocupante.b),ponto:true}:{}) })
      if (k === 5) s.jobs.at(-1).previous = String(owner(w, p)?.base || '')
      if (ally) {
        let j = s.jobs.at(-1)
        ally.army[0] -= 10
        ally.region.loan = 10
        j.partner = ally.base
        j.assist = 10
        let delay = 1000*rallyDelay(s)
        j.start += delay
        j.end += delay
      }
      if (action === 'raid' || ocupante) {
        // Quem ataca abre mão da própria proteção, inclusive da trégua pós-derrota.
        s.region.shield = 0
        s.region.peace = 0
        s.region.hostil = s.t
        s.region.raids++
      }
      const marcha = s.jobs.at(-1)
      s.region.dispatches++
      a.forEach((v, k) => (s.army[k] -= v))
      if (action === 'raid') requestReinforcement(w, dest, marcha)
      if (s.returned) s.second = true
      break
    }
    case 'skip':
      s.skip = true
      break
    case 'reward': {
      // Uma recompensa por objetivo cumprido; {todas:true} recebe as pendentes num só comando, com um recibo.
      const prontas=storyMissoes(s)
      check(prontas>0,'EMPTY')
      for(let k=payload.todas===true?prontas:1;k>0;k--){
        s.reward++
        premiarAteLimite(s,'speed30',1)
        rewardItem(s)
        credit(s, missionReward(s), 'Missão')
        addLordXP(s,s.reward>19?100:40)
      }
      break
    }
    case 'pending': {
      check(s.pending.some((v,k)=>v>0&&s.r[k]<cap(s)),'EMPTY')
      const d=s.pending.map((v,k)=>Math.min(v,Math.max(0,cap(s)-s.r[k])))
      moverReserva(s,d.map(v=>v?-v:0),'retirada')
      book(s,d,'Carga')
      break
    }
    case 'aid': {
      check(s.t >= s.aid)
      const d=aidPlan(s),troops=aidTroops(s)
      check(sum(d)>0||troops>0,'EMPTY')
      s.aid=s.t+ECONOMY.aidCooldownHours*3600000
      if(sum(d))comOrigem('compensacao',()=>credit(s,d,'Socorro'))
      if(troops)s.army[0]+=troops
      break
    }
    case 'caca':
      cacaOrder(s,payload)
      break
    case 'vip':
      check(s===w||s.human,'FORBIDDEN')
      vipOrder(s,payload)
      break
    case 'loja':
      check(s===w||s.human,'FORBIDDEN')
      lojaOrder(s,payload)
      break
    case 'post':
      check(s===w||s.human,'FORBIDDEN')
      postOrder(s,payload)
      break
    case 'story':
      check(s===w||s.human,'FORBIDDEN')
      storyOrder(s,payload)
      break
    case 'perfil':
      check(s===w||s.human,'FORBIDDEN')
      perfilOrder(s,payload)
      break
    default:
      throw Error('INVALID')
  }
  if(type==='boost'||type==='finish'||type==='useItem'&&itemsById[item].kind==='speed')storyMark(s,'acelerar')
  if(type==='finish')storyMark(s,'gratis')
  if(s.perfil)diaGovernado(w,s)
  storySync(s)
  s.v++
}
function missionReward(s,next=false){
  const r=s.reward+(next?1:0),m=SAFRA.missoes
  if(!s.pioneer)return m.classica.slice()
  return r<=m.ate?m.inicial.slice():m.capitulo.map(v=>v*(r-m.ate+1))
}
function power(s) {
  return s.publicPower ?? sum(s.levels) * 100 + (sum(s.army)+sum(s.hurt)+s.region.loan+sum(s.jobs.filter(j=>j.p||j.kind==='heal').flatMap(j=>[...(j.a||[]),...(j.wounds||[])]))) * 10 + sum(s.tech) * 70
}
function newWorld(t) {
  let s = initial(t)
  s.start = t
  s.seat = -1
  s.bots = rivals.map((_, i) => {
    let b = initial(t)
    b.next = t + (i + 1) * 30000
    b.base = seats[i].slice()
    b.seat = i
    b.region.shield = 0
    b.region.clan = i % 2
    return b
  })
  ensureAlliances(s)
  retratoReino(s)
  return s
}
// One decision per governor every 15 minutes. Only public targets, no tutorial attacks.
// O terreno da vizinhança é fixo até a mudança de cidade. Ocupação, estoque, força e
// pontuação continuam avaliados a cada turno. A ordem mantém o desempate antigo por x e y.
function vizinhancaRival(x:number,y:number){
  return pontosEntre(x-7,y-7,x+7,y+7)
    .sort((a,b)=>a.p[0]-b.p[0]||a.p[1]-b.p[1])
    .map(q=>({...q,chave:String(q.p),dist:Math.hypot(q.p[0]-x,q.p[1]-y)}))
}
const terrenosRivais=new WeakMap<object,{x:number,y:number,pontos:ReturnType<typeof vizinhancaRival>}>()
function pontosRival(b){
  const [x,y]=b.base,anterior=terrenosRivais.get(b)
  if(anterior&&anterior.x===x&&anterior.y===y)return anterior.pontos
  const pontos=vizinhancaRival(x,y)
  terrenosRivais.set(b,{x,y,pontos})
  return pontos
}
function turnBot(s, b, i, ativo=true) {
  const role=papelDe(b,i)
  let send = (type, data = {}) => {
    try {
      act(b, type, data, s)
      return true
    } catch {
      return false
    }
  }
  askHelp(s,b)
  // Fora do seu horário o rival não administra a cidade, mas continua reagindo na guerra e na diplomacia.
  if(!ativo){
    proposePact(s,b,i);botAlliance(s,b,i)
    if(!b.jobs.some(j=>j.p)&&!botCup(s,b,i))botWar(s,b,i)
    return
  }
  send('collect')
  if(b.pending.some((v,k)=>v>0&&b.r[k]<cap(b)))send('pending')
  if(taxes(b,b.t).some(v=>v>=3600000)&&b.r.some(v=>v<cap(b)*.8))send('tax')
  let reserveCost=zero()
  // Comida antes de tudo: sem folga sobre o consumo do exército, o rival amplia as fazendas.
  const faminto=rate(b,1)<upkeepPerHour(b)*1.25
  if(faminto&&!busyBot(b,'build'))for(const i of slotsOf(5).filter(i=>!castleLock(b,i)&&b.levels[i]<b.levels[0]).sort((x,y)=>b.levels[x]-b.levels[y]))if(send('build',{i}))break
  // Sem hospital o rival nunca ataca; o hospital exige antes uma tenda militar.
  if(!b.levels[3]&&!busyBot(b,'build')){const h=nextInvestment(b,3);if(h&&!h.inProgress&&!h.d.req.length)send('build',{i:h.i})}
  // Mercador e Guardião erguem a Embaixada para poder propor pactos.
  if(role<2&&!b.levels[14]&&!busyBot(b,'build')){const h=nextInvestment(b,14);if(h&&!h.inProgress&&!h.d.req.length)send('build',{i:h.i})}
  // Sem as escolas o rival só teria infantaria: ergue arqueiros e cavalaria (e cerco, se for de guerra) e as mantém perto do castelo.
  if(!faminto&&!busyBot(b,'build'))for(let u=1;u<(role>1?4:3);u++){
    const t=schools[u];if(b.levels[0]<10||b.levels[t]>=Math.max(1,b.levels[0]-7))continue
    const h=nextInvestment(b,t)
    if(h&&!h.inProgress&&!h.d.req.length&&h.d.cost.every((v,k)=>v*(b.levels[t]?8:3)<=b.r[k])&&send('build',{i:h.i}))break
  }
  // Perfis de guerra ampliam a Praça de reunião quando a marcha já não leva o exército.
  if(role>1&&!faminto&&!busyBot(b,'build')&&marchSize(b)<sum(b.army)&&b.levels[15]<b.levels[0]){
    const h=nextInvestment(b,15)
    if(h&&!h.inProgress&&!h.d.req.length&&h.d.cost.every((v,k)=>v*2<=b.r[k]))send('build',{i:h.i})
  }
  // A partir do Castelo 21 a Academia volta a valer (maestrias): sobe quando há folga de recursos.
  if(b.levels[0]>=RULES.maestria.requisitos[0]&&b.levels[8]<b.levels[0]&&!faminto&&!busyBot(b,'build')){
    const h=nextInvestment(b,8)
    if(h&&!h.inProgress&&!h.d.req.length&&h.d.cost.every((v,k)=>v*2<=b.r[k]))send('build',{i:h.i})
  }
  if(!busyBot(b,'build')){
    const target=nextInvestment(b)
    if(target&&!target.inProgress){
      reserveCost=target.d.cost
      if(!target.d.req.length)send('build',{i:target.i})
    }
    // If the current plan is blocked, develop the missing production instead
    // of spending the materials reserved for the target on random buildings.
    if(!busyBot(b,'build')&&target){
      const missing=target.d.cost.map((v,k)=>v>b.r[k]&&rate(b,k)===0?k:-1).filter(k=>k>=0)
      for(const k of missing){const producer=nextInvestment(b,[1,5,6,7][k]);if(producer&&!producer.inProgress&&!producer.d.req.length&&send('build',{i:producer.i}))break}
      if(!busyBot(b,'build')&&!sum(b.army)&&!b.levels[2])send('build',{i:2})
      // Enquanto junta para a próxima obra, o rival amplia a produção do que falta (e a comida do exército).
      if(!busyBot(b,'build')){
        const falta=[0,1,2,3].filter(k=>target.d.cost[k]>b.r[k])
        const p=bestProducer(b,[...new Set([...falta,...(rate(b,1)*.7<armyCapacity(b)*ARMY_SHARE[personalityAt(papelDe(b,i)).nome]?[1]:[])])])
        if(p)send('build',{i:p.i})
      }
    }
    if(!target){
      // Só a alternativa sem investimento precisa montar a lista de edifícios.
      let rank = [1, 5, 6, 3, 0, 7, 8, 2, 4, 9, 12]
      if (role === 1) rank = [1, 3, 5, 6, 0, 2, 7, 8, 4, 12]
      if(b.levels[0]>=4)rank.push(10,11,13,14,15)
      for(const t of [5,1,16]){const k=slotsOf(t).find(k=>b.levels[k]<b.levels[0]&&!castleLock(b,k));if(k!==undefined)rank.push(k)}
      if (!b.levels[1]) rank = [1]
      for(const k of rank)if(b.levels[k]<b.levels[0]&&send('build',{i:k}))break
    }
  }
  botCivic(b,send,i,faminto,reserveCost)
  const afford=d=>d.cost.every((v,k)=>v<=Math.max(0,b.r[k]-reserveCost[k]))
  if(b.levels[12]&&!faminto&&!b.jobs.some(j=>j.q==='trap')){
    const n=Math.min(20,Math.floor(trapCapacity(b)*personalityAt(papelDe(b,i)).armadilhas)-b.traps)
    if(n>0&&trapPlan(b,n).cost.every((v,k)=>v*4<=Math.max(0,b.r[k]-reserveCost[k])))send('trap',{n})
  }
  if(sum(b.hurt)&&b.levels[3]&&healMax(b))send('heal')
  // Guardar para a próxima obra não pode parar a Academia por dias: um estudo que custa até dois dias
  // de produção é pago mesmo que atrase um pouco a obra.
  if(b.levels[8]){const k=nextResearch(b,i);if(k>=0){const d=techPlan(b,k);if(afford(d)||d.cost.every((v,n)=>v<=Math.min(b.r[n],rate(b,n)*48)))send('tech',{i:k})}}
  proposePact(s,b,i)
  botAlliance(s,b,i)
  if(!faminto)for(let u=0;u<4;u++){const d=promotionPlan(b,u)
    if(!d.block&&b.army[u]>=20&&d.cost.every((v,k)=>v*3<=Math.max(0,b.r[k]-reserveCost[k]))){send('promote',{i:u,n:d.tier});break}}
  if(!faminto)for(let u=0;u<3;u++){const x=personalityAt(papelDe(b,i)).ramos[u]
    if(!x||b.branch[u])continue
    const d=branchPlan(b,u,x)
    if(!d.block&&b.army[u]>=20&&d.cost.every((v,k)=>v*3<=Math.max(0,b.r[k]-reserveCost[k]))){send('specialize',{i:u,n:x});break}}
  const alvo=armyGoal(b,i)
  if(!faminto&&sum(b.army)<alvo){
    const ratio=role===2?[.45,.25,.25,.05]:role===3?[.5,.18,.12,.2]:[.6,.24,.12,.04]
    const options=b.levels[0]<5?[0]:[0,1,2,3].filter(u=>b.levels[schools[u]]).sort((u,v)=>(b.army[u]/ratio[u])-(b.army[v]/ratio[v]))
    for(const u of options){const n=recruitOrder(b,u,alvo,reserveCost)
      if(n>0&&send('train',{i:u,n}))break}
    if(b.levels[0]>=5)b.strategy.formation=activeFormation(b.army,1)
  }
  if(!sum(b.army)&&!b.jobs.some(j=>j.p))send('aid')
  if (b.jobs.some((j) => j.p) || botCup(s, b, i) || botWar(s, b, i) || botPonto(s, b, i) || botChefe(s, b, i) || botCaca(s, b, i)) return
  let pick:{p:number[],k:number,score:number}|undefined
  for(const q of pontosRival(b)){
    const {p,k,l,chave,dist}=q
    if(s.used[chave]>s.t)continue
    let score:number
    if(k===5){
      if(role!==2||b.estates.lands.length>=territoryLimit(b)||b.army[0]<l*23||
         !b.levels[3]||protectedFort(s,b,p)||!pveWorth(s,b,p,5))continue
      score=dist-10
    }else{
      if(same(p,first)||k<4&&estoqueJazida(s,chave,s.t,capacidadeTerreno(q))<100)continue
      if(k===4&&(role===0||role===1||l*17>b.army[0]||!b.levels[3]||!pveWorth(s,b,p,4)))continue
      score=dist+(k===4?-6:(b.r[k]+Math.floor(b.stock[k]/3600000))/cap(b)*12-(reserveCost[k]>b.r[k]?12:0))+
        (hash(p[0],p[1],Math.floor(s.t/900000))%5)
    }
    if(!pick||score<pick.score)pick={score,p,k}
  }
  if (pick)
    send('march', {
      a: b.levels[0]>=5?botMarchArmy(b,.85):[Math.min(b.army[0], 40 * b.levels[0]), 0, 0, 0],
      formation: b.levels[0]>=5?activeFormation(botMarchArmy(b,.85),1):0,
      p: pick.p.slice(),
      action: pick.k >= 4 ? 'attack' : 'gather',
    })
}
// Estruturas do reino e Ferraria: os rivais usam as mesmas funções do jogador, só com folga de recursos.
function botCivic(b,send,i,faminto,reserva){
  const sobra=(cost,vezes)=>cost.every((v,k)=>v*vezes<=Math.max(0,b.r[k]-reserva[k]))||cost.every((v,k)=>v*vezes*4<=b.r[k])
  if(!faminto&&!busyBot(b,'build')&&b.levels[0]>=8){
    let t=-1;for(const c of CIVIC_TYPES)if(!castleLock(b,c)&&b.levels[c]<b.levels[0]&&(t<0||b.levels[c]<b.levels[t]))t=c
    const h=t<0?null:nextInvestment(b,t)
    if(h&&!h.inProgress&&!h.d.req.length&&sobra(h.d.cost,6))send('build',{i:h.i})
  }
  if(b.levels[POCO]){
    const w=wellInfo(b)
    for(let n=0;n<w.restamGratis;n++)send('wish',{i:(n+i)%4})
    // Oferenda enquanto houver peça a melhorar: é o destino do excedente de madeira e comida.
    const g=gearState(b),forja=b.levels[FERRARIA],teto=RULES.equipamento.forjaPorRaridade.reduce((r,n,k)=>forja>=n?k:r,0)
    const quer=forja>0&&[0,1,2,3,4,5].some(s=>{const x=gearItem(b,g.worn[s]);return !x||x.rarity<teto})
    if(quer&&w.restamPagos&&w.uso.paid<8&&sobra(wellInfo(b).custo,20))send('wishPaid')
  }
  // Troca o que sobra pelo que falta para a próxima obra.
  if(b.levels[MERCADO]){
    const falta=[0,1,2,3].filter(k=>reserva[k]>b.r[k]).sort((x,y)=>reserva[y]/(1+b.r[y])-reserva[x]/(1+b.r[x]))[0],sobra=[0,1,2,3].filter(k=>k!==falta).sort((x,y)=>(b.r[y]-reserva[y]*4)-(b.r[x]-reserva[x]*4))[0]
    if(falta!==undefined){const p=trocaPlano(b,sobra,falta,1),n=Math.min(p.maximo,Math.floor((b.r[sobra]-reserva[sobra]*4)/4));if(n>0&&trocaPlano(b,sobra,falta,n).recebe>=100)send('troca',{i:sobra,para:falta,n})}
  }
  if(b.levels[TAVERNA])for(const c of contracts(b))if(!c.claimed&&c.progress>=c.goal)send('contract',{i:c.i})
  if(b.levels[FERRARIA])botForge(b,send,i,reserva)
}
function botForge(b,send,i,reserva){
  const e=RULES.equipamento,level=b.levels[FERRARIA],line=[2,1,0,0][papelDe(b,i)],g=gearState(b)
  const sobra=(cost,vezes)=>cost.every((v,k)=>v*vezes<=Math.max(0,b.r[k]-reserva[k]))||cost.every((v,k)=>v*vezes*4<=b.r[k]),livre=!b.jobs.some(j=>j.p)
  if(livre)for(const x of g.items){
    const atual=gearItem(b,g.worn[x.slot])
    if(atual!==x&&lordLevel(b)>=e.nivelSenhor[x.tier]&&(!atual||gearValue(x)>gearValue(atual)))send('equip',{n:x.id})
  }
  for(const x of g.items.slice())if(!g.worn.includes(x.id)&&livre)send('salvage',{n:x.id})
  for(let n=1;n<=4;n++)if(itemCount(b,'mat'+n)>=12)send('combine',{item:'mat'+n})
  if(!b.jobs.some(j=>j.q==='forge')){
    let tier=lordTier(b);while(tier>0&&level<e.forjaPorTier[tier])tier--
    for(let rarity=4;rarity>=0;rarity--){
      if(level<e.forjaPorRaridade[rarity]||itemCount(b,'mat'+(rarity+1))<e.materiais||!sobra(forgeCost(b,rarity,tier).cost,3))continue
      // forja só quando a peça nova supera a pior em uso
      const novo={rarity,tier,plus:0},slot=[0,1,2,3,4,5].find(s=>{const a=gearItem(b,g.worn[s]);return !a||gearValue(novo)>gearValue(a)*1.15})
      if(slot!==undefined){send('forge',{i:slot,line,rarity,tier});break}
    }
  }
  const alvo=wornItems(b).filter(x=>x.plus<e.aprimoramentoMax).sort((x,y)=>x.plus-y.plus)[0]
  if(alvo&&livre&&sobra(enhanceCost(b,alvo).cost,4))send('enhance',{n:alvo.id})
}
function busyBot(b, q) {
  return b.jobs.some((j) => q==='build'?j.kind==='build':j.q===q)
}
// Falhas internas isoladas no modo seguro (usado só quando a simulação normal não fecha).
const simFaults:string[]=[]
// Experimenta um passo numa cópia: falso quando ele lança erro ou estraga um estado que estava válido.
function survives(s,b,step){
  const probe=()=>{const c=structuredClone(s);c.bots.forEach(x=>x.next=Math.max(x.next,c.t+1));return c}
  const c=probe(),k=[s,...s.bots].indexOf(b),antes=valid(c)
  try{step(c,[c,...c.bots][k]);c.bots.forEach(x=>x.next=Math.max(x.next,c.t+1));return valid(c)||!antes}
  catch(e){simFaults.push(String(e?.message||e));return false}
}
const catchUpStep=(ausencia:number)=>RULES.mundo.recuperacao.find(f=>ausencia<=f.ate).passo
const FILA_INTERNA=new Set(['build','tech','train','heal','trap','forge'])
function simulate(s, t, safe=false) {
  if (t < s.t) return
  let bots = s.bots,
    all = [s, ...bots]
  // Quem abriu o jogo estava presente até o último instante salvo; a ausência conta a partir dele.
  presentAt = s.t
  // Prioritize completed upgrades, training and returns across the entire kingdom.
  const priority = ['build', 'tech', 'train', 'heal', 'trap', 'back', 'hold', 'out']
  // Só se procura o próximo sino quando a lista de chefes mudou.
  let sino = -1, chefes: any
  // Ausência longa na campanha local. Chefes que expirariam sem participantes
  // não precisam ser posicionados. Preserva disputas abertas e as semanas mais recentes.
  const resumoChefes=t-s.t>RULES.mundo.chefesAusenciaMs&&!s.human&&
    !all.some(b=>b.human||b.jobs.some(j=>j.alvo||j.action==='cacar'||j.action==='wrally'))
  const reabrir=resumoChefes?t-RULES.mundo.chefesHistoricoMs:0
  while (true) {
    let bell = wakeCup(s, Math.min(t, presentAt + RULES.mundo.capitalRecuperacaoMs))
    // Chegada e partida dos chefes do mapa: o relógio do mundo para nelas, como nos sinos da capital.
    if (sino < 0 || s.cacadas?.chefes !== chefes) { sino = chefeSino(s, t, reabrir); chefes = s.cacadas?.chefes }
    // Laço simples de propósito: este trecho roda dezenas de milhares de vezes numa ausência longa.
    let at = Math.min(bell, sino), turno=Infinity
    const due = []
    // Um único percurso recolhe todos os empates do próximo instante.
    for (let i = 0; i < all.length; i++) {
      const b = all[i], l = b.jobs
      if(i&&!b.human&&b.next<turno)turno=b.next
      if(turno<at){at=turno;if(due.length)due.length=0}
      for(let k=0;k<l.length;k++){
        const j=l[k]
        if(j.end<at){at=j.end;if(due.length)due.length=0}
        if(j.end===at)due.push({b,j,i})
      }
    }
    if (at > t) break
    const interno = at !== bell && at !== sino && at !== turno && due.every(x=>FILA_INTERNA.has(x.j.kind))
    // Obra, pesquisa, treino, cura e armadilha só mexem no próprio reino: os outros não precisam parar neste instante.
    if (interno) for (const x of due) { accrueStock(x.b,at); if (x.b !== s) x.b.used = s.used }
    else for (const b of all) {
      accrueStock(b,at)
      if (b !== s) b.used = s.used
    }
    if (at === bell) {
      if (!s.cup.done) settleCup(s)
      else {
        s.cup = season(at, all.length)
        s.v++
      }
    }
    if (at === sino) { chefesAtualiza(s, at, reabrir); sino = -1 }
    if (due.length > 1) due.sort(
      (a, b) => priority.indexOf(a.j.kind) - priority.indexOf(b.j.kind) || a.i - b.i || a.j.id - b.j.id,
    )
    for (let { b, j } of due) {
      const n=b.jobs.indexOf(j)
      if(safe&&!survives(s,b,(c,x)=>finish(x,x.jobs.splice(n,1)[0],c))){b.jobs.splice(n,1);discardJob(s,b,j);simFaults.push('fila '+j.kind)}
      else{b.jobs.splice(n,1);finish(b, j, s)}
      // Obra, treino ou marcha: o objetivo cumprido fica gravado na hora, sem esperar o próximo comando.
      if(b===s||b.human)storySync(b)
      b.v++
    }
    for (let i = 0; i < bots.length; i++) {
      const b = bots[i]
      if (interno && b.used !== s.used) continue
      if (b.human) {
        b.used = {}
        continue
      }
      if (b.next === at) {
        // Numa ausência longa cada passo cobre vários turnos; o ritmo de cada rival é preservado.
        const passo=(resumoChefes&&RULES.mundo.repouso.find(f=>at-presentAt<=f.ate).passo)||catchUpStep(at-presentAt)
        let ativo=false
        for(let k=0;k<passo&&!ativo;k+=RULES.mundo.turnoMs)ativo=botAwake(s,i,at-k)
        turnSpan=passo/RULES.mundo.turnoMs
        // Rivais tentam ordens que podem ser recusadas; montar a pilha de cada recusa custava mais que a própria ordem.
        const pilha=Error.stackTraceLimit
        Error.stackTraceLimit=0
        try{if(!safe||survives(s,b,(c,x)=>turnBot(c,x,i,ativo)))turnBot(s, b, i, ativo)}finally{Error.stackTraceLimit=pilha}
        turnSpan=1
        b.next += passo
      }
      b.used = {}
      if (b.mail.length > 3) b.mail.length = 3
      if (b.ledger.length > 8) b.ledger = b.ledger.slice(-8)
    }
  }
  advance(s, t)
  if (clockCapital(s) >= cycle) {
    s.cup = season(s.start + Math.floor((t - s.start) / cycle) * cycle, all.length)
    if (clockCapital(s) >= finalBell) s.cup.done = true
  }
  for (let b of bots) {
    if (b.human) advance(b,t,s)
    else {accrueStock(b,t);if(b.next<=t)b.next=t+RULES.mundo.turnoMs}
  }
  presentAt = 0
  for(const b of all)if(b===s||b.human){postAviso(b);vipAviso(b)}
  for(const k of Object.keys(s.used))if(s.used[k]<=s.t)delete s.used[k]
  pruneNodes(s)
  cacaLimpa(s)
}

function pioneerWorld(t) {
  const s: any = newWorld(t)
  s.pioneer = true
  for(const b of s.bots)b.pioneer=true
  s.levels = names.map((_, i) => +([0,13].includes(i)))
  s.army = zero()
  s.r = [200, 0, 0, 0]
  s.boost = 0
  s.inventory = {supplies:1,tpStart:1}
  s.region.shield = t + day * 3
  s.story = storyNew()
  s.perfil = perfilNew()
  vipIniciar(s)
  retratoReino(s)
  return s
}
const chapters = [
  'Construa a serraria',
  'Recolha a madeira',
  'Plante a primeira fazenda',
  'Monte a tenda militar',
  'Erga o muro',
  'Amplie o castelo para o nível 2',
  'Construa o quartel',
  'Treine 30 soldados de infantaria',
  'Construa o hospital',
  'Vença o primeiro acampamento',
  'Aguarde o retorno',
  'Amplie o castelo para o nível 3',
  'Amplie o castelo para o nível 4',
  'Erga o castelo real',
  'Fortaleça o castelo para o nível 6',
  'Funde a vila de pedra · nível 7',
  'Consolide a vila · nível 8',
  'Eleve o burgo · nível 9',
  'Conclua a era do burgo · nível 10',
  ...Array.from({length:30},(_,i)=>'Evolua o castelo para o nível '+(i+11)),
]
const guidance = [1,1,5,16,12,0,2,2,3,-1,-1,0,0,0,0,0,0,0,0,...Array(30).fill(0)]
function chapter(s) {
  let l = s.levels
  return [
    l[1],
    s.taken,
    l[5],
    l[16],
    l[12],
    l[0] >= 2,
    l[2],
    s.trained >= 30,
    l[3],
    s.won,
    s.returned,
    l[0] >= 3,
    l[0] >= 4,
    l[0] >= 5,
    ...Array.from({length:35},(_,i)=>l[0]>=i+6),
  ].findIndex((v) => !v)
}

// Balanceamento central. Três camadas separadas:
//   1) DADOS: números públicos do Clash of Kings (wikis de fãs, ver docs/REFERENCIAS.md);
//   2) ESTIMATIVAS: níveis sem fonte, preenchidos por interpolação/extrapolação geométrica;
//   3) BALANCE: ajustes próprios de Coroas de Ferro. Nunca são apresentados como dados oficiais.
// Recursos: CoK madeira/comida/ferro/mithril = Coroas madeira/comida/pedra/ferro.
const ECO_REF='2026-12-23'
const TENDA=16, BASE_SLOTS=17

// ---------- unidades múltiplas ----------
// Cada unidade é um "lote" (slot) próprio; herda custo, tamanho e arte do tipo.
// Máximo de fazendas/serrarias/hospitais/tendas = 10 (fonte). Nível de castelo de cada unidade: estimado.
// Até o castelo 7 são sete unidades (duas fazendas, duas serrarias, duas tendas e um hospital), que é o que o recinto comporta;
// as seguintes chegam junto com a primeira expansão, no 8.
const UNIT_UNLOCKS={
  5:[1,4,8,12,14,16,18,20,22,24], 1:[1,4,8,12,14,16,18,20,22,24],
  6:[10,14,18,21,24], 7:[15,18,21,24,27],
  3:[2,8,9,12,15,17,19,21,23,25], 16:[1,3,8,9,12,14,16,18,20,22],
}
const PLURAL={1:'Serraria',3:'Hospital',5:'Fazenda',6:'Pedreira',7:'Mina de ferro',16:'Tenda militar'}
const slotType=names.map((_,i)=>i), slotUnit=names.map(()=>1)
function addSlot(t,unit,label){
  slotType.push(t);slotUnit.push(unit);names.push(label)
  const o=t<16?t:2
  costs.push(costs[o].slice())
  UNLOCKS.push({nivel:UNIT_UNLOCKS[t][unit-1],funcao:t===TENDA?'Aumenta o volume e a velocidade de treinamento.':UNLOCKS[t].funcao})
}
addSlot(TENDA,1,'Tenda militar')
for(const t of [5,1,6,7,3,16])for(let u=2;u<=UNIT_UNLOCKS[t].length;u++)addSlot(t,u,PLURAL[t]+' '+u)
UNLOCKS[6].nivel=10;UNLOCKS[7].nivel=15;UNLOCKS[3].nivel=2
// Estruturas do reino: cada uma é um tipo próprio (o id do tipo é o próprio lote).
function addType(nome,nivel,funcao){const i=names.length;slotType.push(i);slotUnit.push(1);names.push(nome);costs.push([0,0,0,0,30,nivel]);UNLOCKS.push({nivel,funcao});return i}
const MERCADO=addType('Mercado',5,'Troca recursos e os envia a aliados.')
const SALAO=addType('Salão de Guerra',12,'Organiza ataques conjuntos da aliança.')
const FERRARIA=addType('Ferraria',6,'Forja e aprimora equipamentos.')
const TAVERNA=addType('Taverna',3,'Oferece contratos diários.')
const POCO=addType('Poço dos Desejos',7,'Concede desejos e oferendas.')
const CIVIC_TYPES=[MERCADO,SALAO,FERRARIA,TAVERNA,POCO]
costs.forEach((c,i)=>{c[5]=UNLOCKS[i].nivel})
const typeOf=i=>slotType[i]??i
const slotsOf=t=>slotType.reduce((a,x,i)=>(x===t&&a.push(i),a),[] as number[])
const bestLevel=(s,t)=>slotsOf(t).reduce((m,i)=>Math.max(m,s.levels[i]||0),0)
const unitCount=(s,t)=>slotsOf(t).filter(i=>s.levels[i]>0).length
const unitLimit=(s,t)=>UNIT_UNLOCKS[t]?UNIT_UNLOCKS[t].filter(l=>l<=s.levels[0]).length:1
// Lotes que aparecem nas listas: os construídos e o próximo vazio de cada tipo.
function listedSlots(s){
  const seen=new Set()
  return names.map((_,i)=>i).filter(i=>{
    if(s.levels[i]>0||s.jobs.some(j=>j.kind==='build'&&j.i===i))return true
    if(seen.has(typeOf(i)))return false
    seen.add(typeOf(i));return true
  })
}

// ---------- fases de progressão e categorias (configuração central) ----------
const PHASES=[
  {id:'fundacao',nome:'Fundação',de:1,ate:8,foco:'Recursos, primeiras tropas e muralha.'},
  {id:'expansao',nome:'Expansão',de:9,ate:16,foco:'Novas produções, pesquisas e marchas.'},
  {id:'consolidacao',nome:'Consolidação',de:17,ate:25,foco:'Exército maior e defesa.'},
  {id:'dominio',nome:'Domínio',de:26,ate:30,foco:'Tropas avançadas e disputa do reino.'},
  {id:'legado',nome:'Legado',de:31,ate:40,foco:'Aperfeiçoamento imperial.'},
]
const phaseOf=l=>PHASES.find(p=>l<=p.ate)||PHASES[PHASES.length-1]
const CATEGORIES={economia:'Economia',militar:'Militar',defesa:'Defesa',reino:'Reino'}
// índice = tipo (0–16); o id é estável e não muda entre versões.
const BUILDING_META=[['castle','reino'],['sawmill','economia'],['barracks','militar'],['hospital','militar'],['depot','economia'],['farm','economia'],['quarry','economia'],['mine','economia'],['college','reino'],['range','militar'],['stable','militar'],['siege','militar'],['wall','defesa'],['beacon','defesa'],['embassy','reino'],['drill','militar'],['tent','militar']].map(([id,categoria])=>({id,categoria}))
Object.assign(BUILDING_META,{[MERCADO]:{id:'market',categoria:'economia'},[SALAO]:{id:'warhall',categoria:'militar'},[FERRARIA]:{id:'forge',categoria:'militar'},[TAVERNA]:{id:'tavern',categoria:'reino'},[POCO]:{id:'well',categoria:'economia'}})

// ---------- tabelas ----------
// Lista (índice = nível-1, 0 = sem fonte) ou mapa {nível: valor}.
// Acima de "teto" (nível 30 da referência) o crescimento extrapolado é contido.
function series(src,from=1,ratio=1.3,teto=MAX_LEVEL,acima=ratio){
  const known=new Map<number,number>()
  if(Array.isArray(src))src.forEach((v,i)=>v&&known.set(i+1,v));else for(const k in src)known.set(+k,src[k])
  const keys=[...known.keys()].sort((a,b)=>a-b),v=[0],ok=[false]
  for(let l=1;l<=MAX_LEVEL;l++){
    let n=0
    if(known.has(l))n=known.get(l)!
    else if(l>=from){
      const lo=keys.filter(k=>k<l).pop(),hi=keys.find(k=>k>l)
      if(lo&&hi)n=known.get(lo)!*(known.get(hi)!/known.get(lo)!)**((l-lo)/(hi-lo))
      else if(lo&&l>teto){n=v[l-1]*acima}
      else if(lo){const prev=keys[keys.indexOf(lo)-1]
        const g=prev?Math.min(ratio,Math.max(1.05,(known.get(lo)!/known.get(prev)!)**(1/(lo-prev)))):ratio
        n=known.get(lo)!*g**(l-lo)}
      else if(hi)n=known.get(hi)!/1.45**(hi-l)
    }
    v.push(Math.max(v[l-1],Math.round(n)));ok.push(known.has(l))
  }
  return {v,ok}
}
const half=(o,f)=>Array.isArray(o)?o.map(v=>Math.round(v*f)):Object.fromEntries(Object.entries(o).map(([k,v])=>[k,Math.round((v as number)*f)]))
const FARM_RATE=[120,240,366,498,636,780,930,1086,1248,1416,1590,1770,1956,2148,2346,2550,2760,2976,3198,3426,3660,3900,4146,4398,4656,4920,5190,5466,5748,6036]
const IRON_RATE=[20,40,61,83,106,130,155,181,208,236,265,295,326,358,391,425,460,496,533,571,610,650,691,733,776]
const FARM_POWER=[1,2,3,4,5,6,8,12,17,24,31,40,51,64,80,100,125,154,191,235,285,356]
const IRON_POWER=[1,3,8,15,29,53,89,137,195,262,342,439,558,704,881,1098,1364,1688,2084,2568,3117,3740,4446,5246,6154]
const FARM_WOOD=[0,140,196,294,470,846,1608,3217,6435,12870,25740,51480,97813,176063,329934,369733,517626]
const FARM_TIME=[2,150,320,380,480,620,993,1594,1935,2635,3161,3574,4467,5974,7258,9073,10882]
const BK={w:[589,825,1124,1733,2770,4991,9483,19000,37933,75866,152000,303464,577000,1040000,1560000,2180000,3050000,3970000,5156653,6700000,8710000],
  f:[0,471,660,990,1580,2852,5419,10800,21676,43352,86700,173408,329000,593000,890000,1250000,1740000,2270000,2946659,3830000,4980000],
  p:{11:14500,12:28901,14:98842,15:148264,16:207569,17:290597,19:491109,20:638000,21:830000},m:{16:51892,17:72649,18:94400,19:122777,20:160000,21:207000},
  t:[99,299,710,1349,3406,8009,15769,21453,26494,30893,37967,48194,0,71796,87613,108525,135657]}
const WALL_W={2:2016,3:2822,4:4233,5:6773,6:12192,7:23166,8:46332,9:92665,10:185330,11:370660,12:741320,13:1410000,14:2540000,15:3802973,16:5324162,17:7453827,18:9689975,19:12596968,20:16376058,29:174000000}
const WT=[0,423,592,889,1422,2561,4866,9733,19466,38932,77864,156000,296000,547444,798888,1182354,1565821]
// w madeira, f comida, p ferro(CoK), m mithril(CoK), t segundos. "conf" = colunas com fonte.
const COK:any={
  castle:{w:{2:2800,3:3900,4:5800,5:9400,6:16900,7:32000,8:64000,9:128000,10:257000,16:5400000,17:7600000,21:21800000,30:231000000},f:'w',
    p:{11:24000,16:519000,17:726000,21:2070000,30:22000000},m:{16:32000,17:45000,21:129000,30:1380000},t:{2:280,3:600,4:2400,5:4800,6:9600,9:51873,16:209413,17:250960,21:579916,30:1987200}},
  wall:{w:WALL_W,f:'w',p:{11:11583,12:23166,13:44000,14:79200,15:118842,16:166380,17:232932,18:302811,19:393655,20:511751,29:5430000},
    m:{16:13865,17:19411,18:25234,19:32804,20:42645,29:452000},t:{2:299,3:790,4:1500,5:4201,6:10587,7:18060,8:25284,9:30340,10:36226,11:42009,12:50567,13:65089,14:75783,15:97322,16:121653,17:152903,18:186676,19:237821,20:286546,29:858223}},
  farm:{w:FARM_WOOD,t:FARM_TIME},
  sawmill:{f:FARM_WOOD,t:FARM_TIME,est:true},
  quarry:{w:half(FARM_WOOD,1.2),f:half(FARM_WOOD,1.2),t:FARM_TIME,est:true},
  mine:{w:half(FARM_WOOD,1.5),f:half(FARM_WOOD,1.5),t:FARM_TIME,est:true},
  barracks:BK,
  hospital:{w:[203,284,397,596,955,1720,3270,6530,0,26100,32200,64311,122191,220000,0,375000,525391],p:{11:3350,12:6699,13:12728,14:22900,16:39100,17:54728},m:{16:5860,17:8209},t:[160,272,650,700,1005,1810,2965,4152,0,5838,7174,8512,11097,13300,0,20394,25268]},
  tent:{w:[255,357,499,749,0,2159,4102,6531,13063,26126,40392,64311,153491,276284,414000,471410,659974,857966,1120000],p:{11:4207,12:6699,13:15988,14:28779,15:43200,16:49105,17:68747,18:89371,19:116000},m:{16:7365,17:10312,18:13405,19:17400},t:[160,252,650,700,0,1896,3037,4252,4876,5851,7348,8777,10639,13300,16625,20781,25977,32008,37582]},
  drill:{w:[196,274,393,577,923,1662,3158,6317,12634,25268,50500,101073,192039,345671,518507,726000,1020000,1321156,1717503,2232754],f:[98,137,192,288,461,831,1579,3158,6317,12634,25300,50536,96019,172835,259253,363000,508000,660578,858751,1116377],p:{11:6320,12:12634,13:24004,14:43208,15:64813,16:90700,17:127000,19:214687,20:279094},m:{16:22700,17:31800,19:53671,20:69773},t:FARM_TIME,estT:true},
  depot:{w:{2:1260,3:1760,4:2650,5:4230,6:7620,7:14500,10:116000,11:143000,15:1462681,16:1660000,17:2330000,18:3028117,19:3940000,20:5120000,21:6650000,22:8650000},p:{11:14900,15:152362,16:173000,17:243000,19:410000,20:533000,21:693000,22:901000},m:{16:26000,17:36400,18:47314,19:61500,20:80000,21:104000,22:135000},t:FARM_TIME,estT:true},
  college:{w:{6:8467,10:128701,11:171601,12:343203,13:625807,14:1173757,15:1760635,16:2112762,17:2957867,18:3845228,20:6498435,21:8500000,23:14300000,24:18600000,25:24100000,26:31400000,27:40800000,28:53000000,29:68900000,30:89600000},p:{12:28600,13:54340,14:97813,15:146635,16:176063,17:246488,18:320435,19:417000,20:541536,21:704000,23:1190000,30:7470000},m:{16:22007,17:30811,18:40054,19:52100,20:67692,21:88000,27:425000},t:FARM_TIME,estT:true},
  embassy:{w:{11:92793,12:185587,13:352616,14:625308,15:952000,18:1617238,19:2100000},p:{11:15465,12:30931,13:58769,14:108884,15:159000,18:269539,19:350000},m:{18:67384,19:87600},t:FARM_TIME,estT:true},
  tower:{w:WT,p:{11:8110,12:16200,13:30800,14:57008,15:83217,16:123161,17:163106},m:{16:13000,17:24465},t:[0,113,296,562,1350,2900,5569,9359,11314,13248,15898,19423,24279,30498,36677,47051]},
}
// Tipo de Coroas → tabela. Campos de tiro, estábulo e oficina seguem a tabela do quartel.
const TABLE_OF=['castle','sawmill','barracks','hospital','depot','farm','quarry','mine','college','barracks','barracks','barracks','wall','tower','embassy','drill','tent']
Object.assign(TABLE_OF,{[MERCADO]:'embassy',[SALAO]:'embassy',[FERRARIA]:'barracks',[TAVERNA]:'drill',[POCO]:'depot'})
const TABLES=Object.fromEntries(Object.entries(COK).map(([k,d]:any)=>[k,Object.fromEntries(['w','f','p','m','t'].map(c=>{
  const src=c==='f'&&d.f==='w'?d.w:d[c],from=c==='p'?11:c==='m'?16:1
  const r=src?series(src,from,c==='t'?1.2:1.3,30,1.1):{v:Array(MAX_LEVEL+1).fill(0),ok:Array(MAX_LEVEL+1).fill(false)}
  if(d.est||c==='t'&&d.estT)r.ok=r.ok.map(()=>false)
  return [c,r]
}))])) as any

// ---------- BALANCE (decisões de Coroas, não são dados do CoK) ----------
const BALANCE=Object.freeze({
  // Tempo: cresce aos poucos desde o castelo 5. Custo: medido com ferramentas/progressao.js para que a obra, e não a
  // espera por recurso, seja o ritmo normal do meio do jogo.
  time:{4:.08,6:.14,8:.24,10:.36,12:.48,16:.6,30:.6,40:.45}, cost:{8:.12,12:.115,16:.105,20:.1,25:.085,30:.065,40:.04},
  insumos:{16:0,24:1,40:1},
  upkeep:RULES.safra.manutencao,          // comida por soldado/hora (sem fonte: estimado)
  hoursStored:RULES.safra.horas,
})
function ramp(o,l){
  const k=Object.keys(o).map(Number).sort((a,b)=>a-b)
  if(l<=k[0])return o[k[0]]
  for(let i=1;i<k.length;i++)if(l<=k[i])return o[k[i-1]]+(o[k[i]]-o[k[i-1]])*(l-k[i-1])/(k[i]-k[i-1])
  return o[k[k.length-1]]
}
// Fatores por nível, calculados uma vez: o custo de cada obra é consultado milhares de vezes por dia simulado.
const FATOR_CUSTO=Array.from({length:MAX_LEVEL+1},(_,l)=>ramp(BALANCE.cost,l)),FATOR_TEMPO=Array.from({length:MAX_LEVEL+1},(_,l)=>ramp(BALANCE.time,l))
// Custo e tempo para chegar ao nível "l" de um tipo.
function custoHistorico(t,l){
  const d=TABLES[TABLE_OF[t]],f=FATOR_CUSTO[l]??ramp(BALANCE.cost,l),n=c=>Math.round(d[c].v[l]*f)
  // Primeiro nível de fazenda e serraria é gratuito: nunca existe beco sem produção.
  const livre=l===1&&(t===1||t===5)
  // Substituição parcial da pedra por andaimes de madeira e provisões.
  const pedra=n('p'),troca=Math.floor(pedra*.10*ramp(BALANCE.insumos,l))
  return {cost:livre?[0,0,0,0]:[n('w')+3*troca,n('f')+6*troca,pedra-troca,n('m')],sec:Math.max(2,Math.round(d.t.v[l]*(FATOR_TEMPO[l]??ramp(BALANCE.time,l)))),
    confirmed:!(t>=9&&t<=11)&&['w','f','p','m'].every(c=>!d[c].v[l]||d[c].ok[l]),timeConfirmed:!(t>=9&&t<=11)&&!!d.t.ok[l]}
}
// Requisitos do castelo: tabela própria em RULES.castelo.requisitos (o servidor pode trocá-la sem mexer no motor).
const TIPO_POR_CHAVE:any={castelo:0,serraria:1,quartel:2,hospital:3,armazem:4,fazenda:5,pedreira:6,mina:7,academia:8,arqueiros:9,estabulo:10,oficina:11,muralha:12,farol:13,embaixada:14,praca:15,tenda:TENDA,
  mercado:MERCADO,salao:SALAO,ferraria:FERRARIA,taverna:TAVERNA,poco:POCO}
const castleNeeds=(l):number[][]=>Object.entries((RULES.castelo.requisitos as any)[l]||{}).map(([k,n])=>[TIPO_POR_CHAVE[k],n as number])
function typeRequirements(t,l){
  if(t===0)return castleNeeds(l)
  const req=[[0,l]]
  if(t===3&&l>1)req.push([16,l])   // hospital exige tenda do mesmo nível
  if(t===13&&l>1)req.push([5,l])   // torre de vigia exige fazenda do mesmo nível
  return req
}

// ---------- benefícios ----------
const PRODUCES={1:0,5:1,6:2,7:3}
const TAXAS_ANTIGAS=[series(FARM_RATE,1,1.05),series(FARM_RATE,1,1.05),series(IRON_RATE,1,1.06),series(IRON_RATE.map(v=>Math.round(v/2)),1,1.06)]
const SAFRA=RULES.safra
const RATE_TABLE=TAXAS_ANTIGAS.map(({v},k)=>({
  v:v.map((x,n)=>Math.round(x*ramp(SAFRA.producao[k],n))),ok:v.map(()=>false)
}))
const equivalente=(v:number[])=>v.reduce((a,x,k)=>a+x*SAFRA.pesos[k],0)
// Pré-cálculo evita ordenação de faixas no laço da simulação. Os vetores públicos são cópias.
function tabelaSafra(t:number){
  const linhas=[null]
  for(let n=1;n<=MAX_LEVEL;n++){
    const x=custoHistorico(t,n),k=PRODUCES[t],ant=linhas[n-1]
    if(k!==undefined){
      const v=RATE_TABLE[k].v,delta=v[n]-(v[n-1]||0)
      const teto=delta*SAFRA.pesos[k]*ramp(SAFRA.retornoHoras,n)
      const f=Math.min(1,teto/Math.max(1,equivalente(x.cost)))
      x.cost=x.cost.map((c,i)=>Math.max(ant?.cost[i]||0,Math.floor(c*f)))
      if(f<1)x.confirmed=false
    }else{
      const alvo=t===0?SAFRA.baseCastelo[n]:0
      const fator=ramp(SAFRA.duracao,n)
      const peso=t===0||t===12?1:(t===8||t===4 ? .65 : .35)
      x.sec=Math.max(ant?.sec||0,alvo||Math.round(x.sec*(1+peso*(fator-1))))
      if(fator!==1)x.timeConfirmed=false
    }
    linhas.push(x)
  }
  return linhas
}
const PRECOS_SAFRA=Object.fromEntries(Object.keys(TABLE_OF).map(k=>[k,tabelaSafra(+k)]))
function levelCost(t,l){
  const d=PRECOS_SAFRA[t]?.[l]
  if(!d)return custoHistorico(t,l)
  return {...d,cost:d.cost.slice()}
}
const POWER_TABLE={farm:series(FARM_POWER,1,1.2),sawmill:series(FARM_POWER,1,1.2),quarry:series(IRON_POWER,1,1.2),
  barracks:series([12,31,64,123,234,421,707,1094,1550,2087,2719,3492,4437,5592,7002,8726,10833,13407,16553,20397,24756,29700,35306,41663,48871,57046,66317,76829,88750,102269]),
  hospital:series({11:424,12:544,13:692,14:872,15:1092},1,1.25),depot:series([7,18,38,73,139,251,421,652,923,1243,1620,2081,2644,3331,4172,5199,6454,7988,9863,12153,14750,17696],1,1.2),
  wall:series({11:3024,12:3883,13:4933,14:6217,15:7785},1,1.25),embassy:series([5,15,31,60,114,205,345,534,756,1018],1,1.25)}
function buildingPower(i,l){const p=POWER_TABLE[TABLE_OF[typeOf(i)]];return l>0&&p?p.v[l]:0}
function totalPower(s){return s.levels.reduce((a,l,i)=>a+buildingPower(i,l),0)}
const unitRate=(t,l)=>l>0&&PRODUCES[t]!==undefined?RATE_TABLE[PRODUCES[t]].v[l]:0
function baseRate(s,res){return s.levels.reduce((a,l,i)=>a+(PRODUCES[typeOf(i)]===res?unitRate(typeOf(i),l):0),0)}
const HOSPITAL_BEDS=SAFRA.leitos  // por nível de hospital (fonte: níveis 11–15)
const TENT_VOLUME=series({1:10,2:10,3:20,4:20,30:150},1),TENT_SPEED=series({1:1,2:2,3:2,4:3,30:20},1)
function tentBonus(s){
  return slotsOf(TENDA).reduce((a,i)=>{const l=s.levels[i]||0;return l?[a[0]+TENT_VOLUME.v[l],a[1]+TENT_SPEED.v[l]/100]:a},[0,0])
}
// Praça de reunião: crescimento próprio de Coroas. A curva anterior (até 101.600) passava do limite do
// próprio exército a partir do nível 10, então a Praça deixava de importar; agora cada nível conta.
function marchSize(s){const p=s.levels[15]||0,m=RULES.marcha;return Math.floor((m.porCastelo*s.levels[0]+m.porPraca*p+m.porPraca2*p*p)*(1+RULES.maestria.marchaPorNivel*(s.tech?.[15]||0)+estudo(s,'marcha')))}
function upkeepPerHour(s){
  let total=0
  for(let k=0;k<BALANCE.upkeep.length;k++){
    let tropas=s.army[k]
    for(const j of s.jobs)if(j.p&&j.a)tropas+=j.a[k]||0
    total+=BALANCE.upkeep[k]*(1+RULES.tropa.sustentoPorDegrau*((s.tier?.[k]||1)-1))*tropas
  }
  return Math.ceil(total)
}
function embassyHelp(l){return l?{times:l+2,sec:30+3*(l-1)}:{times:0,sec:0}}

// Periods are deterministic UTC periods of the authoritative campaign clock.
// The castle tier is captured at the beginning of each day/week: upgrading
// a castle never erases progress or makes existing work incomplete.
const dailyTasks=[
  ['Recolher produção',250,20,'madeira'],
  ['Concluir uma construção',1,25,'item_build900'],
  ['Treinar ou curar soldados',20,20,'infantaria'],
  ['Concluir uma pesquisa',1,15,'item_research900'],
  ['Concluir expedição e retornar',1,20,'item_march25'],
  ['Vencer uma batalha e retornar',1,15,'item_sword'],
  ['Apoiar a aliança',1,10,'item_royal'],
  ['Trazer recursos do mapa',160,25,'item_march25']
] as const
const dailyMilestones=[20,50,75]
const weeklyEvents=[
  {title:'Colheita do vale',detail:'Recolha recursos produzidos na cidade.',task:0,goals:[2000,6000,12000],art:'madeira'},
  {title:'Treinamento de soldados',detail:'Treine ou cure soldados.',task:2,goals:[100,250,500],art:'infantaria'},
  {title:'Rotas do reino',detail:'Conclua expedições e traga suas tropas de volta.',task:4,goals:[4,10,20],art:'item_march25'},
  {title:'Bandeiras do vale',detail:'Vença batalhas e conclua o retorno.',task:5,goals:[2,5,10],art:'item_sword'}
]
const dailyPrizes=[{wood100:1,food100:1},{speed300:1,stone50:1},{supplies:1,xp20:1}]
const weeklyPrizes=[{wood500:1,food500:1},{build900:1,train900:1},{royal:1,speed3600:1}]
function periodDay(t){return Math.floor(t/day)}
function periodWeek(t){return Math.floor((t/day+3)/7)}
function activityState(t,l=1){return {day:periodDay(t),week:periodWeek(t),dayLevel:l,weekLevel:l,daily:dailyTasks.map(()=>0),weekly:0,dayClaim:[false,false,false],weekClaim:[false,false,false]}}
function migrateActivity(s){
  const a=s.activity
  // Legacy fixed targets remain fixed until the next reset; preserve claim flags.
  if(a.dayLevel===undefined)a.dayLevel=1
  if(a.weekLevel===undefined)a.weekLevel=1
  if(Array.isArray(a.daily)&&a.daily.length===7)a.daily.push(0)
}
function dailyGoal(s,i){
  const l=s.activity.dayLevel
  if(i===0)return dailyTasks[i][1]*(1+Math.floor((l-1)**2/5))
  if(i===2)return dailyTasks[i][1]+4*(l-1)
  if(i===7)return dailyTasks[i][1]*(1+Math.floor((l-1)/4))
  return dailyTasks[i][1]
}
function weeklyEvent(s){
  const e=weeklyEvents[(s.activity.week%weeklyEvents.length+weeklyEvents.length)%weeklyEvents.length],l=s.activity.weekLevel
  const m=e.task===0?1+Math.floor((l-1)**2/5):e.task===2?1+Math.floor((l-1)/8):1+Math.floor((l-1)/15)
  return {...e,goals:e.goals.map(n=>n*m)}
}
function syncActivity(s){
  const a=s.activity
  if(a.day!==periodDay(s.t)){a.day=periodDay(s.t);a.dayLevel=s.levels[0];a.daily=dailyTasks.map(()=>0);a.dayClaim=[false,false,false];s.v++}
  if(a.week!==periodWeek(s.t)){a.week=periodWeek(s.t);a.weekLevel=s.levels[0];a.weekly=0;a.weekClaim=[false,false,false];s.v++}
}
function validActivity(s){
  const a=s.activity,nat=v=>Number.isSafeInteger(v)&&v>=0
  const flags=v=>Array.isArray(v)&&v.length===3&&v.every(b=>typeof b==='boolean')
  const level=v=>Number.isSafeInteger(v)&&v>=1&&v<=MAX_LEVEL
  return !!a&&nat(a.day)&&nat(a.week)&&a.day<=periodDay(s.t)&&a.week<=periodWeek(s.t)&&level(a.dayLevel)&&level(a.weekLevel)&&
    Array.isArray(a.daily)&&a.daily.length===dailyTasks.length&&a.daily.every((v,i)=>nat(v)&&v<=dailyGoal(s,i))&&
    nat(a.weekly)&&a.weekly<=weeklyEvent(s).goals[2]&&flags(a.dayClaim)&&flags(a.weekClaim)
}
function recordActivity(s,i,n){
  if(!Number.isSafeInteger(n)||n<=0||!Number.isInteger(i)||i<0||i>=dailyTasks.length)return
  syncActivity(s)
  const a=s.activity,e=weeklyEvent(s),goal=dailyGoal(s,i),previous=a.daily[i]
  a.daily[i]=Math.min(goal,a.daily[i]+n)
  if(previous<goal&&a.daily[i]>=goal)addLordXP(s,[35,40,35,35,35,45,25,30][i])
  if(e.task===i)a.weekly=Math.min(e.goals[2],a.weekly+n)
}
function dailyScore(s){return dailyTasks.reduce((total,d,i)=>total+(s.activity.daily[i]>=dailyGoal(s,i)?d[2]:0),0)}
function activityReady(s){
  return dailyMilestones.filter((v,i)=>dailyScore(s)>=v&&!s.activity.dayClaim[i]).length+weeklyEvent(s).goals.filter((v,i)=>s.activity.weekly>=v&&!s.activity.weekClaim[i]).length
}
function activityPrize(s,weekly,i){
  const base=(weekly?weeklyPrizes:dailyPrizes)[i],l=weekly?s.activity.weekLevel:s.activity.dayLevel
  return Object.fromEntries(Object.entries(base).map(([k,v])=>{
    const kind=itemsById[k].kind,scale=kind==='resource'?1+Math.floor((l-1)**2/15):
      kind==='speed'?1+Math.floor((l-1)/7):1+Math.floor((l-1)/10)
    return [k,v*scale]
  }))
}
function claimActivity(s,weekly,i){
  check(Number.isSafeInteger(i)&&i>=0&&i<3)
  syncActivity(s)
  const a=s.activity,flags=weekly?a.weekClaim:a.dayClaim,steps=weekly?weeklyEvent(s).goals:dailyMilestones,prize=activityPrize(s,weekly,i)
  check(!flags[i]&&(weekly?a.weekly:dailyScore(s))>=steps[i],'REQUIREMENT')
  for(const [id,n] of Object.entries(prize))check(itemCount(s,id)+n<=itemLimit,'ITEM_LIMIT')
  for(const [id,n] of Object.entries(prize))modifyItem(s,id,n)
  flags[i]=true
  vipPontos(s,(weekly?VIP.pontos.semana:VIP.pontos.atividade)[i],weekly?'Atividade semanal':'Atividade diária')
  addLordXP(s,(weekly?80:30)*(i+1))
}

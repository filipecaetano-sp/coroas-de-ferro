// Recuperação de partidas. Só atua quando a validação falha: corrige ou descarta o registro
// defeituoso, devolve o que ele custou e nunca apaga o restante do progresso.

// Regras de um registro de fila ou de correio (as mesmas usadas por valid()).
function validRecord(j){
  const nat=n=>Number.isSafeInteger(n)&&n>=0
  // Array.from confere também posições vazias, que every() sozinho pularia.
  const nats=a=>Array.from(a).every(nat)
  if(!j||typeof j!=='object')return false
  if(j.formation!==undefined&&!validFormation(j.formation))return false
  if(j.challenge!==undefined&&(!nat(j.challenge)||j.challenge>MAX_LEVEL||j.challenge>0&&(j.challenge<5||j.action!=='attack'||tile(j.p).k!==4||same(j.p,first))))return false
  if(j.intel!==undefined&&(!nat(j.intel.castle)||j.intel.castle<1||j.intel.castle>MAX_LEVEL||!validFormation(j.intel.formation)||(j.intel.defense!==undefined&&(!Number.isFinite(j.intel.defense)||j.intel.defense<0))||!Array.isArray(j.intel.loot)||j.intel.loot.length!==4||!nats(j.intel.loot)))return false
  if (j.partner && (!inRealm(j.partner) || !nat(j.assist) || j.assist > 10))return false
  if (j.route && (!Array.isArray(j.route.stops) || !Array.isArray(j.route.weight) ||
      !j.route.stops.every((p) => Array.isArray(p) && p.length === 2 && p.every(nat)) || !j.route.weight.every(Number.isFinite)))return false
  if(j.motionAt!==undefined||j.motionFraction!==undefined||j.travelDuration!==undefined){
    if(!['out','back'].includes(j.kind)||!nat(j.motionAt)||j.motionAt<j.start||j.motionAt>j.end||!Number.isFinite(j.motionFraction)||j.motionFraction<0||j.motionFraction>1||!nat(j.travelDuration)||j.travelDuration<1)return false
  }
  if (j.kind === 'hold' && (!nat(j.duration) || !j.wounds || !j.loss)) return false
  if([j.colhido,j.saque].some(n=>n!==undefined&&!nat(n)))return false
  if (j.battle && (!Array.isArray(j.battle.left) || !Array.isArray(j.battle.enemy))) return false
  if (j.allyLoot && (!Array.isArray(j.allyLoot) || !nats(j.allyLoot))) return false
  if (!validCacaJob(j) || !validParte(j)) return false
  if (!nat(j.id) || !nat(j.start) || !nat(j.end) || typeof j.q !== 'string' ||
      !['Lia','Breno','Íris','build','build2','build3','tech','heal','trap','forge','train0','train1','train2','train3'].includes(j.q))return false
  if (['out', 'back', 'hold'].includes(j.kind) &&
      (!Array.isArray(j.p) || j.p.length !== 2 || !j.p.every((v) => nat(v) && v < size) || !Array.isArray(j.a)))return false
  if (['build', 'train', 'tech'].includes(j.kind) && (!nat(j.i) || j.i >= ({build:names.length,train:4,tech:research.length}[j.kind]))) return false
  if (['heal', 'train'].includes(j.kind) && !j.a) return false
  for (let k of ['a', 'original', 'loot', 'wounds', 'guard', 'loss'])
    if (j[k] && (!Array.isArray(j[k]) || j[k].length !== 4 || !nats(j[k]))) return false
  return true
}
const validMail=m=>validRecord(m)&&Array.isArray(m.p)&&m.p.length===2&&Array.isArray(m.a)&&m.a.length===4&&Array.from(m.a).every(n=>Number.isSafeInteger(n)&&n>=0)&&(m.title===undefined||typeof m.title==='string')

// Textos de um arquivo importado vão para a tela: nenhum texto do jogo usa estes sinais.
function scrubText(o,depth=0){
  if(!o||typeof o!=='object'||depth>12)return o
  for(const k of Object.keys(o)){
    const v=o[k]
    if(typeof v==='string')o[k]=v.replace(/[<>"`]/g,'')
    else scrubText(v,depth+1)
  }
  return o
}

// Número inteiro não negativo recuperado do próprio valor (texto numérico, fração); senão, do
// reserva (cópia anterior da partida); senão, zero.
const count=v=>Number.isSafeInteger(v)&&v>=0
function whole(v,reserve:any=0){
  const n=typeof v==='string'&&v.trim()!==''?Number(v):v
  if(typeof n==='number'&&n>=0&&n<=Number.MAX_SAFE_INTEGER)return Math.floor(n)
  return count(reserve)?reserve:0
}
const wholeList=(a,n,reserve?:any)=>Array.from({length:n},(_,i)=>whole(a?.[i],reserve?.[i]))
// every() pula posições vazias de uma lista; aqui cada uma é conferida.
const isWholeList=(a,n)=>{if(!Array.isArray(a)||a.length!==n)return false;for(let i=0;i<n;i++)if(!count(a[i]))return false;return true}
const point=p=>isWholeList(p,2)&&p[0]<size&&p[1]<size
const jobKinds=['out','back','hold','heal','tech','build','train','trap','forge']
// Duas filas com o mesmo conteúdo são a mesma ordem gravada duas vezes: a cópia não devolve nada.
const jobContent=j=>JSON.stringify([j.kind,j.start,j.end,j.i,j.p,j.a,j.cost,j.action])

// Desfaz uma fila que não pode ser concluída, devolvendo custo e tropas ao dono. Valores acima
// das capacidades são lixo de um registro danificado e não voltam.
function discardJob(w,b,j){
  if(!j||typeof j!=='object')return
  const add=(k,v,max)=>{if(isWholeList(v,4)&&Array.isArray(b[k])&&sum(v)<=max)b[k]=b[k].map((x,i)=>whole(x)+v[i])}
  const troops=2*armyCapacity(b)
  if(isWholeList(j.cost,4)&&j.cost.every(v=>v<=cap(b))){
    devolverCusto(b,j,1,'Fila · recuperação','recuperacao')
  }
  if(j.kind==='heal')add('hurt',j.a,beds(b)+troops)
  // Materiais da forja voltam com o custo.
  if(j.kind==='forge'&&/^mat[1-5]$/.test(j.mats?.id)&&count(j.mats.n)&&j.mats.n<=RULES.equipamento.materiais)devolverMateriais(b,j)
  if(['out','back','hold'].includes(j.kind)){
    add('army',j.a,troops);add('hurt',j.wounds,troops)
    if(j.partner&&town(w,j.partner))try{restorePartner(w,j)}catch{}
    if(j.action==='capital'&&w.cup){const i=position(w,b);if(j.post){const t=w.cup.towers?.[j.post-1];if(t&&t.owner===i)t.owner=-1}else if(w.cup.owner===i)w.cup.owner=-1}
  }
  if(j.kind==='build'&&b.layout&&Number.isInteger(j.i)&&!b.levels?.[j.i])try{releaseLot(b,j.i)}catch{b.layout[j.i]=null}
}

// Níveis: um Castelo ilegível (ou contrariado por várias construções) é o registro defeituoso;
// nesse caso ele é recuperado, em vez de rebaixar a cidade inteira.
function repairLevels(b,bk){
  const levels=wholeList(b.levels,names.length,bk?.levels)
  let castle=levels[0]
  const above=levels.slice(1).filter(v=>v>castle&&v<=MAX_LEVEL).length
  if(castle<1||castle>MAX_LEVEL||above>1)castle=Math.max(1,whole(bk?.levels?.[0]),...levels.slice(1).filter(v=>v<=MAX_LEVEL))
  b.levels=levels.map((v,i)=>i?Math.min(v,castle):castle)
}

// Posições: só os terrenos inválidos são redistribuídos; o restante da cidade fica onde estava.
function repairLayout(b){
  const fits=()=>{try{return validLayout(b)}catch{return false}}
  if(b.layout===undefined||fits())return false
  if(Array.isArray(b.layout)){
    const old=b.layout
    b.layout=Array.from({length:names.length},(_,i)=>Number.isInteger(old[i])||Array.isArray(old[i])&&old[i].length===2&&old[i].every(Number.isInteger)?old[i]:null)
    const broken=[...b.layout.keys()].reverse().filter(i=>i&&b.layout[i]!==null)
    const retry=()=>{try{ensureLayout(b)}catch{}return fits()}
    if(retry())return true
    for(const i of broken){const lot=b.layout[i];b.layout[i]=null;if(retry())return true;b.layout[i]=lot}
  }
  delete b.layout;delete b.cityLayoutRevision;ensureLayout(b)
  return true
}

function repairGovernor(w,b,notes,bk:any=null){
  const note=k=>notes.push(k)
  // Campo ausente: volta o da cópia anterior ou o valor inicial.
  const model:any=initial(count(b.t)?b.t:w.t)
  for(const k of Object.keys(model))if(!Object.hasOwn(b,k)){b[k]=structuredClone(bk?.[k]??model[k]);note('campo '+k)}
  if(b!==w&&!(Array.isArray(b.bots)&&!b.bots.length)){b.bots=[];note('campo bots')}
  let audit=false;try{audit=validAudit(b)}catch{}
  if(!audit){b.audit=Array.isArray(b.audit)?b.audit.filter(x=>validAudit({audit:[x]})):[];note('auditoria')}
  const list=(k,n)=>{if(!isWholeList(b[k],n)){b[k]=wholeList(b[k],n,bk?.[k]);note(k)}}
  for(const k of ['r','stock','army','hurt','pending','dead'])list(k,4)
  list('held',names.length);list('stockCarry',4)
  if(b.stockCarry.some(v=>v>9))b.stockCarry=zero()
  for(const k of ['boost','reward','trained','healed','lordXP','lordClaimed','dailyStep','aid','traps','foodCarry','id','v','next'])
    if(!count(b[k])){b[k]=whole(b[k],bk?.[k]);note(k)}
  b.boost=Math.min(itemLimit,b.boost);b.lordXP=Math.min(lordXPFor(LORD_MAX),b.lordXP)
  if(b.dailyStep>=dailyItems.length)b.dailyStep=0
  if(!count(b.dailyNext)){b.dailyNext=whole(b.dailyNext,b.t+day);note('dailyNext')}
  if(b.fame!==undefined&&!validFame(b.fame)){delete b.fame;note('fama')}
  if(!validBuffs(b)){delete b.buffs;note('bônus temporários')}
  // Contadores de feitos, contratos do dia e poço: até a 0.70, um número estragado aqui tornava a partida inteira irrecuperável.
  const contas=(o:any)=>o&&typeof o==='object'&&!Array.isArray(o)?Object.fromEntries(Object.entries(o).filter(([,v])=>count(v))):{}
  if(b.stats!==undefined&&!validStructures({region:{},stats:b.stats})){b.stats={...contas(bk?.stats),...contas(b.stats)};note('contadores')}
  if(b.daily!==undefined&&(!b.daily||!validStructures({region:{},daily:b.daily}))){delete b.daily;note('contratos do dia')}
  if(b.well!==undefined&&(!b.well||!validStructures({region:{},well:b.well}))){delete b.well;note('poço')}
  if(!count(b.start)||b.start>b.t){b.start=Math.min(whole(b.start,bk?.start??b.t),b.t);note('start')}
  if(!isWholeList(b.levels,names.length)||b.levels[0]<1||b.levels.some(v=>v>b.levels[0]||v>MAX_LEVEL)){repairLevels(b,bk);note('levels')}
  if(b.demolitionPeaks!==undefined&&!(isWholeList(b.demolitionPeaks,names.length)&&b.demolitionPeaks.every(v=>v<=MAX_LEVEL)))
    {b.demolitionPeaks=wholeList(b.demolitionPeaks,names.length).map(v=>Math.min(v,MAX_LEVEL));note('demolitionPeaks')}
  if(b.lordClaimed>Math.floor(lordLevel(b)/5))b.lordClaimed=Math.floor(lordLevel(b)/5)
  if(!isWholeList(b.tech,research.length)||b.tech.some((v,i)=>v>researchLimit(b,i))){b.tech=wholeList(b.tech,research.length,bk?.tech).map((v,i)=>Math.min(v,researchLimit(b,i)));note('tech')}
  if(!isWholeList(b.tier,4)||b.tier.some(v=>v<1||v>MAX_TIER)){b.tier=wholeList(b.tier,4,bk?.tier).map(v=>Math.max(1,Math.min(MAX_TIER,v)));note('tier')}
  if(!isWholeList(b.branch,3)||b.branch.some(v=>v>2)){b.branch=wholeList(b.branch,3,bk?.branch).map(v=>v>2?0:v);note('branch')}
  // Recurso acima do limite: pequeno excesso volta ao limite; valor absurdo vem da cópia anterior.
  b.r=b.r.map((v,i)=>v<=cap(b)?v:v<=10*cap(b)?cap(b):Math.min(cap(b),whole(bk?.r?.[i])))
  if(!b.inventory||typeof b.inventory!=='object'||Array.isArray(b.inventory)){b.inventory={...(bk?.inventory||{})};note('inventory')}
  for(const [k,v] of Object.entries(b.inventory)){
    const n=whole(v)
    if(!Object.hasOwn(itemsById,k)||k==='speed30'||!(n>0&&n<=itemLimit)){delete b.inventory[k];note('item '+k)}
    else if(n!==v){b.inventory[k]=n;note('item '+k)}
  }
  if(!validaLegado(b)){
    delete b.legado;delete b.remessas
    if(bk&&validaLegado(bk)){
      if(bk.legado)b.legado=structuredClone(bk.legado)
      if(bk.remessas)b.remessas=structuredClone(bk.remessas)
    }
    note('legado')
  }
  if(!validStrategy(b)){b.strategy=validStrategy({...b,strategy:bk?.strategy})?structuredClone(bk.strategy):strategyState(b.t);note('strategy')}
  try{if(!validActivity(b))throw 0}catch{b.activity=activityState(b.t,b.levels[0]);note('activity')}
  const base=district(b.t),region=b.region&&typeof b.region==='object'?b.region:structuredClone(bk?.region||base),spare:any=bk?.region
  for(const k of Object.keys(base)){
    if(['xp','talents','gear'].includes(k)){if(!isWholeList(region[k],4))region[k]=wholeList(region[k],4,spare?.[k])}
    else if(k==='points'){if(!isWholeList(region[k],2))region[k]=wholeList(region[k],2,spare?.[k])}
    else if(k==='tech'){if(!(Array.isArray(region[k])&&region[k].length===2&&region[k].every(c=>isWholeList(c,2)&&c.every(v=>v<=20))))region[k]=base.tech}
    else if(k==='clan'){if(![-1,0,1].includes(region[k]))region[k]=[-1,0,1].includes(spare?.clan)?spare.clan:-1}
    else if(!count(region[k]))region[k]=whole(region[k],spare?.[k])
  }
  if(!mutiraoValido(region.mutirao,b.t)){delete region.mutirao;note("mutirão")}
  if(region.given!==undefined&&!count(region.given))region.given=whole(region.given)
  for(const k of ['golpe','queda','reparo'])if(region[k]!==undefined&&!count(region[k]))delete region[k]
  const troca=(r:any)=>{try{return validStructures({region:r})}catch{return false}}
  if(region.trade!==undefined&&!troca({trade:region.trade})){delete region.trade;note('comércio')}
  if(region.market!==undefined&&!troca({market:region.market})){delete region.market;note('mercado')}
  region.talents=region.talents.map(v=>Math.min(v,talentLimit(b)))
  region.breach=Math.min(region.breach,wallMax(b));b.region=region
  if(!Array.isArray(b.mail)){b.mail=[];note('mail')}
  const mail=b.mail.filter(validMail)
  if(mail.length!==b.mail.length){b.mail=mail;note('correio')}
  if(!Array.isArray(b.ledger)||b.ledger.some(x=>!x||typeof x!=='object'||!Array.isArray(x.d))){b.ledger=Array.isArray(b.ledger)?b.ledger.filter(x=>x&&typeof x==='object'&&Array.isArray(x.d)):[];note('extrato')}
  if(!Array.isArray(b.fav)||!b.fav.every(point)){b.fav=Array.isArray(b.fav)?b.fav.filter(point):[];note('favoritos')}
  if(!b.used||typeof b.used!=='object'){b.used={};note('used')}
  if(!Array.isArray(b.jobs)){b.jobs=[];note('jobs')}
  const jobs=[],queues=new Set(),ids=new Set(),building=new Set(),seen=new Set()
  for(const j of b.jobs){
    if(!j||typeof j!=='object'){note('fila ?');continue}
    for(const k of ['start','end','id'])if(typeof j[k]==='string'&&count(Number(j[k]))){j[k]=Number(j[k]);note('fila '+k)}
    for(const k of ['a','cost','loot','wounds','guard','loss','original'])
      if(Array.isArray(j[k])&&j[k].length===4&&!isWholeList(j[k],4)){j[k]=wholeList(j[k],4);note('fila '+k)}
    const content=jobContent(j)
    if(seen.has(content)){note('fila repetida');continue}
    seen.add(content)
    // Um identificador danificado é trocado; a ordem em si continua valendo.
    if(!count(j.id)||ids.has(j.id)){j.id=b.jobs.reduce((n,x)=>count(x?.id)?Math.max(n,x.id):n,b.id)+1;note('fila id')}
    if(count(j.end)&&j.end<b.t){j.end=b.t;if(j.start>j.end)j.start=j.end;note('prazo')}
    let ok=validRecord(j)&&jobKinds.includes(j.kind)&&isWholeList(j.cost,4)&&!queues.has(j.q)&&j.end>=j.start&&
      (j.kind==='train'?j.q==='train'+j.i:j.kind==='build'?['build','build2','build3'].slice(0,buildLimit(b)).includes(j.q)&&!building.has(j.i):
       j.kind==='tech'||j.kind==='heal'?j.q===j.kind:j.kind==='forge'?j.q==='forge'&&validForge(j):j.kind==='trap'?j.q==='trap'&&Number.isSafeInteger(j.n)&&j.n>0:officers.includes(j.q))
    // Obra que passaria do nível do Castelo deixaria a partida inválida ao terminar: é desfeita com reembolso.
    if(ok&&j.kind==='build')ok=j.demolition?b.levels[j.i]===j.from&&j.from>0:b.levels[j.i]<MAX_LEVEL&&(!j.i||b.levels[j.i]<b.levels[0])
    if(!ok){discardJob(w,b,j);note('fila '+(j.kind||'?'));continue}
    queues.add(j.q);ids.add(j.id);if(j.kind==='build')building.add(j.i)
    b.id=Math.max(b.id,j.id);jobs.push(j)
  }
  b.jobs=jobs
  cacaRepara(b,bk,note)
  for(const j of jobs)if(j.pedido!==undefined&&!pedidoValido(j,jobs)){
    delete j.pedido;note('referência da obra')
  }
  if(repairAgenda(b))note('agenda')
  if(repairLayout(b))note('layout')
  const e=b.estates&&typeof b.estates==='object'?b.estates:structuredClone(bk?.estates||estates())
  const keep=(k,f)=>{if(!Array.isArray(e[k])){e[k]=[];note(k)}else if(!e[k].every(f)){e[k]=e[k].filter(f);note(k)}}
  keep('lands',d=>d&&point(d.p)&&tile(d.p).k===5&&count(d.since)&&count(d.rank)&&d.rank<=3)
  keep('requests',m=>m&&count(m.end)&&count(m.id))
  keep('notices',m=>m&&point(m.p)&&count(m.t)&&typeof m.kind==='string')
  if(!isWholeList(e.tributes,4)){e.tributes=wholeList(e.tributes,4,bk?.estates?.tributes);note('tributos')}
  for(const k of ['honor','taken'])if(!count(e[k])){e[k]=whole(e[k],bk?.estates?.[k]);note(k)}
  if(e.treaty&&!(point(e.treaty.p)&&count(e.treaty.until))){e.treaty=null;note('pacto')}
  b.estates=e
}

// Torneio e corte de um governador: conserta o campo ruim antes de pensar em reiniciar o torneio.
function repairCup(b,notes,bot=true){
  const lugares=bot?REINO_FUNDADOR:b.bots.length+1
  let ok=false;try{ok=validImperial(b,bot)&&cupShape(b.cup,bot?b.cup.totals.length:lugares)&&b.cup.start<=b.t}catch{}
  if(ok&&towersShape(b.cup.towers,bot?b.cup.totals.length:lugares))return
  const c=b.cup&&typeof b.cup==='object'?b.cup:season(b.t,lugares),id=i=>Number.isInteger(i)&&i>=0&&i<lugares
  c.start=Math.min(whole(c.start,b.t),b.t)
  c.entries=Array.isArray(c.entries)?[...new Set(c.entries.filter(id))]:[]
  c.attempts=Array.isArray(c.attempts)?c.attempts.filter(i=>id(i)&&c.entries.includes(i)):[]
  c.totals=wholeList(c.totals,lugares)
  c.lastDispatch=wholeList(c.lastDispatch,lugares).map(v=>Math.min(v,b.t))
  c.events=Array.isArray(c.events)?c.events.filter(e=>e&&imperialEventTypes.includes(e.type)&&id(e.actor)&&(id(e.other)||e.other===-1)&&count(e.t)&&e.t>=c.start&&e.t<=b.t&&(e.post===undefined||e.post===1||e.post===2)).slice(-40):[]
  for(const k of ['owner','winner'])if(!(id(c[k])||c[k]===-1))c[k]=-1
  if(!count(c.since))c.since=whole(c.since)
  if(!towersShape(c.towers,lugares))c.towers=towerState().map((t,p)=>({owner:Number.isInteger(c.towers?.[p]?.owner)&&c.towers[p].owner>=-1&&c.towers[p].owner<lugares?c.towers[p].owner:-1,since:whole(c.towers?.[p]?.since,c.since)}))
  b.cup=c
  b.imperialHistory=Array.isArray(b.imperialHistory)?b.imperialHistory.filter(h=>h&&count(h.start)&&h.start<=b.t&&(id(h.winner)||h.winner===-1)&&Array.isArray(h.entries)&&new Set(h.entries).size===h.entries.length&&h.entries.every(id)&&isWholeList(h.totals,lugares))
    .filter((h,i,all)=>all.findIndex(x=>x.start===h.start)===i).slice(0,imperialHistoryLimit):[]
  try{if(!validImperial(b,bot))throw 0}catch{b.cup=season(b.t,lugares);b.imperialHistory=[]}
  notes.push('torneio')
}
// Partidas anteriores às torres não têm o campo.
const towersShape=(t,lugares=REINO_FUNDADOR)=>t===undefined||Array.isArray(t)&&t.length===2&&[0,1].every(p=>t[p]&&count(t[p].since)&&Number.isInteger(t[p].owner)&&t[p].owner>=-1&&t[p].owner<lugares)
const cupShape=(c,lugares=REINO_FUNDADOR)=>!!c&&count(c.start)&&Array.isArray(c.entries)&&Array.isArray(c.attempts)&&isWholeList(c.totals,lugares)&&
  [c.owner,c.winner,...c.entries,...c.attempts].every(i=>Number.isInteger(i)&&i>=-1&&i<lugares)

// Devolve uma cópia reparada e válida, ou null quando o reparo não é possível. "backup" é a cópia
// anterior da partida e só fornece valores para os campos que estiverem ilegíveis.
function repairSave(original,backup:any=null){
  return comOrigem('compensacao',()=>repararPartida(original,backup))
}
function repararPartida(original,backup){
  try{
    const w=structuredClone(original),notes:string[]=[]
    if(!w||typeof w!=='object'||!Array.isArray(w.bots))return null
    const spare=backup&&Array.isArray(backup.bots)?backup:null
    if(w.bots.length!==12){w.bots=Array.from({length:12},(_,i)=>w.bots[i]||structuredClone(spare?.bots[i])||null);notes.push('lista de rivais')}
    if(!count(w.t)){
      const known=[spare?.t,...w.bots.map(b=>b?.t)].filter(count)
      if(!known.length)return null
      w.t=Math.max(...known);notes.push('relógio')
    }
    for(const [k,v] of [['schema',3],['mapRevision',mapRevision],['economyRevision',ECONOMY.revision]] as any)
      for(const b of [w,...w.bots])if(b&&b[k]!==v&&(b===w||b[k]!==undefined)){b[k]=v;notes.push(k)}
    if(!point(w.base)||capitalDistrict(w.base)){w.base=home.slice();notes.push('base')}
    if(w.seat!==undefined&&w.seat!==-1){w.seat=-1;notes.push('identidade')}
    const fresh=i=>{const b:any=initial(w.t);b.base=seats[i].slice();b.seat=i;b.pioneer=w.pioneer;b.region.clan=i%2;b.region.shield=0;b.next=w.t+(i+1)*30000;return b}
    const taken=new Set([String(w.base)])
    const freeNear=(origem,usados)=>{
      for(let r=0;r<size;r++)for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){
        const p=[origem[0]+dx,origem[1]+dy]
        if(Math.max(Math.abs(dx),Math.abs(dy))===r&&!usados.has(String(p))&&inRealm(p)&&!capitalDistrict(p))return p
      }
      return origem.slice()
    }
    const fix=(b,i)=>{
      if(b.seat!==undefined&&b.seat!==i){b.seat=i;notes.push('identidade do rival')}
      // Endereço inválido ou repetido: volta ao assento original ou ao terreno livre mais próximo dele.
      if(!point(b.base)||capitalDistrict(b.base)||taken.has(String(b.base))){b.base=freeNear(seats[i],taken);notes.push('base do rival')}
      taken.add(String(b.base))
      if(!count(b.t)||b.t>w.t){b.t=Math.min(whole(b.t,w.t),w.t);notes.push('relógio do rival')}
      repairGovernor(w,b,notes,spare?.bots[i]);repairCup(b,notes)
      if(!count(b.next)||b.next<=b.t)b.next=b.t+1
      let court=false;try{court=validCourt(b,true)}catch{}
      if(!court){b.court=courtState();b.royalRole=-1;notes.push('corte')}
      check(valid(b,true),'SAVE')
      return b
    }
    w.bots=w.bots.map((b,i)=>{
      // Rival sem conserto: usa o da cópia anterior; só em último caso começa de novo.
      for(const [source,label] of [[b,''],[spare?.bots[i],'rival '+i+' da cópia anterior']] as any)
        if(source)try{const x=fix(structuredClone(source),i);if(label)notes.push(label);return x}catch{}
      notes.push('rival '+i+' reiniciado');return fresh(i)
    })
    repairGovernor(w,w,notes,spare);repairCup(w,notes,false)
    if(w.veins!==undefined){
      if(!w.veins||typeof w.veins!=='object'){delete w.veins;notes.push('jazidas')}
      else for(const [k,n] of Object.entries(w.veins) as any)if(!(count(n?.left)&&count(n.t))){delete w.veins[k];notes.push('jazida')}
    }
    // Criaturas renascem sozinhas; chefes ilegíveis saem do mapa sem pagar nada.
    if(!validCacadas(w)){delete w.cacadas;notes.push('caçadas do reino')}
    if(w.goals!==undefined&&!(Array.isArray(w.goals)&&w.goals.length===GOALS.length&&w.goals.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=GOALS[i].passos.length))){delete w.goals;notes.push('metas')}
    const guarda=(i,post)=>governors(w)[i]?.jobs.some(j=>j.action==='capital'&&j.kind==='hold'&&(j.post||0)===post)
    if(w.cup?.owner>=0&&!guarda(w.cup.owner,0)){w.cup.owner=-1;notes.push('torneio')}
    w.cup?.towers?.forEach((t,p)=>{if(t.owner>=0&&!guarda(t.owner,p+1)){t.owner=-1;notes.push('torneio')}})
    let court=false;try{court=validCourt(w,false)}catch{}
    if(!court){w.court=courtState();for(const b of [w,...w.bots])b.royalRole=-1;notes.push('corte')}
    let audit=false;try{audit=validAudit(w)}catch{}
    if(!audit){w.audit=Array.isArray(w.audit)?w.audit.filter(x=>validAudit({audit:[x]})):[];notes.push('auditoria')}
    let alianca=false;try{alianca=validAlliances(w)}catch{}
    if(!alianca){delete w.alliances;for(const b of [w,...w.bots])if(![-1,0,1].includes(b.region.clan))b.region.clan=-1;notes.push('alianças')}
    ensureAlliances(w);syncAlliance(w)
    if(w.story!==undefined&&!validStory(w.story)){w.story=storyRepair(spare?.story);notes.push('narrativa')}
    if(w.perfil!==undefined&&!validPerfil(w.perfil)){w.perfil=perfilRepair(w.perfil,spare?.perfil);notes.push('perfil')}
    if(w.cityName!==undefined&&typeof w.cityName!=='string'){delete w.cityName;notes.push('nome do reino')}
    // VIP e correio ilegíveis: nada volta a ficar disponível (presente vindo da cópia anterior já conta como resgatado).
    if(w.vip!==undefined&&!validVip(w.vip)){const c:any={t:w.t,story:spare?.story,vip:structuredClone(spare?.vip)};vipMigrar(c);w.vip=validVip(c.vip)?c.vip:{versao:VIP_VERSAO,pontos:0,ativoAte:0,hist:[],concessoes:{inicial:1},pacote:true};w.vip.concessoes.presenca=Math.max(w.vip.concessoes.presenca??-1,periodDay(w.t));notes.push('vip')}
    if(w.carteira!==undefined&&!validCarteira(w.carteira)){w.carteira=validCarteira(spare?.carteira)&&(spare.carteira.seq>=(w.carteira?.seq||0))?structuredClone(spare.carteira):carteiraRepara(w,w.carteira);notes.push('carteira')}
    if(w.post!==undefined&&!validPost(w.post)){
      const antiga=Array.isArray(w.post)?null:spare?.post
      w.post=(Array.isArray(w.post)?w.post:Array.isArray(antiga)?antiga.map(m=>({...m,resgatado:true})):[])
        .filter((m,i,all)=>validMensagem(m)&&all.findIndex(x=>x?.id===m.id)===i)
      notes.push('correio')
    }
    if(w.avisoEscudo!==undefined&&!Number.isSafeInteger(w.avisoEscudo))delete w.avisoEscudo
    for(const b of w.bots)if(!b.human){delete b.story;delete b.perfil;delete b.vip;delete b.post;delete b.carteira;delete b.avisoEscudo}
    return valid(w)?{world:w,notes}:null
  }catch{return null}
}

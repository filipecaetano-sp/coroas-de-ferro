// Partida dividida em entidades independentes, com identificador, tipo, dono e revisão.
// É um adaptador sem perdas sobre o estado do motor: o save local continua no formato de sempre e
// o servidor de referência grava e sincroniza apenas as entidades que mudaram.
const ENTITY_SCHEMA=1
type Entity={id:string,type:string,owner:number,data:any,rev?:number,schema?:number}
const ENTITY_FIELDS:Record<string,string[]>={
  city:['base','cityName','levels','agenda','layout','cityLayoutRevision','demolitionPeaks','stock','held','stockCarry','traps','foodCarry'],
  research:['tech','tier','spec','mast'],
  inventory:['inventory','pending','boost','reward'],
  equipment:['gear'],
  army:['army','hurt','dead','trained','healed','strategy'],
}
// Campos que descrevem o reino inteiro e moram na raiz da partida.
const KINGDOM_FIELDS=['t','start','schema','mapRevision','economyRevision','clockOffset','used','veins','goals','cup','imperialHistory','court','audit','pioneer','cacadas']
function toEntities(state,copiar=true):Entity[]{
  const out:Entity[]=[],usados=new Set<string>()
  const add=(id:string,type:string,owner:number,data:any)=>{
    let chave=id
    for(let n=2;usados.has(chave);n++)chave=id+'~'+n
    usados.add(chave);out.push({id:chave,type,owner,data,schema:ENTITY_SCHEMA})
  }
  const pick=(o,keys)=>{const r:any={};for(const k of keys)if(o[k]!==undefined)r[k]=o[k];return r}
  const reino=pick(state,KINGDOM_FIELDS)
  if(state.alliances)reino.alliancesNext=state.alliances.next
  add('kingdom','kingdom',-1,reino)
  for(const a of Object.values(state.alliances?.list||{}) as any[])add('alliance:'+a.id,'alliance',-1,a)
  governors(state).forEach((g,i)=>{
    const donos=new Set<string>(i?['jobs','mail','estates']:['bots','jobs','mail','estates'])
    if(!i){donos.add('alliances');for(const k of KINGDOM_FIELDS)donos.add(k)}
    for(const [type,keys] of Object.entries(ENTITY_FIELDS)){
      add(type+':'+i,type,i,pick(g,keys))
      for(const k of keys)donos.add(k)
    }
    const resto:any={}
    for(const k of Object.keys(g))if(!donos.has(k)&&g[k]!==undefined)resto[k]=g[k]
    add('player:'+i,'player',i,resto)
    g.jobs.forEach((job,order)=>add((job.p?'march':'queue')+':'+i+':'+job.id,job.p?'march':'queue',i,{order,job}))
    add('reports:'+i,'report',i,{mail:g.mail})
    if(g.estates){
      const {lands,...resumo}=g.estates
      add('estates:'+i,'estates',i,resumo)
      lands.forEach((land,order)=>add('territory:'+land.p[0]+','+land.p[1],'territory',i,{order,land}))
    }
  })
  return copiar?structuredClone(out):out
}
function fromEntities(list:Entity[]){
  const porId=new Map(list.map(e=>[e.id,e]))
  const reino=structuredClone(porId.get('kingdom')?.data)
  check(!!reino,'SAVE')
  const governantes:any[]=[],filas:any[][]=[],terras:any[][]=[]
  for(const e of list){
    if(e.owner<0)continue
    const g=governantes[e.owner]??={},d=structuredClone(e.data)
    if(e.type==='march'||e.type==='queue')(filas[e.owner]??=[]).push(d)
    else if(e.type==='territory')(terras[e.owner]??=[]).push(d)
    else if(e.type==='report')g.mail=d.mail
    else if(e.type==='estates')g.estates={...d,lands:[]}
    else Object.assign(g,d)
  }
  // every() pula posições vazias: cada governador é conferido pelo índice.
  const lugares=reino.cup?.totals?.length
  check(lugaresOk(lugares)&&governantes.length===lugares&&Array.from({length:lugares},(_,i)=>governantes[i]).every(Boolean),'SAVE')
  governantes.forEach((g,i)=>{
    g.jobs=(filas[i]||[]).sort((a,b)=>a.order-b.order).map(x=>x.job)
    if(g.estates)g.estates.lands=(terras[i]||[]).sort((a,b)=>a.order-b.order).map(x=>x.land)
  })
  const {alliancesNext,...campos}=reino
  const state:any={...governantes[0],...campos,bots:governantes.slice(1)}
  if(alliancesNext!==undefined){
    state.alliances={next:alliancesNext,list:{}}
    for(const e of list)if(e.type==='alliance')state.alliances.list[e.data.id]=structuredClone(e.data)
  }
  return state
}
// Compara com o armazém anterior (id → entidade) e marca com a revisão `rev` só o que mudou.
function diffEntities(anterior:Map<string,Entity>,atual:Entity[],rev:number){
  const changed:Entity[]=[],vistos=new Set<string>()
  for(const e of atual){
    vistos.add(e.id)
    const velho=anterior.get(e.id)
    if(!velho||velho.owner!==e.owner||JSON.stringify(velho.data)!==JSON.stringify(e.data))changed.push({...e,rev})
  }
  const removed=[...anterior.keys()].filter(id=>!vistos.has(id))
  return {changed,removed}
}

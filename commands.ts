// Contrato de comandos, validação de estado e decisão autoritativa. Sem tela, navegador ou armazenamento:
// o adaptador local (gateway.ts) usa estas funções hoje; um servidor usará as mesmas.
type RequestGame = {
  commandId: string
  worldId: string
  expectedVersion: number
  type: string
  payload: any
}
interface GameGateway {
  obterEstado(): Promise<State>
  enviarComando(cmd: RequestGame): Promise<any>
  assinarEventos(cb: (s: State) => void): () => void
}
function decide(s, c, old, privileged = false) {
  const key = JSON.stringify(c)
  if(c.type==='admin' && !privileged)return {error:'FORBIDDEN'}
  if (old) return old.key === key ? old : { error: 'REUSED_ID' }
  let r: any = { key, t: s.t, version: s.v }
  try {
    check(c.worldId === 'vale-01')
    check(s.v === c.expectedVersion, 'STALE_VERSION')
    let next = structuredClone(s)
    if(c.type==='admin'){check(privileged,'FORBIDDEN');r.detail=adminOrder(next,c.payload)}
    else act(next, c.type, c.payload)
    check(valid(next), 'SAVE')
    r.version = next.v
    r.events = next.mail.slice(0, Math.max(0, next.mail.length - s.mail.length))
    r.changes = next.ledger.slice(s.ledger.length)
    compactHistory(next)
    // Campo apagado pelo comando também sai do estado original.
    for(const k of Object.keys(s))if(!Object.hasOwn(next,k))delete s[k]
    Object.assign(s, next)
  } catch (e) {
    r={key,t:s.t,version:s.v,error:e.message}
  }
  return r
}
function valid(s, bot = false) {
  if(s.clockOffset!==undefined&&!(Number.isSafeInteger(s.clockOffset)&&s.clockOffset>=0))return false
  if(s.veins!==undefined&&!(s.veins&&Object.values(s.veins).every((n:any)=>Number.isSafeInteger(n?.left)&&n.left>=0&&Number.isSafeInteger(n.t)&&n.t>=0)))return false
  if(s.goals!==undefined&&!(Array.isArray(s.goals)&&s.goals.length===GOALS.length&&s.goals.every((n,i)=>Number.isInteger(n)&&n>=0&&n<=GOALS[i].passos.length)))return false
  // Perfil, tutorial, VIP e correio são de pessoas: o reino da partida local ou qualquer conta do servidor, nunca um rival.
  const rival=bot&&!s.human
  if(s.story!==undefined&&(rival||!validStory(s.story)))return false
  if(s.perfil!==undefined&&(rival||!validPerfil(s.perfil)))return false
  if(s.cityName!==undefined&&typeof s.cityName!=='string')return false
  if(s.vip!==undefined&&(rival||!validVip(s.vip)))return false
  if(s.carteira!==undefined&&(rival||!validCarteira(s.carteira)))return false
  if(s.post!==undefined&&(rival||!validPost(s.post)))return false
  if(s.avisoEscudo!==undefined&&!Number.isSafeInteger(s.avisoEscudo))return false
  if(!validPosto(s)||!validaLegado(s)||!Array.isArray(s.jobs)||!validVigor(s)||!validCaca(s)||!bot&&!validCacadas(s))return false
  try {
    const nat = (n) => Number.isSafeInteger(n) && n >= 0
    if (
      !s ||
      !Array.isArray(s.bots) ||
      (bot ? s.bots.length !== 0 : !lugaresOk(s.bots.length + 1)) ||
      !s.bots.every((b) => valid(b, true) && b.next > s.t)
    )
      return false
    if (
      ![s.t, s.start, s.aid, s.id, s.boost, s.reward, s.trained, s.healed, s.next].every(nat) ||
      !s.used ||
      typeof s.used !== 'object'
    )
      return false
    if (!validIa(s) || !s.fora&&(!Array.isArray(s.base) || s.base.length!==2 || !s.base.every(n=>nat(n)&&n<size))) return false
    if (!bot && !validPositions(s)) return false
    let cup = s.cup
    const lugares = bot ? cup?.totals?.length : s.bots.length + 1
    if (
      !cup ||
      !nat(cup.start) ||
      cup.start > s.t ||
      !Array.isArray(cup.entries) ||
      !Array.isArray(cup.attempts) ||
      !Array.isArray(cup.totals) ||
      !lugaresOk(lugares) || cup.totals.length !== lugares ||
      !cup.totals.every(nat) ||
      ![cup.owner, cup.winner, ...cup.entries, ...cup.attempts].every(
        (i) => Number.isInteger(i) && i >= -1 && i < lugares,
      )
    )
      return false
    if (!validImperial(s, bot))return false
    if (!bot) {
      let ids = governors(s).flatMap((b) => b.estates.lands.map((d) => String(d.p)))
      if (new Set(ids).size !== ids.length) return false
    }
    if (!bot && s.bots.some((b) => b.t > s.t)) return false
    if(!bot&&cup.towers!==undefined&&!(Array.isArray(cup.towers)&&cup.towers.length===2&&cup.towers.every((t,p)=>nat(t.since)&&Number.isInteger(t.owner)&&t.owner>=-1&&t.owner<lugares&&
      (t.owner<0||governors(s)[t.owner].jobs.some(j=>j.action==='capital'&&j.kind==='hold'&&j.post===p+1)))))return false
    if (
      !bot &&
      cup.owner >= 0 &&
      !governors(s)[cup.owner].jobs.some((j) => j.action === 'capital' && j.kind === 'hold' && !j.post)
    )
      return false
    if (
      !s.region || !mutiraoValido(s.region.mutirao,s.t) ||
      !(s.region.clan===-1||Number.isSafeInteger(s.region.clan)&&s.region.clan>=0) ||
      !Object.keys(district(0)).every((k) =>
        ['xp', 'talents', 'gear'].includes(k)
          ? Array.isArray(s.region[k]) && s.region[k].length === 4 && s.region[k].every(nat)
          : k === 'points' || k === 'tech' || k === 'clan' || nat(s.region[k]),
      ) ||
      s.region.points.length !== 2 ||
      !s.region.points.every(nat) ||
      !(s.region.given === undefined || nat(s.region.given)) ||
      !['golpe','queda','reparo'].every(k=>s.region[k]===undefined||nat(s.region[k])) ||
      !(s.region.tech === undefined || (s.region.tech.length === 2 && s.region.tech.every(c=>c.length===2&&c.every(v=>nat(v)&&v<=20)))) ||
      s.region.breach > wallMax(s) || s.region.talents.some(v=>v>talentLimit(s))
    )
      return false
    if (![...s.jobs, ...s.mail].every(validRecord)) return false

    const arr = (a, n) =>
      Array.isArray(a) && a.length === n && Array.from(a).every((v:any) => Number.isSafeInteger(v) && v >= 0)
    return (
      s &&
      s.schema === 3 && s.mapRevision===mapRevision && s.economyRevision===ECONOMY.revision &&
      nat(s.lordXP) && s.lordXP<=lordXPFor(LORD_MAX) && nat(s.lordClaimed) && s.lordClaimed<=Math.floor(lordLevel(s)/5) && validInventory(s) && validAudit(s) && nat(s.dailyNext) && nat(s.dailyStep) && s.dailyStep<dailyItems.length &&
      validCourt(s,bot) && validLayout(s) && validStructures(s)&&validBuffs(s)&&(bot||validAlliances(s)) && validGear(s) &&
      validEstate(s) && validStrategy(s) && validAgenda(s) &&
      Object.keys(initial(0)).every((k) => Object.hasOwn(s, k)) &&
      Number.isSafeInteger(s.t) &&
      nat(s.v) && s.start<=s.t && arr(s.stockCarry,4) && arr(s.held,names.length) && Number.isSafeInteger(s.traps) && s.traps>=0 && arr(s.tier,4) && arr(s.branch,3) && s.branch.every(b=>b<=2) && s.tier.every(t=>t>=1&&t<=MAX_TIER) && s.stockCarry.every(n=>n<10) &&
      s.jobs.filter(j=>j.kind==='build').every(j=>['build','build2','build3'].slice(0,buildLimit(s)).includes(j.q)&&(j.demolition===true?Number.isInteger(j.i)&&j.i>0&&j.i<names.length&&s.levels[j.i]===j.from&&j.from>0&&j.cost.every(v=>v===0):j.demolition===undefined&&Number.isInteger(j.i)&&j.i>=0&&j.i<names.length&&s.levels[j.i]<MAX_LEVEL)) &&
      new Set(s.jobs.filter(j=>j.kind==='build').map(j=>j.i)).size===s.jobs.filter(j=>j.kind==='build').length &&
      new Set(s.jobs.map(j=>j.id)).size===s.jobs.length && new Set(s.jobs.map(j=>j.q)).size===s.jobs.length &&
      s.jobs.every(j=>j.id<=s.id&&j.end>=j.start&&(j.kind==='build'?['build','build2','build3'].includes(j.q):j.kind==='train'?j.q==='train'+j.i:j.kind==='tech'||j.kind==='heal'||j.kind==='trap'||j.kind==='forge'?j.q===j.kind&&(j.kind!=='trap'||(Number.isSafeInteger(j.n)&&j.n>0))&&(j.kind!=='forge'||validForge(j)):officers.includes(j.q))) &&
      (s.demolitionPeaks===undefined||(arr(s.demolitionPeaks,names.length)&&s.demolitionPeaks.every(n=>n<=MAX_LEVEL))) &&
      arr(s.levels, names.length) &&
      s.levels[0] >= 1 &&
      s.levels.every((v) => v <= s.levels[0] && v <= MAX_LEVEL) &&
      [s.army, s.r, s.stock, s.hurt, s.pending, s.dead].every((a) => arr(a, 4)) &&
      arr(s.tech, research.length) && s.tech.every((v,i)=>v<=researchLimit(s,i)) && validActivity(s) &&
      s.r.every((v) => v <= cap(s)) &&
      [s.mail, s.ledger, s.jobs, s.fav].every(Array.isArray) &&
      s.jobs.every(
        (j) =>
          ['out', 'back', 'hold', 'heal', 'tech', 'build', 'train', 'trap', 'forge'].includes(j.kind) &&
          Number.isSafeInteger(j.end) &&
          j.end >= s.t &&
          arr(j.cost, 4) &&
          (!j.a || arr(j.a, 4)) &&
          (j.post===undefined||[0,1,2].includes(j.post)),
      ) &&
      s.fav.every((p) => arr(p, 2)&&p.every(n=>n<size)) &&
      s.mail.every((m) => arr(m.p, 2) && arr(m.a, 4))
    )
  } catch {
    return false
  }
}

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
    r.events = next.mail.slice(0, next.mail.length - s.mail.length)
    r.changes = next.ledger.slice(s.ledger.length)
    compactHistory(next)
    Object.assign(s, next)
  } catch (e) {
    r={key,t:s.t,version:s.v,error:e.message}
  }
  return r
}
function valid(s, bot = false) {
  try {
    const nat = (n) => Number.isSafeInteger(n) && n >= 0
    if (
      !s ||
      !Array.isArray(s.bots) ||
      s.bots.length !== (bot ? 0 : 12) ||
      !s.bots.every((b, i) => valid(b, true) && same(b.base, seats[i]) && b.next > s.t)
    )
      return false
    if (
      ![s.t, s.start, s.aid, s.id, s.boost, s.reward, s.trained, s.healed, s.next].every(nat) ||
      !s.used ||
      typeof s.used !== 'object'
    )
      return false
    if (!Array.isArray(s.base) || s.base.length!==2 || !s.base.every(n=>nat(n)&&n<size) || (!bot && !same(s.base, home))) return false
    let cup = s.cup
    if (
      !cup ||
      !nat(cup.start) ||
      cup.start > s.t ||
      !Array.isArray(cup.entries) ||
      !Array.isArray(cup.attempts) ||
      !Array.isArray(cup.totals) ||
      cup.totals.length !== 13 ||
      !cup.totals.every(nat) ||
      ![cup.owner, cup.winner, ...cup.entries, ...cup.attempts].every(
        (i) => Number.isInteger(i) && i >= -1 && i <= 12,
      )
    )
      return false
    if (!validImperial(s))return false
    if (!bot) {
      let ids = governors(s).flatMap((b) => b.estates.lands.map((d) => String(d.p)))
      if (new Set(ids).size !== ids.length) return false
    }
    if (!bot && s.bots.some((b) => b.t > s.t)) return false
    if (
      !bot &&
      cup.owner >= 0 &&
      !governors(s)[cup.owner].jobs.some((j) => j.action === 'capital' && j.kind === 'hold')
    )
      return false
    if (
      !s.region ||
      ![-1, 0, 1].includes(s.region.clan) ||
      !Object.keys(district(0)).every((k) =>
        ['xp', 'talents', 'gear'].includes(k)
          ? Array.isArray(s.region[k]) && s.region[k].length === 4 && s.region[k].every(nat)
          : k === 'points' || k === 'clan' || nat(s.region[k]),
      ) ||
      s.region.points.length !== 2 ||
      !s.region.points.every(nat) ||
      s.region.breach > 100 * s.levels[12] || s.region.talents.some(v=>v>talentLimit(s))
    )
      return false
    for (let j of [...s.jobs, ...s.mail]) {
      if(j.formation!==undefined&&!validFormation(j.formation))return false
      if(j.challenge!==undefined&&(!nat(j.challenge)||j.challenge>MAX_LEVEL||j.challenge>0&&(j.challenge<5||j.action!=='attack'||tile(j.p).k!==4||same(j.p,first))))return false
      if(j.intel!==undefined&&(!nat(j.intel.castle)||j.intel.castle<1||j.intel.castle>MAX_LEVEL||!validFormation(j.intel.formation)||!Number.isFinite(j.intel.defense)||j.intel.defense<0||!Array.isArray(j.intel.loot)||j.intel.loot.length!==4||!j.intel.loot.every(nat)))return false
      if (j.partner && (!seats.some((p) => same(p, j.partner)) || !nat(j.assist) || j.assist > 10))
        return false
      if (
        j.route &&
        (!Array.isArray(j.route.stops) ||
          !Array.isArray(j.route.weight) ||
          !j.route.stops.every((p) => Array.isArray(p) && p.length === 2 && p.every(nat)) ||
          !j.route.weight.every(Number.isFinite))
      )
        return false
      if(j.motionAt!==undefined||j.motionFraction!==undefined||j.travelDuration!==undefined){
        if(!['out','back'].includes(j.kind)||!nat(j.motionAt)||j.motionAt<j.start||j.motionAt>j.end||!Number.isFinite(j.motionFraction)||j.motionFraction<0||j.motionFraction>1||!nat(j.travelDuration)||j.travelDuration<1)return false
      }
      if (j.kind === 'hold' && (!nat(j.duration) || !j.wounds || !j.loss)) return false
      if (j.battle && (!Array.isArray(j.battle.left) || !Array.isArray(j.battle.enemy))) return false
      if (j.allyLoot && (!Array.isArray(j.allyLoot) || !j.allyLoot.every(nat))) return false
      if (
        !nat(j.id) ||
        !nat(j.start) ||
        !nat(j.end) ||
        typeof j.q !== 'string' ||
        ![
          'Lia',
          'Breno',
          'Íris',
          'build',
          'build2',
          'build3',
          'tech',
          'heal',
          'train0',
          'train1',
          'train2',
          'train3',
        ].includes(j.q)
      )
        return false
      if (
        ['out', 'back', 'hold'].includes(j.kind) &&
        (!Array.isArray(j.p) ||
          j.p.length !== 2 ||
          !j.p.every((v) => nat(v) && v < size) ||
          !Array.isArray(j.a))
      )
        return false
      if (['build', 'train', 'tech'].includes(j.kind) && (!nat(j.i) || j.i >= ({build:names.length,train:4,tech:3}[j.kind]))) return false
      if (['heal', 'train'].includes(j.kind) && !j.a) return false
      for (let k of ['a', 'original', 'loot', 'wounds', 'guard', 'loss'])
        if (j[k] && (!Array.isArray(j[k]) || j[k].length !== 4 || !j[k].every(nat))) return false
    }

    const arr = (a, n) =>
      Array.isArray(a) && a.length === n && a.every((v) => Number.isSafeInteger(v) && v >= 0)
    return (
      s &&
      s.schema === 3 && s.mapRevision===mapRevision && s.economyRevision===ECONOMY.revision &&
      nat(s.lordXP) && s.lordXP<=lordXPFor(LORD_MAX) && nat(s.lordClaimed) && s.lordClaimed<=Math.floor(lordLevel(s)/5) && validInventory(s) && validAudit(s) && nat(s.dailyNext) && nat(s.dailyStep) && s.dailyStep<dailyItems.length &&
      validCourt(s,bot) && validLayout(s) &&
      validEstate(s) && validStrategy(s) &&
      Object.keys(initial(0)).every((k) => Object.hasOwn(s, k)) &&
      Number.isSafeInteger(s.t) &&
      nat(s.v) && s.start<=s.t && arr(s.stockCarry,4) && s.stockCarry.every(n=>n<10) &&
      s.jobs.filter(j=>j.kind==='build').every(j=>['build','build2','build3'].slice(0,buildLimit(s)).includes(j.q)&&(j.demolition===true?Number.isInteger(j.i)&&j.i>0&&j.i<names.length&&s.levels[j.i]===j.from&&j.from>0&&j.cost.every(v=>v===0):j.demolition===undefined&&Number.isInteger(j.i)&&j.i>=0&&j.i<names.length&&s.levels[j.i]<MAX_LEVEL)) &&
      new Set(s.jobs.filter(j=>j.kind==='build').map(j=>j.i)).size===s.jobs.filter(j=>j.kind==='build').length &&
      new Set(s.jobs.map(j=>j.id)).size===s.jobs.length && new Set(s.jobs.map(j=>j.q)).size===s.jobs.length &&
      s.jobs.every(j=>j.id<=s.id&&j.end>=j.start&&(j.kind==='build'?['build','build2','build3'].includes(j.q):j.kind==='train'?j.q==='train'+j.i:j.kind==='tech'||j.kind==='heal'?j.q===j.kind:officers.includes(j.q))) &&
      (s.demolitionPeaks===undefined||(arr(s.demolitionPeaks,names.length)&&s.demolitionPeaks.every(n=>n<=MAX_LEVEL))) &&
      arr(s.levels, names.length) &&
      s.levels[0] >= 1 &&
      s.levels.every((v) => v <= s.levels[0] && v <= MAX_LEVEL) &&
      [s.army, s.r, s.stock, s.hurt, s.pending, s.dead].every((a) => arr(a, 4)) &&
      arr(s.tech, 3) && s.tech.every((v,i)=>v<=researchLimit(s,i)) && validActivity(s) &&
      s.r.every((v) => v <= cap(s)) &&
      [s.mail, s.ledger, s.jobs, s.fav].every(Array.isArray) &&
      s.jobs.every(
        (j) =>
          ['out', 'back', 'hold', 'heal', 'tech', 'build', 'train'].includes(j.kind) &&
          Number.isSafeInteger(j.end) &&
          j.end >= s.t &&
          arr(j.cost, 4) &&
          (!j.a || arr(j.a, 4)),
      ) &&
      s.fav.every((p) => arr(p, 2)&&p.every(n=>n<size)) &&
      s.mail.every((m) => arr(m.p, 2) && arr(m.a, 4))
    )
  } catch {
    return false
  }
}
class LocalGateway implements GameGateway {
  listeners = new Set<(s: State) => void>()
  #offlineAdmin = false
  adminAllowed(){return this.#offlineAdmin}
  async adminLogin(_key:string=''){this.#offlineAdmin=true;return true}
  async adminLogout(){this.#offlineAdmin=false}
  async adminData(){check(this.adminAllowed(),'FORBIDDEN');const s=await this.obterEstado();check(this.adminAllowed(),'FORBIDDEN');return adminOverview(s)}

  db: Promise<IDBDatabase>
  classic: boolean
  constructor(classic=localStorage.classic==='1') {
    this.classic=classic
    this.db=new Promise<IDBDatabase>((ok,no)=>{
      const r=indexedDB.open(classic?'Valedouro1':'CoroasVale',1)
      r.onupgradeneeded=()=>r.result.createObjectStore('data')
      r.onsuccess=()=>ok(r.result)
      r.onerror=()=>no(r.error)
    })
  }
  assinarEventos(cb) {
    this.listeners.add(cb)
    return () => {
      this.listeners.delete(cb)
    }
  }
  obterEstado() {
    return this.run().then((v) => v.s)
  }
  enviarComando(c) {
    return this.run(c)
  }
  async run(c = null, replace = null): Promise<any> {
    let db = await this.db
    return new Promise((ok, no) => {
      let tx = db.transaction('data', 'readwrite'),
        o = tx.objectStore('data'),
        get = o.get('world'),
        old = o.get(c ? 'cmd' + c.commandId : 'backup'),
        receiptOrder=o.get('receiptOrder'),
        s,
        r
      receiptOrder.onsuccess = () => {
        try {
          let raw = get.result,
            t = Date.now()
          s =
            replace === 'backup'
              ? old.result
              : replace ||
                (raw
                  ? structuredClone(raw)
                  : this.classic
                    ? newWorld(t)
                    : pioneerWorld(t))
          check(valid(migrate(s)), 'SAVE')
          const layoutAdded = ensureLayout(s)
          let v = s.v
          simulate(s, t)
          if (c) {
            r = decide(s, c, old.result, this.adminAllowed())
            if (!old.result) {
              o.put(r,'cmd'+c.commandId)
              const order=Array.isArray(receiptOrder.result)?receiptOrder.result:[]
              order.push(c.commandId)
              while(order.length>512)o.delete('cmd'+order.shift())
              o.put(order,'receiptOrder')
            }
          }
          compactHistory(s)
          check(valid(s),'SAVE')
          if (
            !raw || raw.stockCarry===undefined || t-raw.t>=60000 ||
            layoutAdded || raw.cityLayoutRevision!==CITY_LAYOUT_REVISION ||
            raw.economyRevision!==ECONOMY.revision || raw.lordXP===undefined || raw.activity?.dayLevel===undefined || raw.schema !== 3 || raw.mapRevision!==mapRevision || raw.inventory===undefined || raw.audit===undefined || raw.dailyNext===undefined || raw.dailyStep===undefined || raw.activity===undefined || raw.strategy===undefined || raw.court===undefined || raw.royalRole===undefined || raw.imperialHistory===undefined || raw.cup?.lastDispatch===undefined || raw.cup?.events===undefined ||
            v !== s.v ||
            replace ||
            raw.bots.some((b, i) => b.next !== s.bots[i].next || b.v !== s.bots[i].v)
          ) {
            if(raw){try{if(valid(migrate(structuredClone(raw))))o.put(raw,'backup')}catch{}}
            o.put(s, 'world')
          }
        } catch (e) {
          tx.abort()
          no(e)
        }
      }
      tx.oncomplete = () => {
        ok({s,r})
        this.listeners.forEach(cb=>{try{cb(s)}catch(e){console.error('Erro de interface',e)}})
      }
      tx.onabort = () => no(Error('SAVE'))
    })
  }
}

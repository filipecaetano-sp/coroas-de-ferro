// Adaptador LOCAL (laboratório offline): guarda a partida no IndexedDB e chama as regras puras.
// Um adaptador remoto implementa a mesma interface GameGateway (commands.ts).
// Migração que não interrompe o reparo: devolve o original quando a estrutura antiga não permite migrar.
function migrateSafe(raw){try{return migrate(structuredClone(raw))}catch{return raw}}
// Relógio do aparelho atrasado não pode congelar filas: o tempo do jogo continua a partir do
// último instante salvo, e o desvio some quando o relógio real alcança o jogo outra vez.
// `offset` é o avanço pedido pela ferramenta administrativa, gravado na própria partida.
// O desvio fica também em memória: sem armazenamento disponível o relógio não pode parar.
let clockSkewMemoria=0
function gameNow(savedT,offset=0,clock=Date.now){
  const real=clock()+offset
  let skew=clockSkewMemoria
  try{if(localStorage.clockSkew!==undefined)skew=Number(localStorage.clockSkew)||0}catch{}
  if(real>=savedT)skew=0
  else if(real+skew<savedT)skew=savedT-real
  clockSkewMemoria=skew
  try{localStorage.clockSkew=String(skew)}catch{}
  return real+skew
}
class LocalGateway implements GameGateway {
  listeners = new Set<(s: State) => void>()
  #offlineAdmin = false
  adminAllowed(){return DEV_TOOLS.habilitado&&this.#offlineAdmin}
  async adminLogin(_key:string=''){this.#offlineAdmin=DEV_TOOLS.habilitado;return this.#offlineAdmin}
  async adminLogout(){this.#offlineAdmin=false}
  async adminData(){check(this.adminAllowed(),'FORBIDDEN');const s=await this.obterEstado();check(this.adminAllowed(),'FORBIDDEN');return adminOverview(s)}

  db: Promise<IDBDatabase>
  classic: boolean
  onRecover?: (notes: string[]) => void
  onReturn?: (resumo: any) => void
  // Relógio injetável: testes (e um servidor, no futuro) informam a hora autoritativa.
  clock:()=>number
  constructor(classic=localStorage.classic==='1',clock=()=>Date.now()) {
    this.classic=classic
    this.clock=clock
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
        bak = o.get('backup'),
        recovered:string[]|null = null,
        retorno:any = null,
        old = o.get(c ? 'cmd' + c.commandId : 'backup'),
        receiptOrder=o.get('receiptOrder'),
        s,
        r
      receiptOrder.onsuccess = () => {
        try {
          let raw = get.result,
            t = this.clock()
          const chosen =
            replace === 'backup'
              ? old.result
              : replace ||
                (raw
                  ? raw
                  : this.classic
                    ? newWorld(t)
                    : pioneerWorld(t))
          const ready=source=>{const w=migrate(structuredClone(source));check(valid(w),'SAVE');return w}
          let source=chosen
          try{s=ready(chosen)}catch(error){
            // Partida gravada com defeito: corrige o registro ou volta à cópia anterior, sem apagar a original.
            if(replace||!raw)throw error
            const fixed=repairSave(migrateSafe(raw),bak.result?migrateSafe(bak.result):null)
            if(fixed){s=fixed.world;recovered=fixed.notes}
            else{s=ready(bak.result);recovered=['cópia anterior']}
            source=structuredClone(s)
          }
          t = gameNow(s.t,s.clockOffset||0,this.clock)
          let layoutAdded = ensureLayout(s)
          let v = s.v
          // Volta depois de um tempo fora: guarda o antes para a tela contar só o que aconteceu de fato.
          const antes=raw&&!replace&&t-s.t>=RESUMO_MINIMO_MS?structuredClone(s):null
          try{simulate(s, t);check(valid(s),'SAVE')}
          catch(error){
            console.error('Simulação refeita em modo seguro',error)
            s=ready(source);layoutAdded=ensureLayout(s);v=s.v
            simulate(s,t,true)
            if(!valid(s)){const fixed=repairSave(s);check(fixed,'SAVE');s=fixed.world}
            recovered=[...(recovered||[]),'simulação']
          }
          if(antes)retorno=resumoAusencia(antes,s)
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
          if(recovered&&raw){
            o.put(raw,'quarantine')
            // Causa de cada recuperação, para investigar defeitos do próprio jogo (últimas 20).
            const log=o.get('recoveryLog'),entry={t,notes:recovered.slice(0,30),faults:simFaults.slice(-5)}
            log.onsuccess=()=>o.put([...(Array.isArray(log.result)?log.result:[]),entry].slice(-20),'recoveryLog')
          }
          if (
            recovered || !raw || raw.branch===undefined || raw.traps===undefined || raw.tier===undefined || raw.held===undefined || raw.stockCarry===undefined || t-raw.t>=60000 ||
            layoutAdded || raw.vip?.versao!==s.vip?.versao || !!raw.perfil!==!!s.perfil || !!raw.carteira!==!!s.carteira || raw.story?.versao!==s.story?.versao || raw.cityLayoutRevision!==CITY_LAYOUT_REVISION ||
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
        if(recovered){console.error('Partida recuperada',recovered);this.onRecover?.(recovered)}
        if(retorno&&!retorno.vazio)this.onReturn?.(retorno)
        ok({s,r})
        this.listeners.forEach(cb=>{try{cb(s)}catch(e){console.error('Erro de interface',e)}})
      }
      tx.onabort = () => no(Error('SAVE'))
    })
  }
}

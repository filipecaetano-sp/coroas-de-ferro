window.testServer = true
class RemoteGateway {
  #ownerToken=''
  #ownerUntil=0
  ownerEligible=false
  adminAllowed(){return this.ownerEligible&&this.#ownerUntil>Date.now()&&!!this.#ownerToken}
  async adminLogin(key){
    if(!this.ownerEligible)return false
    try{
      const s=await this.call('/admin/login',{key})
      this.#ownerToken=s.token;this.#ownerUntil=s.until
      return true
    }catch{return false}
  }
  async adminLogout(){
    try{if(this.#ownerToken)await this.call('/admin/logout',{})}
    finally{this.#ownerToken='';this.#ownerUntil=0}
  }
  async adminData(){if(!this.adminAllowed())throw Error('FORBIDDEN');return this.call('/admin/overview')}

  constructor() {
    this.listeners = new Set()
    this.conta=location.pathname==='/jogar'
    this.token = this.conta?sessionStorage.keyRealm:location.hash.slice(1)||sessionStorage.keyRealm
    if(this.conta&&!this.token)location.replace('/')
    if (!this.conta&&location.hash) {
      sessionStorage.keyRealm = this.token
      history.replaceState(null, '', '/')
    }
    this.ready = false
    this.seq = -1
    this.last = 0
    this.mask = document.createElement('div')
    this.mask.style =
      'position:fixed;inset:0;z-index:900;background:#10202bf5;color:#f4cd82;display:grid;place-items:center;text-align:center;padding:24px'
    let tag = document.createElement('div')
    tag.id = 'playerName'
    tag.style =
      'position:fixed;top:calc(92px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);color:#ffdf96;background:#142633ef;font-size:13px;border:1px solid #ad8b56;border-radius:16px;padding:4px 11px;white-space:nowrap;pointer-events:none'
    document.body.insertBefore(tag, document.querySelector('#shade'))
    document.body.append(this.mask)
    this.off()
  }
  off() {
    this.ready = false
    this.mask.textContent = this.token
      ? 'Reconectando ao reino…'
      : 'Entre pelo link da sua conta de teste.'
    this.mask.style.display = 'grid'
  }
  encerrar(){
    if(this.ws)this.ws.close()
    delete sessionStorage.keyRealm
    delete sessionStorage.realmUID
    location.replace('/')
  }
  async sair(){
    if(this.pending)return toast('Espere a ordem em andamento.')
    await this.call('/conta/sair',{})
    this.encerrar()
  }
  async call(url, data) {
    let r = await fetch(url, {
      method: data ? 'POST' : 'GET',
      headers: { Authorization: 'Bearer ' + this.token, ...(this.#ownerToken?{'X-Owner-Session':this.#ownerToken}:{}) },
      body: data && JSON.stringify(data),
      signal: AbortSignal.timeout(5000),
    })
    if(r.status===401&&this.conta)this.encerrar()
    if (!r.ok) throw Error('OFFLINE')
    return r.json()
  }
  // Perfil social, chat e foto: rotas próprias, fora do estado do jogo. Recusa do servidor volta como {error}.
  async pedir(url, { corpo, cru, tipo, metodo, binario } = {}) {
    const r = await fetch(url, {
      method: metodo || (corpo !== undefined || cru ? 'POST' : 'GET'),
      headers: { Authorization: 'Bearer ' + this.token, ...(this.#ownerToken ? { 'X-Owner-Session': this.#ownerToken } : {}), ...(tipo ? { 'Content-Type': tipo } : {}) },
      body: cru || (corpo !== undefined ? JSON.stringify(corpo) : undefined),
      signal: AbortSignal.timeout(8000),
    })
    if (binario) return r.ok ? r.blob() : null
    const d = await r.json().catch(() => ({}))
    if (!r.ok && !d.error) d.error = 'OFFLINE'
    return d
  }
  subscribe() {
    if (this.ws && this.ws.readyState <= 1) return
    let ws = (this.ws = new WebSocket('ws://' + location.host + '/events'))
    ws.onopen = () => ws.send(this.token)
    ws.onmessage = (e) => {
      try{
        const d=JSON.parse(e.data)
        if(d.social)this.aoSocial?.()
        else if(d.seq>this.seq&&!this.pending)this.obterEstado().catch(()=>this.off())
      }catch{}
    }
    ws.onclose = () => {
      if (ws === this.ws) this.off()
    }
  }
  apply(data) {
    if (data.seq < this.seq || (data.seq === this.seq && data.s.t < this.last)) return
    let next = data.s
    this.ownerEligible=data.ownerEligible===true
    if(data.pagamentos)this.pagamentos=data.pagamentos
    if (this.seq < 0) {
      // Toda casa começa como a cidade local. Uma transferência muda a base, não
      // o terreno reservado na geração do reino nem o assento das demais pessoas.
      const vaga=next.seat
      if(Number.isInteger(vaga)&&vaga>=0&&vaga<seats.length){
        const original=seats[vaga]
        seats[vaga]=home.slice()
        home.splice(0,2,...original)
      }
      peerName=vaga===0?'Valedouro':'Altamar'
      cams[1] = [...project(next.base), 1]
      document.title = next.cityName + ' · Reino de teste'
    }
    this.seq = data.seq
    this.last = next.t
    document.getElementById('playerName').textContent = next.cityName + ' · Teste local'
    this.ready = true
    this.mask.style.display = 'none'
    this.listeners.forEach(f=>{try{f(next)}catch(e){console.error('Erro de interface',e)}})
  }
  obterEstado(){
    if(this.pending)return Promise.resolve()
    if(!this.fetching)this.fetching=this.readState().finally(()=>this.fetching=null)
    return this.fetching
  }
  async readState() {
    if (!this.token) throw Error('NO_TOKEN')
    this.subscribe()
    let existing = sessionStorage['pending_' + (this.conta?sessionStorage.realmUID:this.token)]
    if (existing) {
      let c;try{c=JSON.parse(existing)}catch{delete sessionStorage['pending_'+(this.conta?sessionStorage.realmUID:this.token)]}
      if(c&&typeof c.commandId==='string'){
      if(c.type!=='admin'||this.adminAllowed()){
        let previous = await this.call('/receipt/' + c.commandId)
        if (!previous.r) await this.call('/command', c)
      }
      }
      delete sessionStorage['pending_' + (this.conta?sessionStorage.realmUID:this.token)]
    }
    let data = await this.call('/state')
    this.apply(data)
    return data.s
  }
  async enviarComando(c) {
    if (!this.ready || this.pending) throw Error('OFFLINE')
    this.pending = true
    let key = 'pending_' + (this.conta?sessionStorage.realmUID:this.token)
    sessionStorage[key] = JSON.stringify(c)
    try {
      let data = await this.call('/command', c)
      delete sessionStorage[key]
      this.apply(data)
      return data
    } catch (e) {
      this.off()
      throw e
    } finally {
      this.pending = false
    }
  }
  assinarEventos(fn) {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }
}

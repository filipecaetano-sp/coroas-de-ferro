// Logistics and regional rules, schema 2
const clans = ['Lobos do Norte', 'Sóis do Vale'],
  day = 86400000
function district(t) {
  return {
    xp: zero(),
    talents: zero(),
    gear: zero(),
    loan: 0,
    reserved: 0,
    shield: t + day,
    breach: 0,
    peace: 0,
    clan: -1,
    joined: 0,
    points: [0, 0],
    tech: [[0, 0], [0, 0]],
    given: 0,
    gift: 0,
    wins: 0,
    raids: 0,
    support: 0,
    dispatches: 0,
  }
}
function migrate(w) {
  if (w?.schema === 1 && Array.isArray(w.bots)) {
    for (let [i, b] of [w, ...w.bots].entries()) {
      if (b.schema !== 1) throw Error('SAVE')
      b.cup = season(b.start + Math.floor((b.t - b.start) / cycle) * cycle)
      if (b.t - b.cup.start >= finalBell) b.cup.done = true
      b.region = district(b.start)
      b.schema = 2
      if (i) {
        b.region.clan = (i - 1) % 2
        b.region.shield = 0
      }
    }
  }
  if (w?.schema === 2 && Array.isArray(w.bots)) {
    for (let b of [w, ...w.bots]) {
      if (b.schema !== 2 || b.levels.length !== 14) throw Error('SAVE')
      b.human = false
      b.levels.push(0, 0)
      b.estates = estates()
      b.schema = 3
    }
  }
  if(w && Array.isArray(w.bots)) {
  const missing=w.court===undefined
  // Identidade própria de cada governador, independente de onde a cidade estiver.
  const novos=w.seat===undefined
  ;[w,...w.bots].forEach((b,i)=>{if(b.seat===undefined)b.seat=i-1})
  if(novos&&w.levels[0]<=RULES.teleporte.inicialCasteloMax&&w.inventory&&!w.inventory.tpStart)w.inventory.tpStart=1
  for(const b of [w,...w.bots]){
    // Unidades múltiplas e consumo (revisão econômica 2): só acrescenta, nada é apagado.
    migrateGear(b)
    for(const k of ['levels','demolitionPeaks'])if(Array.isArray(b[k]))while(b[k].length<names.length)b[k].push(0)
    if(Array.isArray(b.layout))while(b.layout.length<names.length)b.layout.push(null)
    if(b.foodCarry===undefined)b.foodCarry=0
    if(b.branch===undefined)b.branch=[0,0,0]
    if(b.traps===undefined)b.traps=0
    if(b.tier===undefined)b.tier=[1,1,1,1]
    if(b.held===undefined)b.held=[]
    if(Array.isArray(b.held))while(b.held.length<names.length)b.held.push(0)
    if(b.economyRevision===1)b.economyRevision=2
    // Safra preserva reservas, frações, marchas, filas e os custos já pagos.
    if(b.economyRevision===2)b.economyRevision=3
  }
  for(const b of [w,...w.bots]) {
    if(b.cup&&b.cup.lastDispatch===undefined)b.cup.lastDispatch=Array(13).fill(0)
    if(b.cup&&b.cup.events===undefined)b.cup.events=[]
    if(b.imperialHistory===undefined){
      b.imperialHistory=[]
      // Reconstruct the last completed season only; never repeat rewards.
      if(b===w&&b.cup?.done)archiveCup(w)
    }
    if(b.court===undefined)b.court=courtState()
    if(b.royalRole===undefined)b.royalRole=-1
    while(Array.isArray(b.tech)&&b.tech.length<research.length)b.tech.push(0)
    if(b.stockCarry===undefined && Array.isArray(b.stock)){
      b.stockCarry=b.stock.map(v=>Math.round((v-Math.floor(v))*10))
      b.stock=b.stock.map((v,i)=>Math.floor(v)+Math.floor(b.stockCarry[i]/10))
      b.stockCarry=b.stockCarry.map(v=>v%10)
    }
    if(b.inventory===undefined)b.inventory={}
    if(b.audit===undefined)b.audit=[]
    if(b.dailyNext===undefined)b.dailyNext=b.t+day
    if(b.dailyStep===undefined)b.dailyStep=0
    if(b.strategy===undefined)b.strategy=strategyState(b.t)
    if(b.activity===undefined)b.activity=activityState(b.t,b.levels[0])
    else migrateActivity(b)
    if(b.lordXP===undefined)b.lordXP=legacyLordXP(b)
    if(b.lordClaimed===undefined)b.lordClaimed=0
    migrateCityLayout(b)
    ensureBeacon(b)
    if(b.region&&b.region.tech===undefined)b.region.tech=[[0,0],[0,0]]
    if(b.region&&b.region.given===undefined)b.region.given=0
  }
  if(w.region){ensureAlliances(w);syncAlliance(w)}
  if(w.mapRevision===undefined)migrateRealmCoordinates(w)
  else{
    if(w.mapRevision===2)ampliarReino(w)
    if(w.mapRevision===3)reduzirReino(w)
  }
  fortesSepara(w)
  for(const b of [w,...w.bots])if(b.economyRevision===undefined){
    // Preserve every tribute already accrued at the saved timestamp. New accrual is bounded.
    b.estates.tributes=taxes(b,b.t,true);for(const f of b.estates.lands)f.since=b.t
    b.economyRevision=ECONOMY.revision
    if(w.pioneer&&b!==w&&!b.human)b.pioneer=true
  }
  if(missing&&w.cup.done&&w.cup.winner>=0)crownCourt(w,w.cup.winner)
  // Narrativa (0.61.0): só a cidade do jogador; determinístico a partir do próprio save.
  fichaPessoal(w)
  // Reino online: cada conta é um governador com roteiro próprio e passa pela mesma conversão. Cidade alheia vista pelo
  // aplicativo chega sem ficha e fica como está.
  for(const b of w.bots)if(b.human&&b.story)fichaPessoal(b)
  // Cartas antigas passam a ter o mesmo remetente: o conselheiro é um só.
  if(Array.isArray(w.post))for(const m of w.post)if(m&&['Lady Helena','Mestre Edmund','Lord Varrick'].includes(m.de))m.de='Sir Aldric'
  }
  return w
}
// Registros de uma pessoa: tutorial, identidade e VIP. Vale para o reino da partida local e para cada conta do servidor.
function fichaPessoal(s){
  if(s.story===undefined&&Array.isArray(s.levels)&&Array.isArray(s.jobs)&&Array.isArray(s.ledger))s.story=storyFrom(s)
  // Identidade e roteiro novo (0.63.0): só acrescenta campos; nenhum progresso, nome ou prêmio é refeito.
  storyMigrate(s)
  // Partida de antes do perfil: os feitos já alcançados entram sem data, porque ninguém a anotou.
  if(s.perfil===undefined&&s.story){s.perfil=perfilNew();delete s.perfil.marcos}
  if(s.perfil&&!s.perfil.marcos&&Array.isArray(s.levels)&&Array.isArray(s.tech)&&s.region)perfilMarcos(s)
  // VIP: registro novo para quem não tem, conversão do antigo (0.64.0) e pacote único de quem já passou do tutorial.
  vipMigrar(s)
  if(s.vip===undefined&&s.story)vipIniciar(s)
  // Carteira da Moeda Real (0.71.0): abre vazia; conquistas já alcançadas podem ser resgatadas, eventos contam daqui em diante.
  if(s.carteira===undefined&&s.perfil&&s.region&&Array.isArray(s.tech))carteiraIniciar(s)
  if(s.vip&&!s.vip.pacote&&s.story&&(s.story.tutorial!=='ativo'||s.story.premio))vipConceder(s)
}
// 0.70: fortes colados foram separados no mapa. Quem possuía o que saiu fica com o forte livre mais próximo do mesmo nível, com a mesma
// guarda e o mesmo tempo de posse. Repetir não muda nada: depois da primeira vez todo território já está sobre um forte.
function fortesSepara(w){
  const todos=governors(w).filter(b=>Array.isArray(b.estates?.lands)),valido=p=>Array.isArray(p)&&p.length===2&&inRealm(p)
  if(!todos.some(b=>b.estates.lands.some(d=>valido(d?.p)&&tile(d.p).k!==5)))return
  const ocupado=new Set(todos.flatMap(b=>b.estates.lands.map(d=>String(d?.p))))
  for(const b of todos)for(const d of b.estates.lands){
    if(!valido(d?.p)||tile(d.p).k===5)continue
    const [x,y]=d.p,h=terrainHash(x,y);if(h%31!==5||capitalDistrict(d.p))continue
    const nivel=1+h%5;let melhor=null
    for(let r=1;r<=60&&!melhor;r++){
      const l=[];for(let a=x-r;a<=x+r;a++)for(let c=y-r;c<=y+r;c++){
        if(Math.max(Math.abs(a-x),Math.abs(c-y))!==r)continue
        const t=tile([a,c]);if(t.k===5&&t.l===nivel&&!ocupado.has(a+','+c))l.push([a,c])
      }
      l.sort((p,q)=>distance(p,d.p)-distance(q,d.p)||p[0]-q[0]||p[1]-q[1]);melhor=l[0]||null
    }
    if(!melhor)continue
    ocupado.add(String(melhor));if(Array.isArray(b.fav))b.fav=b.fav.map(p=>same(p,d.p)?melhor.slice():p).filter((p,i,l)=>l.findIndex(q=>same(q,p))===i)
    d.p=melhor;if(Array.isArray(b.estates.notices))inform(b,b.t,'Fortaleza realocada: duas muralhas ocupavam a mesma colina',melhor)
  }
}
// Save migration: keep old terrain identity, including occupied forts. Forts
// eclipsed by the new district are moved to the nearest free same-level fort.
function migrateRealmCoordinates(w){
  const all=governors(w),relocated=new Map(),reserved=new Set()
  const oldCoord=p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isInteger(n)&&n>=0&&n<128)
  if(!all.every(b=>oldCoord(b.base)))throw Error('SAVE')
  const moved=p=>{if(!oldCoord(p))throw Error('SAVE');return legacyPoint(p)}
  for(const b of all)for(const f of b.estates.lands)reserved.add(String(moved(f.p)))
  for(const b of all)for(const f of b.estates.lands){
    const q=moved(f.p)
    if(tile(q).k===5)continue
    const level=1+terrainHash(...q)%5
    let replacement=null
    for(let r=1;r<=80&&!replacement;r++){
      const candidates=[]
      for(let x=q[0]-r;x<=q[0]+r;x++)for(let y=q[1]-r;y<=q[1]+r;y++){
        if(Math.max(Math.abs(x-q[0]),Math.abs(y-q[1]))!==r)continue
        const p=[x,y],t=tile(p)
        if(t.k===5&&t.l===level&&!reserved.has(String(p)))candidates.push(p)
      }
      candidates.sort((a,b)=>distance(a,q)-distance(b,q)||a[0]-b[0]||a[1]-b[1])
      replacement=candidates[0]
    }
    if(!replacement)throw Error('SAVE')
    relocated.set(String(f.p),replacement);reserved.add(String(replacement))
  }
  const location=p=>relocated.get(String(p))||moved(p)
  for(const b of all){
    if(b.mapRevision!==undefined)throw Error('SAVE') // all pre-revision cities migrate once
    b.base=moved(b.base)
    const oldFortNotices=[]
    for(const f of b.estates.lands){const old=f.p;f.p=location(old);if(relocated.has(String(old)))oldFortNotices.push(f.p)}
    if(b.estates.treaty)b.estates.treaty.p=moved(b.estates.treaty.p)
    b.estates.notices.forEach(n=>n.p=location(n.p))
    for(const p of oldFortNotices)inform(b,b.t,'Fortaleza realocada pela expansão imperial',p)
    b.fav=b.fav.map(p=>same(p,[64,64])?capital.slice():location(p)).filter((p,i,a)=>a.findIndex(o=>same(o,p))===i)
    const used={}
    for(const [key,t] of Object.entries(b.used)){
      const p=location(key.split(',').map(Number))
      if(!capitalDistrict(p))used[String(p)]=t
    }
    b.used=used
    for(const j of [...b.jobs,...b.mail]){
      if(j.partner)j.partner=moved(j.partner)
      if(j.previous)j.previous=String(moved(j.previous.split(',').map(Number)))
      if(j.p){j.p=j.action==='capital'?capital.slice():location(j.p)
        if(j.route)j.route=route(j.p,b.base)
      }
    }
    b.mapRevision=mapRevision;b.v++
  }
}
// Percorre a partida trocando toda coordenada gravada. `ponto` recebe um par válido no mapa antigo e devolve o novo; `chave` faz o mesmo com
// lembranças presas a uma casa (jazidas, esperas, ruínas) e pode devolver null quando a casa deixou de existir.
function trocaCoordenadas(raiz,lado,ponto,chave=ponto){
  const nomes=new Set(['p','base','partner','host','from']),listas=new Set(['stops','fav']),par=v=>Array.isArray(v)&&v.length===2&&v.every(n=>Number.isInteger(n)&&n>=0&&n<lado)
  const texto=(v,f)=>{if(typeof v!=='string'||!/^\d+,\d+$/.test(v))return v;const q=f(v.split(',').map(Number));return q&&String(q)}
  const passa=o=>{
    if(!o||typeof o!=='object')return
    for(const k of Object.keys(o)){
      const v=o[k]
      if(nomes.has(k)&&par(v))o[k]=ponto(v)
      else if(listas.has(k)&&Array.isArray(v))o[k]=v.map(q=>par(q)?ponto(q):q)
      else if(k==='previous')o[k]=texto(v,ponto)
      else if(k==='ruins'&&Array.isArray(v))o[k]=v.map(q=>texto(q,chave)).filter(Boolean)
      else if((k==='used'||k==='veins')&&v&&typeof v==='object')o[k]=Object.fromEntries(Object.entries(v).map(([q,n])=>[texto(q,chave),n]).filter(([q])=>q))
      else passa(v)
    }
  }
  passa(raiz)
}
// Do reino de 512 casas (revisão 2) para o de 768 (revisão 3): o mapa antigo inteiro anda `mapaDesloca` casas nos dois eixos.
function ampliarReino(w){
  const par=v=>Array.isArray(v)&&v.length===2&&v.every(n=>Number.isInteger(n)&&n>=0&&n<512)
  if(!governors(w).every(b=>b.mapRevision===2&&par(b.base)))throw Error('SAVE')
  trocaCoordenadas(w,512,v=>[v[0]+mapaDesloca,v[1]+mapaDesloca])
  for(const b of governors(w)){b.mapRevision=3;b.v++}
}
// Do reino de 768 casas (revisão 3) para o de 384 (revisão 4). O miolo do reino, onde ficam a capital e os reinos fundadores, continua
// igual: só perde 192 casas em cada eixo. Quem estava fora dele é trazido na mesma direção a partir da capital (portanto para a mesma
// província) e para o lugar livre mais próximo do mesmo tipo. Cada casa antiga tem um destino só: quem marchava até uma cidade, um forte
// ou um ponto continua marchando até ele. Partida e chegada já marcadas não mudam. A conta não usa sorteio nem relógio.
function reduzirReino(w){
  const antes=768,corte=(antes-384)/2,todos=governors(w),meio=[size/2,size/2]
  const par=v=>Array.isArray(v)&&v.length===2&&v.every(n=>Number.isInteger(n)&&n>=0&&n<antes)
  if(!todos.every(b=>b.mapRevision===3&&par(b.base)))throw Error('SAVE')
  const novo=new Map<string,number[]>(),tomado=new Set<string>()
  const dentro=q=>q.every(n=>n>=0&&n<size)
  // Traz para dentro: o que passava da borda fica na faixa externa do reino novo, na mesma direção.
  const leva=p=>{
    const q=[p[0]-corte,p[1]-corte];if(dentro(q))return q
    const v=[p[0]-antes/2,p[1]-antes/2],m=Math.max(Math.abs(v[0]),Math.abs(v[1])),raio=size/2,novoM=raio*.76+(m-raio)*(raio*.2)/(antes/2-raio)
    return v.map((n,k)=>Math.max(2,Math.min(size-3,Math.round(meio[k]+n*novoM/m))))
  }
  // Casa mais próxima que serve, em anéis cada vez maiores; empate resolvido pela distância e pela coordenada.
  const perto=(q,serve,raio=size)=>{
    if(inRealm(q)&&serve(q))return q
    for(let r=1;r<raio;r++){
      const l:number[][]=[]
      for(let x=q[0]-r;x<=q[0]+r;x++)for(let y=q[1]-r;y<=q[1]+r;y+=Math.abs(x-q[0])===r?1:2*r){const p=[x,y];if(inRealm(p)&&serve(p))l.push(p)}
      if(l.length)return l.sort((a,b)=>distance(a,q)-distance(b,q)||a[0]-b[0]||a[1]-b[1])[0]
    }
    return null
  }
  const fixa=(p,q)=>{novo.set(String(p),q);tomado.add(String(q));return q}
  const acha=(p,serve,raio?)=>{const q=perto(leva(p),v=>!tomado.has(String(v))&&serve(v),raio);if(!q)throw Error('SAVE');return fixa(p,q)}
  // O que havia na casa antiga: a semente do vale é a mesma, então o tipo e o nível saem da mesma conta.
  const velho=p=>{const h=terrainHash(p[0]-corte,p[1]-corte);return {k:h%31,l:1+h%5}}
  novo.set(String([antes/2,antes/2]),capital.slice())
  // 1. Cidades, na ordem dos governantes. As que ficam onde estavam têm preferência.
  const cidade=(q,b)=>landForCity(q)&&!todos.some(g=>g!==b&&novo.has(String(g.base))&&cityGap(novo.get(String(g.base)),q)<RULES.teleporte.distanciaMinima)
  for(const fica of [true,false])for(const b of todos){
    const q=[b.base[0]-corte,b.base[1]-corte],igual=dentro(q)&&cidade(q,b)
    if(igual===fica&&!novo.has(String(b.base)))fica?fixa(b.base,q):acha(b.base,v=>cidade(v,b))
  }
  // 2. Fortes ocupados: o mesmo, ou o forte livre mais próximo do mesmo nível.
  const terras=todos.flatMap(b=>b.estates.lands)
  const forte=(q,l)=>{const t=tile(q);return t.k===5&&(!l||t.l===l)}
  for(const fica of [true,false])for(const d of terras){
    const q=[d.p[0]-corte,d.p[1]-corte],igual=dentro(q)&&forte(q,0)
    if(igual===fica&&!novo.has(String(d.p))){
      if(fica)fixa(d.p,q)
      else{const l=velho(d.p).l,melhor=perto(leva(d.p),v=>!tomado.has(String(v))&&forte(v,l),70);melhor?fixa(d.p,melhor):acha(d.p,v=>forte(v,0))}
    }
  }
  // 3. Alvos de quem está na estrada ou colhendo: mesmo recurso, acampamento ou forte. Criatura e chefe são tratados adiante.
  for(const b of todos)for(const j of b.jobs)if(par(j.p)&&!novo.has(String(j.p))&&!j.alvo){
    const o=velho(j.p),q=[j.p[0]-corte,j.p[1]-corte]
    if(dentro(q)&&tile(q).k===o.k&&o.k<6)fixa(j.p,q)
    else if(o.k<6){const l=perto(leva(j.p),v=>!tomado.has(String(v))&&tile(v).k===o.k&&tile(v).l===o.l,40);l?fixa(j.p,l):acha(j.p,v=>tile(v).k===o.k)}
  }
  // Lembranças presas a uma casa só valem se a casa continua a mesma.
  const chave=p=>{const q=novo.get(String(p));if(q)return q;const v=[p[0]-corte,p[1]-corte];return dentro(v)&&tile(v).k===velho(p).k?v:null}
  trocaCoordenadas(w,antes,p=>(novo.get(String(p))||leva(p)).slice(),chave)
  for(const b of todos)b.fav=b.fav.filter((p,i,a)=>a.findIndex(o=>same(o,p))===i)
  // 4. Criaturas: os quadros são outros e as vagas recomeçam. Os chefes continuam, com a vida e o dano que tinham.
  if(w.cacadas){
    w.cacadas.vagas={}
    const postos:number[][]=[]
    for(const c of w.cacadas.chefes||[]){
      const vago=v=>cacaTerreno(v)&&!cacaPertoDeCidade(w,v,4)&&!postos.some(o=>distance(o,v)<8)&&(!c.prov||provinciaDe(v)===c.prov)
      c.p=(perto(c.p,vago)||perto(c.p,cacaTerreno)||c.p).slice();postos.push(c.p)
      for(const b of todos)for(const j of b.jobs)if(j.alvo?.id===c.id)j.p=c.p.slice()
    }
  }
  retratoReino(w)
  // Caçada a caminho: o bando da mesma espécie e de nível mais parecido perto dali. Sem nenhum, a tropa volta e o vigor é devolvido.
  for(const b of todos)for(const j of b.jobs)if(j.alvo&&j.kind==='out'&&!cacaEspecie(j.alvo.e).encontro){
    const l=monstrosPerto(w,j.p,24,b.t).filter(m=>!cacaEspecie(m.e).encontro&&!cacaBloqueio(b,m)&&m.n<=j.alvo.n+1&&(!m.fim||m.fim>j.end))
      .sort((x,y)=>Number(y.e===j.alvo.e)-Number(x.e===j.alvo.e)||Math.abs(x.n-j.alvo.n)-Math.abs(y.n-j.alvo.n)||distance(x.p,j.p)-distance(y.p,j.p))
    if(l[0]){j.p=l[0].p.slice();j.alvo={id:l[0].id,e:l[0].e,n:l[0].n}}
  }
  for(const b of todos){
    // Toda rota gravada vira a reta entre a cidade e o destino. Relatórios antigos guardam só os pontos.
    for(const j of [...b.jobs,...b.mail])if(j.route&&Array.isArray(j.p))j.route=route(j.p,j.kind?b.base:j.route.stops?.[0]||b.base)
    for(const j of b.jobs)if(j.kind==='hold'&&j.action==='gather')w.used[String(j.p)]=j.end
    b.mapRevision=mapRevision;b.v++
  }
}
// Caminho de uma marcha: sempre a reta entre origem e destino. Serra, lago, cidade ou fronteira não desviam ninguém;
// só o terreno de coleta pesa no passo final. A distância é a direta, então o tempo também é.
function route(p, base = home) {
  const len=distance(p,base),terreno=[0,2,3].includes(tile(p).k)?1.18:1
  return {stops:[base.slice(),p.slice()],weight:[len*RULES.rota.pesoPorCasa*terreno],len}
}
function travel(p, a, base = home, ritmo = 0) {
  return Math.max(
    1,
    Math.ceil(sum(route(p, base).weight) / (ritmo || Math.min(...a.map((n, i) => (n ? stats[i][3] : 2))))),
  )
}
function town(w, p) {
  return [w, ...w.bots].find((b) => same(p, b.base))
}
let peerName = ''
// Nome de quem está em `p`; sem ninguém lá, o do assento original.
function lord(p,w?) {
  const dono=w&&town(w,p)
  if(dono)return lordOf(dono)
  if (peerName && same(p, seats[0])) return peerName
  return same(p, home)
    ? peerName === 'Valedouro'
      ? 'Altamar'
      : 'Valedouro'
    : rivals[seats.findIndex((a) => same(a, p))] + ' · IA'
}
function allied(a, b) {
  return a.region.clan >= 0 && a.region.clan === b.region.clan
}
// Proteções universais e decisões da IA vivem em rules.ts; PVP é só a visão usada por este módulo.
const PVP=Object.freeze({...RULES.protecao,...RULES.ia})
// Trégua de quem foi saqueado. É proteção do defensor: cresce a cada derrota recente, seja o
// atacante humano ou IA, para que ninguém explore em sequência uma cidade enfraquecida.
function raidTruce(s,b,venceu,tropas,saque){
  if(!venceu)return PVP.treguaDefesaMs
  const antes=Array.isArray(b.region.raided)?b.region.raided.filter(t=>t>s.t-PVP.janelaDerrotasMs):[]
  b.region.raided=[...antes,s.t].slice(-PVP.treguaDerrotaMs.length)
  const pesada=tropas>=PVP.perdaPesadaTropas||saque>=PVP.perdaPesadaSaque
  return PVP.treguaDerrotaMs[Math.min(PVP.treguaDerrotaMs.length-1,Math.max(antes.length,pesada?1:0))]
}
// Proteção de iniciante: vale contra qualquer atacante e acaba se a própria cidade partir para o saque.
const lootFactor=(a,d)=>{const r=PVP.saqueDiferenca,dif=a.levels[0]-d.levels[0]-r.livre
  return dif>0?Math.max(r.minimo,1-dif*r.porNivel):1}
const newcomer=(d,t)=>d.levels[0]<PVP.casteloMinimo&&!(d.region.hostil>t-PVP.agressaoMs)
// Decisão da IA (não é regra do jogo): não soma saques a um alvo já atacado nem mira quem sumiu há mais de um dia.
// Marchas que atacam cidades: saque individual e ataque conjunto.
const hostile=a=>a==='raid'||a==='wrally'
let presentAt=0   // último instante em que o jogador local estava presente; definido pela simulação
const raidableBy=(w,b,d)=>!newcomer(d,w.t)&&
  !(d===w&&presentAt&&w.t-presentAt>PVP.ausenteMs)&&
  !w.bots.some(x=>x!==b&&x.jobs.some(j=>j.kind==='out'&&hostile(j.action)&&same(j.p,d.base)))
function safeUntil(b) {
  return Math.max(b.region.shield, b.region.peace)
}
function reserve(b) {
  return Math.round(protectedAt(b.levels[4]) * (1 + SAFRA.protecaoPorEstudo * (b.tech?.[8] || 0)))
}
// Integridade da muralha inteira: 100 por nível, mais o estudo de Muralhas reforçadas.
const wallMax=b=>Math.floor(100*b.levels[12]*(1+estudo(b,'muralha')))
function hpWall(b) {
  return Math.max(0, wallMax(b) - b.region.breach)
}
// O reino vê o cerco: hora do último choque e, se a cidade caiu, hora da queda. São só registros; muralha e custo do reparo não mudam.
function marcaCerco(b,caiu) {
  b.region.golpe=b.t;if(caiu)b.region.queda=b.t
  delete b.region.reparo
}
// Estrago visível da muralha, em quatro degraus. É o que qualquer um enxerga de fora; o número exato continua sendo assunto de espião.
const cercoGrau=b=>{
  if(b.region.marca!==undefined)return b.region.marca
  const teto=wallMax(b),d=teto?b.region.breach/teto:0,arde=b.region.queda&&b.t-b.region.queda<RULES.cerco.fogoMs
  return d>=.62?3:d>=.28||arde&&d>0?2:d>=.08||arde?1:0
}
function muroPronto(b) {
  b.region.reparo=b.t;delete b.region.queda
}
function wallBonus(b) {
  return Math.ceil(hpWall(b) / 40)
}
function freeBeds(b) {
  return Math.max(
    0,
    beds(b) - b.region.reserved - sum(b.hurt) - sum(b.jobs.flatMap((j) => j.wounds || (j.kind==='heal'?j.a:[]))),
  )
}
function harm(b, a, left) {
  let free = freeBeds(b),
    w = zero(),
    loss = zero()
  for (let i = 0; i < 4; i++) {
    let n = a[i] - left[i]
    w[i] = Math.min(free, Math.ceil(RULES.combate.ferirFracao * n))
    free -= w[i]
    loss[i] = n - w[i]
    b.dead[i] += loss[i]
  }
  return { w, loss }
}
function spend(b, d, cause, custo=null) {
  check(
    d.every((v, i) => b.r[i] >= v),
    'INSUFFICIENT_RESOURCES',
  )
  book(
    b,
    d.map((v) => -v),
    cause,custo,
  )
}
function repairCost(b) {
  let n = b.region.breach
  return estudoReduz(b,'reparo',[Math.ceil(n / 2), 0, Math.ceil(n / 3), 0])
}
function clanLevel(w, c) {
  return c < 0 ? 0 : Math.min(5, Math.floor(allyPoints(w,c,0) / 4))
}
// Hierarquia e pesquisas da aliança (regra Coroas, estimada).
// Posto pela quantidade de contribuições já feitas; o líder continua sendo simulado.
const ALLY_RANKS=[['Recruta',0],['Membro',5],['Veterano',15],['Oficial',40]] as const
const ALLY_SUPPORT=[10,10,15,20]
const ALLY_TECH=[['Rotas de abastecimento','tempo de marcha',-3],['Doutrina de guerra','ataque e defesa',1],['Colheita comum','produção',2]] as const
function allyRank(s){const g=s.region.given||0;return ALLY_RANKS.reduce((r,[,n],k)=>g>=n?k:r,0)}
function allyPoints(w,c,k){return c<0?0:w.alliances?w.alliances.list[c]?.points[k]||0:k===0?w.region.points[c]||0:w.region.tech?.[c]?.[k-1]||0}
function allyLevel(w,c,k){return c<0?0:Math.min(5,Math.floor(allyPoints(w,c,k)/4))}
// Cada cidade guarda o nível dos bônus da sua aliança para o motor de modificadores.
function syncAlliance(w){for(const b of [w,...w.bots]){
  espelhaCasa(b,allianceOf(w,b.region.clan))
  b.ally=[allyLevel(w,b.region.clan,1),allyLevel(w,b.region.clan,2)]
  // Alianças com pacto de não agressão: visíveis na própria cidade para as regras de ataque.
  const naps=Object.entries(w.alliances?.list[b.region.clan]?.diplomacy||{}).filter(([,v])=>v===1).map(([id])=>+id)
  if(naps.length)b.naps=naps;else delete b.naps
  const wars=Object.entries(w.alliances?.list[b.region.clan]?.diplomacy||{}).filter(([,v])=>v===2).map(([id])=>+id)
  if(wars.length)b.wars=wars;else delete b.wars
}}
const helpSeconds=s=>60+Math.max(0,s.levels[14]-1)*30+15*allyRank(s)
function regionOrder(s, type, i, w) {
  let r = s.region,
    c = r.clan
  switch (type) {
    case 'talent':
      check(
        Number.isInteger(i) && i >= 0 && i < 3 && r.talents[i] < talentLimit(s) && r.xp[i] >= talentXP(1+r.talents[i]),
      )
      r.talents[i]++
      break
    case 'repair':
      check(r.breach > 0)
      spend(s, repairCost(s), 'Reparo',{classe:'repair'})
      r.breach = 0
      muroPronto(s)
      break
    case 'give':
      syncStrategy(s)
      check(c >= 0 && s.t >= r.gift && s.strategy.donations<conselhoCfg.doacoes,'REQUIREMENT')
      check(s.strategy.merit<maxMerit,'STORE_LIMIT')
      check(i===undefined||[0,1,2].includes(i),'INVALID')
      spend(s, donationCost(s), 'Contribuição')
      addMerit(s,Math.round(donationMerit(s)*(1+.1*allyRank(s))))
      {const a=ensureAlliances(w).alliances.list[c],k=i||0;check(a,'INVALID');a.points[k]=Math.min(20,a.points[k]+1);registrarMutirao(w,s,a);fundoCasa(w,a,s,donationCost(s),1)}
      s.strategy.donations++;r.given=(r.given||0)+1
      syncAlliance(w)
      r.gift = s.t + conselhoCfg.intervalo
      break
    case 'help': {
      let j = s.jobs.find((m) => m.id === i)
      check(c >= 0 && j && !j.p && !j.helped && j.end > s.t)
      j.helped = true
      j.end -= Math.min(ajudaFila(w,s,j)*1000, Math.ceil((j.end - s.t) * 0.2))
      advance(s, s.t, w)
      break
    }
    case 'support': {
      check(c >= 0 && s.t >= r.support && !stationed(w, s).length)
      let bot = w.bots
        .filter(
          (b) => b !== s && !b.human && allied(s, b) && b.army[0] >= ALLY_SUPPORT[allyRank(s)]+5 && !b.jobs.some((j) => j.p),
        )
        .sort((a, b) => distance(a.base, s.base) - distance(b.base, s.base))[0]
      check(bot, 'NO_ALLY')
      advance(bot, s.t, w)
      act(bot, 'march', { p: s.base, a: [ALLY_SUPPORT[allyRank(s)], 0, 0, 0], action: 'assist' }, w)
      r.support = s.t + 1800000
      break
    }
    default:
      throw Error('INVALID')
  }
}
function stationed(w, s) {
  return [w,...w.bots].flatMap((b) =>
    b.jobs
      .filter((j) => same(j.p, s.base) && j.action === 'assist' && j.kind !== 'back')
      .map((j) => ({ b, j })),
  )
}
function cityArrival(w, s, j) {
  let b = town(w, j.p),
    ms = voltaDe(j)
  j.original = j.a.slice()
  j.loot = zero()
  j.wounds = zero()
  j.loss = zero()
  if (j.action === 'assist' && b && allied(b, s)) {
    j.kind = 'hold'
    j.duration = ms
    j.start = s.t
    j.end = s.t + (s===w||s.human?RULES.alianca.reforcoMs:600000)
    s.jobs.push(j)
    return
  }
  if (
    !b ||
    j.action === 'assist' ||
    (j.action === 'raid' && (allied(s, b) || pact(s, b, s.t) || safeUntil(b) > s.t || newcomer(b, s.t)))
  ) {
    back(s, j, ms)
    report(s, j, 'Destino protegido · retirada')
    return
  }
  // Todos os reforços aliados presentes defendem junto, com todas as classes.
  const aux = stationed(w, b).filter((x) => x.j.kind === 'hold'),defenders=[b.army.slice(),...aux.map(x=>x.j.a.slice())]
  j.guard = [0,1,2,3].map(u=>defenders.reduce((n,a)=>n+a[u],0))
  j.fort = hpWall(b)
  j.protected = reserve(b)
  if (j.action === 'scout') {
    j.intel=spyReport(w,s,b)
    if(!s.human&&s!==w)s.spy={p:b.base.slice(),t:s.t,guard:j.guard.slice(),fort:j.fort,intel:structuredClone(j.intel),done:false}
    if(s===w&&!b.human)shiftStanding(b,w.t,-5)
    // Contraespionagem: com a Torre de vigia no nível 2 o alvo percebe o batedor.
    if((b===w||b.human)&&b.levels[13]>=2)b.mail.unshift({title:'Espião avistado',id:j.id,t:b.t,p:s.base.slice(),who:lordOf(s),a:[1,0,0,0],q:j.q,action:'scout',defending:true,sighted:true,start:j.start,end:b.t,kind:'back'})
    back(s, j, ms)
    report(s, j, 'Espionagem concluída')
    return
  }
  let wall = wallBonus(b),
    bonus = attackSkill(s, j),
    defense = defenseSkill(b,s.t,true)
  let result = fight(j.a, j.guard, bonus, wall, defense,j.formation||0,b.strategy.formation,combatKit(s),combatKit(b),b.traps,1+estudo(b,'armadilhas'))
  b.traps-=result.trapped
  j.battle = { ...result, bonus, wall, defense, rules: 2, versao: RULES_VERSION }
  bump(s, 'abates', sum(j.guard) - sum(result.enemy)); bump(s, 'guerra', sum(j.a)); if (result.win) bump(s, 'vitorias', 1)
  bump(b, 'abates', sum(j.a) - sum(result.left)); if (!result.win) bump(b, 'defesas', 1)
  honrar(w, s, b, sum(j.guard) - sum(result.enemy)); honrar(w, b, s, sum(j.a) - sum(result.left))
  let dmg = harm(s, j.a, result.left)
  j.loss = dmg.loss
  j.wounds = dmg.w
  j.a = result.left
  let left = result.enemy.slice()
  if (aux.length) {
    const theirs=shareLosses(defenders,result.enemy)
    left=theirs[0]
    aux.forEach((x,i)=>{const d=harm(x.b,x.j.a,theirs[i+1]);x.j.a=theirs[i+1];d.w.forEach((v,k)=>x.j.wounds[k]+=v);d.loss.forEach((v,k)=>x.j.loss[k]+=v)})
    j.supportLoss = sum(j.guard)-sum(defenders[0])-theirs.slice(1).reduce((n,a)=>n+sum(a),0)
  }
  let defender = b.army.slice(),
    d = harm(b, defender, left)
  b.army = left
  if (j.action === 'raid') {
    if (s === w && !b.human) { shiftStanding(b, w.t, -25); addClash(b, w.t, result.win ? 'Você saqueou este reino' : 'Seu ataque foi repelido') }
    if (b === w && !s.human) addClash(s, w.t, result.win ? 'Este reino saqueou você' : 'Você repeliu o ataque deste reino')
  }
  if (!b.human && j.action === 'raid') b.grudge = { p: s.base.slice(), until: s.t + GRUDGE_MS }
  d.w.forEach((v, k) => (b.hurt[k] += v))
  j.damage = Math.min(hpWall(b), Math.ceil(sum(j.original) / 2) + 15 * j.original[3])
  b.region.breach += j.damage
  marcaCerco(b,result.win)
  let fracaoSaque = 0
  if (result.win) {
    s.region.wins++
    let room = Math.floor(cargo(s, j) * lootFactor(s, b))
    const estoque = sum(b.r)
    j.loot = b.r.map((n) => {
      let v = Math.min(Math.max(0, n - reserve(b)), room)
      room -= v
      return v
    })
    if(cidadeIA(b)||cidadeIA(s))j.saqueIA=true
    comOrigem(j.saqueIA?'ia':'',()=>spend(b,j.loot,'Saque por '+lordOf(s)))
    fracaoSaque = estoque ? sum(j.loot) / estoque : 0
    // Depois de vencer, o rival procura outros alvos por alguns dias em vez de voltar ao mesmo.
    if (!s.human && s !== w) spurn(s, b.base, s.t, PVP.saciadoMs)
  } else b.region.wins++
  if (!b.jobs.some((k) => k.q === officers[2])) b.region.xp[2] += 10
  const antesDaLuta = sum(defender)
  b.region.peace = Math.max(b.region.peace, s.t + raidTruce(s, b, result.win, antesDaLuta - sum(b.army) >= PVP.perdaPesadaMinimo ? 1 - sum(b.army) / antesDaLuta : 0, fracaoSaque))
  b.v++
  back(s, j, ms)
  report(s, j, result.win ? 'Cidade vencida' : 'Ataque repelido')
  report(
    b,
    {
      ...j,
      p: s.base.slice(),
      who: lordOf(s),
      who: lordOf(s),
      original: defender,
      a: left,
      guard: j.original,
      wounds: d.w,
      loss: d.loss,
      defending: true,
    },
    result.win ? 'Cidade saqueada' : 'Defesa vitoriosa',
  )
}
// Every castle begins with a small wooden beacon, even on imported saves.
// A pending legacy first construction is preserved; canceling it restores the
// starter beacon without consuming resources or granting duplicated XP.
function ensureBeacon(b){
 if(b.levels[13]||b.jobs.some(j=>j.kind==='build'&&j.i===13))return false
 if(b.layout){const p=suggestParcel(b,13);if(p===null)throw Error('SAVE');b.layout[13]=p}
 b.levels[13]=1;b.v++;return true
}
const beaconMilestones=[
 [1,'Aviso de ataque e contagem regressiva'],
 [2,'Identidade do invasor'],
 [3,'Coordenadas de origem'],
 [4,'Estimativa de tropas'],
 [6,'Número exato de tropas'],
 [8,'Composição por classe'],
 [12,'Formação de combate'],
 [16,'Comandante da marcha'],
 [20,'Bônus ofensivo'],
 [24,'Duração total da marcha'],
 [28,'Estimativa de dano ao muro'],
 [32,'Nível do castelo inimigo'],
 [36,'Aliança do invasor'],
 [40,'Poder ofensivo estimado e avaliação do risco'],
]
function incomingRaids(state){
 return state.bots.flatMap(b=>b.jobs.filter(j=>j.kind==='out'&&hostile(j.action)&&same(j.p,state.base)&&j.end>state.t)
 .map(j=>({b,j,key:b.base.join(',')+':'+(j.id??j.start)}))).sort((a,b)=>a.j.end-b.j.end)
}
// Espionagem (regra Coroas): a Torre de vigia do espião é comparada à do alvo.
// Igual ou maior: relatório completo (3). Até 4 níveis abaixo: parcial (2). Mais que isso: básico (1).
// Com a torre inicial dos dois lados o relatório continua completo.
function spyLevel(spy,target){const d=(spy.levels[13]||1)+estudo(spy,'espionagem')-(target.levels[13]||1)-estudo(target,'contraespionagem');return d>=0?3:d>=-4?2:1}
function spyReport(w,spy,b){
 const nivel=spyLevel(spy,b),r:any={nivel,castle:b.levels[0],formation:b.strategy.formation,loot:b.r.map(v=>Math.max(0,v-reserve(b)))}
 // O que o nível não alcança não é gravado no relatório: a tela e a prévia não têm como lê-lo.
 if(nivel>=2){r.traps=b.traps;r.perfil=personalityOf(w,b)?.nome||''}
 if(nivel>=3){r.tiers=combatKit(b);r.defense=Math.round(defenseSkill(b,undefined,true)*1000)/1000;r.armadilha=1+estudo(b,'armadilhas')}
 return r
}
function beaconIntel(defender,b,j){
 const l=Math.min(MAX_LEVEL,(defender.levels[13]||1)+estudo(defender,'vigia')),amount=sum(j.a||zero()),result:any={eta:j.end,level:l}
 // Only facts known to this level are materialized. Server snapshots call
 // this function before serializing any military data to the player.
 if(l>=2)result.name=b.cityName||lordOf(b)
 if(l>=3)result.origin=b.base.slice()
 if(l>=4&&l<6){const range=Math.max(10,Math.ceil(amount*.2/10)*10);result.range=[Math.max(1,Math.floor(amount/range)*range),Math.floor(amount/range)*range+range]}
 if(l>=6)result.total=amount
 if(l>=8)result.classes=(j.a||zero()).slice()
 if(l>=12)result.formation=formations[j.formation||0]?.name||formations[0].name
 if(l>=16)result.commander=officers.includes(j.q)?j.q:'Não identificado'
 if(l>=20&&b.tech&&b.region?.talents)result.bonus=Math.round(attackSkill(b,j)*100)
 if(l>=24)result.duration=Math.ceil(travelDuration(j)/1000)
 if(l>=28)result.wallRisk=Math.min(hpWall(defender),Math.ceil(amount/2)+15*(j.a?.[3]||0))
 if(l>=32)result.castle=b.levels[0]
 if(l>=36)result.clan=b.region.clan
 if(l>=40&&b.tech&&b.region?.talents){
  result.offense=Math.round((j.a||zero()).reduce((n,v,i)=>n+v*stats[i][0]*kitPower(combatKit(b),i,0),0)*(1+attackSkill(b,j)))
  const defense=defender.army.reduce((n,v,i)=>n+v*stats[i][1]*kitPower(combatKit(defender),i,1),0)*(1+defenseSkill(defender,undefined,true))+hpWall(defender)
  result.risk=result.offense>defense*1.5?'Alto':result.offense>defense*.8?'Moderado':'Baixo'
 }
 return result
}
function botWar(w, b, i) {
  let phase = Math.floor((w.t - w.start) / 900000)
  if (b.region.breach && repairCost(b).every((v,k)=>b.r[k]>=v)) act(b, 'repair', {}, w)
  if (
    phase > 0 &&
    slotDue(phase,4,i%4) &&
    b.region.clan>=0&&b.strategy.donations<6&&b.strategy.merit<maxMerit&&
    donationCost(b).every((v,k)=>b.r[k]>=v*3) &&
    allyPoints(w, b.region.clan, i % 3) < 20 &&
    b.region.gift <= w.t
  )
    act(b, 'give', { i: i % 3 }, w)
  if (papelDe(b,i) < 2 || phase < 2 || b.army[0] < 25 || !b.levels[3] || recovering(b)) return false
  const spy = b.spy && !b.spy.done && w.t - b.spy.t < SPY_FRESH_MS + (turnSpan-1)*RULES.mundo.turnoMs ? b.spy : null
  // Novos reconhecimentos seguem o ritmo de guerra; um relatório recém-chegado é avaliado na decisão seguinte.
  if (!spy && !slotDue(phase,8,(8-i%8)%8)) return false
  let cities = [w, ...w.bots].filter(
    (d) =>
      d !== b &&
      !pact(b, d, w.t) &&
      !allied(b, d) &&
      (b.levels[0]<5||d.levels[0]>=b.levels[0]-PVP.diferencaCastelo) &&
      raidableBy(w, b, d) &&
      safeUntil(d) <= w.t &&
      distance(d.base, b.base) < PVP.alcance,
  )
  if (!spy) cities = cities.filter((d) => !spurned(b, d, w.t))
  if (!spy) {
    if (!cities.length) return false
    const alvo = botTarget(w, b, i, cities)
    act(b, 'march', { p: alvo.base, a: [1, 0, 0, 0], action: 'scout' }, w)
    return true
  }
  spy.done = true
  const target = cities.find((d) => same(d.base, spy.p))
  if (!target) return false
  if (!raidAssessment(w, b, i, spy).vale) {
    spurn(b, spy.p, w.t)
    return false
  }
  act(
    b,
    'march',
    {
      p: target.base,
      a: b.levels[0]<5?[Math.min(40, Math.floor(b.army[0] * 0.6)),0,0,0]:botMarchArmy(b,RAID_SHARE),
      formation:b.levels[0]<5?0:activeFormation(botMarchArmy(b,RAID_SHARE),1),
      action: 'raid',
      confirm: true,
    },
    w,
  )
  return true
}
const officers = ['Lia', 'Breno', 'Íris'],
  specialty = ['Ataque', 'Coleta', 'Defesa'],
  gear = ['Espada da Aurora', 'Arco do Explorador', 'Armadura do Vale']
function skill(b, index) {
  return 0.05 + 0.025 * Math.min(4,b.region.talents[index])+0.0125*Math.max(0,b.region.talents[index]-4)
}
function defenseSkill(b,at?,cidade=false) {
  return modifierSum(b,'defesa',{at,cidade})
}
function attackSkill(b, j) {
  return modifierSum(b,'ataque',j)
}
function cargo(b, j) {
  return Math.floor(modifierApply(b,'carga',loadArmy(j.a),j))
}
function reservePartner(w, b) {
  check(b.region.clan >= 0 && b.levels[0] >= 2, 'REQUIREMENT')
  let friend = w.bots
    .filter(
      (m) =>
        m !== b &&
        !m.human &&
        allied(m, b) &&
        m.army[0] >= 15 &&
        !m.region.loan &&
        !m.jobs.some((j) => j.p),
    )
    .sort((a, c) => distance(a.base, b.base) - distance(c.base, b.base))[0]
  check(friend, 'NO_ALLY')
  return friend
}
function jointFight(w, b, j) {
  let ally = town(w, j.partner),
    all = j.a.slice()
  all[0] += j.assist
  let bonus = attackSkill(b, j),
    wall = tile(j.p).k === 5 ? 5 : 0,
    result = fight(all, j.guard, bonus, wall,0,j.formation||0,0,combatKit(b))
  j.battle = { ...result, bonus, wall, rules: 2 }
  let theirs = Math.min(j.assist, Math.round((result.left[0] * j.assist) / all[0])),
    ours = result.left.slice()
  ours[0] -= theirs
  let myLoss = harm(b, j.a, ours),
    theirLoss = harm(ally, [j.assist, 0, 0, 0], [theirs, 0, 0, 0])
  j.loss = myLoss.loss
  j.wounds = myLoss.w
  j.a = ours
  j.fallen = j.assist - theirs
  j.assist = theirs
  j.allyWound = theirLoss.w[0]
  ally.region.loan = theirs + j.allyWound
  ally.region.reserved = j.allyWound
  if (!result.win) return 'Mobilização repelida'
  let room = cargo(b, j),
    other = theirs * stats[0][4],
    share = 10 / (sum(j.original) + 10),
    l = tile(j.p).l
  j.allyLoot = zero()
  j.loot = [130, 80, 45, 15].map((n, i) => {
    let total = Math.min(n * l, room + other),
      v = Math.max(total - room, Math.min(other, Math.floor(total * share)))
    j.allyLoot[i] = v
    other -= v
    room -= total - v
    return total - v
  })
  w.used[String(j.p)] = w.t + 300000
  return 'Vitória conjunta'
}
function restorePartner(w, j) {
  let ally = town(w, j.partner)
  ally.army[0] += j.assist
  ally.hurt[0] += j.allyWound || 0
  ally.region.loan = 0
  ally.region.reserved = 0
  if (j.allyLoot) credit(ally, j.allyLoot, 'Mobilização')
  ally.v++
}

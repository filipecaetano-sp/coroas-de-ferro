'use strict'
const { DatabaseSync } = require('node:sqlite'),
  http = require('node:http'),
  fs = require('node:fs'),
  crypto = require('node:crypto'),
  path = require('node:path')
const { WebSocketServer } = require('./ws')
const criarSocial = require('../servidor/social.cjs'), criarPagamentos = require('./pagamentos.cjs')
const asset = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8')
const core = Function(
  asset('../core.js') + ';return {size,wakeCup,chefeSino,cercoGrau,simulate,newWorld,act,governors,power,frontierOrder,migrate,adminOrder,adminOverview,watchFlows,ownerSessionMs,valid,compactHistory,beaconIntel,sum,exitAlliance,ensureLayout,suggestParcel,fichaPessoal,same,newcomer,toEntities,fromEntities,diffEntities,ensureAlliances,syncAlliance,allied,'+
    'RULES,perfilPublico,perfilSocial,podeVer,privacidadeDe,codigoGovernador,socialNovo,socialValido,socialAplicar,socialModerar,socialRelacao,socialCurtidas,socialCurtiu,socialBloqueou,socialBarrados,socialAmigos,socialPedidos,chatChave,chatContexto,chatTemAcesso,chatRecusa,textoSocial,cartaoRelatorio,cartaoPerfil,cartaoReuniao,fotoLimpar,DENUNCIA_MOTIVOS,LOJA_VERSAO,lojaPacote,lojaPacoteCabe,lojaEntregaPacote,lojaEstornaPacote,carteiraAmbiente}',
)()
const { cercoGrau, simulate, newWorld, act, governors, power, frontierOrder, migrate, adminOrder, adminOverview, watchFlows, ownerSessionMs, valid, compactHistory, beaconIntel, sum, exitAlliance, ensureLayout, suggestParcel, fichaPessoal, same, newcomer, toEntities, fromEntities, diffEntities, ensureAlliances, syncAlliance, allied } = core
const html = require('../pacote.cjs').unir(asset('../Coroas-de-Ferro.html')).replace(
  '<script>',
  () => '<script>\n' + asset('network.js') + '\n',
)
const port = Number(process.env.PORT || 8177),
  origin = 'http://127.0.0.1:' + port
// Servidor de referência LOCAL: só escuta em 127.0.0.1 e não é uma instalação de produção.
const PLAYERS = Math.max(2, Math.min(13, Number(process.env.COROAS_PLAYERS) || 2))
// Ferramentas administrativas só existem quando o ambiente de desenvolvimento é declarado.
const TEST_LINKS = process.env.COROAS_TEST_LINKS === '1'
const DEV_ADMIN = TEST_LINKS && process.env.COROAS_DEV_ADMIN === '1'
const db = new DatabaseSync(process.env.REALM_DB || path.join(__dirname, 'test.sqlite'))
db.exec(`PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL;
 CREATE TABLE IF NOT EXISTS realm(id INTEGER PRIMARY KEY,seq INTEGER,body TEXT);
 CREATE TABLE IF NOT EXISTS entities(id TEXT PRIMARY KEY,type TEXT,owner INTEGER,rev INTEGER,body TEXT);
 CREATE TABLE IF NOT EXISTS removed(id TEXT PRIMARY KEY,owner INTEGER,rev INTEGER);
 CREATE TABLE IF NOT EXISTS meta(key TEXT PRIMARY KEY,value INTEGER);
CREATE TABLE IF NOT EXISTS flows(dia INTEGER,causa TEXT,m INTEGER,c INTEGER,p INTEGER,f INTEGER,PRIMARY KEY(dia,causa));
 CREATE TABLE IF NOT EXISTS oplog(n INTEGER PRIMARY KEY AUTOINCREMENT,t INTEGER,actor INTEGER,cmd TEXT,type TEXT,result TEXT);
 CREATE TABLE IF NOT EXISTS receipts(actor INTEGER,cmd TEXT,body TEXT,reply TEXT,PRIMARY KEY(actor,cmd));
 CREATE TABLE IF NOT EXISTS sessions(actor INTEGER PRIMARY KEY,token TEXT UNIQUE);`)
const contas = require('./contas.cjs')(db, PLAYERS, TEST_LINKS, id=>{
  for(const ws of sockets.clients)if(ws.authenticated&&ws.actor===id)ws.terminate()
})
// Carrega das entidades; uma partida antiga gravada como um único registro é migrada na primeira
// execução e o registro original permanece guardado.
const stored = db.prepare('SELECT * FROM entities').all()
let persisted = new Map(stored.map((r) => [r.id, { id: r.id, type: r.type, owner: r.owner, rev: r.rev, data: JSON.parse(r.body) }]))
let legacy = stored.length ? null : db.prepare('SELECT * FROM realm WHERE id=1').get()
let w = stored.length ? fromEntities([...persisted.values()]) : legacy ? JSON.parse(legacy.body) : newWorld(Date.now()),
  seq = stored.length ? db.prepare("SELECT value FROM meta WHERE key='seq'").get()?.value || 0 : legacy?.seq || 0,
  saved = stored.length > 0
migrate(w)
if ((stored.length || legacy) && !valid(w)) throw Error('SAVE')
governors(w).forEach((g, i) => {
  if (i >= PLAYERS || g.human) return
  g.human = true
  if (!i) return
  g.next = Number.MAX_SAFE_INTEGER
  // Sai da aliança pela regra do motor: trocar só o número deixaria a liderança órfã.
  if (g.region.clan >= 0) exitAlliance(w, i, 'partiu para um reino próprio')
  g.region.joined = 0
  g.region.shield = w.region.shield
  if (!g.inventory.tpStart) g.inventory.tpStart = 1
})
// O relógio é sempre o do servidor; o avanço administrativo fica gravado na partida.
// Todo jogador tem planta de cidade: o cliente mostra a mesma cidade em patamares da versão offline.
governors(w).forEach((g, i) => { if (i < PLAYERS) { ensureLayout(g); fichaPessoal(g) } })
const serverNow = (state) => Date.now() + (state.clockOffset || 0)
const particoes=require('../servidor/particoes.cjs')
const consultarRegiao=particoes.regiao(core,()=>w)
const medidas={intervalos:0,privadas:0,mundos:0,repeticoes:0}
const corpos=new Map(stored.map(r=>[r.id,r.body]))
function persist(state, rev) {
  // A visão sem cópia só existe durante esta transação. Serializar uma vez e isolar somente o que mudou.
  const changed=[],vistos=new Set()
  const up = db.prepare('INSERT OR REPLACE INTO entities VALUES(?,?,?,?,?)')
  for(const e of toEntities(state,false)){
    vistos.add(e.id)
    const body=JSON.stringify(e.data)
    if(corpos.get(e.id)===body&&persisted.get(e.id)?.owner===e.owner)continue
    changed.push({...e,rev,body,data:JSON.parse(body)})
    up.run(e.id,e.type,e.owner,rev,body)
  }
  const removed=[...persisted.keys()].filter(id=>!vistos.has(id))
  const del = db.prepare('DELETE FROM entities WHERE id=?'),
    tomb = db.prepare('INSERT OR REPLACE INTO removed VALUES(?,?,?)'),
    revive = db.prepare('DELETE FROM removed WHERE id=?')
  for (const id of removed) { del.run(id); tomb.run(id, persisted.get(id).owner, rev) }
  for (const e of changed) revive.run(e.id)
  db.prepare("INSERT OR REPLACE INTO meta VALUES('seq',?)").run(rev)
  // Só vale para a memória depois do COMMIT.
  return () => {
    for (const {body,...e} of changed){persisted.set(e.id,e);corpos.set(e.id,body)}
    for (const id of removed){persisted.delete(id);corpos.delete(id)}
  }
}
const sockets = new WebSocketServer({ noServer: true, maxPayload: 256, perMessageDeflate: false })
// Perfil social e chat: estado próprio, fora do mundo do jogo.
const social = criarSocial({
  core, arquivo: process.env.SOCIAL_DB || (process.env.REALM_DB || path.join(__dirname, 'test.sqlite')) + '.social.sqlite',
  mundo: () => w, jogadores: PLAYERS, sockets, nomePadrao: (i) => playerName(i), posicao: (eu, i) => viewOrder(eu).indexOf(i), naPosicao: (eu, k) => viewOrder(eu)[k],
})
// Pacotes Reais: COROAS_PAGAMENTOS=ensaio liga o fluxo de teste, sem cobrança. Sem a variável, a loja mostra os pacotes e não vende.
const pagamentos = criarPagamentos({ core, db, modo: process.env.COROAS_PAGAMENTOS || '', mundo: () => w, jogadores: PLAYERS, interno: (fn) => transact(undefined, undefined, false, fn) })
pagamentos.preparar(w)
// Cada cliente se vê como o governador 0. `order` traduz a posição do cliente para a do servidor.
const viewOrder = (id) => [id, ...governors(w).map((_, i) => i).filter((i) => i !== id)]
function snapshot(id) {
  let all = governors(w),
    me = all[id],
    order = viewOrder(id),
    perm = (n) => (n < 0 ? n : order.indexOf(n)),
    byView = (list) => order.map((i) => list[i])
  let cup = {
    ...w.cup,
    entries: w.cup.entries.map(perm),
    attempts: w.cup.attempts.map(perm),
    owner: perm(w.cup.owner),
    winner: perm(w.cup.winner),
    ...(w.cup.towers ? { towers: w.cup.towers.map((t) => ({ ...t, owner: perm(t.owner) })) } : {}),
    totals: byView(w.cup.totals),
    lastDispatch: byView(w.cup.lastDispatch),
    events: w.cup.events.map(e=>({...e,actor:perm(e.actor),other:perm(e.other)})),
  }
  // Criaturas e chefes são do reino inteiro; na partilha do dano, cada casa é numerada pela ordem de quem está olhando.
  const casas = (o) => Object.fromEntries(Object.entries(o || {}).map(([i, n]) => [perm(+i), n])), encontro = (c) => ({ ...c, dano: casas(c.dano), golpes: casas(c.golpes) })
  const cacadas = w.cacadas && { ...w.cacadas, chefes: (w.cacadas.chefes || []).map(encontro), historico: (w.cacadas.historico || []).map(encontro) }
  const alliances = w.alliances && {
    next: w.alliances.next,
    list: Object.fromEntries(Object.entries(w.alliances.list).map(([k, a]) => {
      const member = me.region.clan === a.id
      return [k, { ...a, leader: perm(a.leader), officers: a.officers.map(perm),
        ...(a.pactOffers ? { pactOffers: member ? a.pactOffers : a.pactOffers.filter((x) => x === me.region.clan) } : {}),
        requests: member ? a.requests.map(perm) : a.requests.filter((i) => i === id).map(perm),
        invites: member ? a.invites.map(perm) : a.invites.filter((i) => i === id).map(perm),
        history: member ? a.history : [] }]
    })),
  }
  const colhendo = (j) => j.kind === 'hold' && j.action === 'gather', meus = me.jobs.filter(colhendo)
  const disputaMinha = (j) => j.kind === 'out' && j.action === 'attack' && meus.some((m) => same(m.p, j.p))
  let bots = order.slice(1).map((i) => all[i]).map((b) => {
    let { clan, wins, shield, peace, golpe, queda, reparo } = b.region
    return {
      base: b.base,
      seat: b.seat,
      publicPower: power(b),
      lordXP:b.lordXP,
      royalRole:b.royalRole,
      human: b.human,
      // Outra pessoa: só a apresentação pública (nome, retrato, brasão e título).
      ...(b.human ? { publico: social.apresentacao(id, governors(w).indexOf(b)) } : {}),
      // Marcas do cerco para todos verem o mesmo castelo ferido: a gravidade vai em quatro graus, nunca o dano exato do muro.
      region: { clan, wins, shield, peace, golpe, queda, reparo,
        ...(clan>=0&&me.region.clan===clan&&b.region.mutirao?.cla===clan?{mutirao:b.region.mutirao}:{}), marca: cercoGrau(b) },
      levels: [b.levels[0]],
      estates: {
        lands: b.estates.lands,
        treaty: b.estates.treaty?.until > w.t ? { until: b.estates.treaty.until } : null,
        requests: clan >= 0 && me.region.clan === clan ? b.estates.requests : [],
      },
      // Marchas alheias visíveis: as que vêm à minha cidade, a mobilização aliada, quem ocupa um ponto de coleta e quem
      // vem disputar um ponto onde há tropa minha. Tropas e carga só pelo que a Torre de vigia ou o batedor revelam.
      jobs: b.jobs
        .filter((j) => j.p && (same(j.p, me.base) || (j.rallyHost && allied(me, b)) || colhendo(j) || disputaMinha(j)))
        .map((j) => colhendo(j) && !same(j.p, me.base) ? { id: j.id, kind: j.kind, action: j.action, p: j.p, start: j.start, end: j.end, a: [0, 0, 0, 0], loot: [0, 0, 0, 0], q: '' } : ({
          id: j.id,
          kind: j.kind,
          action: j.action,
          p: j.p,
          start: j.start,
          end: j.end,
          route: j.route,
          ...(j.rallyHost ? { rallyHost: true, rally: j.rally } : {}),
          frac: j.frac,
          ...((j.action==='raid'||disputaMinha(j))&&j.kind==='out'?{beaconIntel:beaconIntel(me,b,j)}:{}),
          a:j.action==='assist'||me.levels[13]>=8?j.a:me.levels[13]>=6?[sum(j.a),0,0,0]:[0,0,0,0],
        })),
    }
  })
  return {
    s: {
      ...me,
      audit:[],
      bots,
      cup,
      imperialHistory:w.imperialHistory.map(h=>({...h,winner:perm(h.winner),entries:h.entries.map(perm),totals:byView(h.totals)})),
      court:{...w.court,holders:w.court.holders.map(perm),influence:byView(w.court.influence)},
      alliances,
      veins: w.veins,
      ...(cacadas ? { cacadas } : {}),
      cityName: playerName(id),
      region: { ...me.region, points: w.region.points },
      used: w.used,
    },
    seq,
    pagamentos: { ambiente: pagamentos.ambiente, ligado: pagamentos.ligado },
    ownerEligible:DEV_ADMIN&&id===0,
  }
}
const playerName = (id) => (id === 0 ? 'Valedouro' : id === 1 ? 'Altamar' : 'Jogador ' + (id + 1))
// Sincronização por revisão: só o que mudou depois de `since`, sem expor dados privados de outros.
function visible(e, id) {
  const me = governors(w)[id]
  if (e.owner === id) return e.data
  if (e.type === 'kingdom') return { t: e.data.t, cup: e.data.cup, imperialHistory: e.data.imperialHistory, court: e.data.court, cacadas: e.data.cacadas }
  if (e.type === 'alliance') {
    const { requests, invites, history, pactOffers, ...publico } = e.data
    return me.region.clan === e.data.id ? e.data : publico
  }
  if (e.type === 'city') return { base: e.data.base, cityName: e.data.cityName, castle: e.data.levels[0] }
  if (e.type === 'player') return { clan: e.data.region.clan }
  return undefined
}
function feed(id, since) {
  const changed = []
  for (const e of persisted.values())
    if (e.rev > since) {
      const data = visible(e, id)
      if (data !== undefined) changed.push({ id: e.id, type: e.type, owner: e.owner, rev: e.rev, data })
    }
  const removed = db.prepare('SELECT id,owner FROM removed WHERE rev>?').all(since).filter((r) => r.owner === id || r.owner < 0).map((r) => r.id)
  return { me: id, seq, changed, removed }
}
function notify() {
  for (let socket of sockets.clients)
    if (socket.authenticated && socket.readyState === 1) socket.send(JSON.stringify({ seq }))
}
// Todo comando do jogo passa pelas regras do motor; só `admin` é tratado à parte.
const allowed = new Set(
  ('build relocate demolish train tech heal trap collect collectUnit cancel boost recall redirect march fav skip reward pending aid finish goal promote specialize ' +
    'signup join support give help tax fortify supply pact offer talent repair useItem dailyItem claimDaily claimWeekly claimLord royalAppoint capitalWithdraw ' +
    'legado formation allianceBuy send rallyStart rallyJoin rallyCancel rallyLeave contract wish wishPaid equip unequip forge enhance salvage combine ' +
    'allyCreate allyRequest allyWithdraw allyLeave allyAccept allyReject allyInvite allyAnswer allyKick allyRole allyTransfer allyOpen allyDiplomacy agenda agendaCancelar troca caca vip post story perfil loja admin').split(' '),
)
// Nestes comandos `i` é a posição de um jogador na visão do cliente.
const targetsMember = new Set('allyAccept allyReject allyInvite allyKick allyRole allyTransfer'.split(' '))
// Cópia do estado (objetos e listas simples, preservando referências e posições vazias).
// Medida no estado real: cerca de 2× mais rápida que structuredClone, que dominava o tempo do servidor.
function clone(v, seen = new Map()) {
  if (v === null || typeof v !== 'object') return v
  let r = seen.get(v)
  if (r !== undefined) return r
  r = Array.isArray(v) ? new Array(v.length) : {}
  seen.set(v, r)
  for (const k in v) r[k] = clone(v[k], seen)
  return r
}
// Produção e consumo por dia de jogo e motivo, sem nomes de jogadores. Só o que foi confirmado é gravado.
let fluxo = []
watchFlows((d, causa) => fluxo.push([String(causa).replace(/ (por|de|para) .*/, ''), d]))
function gravarFluxo(t) {
  const soma = new Map()
  for (const [causa, d] of fluxo) { const v = soma.get(causa) || [0, 0, 0, 0]; d.forEach((n, i) => (v[i] += n)); soma.set(causa, v) }
  const up = db.prepare('INSERT INTO flows VALUES(?,?,?,?,?,?) ON CONFLICT(dia,causa) DO UPDATE SET m=m+excluded.m,c=c+excluded.c,p=p+excluded.p,f=f+excluded.f')
  for (const [causa, v] of soma) up.run(Math.floor(t / 86400000), causa, ...v.map(Math.round))
}
const ADMIN_MARCA = 'admin:', resumo = (texto) => crypto.createHash('sha256').update(texto).digest('base64url')
// Recibos e registro de operações têm tamanho fixo: os 512 recibos mais novos de cada conta (como na partida local) e as
// últimas 20 mil operações. A limpeza roda a cada 64 comandos, dentro da mesma transação.
const RECIBOS = 512, OPERACOES = 20000
let desdePoda = 0
function podar(id) {
  if (++desdePoda % 64) return
  db.prepare('DELETE FROM receipts WHERE actor=? AND rowid NOT IN (SELECT rowid FROM receipts WHERE actor=? ORDER BY rowid DESC LIMIT ?)').run(id, id, RECIBOS)
  db.prepare('DELETE FROM oplog WHERE n<=(SELECT MAX(n) FROM oplog)-?').run(OPERACOES)
}
// `interno` é uma operação do próprio servidor (entrega ou estorno de pacote): roda sobre uma cópia e na mesma transação de banco.
function transact(id, c, privileged=false, interno=null) {
  const before = w,
    oldSeq = seq
  let r
  if(c?.type==='admin'&&!privileged)return {error:'FORBIDDEN'}
  db.exec('BEGIN IMMEDIATE')
  const inicio = fluxo.length
  try {
    const agora=serverNow(w)
    w=particoes.avanco(core,w,agora,clone,medidas)
    simulate(w,agora)
    if (c) {
      // Guarda só o resumo do pedido: basta para reconhecer a repetição e recusar o mesmo id com outro conteúdo.
      const texto = JSON.stringify(c), key = c.type === 'admin' ? ADMIN_MARCA + resumo(texto) : resumo(texto),
        old = db.prepare('SELECT * FROM receipts WHERE actor=? AND cmd=?').get(id, c.commandId)
      if (old) medidas.repeticoes++
      if (old) r = old.body === key || old.body === texto ? JSON.parse(old.reply) : { error: 'REUSED_ID' }
      else {
        let candidate = particoes.candidato(w,id,c.type,clone,medidas),
          actor = governors(candidate)[id],
          n = actor.ledger.length,
          m = actor.mail.length
        r = { version: actor.v, t: w.t }
        const marca = fluxo.length
        const payload = targetsMember.has(c.type) && Number.isSafeInteger(c.payload?.i) ? { ...c.payload, i: viewOrder(id)[c.payload.i] } : c.payload
        try {
          if (
            c.worldId !== 'vale-01' ||
            !allowed.has(c.type) ||
            !c.payload ||
            typeof c.payload !== 'object'
          )
            throw Error('INVALID')
          if (c.expectedVersion !== actor.v) throw Error('STALE_VERSION')
          const { a, p, i, n: count } = c.payload
          if (
            (i !== undefined && !Number.isSafeInteger(i)) ||
            (a !== undefined && !Array.isArray(a)) ||
            (p !== undefined && !Array.isArray(p)) ||
            (count !== undefined && !Number.isSafeInteger(count))
          )
            throw Error('INVALID')
          if(c.type==='admin'){if(id!==0||!privileged)throw Error('FORBIDDEN');r.detail=adminOrder(candidate,c.payload)}
          else {
            // Pedido de obra sem lote: o servidor escolhe o mesmo lugar que o cliente sugeriria.
            if (c.type === 'build' && (payload.lot === undefined || payload.lot === null) && actor.layout && Number.isSafeInteger(payload.i) && !actor.levels[payload.i]) { const lot = suggestParcel(actor, payload.i); if (lot !== null) act(actor, c.type, { ...payload, lot }, candidate); else throw Error('PARCEL') }
            else act(actor, c.type, payload, candidate)
          }
          if(!valid(candidate))throw Error('SAVE')
          r.version = actor.v
          r.changes = actor.ledger.slice(n)
          r.events = actor.mail.slice(0, actor.mail.length - m)
          w = candidate
        } catch (e) {
          fluxo.length = marca
          r={version:governors(w)[id].v,t:w.t,error:/^[A-Z_]+$/.test(e.message)?e.message:'INVALID'}
        }
        db.prepare('INSERT INTO receipts VALUES(?,?,?,?)').run(id, c.commandId, key, JSON.stringify(r))
        db.prepare('INSERT INTO oplog(t,actor,cmd,type,result) VALUES(?,?,?,?,?)').run(w.t, id, c.commandId, String(c.type).slice(0, 40), r.error || 'OK')
        podar(id)
      }
    }
    if (interno) { const candidate = clone(w); interno(candidate); if (!valid(candidate)) throw Error('SAVE'); w = candidate }
    for(const b of governors(w))compactHistory(b)
    if(!valid(w))throw Error('SAVE')
    // A produção contínua é recalculada pelo motor; grava-se quando há evento ou comando.
    let changed = !saved || governors(w).some((b, i) => b.v !== governors(before)[i].v)
    if (changed) seq++
    const commit = changed || interno ? persist(w, seq) : null
    // O que ainda não foi gravado em disco fica acumulado até a próxima gravação.
    if (commit) { gravarFluxo(w.t); pagamentos.registrar(w) }
    db.exec('COMMIT')
    commit?.()
    if (commit) fluxo = []
    saved = true
    if (changed) notify()
    return r
  } catch (e) {
    db.exec('ROLLBACK')
    fluxo.length = inicio
    w = before
    seq = oldSeq
    throw e
  }
}
const hits = new Map(), ownerSessions=new Map()
// Limite de requisições por jogador e por segundo. Só o ambiente de desenvolvimento pode ampliá-lo (teste de carga).
const RATE=DEV_ADMIN&&Number(process.env.COROAS_RATE)>0?Number(process.env.COROAS_RATE):20
function hasOwner(id,token){
  if(id!==0||typeof token!=='string')return false
  let until=ownerSessions.get(token)||0
  if(until<=Date.now()){ownerSessions.delete(token);return false}
  return true
}
// Área administrativa sem senha, disponível apenas no contexto de desenvolvimento declarado.
function ownerLogin(id){
  if(!DEV_ADMIN||id!==0)return null
  const now=Date.now()
  for(const [token,until] of ownerSessions)if(until<=now)ownerSessions.delete(token)
  const token=crypto.randomBytes(32).toString('hex'),until=now+ownerSessionMs
  ownerSessions.set(token,until);return {token,until}
}
async function reqJson(req){
 let data=''
 for await(const chunk of req){data+=chunk;if(data.length>4096)throw Error('INVALID')}
 return JSON.parse(data)
}

const server = http.createServer(async (req, res) => {
  function send(status, data, type = 'application/json') {
    res.writeHead(status, {
      'Content-Type': type + '; charset=utf-8',
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'no-referrer',
      'X-Frame-Options': 'DENY',
    })
    res.end(typeof data === 'string' ? data : JSON.stringify(data))
  }
  if (req.headers.host !== '127.0.0.1:' + port || (req.headers.origin && req.headers.origin !== origin))
    return send(403, {})
  if (req.url === '/' && req.method === 'GET') return send(200, TEST_LINKS?html:asset('entrada.html'), 'text/html')
  if(!TEST_LINKS&&req.url==='/jogar'&&req.method==='GET')return send(200,html,'text/html')
  if(req.url==='/conta/criar'||req.url==='/conta/entrar'){
    if(req.headers.origin!==origin||!req.headers['content-type']?.startsWith('application/json'))return send(403,{})
    try{return await contas.entrar(req,send,reqJson)}catch{return send(400,{error:'INVALID'})}
  }
  if (req.url === '/favicon.ico') return send(204, '')
  if (req.url === '/loja/aviso' && req.method === 'POST') return pagamentos.aviso(req, send, reqJson)
  const token = req.headers.authorization?.startsWith('Bearer ')?req.headers.authorization.slice(7):''
  const id = contas.ator(token)
  if (id === undefined) return send(401, {})
  let times = (hits.get(id) || []).filter((t) => Date.now() - t < 1000)
  if (times.length >= RATE) return send(429, {})
  times.push(Date.now())
  hits.set(id, times)
  if(req.url==='/conta/sair'&&req.method==='POST'){contas.sair(token);return send(200,{ok:true})}
  social.visto(id)
  try {
    const privileged=DEV_ADMIN&&hasOwner(id,req.headers['x-owner-session'])
    if(/^\/(social|chat|foto|admin\/social)(\/|\?|$)/.test(req.url))return await social.rota(req,res,{id,privileged,send})
    if(/^\/(loja|admin\/loja)(\/|\?|$)/.test(req.url))return await pagamentos.rota(req,res,{id,privileged,send,json:reqJson})
    if(req.url==='/admin/login' && req.method==='POST'){
      if(!DEV_ADMIN||id!==0)return send(403,{error:'FORBIDDEN'})
      await reqJson(req)
      const session=ownerLogin(id)
      return session?send(200,session):send(403,{error:'FORBIDDEN'})
    }
    if(req.url==='/admin/logout'&&req.method==='POST'){
      if(privileged)ownerSessions.delete(req.headers['x-owner-session'])
      return send(200,{ok:true})
    }
    if(req.url==='/admin/overview'&&req.method==='GET'){
      if(!privileged)return send(403,{error:'FORBIDDEN'})
      transact()
      return send(200,{...adminOverview(w,true),servidor:{...medidas,memoria:process.memoryUsage().rss,vagas:PLAYERS,conexoes:[...sockets.clients].filter(ws=>ws.authenticated).length}})
    }
    if(req.url.startsWith('/regiao?')&&req.method==='GET'){
      const q=new URL(req.url,origin).searchParams
      const v=k=>/^\d{1,2}$/.test(q.get(k)||'')?Number(q.get(k)):NaN
      const dados=consultarRegiao(v('x'),v('y'))
      return dados?send(200,{...dados,seq}):send(400,{})
    }
    if (req.url === '/state' && req.method === 'GET') return send(200, snapshot(id))
    if (req.url.startsWith('/sync?since=') && req.method === 'GET') {
      const since = Number(req.url.slice(12))
      if (!Number.isSafeInteger(since) || since < -1) return send(400, {})
      return send(200, feed(id, since))
    }
    if (req.url.startsWith('/receipt/') && req.method === 'GET') {
      const found = db
        .prepare('SELECT reply,body FROM receipts WHERE actor=? AND cmd=?')
        .get(id, req.url.slice(9))
      if(found&&(found.body.startsWith(ADMIN_MARCA)||found.body.startsWith('{')&&JSON.parse(found.body).type==='admin')&&!privileged)return send(403,{error:'FORBIDDEN'})
      return send(200, { r: found ? JSON.parse(found.reply) : null })
    }
    if (req.url === '/command' && req.method === 'POST') {
      let data = ''
      for await (let chunk of req) {
        data += chunk
        if (data.length > 4096) return send(413, {})
      }
      let c = JSON.parse(data)
      if (typeof c.commandId !== 'string' || !/^[-a-zA-Z0-9_]{1,90}$/.test(c.commandId))
        return send(400, {})
      if(contas.ator(token)!==id)return send(401,{})
      const r = transact(id,c,DEV_ADMIN&&hasOwner(id,req.headers['x-owner-session']))
      return send(200, { r, ...snapshot(id) })
    }
    return send(404, {})
  } catch (e) {
    send(400, { error: 'INVALID' })
  }
})
server.on('upgrade', (req, socket, head) => {
  if (req.headers.origin !== origin || req.url !== '/events' || req.headers.host !== '127.0.0.1:' + port)
    return socket.destroy()
  sockets.handleUpgrade(req, socket, head, (ws) => {
    const timeout = setTimeout(() => ws.terminate(), 2500)
    ws.once('message', (data) => {
      clearTimeout(timeout)
      const ator=contas.ator(String(data))
      if(ator===undefined)return ws.terminate()
      ws.sessao=String(data)
      ws.authenticated = true
      ws.actor = ator
      ws.send(JSON.stringify({ seq }))
    })
  })
})
transact()
// Compra paga que ficou sem entrega numa queda anterior: entrega agora, uma vez.
if (pagamentos.ligado) pagamentos.conciliar(true)
const tick=setInterval(()=>{try{for(const ws of sockets.clients)if(ws.authenticated&&contas.ator(ws.sessao)!==ws.actor)ws.terminate();transact()}catch(e){console.error('SAVE',e.message)}},1000)
server.listen(port, '127.0.0.1', () => {
  contas.anunciar(origin,playerName)
})
process.on('SIGTERM', () => {
  clearInterval(tick)
  social.fechar()
  db.close()
  process.exit(0)
})

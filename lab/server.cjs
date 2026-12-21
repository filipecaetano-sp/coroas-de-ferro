'use strict'
const { DatabaseSync } = require('node:sqlite'),
  http = require('node:http'),
  fs = require('node:fs'),
  crypto = require('node:crypto'),
  path = require('node:path')
const { WebSocketServer } = require('./ws')
const asset = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8')
const { simulate, newWorld, act, governors, power, frontierOrder, migrate, adminOrder, adminOverview, ownerVerifier, ownerSessionMs, valid, compactHistory, beaconIntel, sum } = Function(
  asset('../core.js') + ';return {simulate,newWorld,act,governors,power,frontierOrder,migrate,adminOrder,adminOverview,ownerVerifier,ownerSessionMs,valid,compactHistory,beaconIntel,sum}',
)()
const html = asset('../Coroas-de-Ferro.html').replace(
  '<script>',
  () => '<script>\n' + asset('network.js') + '\n',
)
const port = Number(process.env.PORT || 8177),
  origin = 'http://127.0.0.1:' + port
const db = new DatabaseSync(process.env.REALM_DB || path.join(__dirname, 'test.sqlite'))
db.exec(`PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL;
 CREATE TABLE IF NOT EXISTS realm(id INTEGER PRIMARY KEY,seq INTEGER,body TEXT);
 CREATE TABLE IF NOT EXISTS receipts(actor INTEGER,cmd TEXT,body TEXT,reply TEXT,PRIMARY KEY(actor,cmd));
 CREATE TABLE IF NOT EXISTS sessions(actor INTEGER PRIMARY KEY,token TEXT UNIQUE);`)
let sessions = new Map()
for (let i = 0; i < 2; i++) {
  db.prepare('INSERT OR IGNORE INTO sessions VALUES(?,?)').run(i, crypto.randomBytes(32).toString('hex'))
  sessions.set(db.prepare('SELECT token FROM sessions WHERE actor=?').get(i).token, i)
}
let saved = db.prepare('SELECT * FROM realm WHERE id=1').get()
let w = saved ? JSON.parse(saved.body) : newWorld(Date.now()),
  seq = saved?.seq || 0
migrate(w)
if(saved&&!valid(w))throw Error('SAVE')
if (!saved) {
  const second = w.bots[0]
  w.human = second.human = true
  second.next = Number.MAX_SAFE_INTEGER
  second.region.clan = -1
  second.region.shield = w.region.shield
}
const sockets = new WebSocketServer({ noServer: true, maxPayload: 256, perMessageDeflate: false })
function snapshot(id) {
  let all = governors(w),
    me = all[id],
    other = all[1 - id],
    perm = (n) => (id && n === 0 ? 1 : id && n === 1 ? 0 : n)
  let cup = {
    ...w.cup,
    entries: w.cup.entries.map(perm),
    attempts: w.cup.attempts.map(perm),
    owner: perm(w.cup.owner),
    winner: perm(w.cup.winner),
    totals: w.cup.totals.map((_, i) => w.cup.totals[perm(i)]),
    lastDispatch:w.cup.lastDispatch.map((_,i)=>w.cup.lastDispatch[perm(i)]),
    events:w.cup.events.map(e=>({...e,actor:perm(e.actor),other:perm(e.other)})),
  }
  let bots = [other, ...all.slice(2)].map((b) => {
    let { clan, wins, shield, peace } = b.region
    return {
      base: b.base,
      publicPower: power(b),
      lordXP:b.lordXP,
      royalRole:b.royalRole,
      human: b.human,
      region: { clan, wins, shield, peace },
      levels: [b.levels[0]],
      estates: {
        lands: b.estates.lands,
        treaty: b.estates.treaty?.until > w.t ? { until: b.estates.treaty.until } : null,
        requests: clan >= 0 && me.region.clan === clan ? b.estates.requests : [],
      },
      jobs: b.jobs
        .filter((j) => j.p && String(j.p) === String(me.base))
        .map((j) => ({
          id: j.id,
          kind: j.kind,
          action: j.action,
          p: j.p,
          start: j.start,
          end: j.end,
          route: j.route,
          frac: j.frac,
          ...(j.action==='raid'&&j.kind==='out'?{beaconIntel:beaconIntel(me,b,j)}:{}),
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
      imperialHistory:w.imperialHistory.map(h=>({...h,winner:perm(h.winner),entries:h.entries.map(perm),totals:h.totals.map((_,i)=>h.totals[perm(i)])})),
      court:{...w.court,holders:w.court.holders.map(perm),influence:w.court.influence.map((_,i)=>w.court.influence[perm(i)])},
      cityName: id ? 'Altamar' : 'Valedouro',
      region: { ...me.region, points: w.region.points },
      used: w.used,
    },
    seq,
    ownerEligible:id===0,
  }
}
function notify() {
  for (let socket of sockets.clients)
    if (socket.authenticated && socket.readyState === 1) socket.send(JSON.stringify({ seq }))
}
const allowed = new Set(
  'build relocate train tech heal collect cancel boost recall march fav skip reward pending aid signup gear talent repair join support give help tax fortify supply pact useItem dailyItem claimDaily claimWeekly claimLord royalAppoint capitalWithdraw formation allianceBuy admin'.split(
    ' ',
  ),
)
function transact(id, c, privileged=false) {
  const before = w,
    oldSeq = seq
  let r
  if(c?.type==='admin'&&!privileged)return {error:'FORBIDDEN'}
  db.exec('BEGIN IMMEDIATE')
  try {
    w = structuredClone(w)
    simulate(w, Date.now())
    if (c) {
      const key = JSON.stringify(c),
        old = db.prepare('SELECT * FROM receipts WHERE actor=? AND cmd=?').get(id, c.commandId)
      if (old) r = old.body === key ? JSON.parse(old.reply) : { error: 'REUSED_ID' }
      else {
        let candidate = structuredClone(w),
          actor = governors(candidate)[id],
          n = actor.ledger.length,
          m = actor.mail.length
        r = { version: actor.v, t: w.t }
        try {
          if (c.type === 'march' && c.payload?.action === 'assist') throw Error('INVALID')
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
          else act(actor, c.type, c.payload, candidate)
          if(!valid(candidate))throw Error('SAVE')
          r.version = actor.v
          r.changes = actor.ledger.slice(n)
          r.events = actor.mail.slice(0, actor.mail.length - m)
          w = candidate
        } catch (e) {
          r={version:governors(w)[id].v,t:w.t,error:/^[A-Z_]+$/.test(e.message)?e.message:'INVALID'}
        }
        db.prepare('INSERT INTO receipts VALUES(?,?,?,?)').run(id, c.commandId, key, JSON.stringify(r))
      }
    }
    for(const b of governors(w))compactHistory(b)
    if(!valid(w))throw Error('SAVE')
    let changed = !saved || governors(w).some((b, i) => b.v !== governors(before)[i].v)
    if (changed) seq++
    db.prepare('INSERT OR REPLACE INTO realm VALUES(1,?,?)').run(seq, JSON.stringify(w))
    db.exec('COMMIT')
    saved = true
    if (changed) notify()
    return r
  } catch (e) {
    db.exec('ROLLBACK')
    w = before
    seq = oldSeq
    throw e
  }
}
const hits = new Map(), ownerSessions=new Map(), ownerAttempts=new Map()
function hasOwner(id,token){
  if(id!==0||typeof token!=='string')return false
  let until=ownerSessions.get(token)||0
  if(until<=Date.now()){ownerSessions.delete(token);return false}
  return true
}
function ownerLogin(id,key){
  if(id!==0||typeof key!=='string'||key.length>128)return null
  const now=Date.now(), attempts=(ownerAttempts.get(id)||[]).filter(t=>now-t<60000)
  if(attempts.length>=5)return null
  const actual=crypto.createHash('sha256').update('coroas-owner-v1:'+key.trim()).digest()
  if(!crypto.timingSafeEqual(actual,Buffer.from(ownerVerifier,'hex'))){attempts.push(now);ownerAttempts.set(id,attempts);return null}
  ownerAttempts.delete(id)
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
  if (req.url === '/' && req.method === 'GET') return send(200, html, 'text/html')
  if (req.url === '/favicon.ico') return send(204, '')
  let id = sessions.get(req.headers.authorization?.startsWith('Bearer ')?req.headers.authorization.slice(7):'')
  if (id === undefined) return send(401, {})
  let times = (hits.get(id) || []).filter((t) => Date.now() - t < 1000)
  if (times.length >= 20) return send(429, {})
  times.push(Date.now())
  hits.set(id, times)
  try {
    const privileged=hasOwner(id,req.headers['x-owner-session'])
    if(req.url==='/admin/login' && req.method==='POST'){
      if(id!==0)return send(403,{error:'FORBIDDEN'})
      const data=await reqJson(req),session=ownerLogin(id,data?.key)
      return session?send(200,session):send(403,{error:'FORBIDDEN'})
    }
    if(req.url==='/admin/logout'&&req.method==='POST'){
      if(privileged)ownerSessions.delete(req.headers['x-owner-session'])
      return send(200,{ok:true})
    }
    if(req.url==='/admin/overview'&&req.method==='GET'){
      if(!privileged)return send(403,{error:'FORBIDDEN'})
      transact()
      return send(200,adminOverview(w,true))
    }
    if (req.url === '/state' && req.method === 'GET') return send(200, snapshot(id))
    if (req.url.startsWith('/receipt/') && req.method === 'GET') {
      const found = db
        .prepare('SELECT reply,body FROM receipts WHERE actor=? AND cmd=?')
        .get(id, req.url.slice(9))
      if(found&&JSON.parse(found.body).type==='admin'&&!privileged)return send(403,{error:'FORBIDDEN'})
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
      const r = transact(id,c,hasOwner(id,req.headers['x-owner-session']))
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
      if (!sessions.has(String(data))) return ws.terminate()
      ws.authenticated = true
      ws.send(JSON.stringify({ seq }))
    })
  })
})
transact()
const tick=setInterval(()=>{try{transact()}catch(e){console.error('SAVE',e.message)}},1000)
server.listen(port, '127.0.0.1', () => {
  for (let [token, id] of sessions)
    console.log((id ? 'Altamar' : 'Valedouro') + ' ' + origin + '/#' + token)
})
process.on('SIGTERM', () => {
  clearInterval(tick)
  db.close()
  process.exit(0)
})

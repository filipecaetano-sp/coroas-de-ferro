'use strict'
// Quem é a pessoa: confere o token de acesso do Supabase Auth. A assinatura é verificada aqui, com as chaves públicas do projeto.
// Se o projeto ainda assina com segredo compartilhado (HS256), o segredo NÃO vem para cá: pergunta-se ao próprio Supabase.
const crypto = require('node:crypto')
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
const ALGORITMOS = {
  ES256: (chave, dados, ass) => crypto.verify('sha256', dados, { key: chave, dsaEncoding: 'ieee-p1363' }, ass),
  RS256: (chave, dados, ass) => crypto.verify('sha256', dados, chave, ass),
  EdDSA: (chave, dados, ass) => crypto.verify(null, dados, chave, ass),
}
const TIPO = { ES256: 'EC', RS256: 'RSA', EdDSA: 'OKP' }
module.exports = function identidade({ supabase, chavePublica }, { buscar = fetch, agora = Date.now } = {}) {
  const emissor = supabase + '/auth/v1', TTL = 600000, ESPERA = 30000
  let chaves = new Map(), lidasEm = -Infinity, tentadaEm = -Infinity, emCurso = null
  async function carregar() {
    tentadaEm = agora()
    const r = await buscar(emissor + '/.well-known/jwks.json', { signal: AbortSignal.timeout(5000) })
    if (!r.ok) throw Error('JWKS ' + r.status)
    const novas = new Map()
    for (const k of (await r.json()).keys || []) {
      if (typeof k.kid !== 'string' || !ALGORITMOS[k.alg] || TIPO[k.alg] !== k.kty || (k.use && k.use !== 'sig')) continue
      try { novas.set(k.kid, { alg: k.alg, chave: crypto.createPublicKey({ key: k, format: 'jwk' }) }) } catch {}
    }
    chaves = novas; lidasEm = agora()
  }
  const recarregar = () => (emCurso ??= carregar().finally(() => (emCurso = null)))
  async function chaveDe(kid) {
    const velha = agora() - lidasEm > TTL
    // Chave desconhecida força nova leitura, mas no máximo uma a cada meio minuto: token inventado não vira ataque ao Supabase.
    if ((velha || !chaves.has(kid)) && agora() - tentadaEm > (chaves.size ? ESPERA : 2000)) await recarregar().catch((e) => { if (!chaves.size) throw Object.assign(e, { indisponivel: true }) })
    else if (emCurso) await emCurso.catch(() => {})
    return chaves.get(kid)
  }
  const confirmados = new Map()
  async function perguntar(token, corpo) {
    const id = crypto.createHash('sha256').update(token).digest('base64url'), ate = confirmados.get(id)
    if (ate > agora()) return true
    if (!chavePublica) return false
    const r = await buscar(emissor + '/user', { headers: { apikey: chavePublica, Authorization: 'Bearer ' + token }, signal: AbortSignal.timeout(5000) })
      .catch((e) => { throw Object.assign(e, { indisponivel: true }) })
    if (!r.ok || (await r.json()).id !== corpo.sub) return false
    if (confirmados.size > 5000) confirmados.clear()
    confirmados.set(id, Math.min(corpo.exp * 1000, agora() + 120000))
    return true
  }
  const ler = (parte) => JSON.parse(Buffer.from(parte, 'base64url').toString('utf8'))
  // Devolve {conta, sessao, ate, entrouEm} ou null. Lança {indisponivel:true} quando não dá para saber.
  async function conferir(token) {
    if (typeof token !== 'string' || token.length > 6000) return null
    const partes = token.split('.')
    if (partes.length !== 3) return null
    let topo, corpo
    try { topo = ler(partes[0]); corpo = ler(partes[1]) } catch { return null }
    if (!topo || !corpo || typeof topo !== 'object' || typeof corpo !== 'object') return null
    const s = agora() / 1000
    if (corpo.iss !== emissor || !(corpo.aud === 'authenticated' || Array.isArray(corpo.aud) && corpo.aud.includes('authenticated')) || corpo.role !== 'authenticated' || corpo.is_anonymous === true ||
      !UUID.test(corpo.sub) || !UUID.test(corpo.session_id) || !(corpo.exp > s - 5) || !(corpo.exp < s + 90000) || corpo.nbf > s + 60 || corpo.iat > s + 60) return null
    if (Object.hasOwn(ALGORITMOS, topo.alg)) {
      const k = typeof topo.kid === 'string' ? await chaveDe(topo.kid) : null
      if (!k || k.alg !== topo.alg || !ALGORITMOS[topo.alg](k.chave, Buffer.from(partes[0] + '.' + partes[1]), Buffer.from(partes[2], 'base64url'))) return null
    } else if (topo.alg !== 'HS256' || !await perguntar(token, corpo)) return null
    const entradas = (Array.isArray(corpo.amr) ? corpo.amr : []).map((x) => Number(x?.timestamp)).filter(Number.isFinite)
    return { conta: corpo.sub, sessao: corpo.session_id, ate: corpo.exp * 1000, entrouEm: entradas.length ? Math.max(...entradas) * 1000 : 0 }
  }
  return { conferir }
}

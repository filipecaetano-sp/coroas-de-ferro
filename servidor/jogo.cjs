'use strict'
// Entrega do jogo no navegador, a partir dos arquivos montados do repositório. O aplicativo Android já leva a página consigo.
const fs = require('node:fs'), path = require('node:path'), zlib = require('node:zlib'), crypto = require('node:crypto')
module.exports = function jogo(raiz = path.join(__dirname, '..')) {
  const arquivos = new Map()
  const guarda = (rota, arquivo, tipo) => {
    const bytes = fs.readFileSync(arquivo), gz = zlib.gzipSync(bytes, { level: 6 })
    arquivos.set(rota, { tipo, bytes, gz: gz.length < bytes.length * .95 ? gz : null, etag: '"' + crypto.createHash('sha256').update(bytes).digest('base64url').slice(0, 22) + '"' })
  }
  guarda('/', path.join(raiz, 'Coroas-de-Ferro.html'), 'text/html; charset=utf-8')
  for (const f of fs.readdirSync(path.join(raiz, 'pacote'))) if (/^arte-[\w-]+\.js$/.test(f)) guarda('/pacote/' + f, path.join(raiz, 'pacote', f), 'text/javascript; charset=utf-8')
  return (req, res) => {
    const a = arquivos.get(new URL(req.url, 'http://x').pathname)
    if (!a || (req.method !== 'GET' && req.method !== 'HEAD')) return false
    const topo = { 'Content-Type': a.tipo, 'Cache-Control': 'no-cache', ETag: a.etag, Vary: 'Accept-Encoding', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer' }
    if (req.headers['if-none-match'] === a.etag) { res.writeHead(304, topo); res.end(); return true }
    const gz = a.gz && /\bgzip\b/.test(req.headers['accept-encoding'] || ''), corpo = gz ? a.gz : a.bytes
    res.writeHead(200, { ...topo, 'Content-Length': corpo.length, ...(gz ? { 'Content-Encoding': 'gzip' } : {}) })
    res.end(req.method === 'HEAD' ? undefined : corpo)
    return true
  }
}

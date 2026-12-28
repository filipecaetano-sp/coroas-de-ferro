'use strict'
// Carga sintética: N contas consultando e dando ordens num só reino. Mede esta máquina, não promete capacidade em outra.
// Uso: node servidor/testes/carga.cjs [contas=60] [segundos=20]. Servidor em processo separado dos clientes.
// CARGA_CGROUP=arquivo1:arquivo2 põe o servidor em grupos do Linux já criados, para imitar uma máquina pequena (cgroup.procs de cpu e de memória).
const { fork } = require('node:child_process'), B = require('./base.cjs')
const N = Number(process.argv[2] || 60), S = Number(process.argv[3] || 20)
if (process.env.CARGA_FILHO) {
  for (const f of (process.env.CARGA_CGROUP || '').split(':').filter(Boolean)) require('node:fs').writeFileSync(f, String(process.pid))
  const cfg = JSON.parse(process.env.CARGA_FILHO)
  require('../principal.cjs')(B.ambiente(cfg.banco, cfg.emissor, { VAGAS: String(Math.max(60, N)) })).then((s) => {
    process.send({ porta: s.porta })
    let cpu = process.cpuUsage()
    process.on('message', (m) => { if (m === 'zera') cpu = process.cpuUsage(); if (m === 'mede') { const c = process.cpuUsage(cpu); process.send({ medidas: s.mundo.medidas, cpuMs: (c.user + c.system) / 1000, rss: process.memoryUsage().rss, situacao: s.mundo.situacao() }) } if (m === 'fim') s.parar().then(() => process.exit(0)) })
  })
} else (async () => {
  const banco = await B.novoBanco(), emissor = await B.novoEmissor(banco.dono)
  const filho = fork(__filename, process.argv.slice(2), { env: { ...process.env, CARGA_FILHO: JSON.stringify({ banco: { url: banco.url }, emissor: { url: emissor.url } }) }, stdio: ['ignore', 'ignore', 'inherit', 'ipc'], execArgv: ['--no-warnings'] })
  const diz = () => new Promise((r) => filho.once('message', r)), { porta } = await diz(), tempos = { estado: [], ordem: [] }, erros = {}
  let bytes = 0
  const mede = async (tipo, f) => { const t = performance.now(), r = await f(); tempos[tipo].push(performance.now() - t); bytes += r.tamanho; if (r.status !== 200) erros[r.status] = (erros[r.status] || 0) + 1; return r }
  try {
    const t0 = performance.now(), contas = []
    for (let i = 0; i < N; i += 10) contas.push(...await Promise.all(Array.from({ length: Math.min(10, N - i) }, async () => { const p = await emissor.pessoa(), c = B.cliente(porta, p.token); await c.entrar(); await c.estado(); c.ws = c.ouvir(); return c })))
    const entrada = performance.now() - t0; filho.send('zera'); const fim = Date.now() + S * 1000
    let trocas = 0
    await Promise.all(contas.map(async (c, i) => {
      await B.espera(Math.random() * 2000)
      for (let k = 0; Date.now() < fim; k++) {
        await mede('estado', () => c.estado())
        const p = c.s.base, o = k % 3 === 0 ? ['build', { i: 1 + (k + i) % 6 }] : k % 3 === 1 ? ['fav', { p: [1 + k % 300, 1 + i] }] : ['march', { p: [p[0] + 3 + k % 5, p[1] + 2 + i % 5], a: [20, 0, 0, 0], action: 'gather' }]
        const r = await mede('ordem', () => c.pede('/command', c.ordem(...o))); if (!r.d.r?.error) trocas++
        await B.espera(1500 + Math.random() * 1000)
      }
    }))
    const m = diz(); filho.send('mede'); const x = await m, q = (l, p) => { const o = l.sort((a, b) => a - b); return o.length ? +o[Math.floor((o.length - 1) * p)].toFixed(1) : null }
    const tam = (await banco.dono.query('select pg_total_relation_size(\'jogo.entidades\') e, pg_database_size(current_database()) d')).rows[0]
    console.log(JSON.stringify({ contas: N, segundos: S, entradaMs: Math.round(entrada), pedidosPorSegundo: +((tempos.estado.length + tempos.ordem.length) / S).toFixed(1), ordensAceitas: trocas, estadoMs: { p50: q(tempos.estado, .5), p95: q(tempos.estado, .95), max: q(tempos.estado, 1) }, ordemMs: { p50: q(tempos.ordem, .5), p95: q(tempos.ordem, .95), max: q(tempos.ordem, 1) },
      bytesPorPedido: Math.round(bytes / (tempos.estado.length + tempos.ordem.length)), cpuServidor: (x.cpuMs / S / 10).toFixed(0) + '% de um núcleo', memoriaMb: Math.round(x.rss / 1048576), maiorLote: x.medidas.maiorLote, erros, bancoMb: Math.round(tam.d / 1048576), situacao: x.situacao }))
    for (const c of contas) c.ws.ws.close()
  } finally { filho.send('fim'); await new Promise((r) => filho.once('exit', r)); emissor.fechar(); await banco.largar() }
})().catch((e) => { console.error(e); process.exit(1) })

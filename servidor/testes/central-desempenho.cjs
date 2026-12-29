'use strict'
// Mede a Central Administrativa: tempo de abertura, quadros por segundo, tarefas longas, pedidos, trocas de HTML e memória, com cidade
// cheia, 40 jogadores e 400 relatos. Não aprova nem reprova: serve para comparar versões na mesma máquina, uma de cada vez.
// Uso: node servidor/testes/central-desempenho.cjs <freio da CPU, ex. 6> <pagina.html> [outra.html ...]     PERFIL=1 lista as funções mais caras; SO_CIDADE=1 mede só a cidade.
const path = require('node:path'), fs = require('node:fs'), { chromium } = require('playwright')
const B = require('./base.cjs'), core = require('../motor.cjs'), iniciar = require('../principal.cjs')
process.removeAllListeners('warning'); process.on('warning', () => {})
for (const f of [process.stdout, process.stderr]) { const w = f.write.bind(f); f.write = (x, ...r) => /^\{"em"/.test(x) ? true : w(x, ...r) }
const freio = Number(process.argv[2] || 6), ms = Number(process.env.JANELA || 2500)
;(async () => {
  const banco = await B.novoBanco(), em = await B.novoEmissor(banco.dono), s = await iniciar(B.ambiente({ url: banco.url }, em), { central: { esperaMs: 0, presencaMs: 100, resumoMs: 0, diagnosticoMs: 0, relogioMs: 400 } })
  try {
    await s.mundo.rodar()
    const eu = await em.pessoa(), c = B.cliente(s.porta, eu.token); await c.entrar(); await c.estado(); await banco.dono.query('insert into jogo.papeis values($1,$2)', [eu.id, 'administrador'])
    for (let i = 0; i < 40; i++) { const x = await em.pessoa(), k = B.cliente(s.porta, x.token); await k.entrar() }
    const g = core.governors(s.mundo.mundo()).filter((x) => x.human)
    g.forEach((x, i) => { x.story = { ...x.story, tutorial: 'concluido', prologo: true, premio: true, semGuia: true }; x.perfil.nome = i ? 'Pessoa ' + i : 'Regente'; x.perfil.registro = 'feito' })
    g[0].levels = g[0].levels.map((n, i) => (i === 0 ? 25 : 18)); core.ensureLayout?.(g[0])
    const cats = core.RELATO.categorias.map((x) => x.id), frases = ['A bandeira da torre aparece cortada quando chove', 'O jogo trava ao abrir o mapa', 'Perdi a conexão no meio da marcha', 'Seria bom ordenar as tropas por poder']
    await banco.dono.query(`insert into jogo.feedbacks(reino,conta,vaga,cid,protocolo,categoria,texto,estrelas,versao,castelo,tela,sistema,conexao,prioridade)
      select (select id from jogo.reinos),$1,0,'medida-'||i,'CF-'||lpad(i::text,8,'0'),($2::text[])[1+i%8],($3::text[])[1+i%4]||' '||i,1+i%5,84,5,'cidade','Android 14','ligada',i%4 from generate_series(1,400) i`, [eu.id, cats, frases])
    const nav = await chromium.launch({ args: ['--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests', '--js-flags=--expose-gc'] })
    for (const arq of process.argv.slice(3)) {
      let html = fs.readFileSync(arq, 'utf8'); if (html.length < 2e7) html = require('../../pacote.cjs').unir(html, path.dirname(path.resolve(arq)))
      const ctx = await nav.newContext({ viewport: { width: 393, height: 851 }, hasTouch: true, deviceScaleFactor: 2.75 }), p = await ctx.newPage(); let pedidos = 0
      p.on('request', (r) => { if (r.url().includes(':' + s.porta)) pedidos++ }); p.on('pageerror', (e) => console.log('ERRO', e.message))
      await p.route('https://game.invalid/**', (r) => r.request().url().includes('index.html') ? r.fulfill({ contentType: 'text/html', body: html }) : r.fulfill({ status: 204 }))
      await p.addInitScript(([sup, porta, sessao]) => {
        window.coroasOnline = { supabase: sup, local: true }; localStorage.coroasModo = 'online'; localStorage.graphics = 'medium'; localStorage.coroasReino = JSON.stringify({ id: 'reino-teste', nome: 'Reino de Valedouro', url: 'http://127.0.0.1:' + porta, teste: true }); if (!localStorage.__cofre) localStorage.__cofre = JSON.stringify({ sessao })
        window.Android = { save() {}, salvar() {}, reabrir() {}, cofreLer: () => localStorage.__cofre || '', cofreGravar(t) { localStorage.__cofre = t }, abrirEntrada: () => true, retornoEntrada: () => '' }
      }, [em.url, s.porta, { conta: eu.id, email: 'x@exemplo.invalid', via: 'google', acesso: eu.token, renova: 'r', vence: Date.now() + 3500000, em: Date.now() }])
      await p.goto('https://game.invalid/index.html'); await p.waitForFunction(() => typeof gateway !== 'undefined' && gateway.ready && s && !document.querySelector('#loading') && sceneFrames > 0 && gateway.administrador(), null, { timeout: 60000 })
      await p.evaluate(() => { reino.meu && (reino.meu.convidado = true); if (typeof conviteTick === 'function') conviteTick = () => {}; const x = document.querySelector('.recado'); if (x) x.remove() }); await p.waitForTimeout(3000)
      const cdp = await ctx.newCDPSession(p); await cdp.send('Performance.enable'); const met = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]))
      const heap = async () => { await cdp.send('HeapProfiler.collectGarbage'); return Math.round((await met()).JSHeapUsedSize / 1048576) }, m0 = await heap()
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: freio })
      if (process.env.PERFIL) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 }) }
      const mede = async (nome, fazer, dur = ms) => {
        const q = pedidos, a = await met(); if (process.env.PERFIL) await cdp.send('Profiler.start')
        const r = await p.evaluate(async ([f, dur]) => {
          const L = []; const ob = new PerformanceObserver((l) => { for (const e of l.getEntries()) L.push(e.duration) }); ob.observe({ entryTypes: ['longtask'] })
          let trocas = 0; const mo = new MutationObserver((l) => { trocas += l.length }); mo.observe(document.body, { childList: true, subtree: true })
          let n = 0, ult = performance.now(), vivo = true, pior = 0; const d = []; const quadro = () => { const t = performance.now(); d.push(t - ult); ult = t; n++; if (vivo) requestAnimationFrame(quadro) }; requestAnimationFrame(quadro)
          const c0 = sceneFrames, t0 = performance.now(), dados = f ? await (0, eval)('(' + f + ')')() : null, feito = performance.now() - t0
          while (performance.now() - t0 < dur) await new Promise((r) => setTimeout(r, 50))
          vivo = false; const t = (performance.now() - t0) / 1000; ob.disconnect(); mo.disconnect(); d.sort((x, y) => x - y)
          return { fps: +(n / t).toFixed(1), p95ms: Math.round(d[Math.floor(d.length * .95)]), piorQuadro: Math.round(d.at(-1)), longas: L.length, longasMs: Math.round(L.reduce((x, y) => x + y, 0)), cenas: sceneFrames - c0, trocas, ms: Math.round(feito), ...dados }
        }, [fazer && fazer.toString(), dur])
        const b = await met(), pc = (k) => Math.round((b[k] - a[k]) / (b.Timestamp - a.Timestamp) * 100); console.log(' ', nome.padEnd(22), JSON.stringify({ ...r, ocupado: pc('TaskDuration') + '%', script: pc('ScriptDuration') + '%', estilo: pc('RecalcStyleDuration') + '%', layout: pc('LayoutDuration') + '%', nos: b.Nodes, pedidos: pedidos - q }))
        if (process.env.PERFIL) { const { profile: f } = await cdp.send('Profiler.stop'), por = new Map(), dt = f.timeDeltas; f.samples.forEach((id, i) => por.set(id, (por.get(id) || 0) + dt[i])); const nome = new Map(); for (const n of f.nodes) { const k = n.callFrame.functionName || '(anônima ' + n.callFrame.lineNumber + ')'; nome.set(k, (nome.get(k) || 0) + (por.get(n.id) || 0) / 1000) } console.log('     ', [...nome].sort((x, y) => y[1] - x[1]).slice(0, 14).map(([k, v]) => k + ' ' + Math.round(v)).join(' · ')) }
      }
      const espera = (sel) => `async()=>{const t=performance.now();while(!(${sel})&&performance.now()-t<20000)await new Promise(r=>requestAnimationFrame(r))}`
      console.log(path.relative(process.cwd(), arq), '· processador ' + freio + 'x mais lento')
      if (process.env.SO_CIDADE) { for (let i = 1; i < 6; i++) await mede('cidade, trecho ' + i); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }); await ctx.close(); continue }
      await mede('cidade, sem painel')
      await mede('abrir a central', `async()=>{centralUI('geral');await (${espera("/Online/i.test((document.querySelector('#central')||document.querySelector('aside')).innerText)&&document.querySelector('.ce-grade,.ce-cartoes')")})()}`)
      await mede('parada, início')
      await mede('dez trocas de aba', async () => { for (let i = 0; i < 2; i++) for (const a of ['relatos', 'pessoas', 'saude', 'avisos', 'ajustes']) { centralIr(a); await new Promise((r) => setTimeout(r, 450)) } }, 5000)
      await mede('lista de 200, rolagem', async () => { centralIr('relatos'); await new Promise((r) => setTimeout(r, 900)); for (let i = 0; i < 9; i++) { await ceMaisRelatos(); await new Promise((r) => setTimeout(r, 60)) } const e = [...document.querySelectorAll(document.querySelector('#cePagina') ? '#cePagina' : 'aside,aside *')].filter((e) => e.scrollHeight > e.clientHeight + 200 && /auto|scroll/.test(getComputedStyle(e).overflowY)).sort((a, b) => b.scrollHeight - a.scrollHeight)[0]; for (let i = 0; i < 90; i++) { if (e) e.scrollTop += 90; await new Promise((r) => requestAnimationFrame(r)) } return { itens: document.querySelectorAll('.ce-relato').length } }, 4000)
      await mede('escrever 60 letras', async () => { centralIr('avisos'); await new Promise((r) => setTimeout(r, 900)); if (typeof ceAvisoAbre === 'function') { ceAvisoAbre(); await new Promise((r) => setTimeout(r, 100)) } const e = document.querySelector('#central textarea,aside textarea'); e.focus(); for (let i = 0; i < 60; i++) { e.value += 'a'; e.dispatchEvent(new Event('input', { bubbles: true })); await new Promise((r) => setTimeout(r, 30)) } return { ficou: e.value.length } }, 3500)
      await p.evaluate(() => { if (document.activeElement) document.activeElement.blur(); centralIr('saude') }); await p.waitForTimeout(1200)
      await mede('parada, saúde')
      const v = mede('teclado abre e fecha', null, 2500); await p.waitForTimeout(300); await p.setViewportSize({ width: 393, height: 520 }); await p.waitForTimeout(900); await p.setViewportSize({ width: 393, height: 851 }); await v
      await mede('fechar a central', async () => { closeAll() }); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }); console.log('  memória JS: antes', m0, 'MB · depois', await heap(), 'MB'); await ctx.close()
    }
    await nav.close()
  } finally { await s.parar(); em.fechar(); await banco.largar().catch(() => {}); setTimeout(() => process.exit(), 300).unref() }
})().catch((e) => { console.error(e.stack.slice(0, 1500)); process.exit(1) })

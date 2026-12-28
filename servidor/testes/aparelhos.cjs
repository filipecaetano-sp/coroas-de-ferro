'use strict'
// Aparelhos Android simulados em Chromium: ponte da casca, cofre e o navegador do sistema ao lado. Não substitui o aparelho real.
const assert = require('node:assert/strict'), path = require('node:path')
const { chromium } = require('playwright'), B = require('./base.cjs')
const fotos = process.env.CAPTURAS
module.exports = async function abrirAparelhos({ auth, html, cascaVelha = false }) {
    // A página é pública e os serviços do teste são locais: o Chromium separa as duas redes, o que não existe no uso real.
    const navegador = await chromium.launch({ args: ['--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests'] })
    const erros = [], aparelhos = []
    // Um aparelho: página própria, cofre próprio e o "navegador do sistema" ao lado.
    async function aparelho(nome) {
      let doAplicativo = false; const o = { barradas: 0 }
      const ctx = await navegador.newContext({ viewport: { width: 393, height: 851 } }), p = await ctx.newPage(), chrome = await (await navegador.newContext()).newPage()
      ctx.setDefaultTimeout(12000); chrome.setDefaultTimeout(6000)
      p.on('pageerror', (e) => erros.push(nome + ': ' + e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|WebSocket/.test(m.text())) erros.push(nome + ': ' + m.text()) })
      // Como o WebView: navegação partida da própria página passa pela casca, e a de 0.76.1 cancelava todas em silêncio. Aqui a página só
      // recomeça quando o aplicativo a carrega (abrir ou a ponte reabrir), o pior caso. O Chromium sozinho não mostrava o defeito.
      const abrir = () => { doAplicativo = true; return p.goto('https://game.invalid/index.html') }
      await p.exposeFunction('__reabrir', () => { setTimeout(() => abrir().catch(() => {}), 0) })
      // Mesma política de conteúdo que o Android entrega com a página; http só porque o laboratório é local.
      await p.route('https://game.invalid/**', (r) => { if (r.request().isNavigationRequest() && !doAplicativo) { o.barradas++; return r.abort('aborted') } if (r.request().isNavigationRequest()) doAplicativo = false; return r.request().url().includes('/index.html') ? r.fulfill({ contentType: 'text/html', headers: { 'Content-Security-Policy': "default-src 'self' 'unsafe-inline' data: blob:; connect-src 'self' data: blob: http://127.0.0.1:* ws://127.0.0.1:*; object-src 'none'; base-uri 'none'; form-action 'none'" }, body: html }) : r.fulfill({ status: 204 }) })
      await p.addInitScript(([supabase, velha]) => {
        window.coroasOnline = { supabase, local: true }
        window.Android = { save() {}, cofreLer: () => localStorage.__cofre || '', cofreGravar(t) { localStorage.__cofre = t }, abrirEntrada(u) { window.__aberto = u; return true }, retornoEntrada() { const u = sessionStorage.__volta || ''; delete sessionStorage.__volta; return u } }
        if (!velha) window.Android.reabrir = () => { window.__reabrir() }
      }, [auth.url, cascaVelha])
      Object.assign(o, { p, chrome, foto: (n) => fotos && p.screenshot({ path: path.join(fotos, n + '.png') }),
        abrir, titulo: (t) => p.locator('.en-quadro h1', { hasText: t }).waitFor({ timeout: 9000 }), clica: (n) => p.locator('[data-en="' + n + '"]').first().click(),
        // Volta do navegador: o endereço que o Android entregaria à atividade.
        async google(escolha = '#escolher') {
          await p.waitForFunction(() => window.__aberto); const u = await p.evaluate(() => { const x = window.__aberto; window.__aberto = null; return x })
          let volta = null; chrome.on('request', (r) => { if (r.url().startsWith('coroasdeferro:')) volta = r.url() })
          const alvo = await chrome.goto(u); assert.equal(alvo.status(), 200); chrome.on('response', (r) => { const l = r.headers().location; if (l?.startsWith('coroasdeferro:')) volta = l })
          await chrome.click(escolha).catch(() => {}); for (let i = 0; i < 60 && !volta; i++) await B.espera(50); assert(volta, 'o Auth devolve ao aplicativo'); return volta },
        volta: (u) => p.evaluate((x) => { sessionStorage.__volta = x; entradaRetorno() }, u),
        dentro: () => p.waitForFunction(() => typeof gateway !== 'undefined' && gateway.online && gateway.ready && s, null, { timeout: 15000 }),
        estado: (f) => p.evaluate(f),
        async fechar() { aparelhos.splice(aparelhos.findIndex((x) => x[1] === p), 1); await ctx.close(); await chrome.context().close() } })
      aparelhos.push([nome, p]); return o
    }
    return { navegador, erros, aparelhos, aparelho }
}

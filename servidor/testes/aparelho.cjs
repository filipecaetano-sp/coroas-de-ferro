'use strict'
// Um aparelho com o jogo montado, já dentro do reino de ensaio, para os testes da tela que usam conta de verdade (jogador ou equipe).
const assert = require('node:assert/strict'), path = require('node:path'), B = require('./base.cjs'), core = require('../motor.cjs')
// Toque direto: com várias telas abertas num navegador só, esperar cada animação parar levaria minutos.
const CLIQUE = (e) => { if (e.disabled) throw Error('botão desligado'); e.click() }
module.exports = ({ nav, em, s, banco, html, erros, fotos }) => {
  async function aparelho(nome, papel) {
    const pessoa = await em.pessoa(), c = B.cliente(s.porta, pessoa.token); await c.entrar(); await c.estado()
    if (papel) await banco.dono.query('insert into jogo.papeis values($1,$2)', [pessoa.id, papel])
    const g = core.governors(s.mundo.mundo()).filter((x) => x.human).at(-1); g.story = { ...g.story, tutorial: 'concluido', prologo: true, premio: true, semGuia: true }; g.perfil.nome = nome; g.perfil.registro = 'feito'
    const ctx = await nav.newContext({ viewport: { width: 393, height: 851 }, hasTouch: true, deviceScaleFactor: fotos ? 2 : 1 }), p = await ctx.newPage()
    p.on('pageerror', (e) => erros.push(nome + ' ' + e.message + ' ' + (e.stack || '').split('\n')[1]?.trim())); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load|WebSocket/.test(m.text())) erros.push(nome + ' ' + m.text().slice(0, 400)) })
    await p.route('https://game.invalid/**', (r) => r.request().url().includes('index.html') ? r.fulfill({ contentType: 'text/html', body: html }) : r.fulfill({ status: 204 }))
    await p.addInitScript(([sup, porta, sessao]) => {
      window.coroasOnline = { supabase: sup, local: true }; localStorage.coroasModo = 'online'; localStorage.coroasReino = JSON.stringify({ id: 'reino-teste', nome: 'Reino de Valedouro', url: 'http://127.0.0.1:' + porta, teste: true })
      if (!localStorage.__cofre) localStorage.__cofre = JSON.stringify({ sessao })
      // A central é uma tela própria, fora da folha dos menus.
      window.__texto = () => (document.querySelector('#central') || document.querySelector('aside')).innerText
      window.__salvos = []; window.Android = { save() {}, salvar(n, t) { window.__salvos.push([n, t]) }, reabrir() {}, cofreLer: () => localStorage.__cofre || '', cofreGravar(t) { localStorage.__cofre = t }, abrirEntrada: () => true, retornoEntrada: () => '' }
    }, [em.url, s.porta, { conta: pessoa.id, email: 'x@exemplo.invalid', via: 'google', acesso: pessoa.token, renova: 'r', vence: Date.now() + 3500000, em: Date.now() }])
    const x = { nome, p, c, id: pessoa.id, codigo: core.codigoGovernador(s.mundo.mundo().start, core.governors(s.mundo.mundo()).indexOf(g)), foto: (n) => fotos && p.screenshot({ path: path.join(fotos, n + '.png') }) }
    x.abrir = () => p.goto('https://game.invalid/index.html').then(() => p.waitForFunction(() => typeof gateway !== 'undefined' && gateway.ready && s && !document.querySelector('#loading') && reino.meu, null, { timeout: 60000 }))
    x.toca = (t, onde = ':is(aside,#central)') => p.locator(onde + ' button', { hasText: t }).first().evaluate(CLIQUE)
    x.le = async () => { await p.waitForFunction(() => !/Buscando/.test(__texto()) && !document.querySelector('.ce-espera')); const t = await p.evaluate(() => __texto()), ruim = /.{0,30}(undefined|NaN|\[object|Infinity|\bnull\b).{0,30}/.exec(t); assert(!ruim, String(ruim)); return t }
    x.aba = (nome) => p.locator('.ce-nav [aria-label="' + nome + '"]').evaluate(CLIQUE)
    x.sim = () => p.locator('.pergunta [data-sim]').evaluate(CLIQUE)
    x.avisado = (r) => p.waitForFunction((r) => new RegExp(r, 'i').test(document.querySelector('#notice').textContent), r.source || r)
    return x
  }
  return { aparelho }
}
module.exports.CLIQUE = CLIQUE

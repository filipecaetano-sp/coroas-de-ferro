'use strict'
// As telas do jogo montado, num Chromium, contra o servidor do reino: tudo o que mostra outro governante precisa abrir com o pouco
// que o servidor conta dele, e o que se toca precisa valer no servidor. Não substitui o aparelho real.
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs'), { chromium } = require('playwright')
const B = require('./base.cjs'), core = require('../motor.cjs'), iniciar = require('../principal.cjs')
process.removeAllListeners('warning'); process.on('warning', () => {})
const w0 = process.stdout.write.bind(process.stdout); process.stdout.write = (x, ...r) => /^\{"em"/.test(x) ? true : w0(x, ...r)
const passo = (t) => console.log('ok ·', t), raiz = path.join(__dirname, '../..'), fotos = process.env.CAPTURAS, { governors, sum } = core
let adianto = 0
;(async () => {
  const html = require('../../pacote.cjs').unir(fs.readFileSync(process.env.HTML || path.join(raiz, 'Coroas-de-Ferro.html'), 'utf8'), process.env.HTML ? path.dirname(path.resolve(process.env.HTML)) : raiz)
  const banco = await B.novoBanco(), em = await B.novoEmissor(banco.dono), s = await iniciar(B.ambiente({ url: banco.url }, em), { relogio: () => Date.now() + adianto })
  const nav = await chromium.launch({ args: ['--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests'] }), erros = [], G = () => governors(s.mundo.mundo())
  const avancar = async (min) => { for (let m = min; m > 0; m -= 30) { adianto += Math.min(m, 30) * 60000; await s.mundo.rodar() } }
  async function aparelho(nome) {
    const pessoa = await em.pessoa(), c = B.cliente(s.porta, pessoa.token); await c.entrar(); await c.estado()
    const ctx = await nav.newContext({ viewport: { width: 393, height: 851 }, hasTouch: true }), p = await ctx.newPage()
    p.on('pageerror', (e) => erros.push(nome + ' ' + e.message + ' ' + (e.stack || '').split('\n')[1]?.trim())); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load|WebSocket/.test(m.text())) erros.push(nome + ' ' + m.text().slice(0, 400)) })
    await p.route('https://game.invalid/**', (r) => r.request().url().includes('index.html') ? r.fulfill({ contentType: 'text/html', body: html }) : r.fulfill({ status: 204 }))
    await p.addInitScript(([sup, porta, sessao]) => {
      window.coroasOnline = { supabase: sup, local: true }; localStorage.coroasModo = 'online'; localStorage.coroasReino = JSON.stringify({ id: 'reino-teste', nome: 'Reino de Valedouro', url: 'http://127.0.0.1:' + porta, teste: false })
      if (!localStorage.__cofre) localStorage.__cofre = JSON.stringify({ sessao })
      window.Android = { save() {}, reabrir() {}, cofreLer: () => localStorage.__cofre || '', cofreGravar(t) { localStorage.__cofre = t }, abrirEntrada: () => true, retornoEntrada: () => '' }
    }, [em.url, s.porta, { conta: pessoa.id, email: 'x@exemplo.invalid', via: 'google', acesso: pessoa.token, renova: 'r', vence: Date.now() + 3500000, em: Date.now() }])
    return { nome, p, c, vaga: G().findIndex((g) => String(g.base) === String(c.s.base)), eu() { return G()[this.vaga] }, foto: (n) => fotos && p.screenshot({ path: path.join(fotos, n + '.png') }) }
  }
  // Abre uma tela pelo caminho que os botões usam e devolve o que a pessoa lê.
  const abre = async (x, codigo) => {
    await x.p.evaluate((c) => { closeAll(); window.__avisos = []; return (0, eval)(c) }, codigo); await x.p.waitForTimeout(80)
    const t = await x.p.evaluate(() => document.querySelector('aside').innerText); assert(t.length > 10, codigo + ' não abriu'); const ruim = /.{0,30}(undefined|NaN|\[object|Infinity|\bnull\b).{0,30}/.exec(t); assert(!ruim, codigo + ': ' + ruim); return t
  }
  try {
    const a = await aparelho('A'), b = await aparelho('B')
    for (const x of [a, b]) { const g = x.eu(); g.levels = g.levels.map(() => 12); g.levels[0] = 15; delete g.layout; core.ensureLayout(g); g.army = [3000, 1000, 500, 100]; g.r = g.r.map(() => 8e5); g.region.shield = 0; g.story.tutorial = 'concluido'; g.story.prologo = true; g.story.premio = g.story.pacote = g.vip.pacote = true; g.perfil.nome = 'Casa ' + x.nome + 'lva'; g.v++ }
    assert(core.valid(s.mundo.mundo()), 'bancada'); adianto += 1000; await s.mundo.rodar()
    await Promise.all([a, b].map((x) => x.p.goto('https://game.invalid/index.html'))); await Promise.all([a, b].map((x) => x.p.waitForFunction(() => typeof gateway !== 'undefined' && gateway.ready && s && !document.querySelector('#loading'), null, { timeout: 60000 })))
    await a.p.evaluate(() => { const o = toast; toast = (...x) => { (window.__avisos ??= []).push(String(x[0])); return o(...x) } })
    passo('duas contas entram com a cidade do servidor')
    // ---------- outros governantes ----------
    // 0.79: quem não está no mapa não tem cidade para abrir; os castelos de IA são postos pela administração.
    await s.mundo.castelosIa(null, { acao: 'criar', quantidade: 8, nivel: 5, nivelAte: 9 }, () => ({ acao: 'ensaio:ia', alvo: 'castelos' })); await a.p.waitForFunction(() => s.bots.filter((b) => b.ia).length === 8, null, { timeout: 60000 })
    const bases = await a.p.evaluate(() => s.bots.filter(noMapa).map((b) => ({ base: b.base, humana: !!b.human, neutra: b.seat < 0 })))
    for (const q of bases) { const t = await abre(a, 'target([' + q.base + '])'); assert.match(t, /Espionar/i, String(q.base)); assert.match(t, /Preparar invasão|sob proteção do reino|prote[cç]|Trégua|Tratado|reforço|Iniciante/i, t.replace(/\n+/g, ' | ')); assert.doesNotMatch(t, /\d{5,} h/); if (!q.humana && !q.neutra) assert.match(t, /Objetivo observado: \S/) }
    await a.foto('cidade-alheia'); for (let i = 1; i <= bases.length; i++) await abre(a, 'perfilUI(' + i + ')')
    passo(bases.length + ' cidades de outros governantes abrem no mapa e no perfil')
    for (const id of await a.p.evaluate(() => RANKINGS.map((r) => r.id).concat('aliancas'))) assert.match(await abre(a, "ranks('" + id + "')"), /Classificar por/i)
    await a.foto('classificacao'); passo('todas as classificações abrem com números')
    await abre(a, 'diplomacyUI()'); const pacto = a.p.locator('aside button', { hasText: 'Firmar com' }); assert(await pacto.count() > 0, 'há pacto a firmar'); await pacto.first().evaluate((x) => x.click()); await a.p.waitForFunction(() => s.estates.treaty?.until > s.t); assert(a.eu().estates.treaty?.until > 0); passo('pacto firmado pela Embaixada vale no servidor')
    // ---------- telas próprias ----------
    for (const d of 'missoes mochila registro correio vip hospital patio pesquisa alianca forja mapa caca loja vigor'.split(' ')) await a.p.evaluate((d) => { closeAll(); irPara(d) }, d).then(() => a.p.waitForTimeout(80))
    const ajustes = await abre(a, 'settings()'); assert.doesNotMatch(ajustes, /desenvolvedor/i, 'área do desenvolvedor não existe no reino online')
    await a.p.evaluate(() => { toggleIconLabels(); toggleIconLabels(); closeAll(); vistaDaCidade() })
    await a.p.evaluate(() => idadeUI()); for (const [k, v] of [['dia', '10'], ['mes', '10'], ['ano', '1990']]) await a.p.fill('[data-idade=' + k + ']', v); await a.p.evaluate(() => { window.__avisos = []; return idadeSalvar() })
    assert.equal(a.eu().perfil.privado.faixa, 'adulto'); assert.deepEqual(await a.p.evaluate(() => window.__avisos), ['Faixa de idade guardada']); passo('telas próprias, ajustes e faixa de idade')
    // ---------- guerra pela tela ----------
    const alvo = b.eu().base; await avancar(1); await abre(a, "dispatchUI('raid',[" + alvo + '])'); await a.p.evaluate(() => { const c = [...document.querySelectorAll('aside input')].find((x) => x.type === 'number' || x.type === 'range'); c.value = '1500'; c.dispatchEvent(new Event('input', { bubbles: true })); c.dispatchEvent(new Event('change', { bubbles: true })) })
    assert.equal(await a.p.evaluate((p) => cmd('march', { p, a: [1500, 0, 0, 0], action: 'raid', confirm: true }), alvo), true); assert(a.eu().jobs.some((j) => j.action === 'raid'))
    await b.p.waitForFunction(() => s.bots.some((q) => q.jobs?.some((j) => j.action === 'raid' && String(j.p) === String(s.base))), null, { timeout: 15000 }); await b.foto('ataque-a-caminho'); await avancar(240)
    for (const x of [a, b]) { await x.p.waitForFunction(() => s.mail.some((m) => m.action === 'raid'), null, { timeout: 15000 }); const i = await x.p.evaluate(() => s.mail.findIndex((m) => m.action === 'raid')); await abre(x, 'correioAbrir(' + i + ')').catch((e) => { if (!/não abriu/.test(e.message)) throw e }) }
    { const chaves = await a.p.evaluate(() => { markReport(s.mail[0]); buscaGuarda(); saveCam(); return Object.keys(localStorage).filter((k) => /^(coroasRead|coroasBusca|coroasMissoes|parcelCameraReino|coroasVip)/.test(k)) }), conta = await a.p.evaluate(() => onlineSessao.atual().conta)
      assert(chaves.length >= 3 && chaves.every((k) => k.includes(conta)), 'o que o aparelho lembra é de cada conta: ' + chaves) }
    passo('ataque entre duas pessoas: o alvo vê a marcha chegando e os dois recebem o relatório')
    // ---------- rede ruim ----------
    // As tropas acabaram de voltar: a tela precisa ter visto isso, ou o jogo pede para conferir antes de mandar.
    { await a.p.waitForFunction((v) => s.v >= v, a.eu().v, { timeout: 15000 }); const antes = a.eu().jobs.filter((j) => j.kind === 'trap').length; let cortes = 0; await a.p.route('**/command', async (r) => { if (cortes++ < 2) { await r.fetch().catch(() => {}); return r.abort() } return r.continue() })
      assert.equal(await a.p.evaluate(() => { window.__avisos = []; return cmd('trap', { n: 3 }) }), true, String(await a.p.evaluate(() => window.__avisos))); assert.equal(a.eu().jobs.filter((j) => j.kind === 'trap').length, antes + 1); assert.equal(a.eu().jobs.find((j) => j.kind === 'trap').n, 3); await a.p.unroute('**/command'); assert(cortes >= 3); passo('resposta perdida duas vezes: a ordem vale uma vez e a tela confirma') }
    { let n = 0; await a.p.route('**/command', (r) => { n++; return r.continue() }); const t0 = Date.now(), r = await a.p.evaluate(() => gateway.enviarComando({ commandId: newCommandId(), worldId: 'vale-01', expectedVersion: s.v, type: 'fav', payload: { p: [1, 1], x: 'x'.repeat(5000) } }).then((x) => x.r)); await a.p.unroute('**/command')
      assert.equal(r.error, 'INVALID'); assert.equal(n, 1); assert(Date.now() - t0 < 3000); assert.equal(await a.p.evaluate(() => gateway.ready), true); passo('pedido que o servidor não aceita ler: recusa na hora, sem repetir nem acusar queda de rede') }
    { await a.p.evaluate(() => { window.__avisos = []; const f = somOrdem; somOrdem = () => { somOrdem = f; throw Error('defeito de tela') } }); assert.equal(await a.p.evaluate(() => cmd('fav', { p: [5, 5] })), true); assert(a.eu().fav.some((p) => String(p) === '5,5')); assert(!(await a.p.evaluate(() => window.__avisos)).some((t) => /Sem resposta/.test(t))); assert.equal(erros.splice(0).filter((e) => !/defeito de tela/.test(e)).length, 0); passo('defeito ao redesenhar não vira aviso de queda depois de a ordem valer') }
    await B.espera(400); assert.deepEqual(erros, []); assert(sum(a.eu().r) > 0); console.log('telas online OK · Chromium, servidor e PostgreSQL de ensaio')
  } catch (e) { console.error(e.stack.split('\n').slice(0, 8).join('\n').slice(0, 2500)); if (erros.length) console.error('erros da página:', erros.slice(0, 6)); process.exitCode = 1 }
  finally { await nav.close(); await s.parar(); em.fechar(); await banco.largar().catch(() => {}); setTimeout(() => process.exit(), 500).unref() }
})()

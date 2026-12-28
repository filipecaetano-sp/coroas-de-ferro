'use strict'
// O jogo montado, num Chromium com a ponte do Android simulada, contra o Supabase Auth real e o servidor do reino.
// Precisa de GOTRUE e GOTRUE_MIGRACOES (ver auth.cjs), do HTML montado e do PostgreSQL de base.cjs. Imagens em $CAPTURAS.
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs')
const { chromium } = require('playwright'), A = require('./auth.cjs'), B = require('./base.cjs'), iniciar = require('../principal.cjs')
process.removeAllListeners('warning'); process.on('warning', () => {})
const w0 = process.stdout.write.bind(process.stdout); process.stdout.write = (x, ...r) => /^\{"em"/.test(x) ? true : w0(x, ...r)
const passo = (t) => console.log('ok ·', t), raiz = path.join(__dirname, '../..'), fotos = process.env.CAPTURAS
if (!A.disponivel) { console.log('PULADO: defina GOTRUE e GOTRUE_MIGRACOES'); process.exit(process.env.EXIGE_AUTH ? 1 : 0) }
;(async () => {
  const auth = await A.novoAuth(), html = require('../../pacote.cjs').unir(fs.readFileSync(path.join(raiz, 'Coroas-de-Ferro.html'), 'utf8'), raiz)
  let s = await iniciar(B.ambiente(auth.banco, auth)), navegador, falha
  const reabre = async (porta) => { s = await iniciar(B.ambiente(auth.banco, auth, { PORTA: String(porta) })) }
  A.reinos = [{ id: 'reino-teste', nome: 'Reino de Valedouro', url: 'http://127.0.0.1:' + s.porta, estado: 'aberto', ambiente: 'oficial', versao_minima: 0 }]
  try {
    // A página é pública e os serviços do teste são locais: o Chromium separa as duas redes, o que não existe no uso real.
    navegador = await chromium.launch({ args: ['--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests'] })
    const erros = [], aparelhos = []
    falha = async () => { console.error('erros da página:', erros); for (const [n, p] of aparelhos) { console.error(n, await p.evaluate(() => JSON.stringify({ entrada: document.querySelector('#entrada')?.innerText.slice(0, 300), modo: localStorage.coroasModo, reino: localStorage.coroasReino, ativo: onlineAtivo, pronto: gateway.ready, falhas: gateway.falhas })).catch((e) => e.message)); if (fotos) await p.screenshot({ path: path.join(fotos, 'falha-' + n + '.png') }).catch(() => {}) } }
    // Um aparelho: página própria, cofre próprio e o "navegador do sistema" ao lado.
    async function aparelho(nome) {
      const ctx = await navegador.newContext({ viewport: { width: 393, height: 851 } }), p = await ctx.newPage(), chrome = await (await navegador.newContext()).newPage()
      ctx.setDefaultTimeout(12000); chrome.setDefaultTimeout(6000)
      p.on('pageerror', (e) => erros.push(nome + ': ' + e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|WebSocket/.test(m.text())) erros.push(nome + ': ' + m.text()) })
      // Mesma política de conteúdo que o Android entrega com a página; http só porque o laboratório é local.
      await p.route('https://game.invalid/**', (r) => r.request().url().includes('/index.html') ? r.fulfill({ contentType: 'text/html', headers: { 'Content-Security-Policy': "default-src 'self' 'unsafe-inline' data: blob:; connect-src 'self' data: blob: http://127.0.0.1:* ws://127.0.0.1:*; object-src 'none'; base-uri 'none'; form-action 'none'" }, body: html }) : r.fulfill({ status: 204 }))
      await p.addInitScript((supabase) => {
        window.coroasOnline = { supabase, local: true }
        window.Android = { save() {}, cofreLer: () => localStorage.__cofre || '', cofreGravar(t) { localStorage.__cofre = t }, abrirEntrada(u) { window.__aberto = u; return true }, retornoEntrada() { const u = sessionStorage.__volta || ''; delete sessionStorage.__volta; return u } }
      }, auth.url)
      const o = { p, chrome, foto: (n) => fotos && p.screenshot({ path: path.join(fotos, n + '.png') }),
        abrir: () => p.goto('https://game.invalid/index.html'), titulo: (t) => p.locator('.en-quadro h1', { hasText: t }).waitFor({ timeout: 9000 }), clica: (n) => p.locator('[data-en="' + n + '"]').first().click(),
        // Volta do navegador: o endereço que o Android entregaria à atividade.
        async google(escolha = '#escolher') {
          await p.waitForFunction(() => window.__aberto); const u = await p.evaluate(() => { const x = window.__aberto; window.__aberto = null; return x })
          let volta = null; chrome.on('request', (r) => { if (r.url().startsWith('coroasdeferro:')) volta = r.url() })
          const alvo = await chrome.goto(u); assert.equal(alvo.status(), 200); chrome.on('response', (r) => { const l = r.headers().location; if (l?.startsWith('coroasdeferro:')) volta = l })
          await chrome.click(escolha).catch(() => {}); for (let i = 0; i < 60 && !volta; i++) await B.espera(50); assert(volta, 'o Auth devolve ao aplicativo'); return volta },
        volta: (u) => p.evaluate((x) => { sessionStorage.__volta = x; entradaRetorno() }, u),
        dentro: () => p.waitForFunction(() => typeof gateway !== 'undefined' && gateway.online && gateway.ready && s, null, { timeout: 15000 }),
        estado: (f) => p.evaluate(f),
        async fechar() { aparelhos.splice(aparelhos.findIndex((x) => x[1] === p), 1); await ctx.close(); await chrome.context().close() } }
      aparelhos.push([nome, p]); return o
    }
    const a = await aparelho('A')
    await a.abrir(); await a.titulo('Entrar no reino'); await a.foto('entrada')
    assert.equal(await a.estado(() => typeof s === 'undefined' || !s), true, 'nada abre antes da escolha')
    // ---------- Google ----------
    auth.pessoas.atual = 'um@exemplo.invalid'; await a.clica('google'); const cancelado = await a.google('#negar'); await a.volta(cancelado)
    await a.p.locator('.en-aviso', { hasText: /cancelou|concluir/ }).waitFor(); await a.titulo('Entrar no reino')
    for (const u of ['coroasdeferro://auth/callback?code=roubado-1234567', 'coroasdeferro://outro/callback?code=abcdefgh', 'https://mal.example/?code=abcdefgh', 'javascript:alert(1)']) { await a.volta(u); await a.p.locator('.en-aviso:not([hidden])').waitFor(); assert.equal(await a.estado(() => onlineSessao.atual()), null, u) }
    await a.clica('google'); const volta = await a.google(), outro = await aparelho('intruso'); await outro.abrir(); await outro.titulo('Entrar no reino'); await outro.clica('google'); await outro.volta(volta)
    await outro.p.locator('.en-aviso:not([hidden])').waitFor(); assert.doesNotMatch(await outro.p.locator('.en-aviso').innerText(), /Sem resposta/); assert.equal(await outro.estado(() => onlineSessao.atual()), null, 'código interceptado não serve em outro aparelho'); await outro.fechar()
    passo('entrada com provedor externo: cancelamento, endereços falsos e código de outro aparelho recusados')
    await a.clica('google'); await a.volta(await a.google()); await a.dentro()
    const um = await a.estado(() => ({ base: s.base, conta: onlineSessao.atual().conta, bots: s.bots.length, v: s.v })); assert.equal(um.bots, 13)
    await a.p.waitForFunction(() => !document.querySelector('#loading'), null, { timeout: 60000 }); await B.espera(700); await a.foto('primeira-abertura')
    assert(!/acesso|renova|eyJ/.test(await a.estado(() => JSON.stringify({ ...localStorage, __cofre: '' }))), 'token só no cofre')
    passo('conta nova pelo Google funda cidade em ' + um.base + ' e abre a criação do governante')
    // ---------- jogar ----------
    const ordem = (x, t, d) => x.p.evaluate(([t, d]) => cmd(t, d), [t, d])
    assert.equal(await ordem(a, 'perfil', { op: 'editar', nome: 'Isaura', faixa: 'adulto' }), true); const jogou = await a.estado(() => ({ nome: s.perfil.nome, v: s.v })); assert.equal(jogou.nome, 'Isaura'); assert(jogou.v > um.v)
    const t1 = await a.estado(() => s.t); await B.espera(2500); assert(await a.estado(() => s.t) > t1 + 1500, 'relógio anda entre sincronizações')
    // ---------- cadastro por e-mail ----------
    const b = await aparelho('B'); await b.abrir(); await b.titulo('Entrar no reino'); await b.clica('criar'); await b.titulo('Criar conta')
    await b.p.fill('[name=email]', 'dois@exemplo.invalid'); await b.p.fill('[name=senha]', 'senha-comprida-1'); await b.p.fill('[name=outra]', 'senha-diferente-1'); await b.p.click('form .en-ouro'); await b.p.locator('.en-aviso', { hasText: 'diferentes' }).waitFor()
    let n = auth.cartas.length; await b.p.fill('[name=outra]', 'senha-comprida-1'); await b.p.click('form .en-ouro'); await b.titulo('Confirme seu e-mail'); await b.foto('codigo'); let carta = await auth.carta(n); assert.match(carta.codigo, /^\d{8}$/)
    await b.p.fill('[name=codigo]', '00000000'); await b.p.click('form .en-ouro'); await b.p.locator('.en-aviso', { hasText: 'Código errado' }).waitFor()
    await b.p.click('[data-en=inicio]'); await b.clica('email'); await b.p.fill('[name=email]', 'dois@exemplo.invalid'); await b.p.fill('[name=senha]', 'senha-comprida-1'); await b.p.click('form .en-ouro'); await b.titulo('Confirme seu e-mail')
    await b.p.fill('[name=codigo]', carta.codigo); await b.p.click('form .en-ouro'); await b.dentro(); assert.notDeepEqual(await b.estado(() => s.base), um.base)
    passo('cadastro por e-mail: senha conferida, código errado recusado, entrada só depois de confirmar')
    // ---------- dois jogadores se veem ----------
    await a.p.waitForFunction(() => s.bots.length === 14, null, { timeout: 15000 }); const vista = await b.estado(() => s.bots.filter((x) => x.human).map((x) => x.publico.nome)); assert.deepEqual(vista, ['Isaura'])
    for (const x of [a, b]) await x.p.evaluate(() => { document.querySelector('#registro')?.remove(); closeAll(); switchMap(1) })
    const casaB = await b.estado(() => s.base); await a.p.evaluate((q) => { cams[1] = [...project(q), 1] }, casaB); await B.espera(1500); await a.foto('mapa-vizinho'); assert.equal(await a.estado(() => gateway.regiaoVista === gateway.regiao()), true, 'região acompanha a câmera')
    assert(await a.estado((() => governors(s).some((g, i) => i && g.human && lordOf(g))))); passo('dois jogadores no mesmo mundo, com nome público e região sincronizada')
    // ---------- conversa ----------
    await ordem(b, 'perfil', { op: 'editar', nome: 'Berengar', faixa: 'adulto' }); const fala = await b.p.evaluate(() => socialTransporte.enviar('global', { texto: 'Salve, vizinha', cid: 'c1' })); assert.equal(fala.id, 1, JSON.stringify(fala))
    assert.equal((await a.p.evaluate(() => socialTransporte.ler('global', 0))).msgs[0].texto, 'Salve, vizinha'); passo('conversa do reino entre dois aparelhos')
    // ---------- queda do servidor ----------
    const porta = s.porta; await s.parar(); await a.p.locator('.en-quadro h1', { hasText: 'Sem contato' }).waitFor({ timeout: 30000 }); await a.foto('sem-contato')
    // hospedagem gratuita voltando do sono: responde "acordando" até o mundo estar em dia
    const sono = require('node:http').createServer((q, r) => { r.writeHead(q.method === 'OPTIONS' ? 204 : 503, { 'Access-Control-Allow-Origin': q.headers.origin || '*', 'Access-Control-Allow-Headers': 'authorization, content-type, x-vista, x-regiao, x-versao', 'Content-Type': 'application/json' }); r.end(q.method === 'OPTIONS' ? undefined : '{"error":"ACORDANDO"}') })
    await new Promise((ok) => sono.listen(porta, '127.0.0.1', ok)); await a.titulo('O reino está despertando'); await a.foto('despertando')
    sono.closeAllConnections(); await new Promise((ok) => sono.close(ok)); await reabre(porta)
    await a.p.waitForFunction(() => gateway.ready && !document.querySelector('#entrada'), null, { timeout: 15000 }); assert.equal(await a.estado(() => s.perfil.nome), 'Isaura'); assert.equal(await ordem(a, 'perfil', { op: 'editar', reino: 'Pedra Alta' }), true)
    passo('servidor caiu e voltou: o aparelho avisa, reconecta sozinho e segue')
    // ---------- sessão ----------
    await a.estado(() => { onlineSessao.atual().vence = 0 }); const antes = await a.estado(() => onlineSessao.atual().renova); await a.p.evaluate(() => Promise.all([1, 2, 3, 4].map(() => onlineSessao.token()))); assert.notEqual(await a.estado(() => onlineSessao.atual().renova), antes)
    await a.abrir(); await a.dentro(); assert.deepEqual(await a.estado(() => s.base), um.base); assert.equal(await a.p.locator('#entrada').count(), 0)
    passo('sessão renovada uma vez só para quatro pedidos; reabrir entra direto')
    // ---------- outro aparelho ----------
    const c = await aparelho('C'); auth.pessoas.atual = 'um@exemplo.invalid'; await c.abrir(); await c.titulo('Entrar no reino'); await c.clica('google'); await c.volta(await c.google()); await c.dentro(); assert.deepEqual(await c.estado(() => [s.base, s.cityName, s.perfil.nome]), [um.base, 'Pedra Alta', 'Isaura'])
    passo('outro aparelho recupera a mesma cidade')
    // ---------- sair e recuperar senha ----------
    await b.p.evaluate(() => { world && switchMap(0); settings() }); await B.espera(500); await b.p.locator('button', { hasText: 'Sair da conta' }).scrollIntoViewIfNeeded(); await b.foto('ajustes-conta'); await b.p.locator('button', { hasText: 'Sair da conta' }).click(); await b.p.click('[data-sim]'); await b.titulo('Entrar no reino'); assert.equal(await b.estado(() => JSON.parse(localStorage.__cofre).sessao), undefined)
    await b.clica('email'); await b.p.click('[data-en=esqueci]'); n = auth.cartas.length; await b.p.fill('[name=email]', 'dois@exemplo.invalid'); await b.p.click('form .en-ouro'); await b.titulo('Recuperar a senha'); await b.p.locator('[name=codigo]').waitFor(); carta = await auth.carta(n)
    // Pelo endereço do e-mail, aberto no mesmo aparelho.
    const loc = (await fetch(carta.endereco, { redirect: 'manual' })).headers.get('location'); assert.match(loc, /^coroasdeferro:\/\/auth\/callback\?code=/); await b.volta(loc)
    await b.titulo('Nova senha'); await b.p.fill('[name=senha]', 'outra-senha-longa-2'); await b.p.fill('[name=outra]', 'outra-senha-longa-2'); await b.p.click('form .en-ouro'); await b.dentro(); assert.deepEqual(await b.estado(() => s.base), casaB)
    // Pelo código, que serve em qualquer aparelho.
    n = auth.cartas.length; await B.espera(1100); await c.p.evaluate(() => onlineSessao.recuperar('dois@exemplo.invalid')); carta = await auth.carta(n); const porCodigo = await fetch(auth.url + '/auth/v1/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'recovery', email: 'dois@exemplo.invalid', token: carta.codigo }) }); assert.equal(porCodigo.status, 200)
    passo('saída, recuperação de senha pelo endereço do e-mail e volta à mesma cidade')
    // ---------- campanha separada ----------
    await b.p.evaluate(() => { contaCampanha() }); await b.p.click('[data-sim]').catch(() => {}); await b.p.waitForFunction(() => typeof gateway !== 'undefined' && !gateway.online && s, null, { timeout: 15000 }); assert.equal(await b.estado(() => s.bots.length), 12); assert.notEqual(await b.estado(() => s.perfil?.nome), 'Berengar')
    await b.fechar(); passo('campanha do aparelho abre separada, sem nada do reino')
    // ---------- exclusão ----------
    await c.p.evaluate(() => { document.querySelector('#registro')?.remove(); contaExcluir() }); await B.espera(400); await c.foto('excluir'); await c.p.fill('#contaPalavra', 'nao'); await c.p.locator('button', { hasText: 'Excluir para sempre' }).click(); assert(await c.estado(() => !!onlineSessao.atual()))
    await c.p.fill('#contaPalavra', 'excluir'); await c.p.locator('button', { hasText: 'Excluir para sempre' }).click(); await c.titulo('Entrar no reino'); assert.equal((await auth.banco.dono.query("select count(*)::int n from auth.users where email='um@exemplo.invalid'")).rows[0].n, 0)
    await a.titulo('Entrar no reino'); passo('conta excluída: identidade apagada no Auth e o outro aparelho volta à entrada')
    assert.deepEqual(erros, []); console.log('entrada online OK')
  } catch (e) { await falha?.(); throw e } finally { await navegador?.close(); await s.parar().catch(() => {}); await auth.fechar() }
})().catch((e) => { console.error(e); process.exit(1) })

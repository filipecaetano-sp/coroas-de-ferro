'use strict'
// Atualização do aplicativo com dados de versões antigas, escolha do reino, sessões estragadas, sono do servidor e campanha preservada.
// O jogo montado num Chromium que imita as regras do WebView (aparelhos.cjs), contra o Supabase Auth e o servidor do reino.
// JOGO=<html> testa outra montagem e CASCA=velha tira a ponte `reabrir`: a 0.76.1 falha aqui na escolha do reino.
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs'), zlib = require('node:zlib'), http = require('node:http')
const A = require('./auth.cjs'), B = require('./base.cjs'), iniciar = require('../principal.cjs'), abrirAparelhos = require('./aparelhos.cjs')
process.removeAllListeners('warning'); process.on('warning', () => {})
const w0 = process.stdout.write.bind(process.stdout); process.stdout.write = (x, ...r) => /^\{"em"/.test(x) ? true : w0(x, ...r)
const passo = (t) => console.log('ok ·', t), raiz = path.join(__dirname, '../..')
if (!A.disponivel) { console.log('PULADO: defina GOTRUE e GOTRUE_MIGRACOES'); process.exit(process.env.EXIGE_AUTH ? 1 : 0) }
const antigo = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(raiz, 'ferramentas/fixtures/save-074-remessas.json.gz'))))
;(async () => {
  const auth = await A.novoAuth(), html = process.env.JOGO ? fs.readFileSync(process.env.JOGO, 'utf8') : require('../../pacote.cjs').unir(fs.readFileSync(path.join(raiz, 'Coroas-de-Ferro.html'), 'utf8'), raiz)
  let s = await iniciar(B.ambiente(auth.banco, auth)), nav
  const liga = async (porta) => { s = await iniciar(B.ambiente(auth.banco, auth, { PORTA: String(porta) })) }
  // Como o reino publicado: de ensaio, então a pessoa escolhe na lista.
  const lista = (url) => { A.reinos = [{ id: 'reino-teste', nome: 'Reino de Valedouro', url, estado: 'aberto', ambiente: 'teste', versao_minima: 0 }] }
  lista('http://127.0.0.1:' + s.porta)
  try {
    const { navegador, erros, aparelhos, aparelho } = await abrirAparelhos({ auth, html, cascaVelha: process.env.CASCA === 'velha' }); nav = navegador
    nav.falha = async () => { console.error('erros:', erros); for (const [n, p] of aparelhos) console.error(n, await p.evaluate(() => JSON.stringify({ tela: document.querySelector('#entrada')?.innerText.slice(0, 200), modo: localStorage.coroasModo, reino: localStorage.coroasReino, ativo: onlineAtivo, pronto: gateway.ready, falhas: gateway.falhas })).catch((e) => e.message)) }
    const entra = async (x, email) => { auth.pessoas.atual = email; await x.titulo('Entrar no reino'); await x.clica('google'); await x.volta(await x.google()) }
    const guardada = (x) => x.p.evaluate(() => new Promise((ok) => { const r = indexedDB.open('CoroasVale', 1); r.onsuccess = () => { const g = r.result.transaction('data').objectStore('data').get('world'); g.onsuccess = () => { r.result.close(); ok(JSON.stringify(g.result)) } } }))

    // ---------- aparelho que já jogava uma versão antiga ----------
    const a = await aparelho('A')
    await a.p.goto('about:blank'); await a.p.route('https://game.invalid/plantar', (r) => r.fulfill({ contentType: 'text/html', body: '<p>' }))
    await a.p.goto('https://game.invalid/plantar').catch(() => {})
    await a.p.evaluate(({ mundo }) => new Promise((ok, no) => {
      Object.assign(localStorage, { gameBuild: '0.74.0', parcelCamera: '[[1,2],null]', parcelCameraRevision: '2', cityCamera: '3', graphics: 'high', vib: '0', clockSkew: 'NaN', realmTextureCache: 'x', coroasReino: '{"id":"velho","url":"http://10.0.0.1"', coroasModo: 'online', __cofre: '{"sessao":{"conta":"1","acesso":""}}' })
      const r = indexedDB.open('CoroasVale', 1); r.onupgradeneeded = () => r.result.createObjectStore('data')
      r.onsuccess = () => { const t = r.result.transaction('data', 'readwrite'); t.objectStore('data').put(mundo, 'world'); t.oncomplete = () => { r.result.close(); ok() } }; r.onerror = () => no(r.error)
    }), { mundo: antigo })
    const antes = await guardada(a); await a.abrir(); await entra(a, 'um@exemplo.invalid')
    await a.titulo('Escolha o reino'); passo('dados da 0.74.0, câmera, reino e cofre estragados: a entrada abre e o login do Google conclui')
    // Dois toques seguidos no reino: um recomeço só, com resposta visível na hora.
    await a.p.evaluate(() => { const b = document.querySelector('[data-en=ir]'); b.click(); b.click() })
    assert.match(await a.p.evaluate(() => document.querySelector('.en-quadro h1')?.innerText || '').catch(() => 'Conectando'), /Conectando/i)
    await a.dentro(); await a.p.waitForFunction(() => !document.querySelector('#entrada')); assert.equal(await a.estado(() => onlineAtivo), true); assert.equal(await a.estado(() => localStorage.graphics + localStorage.vib), 'high0')
    const casa = await a.estado(() => s.base); assert.deepEqual(await a.estado(() => inverse(cams[1][0], cams[1][1]).map(Math.round)), casa, 'o mapa abre sobre a cidade do reino')
    assert.equal(await guardada(a), antes, 'a campanha não foi tocada'); passo('reino escolhido entra na partida sem limpar dados; a campanha antiga está intacta, byte a byte')
    assert.equal(await a.p.evaluate(() => cmd('perfil', { op: 'editar', nome: 'Isaura', faixa: 'adulto' })), true)

    // ---------- fechar, reabrir, sessões ----------
    await a.abrir(); await a.dentro(); assert.equal(await a.estado(() => s.perfil.nome), 'Isaura')
    await a.p.evaluate(() => { const d = JSON.parse(localStorage.__cofre); d.sessao.vence = 1; d.sessao.acesso = 'vencido'; localStorage.__cofre = JSON.stringify(d) }); await a.abrir(); await a.dentro()
    await a.p.evaluate(() => { const d = JSON.parse(localStorage.__cofre); d.sessao.vence = null; localStorage.__cofre = JSON.stringify(d) }); await a.abrir(); await a.dentro(); passo('fechar e reabrir, token vencido e validade ausente: volta direto à cidade')
    for (const estrago of ['"texto"', '[]', '{', '{"sessao":{"conta":"x","acesso":"y"}}', '{"sessao":{"conta":"x","acesso":"y","renova":"z","vence":9e99,"via":"google"}}']) {
      await a.p.evaluate((t) => { localStorage.__cofre = t }, estrago); await a.abrir(); await a.titulo('Entrar no reino')
    }
    // Escreve o e-mail enquanto a rede falha: o aviso não apaga o que foi digitado.
    await a.clica('email'); await a.p.fill('[name=email]', 'um@exemplo.invalid'); await B.espera(2500); assert.equal(await a.p.inputValue('[name=email]'), 'um@exemplo.invalid')
    await a.p.click('[data-en=inicio]'); await entra(a, 'um@exemplo.invalid'); await a.dentro(); assert.equal(await a.estado(() => s.perfil.nome), 'Isaura'); passo('cofre estragado de cinco formas: pede a entrada e, feita, volta sozinho ao mesmo reino')

    // ---------- duas contas ao mesmo tempo ----------
    const b = await aparelho('B'); await b.abrir(); await entra(b, 'dois@exemplo.invalid'); await b.titulo('Escolha o reino'); await b.clica('ir'); await b.dentro()
    assert.notDeepEqual(await b.estado(() => s.base), casa); assert.equal(await b.p.evaluate(() => cmd('build', { i: 1 })), true); const obra = await b.estado(() => JSON.stringify(s.jobs.find((j) => j.kind === 'build')))
    await b.p.waitForFunction(() => governors(s).some((g) => g.publico?.nome === 'Isaura'), null, { timeout: 15000 }); passo('duas contas no mesmo reino, cada uma com a sua cidade')
    // O aparelho não pergunta mais pelo chat a toda hora: a mensagem alheia tem de chegar pelo aviso da conexão viva.
    for (const x of [a, b]) { await x.p.evaluate(() => cmd('story', { op: 'prologo' })); await x.abrir(); await x.dentro(); await x.p.waitForFunction(() => !introAtiva && chat.iniciado && gateway.avisado(), null, { timeout: 20000 }) }
    assert.equal(await b.p.evaluate(() => cmd('perfil', { op: 'editar', nome: 'Berengar', faixa: 'adulto' })), true); let consultas = 0; a.p.on('request', (r) => { if (/chat.resumo/.test(r.url())) consultas++ })
    await B.espera(7000); assert(consultas <= 1, 'sem novidade não pergunta: ' + consultas); assert.equal((await b.p.evaluate(() => socialTransporte.enviar('global', { texto: 'Salve, vizinha', cid: newCommandId() }))).error, undefined)
    await a.p.waitForFunction(() => JSON.stringify(chat.resumo || '').includes('Salve, vizinha'), null, { timeout: 4000 }); passo('chat: a mensagem do outro aparelho chega na hora, sem consulta repetida')

    // ---------- servidor suspenso, com o pedido preso até acordar ----------
    const porta = s.porta; await s.parar()
    const presos = [], sono = http.createServer((q, r) => { if (q.method === 'OPTIONS') return r.writeHead(204, { 'Access-Control-Allow-Origin': q.headers.origin, 'Access-Control-Allow-Headers': 'authorization, content-type, x-vista, x-regiao, x-versao' }).end(); presos.push(r) })
    await new Promise((ok) => sono.listen(porta, '127.0.0.1', ok)); await a.abrir(); await a.titulo('Despertando o servidor'); assert(presos.length >= 1)
    await a.p.locator('.demora [data-en=campanha]').waitFor({ timeout: 12000 })
    sono.closeAllConnections(); await new Promise((ok) => sono.close(ok)); await liga(porta); await a.dentro(); await a.p.waitForFunction(() => !document.querySelector('#entrada')); await b.dentro()
    assert.equal(await b.estado(() => JSON.stringify(s.jobs.find((j) => j.kind === 'build'))) === obra || await b.estado(() => s.levels[1] > 0), true); assert.equal(await a.estado(() => s.perfil.nome), 'Isaura'); passo('servidor suspenso: avisa que está despertando, entra sozinho e nada se perdeu')

    // ---------- endereço do reino mudou ----------
    await s.parar(); const outra = await new Promise((ok) => { const t = http.createServer().listen(0, () => { const n = t.address().port; t.close(() => ok(n)) }) }); await liga(outra); lista('http://127.0.0.1:' + outra)
    await a.abrir(); await a.p.waitForFunction(() => gateway.ready, null, { timeout: 20000 }); assert.equal(await a.estado(() => JSON.parse(localStorage.coroasReino).url), 'http://127.0.0.1:' + outra); passo('endereço antigo guardado: o aparelho consulta a lista e segue para o novo')

    // ---------- aparelho sem internet ----------
    await a.p.context().setOffline(true); await a.p.locator('#instavel').waitFor({ timeout: 15000 }).catch(() => {}); await a.p.locator('.en-quadro h1', { hasText: 'Reconectando' }).waitFor({ timeout: 20000 }); await a.p.context().setOffline(false)
    await a.p.waitForFunction(() => gateway.ready && !document.querySelector('#entrada'), null, { timeout: 20000 }); assert.equal(await a.p.locator('#instavel').count(), 0); passo('internet perdida e recuperada: reconecta sozinho')

    // ---------- campanha e volta ----------
    await a.p.evaluate(() => { document.querySelector('#registro')?.remove(); entradaAcoes.campanha() }); await a.p.waitForFunction(() => typeof gateway !== 'undefined' && !gateway.online && s, null, { timeout: 15000 })
    assert.equal(await a.estado(() => s.start), antigo.start); assert(await a.estado(() => s.v) >= antigo.v); assert.equal(await a.estado(() => s.base.join()), antigo.base.join()); const campanha = await a.estado(() => s.start + ' ' + s.levels.join())
    assert.equal(await a.p.evaluate(() => cmd('fav', { p: [200, 200] })), true); await a.abrir(); await a.p.waitForFunction(() => typeof gateway !== 'undefined' && !gateway.online && s); assert.equal(await a.estado(() => s.start + ' ' + s.levels.join()), campanha)
    await a.p.evaluate(() => { onlineModo.gravar(''); return 0 }); await a.abrir(); await a.titulo('Escolha o reino'); await a.clica('ir'); await a.dentro(); assert.deepEqual(await a.estado(() => s.base), casa); passo('campanha aberta com o progresso antigo, gravada, e volta ao reino')
    assert.deepEqual(erros, []); console.log('atualização e entrada OK')
  } catch (e) { await nav?.falha?.(); throw e } finally { await nav?.close(); await s.parar().catch(() => {}); await auth.fechar() }
})().then(() => process.exit(0), (e) => { console.error(e); process.exit(1) })

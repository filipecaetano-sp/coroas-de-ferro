'use strict'
// Central Administrativa: a cena do jogo para enquanto ela está aberta e volta uma vez só; a partida segue sincronizando; só muda na tela
// o bloco cujo dado mudou; aguenta rede ruim, lista longa e entra e sai repetido. Chromium, servidor e PostgreSQL de ensaio.
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs'), { chromium } = require('playwright')
const B = require('./base.cjs'), iniciar = require('../principal.cjs'), { CLIQUE } = require('./aparelho.cjs')
process.removeAllListeners('warning'); process.on('warning', () => {})
for (const f of [process.stdout, process.stderr]) { const w = f.write.bind(f); f.write = (x, ...r) => /^\{"em"/.test(x) ? true : w(x, ...r) }
const passo = (t) => console.log('ok ·', t), raiz = path.join(__dirname, '../..')
;(async () => {
  const html = require('../../pacote.cjs').unir(fs.readFileSync(process.env.HTML || path.join(raiz, 'Coroas-de-Ferro.html'), 'utf8'), raiz)
  const banco = await B.novoBanco(), em = await B.novoEmissor(banco.dono), s = await iniciar(B.ambiente({ url: banco.url }, em), { central: { esperaMs: 0, presencaMs: 100, resumoMs: 0, diagnosticoMs: 0, relogioMs: 400 } })
  const nav = await chromium.launch({ args: ['--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests'] }), erros = []
  const { aparelho } = require('./aparelho.cjs')({ nav, em, s, banco, html, erros })
  try {
    await s.mundo.rodar(); const d = await aparelho('Regente', 'administrador'), a = await aparelho('Isaura'), p = d.p, ev = (f, x) => p.evaluate(f, x), espera = (f, x) => p.waitForFunction(f, x, { timeout: 15000 })
    await banco.dono.query(`insert into jogo.feedbacks(reino,conta,vaga,cid,protocolo,categoria,texto,versao,prioridade)
      select (select id from jogo.reinos),$1,1,'extensa-'||i,'CF-'||lpad(i::text,8,'0'),'bug','Relato de número '||i||' '||repeat('com texto longo ',12),84,i%4 from generate_series(1,320) i`, [a.id])
    await d.abrir(); await ev(() => { reino.meu.convidado = true; const q = new URL(gateway.reino.url).host; window.__pedidos = 0; const f = window.fetch; window.fetch = (...x) => { if (String(x[0].url || x[0]).includes(q)) __pedidos++; return f(...x) } })
    const cenas = async (ms) => { const n = await ev(() => sceneFrames); await p.waitForTimeout(ms); return await ev(() => sceneFrames) - n }
    // ---------- cena parada, partida viva ----------
    assert(await cenas(700) > 3, 'a cidade é desenhada antes de abrir'); await ev(() => centralUI('geral')); await espera(() => document.querySelector('.ce-cartoes')); await p.waitForTimeout(150)
    assert.equal(await cenas(900), 0, 'nenhum quadro da cidade com a central aberta'); assert.deepEqual(await ev(() => [cenaParada, document.querySelector('canvas').getClientRects().length, document.querySelector('header').getClientRects().length, document.querySelector('aside').childElementCount]), [true, 0, 0, 0])
    const antes = await ev(() => { window.__marcas = [...document.querySelectorAll('#cePagina>section')].map((e) => e.firstElementChild); return [s.t, __pedidos] })
    await a.abrir(); await espera(() => /Online agora\s*2/.test(document.querySelector('.ce-cartoes').innerText)); assert.equal(await ev(() => __pedidos), antes[1], 'o número de pessoas chega pela conexão, sem pedido')
    await espera((t) => s.t > t, antes[0]); passo('cena parada e fora da tela; tempo da partida e número de pessoas seguem pela conexão aberta')
    // ---------- só o que mudou ----------
    assert.deepEqual(await ev(async () => { const x = [...document.querySelectorAll('#cePagina>section')], m = x.map((e) => e.firstElementChild); await ceCarregar(true); await new Promise((r) => setTimeout(r, 300)); return [...document.querySelectorAll('#cePagina>section')].map((e, i) => i === 0 || e === x[i] && e.firstElementChild === m[i]) }), [true, true, true, true, true, true]); passo('atualizar os indicadores não refaz bloco cujo dado é o mesmo')
    // ---------- vai e volta ----------
    await ev(async () => { for (let i = 0; i < 15; i++) { closeAll(); await new Promise((r) => setTimeout(r, 25)); centralUI(CE_ABAS[i % 7][0]); await new Promise((r) => setTimeout(r, 25)) } })
    assert.equal(await cenas(500), 0); assert.equal(await p.locator('#central').count(), 1); assert.equal(await p.locator('#ceArte').count(), 1); await ev(() => closeAll())
    const v = await ev(async () => { let n = 0, vivo = true; const f = () => { n++; vivo && requestAnimationFrame(f) }; requestAnimationFrame(f); const c = sceneFrames; await new Promise((r) => setTimeout(r, 1500)); vivo = false; return { quadros: n, cenas: sceneFrames - c, fila: cenaFila.size, parada: cenaParada, resto: !!central, guardado: Object.keys(ce.d).length } })
    assert(v.cenas > 3 && v.cenas <= v.quadros + 1, JSON.stringify(v)); assert.deepEqual([v.fila, v.parada, v.resto, v.guardado], [0, false, false, 0]); passo('quinze idas e voltas: uma tela, um laço de desenho e nada guardado depois de fechar')
    await ev(() => { settings(); centralUI('geral') }); await espera(() => document.querySelector('.ce-cartoes')); await ev(() => ceAvisoAbre()); await ev(() => backGame()); assert.equal(await ev(() => panel === cePainel && !!central), true); await ev(() => backGame())
    assert.deepEqual(await ev(() => [cenaParada, !!document.querySelector('#central'), /Ajustes/.test(document.querySelector('aside').innerText)]), [false, false, true], 'voltar da central devolve o menu Ajustes')
    await ev(() => { centralUI('geral'); show(() => ['Outro menu', 'x']) }); assert.equal(await p.locator('#central').count(), 0); await ev(() => prev()); await espera(() => cenaParada && document.querySelector('.ce-cartoes')); await ev(() => closeAll()); passo('botão voltar do aparelho: da subtela para a central, da central para os Ajustes e de volta')
    // ---------- teclado ----------
    await ev(() => centralUI('avisos')); await d.toca('Novo aviso'); await p.fill('#ceFolha [maxlength="80"]', 'Rascunho'); const lona = await ev(() => cv.height); await p.setViewportSize({ width: 393, height: 470 }); await p.waitForTimeout(200); assert.equal(await ev(() => cv.height), lona, 'a lona da cidade não é refeita com o teclado'); await p.setViewportSize({ width: 360, height: 700 }); await p.waitForTimeout(150)
    await ev(() => prev()); await d.toca('Novo aviso'); assert.equal(await p.inputValue('#ceFolha [maxlength="80"]'), 'Rascunho'); await ev(() => closeAll()); assert.deepEqual(await ev(() => [W, H]), [360, 700]); passo('teclado e mudança de tamanho só chegam à cidade quando ela volta; rascunho do aviso fica')
    // ---------- lista extensa ----------
    await ev(() => centralUI('relatos')); await p.waitForSelector('.ce-relato'); await ev(() => { window.__primeira = document.querySelector('.ce-relato') }); for (let i = 0; i < 20 && await p.locator('[data-b=mais] button').count(); i++) await ev(() => ceMaisRelatos())
    assert.equal(await p.locator('.ce-relato').count(), 320); assert(await ev(() => __primeira.isConnected), 'as linhas já mostradas não são refeitas'); assert.equal(await p.locator('.ce-relato [style*="data:"],.ce-relato img').count(), 0)
    const pos = await ev(() => { const e = document.querySelector('#cePagina'); e.scrollTop = 9000; return e.scrollTop }); assert(pos > 3000); await ev(() => ceAbrir(ce.d.relatos.relatos[150].id)); await p.locator('#ceFolha textarea').first().fill('Texto em andamento'); await ev(() => ceRelatoPainel()); assert.equal(await p.inputValue('#ceFolha textarea >> nth=0'), 'Texto em andamento')
    await p.locator('#ceFolha [data-v="3"]').evaluate(CLIQUE); await d.toca('Salvar'); await d.avisado(/avisado da resposta/); assert.equal(await ev(() => document.querySelector('#cePagina').scrollTop), pos, 'a lista volta ao mesmo ponto'); assert(await ev(() => document.querySelectorAll('.ce-relato')[150].classList.contains('p-3'))); assert.equal((await banco.dono.query('select count(*)::int n from jogo.feedbacks where prioridade=3 and resposta=$1', ['Texto em andamento'])).rows[0].n, 1); passo('320 relatos por páginas; abrir, responder e voltar sem perder o ponto nem refazer a lista')
    // ---------- pedidos ----------
    const q = await ev(() => __pedidos); await ev(async () => { for (let i = 0; i < 6; i++) { centralIr('avisos'); centralIr('ajustes'); await new Promise((r) => setTimeout(r, 120)) } }); const usados = await ev(() => __pedidos) - q; assert(usados <= 2, 'trocas repetidas de aba reaproveitam a resposta: ' + usados)
    // ---------- rede ruim ----------
    await ev(() => centralUI('geral')); await espera(() => document.querySelector('.ce-cartoes')); await p.route('**/admin/central/**', (r) => r.abort()); await ev(() => ceAtualiza()); await p.waitForSelector('#ceFaixa:not([hidden])'); assert.match(await d.le(), /Online agora/); await ev(() => centralIr('pessoas')); await espera(() => /Sem resposta do servidor/.test(__texto()))
    await p.unroute('**/admin/central/**'); await ev(() => ceAtualiza()); await p.waitForSelector('.ce-nivel'); await ev(() => centralIr('geral')); await p.waitForSelector('#ceFaixa', { state: 'hidden' })
    await ev(() => gateway.ws.close()); await p.waitForTimeout(300); assert.equal(await p.locator('#central').count(), 1); await espera(() => gateway.ready && gateway.ws?.readyState === 1); assert.equal(await cenas(400), 0); passo('sem rede ficam os últimos dados e um aviso; a conexão volta sozinha com a central aberta')
    // ---------- moderação na central ----------
    const c = await ev(() => ce.d.pessoas.jogadores.find((j) => j.nome === 'Regente').c); const den = await a.p.evaluate((c) => socialTransporte.acao('denunciar', c, { motivo: 'nome', texto: '<b>teste</b>' }), c); assert(!den.error, JSON.stringify(den))
    await d.aba('Moderação'); await espera(() => /Regente/.test(__texto()) || (ceAtualiza(), false)); assert.match(await d.le(), /<b>teste<\/b>/); assert.equal(await p.textContent('.ce-nav [data-aba=moderacao] em'), '1'); await d.toca('Resolver'); await espera(() => /Fila vazia/.test(__texto())); passo('denúncias tratadas dentro da central, com o contador na barra')
    // ---------- quem não é da equipe ----------
    await a.p.evaluate(() => { gateway.papeis = ['administrador', 'moderador']; centralUI() }); for (const aba of await ev(() => CE_ABAS.map((x) => x[0]))) { await a.p.evaluate((x) => centralIr(x), aba); await a.p.waitForFunction(() => !document.querySelector('.ce-espera')); const t = await a.p.evaluate(() => __texto()); assert.match(t, /papel de administrador|Não foi possível|Sem permissão/i, aba); assert.doesNotMatch(t, /Regente|Relato de número/) } await a.p.evaluate(() => closeAll()); passo('jogador comum com a tela forçada: as sete partes são recusadas pelo servidor')
    assert.deepEqual(erros, []); console.log('central, cena e dados OK · Chromium, servidor e PostgreSQL de ensaio')
  } catch (e) { console.error(e.stack.split('\n').slice(0, 8).join('\n').slice(0, 2500)); if (erros.length) console.error('erros da página:', erros.slice(0, 6)); process.exitCode = 1 }
  finally { await nav.close(); await s.parar(); em.fechar(); await banco.largar().catch(() => {}); setTimeout(() => process.exit(), 500).unref() }
})()

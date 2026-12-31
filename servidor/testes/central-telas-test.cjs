'use strict'
// Relatos, contador, convite, avisos e a Central Administrativa pela tela do jogo montado, num Chromium, contra o servidor do reino.
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs'), { chromium } = require('playwright')
const B = require('./base.cjs'), core = require('../motor.cjs'), iniciar = require('../principal.cjs'), { CLIQUE } = require('./aparelho.cjs')
process.removeAllListeners('warning'); process.on('warning', () => {})
for (const f of [process.stdout, process.stderr]) { const w = f.write.bind(f); f.write = (x, ...r) => /^\{"em"/.test(x) ? true : w(x, ...r) }
const passo = (t) => console.log('ok ·', t), raiz = path.join(__dirname, '../..'), fotos = process.env.CAPTURAS
;(async () => {
  const html = require('../../pacote.cjs').unir(fs.readFileSync(process.env.HTML || path.join(raiz, 'Coroas-de-Ferro.html'), 'utf8'), raiz)
  const banco = await B.novoBanco(), em = await B.novoEmissor(banco.dono), s = await iniciar(B.ambiente({ url: banco.url }, em), { central: { esperaMs: 0, presencaMs: 100, resumoMs: 0, diagnosticoMs: 0, relogioMs: 400 } })
  const nav = await chromium.launch({ args: ['--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests'] }), erros = []
  const { aparelho } = require('./aparelho.cjs')({ nav, em, s, banco, html, erros, fotos })
  try {
    await s.mundo.rodar(); const a = await aparelho('Isaura'), d = await aparelho('Regente', 'administrador'), m = await aparelho('Mediador', 'moderador')
    await d.c.pede('/convite', {}); await Promise.all([a.abrir(), d.abrir()])
    // ---------- contador ----------
    await a.p.waitForFunction(() => document.querySelector('.hud-pessoas b')?.textContent === '2'); await a.foto('cidade'); await a.p.evaluate(() => switchMap(1)); assert.equal(await a.p.locator('.hud-pessoas b').textContent(), '2'); assert.equal(await a.p.locator('.feedback-medal').count(), 1); if (fotos) await a.p.waitForTimeout(2500); await a.foto('mapa')
    await d.p.evaluate(() => gateway.desligar()); await a.p.waitForFunction(() => document.querySelector('.hud-pessoas b')?.textContent === '1'); await a.p.evaluate(() => gateway.ws.close()); await a.p.waitForFunction(() => document.querySelector('.hud-pessoas.sem b')?.textContent === '—'); await a.p.waitForFunction(() => document.querySelector('.hud-pessoas b')?.textContent === '1', null, { timeout: 60000 }); await d.abrir()
    passo('contador na cidade e no mapa: número do servidor, e traço enquanto não há como saber')
    // ---------- convite ----------
    await a.p.evaluate(() => { switchMap(0); reino.conviteEm = -1e6 }); await a.p.waitForSelector('.recado', { timeout: 15000 }); await a.p.waitForTimeout(300); await a.foto('convite'); await a.p.locator('.recado [data-nao]').evaluate(CLIQUE)
    await a.abrir(); assert.equal(await a.p.evaluate(() => reino.meu.convidado), true); await a.p.evaluate(() => { reino.conviteEm = -1e6; conviteTick() }); await a.p.waitForTimeout(400); assert.equal(await a.p.locator('.recado').count(), 0); passo('Sir Aldric convida uma única vez, mesmo reabrindo o jogo')
    // ---------- relato ----------
    await a.p.locator('.feedback-medal').evaluate(CLIQUE); await a.toca('Enviar relato'); await a.avisado(/categoria/); await a.toca('Problemas visuais'); await a.p.fill('#fbTexto', 'A bandeira da torre aparece cortada quando chove.'); await a.p.locator('.fb-linha [aria-label="4 estrelas"]').evaluate(CLIQUE); await a.toca('Usar a cena atual'); await a.p.waitForSelector('.fb-imagem img'); await a.foto('relato')
    assert.equal(await a.p.evaluate(() => document.querySelector('#fbTexto').value.length), 49, 'escolher categoria e nota não apaga o texto')
    // Sem rede o rascunho fica, sobrevive a fechar o jogo e segue com o mesmo identificador.
    await a.p.route('**/relatos', (r) => r.abort()); await a.toca('Enviar relato'); await a.avisado(/rascunho ficou guardado/); const cid = await a.p.evaluate(() => relato.cid); await a.p.waitForTimeout(500); await a.p.unroute('**/relatos'); await a.abrir(); await a.p.evaluate(() => feedbackUI()); assert.equal(await a.p.evaluate(() => relato.cid), cid); assert(await a.p.evaluate(() => relato.imagem.length > 1000 && /torre/.test(document.querySelector('#fbTexto').value)))
    // A resposta se perde na volta: o segundo toque recebe o mesmo protocolo.
    let cortes = 0; await a.p.route('**/relatos', async (r) => { if (r.request().method() === 'POST' && !cortes++) { await r.fetch(); return r.abort() } return r.continue() }); await a.toca('Enviar relato'); await a.avisado(/rascunho ficou guardado/); await a.toca('Enviar relato'); await a.p.waitForSelector('.fb-protocolo'); await a.foto('protocolo')
    const n = (await banco.dono.query('select f.*,(select octet_length(bytes) from jogo.feedback_imagens i where i.feedback=f.id) img from jogo.feedbacks f')).rows; assert.equal(n.length, 1); assert(n[0].img > 1000); assert.equal(n[0].castelo, 1); assert.equal(n[0].tela, 'cidade'); assert.equal(n[0].conexao, 'ligada'); assert.equal(await a.p.evaluate(() => localStorage['coroasRelato' + contaMarca]), undefined)
    await a.toca('Ver meus relatos'); assert.match(await a.le(), new RegExp(n[0].protocolo)); passo('relato pela tela: rascunho sobrevive à queda e à reabertura, imagem reduzida, um só envio e protocolo')
    // ---------- central ----------
    await a.p.evaluate(() => { closeAll(); settings() }); assert.doesNotMatch(await a.le(), /Central Administrativa|Moderação/); await a.p.evaluate(() => centralUI()); await a.avisado(/papel de administrador/)
    await a.p.evaluate(() => { gateway.papeis = ['administrador']; centralUI() }); await a.p.waitForFunction(() => /não tem o papel/.test(__texto())); passo('botão forçado na tela de um jogador não abre nada: o servidor recusa')
    await m.abrir(); await m.p.evaluate(() => settings()); const am = await m.le(); assert.match(am, /Moderação do chat/); assert.doesNotMatch(am, /Central Administrativa/); await m.p.close()
    await d.p.evaluate(() => settings()); await d.toca('Central Administrativa'); await d.p.waitForSelector('.ce-cartoes'); assert.match(await d.le(), /Online agora\s+\d/); await d.foto('central-geral')
    for (const [aba, ver] of [['Diagnóstico', /Tempo de resposta/i], ['Jogadores', /3 pessoas/], ['Comunicação', /Nenhum aviso publicado/], ['Configurações', /Contador de jogadores/], ['Moderação', /Fila vazia/], ['Feedbacks', /bandeira da torre/]]) { await d.aba(aba); await d.p.waitForFunction((v) => new RegExp(v, 'i').test(__texto()), ver.source); await d.le(); await d.p.waitForTimeout(150); await d.foto('central-' + aba.normalize('NFD').replace(/[^a-z]/gi, '').toLowerCase()) }
    await d.toca('bandeira da torre'); await d.toca('Ver imagem'); await d.p.waitForSelector('.ce-foto'); await d.p.locator('#ceFolha [data-v=analise]').evaluate(CLIQUE); await d.p.locator('#ceFolha textarea').first().fill('Obrigado, vamos conferir.'); await d.p.locator('#ceFolha textarea').nth(1).fill('ver recorte da chuva'); await d.foto('central-relato'); await d.toca('Salvar'); await d.avisado(/avisado/)
    await a.p.evaluate(() => closeAll()); await a.p.waitForFunction(() => /1/.test(document.querySelector('.feedback-medal .nav-count')?.textContent || '')); await a.p.evaluate(() => feedbackUI('meus')); await a.p.waitForSelector('.fb-relato blockquote'); const t = await a.le(); assert.match(t, /Obrigado, vamos conferir/); assert.doesNotMatch(t, /recorte da chuva/); await a.foto('historico'); await a.p.waitForFunction(() => !document.querySelector('.feedback-medal .nav-count'))
    await d.toca('Exportar CSV'); await d.p.waitForFunction(() => window.__salvos.length === 1); await d.toca('Exportar JSON'); await d.p.waitForFunction(() => window.__salvos.length === 2); const [[n1, csv], [n2, json]] = await d.p.evaluate(() => window.__salvos); assert.match(n1, /\.csv$/); assert.match(csv, /^\ufeffprotocolo,em,categoria/); assert.match(n2, /\.json$/); const j = JSON.parse(json); assert.equal(j.relatos.length, 1); assert(!json.includes('Isaura') && !json.includes(a.codigo)); passo('central pela tela: sete abas, relato respondido, nota privada, exportação em CSV e JSON')
    // ---------- aviso ----------
    await a.p.evaluate(() => closeAll()); await d.aba('Comunicação'); await d.toca('Novo aviso'); await d.p.waitForSelector('#ceFolha textarea'); await d.p.locator('#ceFolha [maxlength="80"]').fill('Manutenção às 22 h'); await d.p.locator('#ceFolha textarea').fill('O reino volta em cinco minutos.\n<b>teste</b>'); await d.toca('Publicar aviso'); await d.sim(); await a.p.waitForSelector('#avisoReino'); await a.foto('aviso'); await a.p.locator('.av-ler').evaluate(CLIQUE); assert.match(await a.le(), /<b>teste<\/b>/); await a.p.evaluate(() => closeAll()); await a.p.waitForTimeout(3200); assert.equal(await a.p.locator('#avisoReino').count(), 0); passo('aviso publicado chega na hora, é lido uma vez e não volta')
    await d.aba('Economia do reino'); await d.p.waitForFunction(()=>document.querySelector('#central')?.textContent.includes('Déficit de comida'))
    await d.p.getByText('Critérios de revisão',{exact:true}).click()
    await d.p.getByText(/Produção orgânica de seis dias/).waitFor({state:'visible'})
    await d.foto('alertas')
    await d.p.getByText('Critérios de revisão',{exact:true}).click()
    await d.toca('+20%'); await d.p.waitForFunction(()=>ce.variacao===20)
    await d.toca('Atual'); await d.p.waitForFunction(()=>ce.variacao===0)
    const ativos=d.p.getByText('Riqueza por atividade',{exact:true})
    await ativos.scrollIntoViewIfNeeded()
    await ativos.evaluate(el=>el.scrollIntoView({block:'start'}))
    assert.ok(await d.p.locator('#central').innerText().then(t=>t.includes('Últimos 30 dias')&&t.includes('Gini')))
    await d.foto('riqueza')
    passo('Safra e comparação de produção sem mudança do reino')
    // ---------- ajustes remotos ----------
    await d.aba('Configurações'); for (const k of ['Botão de feedback', 'Contador de jogadores']) { await d.p.waitForSelector('.ce-chave'); await d.toca(k); await d.sim(); await d.avisado(/desligado/) }
    await a.p.waitForFunction(() => !document.querySelector('.feedback-medal') && !document.querySelector('.hud-pessoas')); await a.p.evaluate(() => settings()); assert.doesNotMatch(await a.le(), /Enviar feedback/); passo('desligar pela central tira o botão e o contador da tela de todos, sem recarregar')
    // ---------- jogador ----------
    await d.aba('Jogadores'); await d.p.waitForSelector('.ce-relato'); await d.p.fill('#central [type=search]', 'isau'); await d.p.press('#central [type=search]', 'Enter'); await d.p.waitForFunction(() => document.querySelectorAll('.ce-relato').length === 1); await d.toca('Isaura'); await d.p.waitForSelector('#ceFolha textarea'); await d.p.fill('#ceFolha textarea', 'Linguagem ofensiva'); await d.foto('central-jogador'); await d.toca('Enviar advertência'); await d.sim()
    await a.p.evaluate(() => closeAll()); await a.p.waitForSelector('.recado'); assert.match(await a.p.locator('.recado').innerText(), /Linguagem ofensiva/); await a.p.locator('.recado [data-sim]').evaluate(CLIQUE); await d.p.waitForFunction(() => /Ainda não lida|Lida/.test(__texto())); await d.p.fill('#ceFolha textarea', 'Reincidência'); await d.toca('Suspender a conta'); await d.sim(); await a.p.waitForFunction(() => /suspens|banid/i.test(document.body.innerText), null, { timeout: 20000 }); await d.p.waitForFunction(() => /Encerrar a suspensão/.test(__texto())); await d.toca('Encerrar a suspensão'); await d.sim(); await d.avisado(/encerrada/); passo('advertência lida uma vez; suspensão derruba na hora e pode ser desfeita')
    // ---------- diagnóstico ----------
    await d.p.evaluate(async () => { closeAll(); diagnosticoFila.clear(); diagnosticar('tela', new TypeError('campo ausente')); diagnosticar('tela', 'Falha em joao@x.com'); await cmd('build', { i: 1, lot: 9999 }); await diagnosticoEnviar() }); await d.p.evaluate(() => centralUI('saude')); await d.p.waitForFunction(() => /TypeError/.test(__texto())); const f = await d.le(); assert.match(f, /\[email\]/); assert.doesNotMatch(f, /joao|build/); await d.p.locator('.ce-falha code').first().scrollIntoViewIfNeeded(); await d.foto('central-falhas'); passo('erro de tela chega resumido e sem identidade; recusa de regra não vira falha')
    assert.deepEqual(erros, []); console.log('central pela tela OK · Chromium, servidor e PostgreSQL de ensaio')
  } catch (e) { console.error(e.stack.split('\n').slice(0, 8).join('\n').slice(0, 2500)); if (erros.length) console.error('erros da página:', erros.slice(0, 6)); process.exitCode = 1 }
  finally { await nav.close(); await s.parar(); em.fechar(); await banco.largar().catch(() => {}); setTimeout(() => process.exit(), 500).unref() }
})()

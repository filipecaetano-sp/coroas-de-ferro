'use strict'
// Cada sistema que a interface oferece, exercido por uma conta do reino online: a ordem vai ao servidor, o efeito aparece
// no estado devolvido, outro aparelho da mesma conta vê o mesmo, e tudo continua lá depois de o servidor reiniciar.
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path')
const B = require('./base.cjs'), core = require('../motor.cjs'), iniciar = require('../principal.cjs'), { permitidos } = require('../comandos.cjs')
const { governors, sum } = core
const K = Function(fs.readFileSync(path.join(__dirname, '../../core.js'), 'utf8') + ';return{storyView,goalState,GOALS,monstrosEntre,cacaEscala,cacaBloqueio,cacaContratos,distance,tile,nodeCapacity,agendaPlano,names,research,researchMissing,researchLimit}')()
process.removeAllListeners('warning'); process.on('warning', () => {})
{ const w = process.stdout.write.bind(process.stdout); process.stdout.write = (x, ...r) => /^\{"em"/.test(x) ? true : w(x, ...r) }
let adianto = 0
const relogio = () => Date.now() + adianto, passo = (t) => console.log('ok ·', t), usados = new Set(), falhas = []
;(async () => {
  const banco = await B.novoBanco(), emissor = await B.novoEmissor(banco.dono); let s
  const ligar = async () => { s = await iniciar(B.ambiente(banco, emissor), { relogio }) }
  const cli = async () => { const p = await emissor.pessoa(), c = B.cliente(s.porta, p.token); c.id = p.id; await c.entrar(); await c.estado(); c.vaga = governors(s.mundo.mundo()).findIndex((g) => String(g.base) === String(c.s.base)); return c }
  const avancar = async (min) => { for (let m = min; m > 0; m -= 60) { adianto += Math.min(m, 60) * 60000; await s.mundo.rodar() } }
  const prepara = async (x, f) => { const w = s.mundo.mundo(), g = governors(w)[x.vaga]; f(g, w); g.v++; assert(core.valid(w), 'bancada válida'); adianto += 1000; await s.mundo.rodar(); await x.estado() }
  // Manda, confere o efeito no que o servidor devolve e num segundo aparelho que nada sabe do primeiro.
  const faz = async (x, t, p, efeito, nome = t) => {
    usados.add(t); await x.estado(); const antes = structuredClone(x.s), r = await x.manda(t, p); await x.estado()
    try {
      assert.equal(r.error, undefined, r.error); if (efeito) assert(efeito(x.s, antes), 'sem efeito no estado')
      const outro = B.cliente(s.porta, x.token); await outro.estado()
      for (const k of ['levels', 'inventory', 'story', 'vip', 'perfil', 'strategy', 'jobs', 'fav', 'tech']) assert.deepEqual(outro.s[k], x.s[k], 'outro aparelho difere em ' + k)
    } catch (e) { falhas.push(nome + ' ' + JSON.stringify(p ?? null).slice(0, 90) + ': ' + e.message.split('\n')[0]) }
    return r
  }
  const mudou = (k) => (d, a) => JSON.stringify(d[k]) !== JSON.stringify(a[k])
  try {
    await ligar(); const a = await cli(), b = await cli()
    // ---------- começo de jogo, sem bancada nenhuma ----------
    await faz(a, 'story', { op: 'prologo' }, (d) => d.story.prologo === true, 'abertura')
    
    await faz(a, 'build', { i: 1 }, (d) => d.jobs.some((j) => j.kind === 'build'), 'primeira obra')
    await avancar(30); await a.estado()
    await faz(a, 'collect', {}, (d, x) => sum(d.r) > sum(x.r), 'coleta da cidade')
    await faz(b, 'story', { op: 'pular' }, (d) => d.story.tutorial === 'pulado' && d.vip, 'pular o tutorial')
    await faz(b, 'story', { op: 'retomar' }, (d) => d.story.tutorial !== 'x', 'retomar o tutorial')
    await faz(b, 'story', { op: 'dicas', n: 1 }, (d) => d.story.soEssencial === true, 'conselhos')
    passo('tutorial online: abertura, primeira obra, coleta, pular e retomar')
    // ---------- cidade madura ----------
    await prepara(a, (g) => { g.levels = g.levels.map(() => 12); g.levels[0] = 14; delete g.layout; core.ensureLayout(g); g.tech[0] = 2; Object.assign(g.inventory, { mat1: 50 }); g.army = [2500, 800, 300, 50]; g.hurt = [200, 0, 0, 0]; g.r = g.r.map(() => 4e6); g.region.shield = 0; g.story.tutorial = 'concluido'; g.story.pacote = g.vip.pacote = true; g.story.premio = true
      for (const i of ['speed300', 'speed3600']) g.inventory[i] = 20 })
    await faz(a, 'vip', { op: 'diario' }, mudou('inventory'), 'itens VIP do dia')
    assert.equal((await a.manda('vip', { op: 'diario' })).error, 'REQUIREMENT', 'VIP do dia uma vez só')
    await avancar(1500); await faz(a, 'dailyItem', {}, mudou('inventory'), 'presente diário')
    const g = K.GOALS.findIndex((_, i) => K.goalState(a.s, i).pronta); assert(g >= 0); await faz(a, 'goal', { i: g }, mudou('goals'), 'meta do reino')
    for (const c of K.storyView(a.s).capitulos.filter((c) => c.liberado && c.completo && !c.resgatado).slice(0, 1)) await faz(a, 'story', { op: 'capitulo', id: c.id }, mudou('story'), 'capítulo')
    await faz(a, 'reward', {}, mudou('reward'), 'missão')
    const carta = (a.s.post || []).find((m) => Object.keys(m.itens || {}).length && !m.resgatado); if (carta) await faz(a, 'post', { op: 'coletar', id: carta.id }, mudou('inventory'), 'anexo do correio'); await faz(a, 'post', { op: 'lerTudo' }, null, 'ler o correio')
    passo('recompensas: VIP, presente diário, metas, missão, capítulo e correio, uma vez cada')
    await faz(a, 'build', { i: 1 }, mudou('jobs'), 'obra'); const obra = a.s.jobs.find((j) => j.kind === 'build')
    await faz(a, 'useItem', { item: 'speed300', i: obra.id, n: 1 }, mudou('inventory'), 'acelerador')
    const ag = K.names.findIndex((_, i) => !K.agendaPlano(a.s, i).erro); if (ag >= 0) { await faz(a, 'agenda', { i: ag }, (d) => d.agenda?.length === 1, 'agendar obra'); if (a.s.agenda?.length) await faz(a, 'agendaCancelar', { i: a.s.agenda[0].id }, (d) => !d.agenda?.length, 'cancelar agenda') }
    await faz(a, 'cancel', { i: obra.id }, mudou('jobs'), 'cancelar obra')
    const est = K.research.findIndex((_, i) => a.s.tech[i] < K.researchLimit(a.s, i) && !K.researchMissing(a.s, i).length); await faz(a, 'tech', { i: est }, mudou('jobs'), 'pesquisa')
    await faz(a, 'train', { i: 0, n: 20 }, mudou('jobs'), 'treino'); await faz(a, 'heal', { n: 100 }, mudou('jobs'), 'cura'); await faz(a, 'trap', { n: 5 }, mudou('jobs'), 'armadilhas')
    await faz(a, 'troca', { i: 0, para: 1, n: 5000 }, (d, x) => d.r[1] > x.r[1] - 1, 'troca no mercado')
    await faz(a, 'formation', { i: 2 }, (d) => d.strategy.formation === 2, 'formação'); await faz(a, 'fav', { p: [100, 100] }, mudou('fav'), 'favorito')
    await faz(a, 'wish', { i: 0 }, mudou('well'), 'desejo'); await faz(a, 'forge', { i: 0, line: 0, rarity: 0, tier: 0 }, mudou('jobs'), 'forja')
    await faz(a, 'perfil', { op: 'editar', nome: 'Isaura', faixa: 'adulto' }, (d) => d.perfil.nome === 'Isaura', 'perfil'); await faz(a, 'perfil', { op: 'privacidade', campo: 'descricao', valor: 'ninguem' }, mudou('perfil'), 'privacidade')
    passo('cidade: obra, acelerador, agenda, cancelamento, pesquisa, treino, cura, forja, mercado, desejo e perfil')
    // ---------- mapa ----------
    const [x0, y0] = a.s.base, w = s.mundo.mundo()
    let ponto; for (let r = 3; r < 40 && !ponto; r++) for (let x = x0 - r; x <= x0 + r; x++) { const p = [x, y0 + r]; if (x > 0 && x < 383 && p[1] < 383 && K.tile(p).k === 0 && K.nodeCapacity(p) > 0) { ponto = p; break } }
    await faz(a, 'march', { p: ponto, a: [200, 0, 0, 0], action: 'gather' }, mudou('jobs'), 'coleta no mapa')
    const depois = governors(s.mundo.mundo())[a.vaga], m = K.monstrosEntre(w, x0 - 25, y0 - 25, x0 + 25, y0 + 25).filter((m) => !K.cacaBloqueio(depois, m)).map((m) => ({ m, e: K.cacaEscala(w, depois, m) })).filter((x) => x.e?.r.win).sort((p, q) => K.distance(p.m.p, a.s.base) - K.distance(q.m.p, a.s.base))[0]
    assert(m, 'há criatura ao alcance'); await faz(a, 'march', { p: m.m.p, a: m.e.a, action: 'cacar', formation: m.e.formation || 0, alvo: m.m.id }, (d, x) => d.jobs.length > x.jobs.length && d.vigor?.n < 200, 'caçada com vigor')
    const j = a.s.jobs.find((j) => j.action === 'gather'); await avancar(1); await a.estado(); const ainda = a.s.jobs.find((x) => x.id === j?.id && x.kind !== 'back'); if (ainda) await faz(a, 'recall', { i: j.id }, mudou('jobs'), 'recuo da marcha')
    // 0.79: o reino online nasce sem rivais; os alvos do jogo são castelos de IA postos pela administração.
    await s.mundo.castelosIa(null, { acao: 'criar', quantidade: 12, nivel: 5, nivelAte: 9 }, () => ({ acao: 'ensaio:ia', alvo: 'castelos' })); await a.estado()
    const rival = a.s.bots.filter((q) => !q.human && !q.fora).sort((p, q) => K.distance(p.base, a.s.base) - K.distance(q.base, a.s.base))[0]; await faz(a, 'march', { p: rival.base, a: [1, 0, 0, 0], action: 'scout' }, mudou('jobs'), 'espionagem')
    await avancar(400); await a.estado()
    assert(a.s.mail.some((x) => x.action === 'scout'), 'relatório da espionagem'); assert(a.s.mail.some((x) => x.action === 'cacar' || /ca[çc]a/i.test(x.title)), 'relatório da caçada')
    { const c = K.cacaContratos(a.s).findIndex((c) => c.pronto); if (c >= 0) await faz(a, 'caca', { op: 'contrato', i: c }, mudou('inventory'), 'contrato de caça') }
    passo('mapa: caçada com vigor, coleta, recuo e espionagem, com relatórios')
    // ---------- aliança ----------
    await prepara(b, (q) => { q.levels = q.levels.map(() => 12); q.levels[0] = 14; delete q.layout; core.ensureLayout(q); q.r = q.r.map(() => 4e6); q.army = [2000, 500, 0, 0]; q.region.shield = 0 })
    await faz(a, 'allyCreate', { name: 'Guarda do Vale', tag: 'GDV' }, (d) => d.region.clan >= 0, 'fundar aliança'); await b.estado(); await faz(b, 'allyRequest', { n: a.s.region.clan }, null, 'pedir entrada')
    const vi = (eu, o) => eu.s.bots.findIndex((q) => String(q.base) === String(o.s.base)) + 1; await a.estado(); await faz(a, 'allyAccept', { i: vi(a, b) }, null, 'aceitar'); await b.estado(); assert.equal(b.s.region.clan, a.s.region.clan)
    await avancar(90); await faz(a, 'give', { i: 0 }, mudou('strategy'), 'contribuição'); await faz(b, 'build', { i: 1 }, mudou('jobs'), 'obra do aliado'); await faz(b, 'help', { i: b.s.jobs.find((j) => j.kind === 'build')?.id }, mudou('jobs'), 'ajuda da aliança')
    await avancar(1500); await b.estado(); await faz(a, 'send', { p: b.s.base, a: [1000, 0, 0, 0] }, (d, x) => d.jobs.length > x.jobs.length, 'caravana ao aliado')
    // 0.79: sem os rivais fundadores, a outra aliança é de outra pessoa.
    const c = await cli(); await prepara(c, (q) => { q.levels = q.levels.map(() => 12); q.levels[0] = 14; delete q.layout; core.ensureLayout(q); q.r = q.r.map(() => 4e6) }); await faz(c, 'allyCreate', { name: 'Vigia do Norte', tag: 'VDN' }, (d) => d.region.clan >= 0, 'segunda aliança'); await a.estado()
    { const outra = Object.keys(a.s.alliances.list).map(Number).find((n) => n !== a.s.region.clan); await faz(a, 'allyDiplomacy', { n: outra, stance: 1 }, mudou('alliances'), 'diplomacia') }
    await b.estado(); assert.equal(b.s.region.clan, a.s.region.clan)
    passo('aliança: fundação, entrada, contribuição, ajuda, caravana e diplomacia')
    // ---------- o que tem de estar fechado ----------
    assert.equal((await a.manda('admin', { target: 0, action: 'resource', i: 0, n: 1 })).error, 'FORBIDDEN'); for (const r of ['/admin', '/admin/loja', '/admin/social', '/admin/visao', '/loja/ensaio/pagar']) { const x = await a.pede(r, r.includes('pagar') ? { pedido: 'x', resultado: 'aprovado' } : undefined); assert(x.status >= 400, r + ' ' + x.status) }
    { const m = a.s.carteira?.saldo; const r = await a.pede('/loja/pedido', { pacote: 'x', chave: 'k' }); assert(r.status >= 400 || r.d.error, 'pacote pago fechado'); await a.estado(); assert.deepEqual(a.s.carteira?.saldo, m) }
    passo('ferramentas de desenvolvedor e pagamento fechados no reino online')
    // ---------- reinício ----------
    await a.estado(); const antes = structuredClone(a.s); await s.parar(); await ligar(); a.religar(s.porta); await a.estado()
    for (const k of ['levels', 'inventory', 'story', 'vip', 'perfil', 'goals', 'reward', 'tech', 'fav', 'region', 'post']) assert.deepEqual(a.s[k], antes[k], k + ' igual depois do reinício')
    passo('reinício do servidor: tudo o que foi feito continua lá')
    assert.deepEqual(falhas, [], falhas.length + ' sistema(s) com defeito:\n' + falhas.join('\n'))
    console.log('auditoria online OK · ' + usados.size + ' das ' + permitidos.size + ' ordens exercidas aqui')
  } catch (e) { console.error(e.message.slice(0, 3000), e.stack.split('\n').filter((l) => /testes/.test(l)).slice(0, 3).join('\n')); if (falhas.length) console.error('antes disso:\n' + falhas.join('\n')); process.exitCode = 1 }
  finally { await s?.parar().catch(() => {}); emissor.fechar(); await banco.fechar?.(); setTimeout(() => process.exit(), 500).unref() }
})()

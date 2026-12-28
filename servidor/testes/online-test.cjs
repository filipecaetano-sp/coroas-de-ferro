'use strict'
// Servidor online inteiro, por HTTP e WebSocket, com contas reais do formato do Supabase e PostgreSQL de verdade.
// O relógio do mundo é adiantado só aqui, pela opção `relogio`: não existe rota nem comando que faça isso em produção.
const assert = require('node:assert/strict'), crypto = require('node:crypto')
const B = require('./base.cjs'), core = require('../motor.cjs'), iniciar = require('../principal.cjs')
const { governors, sum, fromEntities } = core
const PORTAL = Function(require('node:fs').readFileSync(require('node:path').join(__dirname, '../../core.js'), 'utf8') + ';return{tile,home,nodeCapacity}')()
process.removeAllListeners('warning'); process.on('warning', () => {})
if (!process.env.VERBOSO) { const w = process.stdout.write.bind(process.stdout); process.stdout.write = (x, ...r) => /^\{"em"/.test(x) ? true : w(x, ...r); const e = process.stderr.write.bind(process.stderr); process.stderr.write = (x, ...r) => /^\{"em"/.test(x) ? true : e(x, ...r) }
let adianto = 0
const relogio = () => Date.now() + adianto, passo = (t) => console.log('ok ·', t)
;(async () => {
  const banco = await B.novoBanco(), emissor = await B.novoEmissor(banco.dono), fio = await B.novoFio(banco.url)
  let s, perdas = 0
  const ligar = async (mais) => { s = await iniciar(B.ambiente({ url: fio.url }, emissor, mais), { relogio, aoPerder: () => perdas++ }); return s }
  const cli = async () => { const p = await emissor.pessoa(), c = B.cliente(s.porta, p.token); c.id = p.id; const r = await c.entrar(); assert.equal(r.status, 200, JSON.stringify(r.d)); c.codigo = r.d.codigo; await c.estado(); c.vaga = governors(s.mundo.mundo()).findIndex((g) => String(g.base) === String(c.s.base)); return c }
  const avancar = async (min) => { for (let m = min; m > 0; m -= 60) { adianto += Math.min(m, 60) * 60000; await s.mundo.rodar() } }
  // Preparação da bancada: mexe direto na memória do servidor, como a semente de um teste de motor.
  const prepara = async (f) => { const w = s.mundo.mundo(); f(w); assert(core.valid(w), 'bancada válida'); governors(w).forEach((g) => (g.v = g.v)); adianto += 1000; await s.mundo.rodar() }
  const manda = async (c, t, p) => { await c.estado(); return c.manda(t, p) }
  const deve = async (c, t, p) => { const r = await manda(c, t, p); assert.equal(r.error, undefined, t + ' ' + JSON.stringify(p) + ' → ' + r.error); await c.estado(); return r }
  const doBanco = async () => fromEntities((await banco.dono.query('select id,tipo as type,dono as owner,corpo::text t from jogo.entidades')).rows.map((e) => ({ id: e.id, type: e.type, owner: e.owner, data: JSON.parse(e.t) })))
  try {
    await ligar()
    // ---------- identidade ----------
    {
      const p = await emissor.pessoa(), t = Math.floor(Date.now() / 1000), outra = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey, tenta = async (tk) => (await B.cliente(s.porta, tk).entrar()).status
      const partes = p.token.split('.'), trocado = JSON.parse(Buffer.from(partes[1], 'base64url')); trocado.sub = crypto.randomUUID()
      for (const [n, tk] of Object.entries({
        vazio: '', lixo: 'a.b.c', 'outra chave': emissor.token(p.id, {}, {}, outra), 'sem assinatura': Buffer.from('{"alg":"none"}').toString('base64url') + '.' + partes[1] + '.', 'identidade trocada': [partes[0], Buffer.from(JSON.stringify(trocado)).toString('base64url'), partes[2]].join('.'),
        vencido: emissor.token(p.id, { exp: t - 60 }), 'vida longa demais': emissor.token(p.id, { exp: t + 1e7 }), 'outro projeto': emissor.token(p.id, { iss: 'https://outro.supabase.co/auth/v1' }), 'outro público': emissor.token(p.id, { aud: 'x' }), anônimo: emissor.token(p.id, { is_anonymous: true }),
        'chave de serviço': emissor.token(p.id, { role: 'service_role' }), 'chave desconhecida': emissor.token(p.id, {}, { kid: 'x' }), 'algoritmo trocado': emissor.token(p.id, {}, { alg: 'HS256' }), 'futuro': emissor.token(p.id, { iat: t + 900, nbf: t + 900 }),
      })) assert.equal(await tenta(tk), 401, n)
      const sem = await emissor.pessoa({ semConfirmar: true }); assert.equal(await tenta(sem.token), 403, 'e-mail não confirmado')
      assert.equal(await tenta(emissor.token(crypto.randomUUID())), 403, 'usuário que não existe no Auth')
      assert.equal((await B.cliente(s.porta, p.token).estado()).status, 409, 'sem cidade ainda')
      for (let i = 0; i < 30; i++) await tenta(emissor.token(p.id, {}, { kid: 'k' + i })); assert(emissor.leituras() <= 3, 'chave inventada não vira rajada contra o Auth: ' + emissor.leituras())
      const mal = await fetch('http://127.0.0.1:' + s.porta + '/reino', { headers: { Origin: 'https://mal.example' } }); assert.equal(mal.status, 403); assert.equal(mal.headers.get('access-control-allow-origin'), null)
      const bom = await fetch('http://127.0.0.1:' + s.porta + '/state', { method: 'OPTIONS', headers: { Origin: 'https://game.invalid' } }); assert.equal(bom.status, 204); assert.equal(bom.headers.get('access-control-allow-origin'), 'https://game.invalid')
      passo('identidade: 14 credenciais falsas recusadas, e-mail por confirmar barrado, origem estranha barrada')
    }
    // ---------- ingresso ----------
    const [a, b, c, d] = await Promise.all([cli(), cli(), cli(), cli()])
    {
      const r = await Promise.all([1, 2, 3, 4, 5].map(() => a.entrar())); assert(r.every((x) => x.d.codigo === a.codigo && !x.d.nova))
      const p = await emissor.pessoa(), dois = [B.cliente(s.porta, p.token), B.cliente(s.porta, emissor.token(p.id))], e = await Promise.all(dois.map((x) => x.entrar()))
      assert.equal(e[0].d.codigo, e[1].d.codigo, 'dois aparelhos ao mesmo tempo, uma cidade')
      assert.equal(new Set([a, b, c, d].map((x) => String(x.s.base))).size, 4); assert.equal(new Set([a, b, c, d].map((x) => x.codigo)).size, 4)
      assert.equal(governors(s.mundo.mundo()).length, 18); assert.equal((await banco.dono.query('select count(*)::int n from jogo.vagas')).rows[0].n, 5)
      for (const x of [a, b]) assert(!JSON.stringify(x.s).includes(x.id), 'a identidade do Auth nunca aparece no estado')
      passo('ingresso: quatro cidades em casas distintas; pedidos simultâneos da mesma conta abrem uma só')
    }
    // ---------- estado e diferença ----------
    {
      await deve(a, 'build', { i: 1 }); const dif = await a.estado(); assert(dif.tamanho < 2500, 'diferença ' + dif.tamanho)
      const cheio = B.cliente(s.porta, emissor.token(a.id)); await cheio.estado(); const menos = ({ t, used, r, stock, stockCarry, activity, ...o }) => o
      await a.estado(); assert.deepEqual(menos(JSON.parse(JSON.stringify(a.s))), menos(cheio.s), 'diferenças somadas dão o estado inteiro')
      a.vista = 1; const x = await a.estado(); assert(x.d.inteiro, 'marca desconhecida recebe tudo')
      const outro = a.s.bots.find((g) => String(g.base) === String(b.s.base)); assert(outro.human)
      assert(!/"army"|"r":|"stock"|"mail"|"inventory"|"faixa"|"audit"|"ledger"/.test(JSON.stringify(outro)), 'cidade alheia só com o que é público')
      passo('sincronização: ' + dif.tamanho + ' bytes de diferença contra ' + x.tamanho + ' do estado inteiro; nada privado de terceiros')
    }
    // ---------- ordens ----------
    {
      const antes = a.s.r.slice()
      assert.equal((await manda(a, 'admin', { target: 0, action: 'resource', i: 0, n: 1e6 })).error, 'FORBIDDEN')
      for (const [t, p] of [['fav', { p: [1, 1], r: [9e9, 9e9, 9e9, 9e9], army: [9e9, 0, 0, 0] }], ['train', { i: 0, n: 1e9 }], ['train', { i: 0, n: -50 }], ['march', { p: b.s.base, a: [1e9, 0, 0, 0], action: 'raid', confirm: true }], ['troca', { i: 0, para: 1, n: 1e15 }], ['collect', null], ['useItem', { item: '__proto__', n: 1 }], ['loja', { op: 'entregar', id: 'x' }], ['advanceTime', { n: 60 }]]) await manda(a, t, p)
      await a.estado(); assert(a.s.r.every((n, i) => n <= antes[i] + 2000) && sum(a.s.army) < 1e4, 'nada inventado entrou')
      assert.equal((await a.pede('/loja/comprar', { p: 1 })).status, 403)
      for (const corpo of ['[]', '{', '"x"']) assert.equal((await fetch('http://127.0.0.1:' + s.porta + '/command', { method: 'POST', headers: { Authorization: 'Bearer ' + a.token }, body: corpo })).status, 400)
      assert.equal((await fetch('http://127.0.0.1:' + s.porta + '/command', { method: 'POST', headers: { Authorization: 'Bearer ' + a.token }, body: 'x'.repeat(9000) })).status, 413)
      const o = a.ordem('fav', { p: [10, 10] }), rs = await Promise.all([o, o, o].map((x) => a.pede('/command', x))); assert(rs.every((x) => JSON.stringify(x.d.r) === JSON.stringify(rs[0].d.r)))
      assert.equal(a.s.fav.filter((p) => String(p) === '10,10').length, 1)
      assert.equal((await a.pede('/command', { ...o, payload: { p: [11, 11] } })).d.r.error, 'REUSED_ID'); assert.equal((await a.pede('/command', { ...o, commandId: 'outro' })).d.r.error, 'STALE_VERSION')
      assert.deepEqual((await a.pede('/receipt/' + o.commandId)).d.r, rs[0].d.r); assert.equal((await b.pede('/receipt/' + o.commandId)).d.r, null, 'recibo alheio não aparece')
      passo('ordens: valores inventados sem efeito, repetição com um só efeito, identificador reutilizado e versão velha recusados')
    }
    // ---------- disputa ----------
    let ponto
    await prepara((w) => { for (const x of [a, b, c, d]) { const g = governors(w)[x.vaga]; g.levels[0] = 15; g.levels[14] = g.levels[12] = 5; delete g.layout; core.ensureLayout(g); g.army = [600, 100, 0, 0]; g.r = [90000, 90000, 90000, 90000]; g.region.shield = 0; g.v++ } })
    {
      await a.estado(); assert.equal(a.s.levels[0], 15)
      for (let r = 2; r < 60 && !ponto; r++) for (let x = a.s.base[0] - r; x <= a.s.base[0] + r; x++) { const p = [x, a.s.base[1] + r]; if (x > 0 && x < 383 && p[1] < 383 && PORTAL.tile(p).k === 0 && PORTAL.nodeCapacity(p) > 0) { ponto = p; break } }
      const saldo = async () => { let n = 0; for (const x of [a, b, c, d]) { await x.estado(); n += x.s.mail.filter((m) => m.action === 'gather' && m.title === 'Retorno à cidade').reduce((k, m) => k + sum(m.loot || []), 0) } return n }
      const idas = await Promise.all([a, b, c, d].map((x) => manda(x, 'march', { p: ponto, a: [300, 0, 0, 0], action: 'gather' }))); assert(idas.every((r) => !r.error), JSON.stringify(idas.map((r) => r.error)))
      let vistas = 0; for (let m = 0; m < 240; m += 5) { await avancar(5); for (const x of [a, b, c, d]) { await x.estado(); for (const g of x.s.bots) for (const j of g.jobs) if (j.kind === 'hold' && j.action === 'gather' && String(j.p) === String(ponto)) { vistas++; assert.equal(sum(j.a) + sum(j.loot), 0, 'tropa alheia oculta') } } }
      await avancar(1200); const total = await saldo(); assert(total > 0 && total <= PORTAL.nodeCapacity(ponto), total + ' de ' + PORTAL.nodeCapacity(ponto)); assert(vistas > 0)
      passo('coleta disputada por quatro contas: ' + total + ' de ' + PORTAL.nodeCapacity(ponto) + ' do ponto, sem revelar tropas')
    }
    {
      const tropas = (x) => sum(x.s.army) + sum(x.s.hurt) + x.s.jobs.reduce((n, j) => n + (j.p ? sum(j.a || [0]) + sum(j.wounds || [0]) : j.kind === 'heal' ? sum(j.a || [0]) : 0), 0)
      await prepara((w) => { for (const x of [a, b, c]) { const g = governors(w)[x.vaga]; g.region.shield = 0; g.v++ } })
      for (const x of [a, b, c]) await x.estado(); const antes = [a, b, c].map(tropas), madeira = [a, b].map((x) => x.s.r[0])
      const espia = await manda(d, 'march', { p: c.s.base, a: [1, 0, 0, 0], action: 'scout' }), ws = c.ouvir(); await B.espera(100)
      const ida = await Promise.all([a, b].map((x) => manda(x, 'march', { p: c.s.base, a: [200, 50, 0, 0], action: 'raid', confirm: true })))
      assert(ida.every((r) => !r.error), 'ataque entre contas: ' + JSON.stringify([espia.error, ...ida.map((r) => r.error)]))
      await c.estado(); assert(c.s.bots.some((g) => g.jobs.some((j) => j.action === 'raid')), 'o alvo vê o ataque a caminho'); await B.espera(100); assert(ws.m.length > 1, 'aviso ao alvo pela conexão aberta'); ws.ws.close()
      await avancar(1500); for (const x of [a, b, c]) await x.estado()
      ;[a, b, c].forEach((x, i) => assert(tropas(x) <= antes[i], 'tropas não surgem')); assert(c.s.mail.some((m) => ['Cidade saqueada', 'Defesa vitoriosa'].includes(m.title)))
      for (const x of [a, b]) assert(x.s.mail.some((m) => m.action === 'raid' && String(m.p) === String(c.s.base)))
      assert.equal(espia.error, undefined, 'espionagem entre contas: ' + espia.error); await d.estado(); assert(d.s.mail.some((m) => m.action === 'scout')); void madeira
      passo('guerra entre contas: dois ataques à mesma cidade, aviso ao alvo, relatórios dos três lados e espionagem')
    }
    // ---------- aliança ----------
    {
      const vi = (eu, outro) => eu.s.bots.findIndex((g) => String(g.base) === String(outro.s.base)) + 1
      await prepara((w) => { for (const x of [a, b, c, d]) { const g = governors(w)[x.vaga]; g.army = [600, 100, 0, 0]; g.r = [90000, 90000, 90000, 90000]; g.v++ } })
      await deve(a, 'allyCreate', { name: 'Guarda do Vale', tag: 'GDV' }); const A = a.s.region.clan
      assert((await manda(b, 'allyCreate', { name: 'Guarda do Vale', tag: 'XXX' })).error); await deve(b, 'allyRequest', { n: A }); assert.notEqual(b.s.region.clan, A)
      assert.equal((await manda(c, 'allyAccept', { i: vi(c, b) })).error, 'REQUIREMENT'); await a.estado(); await deve(a, 'allyAccept', { i: vi(a, b) }); await b.estado(); assert.equal(b.s.region.clan, A)
      assert.equal((await manda(b, 'allyKick', { i: vi(b, a) })).error, 'REQUIREMENT')
      await deve(b, 'march', { p: a.s.base, a: [100, 0, 0, 0], action: 'assist' }); await avancar(20); await a.estado(); assert(a.s.bots.some((g) => g.jobs.some((j) => j.action === 'assist' && sum(j.a) === 100)), 'anfitrião vê o reforço')
      const v = a.s.v, duplo = await Promise.all([['allyTransfer', vi(a, b)], ['allyRole', vi(a, b)]].map(([t, i]) => a.pede('/command', { ...a.ordem(t, { i }), expectedVersion: v }))); assert.equal(duplo.filter((x) => !x.d.r.error).length, 1, 'duas ordens de liderança juntas: uma passa')
      assert(a.s.alliances.list[A]); passo('aliança entre contas: criação, pedido, aceite, cargo, reforço e ordens concorrentes')
    }
    // ---------- convívio ----------
    const fala = (x, canal, texto) => x.pede('/chat/enviar', { canal, texto, cid: crypto.randomUUID() }), le = async (x, canal) => (await x.pede('/chat/ler?canal=' + encodeURIComponent(canal) + '&desde=0')).d.msgs?.map((m) => m.texto)
    {
      assert.equal((await fala(a, 'global', 'oi')).d.error, 'IDADE')
      for (const [x, n] of [[a, 'Isaura'], [b, 'Berengar'], [c, 'Catarina']]) await deve(x, 'perfil', { op: 'editar', nome: n, faixa: 'adulto' })
      assert.equal((await fala(a, 'global', 'Salve, reino')).d.id, 1); assert.deepEqual(await le(d, 'global'), ['Salve, reino'])
      assert.equal((await fala(b, 'privado:' + a.codigo, 'segredo')).d.error, 'PRIVACIDADE')
      await b.pede('/social/acao', { op: 'pedir', c: a.codigo }); await a.pede('/social/acao', { op: 'aceitar', c: b.codigo }); { const r = await fala(b, 'privado:' + a.codigo, 'segredo'); assert.equal(r.d.error, undefined, r.d.error) } assert.equal((await banco.dono.query("select count(*)::int n from jogo.mensagens")).rows[0].n, 2, 'gravadas antes da resposta')
      assert.equal((await a.pede('/admin/social')).status, 403); assert.equal((await a.pede('/admin/visao')).status, 403); assert.equal((await a.pede('/admin/banir', { c: b.codigo, motivo: 'abuso', horas: 1 })).status, 403)
      assert.equal((await d.pede('/social/perfil?c=' + a.codigo)).d.perfil.nome, 'Isaura')
      passo('convívio: chat do reino e privado gravados, idade exigida, administração fechada a jogadores')
    }
    // ---------- conexão viva ----------
    {
      assert.equal(await Promise.race([a.ouvir('https://mal.example').fim, B.espera(2000)]), 1006); assert.equal(await a.ouvir(undefined, 'falso').fim, 4001)
      const curto = a.ouvir(undefined, emissor.token(a.id)); await B.espera(80); assert.equal(curto.m.length, 1); curto.ws.send(b.token); assert.equal(await curto.fim, 4001, 'conexão não troca de conta')
      const sai = B.cliente(s.porta, emissor.token(a.id)), w1 = sai.ouvir(); await B.espera(80); assert.equal((await sai.pede('/conta/sair', {})).status, 200); assert.equal(await w1.fim, 4001); assert.equal((await sai.estado()).status, 401, 'token de sessão encerrada não vale mais'); assert.equal((await a.estado()).status, 200, 'o outro aparelho segue')
      passo('conexão viva: origem e token conferidos, saída derruba só aquela sessão')
    }
    // ---------- queda do banco ----------
    {
      await prepara((w) => { const g = governors(w)[a.vaga]; g.r = [90000, 90000, 90000, 90000]; g.v++ }); await a.estado()
      const envios = []
      for (let i = 0; i < 12; i++) {
        // Alterna rede fora do ar e resposta perdida depois de o banco já ter gravado.
        await a.estado(); const ida = a.pede('/command', a.ordem('fav', { p: [20 + i, 20] }))
        fio.modo = i % 2 ? 'fora' : 'mudo'; fio.derruba && i % 2 && fio.derruba(); await B.espera(60); fio.modo = 'bom'
        envios.push((await ida).d.r)
      }
      assert(envios.every((r) => !r.error), JSON.stringify(envios.map((r) => r.error))); assert(fio.cortes > 0 && s.mundo.medidas.reenvios > 3)
      await a.estado(); for (let i = 0; i < 12; i++) assert(a.s.fav.filter((p) => String(p) === 20 + i + ',20').length <= 1)
      const n = (await banco.dono.query("select comando,count(*)::int n from jogo.operacoes group by comando having count(*)>1")).rows; assert.deepEqual(n, []); assert.equal(perdas, 0)
      passo('rede do banco cortada doze vezes durante ordens, seis delas depois de gravar: ' + s.mundo.medidas.reenvios + ' reenvios, nenhuma perdida ou repetida')
    }
    // ---------- reinício e tempo desconectado ----------
    {
      await a.estado(); const obra = await manda(a, 'build', { i: 1 }), o = a.ordem('fav', { p: [77, 77] }), r = (await a.pede('/command', o)).d.r, foto = JSON.stringify(governors(s.mundo.mundo())[a.vaga].army), nivel = a.s.levels[1]
      assert.equal(obra.error, undefined, 'obra ' + obra.error); const mem = JSON.stringify(core.toEntities(s.mundo.mundo(), false)); await s.parar(); assert.deepEqual(core.toEntities(await doBanco(), false).length, JSON.parse(mem).length)
      adianto += 3 * 86400000; await ligar(); for (const z of [a, b, c, d]) z.religar(s.porta)
      await s.mundo.rodar(); assert.equal((await a.entrar()).d.codigo, a.codigo); await a.estado(); assert.equal(JSON.stringify(a.s.army), foto); assert.equal(a.s.levels[1], nivel + 1, 'a obra terminou com todos desconectados')
      assert.deepEqual((await a.pede('/command', o)).d.r, r, 'recibo sobrevive ao reinício'); assert.deepEqual(await le(d, 'global'), ['Salve, reino']); assert.deepEqual(await le(a, 'privado:' + b.codigo), ['segredo'])
      const novo = B.cliente(s.porta, emissor.token(a.id)); assert.equal((await novo.entrar()).d.codigo, a.codigo); await novo.estado(); assert.deepEqual(novo.s.base, a.s.base)
      passo('reinício após três dias: progresso concluído fora do ar, recibos e conversas intactos, outro aparelho encontra a mesma cidade')
    }
    // ---------- dois servidores ----------
    {
      const velho = s; await ligar(); const x = B.cliente(velho.porta, a.token); await x.estado(); const r = await x.pede('/command', x.ordem('fav', { p: [88, 88] })); assert.equal(r.status, 503); assert.equal(perdas >= 1, true); assert.equal((await x.pede('/saude')).status, 503)
      const y = B.cliente(s.porta, a.token); await y.estado(); assert(!y.s.fav.some((p) => String(p) === '88,88')); assert.equal((await y.manda('fav', { p: [89, 89] })).error, undefined); await velho.parar()
      for (const z of [a, b, c, d]) z.religar(s.porta)
      passo('dois servidores no mesmo reino: só o mais novo grava, o antigo para')
    }
    // ---------- moderação ----------
    {
      await banco.dono.query("insert into jogo.papeis values($1,'administrador'),($2,'moderador')", [d.id, c.id]); await s.parar(); await ligar()
      for (const z of [a, b, c, d]) z.religar(s.porta); await d.estado()
      assert.equal((await d.pede('/admin/visao')).d.ocupadas, 5); assert.equal((await manda(d, 'admin', { target: 0, action: 'resource', i: 0, n: 5 })).error, 'FORBIDDEN', 'nem administrador cria recurso')
      assert.equal((await c.pede('/admin/banir', { c: b.codigo, motivo: 'ofensas', horas: 1 })).status, 403, 'moderador não bane'); const w = b.ouvir(); await B.espera(80)
      assert.equal((await d.pede('/admin/banir', { c: b.codigo, motivo: 'ofensas', horas: 1 })).status, 200); assert.equal(await w.fim, 4003); const r = await b.pede('/state'); assert.equal(r.status, 403); assert.equal(r.d.error, 'BANIDA'); assert(r.d.ate > Date.now())
      await s.parar(); await ligar(); for (const z of [a, b, c, d]) z.religar(s.porta); assert.equal((await b.pede('/state')).status, 403, 'vale depois de reiniciar')
      assert.equal((await d.pede('/admin/liberar', { c: b.codigo })).status, 200); assert.equal((await b.estado()).status, 200)
      assert((await banco.dono.query("select count(*)::int n from jogo.auditoria where acao in ('banir','liberar') and ator=$1", [d.id])).rows[0].n === 2)
      passo('moderação: papéis só pelo banco, banimento derruba a conexão, sobrevive ao reinício e fica na auditoria')
    }
    // ---------- exclusão ----------
    {
      const velha = B.cliente(s.porta, emissor.token(b.id, { amr: [{ method: 'oauth', timestamp: Math.floor(Date.now() / 1000) - 7200 }] })); assert.equal((await velha.pede('/conta/excluir', { confirmacao: 'EXCLUIR' })).d.error, 'ENTRE_DE_NOVO')
      assert.equal((await b.pede('/conta/excluir', {})).d.error, 'CONFIRMACAO'); assert.equal((await b.pede('/conta/excluir', { confirmacao: 'EXCLUIR' })).status, 200); assert.equal((await b.estado()).status, 401)
      assert.equal((await banco.dono.query('select count(*)::int n from auth.users where id=$1', [b.id])).rows[0].n, 0); assert.equal((await banco.dono.query('select count(*)::int n from jogo.mensagens where autor=$1', [b.vaga])).rows[0].n, 0)
      assert(!governors(s.mundo.mundo())[b.vaga].human); assert(!JSON.stringify(await doBanco()).includes('Berengar'), 'nome apagado de todo o reino'); assert.equal((await B.cliente(s.porta, emissor.token(b.id)).entrar()).status, 403)
      // Queda entre o pedido e o fim: a partida seguinte conclui.
      await banco.dono.query('update jogo.contas set exclusao_pedida_em=now() where id=$1', [c.id]); await banco.dono.query('delete from auth.users where id=$1', [d.id]); await s.parar(); await ligar()
      assert.equal((await banco.dono.query('select count(*)::int n from auth.users where id=$1', [c.id])).rows[0].n, 0); for (const x of [c, d]) assert(!governors(s.mundo.mundo())[x.vaga].human)
      a.religar(s.porta); await a.estado(); assert.equal(a.s.levels[0], 15); await avancar(600); assert(core.valid(s.mundo.mundo()))
      passo('exclusão: exige entrada recente e confirmação, apaga identidade, conversas e nome; interrompida, termina na partida')
    }
    // ---------- limites ----------
    {
      await s.parar(); await ligar({ LIMITE_VEZES: '1', VAGAS: '3', VERSAO_MINIMA: '79' }); const x = B.cliente(s.porta, a.token); assert.equal((await x.estado({ 'X-Versao': '81' })).status, 426, 'o piso da cidade por territórios não se rebaixa pelo painel'); assert.equal((await x.estado({ 'X-Versao': '82' })).status, 200)
      await s.parar(); await ligar({ LIMITE_VEZES: '1', VAGAS: '3', VERSAO_MINIMA: '83' }); x.religar(s.porta); assert.equal((await x.estado({ 'X-Versao': '82' })).status, 426); assert.equal((await x.estado({ 'X-Versao': '83' })).status, 200)
      await cli(); const cheio = await emissor.pessoa(); assert.equal((await B.cliente(s.porta, cheio.token).entrar()).d.error, 'REINO_CHEIO')
      const rs = await Promise.all(Array.from({ length: 70 }, () => x.pede('/state'))); assert(rs.some((r) => r.status === 429) && rs.some((r) => r.status === 200)); assert.equal(rs.find((r) => r.status === 429).r.headers.get('retry-after'), '2')
      passo('limites: versão mínima, reino cheio e excesso de pedidos')
    }
    console.log('servidor online OK')
  } finally { await s?.parar().catch(() => {}); emissor.fechar(); fio.fechar(); await banco.largar() }
})().catch((e) => { console.error(e); process.exit(1) })

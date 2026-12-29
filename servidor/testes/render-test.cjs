'use strict'
// Hospedagem gerenciada (Render): variáveis, porta aberta antes do mundo, sono, troca de versão, banco fora na partida e endereço do jogador.
const assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs'), { spawn } = require('node:child_process')
const B = require('./base.cjs'), config = require('../config.cjs'), iniciar = require('../principal.cjs')
const passo = (t) => console.log('ok ·', t), REF = 'abcdefghijklmnopqrst'
;(async () => {
  // configuração, com os mesmos nomes do painel
  const painel = { RENDER: 'true', PORT: '10000', RENDER_EXTERNAL_URL: 'https://coroas.onrender.com', AMBIENTE: 'teste', SUPABASE_URL: `https://${REF}.supabase.co`, BANCO_URL: `postgresql://postgres.${REF}:[YOUR-PASSWORD]@aws-0-sa-east-1.pooler.supabase.com:5432/postgres`, BANCO_SENHA: 'a/b@c:d' }
  const c = config(painel)
  assert.deepEqual([c.porta, c.escuta, c.publica, c.vagas], [10000, '0.0.0.0', 'https://coroas.onrender.com', 30])
  const u = new URL(c.banco); assert.equal(u.username, 'coroas_servidor.' + REF); assert.equal(decodeURIComponent(u.password), 'a/b@c:d'); assert(!c.banco.includes('YOUR')); assert(fs.readFileSync(c.bancoCa, 'utf8').includes('BEGIN CERTIFICATE'))
  assert.throws(() => config({ ...painel, BANCO_SENHA: '' }), /BANCO_SENHA/)
  for (const ruim of [painel.BANCO_URL.replace('5432', '6543'), `postgresql://postgres:[YOUR-PASSWORD]@db.${REF}.supabase.co:5432/postgres`, painel.BANCO_URL.replace('pooler.supabase.com', 'pooler.supabase.com.mal.example')]) assert.throws(() => config({ ...painel, BANCO_URL: ruim }), /Session pooler/)
  const { RENDER, ...fora } = painel; assert.equal(config(fora).escuta, '127.0.0.1', 'fora da hospedagem gerenciada nada escuta para fora'); assert.equal(config(fora).publica, '')
  passo('variáveis do painel: porta, endereço, usuário limitado e certificado')

  const b = await B.novoBanco(), em = await B.novoEmissor(b.dono), fio = await B.novoFio(b.url), vivos = []; let p
  const env = { RENDER: 'true', RENDER_EXTERNAL_URL: 'https://coroas.onrender.com', SUPABASE_URL: em.url, SUPABASE_CHAVE_PUBLICA: 'sb_publishable_x', BANCO_URL: fio.url }
  const porta = () => new Promise((ok) => { const s = require('node:net').createServer().listen(0, () => { const n = s.address().port; s.close(() => ok(n)) }) })
  const liga = async () => {
    const PORT = String(await porta()), f = spawn(process.execPath, ['--no-warnings', '--max-old-space-size=320', path.join(__dirname, '../principal.cjs')], { env: { PATH: process.env.PATH, ...env, PORT } }); let t = ''
    f.porta = Number(PORT); f.fim = new Promise((r) => f.on('exit', (cod, s) => r(cod ?? s))); f.texto = () => t
    f.stdout.on('data', (d) => (t += d)); f.stderr.on('data', (d) => (t += d)); f.diz = async (e) => { for (let i = 0; i < 400; i++) { if (t.includes(`"evento":"${e}"`)) return; await B.espera(25) } throw Error('não disse ' + e + '\n' + t) }
    return (p = f)
  }
  const pede = (n, rota, cab = {}) => fetch('http://127.0.0.1:' + n + rota, { headers: { Origin: 'https://game.invalid', ...cab } })
  // Como o aplicativo: se o mundo andou entre a consulta e a ordem, consulta de novo.
  const ordena = async (c, ...o) => { for (let n = 0; ; n++) { await c.estado(); const r = await c.manda(...o); if (r.error !== 'STALE_VERSION' || n > 4) return r } }
  try {
    // banco fora na partida: a porta abre, diz que acorda, e entra sozinho
    fio.modo = 'fora'; await liga(); await p.diz('banco_sem_resposta')
    let r = await pede(p.porta, '/saude'); assert.equal(r.status, 503); assert.deepEqual(await r.json(), { error: 'ACORDANDO' }); assert.equal(r.headers.get('access-control-allow-origin'), 'https://game.invalid')
    r = await fetch('http://127.0.0.1:' + p.porta + '/state', { method: 'OPTIONS', headers: { Origin: 'https://game.invalid' } }); assert.equal(r.status, 204); assert.match(r.headers.get('access-control-allow-headers'), /x-vista/)
    assert.equal((await pede(p.porta, '/state', { Origin: 'https://mal.example' })).headers.get('access-control-allow-origin'), null)
    fio.modo = 'bom'; await p.diz('atendendo'); r = await pede(p.porta, '/saude'); assert.equal(r.status, 200); assert.equal((await r.json()).versao, require('../package.json').version)
    assert.deepEqual((await b.dono.query('select url from public.reinos_publicos')).rows, [{ url: 'https://coroas.onrender.com' }]); passo('banco fora na partida: responde "acordando", espera e publica o próprio endereço')

    // sono: SIGTERM, dias depois acorda com tudo
    const eu = await em.pessoa(), j = B.cliente(p.porta, eu.token); await j.entrar(); await j.estado(); assert.equal((await ordena(j, 'perfil', { op: 'editar', nome: 'Isaura', faixa: 'adulto' })).error, undefined); assert.equal((await ordena(j, 'build', { i: 1 })).error, undefined)
    const nivel = j.s.levels[1]; p.kill('SIGTERM'); assert.equal(await p.fim, 0)
    await liga(); await p.diz('atendendo'); j.religar(p.porta); await j.estado(); assert.equal(j.s.perfil.nome, 'Isaura'); assert(j.s.levels[1] >= nivel); assert(j.s.t > 0); passo('sono e volta: a cidade está igual e o relógio seguiu')
    // morte sem aviso logo depois da resposta
    const x = await ordena(j, 'fav', { p: [7, 8] }); assert.equal(x.error, undefined); p.kill('SIGKILL'); await p.fim; await liga(); await p.diz('atendendo'); j.religar(p.porta); await j.estado(); assert(JSON.stringify(j.s.favorites ?? j.s).includes('[7,8]')); passo('morte sem aviso: o que foi aceito está lá')

    // sono longo interrompido no meio: recomeça de onde parou, e responde enquanto isso
    p.kill('SIGTERM'); await p.fim; const b2 = await B.novoBanco(), em2 = await B.novoEmissor(b2.dono); let t = Date.now() - 60 * 86400000 - 12345
    try {
      const s = await iniciar(B.ambiente(b2, em2), { relogio: () => t }), q = B.cliente(s.porta, (await em2.pessoa()).token); await q.entrar(); await q.estado(); await s.parar()
      env.BANCO_URL = b2.url; env.SUPABASE_URL = em2.url; await liga(); await p.diz('reino_aberto'); const revs = async () => Number((await b2.dono.query('select rev from jogo.reinos')).rows[0].rev), antes = await revs()
      while (await revs() < antes + 5) await B.espera(10)
      r = await pede(p.porta, '/saude'); assert.equal(r.status, 200); assert.equal((await r.json()).acordando, true); assert.equal((await pede(p.porta, '/reino')).status, 503); p.kill('SIGKILL'); await p.fim
      await liga(); await p.diz('atendendo'); const horas = Number(/"tempo_recuperado","horas":(\d+)/.exec(p.texto())[1]); assert(horas < 60 * 24 - 100 && horas > 24, 'recomeçou do meio: ' + horas); q.religar(p.porta); await q.estado(); assert(Math.abs(q.s.t - Date.now()) < 5000); p.kill('SIGTERM'); await p.fim
    } finally { await b2.largar(); em2.fechar() }
    env.BANCO_URL = fio.url; env.SUPABASE_URL = em.url; await liga(); await p.diz('atendendo'); passo('60 dias dormindo: volta em fatias, retoma depois de uma queda e responde nesse meio-tempo')

    // endereço do jogador: o cabeçalho que o cliente pode forjar não conta
    const bate = async (cab) => { const n = {}; await Promise.all(Array.from({ length: 200 }, async (_, i) => { const s = (await pede(p.porta, '/reino', cab(i))).status; n[s] = (n[s] || 0) + 1 })); return n }
    const forjado = await bate((i) => ({ 'x-forwarded-for': '9.9.9.' + i, 'cf-connecting-ip': '1.1.1.1' })); assert(forjado[429] > 60, JSON.stringify(forjado))
    assert.equal((await pede(p.porta, '/reino', { 'cf-connecting-ip': '2.2.2.2' })).status, 200); passo('limite por jogador, sem confiar em x-forwarded-for')

    // troca de versão: o novo assume, o antigo fica quieto e saudável até ser desligado
    const antigo = p; await liga(); await p.diz('atendendo'); const velho = B.cliente(antigo.porta, eu.token)
    for (let i = 0; i < 40 && !antigo.texto().includes('"substituido"'); i++) { await velho.pede('/chat/enviar', { canal: 'global', texto: 'Oi ' + i, cid: 'z' + i }); await B.espera(50) }
    await antigo.diz('substituido'); r = await pede(antigo.porta, '/saude'); assert.equal(r.status, 200); assert.equal((await r.json()).substituido, true)
    r = await velho.estado(); assert.equal(r.status, 503); assert.equal(r.d.error, 'ACORDANDO'); assert.equal(antigo.exitCode, null)
    j.religar(p.porta); await j.estado(); assert.equal((await ordena(j, 'fav', { p: [9, 9] })).error, undefined); antigo.kill('SIGTERM'); assert.equal(await antigo.fim, 0); passo('troca de versão sem disputa: o antigo não responde com memória velha nem é religado')
    // a versão nova não vingou: o antigo volta a assumir
    const saidas = [], s1 = await iniciar(B.ambiente(b, em, { RENDER: 'true', PORT: '0' }), { sair: (n) => saidas.push(n), esperaTroca: 300 }); vivos.push(s1)
    p.kill('SIGKILL'); await p.fim; await liga(); await p.diz('atendendo'); const k = B.cliente(s1.porta, eu.token); await k.pede('/chat/enviar', { canal: 'global', texto: 'De novo', cid: 'n1' }); await B.espera(500); assert.deepEqual(saidas, [70]); passo('sem ser desligado, o antigo reinicia para reassumir')

    // banco cai com o serviço no ar: não vale a pena religar
    fio.modo = 'fora'; fio.derruba(); const ordem = j.religar(p.porta); void ordem; await B.espera(1500); r = await pede(p.porta, '/saude'); assert.equal(r.status, 200); fio.modo = 'bom'; passo('banco fora do ar não faz a plataforma religar o serviço')
    // segredo não aparece em registro
    assert(!p.texto().includes('so-de-teste') && !p.texto().includes(eu.token.slice(-20))); fio.fechar(); p.kill('SIGKILL'); await p.fim
    await assert.rejects(async () => { env.BANCO_URL = b.url.replace('coroas_servidor', 'nao_existe'); await liga(); const cod = await p.fim; throw Error('saiu ' + cod) }, /saiu 1/); passo('usuário errado encerra com o motivo no registro')
    console.log('hospedagem gerenciada OK')
  } finally { p?.kill('SIGKILL'); for (const s of vivos) await s.parar().catch(() => {}); em.fechar(); fio.fechar(); await b.largar() }
})().then(() => process.exit(0), (e) => { console.error(e); process.exit(1) })

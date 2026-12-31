'use strict'
// Central de administração, relatos, presença, avisos, ajustes remotos e diagnóstico, com o servidor e o PostgreSQL de verdade.
const assert = require('node:assert/strict'), crypto = require('node:crypto'), fs = require('node:fs'), os = require('node:os'), path = require('node:path')
const JPEG = Buffer.from('/9j/4AAQSkZJRgABAQAAAAAAAAD/2wBDABQODxIPDRQSEBIXFRQYHjIhHhwcHj0sLiQySUBMS0dARkVQWnNiUFVtVkVGZIhlbXd7gYKBTmCNl4x9lnN+gXz/2wBDARUXFx4aHjshITt8U0ZTfHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHx8fHz/wAARCAAgADADASIAAhEBAxEB/8QAFgABAQEAAAAAAAAAAAAAAAAAAAMF/8QAFRABAQAAAAAAAAAAAAAAAAAAABL/xAAXAQEBAQEAAAAAAAAAAAAAAAAABgEF/8QAFREBAQAAAAAAAAAAAAAAAAAAABT/2gAMAwEAAhEDEQA/AMiikqKZMo6FaKSoomKFaKSoomKEqKTopRTOFQpRSdFExQpRSdFExQ//2Q==', 'base64')
const B = require('./base.cjs'), core = require('../motor.cjs'), iniciar = require('../principal.cjs'), copia = require('../copia.cjs')
process.removeAllListeners('warning'); process.on('warning', () => {})
const linhas = []
if (!process.env.VERBOSO) for (const f of [process.stdout, process.stderr]) { const w = f.write.bind(f); f.write = (x, ...r) => /^\{"em"/.test(x) ? (linhas.push(String(x)), true) : w(x, ...r) }
const passo = (t) => console.log('ok ·', t)
const NOVAS = ['atividade', 'feedbacks', 'feedback_imagens', 'pesquisas', 'advertencias', 'avisos', 'ajustes', 'falhas']
;(async () => {
  // O reino publicado recebe o servidor novo antes da migração: começa igual, com um banco que só tem a primeira.
  const banco = await B.novoBanco(true), emissor = await B.novoEmissor(banco.dono), arquivos = fs.readdirSync(B.migracoes).sort()
  await banco.dono.query('create schema auth; create table auth.users(id uuid primary key, email text, email_confirmed_at timestamptz, is_anonymous boolean not null default false)')
  const migra = (f) => banco.dono.query(fs.readFileSync(path.join(B.migracoes, f), 'utf8'))
  await migra(arquivos[0]); await banco.dono.query("alter role coroas_servidor login password 'so-de-teste'")
  let s, adianto = 0
  const central = { esperaMs: 0, diagnosticoMs: 0, presencaMs: 60, resumoMs: 0, relogioMs: 250 }
  const ligar = async (mais, opc) => (s = await iniciar(B.ambiente(banco, emissor, mais), { central: { ...central, ...opc }, relogio: () => Date.now() + adianto, aoPerder: () => {}, pingMs: 400 }))
  const cli = async () => { const p = await emissor.pessoa(), c = B.cliente(s.porta, p.token); c.id = p.id; const r = await c.entrar(); assert.equal(r.status, 200); c.codigo = r.d.codigo; await c.estado(); return c }
  const texto = (n) => 'O castelo sumiu da tela depois de melhorar a muralha, caso ' + n
  const relato = (c, mais = {}) => c.pede('/relatos', { cid: crypto.randomUUID(), categoria: 'bug', texto: texto(crypto.randomUUID().slice(0, 6)), tela: 'cidade', sistema: 'Android 14', conexao: 'ligada', ...mais })
  const imagem = (c, protocolo, bytes) => fetch('http://127.0.0.1:' + s.porta + '/relatos/imagem?protocolo=' + protocolo, { method: 'POST', body: bytes, headers: { Authorization: 'Bearer ' + c.token, 'Content-Type': 'image/jpeg', Origin: 'https://game.invalid' } })
  const ultimo = (w, k) => w.m.filter((x) => k in x).at(-1)?.[k]
  const ate = async (f, t = 'esperado') => { for (let i = 0; i < 80; i++) { if (await f()) return; await B.espera(50) } assert.fail(t) }
  const linha = async (sql, v) => (await banco.dono.query(sql, v)).rows
  try {
    // ---------- implantação ----------
    await ligar()
    const a = await cli(), b = await cli(), m = await cli(), d = await cli()
    await banco.dono.query("insert into jogo.papeis values($1,'administrador'),($2,'moderador')", [d.id, m.id])
    adianto += 6000
    {
      assert.equal((await a.manda('fav', { p: [90, 90] })).error, undefined, 'o jogo anda sem a migração')
      const p = await a.pede('/central'); assert.equal(p.status, 200); assert.equal(p.d.disponivel, false); assert.equal(p.d.meu, null); assert.equal(p.d.ajustes, 1 << core.AJUSTES.findIndex((x) => x.id === 'presenca'), 'sem tabelas só a presença funciona')
      const r = await relato(a); assert.equal(r.status, 503); assert.equal(r.d.error, 'INDISPONIVEL')
      const v = await d.pede('/admin/central/resumo'); assert.equal(v.status, 200, 'administrador passa a valer sem religar o servidor'); assert.equal(v.d.relatos, null, 'indisponível não vira zero'); assert.equal(v.d.contas, 4); assert.equal((await d.pede('/admin/central/saude')).d.tabelas, false)
      const w = a.ouvir(); await ate(() => ultimo(w, 'online') === 1)
      for (let i = 0; i < 2; i++) for (const f of arquivos.slice(1)) await migra(f)
      adianto += 61000; await ate(() => ultimo(w, 'central')?.ajustes === 31, 'a migração é percebida com o servidor ligado'); w.ws.close(); await w.fim
      assert.equal((await a.pede('/central')).d.disponivel, true)
      passo('implantação: servidor novo atende sem a migração, percebe quando ela chega, e ela pode rodar duas vezes')
    }
    // ---------- portas do banco ----------
    {
      for (const papel of ['anon', 'authenticated']) for (const t of NOVAS) { await banco.dono.query('begin'); await banco.dono.query('set local role ' + papel); await assert.rejects(banco.dono.query('select 1 from jogo.' + t), /permission denied/, papel + ' ' + t); await banco.dono.query('rollback') }
      assert.equal((await linha("select count(*)::int n from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='jogo' and relkind='r' and not relrowsecurity"))[0].n, 0, 'RLS em todas')
      await banco.dono.query('begin'); await banco.dono.query('set local role coroas_servidor')
      await assert.rejects(banco.dono.query("insert into jogo.papeis values($1,'administrador')", [a.id]), /permission denied/, 'nem o servidor concede papel'); await banco.dono.query('rollback')
      await banco.dono.query('begin'); await banco.dono.query('set local role coroas_servidor'); await assert.rejects(banco.dono.query('delete from jogo.advertencias'), /permission denied/); await banco.dono.query('rollback')
      passo('banco: tabelas novas fechadas ao aplicativo, com RLS, e servidor sem poder dar papel')
    }
    // ---------- permissões ----------
    {
      const leituras = ['resumo', 'saude', 'economia', 'jogadores', 'jogador?c=' + a.codigo, 'ajustes', 'relatos', 'imagem?id=1', 'exportar', 'falhas', 'avisos'], escritas = ['relato', 'agrupar', 'advertir', 'advertencia', 'aviso', 'aviso/cancelar', 'ajuste']
      for (const c of [a, m]) { for (const r of leituras) assert.equal((await c.pede('/admin/central/' + r)).status, 403, r); for (const r of escritas) assert.equal((await c.pede('/admin/central/' + r, { chave: 'feedback', ligado: false })).status, 403, r); assert.equal((await c.pede('/admin/visao')).status, 403) }
      assert.equal((await B.cliente(s.porta, '').pede('/admin/central/resumo')).status, 401)
      assert.equal((await m.pede('/admin/social')).status, 200, 'moderação continua com o moderador'); assert.equal((await a.pede('/admin/social')).status, 403)
      assert.equal((await d.pede('/admin/central/papel', { c: a.codigo, papel: 'administrador' })).status, 404, 'não há rota de papel'); assert.equal((await d.manda('admin', { target: 0, action: 'resource', i: 0, n: 5 })).error, 'FORBIDDEN')
      assert.deepEqual((await a.estado()).d.papeis, []); assert.deepEqual((await d.estado()).d.papeis, ['administrador'])
      passo('permissões: central só para administrador, moderador fica no chat, nenhuma rota dá papel ou recurso')
    }
    // ---------- presença ----------
    {
      const w1 = a.ouvir(); await ate(() => ultimo(w1, 'online') === 1)
      const w2 = a.ouvir(); await ate(() => w2.m.length > 0); await B.espera(150); assert.equal(ultimo(w1, 'online'), 1, 'dois aparelhos, uma pessoa')
      const w3 = b.ouvir(); await ate(() => ultimo(w1, 'online') === 2); assert(core.governors(s.mundo.mundo()).some((g) => !g.human), 'bots existem e não contam')
      w2.ws.close(); await B.espera(200); assert.equal(ultimo(w1, 'online'), 2); w3.ws.terminate(); await ate(() => ultimo(w1, 'online') === 1)
      const falso = a.ouvir('https://game.invalid', 'a.b.c'); assert.equal(await falso.fim, 4001); assert.equal(ultimo(w1, 'online'), 1)
      const x = b.ouvir(); await ate(() => ultimo(w1, 'online') === 2); assert.equal((await d.pede('/admin/central/saude')).d.conexoes.reconexoes, 1, 'queda e volta contam como reconexão')
      assert.equal((await b.pede('/conta/sair', {})).status, 200); assert.equal(await x.fim, 4001); await ate(() => ultimo(w1, 'online') === 1, 'sair da conta')
      b.token = emissor.token(b.id); await b.estado()
      const curta = b.ouvir('https://game.invalid', emissor.token(b.id, { exp: Math.floor(Date.now() / 1000) + 2 })); await ate(() => ultimo(w1, 'online') === 2); await curta.fim; await ate(() => ultimo(w1, 'online') === 1, 'sessão vencida sai da conta sozinha')
      const n = w1.m.length; await a.pede('/central'); await a.estado(); await B.espera(150); assert.equal(w1.m.filter((y, i) => i >= n && 'online' in y).length, 0, 'número igual não é reenviado')
      w1.ws.close(); await w1.fim
      passo('presença: uma conta conta uma vez, bots nunca, e o número acompanha entrada, saída e sessão encerrada')
    }
    // ---------- relatos ----------
    let r1
    {
      const cid = crypto.randomUUID(), corpo = { cid, categoria: 'visual', texto: 'A bandeira   aparece cortada.\n\n\n\n<img src=x onerror=1> eyJhbGciOiJIUzI1NiJ9.abc.def fim', estrelas: 4, tela: 'mapa <b>', sistema: 'Android 14', conexao: 'ligada', castelo: 40, estado: 'corrigido', prioridade: 3, conta: b.id }
      const [x, y] = await Promise.all([relato(a, corpo), relato(a, corpo)]); assert.equal(x.status, 200, JSON.stringify(x.d)); assert.equal(y.status, 200); assert.equal(x.d.protocolo, y.d.protocolo, 'o mesmo envio repetido é um só'); r1 = x.d.protocolo; assert.match(r1, /^CF-[0-9A-Z]{8}$/)
      const l = (await linha('select *from jogo.feedbacks'))
      assert.equal(l.length, 1); const f = l[0]; assert.equal(f.conta, a.id); assert.equal(f.estado, 'novo'); assert.equal(f.prioridade, 0); assert.equal(f.castelo, 1, 'nível vem do servidor'); assert.equal(f.tela, 'mapa b'); assert(!/eyJ/.test(f.texto) && f.texto.includes('[credencial removida]')); assert(!f.texto.includes('\n\n\n'))
      assert.equal((await relato(a, { ...corpo, cid: crypto.randomUUID() })).d.protocolo, r1, 'mesmo texto no mesmo dia não vira outro')
      for (const mal of [{ categoria: 'x' }, { texto: 'oi' }, { texto: 'a'.repeat(2001) }, { estrelas: 6 }, { estrelas: 1.5 }, { cid: '../x' }, { texto: 5 }]) assert.equal((await relato(a, mal)).status, 400, JSON.stringify(mal).slice(0, 60))
      assert.equal((await relato(a, { texto: 'a'.repeat(13000) })).status, 413)
      // Imagem: só JPEG de verdade, sem os dados do arquivo, uma vez e só no próprio relato.
      const com = Buffer.concat([JPEG.subarray(0, 2), Buffer.from([0xff, 0xfe, 0, 9]), Buffer.from('SEGREDO'), JPEG.subarray(2)])
      assert.equal((await imagem(a, r1, Buffer.from('<svg xmlns="http://www.w3.org/2000/svg">' + ' '.repeat(200)))).status, 400); assert.equal((await imagem(a, r1, Buffer.alloc(130000, 1))).status, 413); assert.equal((await imagem(b, r1, JPEG)).status, 404, 'relato alheio')
      assert.equal((await imagem(a, r1, com)).status, 200); const [i] = await linha('select bytes from jogo.feedback_imagens'); assert(!i.bytes.includes('SEGREDO'))
      const meu = (await a.pede('/relatos')).d.relatos; assert.equal(meu.length, 1); assert.equal(meu[0].imagem, true); assert(!('nota' in meu[0]) && !('prioridade' in meu[0]))
      assert.equal((await b.pede('/relatos')).d.relatos.length, 0, 'cada conta só vê os seus')
      // Contra enxurrada
      for (let k = 0; k < 4; k++) assert.equal((await relato(a)).status, 200); const c = await relato(a); assert.equal(c.status, 429); assert.equal(c.d.error, 'LIMITE_HORA'); assert.equal((await relato(b)).status, 200, 'o limite é de cada conta')
      passo('relatos: protocolo, envio único, contexto do servidor, imagem limpa, isolamento e limite por conta')
    }
    // ---------- tratamento ----------
    {
      let l = (await d.pede('/admin/central/relatos')).d; assert.equal(l.relatos.length, 6); assert.equal(l.relatos.at(-1).jogador.c, a.codigo); const id = l.relatos.at(-1).id, dois = l.relatos.at(-2), tres = l.relatos.at(-3)
      assert.equal((await d.pede('/admin/central/relatos?limite=2')).d.mais, true); assert.equal((await d.pede('/admin/central/relatos?antes=' + dois.id)).d.relatos.length, 1)
      assert.equal((await d.pede('/admin/central/relatos?categoria=visual')).d.relatos.length, 1); assert.equal((await d.pede('/admin/central/relatos?busca=' + r1.toLowerCase())).d.relatos.length, 1); assert.equal((await d.pede('/admin/central/relatos?busca=' + encodeURIComponent("bandeira%"))).d.relatos.length, 0); assert.equal((await d.pede('/admin/central/relatos?busca=' + encodeURIComponent("' or 1=1 --"))).d.relatos.length, 0); assert.equal((await d.pede('/admin/central/relatos?busca=muralha&estado=abertos')).d.relatos.length, 5); assert.equal((await d.pede('/admin/central/relatos?estado=x')).status, 400)
      const im = await fetch('http://127.0.0.1:' + s.porta + '/admin/central/imagem?id=' + id, { headers: { Authorization: 'Bearer ' + d.token } }); assert.equal(im.headers.get('content-type'), 'image/jpeg'); assert((await im.arrayBuffer()).byteLength > 100)
      const w = a.ouvir(); await ate(() => w.m.length > 0)
      assert.equal((await d.pede('/admin/central/relato', { id, estado: 'analise', prioridade: 3, nota: 'olhar o recorte', resposta: 'Obrigado! Já estamos vendo.' })).status, 200); await ate(() => ultimo(w, 'meu') === 1, 'resposta avisa quem relatou'); w.ws.close()
      assert.equal((await a.pede('/central')).d.meu.respostas, 1); const meu = (await a.pede('/relatos')).d.relatos.at(-1); assert.equal(meu.resposta, 'Obrigado! Já estamos vendo.'); assert.equal(meu.nova, true); assert(!JSON.stringify(meu).includes('recorte'), 'nota privada não sai')
      await a.pede('/relatos/lidas', {}); assert.equal((await a.pede('/central')).d.meu.respostas, 0)
      for (const mal of [{ id }, { id, estado: 'x' }, { id, prioridade: 9 }, { id, estado: 'duplicado', principal: r1 }, { id, estado: 'duplicado' }]) assert.equal((await d.pede('/admin/central/relato', mal)).status, 400, JSON.stringify(mal))
      assert.equal((await d.pede('/admin/central/relato', { id: tres.id, estado: 'duplicado', principal: dois.protocolo })).status, 200)
      assert.equal((await d.pede('/admin/central/agrupar', { principal: id, ids: [id, dois.id] })).d.quantos, 2, 'quem apontava para o repetido segue junto'); l = (await d.pede('/admin/central/relatos?principal=' + id)).d; assert.equal(l.relatos.length, 2); assert(l.relatos.every((x) => x.principal === r1 && x.estado === 'duplicado'))
      await d.pede('/admin/central/relato', { id: dois.id, estado: 'confirmado' }); assert.equal((await d.pede('/admin/central/relatos?principal=' + id)).d.relatos.length, 1)
      const e = (await d.pede('/admin/central/exportar?limite=100')).d; assert.equal(e.relatos.length, 6); assert(!JSON.stringify(e).includes(a.id) && !JSON.stringify(e).includes(a.codigo), 'exportação sem identificar a pessoa')
      passo('tratamento: filtros, busca literal, resposta avisada, nota privada, repetidos agrupados e exportação sem identidade')
    }
    // ---------- jogadores ----------
    {
      const l = (await d.pede('/admin/central/jogadores')).d; assert.equal(l.total, 4, 'bots fora da lista'); assert(!JSON.stringify(l).includes(a.id) && !/@/.test(JSON.stringify(l)), 'sem e-mail nem identificador interno')
      assert.equal((await d.pede('/admin/central/jogadores?busca=' + a.codigo)).d.total, 1); assert.equal((await d.pede('/admin/central/jogadores?busca=nada-disso')).d.total, 0)
      assert.equal((await d.pede('/admin/central/advertir', { c: a.codigo, motivo: 'x' })).status, 400); assert.equal((await d.pede('/admin/central/advertir', { c: d.codigo, motivo: 'eu mesmo' })).status, 403)
      assert.equal((await d.pede('/admin/central/advertir', { c: a.codigo, motivo: 'Nome ofensivo' })).status, 200); const av = (await a.pede('/central')).d.meu.advertencias; assert.equal(av[0].motivo, 'Nome ofensivo'); assert.equal((await b.pede('/advertencia', { id: av[0].id })).status, 200); assert.equal((await a.pede('/central')).d.meu.advertencias.length, 1, 'outra conta não marca a minha'); await a.pede('/advertencia', { id: av[0].id }); assert.equal((await a.pede('/central')).d.meu.advertencias.length, 0)
      assert.equal((await d.pede('/admin/central/advertencia', { id: av[0].id })).status, 200); assert.equal((await d.pede('/admin/banir', { c: b.codigo, motivo: 'sem justa causa', horas: 2 })).status, 200); assert.equal((await b.pede('/relatos')).status, 403)
      const f = (await d.pede('/admin/central/jogador?c=' + b.codigo)).d; assert.equal(f.banida, true); assert.equal(f.punicoes[0].motivo, 'sem justa causa'); assert.equal((await d.pede('/admin/liberar', { c: b.codigo })).status, 200); const g = (await d.pede('/admin/central/jogador?c=' + b.codigo)).d; assert.equal(g.banida, false); assert(g.punicoes[0].revogada, 'a punição revertida continua no histórico'); assert.equal((await b.pede('/relatos')).status, 200)
      const h = (await d.pede('/admin/central/jogador?c=' + a.codigo)).d; assert(h.advertencias[0].revogada && h.advertencias[0].lida); assert.equal(h.relatos, 5)
      passo('jogadores: busca, dados mínimos, advertência lida só pelo dono, punição com histórico e reversão')
    }
    // ---------- avisos e ajustes ----------
    {
      const w = a.ouvir(); await ate(() => ultimo(w, 'central')); const t = Date.now() + adianto, base = { tipo: 'manutencao', titulo: 'Manutenção', texto: 'O reino reinicia às 22 h.' }
      for (const mal of [{ ...base }, { ...base, fim: t - 1 }, { ...base, fim: t + 100 * 86400000 }, { ...base, tipo: 'x', fim: t + 9e6 }, { ...base, tipo: 'atualizacao', fim: t + 9e6 }, { ...base, titulo: '', fim: t + 9e6 }]) assert.equal((await d.pede('/admin/central/aviso', mal)).status, 400)
      const r = await d.pede('/admin/central/aviso', { ...base, fim: t + 3600000 }); assert.equal(r.status, 200); await ate(() => ultimo(w, 'central').avisos.length === 1)
      const f = await d.pede('/admin/central/aviso', { ...base, tipo: 'evento', titulo: 'Mais tarde', inicio: t + 1800000, fim: t + 7200000 }); assert.equal((await a.pede('/central')).d.avisos.length, 1, 'agendado ainda não aparece'); adianto += 1801000; await ate(() => ultimo(w, 'central').avisos.length === 2, 'agendado entra sozinho')
      adianto += 1900000; await ate(() => ultimo(w, 'central').avisos.length === 1, 'vencido sai sozinho'); await d.pede('/admin/central/aviso/cancelar', { id: f.d.id }); await ate(() => ultimo(w, 'central').avisos.length === 0); const h = (await d.pede('/admin/central/avisos')).d.avisos; assert.equal(h.length, 2); assert(h[0].cancelado)
      assert.equal((await d.pede('/admin/central/ajuste', { chave: '__proto__', ligado: true })).status, 400)
      for (const k of ['feedback', 'presenca']) assert.equal((await d.pede('/admin/central/ajuste', { chave: k, ligado: false })).status, 200)
      await ate(() => ultimo(w, 'online') === null, 'contador desligado não manda número'); assert.equal((await relato(b)).d.error, 'DESLIGADO', 'desligar vale no servidor, não só na tela'); w.ws.close()
      await s.parar(); await ligar(); for (const z of [a, b, m, d]) z.religar(s.porta)
      const p = (await a.pede('/central')).d; assert.equal(p.ajustes & 1, 0, 'o ajuste sobrevive ao reinício'); assert.equal(p.online, null); for (const k of ['feedback', 'presenca']) await d.pede('/admin/central/ajuste', { chave: k, ligado: true })
      assert.equal((await a.pede('/convite', {})).d.primeira, true); assert.equal((await a.pede('/convite', {})).d.primeira, false, 'convite uma única vez'); assert.equal((await a.pede('/central')).d.meu.convidado, true)
      assert.equal((await a.pede('/pesquisa', { nota: 9 })).status, 400); await a.pede('/pesquisa', { nota: 3 }, { 'X-Versao': '84' }); await a.pede('/pesquisa', { nota: 5 }, { 'X-Versao': '84' }); const v = (await d.pede('/admin/central/resumo')).d; assert.deepEqual(v.pesquisa, [{ versao: 84, n: 1, media: 5 }])
      passo('avisos agendados entram e saem sozinhos; ajustes valem na hora, no servidor, e sobrevivem ao reinício')
    }
    // ---------- diagnóstico ----------
    {
      const item = { tipo: 'tela', resumo: 'TypeError: x is null at https://a.b/c?token=9 joao@x.com', tela: 'cidade', vezes: 3 }
      for (const c of [a, b]) assert.equal((await c.pede('/diagnostico', { sistema: 'Android 14', itens: [item, { tipo: 'servidor', resumo: 'forjado' }, { tipo: 'x', resumo: 'y' }] }, { 'X-Versao': '84' })).status, 200)
      const f = (await d.pede('/admin/central/falhas')).d; const x = f.falhas.find((y) => y.tipo === 'tela'); assert.equal(x.vezes, 6); assert.equal(x.relatos, 2); assert.equal(x.versao, 84); assert(!/joao|token|https/.test(x.resumo), x.resumo); assert(!JSON.stringify(f).includes('forjado')); assert(!JSON.stringify(f).includes(a.id))
      assert.equal((await a.pede('/diagnostico', { itens: Array(13).fill(item) })).status, 400); let n = 0; for (let k = 0; k < 70; k++) if ((await a.pede('/diagnostico', { itens: [] })).status === 429) n++; assert(n > 0, 'há teto por dia')
      const eco = (await d.pede('/admin/central/economia')).d
      assert.equal(eco.versao,core.RULES_VERSION);assert.ok(eco.geral.n>=2);assert.equal(eco.geral.series.length,4);assert.ok(Array.isArray(eco.fluxos))
      assert.deepEqual(eco.ativos.map(x=>x.dias),[1,7,30])
      assert.ok(eco.ativos[0].n>=2&&eco.ativos.every(x=>x.n<=eco.geral.n))
      assert.ok(!JSON.stringify(eco).includes(a.id))
      const antes = (await d.pede('/admin/central/saude')).d; await a.estado(); await a.manda('build', { i: 1, lot: 9999 }); const h = (await d.pede('/admin/central/saude')).d; assert.equal(h.ordens.recusas, antes.ordens.recusas + 1); assert.equal(h.ordens.defeitos, antes.ordens.defeitos, 'recusa de regra não é defeito')
      assert.equal(h.banco.ligado, true); assert(h.memoria.usada > 1e7 && h.memoria.limite === null && h.banco.limite === null, 'limite só onde é conhecido'); assert.equal(h.versao, require('../package.json').version); assert(h.tempos.ordem.amostras > 0)
      await banco.dono.query("insert into jogo.falhas(reino,assinatura,versao,tipo,resumo) select reino,'s'||g,1,'tela','x' from jogo.atividade,generate_series(1,500) g group by 1,2 on conflict do nothing; update jogo.falhas set ultima=now()-interval '31 days' where assinatura='s1'"); const reino = (await linha('select id from jogo.reinos'))[0].id
      await banco.dono.query('update jogo.feedbacks set em=em-interval \'61 days\'; update jogo.feedback_imagens set em=now()-interval \'61 days\''); await banco.dono.query('select jogo.podar_central($1)', [reino]); assert.equal((await linha('select count(*)::int n from jogo.falhas'))[0].n, 400); assert.equal((await linha('select count(*)::int n from jogo.feedback_imagens'))[0].n, 0); assert.equal((await linha('select count(*)::int n from jogo.feedbacks'))[0].n, 6, 'relato aberto não sai por idade')
      passo('diagnóstico: falhas somadas por versão, sem identidade nem credencial, com teto, retenção e limpeza')
    }
    // ---------- auditoria, cópia e exclusão ----------
    {
      const acoes = new Set((await linha("select acao from jogo.auditoria where ator=$1", [d.id])).map((x) => x.acao)); for (const x of ['relato', 'agrupar', 'exportar', 'advertir', 'advertencia_revogada', 'aviso', 'aviso_cancelado', 'ajuste']) assert(acoes.has('central:' + x), x); assert(acoes.has('banir') && acoes.has('liberar')); const v = (await d.pede('/admin/central/ajustes')).d; assert(v.acoes.length > 5 && !JSON.stringify(v).includes(d.id))
      await relato(b, { texto: 'Guardar na cópia' }); const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'coroas-')), c = await copia.gravar({ url: banco.url, pasta }); assert.equal(c.contagem.feedbacks, 7)
      const novo = await B.novoBanco(); try { await novo.dono.query('insert into auth.users(id,email,email_confirmed_at) select x::uuid,x,now() from unnest($1::text[]) x', [[a.id, b.id, m.id, d.id]]); await copia.restaurar({ url: novo.urlDono, arquivo: c.arquivo }); assert.equal((await novo.dono.query('select count(*)::int n from jogo.feedbacks where principal is not null')).rows[0].n, 1); await novo.dono.query("insert into jogo.advertencias(reino,conta,motivo) select reino,conta,'depois da cópia' from jogo.atividade limit 1") } finally { await novo.largar(); fs.rmSync(pasta, { recursive: true }) }
      const r = await a.pede('/conta/excluir', { confirmacao: 'EXCLUIR' }); assert.equal(r.status, 200); for (const t of ['feedbacks', 'atividade', 'pesquisas', 'advertencias']) assert.equal((await linha(`select count(*)::int n from jogo.${t} where conta=$1`, [a.id]))[0].n, 0, t); assert.equal((await d.pede('/admin/central/resumo')).d.contas, 3)
      await banco.dono.query('delete from jogo.papeis where conta=$1', [d.id]); adianto += 6000; assert.equal((await d.pede('/admin/central/resumo')).status, 403, 'papel retirado vale em segundos'); assert.deepEqual((await d.estado()).d.papeis, [])
      const tudo = linhas.join(''); for (const c of [a, b, d]) assert(!tudo.includes(c.token.slice(0, 40)) && !tudo.includes(c.id), 'registro do servidor sem token nem conta')
      passo('auditoria de toda ação, cópia e restauração com as tabelas novas, exclusão apaga os relatos, papel retirado vale na hora')
    }
    console.log('central ok')
  } finally { await s?.parar(); emissor.fechar(); await banco.largar() }
  process.exit(0)
})().catch((e) => { console.error(e); process.exit(1) })

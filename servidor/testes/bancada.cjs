'use strict'
// Servidor de ensaio para testes de tela em outra linguagem. Diz numa linha JSON onde está e quem são as contas; obedece pela entrada:
// "reinicia" derruba e religa no mesmo banco e porta, "fim" desmonta. Uso: node servidor/testes/bancada.cjs [contas]
const B = require('./base.cjs'), iniciar = require('../principal.cjs'), { governors } = require('../motor.cjs')
process.removeAllListeners('warning'); process.on('warning', () => {})
const w0 = process.stdout.write.bind(process.stdout); process.stdout.write = (x, ...r) => /^\{"em"/.test(x) ? true : w0(x, ...r)
;(async () => {
  const banco = await B.novoBanco(), em = await B.novoEmissor(banco.dono); let s = await iniciar(B.ambiente({ url: banco.url }, em)); const porta = s.porta, contas = []
  for (let n = Number(process.argv[2]) || 1; n > 0; n--) { const p = await em.pessoa(); contas.push({ conta: p.id, email: 'x@exemplo.invalid', via: 'google', acesso: p.token, renova: 'r', vence: Date.now() + 3500000, em: Date.now() }) }
  console.log(JSON.stringify({ supabase: em.url, porta, contas }))
  require('node:readline').createInterface({ input: process.stdin }).on('line', async (l) => {
    if (l === 'reinicia') { await s.parar(); s = await iniciar(B.ambiente({ url: banco.url }, em, { PORTA: String(porta) })); console.log('{"ok":true}') }
    if (l === 'mundo') console.log(JSON.stringify(governors(s.mundo.mundo()).filter((g) => g.human).map((g) => ({ passo: g.story.tutorial, premio: g.story.premio, nome: g.perfil.nome, reino: g.cityName, levels: g.levels, army: g.army, vip: !!g.vip?.ativoAte, inventory: g.inventory }))))
    if (l === 'fim') { await s.parar(); em.fechar(); await banco.largar(); process.exit(0) }
  }).on('close', () => process.exit(0))
})()

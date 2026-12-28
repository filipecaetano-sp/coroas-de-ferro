'use strict'
// Cria a senha do papel do servidor e o comando para o painel do Supabase. O comando leva só o resumo SCRAM: a senha não sai desta máquina.
const crypto = require('node:crypto')
module.exports = function senha(texto = crypto.randomBytes(30).toString('base64url'), voltas = 4096) {
  const sal = crypto.randomBytes(16), base = crypto.pbkdf2Sync(texto, sal, voltas, 32, 'sha256'), h = (k, t) => crypto.createHmac('sha256', k).update(t).digest()
  const guardada = crypto.createHash('sha256').update(h(base, 'Client Key')).digest('base64'), servidor = h(base, 'Server Key').toString('base64')
  return { senha: texto, sql: `alter role coroas_servidor with login password 'SCRAM-SHA-256$${voltas}:${sal.toString('base64')}$${guardada}:${servidor}';` }
}
if (require.main === module) {
  const s = module.exports()
  // --passos: para quem preenche o painel da hospedagem à mão. Sem ele, duas linhas para o instalador.
  process.stdout.write(process.argv.includes('--passos')
    ? `\n1) Cole esta linha no SQL Editor do Supabase e aperte Run. Ela leva só o resumo da senha:\n\n${s.sql}\n\n2) Cole este valor em BANCO_SENHA, no painel da hospedagem. É a senha: não envie a ninguém e não guarde no projeto:\n\n${s.senha}\n\n`
    : s.senha + '\n' + s.sql + '\n')
}

'use strict'
// Uma linha JSON por acontecimento, para o journald. Nunca recebe token, e-mail, senha ou texto de conversa.
module.exports = (nivel, evento, dados = {}) => process[nivel === 'erro' ? 'stderr' : 'stdout'].write(JSON.stringify({ em: new Date().toISOString(), nivel, evento, ...dados }) + '\n')

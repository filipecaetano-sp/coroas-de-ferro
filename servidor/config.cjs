'use strict'
// Configuração só por variáveis de ambiente (docs/SERVIDOR_ONLINE.md). Nenhum valor secreto tem padrão nem aparece em registro.
const obrigatoria = (nome, env) => { if (!env[nome]) throw Error('Falta a variável ' + nome); return env[nome] }
const inteiro = (env, nome, padrao, min, max) => {
  const n = env[nome] === undefined || env[nome] === '' ? padrao : Number(env[nome])
  if (!Number.isInteger(n) || n < min || n > max) throw Error(nome + ' precisa ser um inteiro entre ' + min + ' e ' + max)
  return n
}
module.exports = function ler(env = process.env) {
  const ambiente = env.AMBIENTE || 'teste'
  if (!['teste', 'oficial'].includes(ambiente)) throw Error('AMBIENTE: teste ou oficial')
  const supabase = obrigatoria('SUPABASE_URL', env).replace(/\/+$/, ''), local = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/
  if (!/^https:\/\/[a-z0-9.-]+$/.test(supabase) && !(ambiente === 'teste' && local.test(supabase))) throw Error('SUPABASE_URL inválida')
  const publica = (env.URL_PUBLICA || '').replace(/\/+$/, '')
  if (publica && !/^https:\/\/[a-z0-9.-]+(:\d{2,5})?$/.test(publica) && !(ambiente === 'teste' && local.test(publica))) throw Error('URL_PUBLICA precisa ser https')
  const reino = env.REINO || (ambiente === 'oficial' ? 'reino-1' : 'reino-teste')
  if (!/^[a-z0-9-]{3,40}$/.test(reino)) throw Error('REINO inválido')
  return Object.freeze({
    ambiente, reino, supabase, publica,
    nome: env.REINO_NOME || 'Reino de Valedouro',
    banco: obrigatoria('BANCO_URL', env),
    // Certificado raiz do Supabase: com ele a conexão ao banco confere a identidade do servidor.
    bancoCa: env.BANCO_CA || '',
    chavePublica: env.SUPABASE_CHAVE_PUBLICA || '',
    porta: inteiro(env, 'PORTA', 8180, 0, 65535),
    // Só o proxy HTTPS da própria máquina alcança a porta. Mudar isto expõe HTTP sem cifra.
    escuta: env.ESCUTA || '127.0.0.1',
    vagas: inteiro(env, 'VAGAS', 60, 1, 587),
    // De onde uma página pode chamar este servidor: o aplicativo Android e o próprio endereço público.
    origens: new Set(['https://game.invalid', ...(publica ? [publica] : []), ...(env.ORIGENS || '').split(',').map((s) => s.trim()).filter(Boolean)]),
    versaoMinima: inteiro(env, 'VERSAO_MINIMA', 0, 0, 1e6),
    servirJogo: env.SERVIR_JOGO === '1',
    // Teste de carga: só fora do ambiente oficial.
    folga: ambiente === 'teste' ? inteiro(env, 'LIMITE_VEZES', 1, 1, 1000) : 1,
  })
}

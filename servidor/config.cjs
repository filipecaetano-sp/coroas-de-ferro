'use strict'
// Configuração só por variáveis de ambiente (docs/SERVIDOR_ONLINE.md). Nenhum valor secreto tem padrão nem aparece em registro.
const obrigatoria = (nome, env) => { if (!env[nome]) throw Error('Falta a variável ' + nome); return env[nome] }
const inteiro = (env, nome, padrao, min, max) => {
  const n = env[nome] === undefined || env[nome] === '' ? padrao : Number(env[nome])
  if (!Number.isInteger(n) || n < min || n > max) throw Error(nome + ' precisa ser um inteiro entre ' + min + ' e ' + max)
  return n
}
const path = require('node:path')
const VERSAO_DO_REINO = 82 // versionCode mais antigo que lê o mundo gravado hoje
// O painel do Supabase entrega a linha com o usuário postgres e [YOUR-PASSWORD]. Com BANCO_SENHA, ela é colada como está:
// o usuário vira o do servidor, que só alcança o jogo, e a senha entra à parte.
function conexao(env) {
  const linha = obrigatoria('BANCO_URL', env).trim(), senha = (env.BANCO_SENHA || '').trim()
  if (!senha) { if (linha.includes('[YOUR-PASSWORD]')) throw Error('Falta a variável BANCO_SENHA'); return linha }
  const m = /^postgres(?:ql)?:\/\/[a-z_]+\.([a-z0-9]{20})(?::[^@]*)?@([a-z0-9.-]+\.pooler\.supabase\.com):5432\/postgres/.exec(linha)
  if (!m) throw Error('BANCO_URL precisa ser a linha do Session pooler do Supabase, porta 5432')
  return `postgresql://coroas_servidor.${m[1]}:${encodeURIComponent(senha)}@${m[2]}:5432/postgres`
}
const certificado = (env, linha) => env.BANCO_CA || (/@[^@/]+\.supabase\.com[:/]/.test(linha) ? path.join(__dirname, '../infra/supabase-ca.crt') : '')
module.exports = function ler(env = process.env) {
  // Hospedagem gerenciada (Render): a porta, o endereço público e o HTTPS são dela.
  const gerenciado = env.RENDER === 'true'
  const ambiente = env.AMBIENTE || 'teste'
  if (!['teste', 'oficial'].includes(ambiente)) throw Error('AMBIENTE: teste ou oficial')
  const supabase = obrigatoria('SUPABASE_URL', env).replace(/\/+$/, ''), local = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/
  if (!/^https:\/\/[a-z0-9.-]+$/.test(supabase) && !(ambiente === 'teste' && local.test(supabase))) throw Error('SUPABASE_URL inválida')
  const publica = (env.URL_PUBLICA || gerenciado && env.RENDER_EXTERNAL_URL || '').replace(/\/+$/, '')
  if (publica && !/^https:\/\/[a-z0-9.-]+(:\d{2,5})?$/.test(publica) && !(ambiente === 'teste' && local.test(publica))) throw Error('URL_PUBLICA precisa ser https')
  const reino = env.REINO || (ambiente === 'oficial' ? 'reino-1' : 'reino-teste')
  if (!/^[a-z0-9-]{3,40}$/.test(reino)) throw Error('REINO inválido')
  const banco = conexao(env)
  return Object.freeze({
    gerenciado, ambiente, reino, supabase, publica,
    nome: env.REINO_NOME || 'Reino de Valedouro',
    banco,
    // Certificado raiz do Supabase: com ele a conexão ao banco confere a identidade do servidor.
    bancoCa: certificado(env, banco),
    chavePublica: env.SUPABASE_CHAVE_PUBLICA || '',
    porta: env.PORTA || !env.PORT ? inteiro(env, 'PORTA', 8180, 0, 65535) : inteiro(env, 'PORT', 0, 1, 65535),
    // Em máquina própria, só o proxy HTTPS local alcança a porta: abrir para fora exporia HTTP sem cifra. Na hospedagem
    // gerenciada o HTTPS termina no roteador dela, que chega pela rede interna.
    escuta: env.ESCUTA || (gerenciado ? '0.0.0.0' : '127.0.0.1'),
    vagas: inteiro(env, 'VAGAS', gerenciado ? 30 : 60, 1, 587),
    // De onde uma página pode chamar este servidor: o aplicativo Android e o próprio endereço público.
    origens: new Set(['https://game.invalid', ...(publica ? [publica] : []), ...(env.ORIGENS || '').split(',').map((s) => s.trim()).filter(Boolean)]),
    // A 82 é a primeira que conhece os lotes 49 a 56 e a cidade por territórios: abaixo dela o reino não abriria. A variável
    // só pode subir esse piso.
    versaoMinima: Math.max(VERSAO_DO_REINO, inteiro(env, 'VERSAO_MINIMA', 0, 0, 1e6)),
    servirJogo: env.SERVIR_JOGO === '1',
    // Teste de carga: só fora do ambiente oficial.
    folga: ambiente === 'teste' ? inteiro(env, 'LIMITE_VEZES', 1, 1, 1000) : 1,
  })
}
Object.assign(module.exports, { conexao, certificado })

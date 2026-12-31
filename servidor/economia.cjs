'use strict'
// Apenas agregados. Nunca envia nomes, identificadores de conta ou ordens ao navegador.
module.exports = async function economia(core, reino, contas, q, id) {
  const todos = core.governors(reino)
  const humanos = [...new Set(contas.values())].map(i => todos[i]).filter(b => b && !b.fora)
  const resumo = cidades => {
    const n = cidades.length
    const series = Array.from({length:4}, (_,k) => {
      const ordenados = cidades.map(b => b.r[k]).sort((a,b) => a-b)
      const total = core.sum(ordenados)
      const quantil = p => ordenados[Math.ceil(n*p)-1] || 0
      const topo = core.sum(ordenados.slice(-Math.ceil(n/10)))
      return { total, media:Math.round(total/(n||1)), mediana:quantil(.5), p90:quantil(.9), p99:quantil(.99),
        concentracao:total ? topo/total : 0, hora:Math.round(core.sum(cidades.map(b => core.rate(b,k)))) }
    })
    return { n, series, consumo:core.sum(cidades.map(core.upkeepPerHour)),
      deficit:cidades.filter(b => core.rate(b,1)<core.upkeepPerHour(b)).length }
  }
  const niveis = [...new Set(humanos.map(b=>b.levels[0]))].sort((a,b)=>a-b)
  const dia = Math.floor(reino.t/86400000)
  // Lançamentos líquidos de caixa. Retirada de lote, saque e retorno não são cunhagem.
  const linhas = await q('select dia,causa,madeira::text,comida::text,pedra::text,ferro::text from jogo.fluxos where reino=$1 and dia between $2 and $3 order by dia desc,causa', [id,dia-6,dia])
  const grupo = () => ({ custos:[], valores:[], itens:[], reservas:[], marchas:[], estoques:[], fluxos:[] })
  const organica = grupo()
  const outrasOrigens = { ia:grupo(), administracao:grupo(), compensacao:grupo(), ensaio:grupo(), comercial:grupo(), legado:grupo() }
  const colunas = {
    fundo:['madeira','comida','pedra','ferro'], tempo:['unidades','nominalMs','efetivoMs','excessoMs'],
    troca:['bruto','entregue','taxa','resto'], envio:['bruto','entregue','taxa','resto']
  }
  for (const dado of linhas) {
    // Não é possível atribuir uma origem segura aos agregados anteriores ao corte.
    const prefixo = /^@fonte\/(organica|ia|administracao|compensacao|ensaio|comercial)\//.exec(dado.causa)
    const fonte = prefixo?.[1] || 'legado'
    const linha = { ...dado, causa:dado.causa.slice(prefixo?.[0].length || 0) }
    const { custos, valores, itens, reservas, marchas, estoques, fluxos } = fonte === 'organica' ? organica : outrasOrigens[fonte]
    if (linha.causa.startsWith('@estoque/')) estoques.push({ ...linha, causa: linha.causa.slice(9) })
    else if (linha.causa.startsWith('@marcha/')) marchas.push({ ...linha, causa: linha.causa.slice(8) })
    else if (linha.causa.startsWith('@reserva/')) reservas.push({ ...linha, causa: linha.causa.slice(9) })
    else if (linha.causa.startsWith('@custo/')) custos.push({ ...linha, causa: linha.causa.slice(7) })
    else if (linha.causa.startsWith('@valor/')) {
      const [, conta, evento] = linha.causa.split('/')
      const d = [linha.madeira,linha.comida,linha.pedra,linha.ferro]
      const campos = colunas[conta] || ['quantidade']
      valores.push({ dia: linha.dia, conta, evento, ...Object.fromEntries(campos.map((k,i)=>[k,d[i]])) })
    }
    else if (linha.causa.startsWith('@item/')) {
      const [, conta, evento, id] = linha.causa.split('/')
      itens.push({ dia: linha.dia, conta, evento, id, quantidade: linha.madeira })
    } else {
      for (const k of ['madeira','comida','pedra','ferro']) {
        linha[k] = Number(linha[k])
        if (!Number.isSafeInteger(linha[k])) throw Error('BIGINT')
      }
      fluxos.push(linha)
    }
  }
  const presentes = todos.filter(b=>!b.fora)
  const saldos = core.posicaoValores(presentes,Object.values(reino.alliances?.list||{}))
  return { ...organica, outrasOrigens, saldos, escalaMercado:core.ESCALA_MERCADO, acervo:core.posicaoItens(presentes), emTransito:core.posicaoMarchas(presentes), unidadesPorRecurso:core.HOURU, versao:core.RULES_VERSION, safra:core.RULES.safra, dia, geral:resumo(humanos),
    niveis:niveis.map(nivel=>({nivel,...resumo(humanos.filter(b=>b.levels[0]===nivel))})) }
}

'use strict'
// Apenas agregados. Nunca envia nomes, identificadores de conta ou ordens ao navegador.
function distribuir(valores){
  const n=valores.length
  if(!n)return {total:0,media:0,mediana:0,p90:0,p99:0,concentracao:0,gini:0}
  const v=valores.sort((a,b)=>a-b)
  let total=0,topo=0,soma=0n
  for(let i=0;i<n;i++){
    if(!Number.isSafeInteger(v[i])||v[i]<0)throw Error('SALDO')
    total+=v[i]
    if(i>=n-Math.ceil(n/10))topo+=v[i]
    soma+=BigInt(2*i+1-n)*BigInt(v[i])
  }
  if(!Number.isSafeInteger(total))throw Error('BIGINT')
  const posto=p=>v[Math.ceil(n*p/100)-1]
  return { total, media:total/n, mediana:(v[Math.floor((n-1)/2)]+v[Math.floor(n/2)])/2,
    p90:posto(90), p99:posto(99), concentracao:total?topo/total:0, gini:total?Number(soma)/(n*total):0 }
}

module.exports = async function economia(core, reino, contas, q, id, vivas=new Map(), agora=reino.t, atividade=true) {
  const todos = core.governors(reino)
  const humanos = [...new Set(contas.values())].map(i => todos[i]).filter(b => b?.human && !b.fora)
  const pesos=core.RULES.mercado.troca.valor
  const resumo = cidades => {
    const n = cidades.length
    const series = pesos.map((_,k)=>({...distribuir(cidades.map(b=>b.r[k])),
      hora:Math.round(core.sum(cidades.map(b=>core.rate(b,k))))}))
    const riqueza=distribuir(cidades.map(b=>core.sum(b.r.map((v,k)=>v*pesos[k]))))
    return { n, series, riqueza, consumo:core.sum(cidades.map(core.upkeepPerHour)),
      deficit:cidades.filter(b => core.rate(b,1)<core.upkeepPerHour(b)).length }
  }
  // Uma fotografia do caixa atual por coorte. Apenas identificadores internos
  // para cruzamento, descartados antes da serialização.
  const acessos=await q(atividade?
    'select c.id as conta,greatest(c.ultimo_acesso,a.ultima) as ultima from jogo.contas c left join jogo.atividade a on a.conta=c.id and a.reino=$1':
    'select id as conta,ultimo_acesso as ultima from jogo.contas',atividade?[id]:[])
  const ultima=new Map()
  for(const {conta,ultima:t} of acessos){
    const b=todos[contas.get(conta)]
    if(!b?.human||b.fora)continue
    for(const data of [t,vivas.get(conta)?.ultima]){
      if(data!=null&&+data<=agora&&+data>(ultima.get(b)||0))ultima.set(b,+data)
    }
  }
  const recentes=dias=>humanos.filter(b=>ultima.get(b)>=agora-dias*86400000)
  const semana=recentes(7)
  const ativos=[1,7,30].map(dias=>({dias,...resumo(dias===7?semana:recentes(dias))}))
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
  const avaliar=require('./alertas.cjs')
  const alertas=avaliar(core,humanos,semana,organica.estoques,dia)
  return { ...organica, outrasOrigens, ativos, pesos, alertas, limitesAlertas:avaliar.limites, saldos, escalaMercado:core.ESCALA_MERCADO, acervo:core.posicaoItens(presentes), emTransito:core.posicaoMarchas(presentes), unidadesPorRecurso:core.HOURU, versao:core.RULES_VERSION, safra:core.RULES.safra, dia, geral:resumo(humanos),
    niveis:niveis.map(nivel=>({nivel,...resumo(humanos.filter(b=>b.levels[0]===nivel))})) }
}

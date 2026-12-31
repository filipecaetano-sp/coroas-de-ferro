'use strict'
// Triagem agregada de leitura. Nenhuma sanção, alteração de regra ou bloqueio de conta.
const limites=Object.freeze({amostra:10,castelo:5,dias:30,multiplo:3,pisoHoras:12})
const materiais=['madeira','comida','pedra','ferro']
module.exports=function alertas(core,humanos,semana,estoques,dia){
  const sinais=[]
  const elegiveis=semana.filter(b=>b.levels[0]>=limites.castelo)
  const reserva=core.RULES.safra.reservaHoras
  const producao=estoques.filter(l=>l.causa==='producao'&&l.dia<dia&&l.dia>=dia-6)
  function maioria(tipo,recurso,casos,n){
    if(n>=limites.amostra&&casos*2>n)sinais.push({tipo,recurso,casos,n})
  }
  for(const [k,campo] of materiais.entries()){
    // Dias UTC completos, sem o dia aberto, transferências ou retroativos de ensaio.
    const serie=Array(6).fill(0n)
    for(const l of producao)serie[dia-1-l.dia]+=BigInt(l[campo])
    const [ontem,...base]=serie
    if(base.every(x=>x>0n)){
      const mediana=base.sort((a,b)=>a<b?-1:a>b?1:0)[2]
      const piso=humanos.reduce((a,b)=>a+core.rate(b,k),0)*limites.pisoHoras
      if(ontem>mediana*BigInt(limites.multiplo)&&ontem>BigInt(Math.ceil(piso*core.HOURU)))
        sinais.push({tipo:'emissao',recurso:k,dia:dia-1,ontem:String(ontem),mediana:String(mediana)})
    }
    let casos=0,n=0
    for(const b of elegiveis){
      const hora=core.rate(b,k)
      if(hora<=0)continue
      n++
      if(b.r[k]>limites.dias*24*hora)casos++
    }
    maioria('acumulo',k,casos,n)
  }
  let baixos=0
  for(const b of elegiveis){
    const gasto=core.upkeepPerHour(b)
    const comida=b.r[1]+b.pending[1]+b.stock[1]/core.HOURU
    if(gasto>core.rate(b,1)&&comida<=gasto*reserva)baixos++
  }
  maioria('escassez',1,baixos,elegiveis.length)
  // IDs de fila só são comparáveis no âmbito da própria cidade.
  let repetidos=0
  for(const b of humanos){
    const vistos=new Set(),duplos=new Set()
    for(const l of b.ledger||[]){
      const c=l.custo
      if(!Number.isSafeInteger(c?.origem)||c.evento==='pagamento'||!c.restituido?.some(x=>x>0))continue
      const chave=c.classe+'/'+c.origem
      if(vistos.has(chave))duplos.add(chave)
      vistos.add(chave)
    }
    repetidos+=duplos.size
  }
  if(repetidos)sinais.push({tipo:'duplicacao',casos:repetidos})
  return sinais
}
module.exports.limites=limites

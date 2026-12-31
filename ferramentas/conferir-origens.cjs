// Mesmos lançamentos, dois agrupamentos independentes. Não misturar contas.
const A=require('node:assert/strict')
const dados=JSON.parse(require('node:fs').readFileSync(0,'utf8'))
function somar(grupos){
  const total={}
  for(const grupo of grupos)for(const [k,d] of Object.entries(grupo||{})){
    if(typeof d==='number')total[k]=(total[k]||0)+d
    else{
      const linha=total[k]??=[0,0,0,0]
      d.forEach((v,i)=>linha[i]+=v)
    }
  }
  return total
}
for(const p of dados.pontos||[dados]){
  const fontes=Object.keys(p.porOrigem)
  A.ok(fontes.length)
  for(const f of fontes)A.ok(['organica','ia','administracao','ensaio','comercial','compensacao'].includes(f))
  const grupos=Object.values(p.porOrigem)
  if(!dados.pontos){A.deepEqual(somar(grupos),p.fluxo);continue}
  for(const k of ['porMaterial','estoques','custosFilas','movimentosMarcha','movimentosReserva','movimentosItens','movimentosValores'])
    A.deepEqual(somar(grupos.map(g=>g[k])),p[k],k+' dia '+p.dia)
  for(const [chave,n] of Object.entries(p.movimentosItens))if(chave.includes('/pacote/')){
    A.equal(p.porOrigem.ensaio.movimentosItens[chave],n)
    A.ok(!p.porOrigem.organica?.movimentosItens?.[chave])
  }
}
console.log('Origens reconciliadas',dados.pontos?.length||1,Object.keys((dados.pontos?.at(-1)||dados).porOrigem))

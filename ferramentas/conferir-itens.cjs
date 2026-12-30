'use strict'
// Lê a saída JSON de progressao.js. Falha na primeira diferença inexplicada.
const assert=require('node:assert/strict')
const {pontos,id,semente}=JSON.parse(require('node:fs').readFileSync(0,'utf8'))
assert.ok(pontos.length)
for(const p of pontos){
  const previsto=structuredClone(p.acervoInicial)
  for(const [chave,n] of Object.entries(p.movimentosItens)){
    const [conta,,item]=chave.split('/')
    assert.ok(['mochila','correio'].includes(conta)&&Number.isSafeInteger(n))
    const pilha=previsto[conta]
    pilha[item]=(pilha[item]||0)+n
    if(!pilha[item])delete pilha[item]
  }
  for(const d of Object.values(p.movimentosReserva))d.forEach((v,k)=>previsto.reserva[k]+=v)
  assert.deepEqual(previsto,p.acervo)
  console.log(id,semente,'dia',p.dia,Object.keys(p.movimentosItens).length,'rubricas, diferença zero')
}

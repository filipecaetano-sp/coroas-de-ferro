'use strict'
// Roda sobre o JSON do simulador. Carteira e mérito são do jogador.
// O fundo abrange todas as alianças simuladas e pode cair por dissolução.
const assert=require('node:assert/strict')
const {pontos,id,semente}=JSON.parse(require('node:fs').readFileSync(0,'utf8'))
assert.ok(pontos.length)
for(const p of pontos){
  const previsto=structuredClone(p.saldosIniciais), tempo={}
  let conversoes=0
  for(const [chave,d] of Object.entries(p.movimentosValores)){
    const [conta,evento]=chave.split('/')
    assert.ok(d.every(Number.isSafeInteger))
    if(conta==='fundo')d.forEach((v,k)=>previsto.fundo[k]+=v)
    else if(conta==='tempo'){
      assert.equal(d[1],d[2]+d[3])
      const item=evento.split('-')[0]
      tempo[item]=(tempo[item]||0)+d[0]
    }else if(['troca','envio'].includes(conta)){
      assert.equal(d[0],d[1]+d[2]+d[3])
      assert.ok(d.every(n=>n>=0))
      conversoes++
    }else{
      assert.ok(Object.hasOwn(previsto,conta))
      previsto[conta]+=d[0]
    }
  }
  // Toda pilha consumida por uma aceleração tem um corte de tempo correspondente.
  for(const [item,n] of Object.entries(tempo))assert.equal(-p.movimentosItens['mochila/usar/'+item],n)
  for(const [chave,n] of Object.entries(p.movimentosItens)){
    const item=chave.split('/')[2]
    if(/^mochila\/usar\/(speed|train|build|research|heal|march)\d+$/.test(chave))assert.equal(tempo[item],-n)
  }
  assert.deepEqual(previsto,p.saldos)
  console.log(id,semente,'dia',p.dia,'aceleradores',Object.values(tempo).reduce((a,b)=>a+b,0),'rubricas de taxas',conversoes,'resíduo zero')
}

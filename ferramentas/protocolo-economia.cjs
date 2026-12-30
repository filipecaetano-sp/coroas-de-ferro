// Contrato do experimento. Não muda preços, rendimentos ou políticas de jogo.
const assert = require('node:assert/strict')
const protocolo = require('./protocolo-economia.json')
function chaves(obj, modelo) {
  assert.deepEqual(Object.keys(obj).sort(),Object.keys(modelo).sort())
}
function validar(p) {
  chaves(p,protocolo)
  assert.match(p.base,/^[a-f0-9]{7,40}$/)
  assert.equal(p.versao,protocolo.versao)
  assert.deepEqual(p.horizontes,[1,7,15,30,60,90,180,365,730])
  assert.equal(p.extensaoH21,1095)
  assert.deepEqual(Object.keys(p.marcosAtivo),Array.from({length:8},(_,i)=>String(5*(i+1))))
  let fim=0
  for(const faixa of Object.values(p.marcosAtivo)){
    assert.equal(faixa.length,2)
    assert.ok(faixa.every(Number.isSafeInteger)&&faixa[0]>0&&fim<=faixa[0]&&faixa[0]<faixa[1])
    fim=faixa[1]
  }
  const usadas=new Set([1,23,71])
  chaves(p.sementes,{ajuste:1,validacao:1,fecho:1})
  const execucoes=[]
  for(const [fase,faixa] of Object.entries(p.sementes)){
    const [de,ate]=faixa
    assert.ok(faixa.length===2&&faixa.every(Number.isSafeInteger)&&de>0&&ate-de===99)
    for(let s=de;s<=ate;s++){
      assert.ok(!usadas.has(s),'semente repetida '+s)
      usadas.add(s)
      for(const perfil of Object.keys(p.perfis))execucoes.push({fase,perfil,semente:s})
    }
  }
  assert.equal(execucoes.length,3000)
  assert.deepEqual(Object.keys(p.perfis).sort(),
    'atacado ativo casual economico frequente guerra intensivo moderado ocasional retorno'.split(' '))
  for(const [nome,regra] of Object.entries(p.perfis)){
    chaves(regra,{minutos:1,visitas:1,centavos:1,c5:1,c40:1,ociosidade90:1})
    const {minutos,visitas,centavos,c5,c40,ociosidade90}=regra
    assert.ok([minutos,visitas,centavos,c5,c40].every(Number.isSafeInteger))
    assert.ok(visitas>0&&minutos>=visitas&&minutos<=1440&&c5>0&&c5<c40&&c40<=730)
    assert.ok(ociosidade90>0&&ociosidade90<1)
    assert.equal(centavos,({ocasional:1050,frequente:11520})[nome]??0)
  }
  chaves(p.limites,protocolo.limites)
  for(const v of Object.values(p.limites).flat())assert.ok(Number.isFinite(v)&&v>0)
  assert.ok(Math.abs(p.limites.oferta.reduce((a,b)=>a+b,0)-1)<1e-12)
  assert.equal(p.limites.diasPorJanela,6)
  assert.ok(p.limites.fracaoJanelas<=1)
  assert.deepEqual(p.limites.aceleracaoGratis,[0.10,0.20])
  assert.equal(p.limites.oferta.length,5)
  assert.deepEqual(p.limites.recuperacaoDias,[1,3,7,14])
  assert.equal(p.vetos.length,12)
  assert.equal(new Set(p.vetos).size,p.vetos.length)
  assert.deepEqual(p.vetos,protocolo.vetos)
  return execucoes
}
function integridade(medidas) {
  chaves(medidas,Object.fromEntries(protocolo.vetos.map(k=>[k,0])))
  return protocolo.vetos.every(k=>medidas[k]===0)
}
module.exports={validar,integridade}
if(require.main===module) console.log(JSON.stringify(validar(protocolo)))

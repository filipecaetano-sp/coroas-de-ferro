const assert=require('node:assert/strict')
const p=require('./ferramentas/protocolo-economia.json')
const {validar,integridade}=require('./ferramentas/protocolo-economia.cjs')
const lista=validar(p)
assert.equal(new Set(lista.map(r=>r.perfil+'-'+r.semente)).size,3000)
for(const fase of Object.keys(p.sementes))for(const nome of Object.keys(p.perfis)){
  assert.equal(lista.filter(x=>x.fase===fase&&x.perfil===nome).length,100)
}
for(const mudar of [
  q=>delete q.perfis.moderado,q=>delete q.limites.estoqueDias,q=>q.horizontes.pop(),
  q=>delete q.marcosAtivo[35],q=>q.perfis.ativo.centavos=1,q=>q.sementes.fecho=[400,499],
  q=>q.sementes.ajuste=[22,121],q=>q.limites.oferta[0]=0.5,q=>q.limites.fracaoJanelas=NaN,
  q=>q.marcosAtivo[40][0]=449,q=>q.vetos.pop(),q=>delete q.perfis.casual.c5
]){
  const copia=structuredClone(p)
  mudar(copia)
  assert.throws(()=>validar(copia))
}
const contadores=Object.fromEntries(p.vetos.map(k=>[k,0]))
assert.ok(integridade(contadores))
assert.throws(()=>integridade({}))
for(const k of p.vetos)for(const n of [1,-1,'0',null,NaN])assert.equal(integridade({...contadores,[k]:n}),false)
console.log('Protocolo OK · 30 grupos, 3000 combinações previstas, 12 mutações e 12 vetos')

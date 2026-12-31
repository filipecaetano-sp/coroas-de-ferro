const A=require('node:assert/strict')
const exemplo=()=>{const w=pioneerWorld(Date.UTC(2027,0,1));ensureLayout(w);return w}
{
  const w=exemplo(),entradas=[]
  watchFlows((d,c,t,x,b,origem)=>entradas.push(origem))
  try{
    credit(w,[10,0,0,0],'Teste')
    credit(w.bots[0],[10,0,0,0],'Teste')
    A.deepEqual(entradas,['organica','ia'])
  }finally{watchFlows(null)}
}
{
  const w=exemplo(),caixa=[],pilhas=[],valores=[]
  watchFlows((d,c,t,x,b,f)=>caixa.push([c,f]),null,null,
    (b,c,e,i,n,f)=>pilhas.push(f),(b,c,e,d,f)=>valores.push(f))
  const antes=DEV_TOOLS.habilitado
  try{
    DEV_TOOLS.habilitado=true
    A.throws(()=>adminOrder(w,{target:0,action:'resource',i:0,n:0}))
    w.r=zero()
    act(w,'aid',{})
    A.deepEqual(caixa,[['Socorro','compensacao']])
    A.equal(origemFluxo(w),'organica')
    adminOrder(w,{target:0,action:'resource',i:0,n:10})
    A.deepEqual(caixa.at(-1),['Administração','administracao'])
    A.equal(origemFluxo(JSON.parse(JSON.stringify(w))),'administracao')
    const b=exemplo()
    fichaPessoal(b);carteiraAmbiente(b,'ensaio')
    const ordem={pedido:'pedido-1',pacote:'madeira',ambiente:'ensaio'}
    A.throws(()=>lojaEntregaPacote(b,{...ordem,pacote:'invalido'}))
    A.equal(origemFluxo(b),'organica')
    pilhas.length=valores.length=0
    A.equal(lojaEntregaPacote(b,ordem),true)
    const n=pilhas.length
    A.equal(lojaEntregaPacote(b,ordem),false)
    A.equal(pilhas.length,n)
    A.ok(n>0)
    A.equal(origemFluxo(JSON.parse(JSON.stringify(b))),'ensaio')
    lojaEstornaPacote(b,ordem.pedido)
    A.ok([...pilhas,...valores].every(x=>x==='ensaio'))
    A.equal(origemFluxo(exemplo()),'organica')
  }finally{DEV_TOOLS.habilitado=antes;watchFlows(null)}
}
console.log('Origens isoladas e escopos restaurados OK')

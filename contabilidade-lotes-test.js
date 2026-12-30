// cat core.js contabilidade-lotes-test.js | node
{
  const assert=require('node:assert/strict')
  const novo=()=>{
    const w=pioneerWorld(0)
    w.levels[0]=15
    w.levels[1]=w.levels[5]=6
    w.levels[slotsOf(5)[1]]=5
    w.levels[6]=w.levels[7]=w.levels[4]=3
    w.vip.ativoAte=day
    w.r=[0,500000,0,0]
    accrueStock(w,600007)
    w.army[0]=5000
    return w
  }
  const estado=w=>[w.stock,w.held,w.foodCarry,w.r,w.pending,taxes(w,w.t),w.stockCarry]
  const uma=novo(),varias=structuredClone(uma)
  accrueStock(uma,uma.t+997*17)
  for(let i=0;i<997;i++)accrueStock(varias,varias.t+17)
  assert.deepEqual(varias.stock,uma.stock)
  assert.deepEqual(estado(varias),estado(uma))
  // O observador separa o livro de caixa e o de lotes e tributos. É somente leitura.
  function medir(w,fn){
    const caixa=zero(),livro={}
    const ini=structuredClone(estado(w))
    watchFlows(d=>d.forEach((q,k)=>caixa[k]+=q),(b,conta,d)=>{
      assert.equal(b,w)
      const a=livro[conta]??=zero()
      d.forEach((q,k)=>{assert.ok(Number.isSafeInteger(q));a[k]+=q})
    })
    try{fn(w)}finally{watchFlows(null)}
    const v=(nome,k)=>livro[nome]?.[k]||0
    for(let k=0;k<4;k++){
      assert.equal(w.r[k]-ini[3][k],caixa[k],'caixa '+k)
      assert.equal(w.stock[k]-ini[0][k],v('producao',k)+v('estreia',k)+v('sustento',k)+v('retirada',k),'lotes '+k)
      assert.equal(taxes(w,w.t)[k]-ini[5][k],v('tributo',k)+v('arrecadacao',k),'tributo '+k)
      assert.equal(w.stock[k],sum(PRODUCER_SLOTS[k].map(i=>w.held[i])))
    }
    return {caixa,livro}
  }
  for(const tropas of [0,150,5000,50000])for(const h of [1,13,80]){
    const a=novo()
    a.army[0]=tropas
    a.vip.ativoAte=a.t+501003
    a.buffs={producao:a.t+903997}
    a.estates.lands=[{p:legacyPoint([68,64]),since:a.t,rank:0}]
    a.stockCarry[3]=4
    const b=structuredClone(a),fim=a.t+h*HOURU+93
    const unico=medir(a,w=>accrueStock(w,fim))
    const partes=medir(b,w=>{
      for(let t=w.t+73;t<fim;t+=110033)accrueStock(w,t)
      accrueStock(w,fim)
    })
    assert.deepEqual(estado(a),estado(b))
    assert.equal(b.stockCarry[3],4)
    assert.deepEqual(partes,unico)
    assert.ok(a.r[1]>=Math.min(500000,reserve(a),SAFRA.reservaHoras*tropas))
    assert.deepEqual(estado(migrate(JSON.parse(JSON.stringify(a)))),estado(a))
    const recolha=medir(a,w=>{
      act(w,'collectUnit',{i:1})
      act(w,'collect',{})
      act(w,'tax',{})
    })
    for(let k=0;k<4;k++){
      assert.equal(recolha.caixa[k]*HOURU,-(recolha.livro.retirada[k]+recolha.livro.arrecadacao[k]))
    }
    const antes=structuredClone(estado(a))
    accrueStock(a,a.t)
    assert.throws(()=>act(a,'tax',{}),/EMPTY/)
    assert.deepEqual(estado(a),antes)
  }
  for(const [i,k,qtd] of [[1,0,60],[5,1,350]]){
    for(const reconstruida of [false,true]){
      const b=pioneerWorld(0)
      if(reconstruida){b.demolitionPeaks=names.map(()=>0);b.demolitionPeaks[i]=1}
      const {livro}=medir(b,w=>{
        finish(w,{kind:'build',i},w)
        accrueStock(w,w.t)
      })
      assert.equal(b.stock[k],reconstruida?0:qtd*HOURU)
      assert.equal(livro.estreia?.[k]||0,b.stock[k])
      assert.equal(livro.producao,undefined)
    }
  }
  const f=novo()
  f.estates.lands=[{p:legacyPoint([68,64]),since:f.t,rank:1}]
  const alvo=ESTUDO_UNICO.tributos.i
  accrueStock(f,f.t+HOURU)
  const antes=taxes(f,f.t)
  finish(f,{kind:'tech',i:alvo},f)
  assert.deepEqual(taxes(f,f.t),antes,'o estudo não retroage')
  console.log('Lotes · 997 passos, 12 cenários, duas contabilidades, recolha, tributo e retomada OK')
}
{
  // Tropas de uma conta anterior ao teto. Não confiscar o excedente nem perder
  // a fração de consumo quando o produto cru de ms por taxa ultrapassa 2^53.
  const assert=require('node:assert/strict')
  const a=pioneerWorld(0)
  a.vip.ativoAte=0
  a.levels[5]=4
  a.levels[0]=40
  a.army[0]=1000001
  a.r[1]=1e12
  a.foodCarry=34567
  const b=structuredClone(a),fim=day*3650+12345
  const total=BigInt(upkeepPerHour(a)-rate(a,1))*BigInt(fim)+BigInt(a.foodCarry)
  accrueStock(a,fim)
  for(let t=day;t<fim;t+=day)accrueStock(b,t)
  accrueStock(b,fim)
  assert.equal(a.foodCarry,b.foodCarry)
  assert.equal(a.foodCarry,Number(total%BigInt(HOURU)))
  assert.equal(a.r[1],1e12-Number(total/BigInt(HOURU)))
  assert.deepEqual(a.r,b.r)
  assert.deepEqual(a.army,b.army)
  console.log('Dez anos OK · fração restante',a.foodCarry)
}

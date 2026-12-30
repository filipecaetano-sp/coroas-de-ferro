// A22.04. Os lançamentos por item devem reproduzir o inventário e o correio
// sem acrescentar valor de face dos envelopes, baús ou pacotes ao caixa.
const A=require('node:assert/strict')
const t0=1700000000000
function preparar(){
  const w=pioneerWorld(t0)
  ensureLayout(w)
  return w
}
{
  const w=preparar(), vistos=[]
  watchFlows(null,null,null,(b,conta,evento,id,n)=>vistos.push([conta,evento,id,n]))
  try{
    act(w,'useItem',{item:'supplies',n:1})
    A.ok(vistos.some(([c,e,id,n])=>c==='mochila'&&e==='abrir'&&id==='supplies'&&n===-1),'Faltou a baixa do baú')
    A.equal(vistos.length,4)
  }finally{watchFlows(null)}
}
// Oráculo por saldo de abertura. Somente os movimentos observados podem
// explicar a diferença no saldo final. Não simula custos ou regras de entrega.
function observar(w,teste){
  const abertura=posicaoItens([w]), caixa=w.r.slice(), eventos=[]
  watchFlows((d,c)=>{eventos.push(c);d.forEach((v,k)=>caixa[k]+=v)},null,null,(b,conta,evento,id,n)=>{
    eventos.push([conta,evento,id,n])
    if(conta==='reserva')n.forEach((v,k)=>abertura.reserva[k]+=v)
    else{
      const pilha=abertura[conta]
      pilha[id]=(pilha[id]||0)+n
      A.ok(pilha[id]>=0)
      if(!pilha[id])delete pilha[id]
    }
  })
  const conferir=(b=w)=>{
    A.deepEqual(posicaoItens([b]),abertura)
    A.deepEqual(b.r,caixa)
  }
  try{teste(eventos,conferir);conferir()}finally{watchFlows(null)}
}
const aberturas=itemCatalog.filter(i=>['chest','resource','carga'].includes(i.kind))
A.equal(aberturas.length,20)
for(const item of aberturas)for(const n of [1,2]){
  const w=preparar()
  w.levels[1]=1
  w.levels[5]=1
  w.r=zero()
  w.inventory={[item.id]:n}
  observar(w,(eventos,conferir)=>{
    const abrir=()=>act(w,'useItem',{item:item.id,n})
    abrir()
    A.equal(itemCount(w,item.id),0)
    if(item.kind==='chest'){
      A.deepEqual(w.r,zero())
      for(const [id,q] of Object.entries(item.contents))A.equal(itemCount(w,id),q*n)
    }else{
      const esperado=item.kind==='resource'?zero():cargaRende(w,item.amount)
      if(item.kind==='resource')esperado[item.target]=item.amount
      A.deepEqual(w.r,esperado.map(v=>v*n))
      A.ok(sum(w.r)>0)
    }
    conferir()
    const antes=eventos.length
    A.throws(abrir,/ITEM_EMPTY/)
    A.equal(eventos.length,antes)
  })
}
{
  const w=preparar()
  w.inventory.wood100=itemLimit
  observar(w,(eventos,conferir)=>{
    A.throws(()=>act(w,'useItem',{item:'supplies',n:1}),/ITEM_LIMIT/)
    A.equal(eventos.length,0)
    const cheia={id:'cheia',cat:'presentes',titulo:'Pilhas',texto:'',itens:{wood100:1,supplies:1}}
    postAdd(w,cheia);postAdd(w,cheia)
    postAdd(w,{...cheia,id:'livre',itens:{speed30:1}})
    A.equal(eventos.length,3)
    A.throws(()=>act(w,'post',{op:'coletar',id:'cheia'}),/ITEM_LIMIT/)
    act(w,'post',{op:'coletarTudo'})
    A.equal(w.boost,1)
    A.equal(postView(w).pendentes,1)
    A.equal(itemCount(w,'supplies'),1)
    conferir()
    act(w,'post',{op:'lerTudo'})
    act(w,'post',{op:'apagarLidas'})
    A.equal(w.post.length,1)
    act(w,'useItem',{item:'wood100',n:1})
    act(w,'post',{op:'coletar',id:'cheia'})
    A.equal(itemCount(w,'supplies'),2)
    A.equal(w.r[0],300)
    A.throws(()=>act(w,'post',{op:'coletarTudo'}),/EMPTY/)
    A.throws(()=>postColetar(w,w.post[0]),/REQUIREMENT/)
  })
}
{
  const w=preparar()
  observar(w,(eventos,conferir)=>{
    act(w,'story',{op:'pular'})
    const presente=posicaoItens([w])
    A.deepEqual(presente.correio,RULES.boasVindas)
    const recuperar=()=>{
      const b=migrate(JSON.parse(JSON.stringify(w)))
      A.ok(valid(b))
      Object.assign(w,b)
      conferir()
    }
    recuperar()
    act(w,'post',{op:'coletar',id:'boasvindas'})
    act(w,'post',{op:'apagar',id:'boasvindas'})
    recuperar()
    act(w,'story',{op:'retomar'});act(w,'story',{op:'pular'})
    A.deepEqual(posicaoItens([w]).correio,{})
    A.equal(itemCount(w,'supplies'),2)
    act(w,'useItem',{item:'supplies',n:2})
    A.deepEqual(w.r,[200,0,0,0])
    act(w,'useItem',{item:'wood100',n:2})
    A.deepEqual(w.r,[400,0,0,0])
    recuperar()
  })
}
{
  const w=preparar(), limite=cap(w)
  w.r=[limite-2,limite,limite,limite]
  observar(w,(eventos,conferir)=>{
    credit(w,[10,20,30,40],'Prêmio de teste')
    A.deepEqual(w.pending,[8,20,30,40])
    A.throws(()=>act(w,'pending',{}),/EMPTY/)
    book(w,[-4,-100,0,-10],'Despesa')
    act(w,'pending',{})
    A.deepEqual(w.pending,[4,0,30,30])
    A.deepEqual(w.r,[limite,limite-80,limite,limite])
    A.throws(()=>act(w,'pending',{}),/EMPTY/)
    conferir()
    book(w,[-limite,0,0,0],'Despesa')
    adminOrder(w,{target:0,action:'resource',i:0,n:-3})
    A.equal(w.pending[0],1)
  })
}
{
  const w=preparar()
  w.r[0]=cap(w);w.pending[0]=Number.MAX_SAFE_INTEGER
  observar(w,eventos=>{
    A.throws(()=>credit(w,[1,10,0,0],'Limite'),/ITEM_LIMIT/)
    A.equal(eventos.length,0)
  })
}
console.log('Itens OK · 40 aberturas, postagem, lotação, retirada parcial, repetição e migração')
// Pilha cheia durante entrega de ensaio. O estorno não deve retirar o
// estoque anterior no lugar do que não chegou à mochila.
for(const recolher of [false,true]){
  const w=preparar()
  w.levels[0]=15
  fichaPessoal(w);carteiraAmbiente(w,'ensaio')
  w.inventory.carga1=itemLimit-1
  w.inventory.build3600=itemLimit
  const pedido='pedido-limite',ordem={pedido,pacote:'madeira',ambiente:'ensaio'}
  observar(w,(eventos,conferir)=>{
    A.equal(lojaEntregaPacote(w,ordem),true)
    A.equal(lojaEntregaPacote(w,ordem),false)
    conferir()
    if(recolher){
      A.deepEqual(posicaoItens([w]).correio,{build3600:1,carga1:1})
      modifyItem(w,'build3600',-1);modifyItem(w,'carga1',-1)
      act(w,'post',{op:'coletarTudo'})
      act(w,'post',{op:'apagarLidas'})
    }
    Object.assign(w,migrate(JSON.parse(JSON.stringify(w))))
    A.ok(valid(w))
    conferir()
    const estorno=lojaEstornaPacote(w,pedido)
    A.equal(itemCount(w,'build3600'),itemLimit-Number(recolher))
    A.equal(itemCount(w,'carga1'),itemLimit-1-Number(recolher))
    A.equal(itemCount(w,'speed3600'),0)
    A.deepEqual(estorno.faltou,{})
    A.deepEqual(posicaoItens([w]).correio,{})
    A.equal(lojaEstornaPacote(w,pedido),null)
    A.equal(lojaEntregaPacote(w,ordem),false)
  })
}
{
  const w=preparar()
  fichaPessoal(w);carteiraAmbiente(w,'ensaio')
  const ordem={pedido:'pedido-0',pacote:'madeira',ambiente:'ensaio'}
  for(let i=0;i<=LOJA.moeda.historico;i++){
    A.equal(lojaEntregaPacote(w,{...ordem,pedido:'pedido-'+i}),true)
  }
  A.ok(!Object.hasOwn(w.carteira.pedidos,ordem.pedido))
  const antes=structuredClone(w.carteira)
  A.equal(lojaEntregaPacote(w,ordem),false)
  A.deepEqual(w.carteira,antes)
  A.ok(valid(w))
  const max=Number.MAX_SAFE_INTEGER
  w.pending=[max,0,0,0]
  A.equal(posicaoItens([w,w,w]).reserva[0],String(BigInt(max)*3n))
}
console.log('Excedente de pacote, estorno com e sem resgate e pedido fora da janela OK')
for(const p of LOJA.pacotes){
  const w=preparar()
  w.levels[0]=20
  fichaPessoal(w);carteiraAmbiente(w,'ensaio')
  const ordem={pedido:'teste-'+p.id,pacote:p.id,ambiente:'ensaio'}
  const inicial=posicaoItens([w])
  observar(w,(eventos,conferir)=>{
    A.equal(lojaEntregaPacote(w,ordem),true)
    A.equal(lojaEntregaPacote(w,ordem),false)
    conferir()
    for(const [id,n] of Object.entries(p.itens))A.equal(itemCount(w,id),(inicial.mochila[id]||0)+n)
    A.deepEqual(lojaEstornaPacote(w,ordem.pedido).faltou,{})
    A.deepEqual(posicaoItens([w]),inicial)
  })
}
console.log('Seis pacotes comerciais de ensaio sem duplicação ou perda OK')

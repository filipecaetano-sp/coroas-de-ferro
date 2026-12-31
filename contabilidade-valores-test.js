const A=require('node:assert/strict')
const nova=()=>{const w=pioneerWorld(1700000000000);ensureLayout(w);return w}
{
  const w=nova()
  w.levels[MERCADO]=4
  w.r[0]=300
  A.equal(trocaPlano(w,0,1,300).recebe,207,'300 com 31% de taxa')
}
let casos=0
for(const [base,passo,minimo] of [[350,10,100],[300,7,50]]){
  for(let l=1;l<=40;l++)for(let z=0;z<=10;z++){
    const m=base===350?RULES.mercado.troca:RULES.mercado
    const taxa=Math.max(0,Math.max(m.taxaMinima,m.taxaInicial-m.taxaPorNivel*l)-z*.005)
    const milesimos=Math.max(0,Math.max(minimo,base-passo*l)-z*5)
    for(let n=1;n<=1000;n++){
      const esperado=Math.floor(n*(1000-milesimos)/1000)
      const x=liquidarMercado(n,taxa)
      A.equal(x.recebe,esperado)
      A.equal(x.parcelas[2],n*milesimos)
      A.equal(x.parcelas[0],x.parcelas[1]+x.parcelas[2]+x.parcelas[3])
      casos++
    }
  }
}
function acompanhar(w,teste){
  const saldo=()=>posicaoValores(governors(w),Object.values(w.alliances.list))
  const previsto=saldo(),eventos={}
  watchFlows(null,null,null,null,(b,conta,nome,d)=>{
    const e=eventos[conta+'/'+nome]??=zero()
    A.ok(d.every(Number.isSafeInteger))
    d.forEach((v,k)=>e[k]+=v)
    if(conta==='fundo')d.forEach((v,k)=>previsto.fundo[k]+=v)
    else if(conta in previsto)previsto[conta]+=d[0]
  })
  const verificar=()=>A.deepEqual(saldo(),previsto)
  try{teste(eventos,verificar);verificar()}finally{watchFlows(null)}
}
for(let i=0;i<4;i++)for(let para=0;para<4;para++)if(para!==i){
  const w=nova(),n=303
  w.levels[MERCADO]=4;w.r=zero();w.r[i]=n
  acompanhar(w,(eventos)=>{
    const prev=trocaPlano(w,i,para,n)
    act(w,'troca',{i,para,n})
    A.equal(w.r[para],prev.recebe);A.equal(w.r[i],0)
    const d=eventos['troca/'+i+'-'+para],peso=[1,1,6,12]
    A.equal(d[0],n*peso[i]*1000)
    A.equal(d[1],w.r[para]*peso[para]*1000)
    A.equal(d[2],n*peso[i]*310)
    A.equal(d[0],d[1]+d[2]+d[3])
    A.ok(d[3]>=0&&d[3]<peso[para]*1000)
    A.throws(()=>act(w,'troca',{i,para,n}),/INSUFFICIENT_RESOURCES/)
    A.equal(eventos['troca/'+i+'-'+para][0],d[0])
  })
}
{
  const w=nova(),b=w.bots[0]
  w.region.clan=b.region.clan=0;w.region.joined=b.region.joined=0
  w.levels[0]=b.levels[0]=15;w.levels[MERCADO]=15
  w.r=[600,600,600,600]
  acompanhar(w,eventos=>{
    act(w,'send',{a:w.r.slice(),p:b.base})
    A.deepEqual(w.jobs.at(-1).load,[483,483,483,483])
    for(let k=0;k<4;k++)A.deepEqual(eventos['envio/'+k],[600000,483000,117000,0])
  })
}
console.log('Mercado OK',casos,'liquidações, 12 pares e 4 componentes de envio')
{
  const w=nova()
  fichaPessoal(w);carteiraAmbiente(w,'ensaio')
  acompanhar(w,(eventos,verificar)=>{
    const o={pedido:'pacote-010',ambiente:'ensaio',pacote:'madeira'}
    A.ok(lojaEntregaPacote(w,o));A.ok(!lojaEntregaPacote(w,o))
    const mover=q=>carteiraLanca(w,{q,tipo:q>0?'ganho':'gasto',origem:'ensaio',destino:'teste'})
    mover(-60)
    A.equal(lojaEstornaPacote(w,o.pedido).divida,60)
    A.equal(lojaEstornaPacote(w,o.pedido),null)
    verificar()
    mover(50);A.equal(w.carteira.divida,10);verificar()
    mover(25);A.equal(w.carteira.divida,0);A.equal(w.carteira.saldo,15)
    A.throws(()=>mover(-16),/NO_COINS/)
    A.equal(eventos['divida/quitacao'][0],-60)
    for(let i=0;i<250;i++){mover(2);mover(-1)}
    A.ok(validCarteira(w.carteira))
    A.equal(w.carteira.saldo,265)
    A.ok(w.carteira.fechado>0)
  })
}
{
  const w=nova()
  w.levels[0]=10;w.levels[14]=1;w.region.joined=0;w.r=w.r.map(()=>50000)
  act(w,'allyCreate',{name:'Casa do Vale',tag:'VA'})
  const cla=w.region.clan,a=allianceOf(w,cla)
  const ordem=(op,d={})=>act(w,'allyCouncil',{op,cla,...d},w,true)
  acompanhar(w,(eventos,verificar)=>{
    const antes=w.r.slice()
    ordem('doar',{n:3})
    A.throws(()=>ordem('doar',{n:1}),/REQUIREMENT/)
    A.deepEqual(a.fundo,antes.map((v,k)=>v-w.r[k]))
    A.deepEqual(eventos['fundo/doacao'],a.fundo)
    verificar()
    ordem('chat');A.throws(()=>ordem('chat'),/REQUIREMENT/)
    ordem('estudo',{i:0});ordem('apoiar',{inicio:a.estudo.inicio})
    A.throws(()=>ordem('apoiar',{inicio:a.estudo.inicio}),/REQUIREMENT/)
    A.equal(eventos['merito/ajuda'][0],conselhoCfg.creditoAjuda)
    verificar()
    act(w,'allianceBuy',{i:0,n:1})
    A.equal(eventos['merito/loja-supplies'][0],-allianceStore[0].price)
    addMerit(w,maxMerit,'limite')
    A.equal(w.strategy.merit,maxMerit)
    A.throws(()=>ordem('meta',{i:0}))
    verificar()
    const restante=a.fundo.slice()
    exitAlliance(w,0,'fim do teste')
    A.deepEqual(eventos['fundo/dissolucao'],restante.map(v=>v?-v:0))
    A.equal(w.strategy.merit,maxMerit)
  })
}
console.log('Carteira, dívida, mérito, teto, loja, ajuda e dissolução OK')
const selos=itemCatalog.filter(x=>['speed','march'].includes(x.kind))
A.equal(selos.length,13)
for(const item of selos){
  const w=nova(),kind=item.job||(item.kind==='speed'?'build':'out')
  const j={kind,start:w.t,end:w.t+3600123,id:1,i:1}
  w.jobs=[j]
  if(item.kind==='march'){j.action='gather';j.p=[1,2];j.a=[1,0,0,0]}
  const n=item.kind==='march'?2:1
  const nominal=item.kind==='march'?1575054:item.amount*1000
  if(kind==='heal'||kind==='train')j.a=[1,0,0,0]
  if(item.kind!=='march')j.end=w.t+nominal+1000
  const antes=j.end
  modifyItem(w,item.id,n)
  acompanhar(w,eventos=>{
    act(w,'useItem',{item:item.id,n,i:j.id})
    const corte=antes-j.end
    A.equal(itemCount(w,item.id),0)
    A.equal(corte,nominal,item.id)
    A.deepEqual(eventos['tempo/'+item.id+'-'+kind],[n,nominal,corte,0])
    A.throws(()=>act(w,'useItem',{item:item.id,n,i:j.id}),/ITEM_EMPTY/)
  })
}
{
  const w=nova()
  act(w,'build',{i:1,lot:suggestParcel(w,1)})
  const j=w.jobs[0]
  j.end=w.t+4001
  modifyItem(w,'speed30',1)
  acompanhar(w,eventos=>{
    act(w,'boost',{i:j.id})
    A.deepEqual(eventos['tempo/speed30-build'],[1,30000,4001,25999])
    A.equal(w.levels[1],1)
    A.equal(w.boost,0)
  })
}
console.log('13 tipos de acelerador, cortes compostos e excesso no fim da obra OK')

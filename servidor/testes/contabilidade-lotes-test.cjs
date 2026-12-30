'use strict'
// PostgreSQL descartável. Relógio controlado, mesmo escritor e mesmos recibos do serviço.
const assert=require('node:assert/strict'),crypto=require('node:crypto')
const B=require('./base.cjs'),core=require('../motor.cjs')
const criar=require('../mundo.cjs'), conectar=require('../banco.cjs'),economia=require('../economia.cjs')
;(async()=>{
  const db=await B.novoBanco()
  const config={banco:db.url,reino:'teste-lotes',nome:'Vale de teste',ambiente:'teste',vagas:8}
  const banco=conectar(config), pessoa=crypto.randomUUID()
  let t=Math.floor(Date.now()/86400000)*86400000+10*core.HOURU, motor
  async function ligar(){
    motor=criar({core,banco,config,registro(){},agora:()=>t,aoPerder(e){throw e}})
    const estado=await motor.abrir()
    if(estado.inicial)await motor.semear()
  }
  try{
    await ligar()
    await db.dono.query('insert into auth.users(id,email,email_confirmed_at) values($1,$2,now())',[pessoa,pessoa+'@exemplo.invalid'])
    await banco.abrirConta(pessoa)
    const vaga=await motor.ingressar(pessoa)
    const cidade=()=>core.governors(motor.mundo())[vaga]
    const painel=()=>economia(core,motor.mundo(),new Map([[pessoa,vaga]]),banco.q,config.reino)
    const ordem=(type,payload)=>({commandId:crypto.randomUUID(),worldId:'vale-01',expectedVersion:cidade().v,type,payload})
    assert.equal((await motor.comando(vaga,ordem('build',{i:1}))).error,undefined)
    t=cidade().jobs[0].end
    await motor.rodar()
    assert.equal(cidade().levels[1],1)
    const antes=cidade().r[0]
    // Sem comando, o servidor acumula dados até a próxima gravação de entidades.
    for(let i=0;i<540;i++){t+=1003;await motor.rodar()}
    const bruto=cidade().stock[0]
    assert.ok(bruto>core.HOURU)
    const retirar=ordem('collectUnit',{i:1})
    const salvar=banco.gravar
    let rejeitar=true
    banco.gravar=async(...args)=>{
      if(rejeitar){rejeitar=false;throw Error('falha controlada')}
      return salvar(...args)
    }
    await assert.rejects(motor.comando(vaga,retirar),/falha controlada/)
    assert.equal(cidade().stock[0],bruto)
    banco.gravar=salvar
    const recibo=await motor.comando(vaga,retirar)
    assert.equal(recibo.error,undefined)
    assert.deepEqual(await motor.comando(vaga,retirar),recibo)
    const saida=await painel(), quantia=cidade().r[0]-antes
    const total=(linhas,causa)=>linhas.filter(x=>x.causa===causa).reduce((v,x)=>v+Number(x.madeira),0)
    assert.equal(saida.unidadesPorRecurso,core.HOURU)
    const estreia=total(saida.estoques,'estreia')
    assert.equal(estreia,60*core.HOURU)
    assert.equal(total(saida.estoques,'producao'),Math.floor(core.rate(cidade(),0)*540*1003))
    assert.equal(total(saida.estoques,'producao')+estreia,bruto)
    assert.equal(total(saida.estoques,'retirada'),-quantia*core.HOURU)
    assert.equal(total(saida.fluxos,'Coleta'),quantia)
    assert.ok(saida.fluxos.every(x=>!x.causa.startsWith('@')))
    assert.equal(bruto-quantia*core.HOURU,cidade().stock[0])
    await motor.parar()
    await ligar()
    assert.deepEqual(await motor.comando(vaga,retirar),recibo)
    assert.deepEqual((await painel()).estoques,saida.estoques)
    assert.equal(cidade().r[0],antes+quantia)
    // Comida insuficiente no lote e um forte de nível 1. O pagamento do
    // exército é caixa, o tributo é estoque até a arrecadação.
    const g=cidade()
    g.r[1]=5000
    g.army[0]=1000
    g.estates.lands=[{p:[164,192],since:t,rank:0}]
    assert.ok(core.valid(motor.mundo()))
    t+=core.HOURU
    await motor.rodar()
    assert.equal(cidade().r[1],4000)
    const cobrar=ordem('tax',{})
    const recebido=await motor.comando(vaga,cobrar)
    assert.equal(recebido.error,undefined)
    assert.equal(cidade().r[1],4060)
    const depois=await painel()
    assert.equal(total(depois.estoques,'tributo'),80*core.HOURU)
    assert.equal(total(depois.estoques,'arrecadacao'),-80*core.HOURU)
    assert.equal(total(depois.fluxos,'Renda dos territórios'),80)
    assert.equal(depois.fluxos.find(x=>x.causa==='Manutenção militar').comida,-1000)
    await motor.parar()
    await ligar()
    assert.equal(cidade().r[1],4060)
    assert.deepEqual((await painel()).estoques,depois.estoques)
    console.log('Livro PostgreSQL OK · 540 intervalos, falha, reenvio, reinício e retirada única',bruto,quantia)
  }finally{
    await motor?.parar()
    await banco.fechar()
    await db.largar()
  }
})().catch(e=>{console.error(e);process.exitCode=1})

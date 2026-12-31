'use strict'
// PostgreSQL descartável. Relógio controlado, mesmo escritor e mesmos recibos do serviço.
const assert=require('node:assert/strict'),crypto=require('node:crypto')
const B=require('./base.cjs'),core=require('../motor.cjs')
const criar=require('../mundo.cjs'), conectar=require('../banco.cjs'),economia=require('../economia.cjs')
;(async()=>{
  const db=await B.novoBanco()
  const config={banco:db.url,reino:'teste-custos',nome:'Vale de teste',ambiente:'teste',vagas:8}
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
    const g=cidade()
    g.levels[0]=5;g.levels[1]=3;g.r=g.r.map(()=>50000)
    delete g.layout;core.ensureLayout(g);g.v++
    assert.ok(core.valid(motor.mundo()))
    const inicio=cidade().r.slice()
    const pagar=ordem('build',{i:1})
    const recibo=await motor.comando(vaga,pagar)
    assert.equal(recibo.error,undefined)
    const j=cidade().jobs[0],pago=j.cost
    assert.ok(pago.some(v=>v>=10))
    const origem=recibo.changes[0].custo
    assert.deepEqual(origem,{classe:'build',origem:j.id,evento:'pagamento'})
    const antes=await painel()
    const cancelar=ordem('cancel',{i:j.id})
    const salvar=banco.gravar
    banco.gravar=async()=>{throw Error('falha após cálculo')}
    await assert.rejects(motor.comando(vaga,cancelar),/falha após cálculo/)
    banco.gravar=salvar
    assert.deepEqual(await painel(),antes)
    assert.equal(cidade().jobs[0].id,j.id)
    await motor.parar()
    await ligar()
    const concorrente=ordem('cancel',{i:j.id})
    const [a,b,c]=await Promise.all([cancelar,cancelar,concorrente].map(o=>motor.comando(vaga,o)))
    assert.equal(a.error,undefined)
    assert.deepEqual(a,b)
    assert.equal(c.error,'STALE_VERSION')
    const estorno=a.changes[0].custo
    assert.equal(estorno.origem,origem.origem)
    assert.equal(estorno.classe,origem.classe)
    assert.deepEqual(estorno.pago,pago)
    const volta=pago.map(v=>Math.floor(v*.80))
    assert.deepEqual(estorno.restituido,volta)
    const depois=await painel()
    const rubrica=tipo=>['madeira','comida','pedra','ferro'].map(k=>Number(depois.custos.find(x=>x.causa===tipo+'/build')[k]))
    assert.deepEqual(rubrica('pagamento'),pago.map(v=>v?-v:0))
    assert.deepEqual(rubrica('cancelamento'),volta)
    assert.ok(depois.fluxos.every(x=>!x.causa.startsWith('@')))
    await motor.parar()
    await ligar()
    assert.deepEqual(await motor.comando(vaga,pagar),recibo)
    assert.deepEqual(await motor.comando(vaga,cancelar),a)
    assert.equal((await motor.comando(vaga,ordem('cancel',{i:j.id}))).error,'INVALID')
    assert.deepEqual((await painel()).custos,depois.custos)
    assert.deepEqual(cidade().r,inicio.map((v,k)=>v-pago[k]+volta[k]))
    assert.equal(cidade().jobs.length,0)
    console.log('Estorno único PostgreSQL OK',pago,volta)
  }finally{
    await motor?.parar()
    await banco.fechar()
    await db.largar()
  }
})().catch(e=>{console.error(e);process.exitCode=1})

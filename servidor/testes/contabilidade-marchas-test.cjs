'use strict'
// PostgreSQL descartável. Relógio controlado, mesmo escritor e mesmos recibos do serviço.
const assert=require('node:assert/strict'),crypto=require('node:crypto')
const B=require('./base.cjs'),core=require('../motor.cjs')
const criar=require('../mundo.cjs'), conectar=require('../banco.cjs'),economia=require('../economia.cjs')
;(async()=>{
  const db=await B.novoBanco()
  const config={banco:db.url,reino:'teste-marchas',nome:'Vale de teste',ambiente:'teste',vagas:8}
  const banco=conectar(config)
  let t=Math.floor(Date.now()/86400000)*86400000+10*core.HOURU, motor
  async function ligar(){
    motor=criar({core,banco,config,registro(){},agora:()=>t,aoPerder(e){throw e}})
    const estado=await motor.abrir()
    if(estado.inicial)await motor.semear()
  }
  try{
    await ligar()
    const contas=new Map()
    const cidade=i=>core.governors(motor.mundo())[i]
    const painel=()=>economia(core,motor.mundo(),contas,banco.q,config.reino)
    for(let k=0;k<2;k++){
      const id=crypto.randomUUID()
      await db.dono.query('insert into auth.users(id,email,email_confirmed_at) values($1,$2,now())',[id,id+'@exemplo.invalid'])
      await banco.abrirConta(id)
      const vaga=await motor.ingressar(id)
      contas.set(id,vaga)
      const g=cidade(vaga)
      g.levels=g.levels.map(()=>12)
      g.levels[0]=14
      delete g.layout
      core.ensureLayout(g)
      g.r=g.r.map(()=>4000000)
      g.v++
    }
    const [a,b]=contas.values()
    const ordem=(i,type,payload)=>({commandId:crypto.randomUUID(),worldId:'vale-01',expectedVersion:cidade(i).v,type,payload})
    const executar=async(i,c)=>{
      const recibo=await motor.comando(i,c)
      assert.equal(recibo.error,undefined,c.type+' '+recibo.error)
      return recibo
    }
    await executar(a,ordem(a,'allyCreate',{name:'Guarda do Vale',tag:'GDV'}))
    await executar(b,ordem(b,'allyRequest',{n:cidade(a).region.clan}))
    await executar(a,ordem(a,'allyAccept',{i:b>a?b:b+1}))
    t+=25*core.HOURU
    await motor.rodar()
    assert.ok(core.valid(motor.mundo()))
    const carga=[1000,400,300,200], antes=cidade(a).r.slice()
    const enviar=ordem(a,'send',{p:cidade(b).base,a:carga})
    const salvar=banco.gravar
    banco.gravar=async()=>{throw Error('falha controlada')}
    await assert.rejects(motor.comando(a,enviar),/falha controlada/)
    banco.gravar=salvar
    assert.deepEqual(cidade(a).r,antes)
    assert.deepEqual((await painel()).marchas,[])
    const recibo=await executar(a,enviar)
    assert.deepEqual(await executar(a,enviar),recibo)
    const ida=cidade(a).jobs.find(j=>j.load), liquido=ida.load.slice()
    const total=(dados,causa)=>['madeira','comida','pedra','ferro'].map(k=>
      dados.marchas.filter(x=>x.causa===causa+'/caravana').reduce((s,x)=>s+Number(x[k]),0))
    const inicio=await painel()
    assert.deepEqual(inicio.emTransito.cargas,{caravana:liquido})
    assert.deepEqual(total(inicio,'envio'),liquido)
    assert.deepEqual(total(inicio,'taxa'),carga.map((v,k)=>v-liquido[k]))
    assert.deepEqual(cidade(a).r,antes.map((v,k)=>v-carga[k]))
    await motor.parar()
    await ligar()
    assert.deepEqual((await painel()).emTransito,inicio.emTransito)
    const destino=cidade(b).r.slice()
    t=ida.end
    await motor.rodar()
    const esperado=destino.map((v,k)=>v+liquido[k])
    assert.deepEqual(cidade(b).r,esperado)
    t=cidade(a).jobs.find(j=>j.id===ida.id).end
    await motor.rodar()
    await motor.parar()
    await ligar()
    assert.deepEqual(await executar(a,enviar),recibo)
    assert.deepEqual(cidade(b).r,esperado)
    assert.deepEqual(cidade(a).r,antes.map((v,k)=>v-carga[k]))
    const fim=await painel()
    assert.ok(fim.fluxos.every(x=>!x.causa.startsWith('@')))
    assert.deepEqual(fim.emTransito.cargas,{})
    assert.deepEqual(total(fim,'envio'),liquido)
    assert.deepEqual(total(fim,'destino'),liquido.map(v=>-v))
    assert.deepEqual(total(fim,'entrega'),[0,0,0,0])
    console.log('Caravana PostgreSQL OK · duas contas, falha, repetição, dois reinícios',carga,liquido)
  }finally{
    await motor?.parar()
    await banco.fechar()
    await db.largar()
  }
})().catch(e=>{console.error(e);process.exitCode=1})

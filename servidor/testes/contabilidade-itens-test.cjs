'use strict'
// PostgreSQL descartável. Relógio controlado, mesmo escritor e mesmos recibos do serviço.
const assert=require('node:assert/strict'),crypto=require('node:crypto')
const B=require('./base.cjs'),core=require('../motor.cjs')
const criar=require('../mundo.cjs'), conectar=require('../banco.cjs'),economia=require('../economia.cjs')
;(async()=>{
  const db=await B.novoBanco()
  const config={banco:db.url,reino:'teste-itens',nome:'Vale de teste',ambiente:'teste',vagas:8}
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
    const executar=async c=>{
      const r=await motor.comando(vaga,c)
      assert.equal(r.error,undefined,c.type+' '+r.error)
      return r
    }
    // Empilhar os lançamentos da abertura do reino reproduz o acervo atual.
    const conferir=async()=>{
      const p=await painel()
      const esperado={mochila:{},correio:{}}
      for(const l of p.itens){
        assert.ok(!('madeira' in l))
        const a=esperado[l.conta]
        a[l.id]=(a[l.id]||0)+Number(l.quantidade)
        if(!a[l.id])delete a[l.id]
      }
      for(const conta of Object.keys(esperado))assert.deepEqual(p.acervo[conta],esperado[conta])
      assert.ok(p.fluxos.every(l=>!l.causa.startsWith('@')))
      return p
    }
    const inicio=await conferir()
    assert.equal(inicio.acervo.mochila.supplies,1)
    await executar(ordem('story',{op:'pular'}))
    const comCarta=await conferir()
    assert.deepEqual(comCarta.acervo.correio,core.RULES.boasVindas)
    const pegar=()=>ordem('post',{op:'coletar',id:'boasvindas'})
    const resgatar=pegar(),salvar=banco.gravar
    banco.gravar=async()=>{throw Error('falha controlada')}
    await assert.rejects(motor.comando(vaga,resgatar),/falha controlada/)
    banco.gravar=salvar
    assert.deepEqual(await conferir(),comCarta)
    const [recibo,outro]=await Promise.all([motor.comando(vaga,resgatar),motor.comando(vaga,pegar())])
    assert.equal(recibo.error,undefined)
    assert.equal(outro.error,'STALE_VERSION')
    assert.equal((await motor.comando(vaga,pegar())).error,'REQUIREMENT')
    const apos=await conferir()
    assert.deepEqual(apos.acervo.correio,{})
    assert.equal(apos.acervo.mochila.supplies,2)
    assert.equal(apos.acervo.mochila.speed30,core.RULES.boasVindas.speed30)
    const antes=cidade().r.slice()
    const bau=ordem('useItem',{item:'supplies',n:2})
    // A primeira confirmação se perde depois do COMMIT. O escritor repete o lote.
    let chamadas=0
    banco.gravar=async(...args)=>{
      await salvar(...args)
      if(++chamadas===1)throw Object.assign(Error('confirmação perdida'),{code:'ECONNRESET'})
    }
    const abriu=await executar(bau)
    banco.gravar=salvar
    assert.equal(chamadas,2)
    assert.deepEqual(cidade().r,antes)
    const pacotes=await conferir()
    assert.equal(pacotes.acervo.mochila.wood100,2)
    assert.equal(pacotes.acervo.mochila.supplies,undefined)
    assert.deepEqual(pacotes.fluxos,inicio.fluxos)
    const converter=ordem('useItem',{item:'wood100',n:2})
    const convertido=await executar(converter)
    assert.equal(cidade().r[0],antes[0]+200)
    const final=await conferir()
    assert.equal(final.acervo.mochila.wood100,undefined)
    assert.equal(final.fluxos.filter(l=>l.causa.startsWith('Inventário')).reduce((q,l)=>q+l.madeira,0),200)
    await motor.parar()
    await ligar()
    for(const [c,r] of [[resgatar,recibo],[bau,abriu],[converter,convertido]]){
      assert.deepEqual(await executar(c),r)
    }
    assert.deepEqual(await conferir(),final)
    assert.equal(cidade().r[0],antes[0]+200)
    // Reserva preexistente, maior que as dez vagas restantes no caixa.
    cidade().r[0]=1e12-10
    cidade().pending[0]=21
    const retirada=ordem("pending",{})
    await executar(retirada)
    await executar(retirada)
    const parcial=await conferir()
    assert.equal(parcial.acervo.reserva[0],11)
    assert.equal(parcial.reservas.find(l=>l.causa==="retirada").madeira,"-10")
    assert.equal(parcial.fluxos.find(l=>l.causa==="Carga").madeira,10)
    await motor.desocupar(vaga,pessoa)
    const encerrado=await conferir()
    assert.deepEqual(encerrado.acervo,{mochila:{},correio:{},reserva:[0,0,0,0]})
    console.log('Itens PostgreSQL OK · concorrência, falhas antes e depois do commit, reinício e 200 madeiras uma vez')
  }finally{
    await motor?.parar()
    await banco.fechar()
    await db.largar()
  }
})().catch(e=>{console.error(e);process.exitCode=1})

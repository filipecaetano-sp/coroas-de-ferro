'use strict'
// PostgreSQL descartável. Relógio controlado, mesmo escritor e mesmos recibos do serviço.
const assert=require('node:assert/strict'),crypto=require('node:crypto')
const B=require('./base.cjs'),core=require('../motor.cjs')
const criar=require('../mundo.cjs'), conectar=require('../banco.cjs'),economia=require('../economia.cjs')
;(async()=>{
  const db=await B.novoBanco()
  const config={banco:db.url,reino:'teste-origens',nome:'Vale de teste',ambiente:'teste',vagas:8}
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
    const operar=d=>motor.castelosIa(pessoa,d,()=>({acao:'teste_ia',alvo:'origem'}))
    const criarIA=()=>operar({acao:'criar',nivel:8,quantidade:1})
    const inicio=await painel(),gravar=banco.gravar
    banco.gravar=async()=>{throw Error('interrompido')}
    await assert.rejects(criarIA(),/interrompido/)
    banco.gravar=gravar
    assert.deepEqual(await painel(),inicio)
    await motor.parar()
    await ligar()
    const [i]=await criarIA()
    const ativo=await painel()
    const vetor=l=>['madeira','comida','pedra','ferro'].map(k=>l[k])
    const saldo=core.governors(motor.mundo())[i].r.slice()
    assert.ok(saldo.some(Boolean))
    assert.deepEqual(vetor(ativo.outrasOrigens.ia.fluxos.find(l=>l.causa==='ativacao')),saldo)
    assert.deepEqual(ativo.fluxos,inicio.fluxos)
    await operar({acao:'desativar',alvos:[i]})
    await operar({acao:'ativar',alvos:[i]})
    await operar({acao:'remover',alvos:[i]})
    await motor.parar()
    await ligar()
    const final=await painel()
    const ia=final.outrasOrigens.ia
    assert.deepEqual(ia.fluxos.map(vetor).reduce((a,d)=>a.map((v,k)=>v+d[k])),[0,0,0,0])
    for(const k of ['itens','valores','custos','fluxos','marchas','estoques','reservas'])
      assert.deepEqual(final[k],inicio[k])
    await banco.q("insert into jogo.fluxos(reino,dia,causa,madeira,comida,pedra,ferro) values($1,$2,'antigo',17,0,0,0)",[config.reino,final.dia])
    const legado=await painel()
    assert.equal(legado.outrasOrigens.legado.fluxos[0].madeira,17)
    assert.deepEqual(legado.fluxos,final.fluxos)
    console.log('IA isolada PostgreSQL OK',saldo)
  }finally{
    await motor?.parar()
    await banco.fechar()
    await db.largar()
  }
})().catch(e=>{console.error(e);process.exitCode=1})

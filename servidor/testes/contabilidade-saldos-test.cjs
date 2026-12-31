'use strict'
// PostgreSQL descartável. Relógio controlado, mesmo escritor e mesmos recibos do serviço.
const assert=require('node:assert/strict'),crypto=require('node:crypto')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const livro=require('../conciliacao.cjs'),copia=require('../copia.cjs')
const B=require('./base.cjs'),core=require('../motor.cjs')
const criar=require('../mundo.cjs'), conectar=require('../banco.cjs'),economia=require('../economia.cjs')
;(async()=>{
  const db=await B.novoBanco()
  const config={banco:db.url,reino:'teste-saldos',nome:'Vale de teste',ambiente:'teste',vagas:8}
  const banco=conectar(config)
  const pasta=fs.mkdtempSync(path.join(os.tmpdir(),'prova-saldos-'))
  let falha=false,interrompeu=false,cla,lancamentos
  const cidadeDe=b=>'cidade/'+(b.seat+1)+'/'
  // Captura independente dos agregados SQL. Só existe nesta bancada com um fundo.
  const instrumentado={...core,watchFlows(caixa,estoque,marcha,item,valor){
    core.watchFlows((d,c,t,x,b,f)=>{
      caixa(d,c,t,x,b,f)
      if(falha&&c==='Tesouro da aliança'){
        interrompeu=true
        throw Error('INTERRUPCAO')
      }
      if(lancamentos)livro.vetor(lancamentos,cidadeDe(b)+'caixa',d)
    },(b,c,d,t,f)=>{
      estoque(b,c,d,t,f)
      if(lancamentos&&!b.fora)livro.vetor(lancamentos,cidadeDe(b)+livro.estoque(c),d)
    },(b,j,c,d,f)=>{
      marcha(b,j,c,d,f)
      if(lancamentos&&livro.carga(c))livro.vetor(lancamentos,cidadeDe(b)+livro.carga(c),d)
    },(b,k,e,id,n,f)=>{
      item(b,k,e,id,n,f)
      if(!lancamentos)return
      if(k==='reserva')livro.vetor(lancamentos,cidadeDe(b)+k,n)
      else livro.somar(lancamentos,cidadeDe(b)+k+'/'+id,n)
    },(b,k,e,d,f)=>{
      valor(b,k,e,d,f)
      if(!lancamentos)return
      if(k==='fundo')livro.vetor(lancamentos,'alianca/'+cla+'/fundo',d)
      else if(['carteira','divida','merito'].includes(k))livro.somar(lancamentos,cidadeDe(b)+k,d[0])
    })
  }}
  let t=Math.floor(Date.now()/86400000)*86400000+10*core.HOURU, motor
  async function ligar(){
    motor=criar({core:instrumentado,banco,config,registro(){},agora:()=>t,aoPerder(e){throw e}})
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
    // Uma diferença de titularidade deixa o saldo agregado intacto.
    const abertura=livro.posicoes(core,motor.mundo())
    const erro=structuredClone(motor.mundo())
    core.governors(erro)[a].r[0]--
    core.governors(erro)[b].r[0]++
    const divergente=livro.posicoes(core,erro)
    assert.deepEqual(divergente.reino,abertura.reino)
    assert.deepEqual(livro.residuos(abertura.titulares,divergente.titulares,{}),[
      {conta:'cidade/'+a+'/caixa/madeira',diferenca:'-1'},
      {conta:'cidade/'+b+'/caixa/madeira',diferenca:'1'}
    ])
    assert.throws(()=>livro.residuos({x:Number.MAX_SAFE_INTEGER+1},{},{}))
    assert.equal(livro.residuos({x:'9007199254740993'},{x:'9007199254740994'}, {})[0].diferenca,'1')
    const anterior=await painel()
    const extrato=livro.movimentos(anterior)
    cla=cidade(a).region.clan
    lancamentos={}
    let pontos=0
    const conferir=async()=>{
      const fim=livro.posicoes(core,motor.mundo()),p=await painel()
      assert.equal(p.dia,anterior.dia)
      assert.deepEqual(livro.residuos(abertura.titulares,fim.titulares,lancamentos),[])
      assert.deepEqual(livro.residuos(abertura.reino,fim.reino,livro.movimentos(p),extrato),[])
      pontos++
      return fim
    }
    const ordemDoar=()=>ordem(a,'allyCouncil',{cla,op:'doar',n:3})
    const recusada=ordemDoar()
    falha=true
    const negativa=await motor.comando(a,recusada)
    falha=false
    assert.equal(interrompeu,true)
    assert.equal(negativa.error,'INTERRUPCAO')
    assert.deepEqual(await motor.comando(a,recusada),negativa)
    assert.deepEqual(await conferir(),abertura)
    assert.deepEqual(await painel(),anterior)
    const doacao=ordemDoar()
    const [r,r2]=await Promise.all([executar(a,doacao),executar(a,doacao)])
    assert.deepEqual(r,r2)
    const fundo=motor.mundo().alliances.list[cla].fundo.slice()
    assert.ok(fundo.some(Boolean))
    assert.deepEqual(fundo,r.changes[0].d.map(v=>Math.abs(v)))
    const doado=await conferir()
    const falta=structuredClone(doado.titulares)
    livro.somar(falta,'alianca/'+cla+'/fundo/pedra',-1)
    assert.deepEqual(livro.residuos(abertura.titulares,falta,lancamentos),[
      {conta:'alianca/'+cla+'/fundo/pedra',diferenca:'-1'}
    ])
    const carga=[1000,400,300,200],destino=cidade(b).r.slice()
    const enviar=ordem(a,'send',{p:cidade(b).base,a:carga})
    const envio=await executar(a,enviar)
    const ida=cidade(a).jobs.find(j=>j.load)
    const viagem=await conferir(), ateViagem=structuredClone(lancamentos), partida=t
    const livroViagem=await painel()
    await motor.parar()
    const {arquivo}=await copia.gravar({url:db.url,pasta})
    await copia.conferir(arquivo)
    await ligar()
    t=ida.end
    await motor.rodar()
    const entrega=await conferir()
    assert.deepEqual(cidade(b).r,destino.map((v,k)=>v+ida.load[k]))
    const extratoEntrega=await painel()
    const eventos=structuredClone(lancamentos)
    await motor.parar()
    // Voltar à cópia com a carga na estrada e repetir exatamente o intervalo.
    await copia.restaurar({url:db.urlDono,arquivo,substituir:true})
    t=partida
    await ligar()
    assert.deepEqual(livro.posicoes(core,motor.mundo()),viagem)
    assert.deepEqual(await painel(),livroViagem)
    assert.deepEqual(await executar(a,doacao),r)
    assert.deepEqual(await executar(a,enviar),envio)
    assert.deepEqual(await motor.comando(a,recusada),negativa)
    lancamentos=ateViagem
    t=ida.end
    await motor.rodar()
    assert.deepEqual(livro.posicoes(core,motor.mundo()),entrega)
    assert.deepEqual(await painel(),extratoEntrega)
    assert.deepEqual(lancamentos,eventos)
    await conferir()
    t=cidade(a).jobs.find(j=>j.id===ida.id).end
    await motor.rodar()
    const fim=await conferir()
    await motor.parar()
    await ligar()
    assert.deepEqual(await executar(a,enviar),envio)
    assert.deepEqual(await conferir(),fim)
    assert.deepEqual((await painel()).emTransito.cargas,{})
    console.log('Saldos OK',pontos,'cortes, fundo',fundo,'carga',ida.load,'chaves',Object.keys(fim.titulares).length)
  }finally{
    await motor?.parar()
    await banco.fechar()
    await db.largar()
    fs.rmSync(pasta,{recursive:true,force:true})
  }
})().catch(e=>{console.error(e);process.exitCode=1})

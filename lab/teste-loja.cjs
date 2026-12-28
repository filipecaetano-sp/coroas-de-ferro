// Pacotes Reais no servidor local, em ambiente de ensaio: pedido, comprovante, entrega, repetição, concorrência, queda, estorno,
// conciliação e isolamento de ambientes. Nenhuma cobrança existe. Uso: node lab/teste-loja.cjs
'use strict'
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn}=require('node:child_process'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{DatabaseSync}=require('node:sqlite')
const root=path.join(__dirname,'..'),core=Function(fs.readFileSync(path.join(root,'core.js'),'utf8')+';return{LOJA,LOJA_POR_ID,lojaPacote,validCarteira}')()
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'coroas-loja-')),port=18900+Math.floor(Math.random()*300),base='http://127.0.0.1:'+port,N=3,banco=path.join(dir,'r.sqlite')
let server,tokens,admin=''
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
const boot=(extra={})=>new Promise((ok,no)=>{
  let out='',err='';server=spawn('node',[path.join(root,'lab/server.cjs')],{env:{...process.env,COROAS_TEST_LINKS:'1',PORT:String(port),REALM_DB:banco,COROAS_PLAYERS:String(N),COROAS_DEV_ADMIN:'1',COROAS_RATE:'400',COROAS_PAGAMENTOS:'ensaio',...extra},stdio:['ignore','pipe','pipe']})
  server.stderr.on('data',d=>{err+=d});server.stdout.on('data',d=>{out+=d;const l=out.trim().split('\n');if(l.length>=N&&l[N-1].includes('#'))ok(l.map(x=>x.split('#').at(-1)))});server.on('exit',c=>no(Error('servidor saiu '+c+' '+err)))
})
const stop=(sig='SIGTERM')=>new Promise(r=>{server.removeAllListeners('exit');server.once('exit',r);server.kill(sig)})
async function call(a,url,data,extra={}){
  for(;;){const r=await fetch(base+url,{method:data!==undefined?'POST':'GET',headers:{...(a===null?{}:{Authorization:'Bearer '+(tokens[a]??a)}),...extra},body:data!==undefined?JSON.stringify(data):undefined});if(r.status===429&&!data?.pacote){await sleep(200);continue}return {status:r.status,...await r.json().catch(()=>({}))}}
}
const dono=()=>({'X-Owner-Session':admin}),state=async a=>(await call(a,'/state')).s
const cmd=async(a,type,payload)=>(await call(a,'/command',{worldId:'vale-01',commandId:crypto.randomUUID(),expectedVersion:(await state(a)).v,type,payload},a===0?dono():{})).r
const adm=async(target,action,x={})=>{const r=await cmd(0,'admin',{target,action,...x});assert.equal(r.error,undefined,action+' '+r.error)}
const pedir=(a,pacote,chave=crypto.randomUUID())=>call(a,'/loja/pedido',{pacote,chave}),pagar=(a,pedido,resultado='aprovado')=>call(a,'/loja/ensaio/pagar',{pedido,resultado}),confirmar=(a,recibo)=>call(a,'/loja/confirmar',recibo)
const carteira=async a=>(await state(a)).carteira
const passo=n=>console.log('ok ·',n)
const comprar=async(a,pacote)=>{const p=(await pedir(a,pacote)).pedido;assert.ok(p,'pedido '+pacote);const {recibo}=await pagar(a,p.id);const r=await confirmar(a,recibo);assert.equal(r.error,undefined);return {p,recibo,r}}
;(async()=>{
  // Produção não existe: o servidor nem sobe
  await assert.rejects(boot({COROAS_PAGAMENTOS:'producao',REALM_DB:path.join(dir,'p.sqlite')}),/Pagamentos reais não estão habilitados/)
  passo('pagamento de produção é recusado por falta de provedor e credenciais')
  tokens=await boot({COROAS_PAGAMENTOS:''})
  try{
    assert.equal((await call(1,'/loja')).ligado,false);assert.equal((await pedir(1,'madeira')).error,'PAGAMENTO_DESLIGADO');assert.equal((await call(1,'/state')).pagamentos.ligado,false)
    await stop();tokens=await boot();admin=(await call(0,'/admin/login',{})).token
    for(let i=0;i<N;i++)await adm(i,'building',{i:0,n:15})
    assert.equal((await call(1,'/loja')).ambiente,'ensaio');assert.equal((await carteira(1)).ambiente,'ensaio')
    passo('sem a variável de ambiente a venda fica desligada; com ela, o ambiente é de ensaio')

    // Preço e conteúdo são do servidor; o cliente só escolhe o pacote
    let r=await call(1,'/loja/pedido',{pacote:'madeira',chave:'a'.repeat(12),centavos:1,moedas:999999});assert.equal(r.pedido.centavos,260);assert.equal(r.pedido.moedas,100)
    const primeiro=r.pedido;assert.equal((await pedir(1,'madeira','a'.repeat(12))).pedido.id,primeiro.id,'mesma chave, mesmo pedido');assert.equal((await pedir(1,'ferro','a'.repeat(12))).error,'REUSED_ID');assert.equal((await pedir(1,'nada')).error,'INVALID');assert.equal((await pedir(1,'__proto__')).error,'INVALID')
    assert.equal((await pagar(2,primeiro.id)).error,'PEDIDO','pedido alheio');assert.equal((await call(null,'/loja')).status,401)
    const {recibo}=await pagar(1,primeiro.id)
    for(const troca of [{centavos:1},{pacote:'diamante'},{pedido:'PED-falso'},{ambiente:'producao'},{transacao:'outra'},{assinatura:'0'.repeat(64)},{assinatura:''},{assinatura:null}])assert.equal((await confirmar(1,{...recibo,...troca})).error,'RECIBO',JSON.stringify(troca))
    assert.equal((await confirmar(2,recibo)).error,'PEDIDO','comprovante de outra conta');assert.equal((await carteira(1)).saldo,0)
    passo('valor, pacote, conta e assinatura adulterados não entregam nada')

    // Dez confirmações ao mesmo tempo, mais o aviso do provedor: uma entrega só
    const inv=(await state(1)).inventory,todos=await Promise.all([...Array.from({length:10},()=>confirmar(1,recibo)),...Array.from({length:5},()=>call(null,'/loja/aviso',recibo))])
    assert.ok(todos.every(x=>x.status===200),JSON.stringify(todos.map(x=>x.error)));assert.equal(todos.filter(x=>x.repetido===false).length<=1,true)
    let c=await carteira(1);assert.equal(c.saldo,100);assert.equal(c.livro.length,1);assert.equal(c.livro[0].ref,primeiro.id);for(const [id,q] of Object.entries(core.lojaPacote('madeira').itens))assert.equal((await state(1)).inventory[id],(inv[id]||0)+q)
    assert.equal((await call(null,'/loja/aviso',{...recibo,centavos:5})).status,400);assert.equal((await pagar(1,primeiro.id)).error,'PEDIDO_ENTREGUE')
    passo('confirmações simultâneas e aviso repetido do provedor entregam uma vez')

    // Limite mensal conta pedidos abertos; recusa não consome
    const abertos=[];for(let i=0;i<5;i++)abertos.push(await pedir(1,'madeira'));assert.deepEqual(abertos.map(x=>x.error||'ok'),['ok','ok','ok','SHOP_LIMIT','SHOP_LIMIT'])
    assert.equal((await pagar(1,abertos[0].pedido.id,'recusado')).recusado,true);assert.ok((await pedir(1,'madeira')).pedido);assert.equal((await pedir(1,'diamante')).pedido.centavos,11990)
    assert.ok((await pedir(1,'ferro')).pedido);assert.equal((await pedir(1,'bronze')).error,'MUITOS_PEDIDOS','cinco abertos é o teto');assert.equal((await carteira(1)).saldo,100)
    passo('limite do mês não é furado com pedidos em paralelo; pagamento recusado não entrega nem consome')

    // Compras em moeda: concorrência real com a mesma versão, saldo insuficiente, preço adulterado
    await comprar(2,'ferro');const p=core.LOJA_POR_ID['molduras:carvalho'],v=(await state(2)).v
    const dez=await Promise.all(Array.from({length:10},()=>call(2,'/command',{worldId:'vale-01',commandId:crypto.randomUUID(),expectedVersion:v,type:'loja',payload:{op:'comprar',produto:p.id,n:1,preco:p.preco}})))
    assert.equal(dez.filter(x=>!x.r.error).length,1);assert.equal((await carteira(2)).saldo,320-p.preco)
    assert.equal((await cmd(2,'loja',{op:'comprar',produto:p.id,n:1,preco:p.preco})).error,'OWNED');assert.equal((await cmd(2,'loja',{op:'comprar',produto:'molduras:coroareal',n:1,preco:core.LOJA_POR_ID['molduras:coroareal'].preco})).error,'NO_COINS');assert.equal((await cmd(2,'loja',{op:'comprar',produto:'item:build3600',n:1,preco:0})).error,'PRICE')
    assert.equal((await cmd(2,'loja',{op:'entregar',pacote:'diamante',pedido:'PED-1234567'})).error,'INVALID');assert.equal((await cmd(2,'perfil',{op:'editar',moldura:'carvalho'})).error,undefined)
    const pub=(await state(1)).bots.find(b=>b.publico&&b.publico.moldura==='carvalho');assert.ok(pub,'moldura aparece para os outros');assert.ok(!(await call(1,'/state')).s.bots.some(b=>b.carteira),'carteira alheia não sai do servidor')
    assert.ok(!JSON.stringify((await call(1,'/sync?since=-1')).changed.filter(e=>e.owner!==1)).includes('carteira'))
    passo('dez compras simultâneas cobram uma vez; carteira é privada e o cosmético é público')

    // Queda entre pagar e entregar: a conciliação do início entrega
    const meio=(await pedir(2,'bronze')).pedido;await stop('SIGKILL')
    {const b=new DatabaseSync(banco);b.prepare("UPDATE pay_orders SET estado='pago',pago=?,transacao='ENSAIO-queda' WHERE id=?").run(Date.now(),meio.id);assert.throws(()=>b.exec('UPDATE wallet_moves SET q=999'),/só aceita acréscimo/);assert.throws(()=>b.exec('DELETE FROM wallet_moves'),/só aceita acréscimo/);assert.throws(()=>b.exec('DELETE FROM pay_events'),/só aceita acréscimo/);b.close()}
    tokens=await boot();admin=(await call(0,'/admin/login',{})).token
    assert.equal((await carteira(2)).saldo,320-p.preco+650);assert.equal((await call(2,'/loja')).pedidos.find(x=>x.id===meio.id).estado,'entregue')
    await stop('SIGKILL');tokens=await boot();admin=(await call(0,'/admin/login',{})).token;assert.equal((await carteira(2)).saldo,320-p.preco+650,'reinício não entrega de novo')
    assert.equal((await confirmar(1,recibo)).error,'RECIBO','comprovante de outra execução do provedor de ensaio não vale')
    passo('servidor morto entre o pagamento e a entrega: entrega uma vez ao voltar; livro não aceita troca nem exclusão')

    // Administração: só com sessão; estorno devolve, idempotente, com dívida; conciliação fecha
    assert.equal((await call(1,'/admin/loja')).status,403);assert.equal((await call(1,'/admin/loja/reembolsar',{pedido:meio.id})).status,403)
    // Gasta quase tudo em molduras raras e épicas, para o estorno encontrar menos do que entregou
    for(const m of Object.values(core.LOJA_POR_ID).filter(x=>x.grupo==='molduras'&&['rara','epica'].includes(x.raridade))){if((await carteira(2)).saldo<300)break;if(m.preco<=(await carteira(2)).saldo)assert.equal((await cmd(2,'loja',{op:'comprar',produto:m.id,n:1,preco:m.preco})).error,undefined,m.id)}
    assert.ok((await carteira(2)).saldo<300)
    const sobra=(await carteira(2)).saldo,est=await call(0,'/admin/loja/reembolsar',{pedido:meio.id},dono());assert.equal(est.pedido.estado,'estornado');assert.equal(est.detalhe.moedas+est.detalhe.divida,650);assert.equal((await carteira(2)).saldo,Math.max(0,sobra-650));assert.equal((await carteira(2)).divida,Math.max(0,650-sobra))
    assert.equal((await call(0,'/admin/loja/reembolsar',{pedido:meio.id},dono())).repetido,true);assert.equal((await call(0,'/admin/loja/reembolsar',{pedido:'x'},dono())).error,'PEDIDO')
    const painel=await call(0,'/admin/loja',undefined,dono());assert.deepEqual(painel.conciliacao.problemas,[]);assert.equal(painel.totais.estornado.n,1);assert.ok(painel.eventos.some(e=>e.tipo==='comprovante recusado'))
    const livro=(await call(0,'/admin/loja/livro?conta=2',undefined,dono())).livro;assert.equal(livro.reduce((n,l)=>n+l.q,0),(await carteira(2)).saldo);assert.equal(new Set(livro.map(l=>l.id)).size,livro.length);assert.ok(livro.every(l=>l.ambiente==='ensaio'))
    assert.deepEqual((await call(1,'/loja/livro')).livro.map(l=>l.q),[100])
    await adm(1,'moedas',{n:500});assert.equal((await carteira(1)).livro.at(-1).tipo,'ajuste');assert.deepEqual((await call(0,'/admin/loja/conciliar',{},dono())).problemas,[])
    passo('estorno idempotente com dívida, ajuste administrativo registrado e conciliação sem diferença')

    // Diferença plantada no banco aparece na conciliação e não é "corrigida" em silêncio
    await stop();{const b=new DatabaseSync(banco);b.prepare("INSERT INTO wallet_moves VALUES(1,99,'MR-X-00099',1,'compra','ensaio:ouro','carteira','PED-inventado',3000,3600,'ensaio')").run();b.close()}
    tokens=await boot();admin=(await call(0,'/admin/login',{})).token
    const tipos=(await call(0,'/admin/loja/conciliar',{},dono())).problemas.map(x=>x.tipo);for(const t of ['saldo diferente do livro','lançamento faltando','crédito sem pedido'])assert.ok(tipos.includes(t),t);assert.equal((await carteira(1)).saldo,600)
    for(let i=0;i<N;i++)assert.ok(core.validCarteira(await carteira(i)))
    passo('crédito inventado no banco é denunciado pela conciliação e não entra na carteira')
    // Banco de ensaio não abre como outro ambiente
    await stop();{const b=new DatabaseSync(banco);b.exec("UPDATE pay_meta SET valor='producao' WHERE chave='ambiente'");b.close()}
    await assert.rejects(boot(),/Este banco é do ambiente producao/);passo('o ambiente gravado no banco não muda')
    console.log('\nPacotes Reais em ensaio OK · nenhuma cobrança real existe neste servidor')
  }finally{server.removeAllListeners('exit');server.kill('SIGKILL');await sleep(100);fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error('FALHOU',e.stack);process.exit(1)})

// Entradas maliciosas contra o servidor local: nada derruba o processo, nada altera outros jogadores
// fora das regras, nada concede privilégio. Uso: node lab/seguranca.cjs [comandos]
'use strict'
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto'),{spawn}=require('node:child_process'),assert=require('node:assert/strict')
const root=path.join(__dirname,'..'),N=3,TOTAL=Number(process.argv[2]||3000)
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'coroas-seg-')),port=19300+Math.floor(Math.random()*400),base='http://127.0.0.1:'+port
let server,tokens
const boot=()=>new Promise((ok,no)=>{server=spawn('node',[path.join(root,'lab/server.cjs')],{env:{...process.env,COROAS_TEST_LINKS:'1',PORT:String(port),REALM_DB:path.join(dir,'r.sqlite'),COROAS_PLAYERS:String(N),COROAS_DEV_ADMIN:'1',COROAS_RATE:'1000000'},stdio:['ignore','pipe','pipe']});let out=''
  server.stdout.on('data',d=>{out+=d;const l=out.trim().split('\n');if(l.length>=N&&l[N-1].includes('#'))ok(l.map(x=>x.split('#').at(-1)))});server.on('exit',c=>no(Error('servidor saiu '+c)))})
const call=async(a,url,body,headers={})=>{const r=await fetch(base+url,{method:body!==undefined?'POST':'GET',headers:{Authorization:'Bearer '+(tokens[a]??a),...headers},body});return {status:r.status,body:await r.json().catch(()=>({}))}}
const state=async a=>(await call(a,'/state')).body.s
const um=a=>a[Math.floor(Math.random()*a.length)]
const valores=()=>um([0,1,-1,1e9,1.5,Number.MAX_SAFE_INTEGER,'1','__proto__','constructor','toString',null,true,[],[0,0],[1e9,1e9],[-1,-1,-1,-1],[9e9,0,0,0],{},{length:4},'x'.repeat(200),[216,256],NaN,[[[]]]])
const tipos=('loja perfil build relocate demolish train tech heal trap collect collectUnit cancel boost recall redirect march fav skip reward pending aid finish goal promote specialize signup join support give help tax fortify supply pact offer talent repair useItem dailyItem claimDaily claimWeekly claimLord royalAppoint capitalWithdraw formation allianceBuy send rallyStart rallyJoin rallyCancel rallyLeave contract wish wishPaid equip unequip forge enhance salvage combine allyCreate allyRequest allyWithdraw allyLeave allyAccept allyReject allyInvite allyAnswer allyKick allyRole allyTransfer allyOpen allyDiplomacy admin __proto__ constructor').split(' ')
const campos=['op','produto','preco','id','pacote','pedido','i','n','a','p','item','confirm','action','formation','challenge','post','name','tag','stance','accept','d','target','__proto__','constructor']
;(async()=>{
  tokens=await boot()
  try{
    // Cabeçalhos e corpos hostis
    assert.equal((await call('x','/state')).status,401)
    assert.equal((await call(1,'/command','{'.repeat(10))).status,400)
    assert.ok([400,413].includes((await call(1,'/command','"'+'a'.repeat(9000)+'"').catch(()=>({status:413}))).status))
    assert.equal((await call(1,'/sync?since=abc')).status,400)
    assert.equal((await call(1,'/receipt/../../x')).status<500,true)
    assert.equal((await new Promise(ok=>http.get({host:'127.0.0.1',port,path:'/state',headers:{Host:'evil.example',Authorization:'Bearer '+tokens[1]}},r=>{r.resume();ok(r.statusCode)}))),403)
    assert.equal((await call(1,'/admin/login','{}')).status,403,'só o jogador 0 em desenvolvimento')
    assert.equal((await call(1,'/admin/overview')).status,403)
    const vitimas=async()=>{const o=[];for(const a of [0,2]){const s=await state(a);o.push({niveis:s.levels,itens:s.inventory,clan:s.region.clan,tec:s.tech})}return o}
    const antes=await vitimas()
    let erros={},aceitos=0,v=(await state(1)).v,soma=s=>s.r.reduce((x,y)=>x+y,0)+s.army.reduce((x,y)=>x+y,0)
    for(let k=0;k<TOTAL;k++){
      const payload={};for(let j=Math.floor(Math.random()*5);j>=0;j--)Object.defineProperty(payload,um(campos),{value:valores(),enumerable:true,configurable:true,writable:true})
      const c={worldId:um(['vale-01','vale-01','vale-01','x']),commandId:crypto.randomUUID(),expectedVersion:um([v,v,v,v,v-1,-1]),type:um(tipos),payload:um([payload,payload,payload,payload,null,'x',[]])}
      const r=await call(1,'/command',JSON.stringify(c),um([{},{},{'X-Owner-Session':'f'.repeat(64)}]))
      assert.ok(r.status<500,'status '+r.status)
      if(r.body.r?.error)erros[r.body.r.error]=(erros[r.body.r.error]||0)+1;else if(r.status===200){aceitos++;assert.notEqual(c.type,'admin','comando administrativo aceito')}
      if(r.body.s)v=r.body.s.v
    }
    assert.deepEqual(await vitimas(),antes,'outro jogador foi alterado')
    const s=await state(1);assert.ok(s.levels[0]<=2,'progresso sem custo');assert.ok(soma(s)<100000,'recursos ou tropas criados')
    assert.equal(({}).polluted,undefined)
    server.removeAllListeners('exit');const m=new Promise(r=>server.once('exit',r));server.kill();await m;await boot()
    assert.deepEqual((await state(1)).levels,s.levels,'o banco continua carregável')
    console.log('segurança OK: '+TOTAL+' comandos aleatórios, '+aceitos+' aceitos (todos dentro das regras), recusas '+JSON.stringify(erros))
  }finally{server.removeAllListeners('exit');server.kill('SIGKILL');fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error('FALHOU',e.message);process.exit(1)})

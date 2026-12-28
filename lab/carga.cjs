// Teste de carga do servidor LOCAL. Uso: node lab/carga.cjs [níveis] [segundos]
// "Jogador registrado": conta no reino (13). "Conexão simultânea": cliente HTTP ativo ao mesmo tempo,
// cada um fazendo cerca de 1 requisição por segundo. Várias conexões compartilham uma conta.
// Gerador e servidor disputam a mesma máquina: o resultado é um piso, não um teste de produção.
'use strict'
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto'),{spawn,execFileSync}=require('node:child_process')
const root=path.join(__dirname,'..'),N=13
const niveis=(process.argv[2]||'10,50,100,250,500,1000').split(',').map(Number),SEG=Number(process.argv[3]||20),PENSA=Number(process.env.PENSA??1000)
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'coroas-carga-')),port=18800+Math.floor(Math.random()*400)
const env={...process.env,COROAS_TEST_LINKS:'1',PORT:String(port),REALM_DB:path.join(dir,'reino.sqlite'),COROAS_PLAYERS:String(N),COROAS_DEV_ADMIN:'1',COROAS_RATE:'1000000'}
let server,tokens
function boot(){return new Promise((ok,no)=>{server=spawn('node',[...(process.env.PERFIL?['--cpu-prof','--cpu-prof-dir='+process.env.PERFIL]:[]),path.join(root,'lab/server.cjs')],{env,stdio:['ignore','pipe','pipe']});let out='',err=''
  server.stderr.on('data',d=>{err+=d});server.stdout.on('data',d=>{out+=d;const l=out.trim().split('\n');if(l.length>=N&&l[N-1].includes('#'))ok(l.map(x=>x.split('#').at(-1)))});server.on('exit',c=>no(Error('saiu '+c+' '+err.slice(-500))))})}
const agente=new http.Agent({keepAlive:true,maxSockets:Infinity})
function req(actor,url,data,{novo=false,owner}={}){return new Promise(ok=>{
  const t=process.hrtime.bigint(),body=data&&JSON.stringify(data)
  const r=http.request({host:'127.0.0.1',port,path:url,method:data?'POST':'GET',agent:novo?false:agente,headers:{Authorization:'Bearer '+tokens[actor],...(owner?{'X-Owner-Session':owner}:{}),...(body?{'Content-Length':Buffer.byteLength(body)}:{})}},res=>{
    let buf=[];res.on('data',d=>buf.push(d));res.on('end',()=>{let j={};const b=Buffer.concat(buf);try{j=JSON.parse(b)}catch{}ok({status:res.statusCode,body:j,bytes:b.length,ms:Number(process.hrtime.bigint()-t)/1e6})})})
  r.setTimeout(30000,()=>r.destroy(Error('timeout')));r.on('error',e=>ok({status:0,erro:e.code||e.message,body:{},bytes:0,ms:Number(process.hrtime.bigint()-t)/1e6}))
  r.end(body)})}
const uso=pid=>{const st=fs.readFileSync('/proc/'+pid+'/stat','utf8').split(') ')[1].split(' ');return {cpu:(+st[11]+ +st[12])/100,rss:Math.round(+fs.readFileSync('/proc/'+pid+'/status','utf8').match(/VmRSS:\s+(\d+)/)[1]/1024)}}
const q=(a,p)=>a.length?+a[Math.min(a.length-1,Math.floor(p*a.length))].toFixed(1):0
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
;(async()=>{
  tokens=await boot()
  const owner=(await req(0,'/admin/login',{})).body.token
  const versao=Array(N).fill(1),bases=[]
  const estado=async a=>{const r=await req(a,'/state');versao[a]=r.body.s.v;return r.body.s}
  const cmd=async(a,type,payload,op={})=>{const r=await req(a,'/command',{worldId:'vale-01',commandId:crypto.randomUUID(),expectedVersion:versao[a],type,payload},op);if(r.body.r?.version!==undefined)versao[a]=r.body.r.version;return r}
  await estado(0)
  for(let i=0;i<N;i++){const adm=async d=>{await estado(0);const r=await cmd(0,'admin',{target:i,...d},{owner});if(r.status!==200||r.body.r?.error)throw Error("Preparação "+d.action+" "+(r.body.r?.error||r.status))}
    await adm({action:'building',i:0,n:12});for(const b of [2,14])await adm({action:'building',i:b,n:8})
    await adm({action:'troops',i:0,n:500});for(let k=0;k<4;k++)await adm({action:'resource',i:k,n:100000});await adm({action:'item',item:'wood100',n:1000})}
  for(let i=0;i<N;i++){const s=await estado(i);bases[i]=s.base}
  const sorte=()=>Math.random()
  // mistura: consultas, construção, treino, coleta/marcha, ataque, comércio, aliança, inventário, reconexão
  async function operacao(a){
    const x=sorte()
    if(x<.30)return ['estado',await req(a,'/state')]
    if(x<.50)return ['sync',await req(a,'/sync?since=999999999')]
    if(x<.55){const r=await req(a,'/state',null,{novo:true});return ['reconexao',r]}
    const p=[bases[a][0]+Math.floor(sorte()*9)-4,bases[a][1]+Math.floor(sorte()*9)-4]
    const op=[['inventario','useItem',{item:'wood100',n:1}],['construcao','build',{i:[1,4,5,6,7][Math.floor(sorte()*5)]}],['treino','train',{i:0,n:1}],
      ['marcha','march',{p,a:[5,0,0,0],action:'gather'}],['ataque','march',{p:bases[(a+1)%N],a:[5,0,0,0],action:'raid',confirm:true}],['comercio','send',{p:bases[(a+1)%N],a:[10,0,0,0]}],['alianca','give',{}],['favorito','fav',{p}]][Math.floor(sorte()*8)]
    return [op[0],await cmd(a,op[1],op[2])]
  }
  const saida=[]
  for(const n of niveis){
    const lat=[],porOp={},cont={ok:0,regra:0,versao:0,falha:0};let bytes=0,pendentes=0,maxPend=0,fim=Date.now()+SEG*1000
    const u0=uso(server.pid),t0=Date.now();let rssMax=u0.rss
    const amostra=setInterval(()=>{try{rssMax=Math.max(rssMax,uso(server.pid).rss)}catch{}maxPend=Math.max(maxPend,pendentes)},250)
    await Promise.all(Array.from({length:n},async(_,c)=>{const a=c%N;await sleep(Math.random()*PENSA)
      while(Date.now()<fim){pendentes++;const [nome,r]=await operacao(a);pendentes--
        lat.push(r.ms);(porOp[nome]||=[]).push(r.ms);bytes+=r.bytes
        if(r.status!==200)cont.falha++;else if(r.body.r?.error==='STALE_VERSION'){cont.versao++;await estado(a)}else if(r.body.r?.error)cont.regra++;else cont.ok++
        await sleep(PENSA*(.5+Math.random()))}}))
    clearInterval(amostra)
    const dur=(Date.now()-t0)/1000,u1=uso(server.pid);lat.sort((a,b)=>a-b)
    // recuperação: quanto leva para uma consulta voltar ao normal depois da carga
    const rec=await req(0,'/state')
    const linha={conexoes:n,jogadores:N,segundos:+dur.toFixed(1),requisicoes:lat.length,porSegundo:+(lat.length/dur).toFixed(1),ofertadoPorSegundo:Math.round(n*1000/PENSA),
      p50:q(lat,.5),p95:q(lat,.95),p99:q(lat,.99),cpuPct:Math.round(100*(u1.cpu-u0.cpu)/dur),rssMaxMB:rssMax,filaMax:maxPend,aceitos:cont.ok,recusaRegra:cont.regra,versaoAntiga:cont.versao,falhas:cont.falha,
      MBporSegundo:+(bytes/dur/1048576).toFixed(1),recuperacaoMs:+rec.ms.toFixed(0),
      comandoP95:q(Object.entries(porOp).filter(([k])=>!['estado','sync','reconexao'].includes(k)).flatMap(([,v])=>v).sort((a,b)=>a-b),.95),
      consultaP95:q([...(porOp.estado||[]),...(porOp.sync||[])].sort((a,b)=>a-b),.95)}
    saida.push(linha);console.log(JSON.stringify(linha))
    await sleep(2000)
  }
  // reinício após queda forçada com o banco usado na carga
  server.removeAllListeners('exit');const morto=new Promise(r=>server.once('exit',r));server.kill(process.env.PERFIL?'SIGTERM':'SIGKILL');await morto
  const t=Date.now();await boot();console.log(JSON.stringify({reinicioMs:Date.now()-t,bancoMB:+(fs.statSync(env.REALM_DB).size/1048576).toFixed(1),nucleos:os.cpus().length}))
  server.removeAllListeners('exit');server.kill();fs.rmSync(dir,{recursive:true,force:true});process.exit(0)
})().catch(e=>{console.error(e);server?.kill();process.exit(1)})

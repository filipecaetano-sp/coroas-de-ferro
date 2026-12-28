// Contas reais do laboratório isolado. Não consome os links antigos de teste.
'use strict'
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),A=require('node:assert/strict')
const {spawn}=require('node:child_process'),{once}=require('node:events'),crypto=require('node:crypto')
const copiar=require('./backup.cjs')
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'coroas-contas-')),porta=19500+Math.floor(Math.random()*350)
const base='http://127.0.0.1:'+porta,arquivo=path.join(dir,'reino.sqlite'),senha=crypto.randomBytes(18).toString('hex')
let srv
async function iniciar(banco,n){
  srv=spawn(process.execPath,[path.join(__dirname,'server.cjs')],{env:{...process.env,PORT:String(porta),REALM_DB:banco,COROAS_TEST_LINKS:'0',COROAS_DEV_ADMIN:'1',COROAS_PLAYERS:'2'},stdio:['ignore','pipe','inherit']})
  let t=''
  for await(const d of srv.stdout){
    t+=d
    if(t.includes('Entrar ')&&t.trim().split('\n').length===n+1)return [...t.matchAll(/convite=([\w-]+)/g)].map(m=>m[1])
  }
  throw Error('Falha de inicialização')
}
async function parar(){if(srv&&srv.exitCode===null&&srv.signalCode===null){srv.kill();await once(srv,'exit')}}
async function api(url,corpo,token){
  const r=await fetch(base+url,{method:corpo?'POST':'GET',headers:{Origin:base,'Content-Type':'application/json',Authorization:'Bearer '+(token||'')},body:corpo?JSON.stringify(corpo):undefined})
  return {status:r.status,...await r.json()}
}
async function main(){
  const [a,b]=await iniciar(arquivo,2),cred={login:'Mestre',senha},criar=convite=>api('/conta/criar',{...cred,convite})
  const ambos=await Promise.all([criar(a),criar(a)])
  A.deepEqual(ambos.map(x=>x.status).sort(),[200,401])
  const um=ambos.find(x=>x.status===200),dois=await api('/conta/criar',{login:'Norte',senha,convite:b})
  A.equal(dois.status,200);A.notEqual(um.uid,dois.uid)
  A.equal((await api('/conta/entrar',{...cred,senha:senha+'x'})).status,401)
  const sessao=await api('/conta/entrar',cred)
  A.equal(sessao.uid,um.uid)
  A.equal((await api('/state',null,um.token)).status,401)
  A.equal((await api('/admin/login',{},sessao.token)).status,403)
  const {s}=await api('/state',null,sessao.token)
  const reg=await api('/regiao?x='+Math.floor(s.base[0]/24)+'&y='+Math.floor(s.base[1]/24),null,sessao.token)
  A.ok(reg.cidades.some(x=>String(x.base)===String(s.base)))
  for(const x of reg.cidades)A.deepEqual(Object.keys(x).sort(),['alianca','base','castelo'])
  A.equal((await api('/regiao?x=-1&y=0',null,sessao.token)).status,400)
  const c={commandId:'favorito1',worldId:'vale-01',type:'fav',payload:{p:[42,40]},expectedVersion:s.v}
  const rs=await Promise.all([1,2,3].map(()=>api('/command',c,sessao.token)))
  A.ok(rs.every(x=>x.r.version===s.v+1&&!x.r.error))
  const copia=path.join(dir,'copia'),volta=path.join(dir,'volta')
  copiar('salvar',arquivo,copia);A.throws(()=>copiar('salvar',arquivo,copia))
  await api('/conta/sair',{},dois.token)
  A.equal((await api('/state',null,dois.token)).status,401)
  await parar()
  copiar('restaurar',copia,volta)
  await iniciar(path.join(volta,'reino.sqlite'),0)
  A.equal((await api('/state',null,sessao.token)).status,401)
  const volta1=await api('/conta/entrar',cred)
  A.equal(volta1.uid,um.uid)
  A.deepEqual((await api('/command',c,volta1.token)).r,rs[0].r)
  fs.appendFileSync(path.join(copia,'reino.sqlite'),'x')
  A.throws(()=>copiar('restaurar',copia,path.join(dir,'recusa')),/alterada/)
  console.log('Contas, concorrência, sessão, permissões, região, backup e recuperação OK')
}
main().finally(async()=>{await parar();fs.rmSync(dir,{recursive:true,force:true})}).catch(e=>{console.error(e);process.exitCode=1})

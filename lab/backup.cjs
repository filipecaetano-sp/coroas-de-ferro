'use strict'
// node lab/backup.cjs salvar <reino.sqlite> <pasta nova>
// node lab/backup.cjs restaurar <pasta da cópia> <pasta nova>
// O destino precisa ser novo. O banco em uso nunca é substituído.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {DatabaseSync}=require('node:sqlite')
const nomes=['reino.sqlite','reino.sqlite.social.sqlite']
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')
function conferir(arquivos){
  const [r,s]=arquivos.map(f=>new DatabaseSync(f,{readOnly:true}))
  try{
    for(const b of [r,s])if(b.prepare('PRAGMA quick_check').get().quick_check!=='ok')throw Error('Integridade')
    const jogo=Function(fs.readFileSync(path.join(__dirname,'../core.js'),'utf8')+';return {fromEntities,migrate,valid,socialValido}')()
    const w=jogo.fromEntities(r.prepare('SELECT * FROM entities').all().map(({body,...e})=>({...e,data:JSON.parse(body)})))
    if(!jogo.valid(jogo.migrate(w)))throw Error('Estado do reino inválido')
    const rede=s.prepare('SELECT body FROM estado WHERE id=1').get()
    if(rede&&!jogo.socialValido(JSON.parse(rede.body)))throw Error('Estado social inválido')
    return r.prepare("SELECT value FROM meta WHERE key='seq'").get().value
  }finally{r.close();s.close()}
}
function copiar(fontes,alvos){
  const locks=[]
  try{
    // Impede novas escritas entre as duas fotografias. Não copia arquivos WAL em movimento.
    for(const origem of fontes){
      if(!fs.existsSync(origem))throw Error('Origem ausente')
      const lock=new DatabaseSync(origem);locks.push(lock);lock.exec('PRAGMA busy_timeout=4000;BEGIN IMMEDIATE')
    }
    fontes.forEach((origem,i)=>{
      const leitura=new DatabaseSync(origem,{readOnly:true})
      try{leitura.prepare('VACUUM INTO ?').run(alvos[i])}finally{leitura.close()}
    })
  }finally{for(const lock of locks)lock.close()}
}
function executar(acao,origem,destino){
  if(!['salvar','restaurar'].includes(acao)||!origem||!destino)throw Error('Informe salvar ou restaurar, origem e pasta nova.')
  const gravar=acao==='salvar',alvos=nomes.map(n=>path.join(destino,n))
  fs.mkdirSync(destino,{mode:0o700})
  try{
    if(gravar){
      copiar([origem,process.env.SOCIAL_DB||origem+'.social.sqlite'],alvos)
      const r=new DatabaseSync(alvos[0])
      try{r.exec('DELETE FROM sessions; DELETE FROM account_sessions; VACUUM')}finally{r.close()}
    }else{
      const meta=JSON.parse(fs.readFileSync(path.join(origem,'copia.json'),'utf8'))
      nomes.forEach((n,i)=>{
        const f=path.join(origem,n)
        if(meta.versao!==1||hash(f)!==meta.somas[i])throw Error('Cópia incompleta ou alterada')
        fs.copyFileSync(f,alvos[i],fs.constants.COPYFILE_EXCL)
      })
    }
    const seq=conferir(alvos)
    if(gravar)fs.writeFileSync(path.join(destino,'copia.json'),JSON.stringify({versao:1,seq,somas:alvos.map(hash)}))
    console.log('Reino e comunidade conferidos, revisão '+seq)
  }catch(e){fs.rmSync(destino,{recursive:true,force:true});throw e}
}
if(require.main===module)executar(...process.argv.slice(2))
module.exports=executar

'use strict'
// Só em loopback. O convite vincula uma pessoa a uma vaga determinada pelo operador.
// Senha, convite e sessão em claro nunca são campos do mundo ou do banco.
const crypto = require('node:crypto')
const scrypt = require('node:util').promisify(crypto.scrypt)
const limite = 12 * 3600000, duracaoConvite = 30 * 60000
const resumo = s => crypto.createHash('sha256').update(s).digest('hex')
const aleatorio = () => crypto.randomBytes(32).toString('base64url')
const derivar = (senha, sal) => scrypt(senha, sal, 32, {N:32768, r:8, p:3, maxmem:64*1024*1024})
module.exports = function contas(db, vagas, teste, desconectar) {
  db.exec(`CREATE TABLE IF NOT EXISTS accounts(actor INTEGER PRIMARY KEY,uid TEXT UNIQUE NOT NULL,login TEXT UNIQUE NOT NULL,salt BLOB NOT NULL,verifier BLOB NOT NULL);
    CREATE TABLE IF NOT EXISTS account_sessions(actor INTEGER PRIMARY KEY REFERENCES accounts(actor),digest TEXT UNIQUE NOT NULL,expires INTEGER NOT NULL);`)
  const convites = new Map(), links = new Map(), salInvalido = crypto.randomBytes(16)
  const consulta = db.prepare('SELECT actor,expires FROM account_sessions WHERE digest=?')
  const porNome = db.prepare('SELECT * FROM accounts WHERE login=?')
  const usuarios = db.prepare('SELECT actor FROM accounts').all().map(r=>r.actor)
  if (teste && usuarios.length) throw Error('Banco de contas não aceita links de teste.')
  if (usuarios.some(id=>id>=vagas)) throw Error('Número de vagas menor que o do banco.')
  if (!teste) db.exec('DELETE FROM sessions')
  for (let i=0;i<vagas;i++){
    if(teste){
      db.prepare('INSERT OR IGNORE INTO sessions VALUES(?,?)').run(i,crypto.randomBytes(32).toString('hex'))
      links.set(db.prepare('SELECT token FROM sessions WHERE actor=?').get(i).token,i)
    }else if(!usuarios.includes(i))convites.set(aleatorio(),{i,ate:Date.now()+duracaoConvite})
  }
  function ator(token){
    if(teste)return links.get(token)
    if(typeof token!=='string'||token.length!==43)return
    const r=consulta.get(resumo(token))
    if(r&&r.expires>Date.now()&&r.actor<vagas)return r.actor
  }
  let tentativas=[],emCurso=0
  async function entrar(req,send,ler){
    if(teste||req.method!=='POST')return send(404,{})
    const agora=Date.now()
    tentativas=tentativas.filter(t=>agora-t<60000)
    if(tentativas.length>=20||emCurso>=3)return send(429,{error:'AGUARDE'})
    tentativas.push(agora);emCurso++
    try{
      const d=await ler(req)
      if(typeof d?.login!=='string'||typeof d.senha!=='string'||!/^[-a-zA-Z0-9_]{3,24}$/.test(d.login)||
         d.senha.length<12||d.senha.length>128)return send(400,{error:'FORMATO'})
      const login=d.login.toLowerCase(),novo=req.url==='/conta/criar',atual=porNome.get(login)
      const sal=novo?crypto.randomBytes(16):atual?.salt||salInvalido
      const verificador=await derivar(d.senha,sal)
      // A operação assíncrona terminou. Conferir de novo o convite antes da transação síncrona.
      const c=convites.get(d.convite)
      if(novo?(!c||c.ate<=Date.now()||porNome.get(login)):(!atual||!crypto.timingSafeEqual(verificador,atual.verifier)))
        return send(401,{error:'ACESSO'})
      const actor=novo?c.i:atual.actor,uid=novo?crypto.randomUUID():atual.uid
      const token=aleatorio(),ate=Date.now()+limite
      db.exec('BEGIN IMMEDIATE')
      try{
        if(novo)db.prepare('INSERT INTO accounts VALUES(?,?,?,?,?)').run(actor,uid,login,sal,verificador)
        db.prepare('INSERT OR REPLACE INTO account_sessions VALUES(?,?,?)').run(actor,resumo(token),ate)
        db.exec('COMMIT')
      }catch(e){db.exec('ROLLBACK');throw e}
      if(novo)convites.delete(d.convite)
      desconectar(actor)
      return send(200,{token,ate,uid})
    }finally{emCurso--}
  }
  return {ator,entrar,anunciar(origem,nome){
    if(teste)for(const [token,id] of links)console.log(nome(id)+' '+origem+'/#'+token)
    else{
      console.log('Entrar '+origem+'/')
      for(const [token,c] of convites)console.log('Convite '+nome(c.i)+' '+origem+'/#convite='+token)
    }
  },sair(token){
    if(teste)return
    const id=ator(token)
    if(id!==undefined){db.prepare('DELETE FROM account_sessions WHERE digest=?').run(resumo(token));desconectar(id)}
  }}
}

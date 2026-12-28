const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawn}=require('node:child_process'),{DatabaseSync}=require('node:sqlite'),assert=require('node:assert/strict')
const core=Function(fs.readFileSync('core.js','utf8')+';return{newWorld,act,valid,exitAlliance}')()
;(async()=>{
 for(const tier of [1,8,40]){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'coroas-beacon-')),dbpath=path.join(dir,'test.sqlite'),port=19080+tier
  const db=new DatabaseSync(dbpath);db.exec('CREATE TABLE realm(id INTEGER PRIMARY KEY,seq INTEGER,body TEXT)')
  const w=core.newWorld(Date.now())
  core.exitAlliance(w,1,'saiu');w.levels[0]=40;w.levels[13]=tier;w.human=true;w.region.clan=-1;w.region.shield=0;w.region.peace=0
  const b=w.bots[0];b.human=true;b.region.shield=0;b.region.peace=0;b.next=Number.MAX_SAFE_INTEGER
  core.act(b,'march',{p:w.base,a:[12,0,0,0],action:'raid',confirm:true},w)
  assert(core.valid(w));db.prepare('INSERT INTO realm VALUES(1,0,?)').run(JSON.stringify(w));db.close()
  const server=spawn('node',['lab/server.cjs'],{env:{...process.env,COROAS_TEST_LINKS:"1",PORT:String(port),REALM_DB:dbpath},stdio:['ignore','pipe','pipe']})
  try{
   const links=await new Promise((resolve,reject)=>{
    let buf='',err='';server.stderr.on('data',d=>{err+=d})
    server.stdout.on('data',d=>{buf+=d;const a=buf.trim().split('\n');if(a.length>=2&&a[1].includes('#'))resolve(a)})
    server.on('exit',()=>reject(Error(err)));setTimeout(()=>reject(Error('Server timeout '+err)),8000).unref()
   })
   const token=links[0].split('#').at(-1)
   const r=await fetch('http://127.0.0.1:'+port+'/state',{headers:{Connection:'close',Authorization:'Bearer '+token}}),response=await r.json()
   assert.equal(r.status,200)
   const j=response.s.bots.flatMap(x=>x.jobs).find(x=>x.action==='raid'&&x.kind==='out')
   assert.ok(j&&j.beaconIntel);assert.equal(j.beaconIntel.level,tier)
   assert.equal('classes' in j.beaconIntel,tier>=8);assert.equal('risk' in j.beaconIntel,tier===40)
   assert.deepEqual(j.a,tier>=8?[12,0,0,0]:[0,0,0,0])
   assert.equal('bonus' in j.beaconIntel,tier===40)
   console.log('Remote Farol level',tier,'snapshot redaction PASS')
  }finally{
   if(server.exitCode===null&&server.signalCode===null){
    const saida=require('node:events').once(server,'exit')
    server.kill()
    const limite=setTimeout(()=>server.kill('SIGKILL'),5000)
    try{await saida}finally{clearTimeout(limite)}
   }
   fs.rmSync(dir,{recursive:true,force:true})
  }
 }
})().catch(e=>{console.error(e);process.exit(1)})

"""Imperial commands and public perspective mapping: two-account HTTP/SQLite regression."""
import os,subprocess,tempfile,urllib.request,urllib.error,json,uuid
with tempfile.TemporaryDirectory() as d:
 db=d+'/imperial.sqlite'
 seed=r"""
const fs=require('node:fs'),{DatabaseSync}=require('node:sqlite')
const w=Function(fs.readFileSync('core.js','utf8')+
';const now=Date.now(), w=newWorld(now-registration-180000);w.bots.forEach(b=>b.next=now+day);w.human=w.bots[0].human=true;exitAlliance(w,1,"saiu");w.bots[0].region.joined=0;act(w,"signup",{});act(w.bots[0],"signup",{},w);simulate(w,w.start+registration);act(w.bots[0],"march",{p:capital,action:"capital",a:[2,0,0,0]},w);simulate(w,w.bots[0].jobs.find(j=>j.p).end+500);if(!valid(w)||w.cup.owner!==1)throw Error("seed");return w')()
const db=new DatabaseSync(process.argv[1]);db.exec('CREATE TABLE realm(id INTEGER PRIMARY KEY,seq INTEGER,body TEXT)');db.prepare('INSERT INTO realm VALUES(1,0,?)').run(JSON.stringify(w));db.close()
"""
 subprocess.run(['node','-e',seed,db],check=True,capture_output=True)
 env=dict(os.environ,COROAS_TEST_LINKS="1",PORT='18180',REALM_DB=db)
 def boot():
  p=subprocess.Popen(['node','lab/server.cjs'],env=env,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True)
  tok=[p.stdout.readline().strip().split('#')[-1] for _ in range(2)]
  if not all(len(x)==64 for x in tok):raise RuntimeError(p.stderr.read())
  return p,tok
 server,tokens=boot()
 def call(actor,path,data=None):
  req=urllib.request.Request('http://127.0.0.1:18180'+path,data=None if data is None else json.dumps(data).encode(),headers={'Authorization':'Bearer '+tokens[actor]})
  with urllib.request.urlopen(req,timeout=8) as f:return json.load(f)
 def state(actor):return call(actor,'/state')['s']
 def command(actor,typ,payload=None):
  c={'worldId':'vale-01','commandId':str(uuid.uuid4()),'expectedVersion':state(actor)['v'],'type':typ,'payload':payload or {}}
  return c,call(actor,'/command',c)['r']
 try:
  a,b=state(0),state(1)
  assert a['cup']['owner']==1 and b['cup']['owner']==0
  assert a['cup']['events'][-1]['actor']==1 and b['cup']['events'][-1]['actor']==0
  assert a['cup']['lastDispatch'][1]==b['cup']['lastDispatch'][0]>0
  assert command(0,'capitalWithdraw')[1]['error']=='CUP'
  c,r=command(1,'capitalWithdraw');assert 'error' not in r,r
  a,b=state(0),state(1)
  assert a['cup']['owner']==b['cup']['owner']==-1
  assert a['cup']['events'][-1]['type']=='withdraw' and a['cup']['events'][-1]['actor']==1 and b['cup']['events'][-1]['actor']==0
  assert a['cup']['totals'][1]==b['cup']['totals'][0]>0
  assert call(1,'/command',c)['r']==r
  assert all('army' not in x and 'r' not in x for x in a['bots'])
  server.terminate();server.wait(timeout=5);server,restored=boot()
  assert restored==tokens and state(1)['cup']['owner']==-1 and call(1,'/command',c)['r']==r
  print('Imperial command authorization, second account perspective, returned troops, public events, idempotency and persistence OK')
 finally:
  server.terminate();server.wait(timeout=5)

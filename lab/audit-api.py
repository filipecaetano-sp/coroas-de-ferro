"""HTTP/SQLite regression suite, without a browser or owner credentials."""
import os, subprocess, tempfile, urllib.request, urllib.error, json, uuid
with tempfile.TemporaryDirectory() as d:
 env=dict(os.environ,COROAS_TEST_LINKS="1",PORT='18179',REALM_DB=d+'/audit.sqlite',COROAS_DEV_ADMIN='1')
 base='http://127.0.0.1:18179'
 def boot():
  p=subprocess.Popen(['node','lab/server.cjs'],env=env,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True)
  tokens=[p.stdout.readline().strip().split('#')[-1] for _ in range(2)]
  if not all(len(x)==64 for x in tokens):raise RuntimeError(p.stderr.read())
  return p,tokens
 def call(actor,path,data=None,authorization=None):
  req=urllib.request.Request(base+path,data=None if data is None else json.dumps(data).encode(),headers={'Authorization':authorization if authorization is not None else 'Bearer '+tokens[actor]})
  try:
   with urllib.request.urlopen(req,timeout=5) as f:return f.status,json.load(f)
  except urllib.error.HTTPError as err:return err.code,json.load(err)
 def state(actor):return call(actor,'/state')[1]['s']
 def order(actor,typ,payload):
  return {'worldId':'vale-01','commandId':str(uuid.uuid4()),'expectedVersion':state(actor)['v'],'type':typ,'payload':payload}
 def command(actor,typ,payload):return call(actor,'/command',order(actor,typ,payload))[1]['r']
 server,tokens=boot()
 try:
  assert call(0,'/state',authorization='BadAuth'+tokens[0])[0]==401
  assert call(0,'/state')[1]['ownerEligible'] is True
  assert call(1,'/state')[1]['ownerEligible'] is False
  assert not any('r' in b or 'army' in b for b in state(0)['bots'])
  assert call(1,'/admin/login',{'key':'wrong'})[0]==403
  assert command(1,'admin',{'target':0,'action':'item','item':'royal','n':5})['error']=='FORBIDDEN'
  c=order(0,'fav',{'p':[157,187]})
  r=call(0,'/command',c)[1]['r']
  assert 'error' not in r and state(0)['fav']==[[157,187]] and not state(1)['fav']
  assert call(0,'/command',c)[1]['r']==r
  assert call(0,'/command',{**c,'payload':{'p':[158,187]}})[1]['r']['error']=='REUSED_ID'
  assert command(0,'collect',{'i':5})['error']=='INVALID'
  assert command(0,'claimLord',{})['error']=='REQUIREMENT'
  assert command(0,'march',{'p':[157,187],'a':[10,0,0,0],'action':'gather'}).get('error') is None
  assert state(0)['army'][0]==10 and state(1)['army'][0]==20
  server.terminate();server.wait(timeout=5);server,restored=boot()
  assert restored==tokens and state(0)['fav']==[[157,187]]
  assert call(0,'/command',c)[1]['r']==r
  print('API: duas contas, privacidade, autorização, comandos inválidos, recibos idempotentes, reinício e persistência SQLite OK')
 finally:
  server.terminate();server.wait(timeout=5)

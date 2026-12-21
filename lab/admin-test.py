import os, subprocess,tempfile,urllib.request,urllib.error,json,time,uuid
key=os.environ['OWNER_KEY']
with tempfile.TemporaryDirectory() as d:
 env=dict(os.environ,PORT='18178',REALM_DB=d+'/test.sqlite')
 server=subprocess.Popen(['node','lab/server.cjs'],env=env,stdout=subprocess.PIPE,text=True)
 try:
  tokens=[server.stdout.readline().strip().split('#')[-1] for _ in range(2)]
  base='http://127.0.0.1:18178'
  def call(actor,path,data=None,owner=None):
   headers={'Authorization':'Bearer '+tokens[actor]}
   if owner:headers['X-Owner-Session']=owner
   req=urllib.request.Request(base+path,data=None if data is None else json.dumps(data).encode(),headers=headers)
   try:
    with urllib.request.urlopen(req,timeout=8) as f:return f.status,json.load(f)
   except urllib.error.HTTPError as e:return e.code,json.load(e)
  def cmd(actor,typ,payload,owner=None):
   _,s=call(actor,'/state')
   return call(actor,'/command',{'worldId':'vale-01','commandId':str(uuid.uuid4()),'expectedVersion':s['s']['v'],'type':typ,'payload':payload},owner)[1]
  assert call(0,'/state')[1]['ownerEligible'] is True
  assert call(1,'/state')[1]['ownerEligible'] is False
  assert call(1,'/admin/login',{'key':key})[0]==403
  assert call(0,'/admin/login',{'key':'wrong'})[0]==403
  assert cmd(0,'admin',{'target':0,'action':'item','item':'royal','n':5})['r']['error']=='FORBIDDEN'
  status,owner=call(0,'/admin/login',{'key':key});assert status==200
  token=owner['token']
  assert call(1,'/admin/overview',owner=token)[0]==403
  assert cmd(1,'admin',{'target':0,'action':'item','item':'royal','n':5},token)['r']['error']=='FORBIDDEN'
  assert cmd(0,'admin',{'target':1,'action':'item','item':'royal','n':2},token)['r'].get('error') is None
  s=call(1,'/state')[1]['s'];assert s['inventory']['royal']==2 and s['audit']==[]
  assert 'error' not in cmd(1,'useItem',{'item':'royal','n':1})['r']
  assert call(1,'/state')[1]['s']['inventory']['royal']==1
  assert len(call(0,'/admin/overview',owner=token)[1]['audit'])==1
  assert call(0,'/admin/logout',{},token)[0]==200
  assert call(0,'/admin/overview',owner=token)[0]==403
  assert cmd(0,'admin',{'target':0,'action':'item','item':'royal','n':3},token)['r']['error']=='FORBIDDEN'
  print('Exclusive owner actor, wrong password, forged privilege, inventory, target grants, audit and revoke OK')
 finally:
  server.terminate();server.wait(timeout=5)

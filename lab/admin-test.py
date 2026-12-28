import os, subprocess,tempfile,urllib.request,urllib.error,json,time,uuid
with tempfile.TemporaryDirectory() as d:
 env=dict(os.environ,COROAS_TEST_LINKS="1",PORT='18178',REALM_DB=d+'/test.sqlite',COROAS_DEV_ADMIN='1',COROAS_RATE='60')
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
  assert call(1,'/admin/login',{})[0]==403
  assert cmd(0,'admin',{'target':0,'action':'item','item':'royal','n':5})['r']['error']=='FORBIDDEN'
  status,owner=call(0,'/admin/login',{});assert status==200
  token=owner['token']
  assert call(1,'/admin/overview',owner=token)[0]==403
  assert cmd(1,'admin',{'target':0,'action':'item','item':'royal','n':5},token)['r']['error']=='FORBIDDEN'
  assert cmd(0,'admin',{'target':1,'action':'item','item':'royal','n':2},token)['r'].get('error') is None
  s=call(1,'/state')[1]['s'];assert s['inventory']['royal']==2 and s['audit']==[]
  assert 'error' not in cmd(1,'useItem',{'item':'royal','n':1})['r']
  assert call(1,'/state')[1]['s']['inventory']['royal']==1
  assert len(call(0,'/admin/overview',owner=token)[1]['audit'])==1
  from concurrent.futures import ThreadPoolExecutor
  def estoque():return call(0,'/state')[1]['s']['inventory'].get('vigor25',0)
  def ajuste(n):
   assert 'error' not in cmd(0,'admin',{'target':0,'action':'vigor','n':n},token)['r']
  assert 'error' not in cmd(0,'admin',{'target':0,'action':'item','item':'vigor25','n':3},token)['r']
  ajuste(100)
  inicio=estoque()
  beber={'item':'vigor25','n':1}
  assert cmd(0,'useItem',beber)['r']['error']=='VIGOR_FULL' and estoque()==inicio
  ajuste(93)
  assert cmd(0,'useItem',beber)['r']['error']=='VIGOR_REVIEW' and estoque()==inicio
  pedido={'worldId':'vale-01','commandId':str(uuid.uuid4()),'expectedVersion':call(0,'/state')[1]['s']['v'],'type':'useItem','payload':dict(beber,perdaConfirmada=18)}
  with ThreadPoolExecutor(3) as pool:
   respostas=list(pool.map(lambda x:call(0,'/command',x),[pedido,pedido,dict(pedido,commandId=str(uuid.uuid4()))]))
  assert estoque()==inicio-1 and call(0,'/state')[1]['s']['vigor']['n']==100,respostas
  print('Vigor cheio, perda e concorrência via HTTP OK')
  assert call(0,'/admin/logout',{},token)[0]==200
  assert call(0,'/admin/overview',owner=token)[0]==403
  assert cmd(0,'admin',{'target':0,'action':'item','item':'royal','n':3},token)['r']['error']=='FORBIDDEN'
  print('Exclusive owner actor, forged privilege, inventory, target grants, audit and revoke OK')
 finally:
  server.terminate();server.wait(timeout=5)

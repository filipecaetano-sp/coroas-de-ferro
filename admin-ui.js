// No password or role is persisted in saves/localStorage. The owner gateway
// verifies the key and rechecks authorization on every privileged mutation.
let adminView=null,adminTarget=0,adminOperation='resource',adminExpiryTimer,adminTab='overview',adminCategory='Todos'
const adminOps=[
  ['resource','Recursos'],['item','Itens do inventário'],['troops','Tropas'],['wound','Enviar feridos ao hospital'],['provision','Insumos de obra do reino'],
  ['building','Construções · nível'],['research','Pesquisas · nível'],['xp','Experiência de comandante'],
  ['shield','Proteção · horas'],['complete','Concluir filas internas'],['repair','Reparar muro'],['heal','Recuperar feridos'],['moedas','Moedas Reais de teste'],['vigor','Vigor de teste']
]
async function ownerAccess(){
  if(window.testServer&&!gateway.ownerEligible)return toast('Acesso indisponível')
  if(!window.testServer){if(!gateway.adminAllowed()&&!await gateway.adminLogin(''))return toast('Ferramentas de desenvolvimento desativadas');return openAdmin()}
  if(gateway.adminAllowed())return openAdmin()
  show(()=>['Acesso do proprietário',
    '<div class="adminLock">'+portrait('item_royal','adminCrown')+'<b>Conta do proprietário</b><small>Filipe · Administração</small></div>'+
    '<p>Informe a chave privada entregue com o jogo. A sessão administrativa expira em 15 minutos.</p>'+
    '<label class="invLabel" for="ownerKey">Chave de acesso</label><input id="ownerKey" type="password" autocomplete="off" maxlength="128" placeholder="Chave privada" onkeydown="if(event.key===\'Enter\')ownerLogin()">'+
    go('Desbloquear','ownerLogin()')+
    '<small>'+(window.testServer?'A autorização é verificada pelo servidor local.':'Modo offline: proteção contra acesso comum, não contra alterações nos arquivos do jogo.')+'</small>'
  ],true,'ownerAccess')
}
let ownerSigningIn=false
async function ownerLogin(){
  if(ownerSigningIn)return
  const input=$('#ownerKey');if(!input||!input.value)return toast('Informe a chave')
  const key=input.value.trim();input.value='';ownerSigningIn=true
  try{
    if(!await gateway.adminLogin(key))return toast('Chave inválida ou acesso temporariamente bloqueado')
    await openAdmin()
    clearTimeout(adminExpiryTimer)
    adminExpiryTimer=setTimeout(()=>{ownerLock(true)},ownerSessionMs)
  }catch{toast('Não foi possível autenticar.')}finally{ownerSigningIn=false}
}
async function ownerLock(expired=false){
  clearTimeout(adminExpiryTimer)
  try{await gateway.adminLogout()}catch{}
  adminView=null
  if($('#adminForm'))closeAll()
  toast(expired?'Sessão administrativa expirada':'Administração bloqueada')
}
async function openAdmin(){
  if(!gateway.adminAllowed())return ownerAccess()
  try{
    adminView=await gateway.adminData()
    if(!adminView.players.some(p=>p.id===adminTarget))adminTarget=0
    show(adminPanel,false,'openAdmin')
  }catch{adminView=null;toast('Sessão administrativa indisponível')}
}
function adminPanel(){
  if(!gateway.adminAllowed()||!adminView)return ['Painel indisponível',go('Abrir painel','ownerAccess()')]
  const p=adminView.players.find(x=>x.id===adminTarget)
  const options=(a,selected)=>a.map(([v,label])=>'<option value="'+esc(v)+'"'+(v===selected?' selected':'')+'>'+esc(label)+'</option>').join('')
  const list=adminOperation==='resource'?goods.map((v,i)=>[i,v+' · '+p.resources[i]+' + reserva '+p.pending[i]]):
    adminOperation==='item'?itemCatalog.filter(d=>adminCategory==='Todos'||d.category===adminCategory).map(d=>[d.id,d.name+' · '+p.inventory[d.id]]):
    adminOperation==='provision'?RULES.legado.projetos.map((v,i)=>[i,v.nome]):
    ['wound','troops'].includes(adminOperation)?units.map((v,i)=>[i,v+' · '+p.troops[i]]):
    adminOperation==='building'?names.map((v,i)=>[i,v+' · Nv. '+p.levels[i]]):
    adminOperation==='research'?research.map((v,i)=>[i,v+' · Nv. '+p.tech[i]]):
    adminOperation==='xp'?officers.map((v,i)=>[i,v+' · '+p.xp[i]+' XP']):[]
  const isDelta=['resource','item','troops','xp','moedas'].includes(adminOperation)
  const withValue=isDelta||['vigor','shield','building','research','wound'].includes(adminOperation)
  let min=isDelta?-100000:adminOperation==='building'?1:0,max=adminOperation==='vigor'?VIGOR.maximo:isDelta?100000:adminOperation==='shield'?72:MAX_LEVEL
  if(adminOperation==='wound'){min=1;max=100000}
  if(['xp','item'].includes(adminOperation)){min=-10000;max=10000}
  const num=n=>Number(n||0).toLocaleString('pt-BR')
  const tab=(key,label)=>btn(label,"adminTab='"+key+"';render()",adminTab===key?'invTab active':'invTab')
  const quick=(label,action,n,icon)=>btn(portrait(icon,'adminQuickIcon')+'<b>'+label+'</b>',"adminQuick('"+action+"',"+n+")",'adminQuick')
  const selector='<label class="invLabel">Jogador ou cidade</label><select id="adminPlayer" onchange="adminTarget=Number(this.value);render()">'+options(adminView.players.map(v=>[v.id,v.name]),adminTarget)+'</select>'
  const stats='<div class="adminStats"><div><small>Castelo</small><b>Nv. '+p.levels[0]+'</b></div><div><small>Poder</small><b>'+num(p.power)+'</b></div><div><small>Filas</small><b>'+p.jobs+'</b></div></div>'+
    '<div class="adminStats"><div><small>Exército</small><b>'+num(sum(p.troops))+'</b><small>Limite: '+num(p.armyCapacity)+'</small></div><div><small>Feridos</small><b>'+num(sum(p.hurt))+'</b></div><div><small>Jogador</small><b>Nv. '+p.lordLevel+'</b></div></div>'+
    '<p class="adminResources">'+fmt(p.resources)+'<small>Reserva: '+fmt(p.pending)+'</small><small>Limites locais · '+fmt(p.giro)+'</small></p>'
  const tempo='<h3>Avançar o tempo do mundo</h3><p class="adminNotice">Processa obras, marchas, produção, rivais e capital pelo motor real. Não pode ser desfeito: os rivais também evoluem.</p>'+
    '<small>Hora do mundo: '+new Date(adminView.now).toLocaleString('pt-BR')+(adminView.offset?' · adiantada em '+intervalText(adminView.offset):'')+'</small><div class="adminQuickGrid">'+
    [[1,'1 min'],[10,'10 min'],[60,'1 h'],[360,'6 h'],[1440,'24 h'],[10080,'7 dias'],[43200,'30 dias'],[129600,'90 dias'],[525600,'1 ano']].map(([m,l])=>btn('<b>'+l+'</b>','adminAdvance('+m+')','adminQuick')).join('')+'</div>'+
    '<label class="invLabel">Avanço personalizado</label><div class="devCoordinates"><label>Quantidade<input id="advanceValue" type="number" min="1" value="3" inputmode="numeric"></label><label>Unidade<select id="advanceUnit"><option value="1">minutos</option><option value="60" selected>horas</option><option value="1440">dias</option></select></label></div>'+btn('Avançar','adminAdvanceCustom()')
  let body=''
  if(adminTab==='overview')body=selector+stats+'<h3>Ferramentas rápidas</h3><div class="adminQuickGrid">'+
    quick('Todos os itens +10','allItems',10,'item_royal')+quick('Recursos +10 mil','allResources',10000,'item_supplies')+
    quick('Concluir filas','complete',0,'item_speed300')+quick('Definir escudo 8 h','shield',8,'item_shield8')+
    quick('Curar soldados','heal',0,'item_medkit')+quick('Reparar muro','repair',0,'item_repair')+'</div>'+
    '<small>As ferramentas alteram apenas a cidade selecionada e não exigem recursos. Cada ação fica registrada.</small>'+tempo
  if(adminTab==='edit')body=selector+stats+
    '<label class="invLabel">O que deseja alterar?</label><select id="adminOperation" onchange="adminOperation=this.value;adminCategory=&quot;Todos&quot;;render()">'+options(adminOps,adminOperation)+'</select>'+
    (adminOperation==='item'?'<label class="invLabel">Categoria de itens</label><select onchange="adminCategory=this.value;render()">'+options(itemCategories.map(c=>[c,c]),adminCategory)+'</select>':'')+
    (list.length?'<label class="invLabel">Selecione</label><select id="adminIndex">'+options(list)+'</select>':'')+
    (withValue?'<label class="invLabel">'+(adminOperation==='wound'?'Soldados para o hospital':isDelta?'Quantidade (+ adiciona / − remove)':adminOperation==='shield'?'Horas (0 desativa)':'Novo nível')+'</label><input id="adminValue" type="number" value="'+(isDelta?'100':adminOperation==='shield'?'8':'1')+'" min="'+min+'" max="'+max+'" inputmode="numeric">'+(isDelta?'<div class="adminPresets">'+[10,100,1000].map(n=>btn('+'+n,"document.querySelector('#adminValue').value="+n)).join('')+'</div>':''):'')+
    '<p class="adminNotice">As construções e pesquisas respeitam o nível máximo e lotes válidos. Tropas concedidas para testes podem exceder o limite normal.</p>'+
    go('Aplicar alteração','adminSubmit()')
  if(adminTab==='lab')body=selector+
    (adminView.servidor?'<h3>Servidor local</h3><p>'+adminView.servidor.conexoes+' conexões · '+adminView.servidor.vagas+' vagas · '+Math.round(adminView.servidor.memoria/1048576)+' MiB</p><small>'+adminView.servidor.privadas+' ordens isoladas · '+adminView.servidor.intervalos+' avanços sem evento · '+adminView.servidor.mundos+' cópias completas · '+adminView.servidor.repeticoes+' repetições</small>':'')+
    '<h3>Economia por hora</h3>'+goods.map((v,k)=>'<div class="row">'+esc(v)+'<b>'+Math.round(p.producao[k])+'</b></div>').join('')+
    '<p>Consumo · '+Math.round(p.consumo)+' de comida/h</p><h3>Exército</h3><p>Vigor '+p.vigor.total+' · reserva '+p.vigor.reserva+' · feridos '+sum(p.hurt)+'</p>'+
    btn('Ajustar vigor',"adminOperation='vigor';adminTab='edit';render()")+
    '<h3>Prévia dos 40 níveis</h3><select aria-label="Castelo de teste" onchange="document.getElementById(&quot;labNivel&quot;).innerHTML=planoCasteloNivel(+this.value)">'+
    options(names.slice(0,MAX_LEVEL).map((_,i)=>[i+1,'Castelo '+(i+1)]),p.levels[0])+'</select><div id="labNivel">'+planoCasteloNivel(p.levels[0])+'</div>'+
    '<h3>Cena local</h3><p>'+graphicMode+' · '+motionStats.pedestrians+' pedestres · '+(scenePaintMs/Math.max(1,sceneFrames)).toFixed(2)+' ms/quadro</p>'+
    btn('Medir FPS · 4 s','labMedir()')+[['Dia',0,0],['Noite',1,0],['Chuva',.3,1],['Automático',null,null]].map(([l,h,c])=>btn(l,'labClima('+h+','+c+')')).join('')+
    '<h3>Catálogo</h3>'+btn('Produtos e limites','lojaUI()')+btn('Prévias','guardaRoupaUI()')+tempo
  if(adminTab==='map')body=window.testServer?'<p>O teste visual de novos castelos está disponível no modo offline.</p>':adminMapPanel()
  if(adminTab==='loja')body=adminLojaPainel()
  if(adminTab==='territorio')body=selector+adminTerritorio(p)
  if(adminTab==='audit')body='<h3>Histórico recente</h3><div class="adminAudit">'+(adminView.audit.length?adminView.audit.map(x=>'<p><small>'+new Date(x.t).toLocaleString('pt-BR')+' · '+esc(adminView.players.find(p=>p.id===x.target)?.name||x.target)+'</small><b>'+esc(x.detail)+'</b></p>').join(''):'<small>Nenhuma ação registrada.</small>')+'</div>'
  return ['Área do desenvolvedor',
    '<div class="adminTop"><div>'+portrait('item_royal','adminCrown')+'<b>Filipe</b><small>'+(window.testServer?'Servidor de teste · sessão privada':'Desenvolvimento offline · acesso direto')+'</small></div>'+(window.testServer?btn('Bloquear','ownerLock()'):btn('Atualizar','refreshAdmin()'))+'</div>'+
    '<div class="invTabs adminTabs">'+tab('overview','Visão geral')+tab('edit','Editar')+tab('map','Mapa')+tab('territorio','Território')+tab('lab','Laboratório')+(window.testServer?btn('Loja','adminLojaAbrir()',adminTab==='loja'?'invTab active':'invTab'):'')+tab('audit','Histórico')+'</div>'+
    '<div id="adminForm">'+body+'</div>' 
  ]
}
async function refreshAdmin(){
  if(!gateway.adminAllowed())return ownerLock(true)
  try{adminView=await gateway.adminData();render()}catch{toast('Não foi possível atualizar')}
}
async function adminSubmit(){
  if(!gateway.adminAllowed())return ownerLock(true)
  const raw=$('#adminIndex')?.value,nr=$('#adminValue')
  const p={target:adminTarget,action:adminOperation}
  if(raw!==undefined){if(adminOperation==='item')p.item=raw;else p.i=Number(raw)}
  if(nr){p.n=Number(nr.value);if(!Number.isSafeInteger(p.n)||p.n<Number(nr.min)||p.n>Number(nr.max))return toast('Valor inválido')}
  if(!await perguntar({titulo:'Aplicar alteração?',texto:'Em '+adminView.players.find(v=>v.id===adminTarget).name+'.',ok:'Aplicar'}))return
  if(await cmd('admin',p)){
    await refreshAdmin();toast('Alteração registrada')
  }
}

async function adminQuick(action,n){
  if(!gateway.adminAllowed())return ownerAccess()
  const p=adminView.players.find(v=>v.id===adminTarget)
  if(!p||!await perguntar({titulo:'Aplicar ação de teste?',texto:'Em '+p.name+'.',ok:'Aplicar'}))return
  if(await cmd('admin',{target:adminTarget,action,n})){await refreshAdmin();toast('Alteração registrada')}
}
async function adminAdvance(minutes){
  if(!gateway.adminAllowed())return ownerAccess()
  if(!Number.isSafeInteger(minutes)||minutes<1||minutes>RULES.mundo.avancoMaximoMs/60000)return toast('Valor inválido')
  if(!await perguntar({titulo:'Avançar o tempo?',texto:'O mundo inteiro avança '+intervalText(minutes*60000)+'.',ok:'Avançar'}))return
  if(await cmd('admin',{target:0,action:'advanceTime',n:minutes})){await refreshAdmin();toast('Tempo avançado')}
}
const adminAdvanceCustom=()=>adminAdvance(Number($('#advanceValue')?.value)*Number($('#advanceUnit')?.value))
function adminMapPanel(){
  const castles=previewCastles()
  return '<div class="adminNotice"><b>Teste de entrada de novos castelos</b><p>Crie uma cidade visual em terreno livre. A rua é traçada automaticamente até a rede existente. Este teste não cria uma conta, não altera tropas nem recursos e pode ser removido.</p></div>'+
    '<label class="invLabel">Nível do castelo de teste</label><input id="devCastleLevel" type="number" min="1" max="'+MAX_LEVEL+'" value="5" inputmode="numeric">'+
    go('Criar automaticamente perto da câmera','adminCreateCastle(true)')+
    '<div class="devCoordinates"><label>X<input id="devCastleX" type="number" min="0" max="'+(size-1)+'" inputmode="numeric" placeholder="X"></label><label>Y<input id="devCastleY" type="number" min="0" max="'+(size-1)+'" inputmode="numeric" placeholder="Y"></label></div>'+
    btn('Criar nas coordenadas','adminCreateCastle(false)')+
    '<h3>Castelos de teste ('+castles.length+'/12)</h3>'+
    (castles.length?castles.map((c,i)=>'<div class="devCastleRow">'+portrait(castle(c.level),'adminQuickIcon')+'<div><b>Castelo Nv. '+c.level+'</b><small>'+c.p.join(' · ')+'</small></div>'+btn('Ver',"center(["+c.p+"]);closeAll()")+btn('Remover','adminRemoveCastle('+i+')')+'</div>').join(''):'<p>Nenhum castelo de teste colocado.</p>')+
    (castles.length?btn('Remover todos os castelos de teste','adminClearCastles()'):'')
}
function adminCreateCastle(auto){
  if(window.testServer||!gateway.adminAllowed())return toast('Teste disponível apenas offline')
  const level=Number($('#devCastleLevel')?.value)
  if(!Number.isInteger(level)||level<1||level>MAX_LEVEL)return toast('Nível inválido')
  if(previewCastles().length>=12)return toast('Limite de 12 castelos de teste')
  let p,result
  if(auto){
    const start=inverse(...cams[1]),choices=[]
    // Expanding rings find an available build site without manual dragging.
    for(let r=2;r<=14;r++)for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++)if(Math.max(Math.abs(dx),Math.abs(dy))===r){
      const q=[start[0]+dx,start[1]+dy];if(!inRealm(q)||tile(q).k!==7||capitalDistrict(q)||marcoEm(...q))continue
      const [x,y]=project(q);if(roadAt(x,y,65)||natureAt(x,y))continue
      choices.push(q)
    }
    choices.sort((a,b)=>distance(a,start)-distance(b,start)||terrainHash(...a)-terrainHash(...b))
    for(const q of choices.slice(0,45)){result=addDevCastle(q,level);if(!result.error){p=q;break}}
    if(!p)return toast('Nenhum terreno disponível nas proximidades. Mova a câmera para outra região.')
  }else{
    const x=$('#devCastleX')?.value,y=$('#devCastleY')?.value;if(!x||!y)return toast('Informe X e Y')
    p=[Number(x),Number(y)]
    result=addDevCastle(p,level)
    if(result.error)return toast(result.error)
  }
  toast('Castelo conectado! Rua com '+Math.max(1,result.length)+' unidades.')
  center(p);closeAll()
}
function adminRemoveCastle(i){
  const list=previewCastles()
  if(!gateway.adminAllowed()||!list[i])return
  list.splice(i,1);savePreviewCastles();render();toast('Castelo de teste removido')
}
function adminClearCastles(){
  if(!gateway.adminAllowed()||!confirm('Remover todos os castelos de teste e suas ruas?'))return
  previewCastles().splice(0);savePreviewCastles();render();toast('Testes do mapa removidos')
}
function devCastleInfo(p){
  const i=previewCastles().findIndex(c=>same(c.p,p));if(i<0)return
  const c=previewCastles()[i],road=syncCastleRoads().find(f=>same(f.castle,p))
  show(()=>['Castelo de teste',portrait(castle(c.level),'loot')+'<p>Castelo nível '+c.level+' · '+p.join(' · ')+'</p><p>'+(road?'Rua conectada à rede do reino.':'Não há conexão disponível para este terreno.')+'</p><small>Este castelo é apenas um teste visual, sem jogador ou combate.</small>'+go('Área do desenvolvedor',"adminTab='map';ownerAccess()")+btn('Remover castelo','adminRemoveCastle('+i+');closeAll()')],true,'devCastleInfo')
}
// ---------- território: limites, simulação e diagnóstico ----------
// Simular nível, limites e névoa mudam só esta tela; as ordens (tutorial, cena, nível real) passam pelo motor e ficam no histórico.
function adminTerritorio(p){
  const d=p.territorio,eu=!p.id,passo=d.tutorial?.passo||'encerrado',faixa=(id,nome,v,max)=>'<label class="invLabel">'+nome+' · <b id="'+id+'V">'+Math.round(v*100)+'%</b></label><input id="'+id+'" type="range" min="0" max="'+max+'" value="'+Math.round(v*100)+'" oninput="adminNevoa(\''+id+'\',this.value)">'
  return '<h3>Lotes por região</h3>'+d.regioes.map(r=>'<div class="row"><span>'+esc(r.nome)+'<small>'+(r.aberta?'Aberta':'Fechada · castelo '+r.castelo)+' · '+r.principais+' principais, '+r.produtivos+' produtivos</small></span><b>'+r.usados+' / '+(r.principais+r.produtivos)+'</b></div>').join('')+
    '<h3>Diagnóstico de progressão</h3>'+(d.impedimentos.length?'<ul class="lj-regras">'+d.impedimentos.map(t=>'<li class="erro">'+esc(t)+'</li>').join('')+'</ul>':'<p>Nenhum impedimento até o castelo '+Math.min(MAX_LEVEL,Math.max(11,d.nivel+1))+'.</p>')+d.avisos.map(t=>'<small>'+esc(t)+'</small>').join('')+
    '<small>Próxima obra: '+esc(d.proxima||'nenhuma')+' · tutorial: '+esc(passo)+(d.expansao?' · cena da região '+d.expansao+' pendente':'')+'</small>'+
    (eu?'<h3>Ver na cidade</h3><div class="adminQuickGrid">'+[[0,'Real'],[1,'Nível 1'],[7,'Nível 7'],[8,'Nível 8'],[9,'Nível 9'],[10,'Nível 10']].map(([n,l])=>btn('<b>'+l+'</b>','adminSimula('+n+')','adminQuick'+(nevoaTeste.nivel===n?' active':''))).join('')+'</div>'+
      btn(nevoaTeste.limites?'Ocultar limites e lotes':'Mostrar limites e lotes','adminLimites()')+
      '<h3>Ensaiar expansão</h3><div class="adminQuickGrid">'+REGIOES.slice(1).map(r=>btn('<b>'+esc(r.nome)+'</b>','adminEnsaio('+r.id+')','adminQuick')).join('')+'</div>'+
      '<h3>Névoa</h3>'+faixa('forca','Opacidade',nevoaTeste.forca,104)+faixa('ritmo','Velocidade',nevoaTeste.ritmo,400):'')+
    '<h3>Conta de teste</h3>'+btn('Reiniciar o tutorial',"adminQuick('tutorial',0)")+d.regioes.filter(r=>r.id>1&&r.aberta).map(r=>btn('Repor a cena · '+esc(r.nome),"adminQuick('tutorial',"+r.id+')')).join('')+
    btn('Mudar o nível do castelo',"adminOperation='building';adminTab='edit';render()")
}
function adminSimula(n){if(!gateway.adminAllowed())return ownerAccess();nevoaTeste.nivel=n;cityKey='';closeAll();if(world)switchMap(0);toast(n?'Névoa como no castelo '+n+', só nesta tela':'Névoa do seu castelo')}
function adminLimites(){if(!gateway.adminAllowed())return ownerAccess();nevoaTeste.limites=!nevoaTeste.limites;if(nevoa)nevoa.el.style.opacity=nevoaTeste.limites?.35:'';closeAll();if(world)switchMap(0)}
function adminNevoa(k,v){if(!gateway.adminAllowed())return;nevoaTeste[k]=Number(v)/100;$('#'+k+'V').textContent=v+'%'}
function adminEnsaio(id){
  if(!gateway.adminAllowed())return ownerAccess()
  closeAll();if(world)switchMap(0);nevoaTeste.nivel=REGIOES[id-1].castelo-1;cityKey=''
  setTimeout(()=>{if(!expansao&&!world&&!panel){expansaoCena(id,true);setTimeout(()=>nevoaTeste.nivel=0,1300)}},900)
}
// Contorno das regiões e número de cada lote, desenhados sobre a cidade.
function limitesDesenha(){
  const cor=['255,120,190','120,210,255','255,214,110']
  g.save();g.lineWidth=2.5/Math.max(.5,z)
  for(const [h,pts] of Object.values(CITY_PLAN.patamares)){g.strokeStyle='rgba('+cor[regiaoDaAltura(h)-1]+',.95)';traceShape(pts.map(([u,v])=>parcelPoint(u,v,h)));g.stroke()}
  g.font='bold 15px sans-serif';g.textAlign='center';g.textBaseline='middle'
  for(const l of CITY_LOTS){if(!onCamera(...lotCenter(l.id),60))continue;traceShape(lotShape(l.id));g.fillStyle='rgba('+cor[l.regiao-1]+',.22)';g.fill();g.stroke();const [x,y]=lotCenter(l.id);g.fillStyle='#000';g.fillText(l.id,x+1,y+1);g.fillStyle='#fff';g.fillText(l.id,x,y)}
  g.restore()
}
// ---------- pedidos e livro da Loja Real (só no servidor) ----------
let adminLoja=null,adminLivro=null
async function adminLojaAbrir(){
  if(!gateway.adminAllowed())return ownerLock(true)
  adminTab='loja';adminLivro=null;try{adminLoja=await gateway.pedir('/admin/loja')}catch{adminLoja={error:'OFFLINE'}}
  render()
}
const adminConta=i=>esc(adminView.players.find(p=>p.id===i)?.name||'conta '+i)
function adminLojaPainel(){
  const a=adminLoja;if(!a)return '<p>Carregando…</p>';if(a.error)return '<p class="erro">Não foi possível ler os pedidos.</p>'
  const c=a.conciliacao,q=o=>new Date(o).toLocaleString('pt-BR')
  return '<h3>Pedidos de Pacotes Reais</h3><p class="adminNotice">Ambiente: '+esc(a.ambiente)+' · vendas '+(a.ligado?'ligadas, com provedor simulado':'desligadas')+'. Nenhuma cobrança real existe neste servidor.</p>'+
    '<div class="adminStats">'+['entregue','pago','estornado'].map(e=>'<div><small>'+e[0].toUpperCase()+e.slice(1)+'</small><b>'+a.totais[e].n+'</b><small>'+lojaReais(a.totais[e].centavos)+'</small></div>').join('')+'</div>'+
    '<h3>Conciliação</h3>'+(c.problemas.length?'<ul class="lj-regras">'+c.problemas.map(p=>'<li class="erro">'+esc(p.tipo)+(p.pedido?' · '+esc(p.pedido):'')+' · '+adminConta(p.conta)+'</li>').join('')+'</ul>':'<p>Pedidos, livro e saldos conferem.</p>')+btn('Conciliar agora','adminLojaConciliar()')+
    '<h3>Últimos pedidos</h3>'+(a.pedidos.length?'<ul class="lj-livro">'+a.pedidos.slice(0,20).map(o=>'<li><span><b>'+esc(lojaPacote(o.pacote)?.nome||o.pacote)+' · '+adminConta(o.actor)+'</b><small>'+q(o.criado)+' · '+esc(o.estado)+'</small><small>'+esc(o.id)+'</small></span><strong>'+lojaReais(o.centavos)+(['entregue','pago'].includes(o.estado)?'<button type="button" class="peca lj-devolve" onclick="adminLojaReembolsar(\''+esc(o.id)+'\')">Reembolsar</button>':'')+'</strong></li>').join('')+'</ul>':'<p>Nenhum pedido.</p>')+
    '<h3>Livro de Moedas Reais</h3>'+btn('Ver livro de '+adminConta(adminTarget),'adminLojaLivro()')+
    (adminLivro?(adminLivro.length?'<ul class="lj-livro">'+adminLivro.slice(0,40).map(l=>'<li><span><b>'+esc(l.origem)+' para '+esc(l.destino)+'</b><small>'+q(l.t)+' · '+esc(l.tipo)+' · '+esc(l.ambiente)+'</small><small>'+esc(l.id)+(l.ref?' · '+esc(l.ref):'')+'</small></span><strong class="'+(l.q>0?'mais':'menos')+'">'+(l.q>0?'+':'−')+Math.abs(l.q)+'<small>saldo '+l.saldo+'</small></strong></li>').join('')+'</ul>':'<p>Livro vazio.</p>'):'')+
    '<h3>Eventos</h3><div class="adminAudit">'+a.eventos.slice(0,20).map(e=>'<p><small>'+q(e.t)+' · '+adminConta(e.actor)+'</small>'+esc(e.tipo)+' · '+esc(String(e.detalhe||'').slice(0,90))+'</p>').join('')+'</div>'
}
async function adminLojaConciliar(){const r=await gateway.pedir('/admin/loja/conciliar',{corpo:{}});toast(r.error?'Não foi possível conciliar':r.corrigidos.length?r.corrigidos.length+' entrega concluída':'Tudo conferido');adminLojaAbrir()}
async function adminLojaReembolsar(id){
  if(!await perguntar({titulo:'Reembolsar pedido?',texto:'As moedas voltam para o provedor de ensaio. O que já foi gasto vira valor a devolver, e a carteira nunca fica negativa.',itens:[id],ok:'Reembolsar',perigo:true}))return
  const r=await gateway.pedir('/admin/loja/reembolsar',{corpo:{pedido:id}});toast(r.error?'Não foi possível reembolsar':'Pedido estornado');adminLojaAbrir()
}
async function adminLojaLivro(){const r=await gateway.pedir('/admin/loja/livro?conta='+adminTarget);adminLivro=r.error?null:r.livro;render()}

// Amostra finita. Não instala temporizador no laço de desenho.
function labMedir(){
  if(!gateway.adminAllowed())return
  closeAll()
  const inicio=performance.now(),quadros=sceneFrames,pintura=scenePaintMs
  setTimeout(()=>{
    if(!gateway.adminAllowed()||document.hidden)return
    const n=sceneFrames-quadros,heap=performance.memory?.usedJSHeapSize
    toast(Math.round(n*1000/(performance.now()-inicio))+' FPS · '+((scenePaintMs-pintura)/Math.max(1,n)).toFixed(1)+' ms'+(heap?' · JS '+Math.round(heap/1048576)+' MB':''))
  },4000)
}

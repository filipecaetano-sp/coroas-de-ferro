// VIP, correio, pacote de boas-vindas e proteção. Uso: cat core.js vip-test.js | node
{
const assert=require('node:assert/strict'),fs=require('node:fs'),zlib=require('node:zlib')
const T0=1800000000000,HORA=3600000
let seq=0
const cmd=(w,type,payload={})=>decide(w,{commandId:'vp'+(++seq),worldId:'vale-01',expectedVersion:w.v,type,payload},null)
const ok=(w,type,payload)=>{const r=cmd(w,type,payload);assert.equal(r.error,undefined,type+' '+JSON.stringify(payload)+': '+r.error);return r}
const erro=(w,code,type,payload)=>assert.equal(cmd(w,type,payload).error,code,type+' '+JSON.stringify(payload))

// Tabela
assert.equal(VIP.niveis.length,10)
VIP.niveis.forEach((l,i)=>{
  assert.equal(l.n,i+1)
  for(const [id,n] of Object.entries(l.diario))assert.ok(itemsById[id]&&n>0,id)
  if(i){const a=VIP.niveis[i-1];assert.ok(l.pontos>a.pontos&&l.gratisSeg>=a.gratisSeg&&l.producao>=a.producao)}
  // Cada degrau custa mais que o anterior, de uma vez e meia para cima ou perto disso; e nenhum passa do limiar da 0.69.
  if(i>1){const d=k=>VIP.niveis[k].pontos-VIP.niveis[k-1].pontos;assert.ok(d(i)>d(i-1)*1.4&&d(i)<d(i-1)*1.6,'degrau '+l.n)}
  assert.ok(l.pontos<=[0,500,1500,3500,7500,13000,21000,32000,46000,65000][i],'nível antigo mantido '+l.n)
})
assert.deepEqual(VIP.niveis.map(l=>l.gratisSeg/60),[2,3,4,5,7,9,11,14,17,20])
assert.deepEqual(Object.entries(RULES.gratis.filas).map(([k,f])=>k+':'+f.vip),['build:nivel','tech:nivel','train:ativo','heal:ativo'])
assert.ok(VIP.niveis[0].gratisSeg===RULES.gratis.segundosBase&&VIP.niveis[9].gratisSeg<=1200&&VIP.niveis[9].producao<=.12)
for(const id in RULES.boasVindas)assert.ok(itemsById[id],id)

// Reino novo: VIP 1, nenhum ponto, 30 dias de ativação; rivais sem VIP
const DIA=86400000,w=pioneerWorld(T0)
{
  const v=vipView(w)
  assert.deepEqual([v.nivel,v.pontos,v.ativo,v.venceEm,v.restante,v.gratisSeg,v.producao,v.diarioDisponivel],[1,0,true,T0+30*DIA,30*DIA,120,.02,true])
  assert.deepEqual(v.historico,[{t:T0,pontos:0,origem:'Ativação inicial',ms:30*DIA}])
  assert.deepEqual([vipView(w.bots[0]).nivel,vipView(w.bots[0]).ativo,vipView(w.bots[0]).gratisSeg],[0,false,120])
}
ok(w,'story',{op:'pular'})
assert.equal(vipView(w).nivel,1);assert.equal(vipView(w).pontos,0);assert.equal(vipView(w).proximo,400)
assert.deepEqual(w.post.map(m=>m.id),['boasvindas'])
ok(w,'story',{op:'retomar'});ok(w,'story',{op:'pular'})
assert.equal(w.post.length,1,'nunca há segundo pacote')

// Correio: leitura, coleta única, toque duplo e apagar
assert.deepEqual([postView(w).naoLidas,postView(w).pendentes],[1,1])
erro(w,'REQUIREMENT','post',{op:'apagar',id:'boasvindas'})
ok(w,'post',{op:'ler',id:'boasvindas'});ok(w,'post',{op:'apagarLidas'})
assert.equal(w.post.length,1,'presente não resgatado nunca é apagado')
{
  const c={commandId:'duplo',worldId:'vale-01',expectedVersion:w.v,type:'post',payload:{op:'coletar',id:'boasvindas'}}
  const r=decide(w,c,null);assert.equal(r.error,undefined)
  const bolsa=JSON.stringify([w.inventory,w.boost])
  assert.equal(decide(w,c,r),r)
  assert.equal(decide(w,{...c,commandId:'duplo2'},null).error,'STALE_VERSION')
  erro(w,'REQUIREMENT','post',{op:'coletar',id:'boasvindas'});erro(w,'EMPTY','post',{op:'coletarTudo'})
  assert.equal(JSON.stringify([w.inventory,w.boost]),bolsa)
  for(const [id,n] of Object.entries(RULES.boasVindas))assert.ok(itemCount(w,id)>=n,id)
}
erro(w,'INVALID','post',{op:'ler',id:'nao-existe'});erro(w,'INVALID','post',{op:'x',id:'boasvindas'})
ok(w,'post',{op:'apagar',id:'boasvindas'});assert.equal(postView(w).mensagens.length,0)
// Item no limite: coleta atômica, nada muda
{
  const s=structuredClone(w)
  postAdd(s,{id:'g1',cat:'presentes',titulo:'a',texto:'a',itens:{wood100:1,food100:1}});s.inventory.food100=itemLimit
  const antes=s.inventory.wood100
  erro(s,'ITEM_LIMIT','post',{op:'coletar',id:'g1'});erro(s,'ITEM_LIMIT','post',{op:'coletarTudo'})
  assert.equal(s.inventory.wood100,antes)
  // Corte do excedente preserva presentes por resgatar
  for(let i=0;i<RULES.correio.maximo+20;i++)postAdd(s,{id:'n'+i,cat:'sistema',titulo:'n',texto:'n'})
  assert.ok(s.post.length<=RULES.correio.maximo&&s.post.some(m=>m.id==='g1'))
  ok(s,'post',{op:'lerTudo'});assert.equal(postView(s).naoLidas,0)
  ok(s,'post',{op:'apagarLidas'});assert.deepEqual(s.post.map(m=>m.id),['g1'])
}
// Relatórios
{
  const s=structuredClone(w)
  const rel=(title,id)=>({title,t:s.t,id,p:starterWood.slice(),a:[0,0,0,0],kind:'back',cost:zero(),start:s.t,end:s.t,q:'Lia'});s.mail=[rel('Coleta realizada',1),rel('Retirada',2)]
  const r=ok(s,'post',{op:'apagarRelatorio',t:s.t,id:1,titulo:'Coleta realizada'})
  assert.deepEqual(r.events,[]);assert.equal(s.mail.length,1)
  erro(s,'INVALID','post',{op:'apagarRelatorio',t:s.t,id:1,titulo:'Coleta realizada'})
}

// Diário: uma vez por dia; relógio atrasado não duplica
ok(w,'vip',{op:'diario'})
assert.equal(vipView(w).pontos,VIP.fontes.presenca.pontos)
erro(w,'REQUIREMENT','vip',{op:'diario'})
{
  const s=structuredClone(w)
  simulate(s,s.t+86400000);assert.ok(vipView(s).diarioDisponivel);ok(s,'vip',{op:'diario'})
  s.t-=86400000;assert.equal(vipView(s).diarioDisponivel,false)
}

// Fontes: missão comum e meta não dão pontos; capítulo dá pouco e uma vez; subida de nível avisa uma vez
{
  const s=structuredClone(w)
  s.levels[1]=1;const p0=vipView(s).pontos
  ok(s,'reward');assert.equal(vipView(s).pontos,p0,'missão comum não dá pontos VIP')
  s.levels[0]=5;ok(s,'goal',{i:0})
  // A meta não paga; o castelo 5 comprova a conquista da primeira pedra, que vale uma vez.
  assert.equal(vipView(s).pontos,p0+VIP.fontes.conquista.pontos,'meta não dá pontos VIP');assert.equal(vipPontos(s,'conquista','fundacao'),false)
  s.vip.pontos=p0
  s.levels[1]=1;s.levels[12]=1;s.levels[5]=1;s.levels[3]=1;s.levels[4]=1;s.levels[0]=3 // objetivos do capítulo VII desde a 0.77
  ok(s,'story',{op:'capitulo',id:'cap1'})
  assert.equal(vipView(s).pontos,p0+VIP.fontes.capitulo.pontos[0]);assert.ok(s.post.some(m=>m.id==='capitulo-cap1'))
  assert.equal(vipPontos(s,'capitulo','cap1',0),false,'capítulo não paga duas vezes')
  // Tutorial, todos os capítulos, primeira presença e primeira semana juntos continuam abaixo do VIP 2.
  assert.ok(sum(VIP.fontes.capitulo.pontos)+VIP.fontes.presenca.pontos*7+VIP.fontes.semana.pontos+VIP.fontes.conquista.pontos*3<VIP.niveis[1].pontos)
  s.vip.pontos=VIP.niveis[1].pontos-1;const m0=s.post.length
  assert.ok(vipPontos(s,'semana'));assert.equal(vipPontos(s,'semana'),false)
  assert.equal(vipView(s).nivel,2);assert.equal(s.post.length,m0+1);assert.equal(s.post[0].id,'vip-2')
  assert.equal(vipView(s).historico[0].origem,'Semana completa')
  s.levels[1]=5;s.levels[0]=5
  const base=baseRate(s,0)
  assert.equal(rate(s,0),Math.round(base*10*(1+modifierSum(s,'producao')))/10);assert.equal(vipProducao(s),.03)
}
// Vencimento: nível, pontos e conclusão grátis ficam; produção e itens param; a carta sai uma vez
{
  const s=structuredClone(w);s.vip.pontos=1200;s.levels[1]=5;s.levels[0]=5;s.vip.concessoes['conquista:fundacao']=1
  assert.deepEqual([vipView(s).nivel,vipView(s).producao,vipView(s).gratisSeg],[3,.04,240])
  const fim=s.vip.ativoAte,partes=structuredClone(s)
  simulate(s,fim+2*DIA);for(let t=partes.t+DIA*.7;t<fim+2*DIA;t+=DIA*.7)simulate(partes,t);simulate(partes,fim+2*DIA)
  assert.deepEqual(s.held,partes.held,'produção dividida no vencimento não depende do passo')
  const v=vipView(s)
  assert.deepEqual([v.nivel,v.pontos,v.ativo,v.restante,v.producao,v.gratisSeg,v.diario],[3,1200,false,0,0,240,{}])
  assert.equal(s.post.filter(m=>m.id==='vip-fim-'+fim).length,1);assert.ok(valid(s))
  const antes=JSON.stringify(s.inventory);ok(s,'vip',{op:'diario'})
  assert.equal(JSON.stringify(s.inventory),antes,'sem itens com o VIP vencido');assert.equal(vipView(s).pontos,1210,'a presença ainda soma pontos')
  // Reativação futura (recibo do servidor): idempotente, soma ao que resta e devolve os benefícios
  assert.ok(vipConcessao(s,{chave:'recibo:a1',pontos:50,ms:7*DIA,origem:'Teste'}));assert.equal(vipConcessao(s,{chave:'recibo:a1',pontos:50,ms:7*DIA,origem:'Teste'}),false)
  assert.deepEqual([vipView(s).pontos,vipView(s).restante,vipView(s).producao],[1260,7*DIA,.04])
  assert.ok(vipConcessao(s,{chave:'recibo:a2',ms:DIA,origem:'Teste'}));assert.equal(vipView(s).restante,8*DIA);assert.ok(valid(s))
  assert.throws(()=>vipConcessao(s,{chave:'recibo:a3',pontos:-5,origem:'x'}),/INVALID/)
}
// O jogador não tem comando que conceda pontos ou ativação
for(const p of [{op:'ativar'},{op:'pontos',n:1000},{op:'diario2'},{}])erro(structuredClone(w),'INVALID','vip',p)
// Itens no limite: nada é entregue nem contado
{
  const s=structuredClone(w);simulate(s,s.t+DIA);s.inventory.speed300=itemLimit
  const p=vipView(s).pontos;erro(s,'ITEM_LIMIT','vip',{op:'diario'});assert.equal(vipView(s).pontos,p);assert.ok(vipView(s).diarioDisponivel)
}

// Conclusão grátis por nível e fila encerrada
for(const [pontos,seg] of [[0,120],[400,180],[30800,1200]]){
  const s=structuredClone(w);s.vip.pontos=pontos
  s.jobs=[{kind:'build',q:'build',i:1,id:++s.id,start:s.t,end:s.t+seg*1000,cost:zero()}]
  const j=s.jobs[0]
  assert.ok(freeFinish(s,j));j.end+=1000;assert.equal(freeFinish(s,j),false);assert.deepEqual(freeState(s,j),{elegivel:true,limite:seg*1000,descanso:0,faltam:1000})
  erro(s,'REQUIREMENT','finish',{i:j.id})
  j.end-=1000;ok(s,'finish',{i:j.id})
  erro(s,'REQUIREMENT','finish',{i:j.id})
  simulate(s,s.t+1000);erro(s,'REQUIREMENT','finish',{i:j.id})
  assert.equal(freeFinish(s,undefined),false)
}

// Treinamento (0.65): a mesma conclusão grátis, mas só com o VIP ativo; cada fila conclui sozinha e entrega as tropas uma única vez
for(const [pontos,seg] of [[0,120],[1000,240]]){
  const s=structuredClone(w);s.vip.pontos=pontos;assert.ok(vipAtivo(s))
  const treino=(i,ms)=>({kind:'train',q:'train'+i,i,a:[0,1,2,3].map(u=>u===i?20:0),id:++s.id,start:s.t,end:s.t+ms,cost:zero()})
  s.army=zero();s.jobs=[treino(0,seg*1000),treino(1,seg*1000+1000)]
  const [a,b]=s.jobs.map(j=>j.id);assert.equal(freeState(s,s.jobs[0]).faltam,0);assert.equal(freeState(s,s.jobs[1]).faltam,1000)
  assert.match(freeMotivo(s,s.jobs[0]),/Pronto/);assert.match(freeMotivo(s,s.jobs[1]),/Grátis em 1 s/)
  erro(s,'REQUIREMENT','finish',{i:b});ok(s,'finish',{i:a})
  const r=structuredClone(s);erro(s,'REQUIREMENT','finish',{i:a})           // toque repetido
  simulate(s,s.t);assert.deepEqual(s.army,[20,0,0,0]);assert.deepEqual(s.jobs.map(j=>j.id),[b])
  simulate(r,r.t);assert.deepEqual(r.army,s.army)                             // reabrir a partida dá o mesmo resultado
  // VIP vencido: a obra continua grátis (é do nível), o treino não, e a tela explica por quê
  const v=structuredClone(w);v.vip.pontos=pontos;v.vip.ativoAte=v.t;v.jobs=[{...treino(0,1000),start:v.t,end:v.t+1000},{kind:'build',q:'build',i:1,id:999,start:v.t,end:v.t+1000,cost:zero()}];v.id=1000
  assert.equal(freeState(v,v.jobs[0]).elegivel,false);assert.equal(freeFinish(v,v.jobs[1]),true);assert.match(freeMotivo(v,v.jobs[0]),/VIP ativo/);erro(v,'REQUIREMENT','finish',{i:v.jobs[0].id})
}

// Cura (0.70): mesma regra do treino, com as palavras do hospital, e os soldados voltam uma única vez
for(const [pontos,seg] of [[0,120],[30800,1200]]){
  const s=structuredClone(w);s.vip.pontos=pontos;s.army=zero();s.hurt=[0,0,0,0]
  const cura=ms=>({kind:'heal',q:'heal',a:[30,0,0,0],id:++s.id,start:s.t,end:s.t+ms,cost:zero()})
  s.jobs=[cura(seg*1000+500)];const id=s.jobs[0].id
  erro(s,'REQUIREMENT','finish',{i:id});s.jobs[0].end-=500;assert.match(freeMotivo(s,s.jobs[0]),/Pronto/)
  ok(s,'finish',{i:id});erro(s,'REQUIREMENT','finish',{i:id});simulate(s,s.t);assert.deepEqual(s.army,[30,0,0,0]);assert.ok(valid(s))
  // Sem VIP ativo a cura segue o relógio, e a tela fala em cura
  const v=structuredClone(w);v.vip.ativoAte=v.t;v.jobs=[{...cura(1000),start:v.t,end:v.t+1000}];assert.equal(freeFinish(v,v.jobs[0]),false)
  assert.match(freeMotivo(v,v.jobs[0]),/esta cura/);assert.doesNotMatch(freeMotivo(v,v.jobs[0]),/treino/)
  // Vence no meio e volta a valer se a ativação voltar, sem mexer na fila
  v.vip.ativoAte=v.t+1;assert.equal(freeFinish(v,v.jobs[0]),true)
}
// Fôlego: o tempo poupado num lote desconta do seguinte da mesma fila, volta com o relógio e não toca nas outras filas
{
  const s=structuredClone(w),lim=120000,fila=(kind,q,i,ms)=>({kind,q,i,a:[5,0,0,0],id:++s.id,start:s.t,end:s.t+ms,cost:zero()});s.army=zero()
  s.jobs=[fila('heal','heal',undefined,lim)];ok(s,'finish',{i:s.jobs[0].id});simulate(s,s.t)
  assert.equal(s.vip.folego.heal,s.t+lim)
  s.jobs=[fila('heal','heal',undefined,lim),fila('train','train0',0,lim),{...fila('build','build',1,lim)}]
  assert.deepEqual(s.jobs.map(j=>freeState(s,j).faltam),[lim/2,0,0],'só a fila que acabou de concluir de graça espera')
  assert.match(freeMotivo(s,s.jobs[0]),/fôlego/);erro(s,'REQUIREMENT','finish',{i:s.jobs[0].id})
  const c=structuredClone(s);c.jobs=c.jobs.slice(0,1);simulate(c,c.t+lim/2-1);assert.equal(freeFinish(c,c.jobs[0]),false);simulate(c,c.t+1);assert.equal(freeFinish(c,c.jobs[0]),true,'no instante exato')
  const x=structuredClone(s);x.jobs=[];simulate(x,x.t+lim);x.jobs=[{...fila('heal','heal',undefined,lim),start:x.t,end:x.t+lim}];x.id=s.id;assert.equal(freeState(x,x.jobs[0]).faltam,0,'descansado, vale o limite inteiro')
  // Acelerador antes da conclusão grátis: só o que restava conta
  const a=structuredClone(x);a.vip.folego={};a.jobs[0].end=a.t+lim+300000;a.inventory.speed300=1;erro(a,'REQUIREMENT','finish',{i:a.jobs[0].id});ok(a,'useItem',{item:'speed300',n:1,i:a.jobs[0].id});ok(a,'finish',{i:a.jobs[0].id});assert.equal(a.vip.folego.heal,a.t+lim)
  assert.ok(valid(a));a.vip.folego={heal:-1};assert.equal(valid(a),false);a.vip.folego={outra:1};assert.equal(valid(a),false)
}

// Aviso de proteção: um só, sem depender do passo da simulação
{
  const a=structuredClone(w),b=structuredClone(w),fim=a.region.shield
  simulate(a,fim-HORA)
  for(let t=b.t+HORA;t<=fim-HORA;t+=HORA)simulate(b,t)
  for(const s of [a,b]){
    const m=s.post.filter(x=>x.id==='escudo-'+fim)
    assert.equal(m.length,1);assert.equal(m[0].expira,fim);assert.ok(valid(s))
  }
  ok(a,'post',{op:'apagar',id:'escudo-'+fim});simulate(a,fim-HORA/2)
  assert.ok(!a.post.some(x=>x.id==='escudo-'+fim))
  simulate(b,fim+1000);assert.ok(!postView(b).mensagens.some(x=>x.cat==='militar'))
}

// Proteção: barra rival e jogador; coleta e PvE não a removem
{
  const s=structuredClone(w);s.levels[0]=10;s.levels[12]=1
  const rival=s.bots[0];rival.levels[0]=10;rival.army=[100,0,0,0];rival.region.shield=0
  const saque={p:s.base,a:[50,0,0,0],action:'raid',confirm:true}
  assert.throws(()=>act(rival,'march',saque,s),/PROTECTED/)
  const fim=s.region.shield
  s.army=[200,0,0,0]
  // Saque contra rival protegido e de iniciante
  rival.region.shield=s.t+HORA
  erro(s,'PROTECTED','march',{p:rival.base,a:[20,0,0,0],action:'raid',confirm:true})
  rival.region.shield=0;rival.levels[0]=3
  erro(s,'NEWCOMER','march',{p:rival.base,a:[20,0,0,0],action:'raid',confirm:true})
  ok(s,'march',{p:starterWood,a:[20,0,0,0],action:'gather'})
  assert.equal(s.region.shield,fim)
  // Quem está num ataque conjunto não ativa escudo
  s.inventory.shield1=1;s.region.shield=0
  assert.ok(itemAvailability(s,itemsById.shield1).max>0)
  s.jobs.push({kind:'hold',action:'rally',q:'x',id:++s.id,start:s.t,end:s.t+HORA,a:[1,0,0,0],cost:zero()})
  assert.equal(itemAvailability(s,itemsById.shield1).max,0)
}

// Migração: veterano recebe VIP 1 e pacote uma vez; sem prêmios antigos repetidos
for(const nome of ['save-060','save-061']){
  const bruto=JSON.parse(zlib.gunzipSync(fs.readFileSync('ferramentas/fixtures/'+nome+'.json.gz')).toString())
  const m=migrate(structuredClone(bruto))
  assert.ok(valid(m),nome)
  if(m.story.tutorial==='ativo'){assert.deepEqual([vipView(m).nivel,vipView(m).ativo,m.vip.pacote],[1,true,false]);continue}
  assert.equal(vipView(m).nivel,1)
  assert.equal(m.post.filter(x=>x.id==='boasvindas').length,1)
  assert.deepEqual([m.r,m.boost,m.inventory],[bruto.r,bruto.boost,bruto.inventory||m.inventory])
  assert.deepEqual(migrate(structuredClone(m)),m)
  ok(m,'post',{op:'coletar',id:'boasvindas'});ok(m,'post',{op:'apagar',id:'boasvindas'})
  const de_novo=migrate(JSON.parse(JSON.stringify(m)))
  assert.equal(de_novo.post.length,0)
  delete de_novo.vip;migrate(de_novo);assert.ok(!de_novo.post.length,'sem segundo pacote mesmo sem o registro VIP')
  assert.ok(m.bots.every(b=>b.vip===undefined&&b.post===undefined))
}
// Registro VIP da 0.62/0.63: pontos legítimos ficam; missões e metas provadas pelo histórico saem; capítulos valem o de hoje
{
  const s=structuredClone(w),t=s.t;s.story.capitulos=['cap1']
  s.vip={pontos:900,diario:periodDay(t),hist:[{t,pontos:20,origem:'Presente diário VIP'},{t,pontos:40,origem:'Meta do reino'},{t,pontos:35,origem:'Missão'},{t,pontos:100,origem:'Capítulo'},{t,pontos:50,origem:'Atividade diária'}]}
  const n=migrate(structuredClone(s)),v=vipView(n)
  assert.ok(valid(n));assert.deepEqual([v.pontos,v.nivel,v.ativo,v.restante,v.diarioDisponivel],[900-40-35-80,2,true,30*DIA,false])
  assert.equal(n.post.filter(m=>m.id==='vip-ajuste').length,1);assert.equal(vipPontos(n,'capitulo','cap1',0),false)
  assert.deepEqual(migrate(structuredClone(n)),n,'a segunda abertura não muda nada')
  const limpo=structuredClone(w);limpo.vip={pontos:640,diario:-1,hist:[{t,pontos:20,origem:'Presente diário VIP'}]}
  assert.equal(vipView(migrate(limpo)).pontos,640,'sem prova no histórico, nada é tirado')
}
assert.deepEqual(vipView(migrate(pioneerWorld(T0))),vipView(pioneerWorld(T0)))

// Registro corrompido: não reabre prêmios
{
  const s=structuredClone(w);s.vip={pontos:-1}
  assert.equal(valid(s),false)
  let f=repairSave(s);assert.ok(f);assert.equal(vipView(f.world).diarioDisponivel,false)
  assert.equal(repairSave(s,w).world.vip.pontos,w.vip.pontos)
  const p=structuredClone(w);postAdd(p,{id:'g2',cat:'presentes',titulo:'a',texto:'a',itens:{wood100:1}})
  const copia=structuredClone(p);p.post='x'
  f=repairSave(p,copia);assert.ok(f.world.post.every(m=>m.resgatado))
}
// Narrativa reparada por uma cópia anterior ao pacote: o registro VIP impede o segundo envio
{
  const s=pioneerWorld(T0),copia=structuredClone(s)
  ok(s,'story',{op:'pular'});ok(s,'post',{op:'coletar',id:'boasvindas'});ok(s,'post',{op:'apagar',id:'boasvindas'})
  s.story={x:1}
  const f=repairSave(s,copia).world
  ok(f,'story',{op:'pular'});assert.equal(f.post.length,0);assert.ok(f.story.pacote&&f.story.premio)
}
// Veterano que pulou o tutorial na 0.61: o pacote da migração é o prêmio; retomar não o oferece de novo
{
  const s=pioneerWorld(T0);s.story.tutorial='pulado';migrate(s)
  assert.ok(s.story.premio&&s.post.length===1)
  ok(s,'story',{op:'retomar'});assert.equal(storyView(s).premioDisponivel,false)
}
assert.equal(new Set(BESTIARIO.acampamentos.map(a=>a.id)).size,BESTIARIO.acampamentos.length)
for(const a of BESTIARIO.acampamentos){
  assert.ok(BESTIARIO.faccoes[a.faccao]&&RULES.mapa.regioes[a.regiao])
  for(const t in a.tropas)assert.ok(BESTIARIO.tipos.some(x=>x.id===t),t)
  for(const i in a.recompensas)assert.ok(itemsById[i],i)
}
// Progressão gratuita simulada (30, 90, 180 e 365 dias) dentro da faixa planejada
{
  globalThis.VIP_SIM_QUIETO=true;(0,eval)(fs.readFileSync('ferramentas/simular-vip.js','utf8'))
  // Desde a 0.66.0 o terceiro baú do dia e da semana também dá pontos e renova a ativação (RULES.vip.fontes).
  const a=vipSimular([0,1,2,3,4,5,6],1,[2,10,30,75,150],.9,365,.8,.75),c=vipSimular([5,6],0,[7,45,120,300,600],.5,365,.15,.3)
  assert.deepEqual([30,90,180,365].map(d=>a[d].nivel),[2,4,5,7]);assert.deepEqual([30,90,180,365].map(d=>c[d].nivel),[1,2,2,4])
  // O último nível é de longo prazo, mas chega sem pagar: três anos e pouco para quem joga todo dia
  const longo=vipSimular([0,1,2,3,4,5,6],1,[2,10,30,75,150],.9,1300,.8,.75);assert.ok(a[365].pontos<VIP.niveis[7].pontos);assert.ok(vipSimular.length>=3&&longo.fim.nivel===10,longo.fim.pontos)
  assert.ok(a[365].ativos>=90&&c[365].ativos<a[365].ativos&&c[365].ativos>0,'quem joga todo dia mantém a ativação sem pagar')
}
console.log('ok vip')
}

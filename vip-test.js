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
})
assert.ok(VIP.niveis[0].gratisSeg===300&&VIP.niveis[9].gratisSeg<=1200&&VIP.niveis[9].producao<=.12)
for(const id in RULES.boasVindas)assert.ok(itemsById[id],id)

// Nível 0 e desbloqueio
const w=pioneerWorld(T0)
assert.deepEqual([vipView(w).nivel,vipView(w).gratisSeg,vipView(w).producao,vipView(w).diarioDisponivel],[0,300,0,false])
erro(w,'REQUIREMENT','vip',{op:'diario'})
ok(w,'story',{op:'pular'})
assert.equal(vipView(w).nivel,1);assert.equal(vipView(w).proximo,100)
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
assert.equal(vipView(w).pontos,RULES.vip.pontos.diario)
erro(w,'REQUIREMENT','vip',{op:'diario'})
{
  const s=structuredClone(w)
  simulate(s,s.t+86400000);assert.ok(vipView(s).diarioDisponivel);ok(s,'vip',{op:'diario'})
  s.t-=86400000;assert.equal(vipView(s).diarioDisponivel,false)
}

// Subida de nível, mensagem única e fontes de pontos
{
  const s=structuredClone(w),r0=rate(s,0)
  s.vip.pontos=95;s.levels[1]=1;const m0=s.post?.length||0
  ok(s,'reward')
  assert.equal(vipView(s).nivel,2);assert.equal(s.post.length,m0+1);assert.equal(s.post[0].id,'vip-2')
  assert.equal(vipView(s).historico[0].origem,'Missão')
  s.levels[1]=5;s.levels[0]=5
  const base=baseRate(s,0)
  assert.equal(rate(s,0),Math.round(base*10*(1+modifierSum(s,'producao')))/10)
  assert.equal(vipProducao(s),.03)
  s.levels[1]=1;s.levels[12]=1;s.levels[5]=1;s.levels[0]=2
  const p=vipView(s).pontos
  ok(s,'story',{op:'capitulo',id:'cap1'})
  assert.equal(vipView(s).pontos,p+100);assert.ok(s.post.some(m=>m.id==='capitulo-cap1'))
}

// Conclusão grátis por nível e fila encerrada
for(const [pontos,seg] of [[0,300],[100,360],[48000,1200]]){
  const s=structuredClone(w);s.vip.pontos=pontos
  s.jobs=[{kind:'build',q:'build',i:1,id:++s.id,start:s.t,end:s.t+seg*1000,cost:zero()}]
  const j=s.jobs[0]
  assert.ok(freeFinish(s,j));j.end+=1000;assert.equal(freeFinish(s,j),false)
  erro(s,'REQUIREMENT','finish',{i:j.id})
  j.end-=1000;ok(s,'finish',{i:j.id})
  erro(s,'REQUIREMENT','finish',{i:j.id})
  simulate(s,s.t+1000);erro(s,'REQUIREMENT','finish',{i:j.id})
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
  if(m.story.tutorial==='ativo'){assert.equal(m.vip,undefined);continue}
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
assert.equal(migrate(pioneerWorld(T0)).vip,undefined)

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
console.log('ok vip')
}

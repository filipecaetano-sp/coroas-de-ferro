// Narrativa, tutorial e capítulos. Uso: cat core.js story-test.js | node
{
const assert=require('node:assert/strict'),fs=require('node:fs'),zlib=require('node:zlib')
const T0=1800000000000
let seq=0
const cmd=(w,type,payload={})=>decide(w,{commandId:'st'+(++seq),worldId:'vale-01',expectedVersion:w.v,type,payload},null)
const ok=(w,type,payload)=>{const r=cmd(w,type,payload);assert.equal(r.error,undefined,type+' '+JSON.stringify(payload)+': '+r.error);return r}
const historia=(w,op,id)=>ok(w,'story',{op,id})
const passoId=w=>storyPassos[storyView(w).passo]?.id
// 0.79: o passo do recinto saiu do roteiro; o aplicativo anterior ainda pode mandá-lo.
const ate2=x=>{historia(x,'visto','castelo');assert.ok(x.story.feitos.includes('recinto'));historia(x,'visto','recinto')}
const REGISTRO={op:'registrar',nome:'Isaura',reino:'Pedra Alta',personagem:'f',retrato:'nara',faixa:'adulto'}

// Partida nova e dados do contrato
const w=pioneerWorld(T0)
assert.ok(valid(w))
assert.deepEqual([storyView(w).prologo,storyView(w).tutorial,storyView(w).passo,storyView(w).premioDisponivel],[false,'ativo',0,false])
assert.equal(STORY.prologo.length,4);assert.equal(STORY.capitulos.length,6)
assert.deepEqual(STORY.livro.map(c=>c.numero),['I','II','III','IV','V','VI'])
assert.equal(new Set(STORY.passos.map(p=>p.id)).size,STORY.passos.length)
assert.ok(STORY.passos.length<17,'o roteiro antigo tinha 17 etapas')
// Um narrador só, com as seis expressões previstas e nenhum nome antigo nos textos.
const falas=[...STORY.abertura,...STORY.passos,...STORY.dicas,...Object.values(STORY.apoio),...STORY.capitulos.flatMap(c=>[c.abertura,c.conclusao,...c.objetivos.map(o=>({rosto:o.rosto,texto:o.fala}))]),...Object.values(STORY.expansoes)]
for(const x of falas){assert.ok(STORY.conselheiro.rostos.includes(x.rosto),x.texto);assert.equal(x.quem,undefined)}
assert.deepEqual(STORY.conselheiro.rostos.filter(r=>!falas.some(f=>f.rosto===r)),[],'expressão sem uso')
assert.ok(!/Helena|Edmund|Varrick/.test(JSON.stringify([STORY,AJUDA])))
for(const p of STORY.passos){
  assert.ok(STORY.livro.some(c=>c.id===p.cap)&&p.objetivo&&p.evento&&Array.isArray(p.req),p.id)
  assert.ok(p.req.every(r=>STORY.passos.findIndex(q=>q.id===r)<STORY.passos.indexOf(p)),'dependência fora de ordem em '+p.id)
}
assert.ok(STORY.dicas.every(d=>STORY_DICA[d.id]&&ajudaTema(d.ajuda)&&d.acao))
// Frases curtas: cabem no cartão do guia sem rolagem.
for(const x of falas)assert.ok(x.texto.length<=150,x.texto.length+' letras: '+x.texto)
const palavras=STORY.prologo.map(c=>c.titulo+' '+c.texto).join(' ').split(/\s+/).length
assert.ok(palavras>=60&&palavras<=130,'história com '+palavras+' palavras')
const antes=JSON.stringify(w);storyView(w);storySituacao(w);storyLivro(w);storyDiagnostico(w);jornadaView(w);assert.equal(JSON.stringify(w),antes,'leituras não mudam o estado')
assert.equal(cmd(w,'story',{op:'premio'}).error,'REQUIREMENT')
assert.equal(cmd(w,'story',{op:'visto',id:'serraria'}).error,'INVALID')
assert.equal(cmd(w,'story',{op:'capitulo',id:'cap1'}).error,'REQUIREMENT')
assert.equal(cmd(w,'story',{op:'outra'}).error,'INVALID')
assert.throws(()=>act(w.bots[0],'story',{op:'pular'},w))

// Quem só segue o guia: cada situação aponta uma ação que existe e funciona, sem conhecimento de fora.
const lote=(w,i)=>w.layout&&!w.levels[i]?suggestParcel(w,i):undefined
function seguir(w,q,conta){
  const [alvo,arg]=q.alvo.split(':'),ate=t=>{conta.espera+=Math.max(0,t-w.t);simulate(w,Math.max(w.t+1,t));assert.ok(valid(w))}
  assert.ok(!q.bloqueio,'bloqueio em '+q.passo+': '+q.bloqueio);conta.toques++
  if(q.estado==='espera'||alvo==='fila'){assert.ok(q.fim>=w.t,q.passo+' espera sem fim');return ate(q.fim)}
  if(alvo==='registro')return ok(w,'perfil',REGISTRO)
  if(alvo==='gratis'){ok(w,'finish',{i:+arg});return ate(w.t)}
  if(alvo==='recolher')return ok(w,'collect',{i:+arg})
  if(alvo==='missao')return ok(w,'reward',{todas:true})
  if(alvo==='mochila'){const id=['wood500','wood100','food500','food100','supplies'].find(id=>itemCount(w,id)&&(id==='supplies'||id.startsWith(q.falta[0]?'wood':'food')));return ok(w,'useItem',{item:id,n:1})}
  if(alvo==='socorro')return ok(w,'aid')
  if(alvo==='treinar')return ok(w,'train',{i:0,n:Math.max(1,w.trained<10?10-w.trained:10-w.army[0])})
  if(alvo==='marcha')return ok(w,'march',{p:arg.split(',').map(Number),a:[w.army[0],0,0,0],action:q.passo==='acampamento'?'attack':'gather'})
  if(alvo==='cerimonia')return historia(w,'premio')
  if(q.tipo==='ver')return historia(w,'visto',q.passo)
  if(alvo==='lote')return ok(w,'build',{i:+arg,lot:lote(w,+arg)})
  assert.fail('alvo desconhecido '+q.alvo)
}
function percorrer(w,entre=()=>{}){
  const conta={toques:0,espera:0,ordem:[]}
  for(let q=storySituacao(w);q;q=storySituacao(w)){
    if(!conta.ordem.includes(q.passo))conta.ordem.push(q.passo)
    assert.ok(q.texto&&q.objetivo&&q.alvo&&!/[{}|]/.test(q.texto),'texto incompleto em '+q.passo)
    assert.ok(conta.toques<120,'laço em '+q.passo+' '+q.estado+' '+q.alvo+' '+w.r)
    const estado=JSON.stringify(w);seguir(w,q,conta);assert.notEqual(JSON.stringify(w),estado,'nada mudou em '+q.passo)
    entre(w,conta)
  }
  return conta
}
historia(w,'prologo')
const bolsa=()=>JSON.stringify([w.r,w.boost,w.inventory])
let bolsaAntes=''
const conta={toques:0,espera:0,ordem:[]}
for(let q=storySituacao(w);q.tipo!=='cerimonia';q=storySituacao(w)){if(!conta.ordem.includes(q.passo))conta.ordem.push(q.passo);assert.ok(conta.toques<80,'laço em '+q.passo);seguir(w,q,conta)}
assert.deepEqual(conta.ordem,STORY.passos.slice(0,-1).map(p=>p.id),'ordem do roteiro')
assert.ok(conta.espera<=180000,'espera total de '+conta.espera/1000+' s')
assert.ok(conta.toques<=45,conta.toques+' ações')
assert.ok(storyView(w).premioDisponivel)
assert.equal(storyView(w).tutorial,'ativo')
// O prêmio do tutorial é o pacote de boas-vindas, entregue pelo correio (0.62.0).
assert.deepEqual(storyView(w).premio,{itens:{...RULES.boasVindas}})
bolsaAntes=bolsa()
historia(w,'premio')
assert.equal(bolsa(),bolsaAntes,'nada é creditado direto')
assert.equal(vipView(w).nivel,1);assert.equal(postView(w).pendentes,1);assert.equal(w.post.find(m=>m.id==='boasvindas').de,'Sir Aldric')
assert.equal(storyView(w).tutorial,'concluido');assert.equal(storyView(w).premioDisponivel,false);assert.equal(storySituacao(w),null)
assert.equal(cmd(w,'story',{op:'premio'}).error,'REQUIREMENT')
historia(w,'retomar');historia(w,'pular')
assert.equal(storyView(w).tutorial,'concluido')
// Nas crônicas, pular só desliga a orientação; retomar a devolve no mesmo ponto.
assert.equal(storyLicao(w),null);historia(w,'retomar');assert.ok(storyLicao(w));assert.ok(valid(w))
console.log('tutorial: '+conta.ordem.length+' passos, '+conta.toques+' ações, '+conta.espera/1000+' s de espera')

// Ordens diferentes: o jogador gasta, treina e constrói o que quiser no meio; o guia sempre acha o caminho de volta.
{
  let semente=7;const sorte=n=>(semente=(semente*1103515245+12345)&0x7fffffff)%n
  const livres=[w=>{const i=[1,5,2,16,12,0,17,18][sorte(8)];act(w,'build',{i,lot:lote(w,i)})},w=>act(w,'train',{i:0,n:1+sorte(12)}),w=>act(w,'collect',{}),w=>act(w,'reward',{}),w=>simulate(w,w.t+1000*sorte(90)),
    w=>act(w,'march',{p:first,a:[w.army[0],0,0,0],action:'attack'}),w=>act(w,'march',{p:storyColeta(w),a:[Math.min(3,w.army[0]),0,0,0],action:'gather'}),w=>act(w,'boost',{i:w.jobs[0]?.id}),w=>act(w,'cancel',{i:w.jobs.find(j=>j.kind==='build')?.id})]
  let pior={espera:0,toques:0}
  for(let k=0;k<60;k++){
    const x=pioneerWorld(T0+k*7919);ensureLayout(x)
    const c=percorrer(x,x=>{for(let n=sorte(3);n>0;n--){const copia=structuredClone(x);try{livres[sorte(livres.length)](x)}catch{for(const p of Object.keys(x))delete x[p];Object.assign(x,copia)}}assert.ok(valid(x))})
    assert.equal(x.story.tutorial,'concluido');assert.equal(x.post.filter(m=>m.id==='boasvindas').length,1)
    if(c.espera>pior.espera)pior=c
  }
  assert.ok(pior.espera<=1200000,'pior espera '+pior.espera/1000+' s')
  console.log('60 ordens diferentes: pior espera '+Math.round(pior.espera/1000)+' s')
}

// O texto acompanha o estado real
{
  const x=pioneerWorld(T0);ok(x,'perfil',REGISTRO);ate2(x)
  assert.equal(storySituacao(x).alvo,'lote:1');ok(x,'build',{i:1})
  const q=storySituacao(x);assert.equal(q.estado,'andamento');assert.match(q.alvo,/^gratis:/);assert.match(q.texto,/GRÁTIS/)
  ok(x,'finish',{i:x.jobs[0].id});assert.equal(cmd(x,'finish',{i:1}).error,'REQUIREMENT','segundo toque não conclui de novo')
  simulate(x,x.t);assert.equal(passoId(x),'madeira')
  Object.assign(x,{levels:x.levels.map((l,i)=>[1,2,5,12,16].includes(i)?1:i===0?2:l),taken:true,reward:3,r:[500,500,0,0]});storySync(x)
  assert.equal(passoId(x),'treinar');ok(x,'train',{i:0,n:10})
  const t=storySituacao(x);assert.equal(t.estado,'andamento');assert.doesNotMatch(t.texto,/Treine/,'treino já começou')
  simulate(x,x.jobs[0].end);ok(x,'march',{p:storyColeta(x),a:[10,0,0,0],action:'gather'})
  assert.equal(storySituacao(x).objetivo,'Acompanhe a marcha');simulate(x,x.jobs[0].end+1)
  // 0.65: a tropa permanece no bosque antes de voltar, inclusive depois de fechar e reabrir
  assert.equal(x.jobs[0].kind,'hold');assert.equal(storySituacao(x).objetivo,'Acompanhe a coleta');assert.ok(x.jobs[0].end-x.jobs[0].start<=RULES.coleta.inicio[0].maximo*1000)
  {const y=structuredClone(x);simulate(y,y.t+3600000);assert.equal(passoId(y),'acampamento','ficar fora não trava o tutorial')}
  simulate(x,x.jobs[0].end+1);assert.equal(storySituacao(x).objetivo,'Aguarde o retorno')
  x.r=[0,0,0,0];simulate(x,x.jobs[0].end);assert.equal(passoId(x),'acampamento')
  x.army=[4,0,0,0];x.r=[900,900,0,0];const f=storySituacao(x);assert.equal(f.alvo,'treinar');assert.equal(f.objetivo,'Treine mais soldados')
  const d=storyDiagnostico(x);assert.equal(d.passo,'acampamento');assert.equal(d.dependencias.length,STORY.passos.length);assert.ok(!JSON.stringify(d).includes('Isaura'),'diagnóstico sem dado pessoal')
}
// Interromper e voltar mais tarde: obra terminada na ausência é reconhecida, sem repetir passo
{
  const x=pioneerWorld(T0);ok(x,'perfil',REGISTRO);ate2(x);ok(x,'build',{i:1})
  const volta=structuredClone(JSON.parse(JSON.stringify(x)));simulate(volta,volta.t+3*3600000);assert.ok(valid(volta))
  assert.equal(passoId(volta),'madeira');assert.equal(storySituacao(volta).estado,'pronto')
  const r=resumoAusencia(x,volta);assert.deepEqual(r.obras,[{i:1,nivel:1}]);assert.ok(r.producao[0]>0&&!r.vazio)
  assert.equal(resumoAusencia(x,{...volta,t:x.t+60000}),null,'ausência curta não abre resumo')
}
// Sem madeira nenhuma e sem recompensa: ainda há saída, com hora marcada
{
  const x=pioneerWorld(T0);ok(x,'perfil',REGISTRO)
  Object.assign(x,{levels:x.levels.map((l,i)=>[1,5,16].includes(i)?1:l),taken:true,reward:4,r:[0,0,0,0],inventory:{},aid:x.t+9e9});x.stock=x.stock.map(()=>0);x.held=x.held.map(()=>0);storySync(x)
  const q=storySituacao(x);assert.equal(q.passo,'muralha');assert.equal(q.estado,'falta');assert.ok(q.fim>x.t,'mostra quando haverá recurso')
}

// Dicas: opcionais e desligáveis
{
  const x=structuredClone(w);assert.ok(storyView(x).dica);historia(x,'dicas');assert.equal(storyView(x).dica,null);assert.equal(storyView(x).dicas,false);assert.ok(valid(x))
  historia(x,'dicas');assert.ok(storyView(x).dica);const id=storyView(x).dica;historia(x,'visto',id);assert.notEqual(storyView(x).dica,id)
}

// Demolir depois não desfaz o passo
w.levels[1]=0;assert.equal(storyView(w).passo,-1);w.levels[1]=1

// Capítulos: um de cada vez, um prêmio só. Com o roteiro encerrado, a crônica guia pelo primeiro objetivo que falta.
assert.equal(w.levels[0],2);assert.equal(storyLicao(w).passo,'cap1:0');assert.equal(storyLicao(w).capitulo.numero,'VII');assert.equal(storyGuia(w).passo,'cap1:0')
assert.equal(cmd(w,'story',{op:'capitulo',id:'cap1'}).error,'REQUIREMENT')
w.levels[3]=w.levels[4]=1;w.levels[0]=3;w.levels[1]=2;delete w.layout;delete w.cityLayoutRevision;ensureLayout(w);assert.equal(storyLicao(w).alvo,'cronica')
assert.ok(storyView(w).capitulos[0].completo&&storyView(w).capitulos[0].liberado)
assert.equal(storyView(w).capitulos[1].liberado,false)
const r0=w.r.slice()
historia(w,'capitulo','cap1')
assert.deepEqual(w.r,r0.map((v,k)=>v+RULES.historia.capitulos[0].recursos[k]))
assert.equal(cmd(w,'story',{op:'capitulo',id:'cap1'}).error,'REQUIREMENT')
assert.ok(storyView(w).capitulos[1].liberado)
assert.equal(cmd(w,'story',{op:'capitulo',id:'cap2'}).error,'REQUIREMENT')
// Os objetivos dos capítulos são alcançáveis com as mecânicas existentes
{
  const s=structuredClone(w)
  s.levels=names.map((_,i)=>[0,1,2,3,4,5,8,9,12,13,14,16].includes(i)?8:0)
  s.trained=500;s.won=true;s.region.dispatches=5;s.tech[0]=1;s.levels[0]=10;s.levels[17]=1;delete s.layout;delete s.cityLayoutRevision;ensureLayout(s);for(const i of [17,14]){const l=CITY_LOTS.find(l=>l.regiao===2&&l.uso===lotUse(i)&&lotOwner(s,l.id)<0);if(l)s.layout[i]=l.id};cacaAbre(s).abates={lobo:1}
  for(const c of STORY.capitulos.slice(1))historia(s,'capitulo',c.id)
  assert.ok(storyView(s).capitulos.every(c=>c.resgatado&&c.completo))
  assert.ok(valid(s))
}

// Retomado depois de pular: se o último objetivo se cumpre na chegada da marcha, o tutorial encerra na hora, sem outro
// comando e sem segundo pacote. Antes ficava ativo e sem orientação.
{
  const x=pioneerWorld(T0);ok(x,'perfil',REGISTRO);ate2(x);historia(x,'pular');historia(x,'retomar')
  const cartas=x.post.filter(m=>m.id==='boasvindas').length
  Object.assign(x,{levels:x.levels.map((l,i)=>[1,2,5,12,16].includes(i)?1:i===0?2:l),reward:3,trained:30,army:[60,0,0,0],r:[500,500,500,0]});storySync(x);storyMark(x,'marcha')
  assert.equal(passoId(x),'acampamento');ok(x,'march',{p:first,a:[60,0,0,0],action:'attack'})
  assert.equal(x.story.tutorial,'ativo');simulate(x,x.jobs[0].end)
  assert.ok(x.story.feitos.includes('acampamento'));assert.equal(x.story.tutorial,'concluido');assert.equal(storySituacao(x),null)
  assert.equal(x.post.filter(m=>m.id==='boasvindas').length,cartas);assert.ok(valid(x))
}
// Pular e retomar
{
  const n=pioneerWorld(T0)
  historia(n,'pular');assert.equal(storyView(n).tutorial,'pulado')
  historia(n,'retomar');assert.equal(storyView(n).tutorial,'ativo')
  assert.equal(storyView(n).passo,0)
  assert.equal(n.post.filter(m=>m.id==='boasvindas').length,1)
}

// Recibo repetido não paga duas vezes
{
  const s=structuredClone(w);s.levels[12]=3;s.levels[9]=1;s.levels[0]=4;delete s.layout;delete s.cityLayoutRevision;ensureLayout(s)
  const c={commandId:'rep',worldId:'vale-01',expectedVersion:s.v,type:'story',payload:{op:'capitulo',id:'cap2'}}
  const r=decide(s,c,null);assert.equal(r.error,undefined)
  const r2=s.r.slice();assert.equal(decide(s,c,r),r);assert.deepEqual(s.r,r2)
}

// Migração: partida antiga com progresso e partida antiga intocada
const bruto=JSON.parse(zlib.gunzipSync(fs.readFileSync('ferramentas/fixtures/save-060.json.gz')).toString())
assert.equal(bruto.story,undefined)
const m=migrate(structuredClone(bruto))
assert.ok(valid(m))
assert.deepEqual([m.story.prologo,m.story.tutorial,m.story.premio],[true,'pulado',true])
assert.deepEqual([m.levels,m.r,m.army],[bruto.levels,bruto.r,bruto.army])
assert.deepEqual(migrate(structuredClone(m)),m)
assert.equal(storyView(m).premioDisponivel,false)
assert.equal(cmd(m,'story',{op:'premio'}).error,'REQUIREMENT')
assert.ok(m.bots.every(b=>b.story===undefined))
const virgem=pioneerWorld(T0);delete virgem.story;delete virgem.perfil
assert.deepEqual([migrate(virgem).story,virgem.perfil],[storyNew(),perfilNew()])
// Roteiro da 0.62.0: quem já tinha terminado os passos continua com o prêmio; quem estava no meio não recomeça.
{
  const antigo=(feitos,extra={})=>{const x=pioneerWorld(T0);x.story={prologo:true,tutorial:'ativo',feitos,premio:false,capitulos:[]};delete x.perfil;return Object.assign(x,extra)}
  const pronto=migrate(antigo(STORY_ANTIGOS.slice(),{levels:pioneerWorld(T0).levels.map((l,i)=>[1,2,5,12,16].includes(i)?1:i===0?2:l),taken:true,reward:6,trained:10}))
  pronto.region.dispatches=1;assert.ok(valid(pronto));assert.equal(storyView(pronto).passo,-1);assert.ok(storyView(pronto).premioDisponivel)
  const meio=migrate(antigo(['castelo','recursos','serraria'],{levels:pioneerWorld(T0).levels.map((l,i)=>i===1?1:l)}))
  assert.ok(valid(meio));assert.equal(passoId(meio),'madeira','não volta ao registro nem ao castelo');assert.equal(meio.perfil.registrado,false)
  assert.deepEqual(migrate(structuredClone(meio)),meio)
}

// Saves reais gravados pela 0.62.0: um no meio do tutorial, outro com ele encerrado e presente por resgatar
{
  const ler=n=>JSON.parse(zlib.gunzipSync(fs.readFileSync('ferramentas/fixtures/'+n+'.json.gz')).toString())
  const bruto=ler('save-062'),m=migrate(structuredClone(bruto));assert.ok(valid(m));assert.equal(passoId(m),'muralha');assert.ok(m.story.prologo)
  assert.deepEqual([m.r,m.levels,m.reward],[bruto.r,bruto.levels,bruto.reward]);const c=percorrer(m);assert.ok(!c.ordem.includes('identidade'));assert.equal(m.story.tutorial,'concluido');assert.equal(m.perfil.registrado,false)
  const cheia=ler('save-062-cheia'),n=migrate(structuredClone(cheia));assert.ok(valid(n))
  assert.deepEqual([n.vip.pontos,vipView(n).nivel,vipView(n).ativo,n.vip.pacote,n.story.capitulos,n.story.tutorial,n.story.premio],[cheia.vip.pontos,1,true,true,cheia.story.capitulos,'pulado',true])
  assert.equal(postView(n).pendentes,cheia.post.filter(m=>!m.resgatado&&Object.keys(m.itens).length).length);assert.ok(n.post.every(m=>!/Helena/.test(m.de)))
}
// Campanha clássica
const classica=migrate(newWorld(T0))
assert.ok(valid(classica))
assert.deepEqual([classica.story.prologo,classica.story.tutorial,classica.story.premio],[true,'pulado',true])

// Registro corrompido: recupera sem reabrir prêmios
{
  const s=structuredClone(w);s.story={tutorial:'x'}
  assert.equal(valid(s),false)
  const f=repairSave(s);assert.ok(f)
  assert.equal(f.world.story.premio,true)
  assert.equal(f.world.story.capitulos.length,6);assert.deepEqual(f.world.story.regioes,[2,3])
  assert.deepEqual(repairSave(s,w).world.story,w.story)
}
console.log('ok story')
}

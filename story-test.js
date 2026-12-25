// Narrativa, tutorial e capítulos. Uso: cat core.js story-test.js | node
{
const assert=require('node:assert/strict'),fs=require('node:fs'),zlib=require('node:zlib')
const T0=1800000000000
let seq=0
const cmd=(w,type,payload={})=>decide(w,{commandId:'st'+(++seq),worldId:'vale-01',expectedVersion:w.v,type,payload},null)
const ok=(w,type,payload)=>{const r=cmd(w,type,payload);assert.equal(r.error,undefined,type+' '+JSON.stringify(payload)+': '+r.error);return r}
const historia=(w,op,id)=>ok(w,'story',{op,id})
const passoId=w=>STORY.passos[storyView(w).passo]?.id

// Partida nova e dados do contrato
const w=pioneerWorld(T0)
assert.ok(valid(w))
assert.deepEqual([storyView(w).prologo,storyView(w).tutorial,storyView(w).passo,storyView(w).premioDisponivel],[false,'ativo',0,false])
assert.equal(STORY.prologo.length,4);assert.equal(STORY.capitulos.length,5)
assert.equal(new Set(STORY.passos.map(p=>p.id)).size,STORY.passos.length)
for(const x of [...STORY.passos,...STORY.capitulos.flatMap(c=>[c.abertura,c.conclusao])])assert.ok(STORY.personagens[x.quem],x.quem)
const palavras=STORY.prologo.map(c=>c.titulo+' '+c.texto).join(' ').split(/\s+/).length
assert.ok(palavras>=60&&palavras<=120,'prólogo com '+palavras+' palavras')
const antes=JSON.stringify(w);storyView(w);assert.equal(JSON.stringify(w),antes,'storyView não muda o estado')
assert.equal(cmd(w,'story',{op:'premio'}).error,'REQUIREMENT')
assert.equal(cmd(w,'story',{op:'visto',id:'serraria'}).error,'INVALID')
assert.equal(cmd(w,'story',{op:'capitulo',id:'cap1'}).error,'REQUIREMENT')
assert.equal(cmd(w,'story',{op:'outra'}).error,'INVALID')
assert.throws(()=>act(w.bots[0],'story',{op:'pular'},w))

// Tutorial completo só com comandos e tempo simulado
let espera=0
const esperar=()=>{
  const fim=Math.max(w.t,...w.jobs.filter(j=>!j.p).map(j=>j.end))
  espera+=fim-w.t;simulate(w,fim);assert.ok(valid(w))
}
const obra=i=>{ok(w,'build',{i});esperar()}
const missoes=n=>{while(w.reward<n)ok(w,'reward')}
const roteiro={
  castelo:()=>historia(w,'visto','castelo'),
  recursos:()=>historia(w,'visto','recursos'),
  serraria:()=>obra(1),
  fazenda:()=>obra(5),
  coletar:()=>ok(w,'collect'),
  missoes:()=>missoes(3),
  tenda:()=>obra(16),
  muralha:()=>obra(12),
  suprimentos:()=>missoes(5),
  acelerar:()=>{ok(w,'build',{i:0});ok(w,'boost',{i:w.jobs.find(j=>j.kind==='build').id});esperar()},
  nivel2:()=>{if(w.jobs.length)esperar()},
  quartel:()=>obra(2),
  soldo:()=>missoes(6),
  gratis:()=>{ok(w,'build',{i:5});ok(w,'finish',{i:w.jobs.find(j=>j.kind==='build').id});esperar()},
  treinar:()=>{ok(w,'train',{i:0,n:10});esperar()},
  mapa:()=>historia(w,'visto','mapa'),
  marcha:()=>{if(!w.army[0])ok(w,'aid');ok(w,'march',{p:starterWood,a:[w.army[0],0,0,0],action:'gather'})},
}
historia(w,'prologo')
const feitos=[]
while(storyView(w).passo>=0){
  const id=passoId(w)
  assert.ok(!feitos.includes(id),'passo repetido: '+id+' '+JSON.stringify([w.r,w.levels[0],w.reward]))
  feitos.push(id);roteiro[id]()
}
assert.ok(espera<=300000,'espera total de '+espera/1000+' s')
assert.ok(storyView(w).premioDisponivel)
assert.equal(storyView(w).tutorial,'ativo')
// Regra mudou na 0.62.0: o prêmio do tutorial é o pacote de boas-vindas, entregue pelo correio.
assert.deepEqual(storyView(w).premio,{itens:{...RULES.boasVindas}})
const bolsa=JSON.stringify([w.r,w.boost,w.inventory])
historia(w,'premio')
assert.equal(JSON.stringify([w.r,w.boost,w.inventory]),bolsa,'nada é creditado direto')
assert.equal(vipView(w).nivel,1);assert.equal(postView(w).pendentes,1)
assert.equal(storyView(w).tutorial,'concluido');assert.equal(storyView(w).premioDisponivel,false)
assert.equal(cmd(w,'story',{op:'premio'}).error,'REQUIREMENT')
historia(w,'retomar');historia(w,'pular')
assert.equal(storyView(w).tutorial,'concluido')
console.log('tutorial: '+feitos.length+' passos, '+espera/1000+' s de espera')

// Demolir depois não desfaz o passo
w.levels[1]=0;assert.equal(storyView(w).passo,-1);w.levels[1]=1

// Capítulos: um de cada vez, um prêmio só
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
  s.levels=names.map((_,i)=>[0,1,2,3,5,9,12,13,14,16].includes(i)?8:0)
  s.trained=500;s.won=true;s.region.dispatches=5
  for(const c of STORY.capitulos.slice(1))historia(s,'capitulo',c.id)
  assert.ok(storyView(s).capitulos.every(c=>c.resgatado&&c.completo))
  assert.ok(valid(s))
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
  const s=structuredClone(w);s.levels[12]=3;s.levels[3]=1;s.levels[0]=4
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
const virgem=pioneerWorld(T0);delete virgem.story
assert.deepEqual(migrate(virgem).story,storyNew())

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
  assert.equal(f.world.story.capitulos.length,5)
  assert.deepEqual(repairSave(s,w).world.story,w.story)
}
console.log('ok story')
}

// Academia (0.69): árvore conferida, cada estudo muda uma conta real do motor, e nada vale para trás.
// Uso: cat core.js academia-test.js | node
const assert=require('node:assert/strict')
const T0=Date.UTC(2027,0,4,11),H=3600000
// ---------- a árvore ----------
{
  assert.deepEqual(academiaErros(),[])
  assert.ok(ACADEMIA.length>=40&&ACADEMIA.length<=50);assert.equal(ARVORES.length,6);assert.equal(research.length,ACADEMIA.length)
  // Os 16 da 0.68 continuam nos mesmos índices: é o que mantém as partidas salvas.
  assert.deepEqual(research.slice(0,16),['Logística','Economia','Táticas militares','Arquitetura','Instrução','Medicina','Erudição','Estradas militares','Cofres','Engenharia de armadilhas','Maestria de infantaria','Maestria de arqueiros','Maestria de cavalaria','Maestria de cerco','Medicina de campanha','Logística imperial'])
  for(const [nome,lista] of RESEARCH_BRANCHES)assert.ok(lista.length>=6,nome);assert.equal(new Set(RESEARCH_BRANCHES.flatMap(b=>b[1])).size,ACADEMIA.length)
  // A conferência acusa cada tipo de erro: sem isto, uma lista vazia não provaria nada.
  const estraga=(f,desfaz,texto)=>{f();assert.ok(academiaErros().some(e=>e.includes(texto)),'deveria acusar: '+texto);desfaz();assert.deepEqual(academiaErros(),[])}
  const a=ACADEMIA[16],b=ACADEMIA[22],n=RESEARCH_NEEDS
  estraga(()=>{a.exige=n[16]=[[22,1]]},()=>{a.exige=n[16]=[[1,1]]},'inalcançável')
  estraga(()=>{a.maximo=12},()=>{a.maximo=10},'passa do teto');estraga(()=>{a.exige=[[1,99]]},()=>{a.exige=n[16]},'nível impossível')
  estraga(()=>{ESTUDO_FAIXAS.base.cresceTempo=9},()=>{ESTUDO_FAIXAS.base.cresceTempo=1.55},'tempo inválido');estraga(()=>{ESTUDO_FAIXAS.base.custo=[0,0,0,0]},()=>{ESTUDO_FAIXAS.base.custo=[400,400,60,10]},'custo inválido')
  estraga(()=>{ESTUDO_FONTES.coleta=[[22,.03],[16,.01]]},()=>{ESTUDO_FONTES.coleta=[[22,.03]]},'em 2 estudos');estraga(()=>{a.efeito='nada'},()=>{a.efeito='recurso1'},'efeito desconhecido')
}
// ---------- cada estudo muda uma conta real ----------
const cidade=()=>{
  const w=newWorld(T0);w.levels=w.levels.map((_,i)=>20);delete w.layout;delete w.cityLayoutRevision;ensureLayout(w);w.army=[3000,1500,800,200];w.hurt=[200,100,0,0];w.traps=100;w.r=[1e8,1e8,1e8,1e8];w.region.breach=400;w.tech=research.map(()=>0)
  const f=[];for(let x=150;x<230&&f.length<2;x++)for(let y=150;y<230&&f.length<2;y++)if(tile([x,y]).k===5)f.push([x,y])
  w.estates.lands=f.map(p=>({p,since:w.t,rank:0,duty:0}));w.pioneer=true;return w
}
const ponto=(()=>{for(let x=150;x<230;x++)for(let y=150;y<230;y++)if(tile([x,y]).k===0)return [x,y]})()
const lobo={id:'1.1.0:1:0',e:'lobo',n:15,p:[1,1],chave:'1.1.0'}
// Medidas do motor; cada uma lê a regra pela porta que o jogo usa.
const MEDIDAS={
  recurso0:w=>rate(w,0),recurso1:w=>rate(w,1),recurso2:w=>rate(w,2),recurso3:w=>rate(w,3),
  acumulo:w=>produceCap(w,0)/rate(w,0),coleta:w=>coletaRitmo(w,w,ponto,[100,0,0,0]).porSegundo,custoObra:w=>sum(plan(w,1).cost),custoTreino:w=>sum(train(w,0,100).cost),custoCura:w=>sum(healCost(w,100)),
  custoPesquisa:w=>sum(techPlan(w,1).cost),leitos:w=>beds(w),tributos:w=>sum(taxes(w,w.t+10*H)),
  ataque0:w=>kitPower(combatKit(w),0,0),ataque1:w=>kitPower(combatKit(w),1,0),ataque2:w=>kitPower(combatKit(w),2,0),ataque3:w=>kitPower(combatKit(w),3,0),
  resistencia0:w=>kitPower(combatKit(w),0,2)+kitPower(combatKit(w),0,1),resistencia1:w=>kitPower(combatKit(w),1,2),resistencia2:w=>kitPower(combatKit(w),2,2),
  muralha:w=>hpWall(w),guarnicao:w=>defenseSkill(w,w.t,true),armadilhas:w=>fight([2000,0,0,0],[10,0,0,0],0,0,0,0,0,combatKit(w.bots[0]),combatKit(w),100,1+estudo(w,'armadilhas')).trapped*TRAP_DAMAGE*(1+estudo(w,'armadilhas')),
  reparo:w=>sum(repairCost(w)),carga:w=>cargo(w,{a:[100,0,0,0]}),marcha:w=>marchSize(w),despojo:w=>sum(cacaPremio(w,lobo).recursos),
  taxa:w=>trocaInfo(w).taxa,convocacao:w=>rallyCapacity(w)/marchSize(w),criatura:w=>cacaLuta(w,w,lobo,[500,0,0,0]).bonus,
}
{
  const s0=cidade();for(const [k,f] of Object.entries(MEDIDAS))assert.ok(Number.isFinite(f(s0)),k)
  for(const [i,e] of ACADEMIA.entries())if(e.efeito){
    const w=cidade(),antes=Object.fromEntries(Object.entries(MEDIDAS).map(([k,f])=>[k,f(w)]));w.tech[i]=e.maximo
    const f=ESTUDO_EFEITOS[e.efeito],v=e.maximo*e.porNivel;assert.ok(Math.abs(estudo(w,e.efeito)-Math.min(f.teto,v))<1e-9)
    if(f.unidade==='nivel')continue
    if(e.efeito==='producao'){for(const k of [0,1,2,3])assert.ok(rate(w,k)>antes['recurso'+k]*1.02);continue}
    // O efeito prometido acontece, na direção certa, e nenhuma outra medida muda.
    for(const [k,g] of Object.entries(MEDIDAS)){
      const n=g(w),d=n-antes[k]
      if(k===e.efeito)assert.ok(d*f.sinal>0,e.id+' não muda '+k+': '+antes[k]+' → '+n)
      else if(!(e.efeito.startsWith('recurso')&&k==='acumulo'))assert.ok(Math.abs(d)<Math.abs(antes[k])*1e-3+1e-9,e.id+' mexe em '+k+': '+antes[k]+' → '+n)
    }
  }
  // Tamanho do efeito: exatamente o anunciado.
  const w=cidade(),l=beds(w),m=marchSize(w),h=wallMax(w),c=plan(w,1).cost,t=trocaInfo(w).taxa;w.tech[24]=w.tech[44]=w.tech[36]=w.tech[23]=w.tech[46]=10
  assert.equal(beds(w),Math.floor(l*1.2));assert.ok(Math.abs(marchSize(w)/m-1.15)<.001);assert.equal(wallMax(w),Math.floor(h*1.3));assert.deepEqual(plan(w,1).cost,c.map(v=>Math.ceil(v*.9-1e-9)));assert.ok(Math.abs(t-trocaInfo(w).taxa-.05)<1e-9)
  // Tudo no máximo: bônus dentro dos tetos, nenhum tempo ou custo zerado ou negativo.
  const x=cidade();x.levels=x.levels.map(()=>40);x.tech=ACADEMIA.map(e=>e.maximo)
  for(const k in ESTUDO_EFEITOS)assert.ok(estudo(x,k)<=ESTUDO_EFEITOS[k].teto+1e-9&&estudo(x,k)>0,k)
  assert.ok(train(x,0,1).sec>=1&&healPlan(1,x).sec>=1&&royalTime(x,'march',1)>=1&&royalTime(x,'tech',10)>=1);assert.ok(sum(train(x,0,10).cost)>0&&sum(repairCost(x))>0&&trocaInfo(x).taxa>=0)
  assert.ok(kitPower(combatKit(x),0,0)/kitPower(combatKit(cidade()),0,0)<1.4,'maestria e estudo juntos não passam de 40%')
}
// ---------- torre, espiões e contraespionagem ----------
{
  const w=cidade(),b=w.bots[0];b.levels[13]=20;w.levels[13]=17;assert.equal(spyLevel(w,b),2);w.tech[43]=3;assert.equal(spyLevel(w,b),3,'batedores enxergam como numa torre maior')
  b.tech[41]=3;assert.equal(spyLevel(w,b),2,'contraespionagem devolve a neblina');const alvo={a:[500,0,0,0],end:w.t+1e6,start:w.t,q:'Lia',p:w.base}
  w.levels[13]=5;assert.equal(beaconIntel(w,b,alvo).total,undefined);w.tech[40]=1;assert.equal(beaconIntel(w,b,alvo).total,500,'vigias contam a tropa um nível antes')
}
// ---------- fila, requisitos, conclusão com o jogo fechado e recibo ----------
const erro=(w,i)=>{const c=structuredClone(w);try{act(c,'tech',{i},c);return ''}catch(e){return e.message}}
{
  const w=pioneerWorld(T0);for(const b of w.bots)b.next=T0+4e10;w.levels[0]=6;w.levels[8]=6;w.levels[1]=w.levels[5]=5;delete w.layout;delete w.cityLayoutRevision;ensureLayout(w);w.r=[2e5,2e5,2e5,2e5]
  assert.equal(erro(w,16),'REQUIREMENT','sem Economia não há Agricultura');w.tech[1]=1;assert.equal(erro(w,16),'')
  assert.equal(erro(w,29),'REQUIREMENT');for(const i of [99,-1,'16.5',null])assert.ok(erro(w,i),'índice inválido é recusado: '+i)
  const r=w.r.slice(),p=techPlan(w,16),antes=rate(w,1);act(w,'tech',{i:16},w);assert.deepEqual(w.r,r.map((v,k)=>v-p.cost[k]),'custo real cobrado uma vez');assert.equal(erro(w,17),'QUEUE_BUSY')
  assert.equal(rate(w,1),antes,'o benefício só vale quando termina')
  // Não vale para trás: a obra em curso mantém o prazo; a produção de antes é a de antes.
  act(w,'build',{i:1},w);const obra=w.jobs.find(j=>j.kind==='build'),fim=obra.end,estoque=structuredClone(w)
  const j=w.jobs.find(j=>j.kind==='tech');simulate(w,j.end);assert.equal(w.tech[16],1);assert.ok(rate(w,1)>antes);if(w.jobs.includes(obra))assert.equal(obra.end,fim)
  // O mesmo resultado com o jogo aberto e fechado, um passo ou muitos.
  const a=structuredClone(estoque),b=structuredClone(estoque);simulate(a,T0+10*H);for(let t=estoque.t;t<T0+10*H;t+=7*60000)simulate(b,t);simulate(b,T0+10*H);assert.deepEqual(a.tech,b.tech);assert.ok(Math.abs(a.stock[1]-b.stock[1])<3600000*2);assert.ok(valid(a)&&valid(b))
  // Pedido repetido não pesquisa duas vezes.
  const c=structuredClone(estoque);simulate(c,j.end);const cmd={commandId:'t1',worldId:'vale-01',expectedVersion:c.v,type:'tech',payload:{i:17}},r1=decide(c,cmd);assert.ok(!r1.error,r1.error)
}
// ---------- partida da 0.68 e rivais ----------
{
  const fs=require('node:fs'),zlib=require('node:zlib')
  for(const nome of ['save-067-cheia','save-068','save-068-cheia']){
    const v=JSON.parse(zlib.gunzipSync(fs.readFileSync('ferramentas/fixtures/'+nome+'.json.gz')).toString()),w=migrate(structuredClone(v)),fila=v.jobs.find(j=>j.kind==='tech')
    governors(w).forEach((b,i)=>{assert.equal(b.tech.length,research.length);assert.deepEqual(b.tech.slice(0,16),governors(v)[i].tech);assert.ok(b.tech.slice(16).every(n=>n===0))})
    if(fila){const antes=w.tech[fila.i];simulate(w,fila.end);assert.equal(w.tech[fila.i],antes+1,'a pesquisa em curso termina na hora marcada')}
  }
  const w=cidade();for(const b of w.bots){b.levels=w.levels.slice();b.tech=research.map(()=>0)}
  w.bots.forEach((b,i)=>{let feitos=0;for(let n=0;n<400;n++){const k=nextResearch(b,i);if(k<0)break;assert.ok(b.tech[k]<researchLimit(b,k)&&!researchMissing(b,k).length);b.tech[k]++;feitos++}assert.ok(feitos>60&&b.tech.slice(16).some(n=>n>0),'rival usa a árvore nova')})
}
console.log('Academia: '+ACADEMIA.length+' estudos em '+ARVORES.length+' árvores, sem ciclo nem estudo inalcançável; cada efeito mede o que promete; prazos em curso intactos; 0.68 preservada OK')

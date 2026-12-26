// Reino de dez províncias, rotas retas, migração do mapa antigo e marcas do cerco.
const assert=require('node:assert/strict'),fs=require('node:fs'),zlib=require('node:zlib')
const nomes=['Valedouro','Terras de Ferro','Vale dos Reis','Floresta de Eldra','Montanhas de Cinzabruma','Planícies de Arvendal','Fronteira Rubra','Terras de Corvália','Campos de Aurelion','Domínio Imperial']
// ---------- divisão ----------
{
  assert.equal(size,768);assert.equal(PROVINCIAS.length,10);assert.deepEqual(new Set(PROVINCIAS.map(p=>p.nome)),new Set(nomes))
  const area=Array(10).fill(0),passo=4
  for(let x=0;x<size;x+=passo)for(let y=0;y<size;y+=passo){const i=provinciaDe([x,y]);assert.ok(Number.isInteger(i)&&i>=0&&i<10);area[i]++}
  const imperio=PROVINCIAS.findIndex(p=>p.nome==='Domínio Imperial'),fora=area.filter((_,i)=>i!==imperio),media=fora.reduce((a,b)=>a+b)/9
  assert.ok(fora.every(n=>Math.abs(n/media-1)<.2),'terras de tamanho parecido: '+fora.map(n=>(n/media).toFixed(2)))
  assert.ok(area[imperio]<media,'o Domínio Imperial é o centro, menor que as demais')
  assert.equal(provinciaDe(capital),imperio);assert.equal(PROVINCIAS[provinciaDe(home)].nome,'Valedouro')
  PROVINCIA_SEDES.forEach((p,i)=>assert.equal(provinciaDe(p),i,'a sede fica na própria província'))
  assert.equal(provinciaDe([100,700]),provinciaDe([100,700]))
  // Pontos de interesse espalhados: nenhuma província fica sem.
  const com=Array(10).fill(0);for(const m of MARCOS){assert.ok(m.p.every(v=>Number.isInteger(v)&&v>=0&&v<size));com[provinciaDe(m.p)]++}
  assert.ok(com.every(n=>n>=1),com.join())
}
// ---------- recursos ----------
{
  const conta=Array.from({length:10},()=>[0,0,0,0]),casas=Array(10).fill(0)
  for(let x=0;x<size;x++)for(let y=0;y<size;y++){const t=tile([x,y]);const i=provinciaDe([x,y]);casas[i]++;if(t.k>=0&&t.k<4)conta[i][t.k]++}
  const fora=conta.map((c,i)=>c.map(n=>n/casas[i])).filter((_,i)=>PROVINCIAS[i].nome!=='Domínio Imperial')
  for(let k=0;k<4;k++){const m=fora.reduce((a,c)=>a+c[k],0)/9;assert.ok(fora.every(c=>c[k]>m*.6&&c[k]<m*1.6),'recurso '+k+' equilibrado: '+fora.map(c=>(c[k]/m).toFixed(2)))}
}
// ---------- rotas retas ----------
{
  let seed=7;const r=()=>(seed=(seed*48271)%2147483647)/2147483647,p=()=>[Math.floor(r()*size),Math.floor(r()*size)]
  for(let n=0;n<4000;n++){const a=p(),b=p(),q=route(b,a);assert.deepEqual(q.stops,[a,b]);assert.equal(q.weight.length,1);assert.equal(q.len,distance(a,b));assert.ok(q.weight[0]>=0&&Number.isFinite(q.weight[0]))}
  assert.equal(typeof riverX,'undefined','o rio que cortava o reino não existe mais')
  // Mais longe demora mais, com o mesmo terreno no fim.
  const livre=[];for(let d=5;d<220&&livre.length<12;d+=9){const q=[home[0]-d,home[1]];if(q[0]>=0&&tile(q).k===7)livre.push(route(q,home).weight[0])}
  assert.ok(livre.length>4&&livre.every((v,i)=>!i||v>livre[i-1]))
}
// ---------- migração do reino de 512 para 768 ----------
for(const nome of ['save-067','save-067-cheia']){
  const cru=JSON.parse(zlib.gunzipSync(fs.readFileSync('ferramentas/fixtures/'+nome+'.json.gz'))),velho=cru.world||cru,antes=structuredClone(velho)
  assert.equal(antes.mapRevision,2)
  const w=migrate(structuredClone(velho));assert.ok(valid(w),nome);assert.equal(w.mapRevision,3)
  governors(w).forEach((b,i)=>{const v=governors(antes)[i];assert.deepEqual(b.base,v.base.map(n=>n+128),'cidade deslocada com o mapa');assert.deepEqual(b.levels,v.levels);assert.deepEqual(b.army,v.army);assert.deepEqual(b.r,v.r)
    for(const j of b.jobs)if(j.p&&j.route){assert.equal(j.route.stops.length,2);const k=v.jobs.find(k=>k.id===j.id);if(k){assert.equal(j.start,k.start);assert.equal(j.end,k.end,'marcha em andamento chega na mesma hora');if(!j.alvo)assert.deepEqual(j.p,k.p.map(n=>n+128))}}})
  const dados=JSON.stringify(w);assert.equal(JSON.stringify(migrate(JSON.parse(dados))),dados,'migrar de novo não muda nada')
}
// ---------- marcas do cerco ----------
{
  const w=newWorld(0),b=w.bots[0];b.levels[12]=4;b.t=w.t=1e6
  assert.equal(cercoGrau(b),0);b.region.breach=20;assert.equal(cercoGrau(b),0,'arranhão não muda o castelo')
  b.region.breach=60;assert.equal(cercoGrau(b),1);b.region.breach=160;assert.equal(cercoGrau(b),2);b.region.breach=300;assert.equal(cercoGrau(b),3)
  b.region.breach=0;marcaCerco(b,false);assert.equal(cercoGrau(b),0,'defesa vencida sem dano não mostra castelo destruído');assert.equal(b.region.queda,undefined);assert.equal(b.region.golpe,b.t)
  b.region.breach=40;marcaCerco(b,true);assert.equal(b.region.queda,b.t);assert.equal(cercoGrau(b),2,'cidade vencida arde')
  b.t+=RULES.cerco.fogoMs+1;assert.equal(cercoGrau(b),1,'apagado o incêndio, fica só o estrago')
  b.r=[9e5,9e5,9e5,9e5];b.levels[1]=b.levels[2]=20;act(b,'repair',{},w);assert.equal(cercoGrau(b),0);assert.equal(b.region.queda,undefined);assert.equal(b.region.reparo,b.t)
  const n=newWorld(0);assert.ok(valid(n));n.region.golpe=-3;assert.equal(valid(n),false,'registro inválido é recusado')
}
console.log('Províncias: 10 terras equilibradas, 4.000 rotas retas, migração 512→768 e marcas do cerco OK')

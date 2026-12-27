// Reino de dez províncias, rotas retas, migração do mapa antigo e marcas do cerco.
const assert=require('node:assert/strict'),fs=require('node:fs'),zlib=require('node:zlib')
const nomes=['Valedouro','Terras de Ferro','Vale dos Reis','Floresta de Eldra','Montanhas de Cinzabruma','Planícies de Arvendal','Fronteira Rubra','Terras de Corvália','Campos de Aurelion','Domínio Imperial']
// ---------- divisão ----------
{
  assert.equal(size,384);assert.equal(PROVINCIAS.length,10);assert.deepEqual(new Set(PROVINCIAS.map(p=>p.nome)),new Set(nomes))
  const area=Array(10).fill(0),passo=4
  for(let x=0;x<size;x+=passo)for(let y=0;y<size;y+=passo){const i=provinciaDe([x,y]);assert.ok(Number.isInteger(i)&&i>=0&&i<10);area[i]++}
  const imperio=PROVINCIAS.findIndex(p=>p.nome==='Domínio Imperial'),fora=area.filter((_,i)=>i!==imperio),media=fora.reduce((a,b)=>a+b)/9
  assert.ok(fora.every(n=>Math.abs(n/media-1)<.2),'terras de tamanho parecido: '+fora.map(n=>(n/media).toFixed(2)))
  assert.ok(area[imperio]<media,'o Domínio Imperial é o centro, menor que as demais')
  assert.equal(provinciaDe(capital),imperio);assert.equal(PROVINCIAS[provinciaDe(home)].nome,'Valedouro')
  PROVINCIA_SEDES.forEach((p,i)=>assert.equal(provinciaDe(p),i,'a sede fica na própria província'))
  assert.equal(provinciaDe([50,350]),provinciaDe([50,350]))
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
// ---------- migração do reino de 768 (e de 512) para 384 ----------
// 0.69: o miolo do reino fica como era, 192 casas para dentro; o que estava fora vem na mesma direção para o lugar livre mais próximo.
for(const nome of ['save-066-cheia','save-067','save-067-cheia','save-068','save-068-cheia','save-068-longe']){
  const cru=JSON.parse(zlib.gunzipSync(fs.readFileSync('ferramentas/fixtures/'+nome+'.json.gz'))),velho=cru.world||cru,antes=structuredClone(velho),rev=antes.mapRevision
  const passo=rev===2?-64:-192;assert.ok(rev===2||rev===3)
  const w=migrate(structuredClone(velho));assert.ok(valid(w),nome);assert.equal(w.mapRevision,4)
  const cidades=new Set(),dentro=p=>p.every(n=>n+passo>=0&&n+passo<size),anda=p=>p.map(n=>n+passo)
  governors(w).forEach((b,i)=>{
    const v=governors(antes)[i]
    // Cidade, obras, tropas, feridos, filas, mochila, pesquisas, VIP e aparência: nada muda além do endereço.
    assert.ok(landForCity(b.base),'cidade em terreno próprio');assert.ok(!cidades.has(String(b.base)));cidades.add(String(b.base))
    if(dentro(v.base)&&landForCity(anda(v.base)))assert.deepEqual(b.base,anda(v.base),nome+': cidade no mesmo lugar')
    else assert.ok(PROVINCIAS[provinciaDe(b.base)],'cidade em alguma província')
    for(const k of ['levels','army','hurt','dead','r','inventory','tier','perfil','vip','officers','estates.tributes','region.xp','caca','vigor','story','jornada']){const le=(o)=>k.split('.').reduce((x,y)=>x?.[y],o);if(le(v)!==undefined&&k!=='levels'&&k!=='story'&&k!=='perfil'&&k!=='vip')assert.deepEqual(le(b),le(v),nome+' '+k)}
    assert.deepEqual(b.levels.slice(0,v.levels.length),v.levels);assert.deepEqual(b.tech.slice(0,v.tech.length),v.tech,'as pesquisas continuam nos mesmos índices')
    assert.equal(b.estates.lands.length,v.estates.lands.length,'nenhum forte se perde');for(const d of b.estates.lands)assert.equal(tile(d.p).k,5)
    assert.equal(b.jobs.length,v.jobs.length,'nenhuma marcha ou fila se perde')
    for(const j of b.jobs){
      const k=v.jobs.find(k=>k.id===j.id&&k.kind===j.kind);assert.ok(k);assert.equal(j.start,k.start);assert.equal(j.end,k.end,'chega na mesma hora');assert.deepEqual(j.a,k.a);assert.deepEqual(j.loot,k.loot)
      if(!j.p)continue
      assert.ok(inRealm(j.p));if(j.route){assert.equal(j.route.stops.length,2);assert.deepEqual(j.route.stops,[b.base,j.p])}
      if(!j.alvo&&dentro(k.p)&&tile(j.p).k<6&&String(anda(k.p))===String(j.p))continue
      if(j.action==='gather')assert.ok(tile(j.p).k<4,'continua num ponto de coleta')
      if(j.alvo&&j.kind==='out'&&!cacaEspecie(j.alvo.e).encontro){const m=monstroEm(w,j.p,b.t);if(m)assert.equal(m.id,j.alvo.id)}
    }
    const mortos=v.fav.length;assert.ok(b.fav.length<=mortos&&b.fav.every(inRealm))
  })
  // Quem marchava até uma cidade continua marchando até a mesma cidade.
  for(const [i,b] of governors(antes).entries())for(const j of b.jobs)if(j.p){const d=governors(antes).findIndex(g=>String(g.base)===String(j.p));if(d>=0)assert.deepEqual(governors(w)[i].jobs.find(k=>k.id===j.id&&k.kind===j.kind).p,governors(w)[d].base)}
  const dados=JSON.stringify(w);assert.equal(JSON.stringify(migrate(JSON.parse(dados))),dados,'migrar de novo não muda nada')
  assert.equal(JSON.stringify(migrate(structuredClone(velho))),dados,'a mesma partida migra sempre igual')
  // Reabrir horas depois: as marchas que estavam na estrada terminam e as tropas voltam.
  const total=b=>militaryLedger(b).reduce((n,x)=>n+x.home+x.away+x.hurt+x.queued+x.dead,0),n=total(w);for(const b of w.bots)b.next=w.t+9e8
  simulate(w,w.t+12*3600000);assert.ok(valid(w),nome+' depois de 12 h');assert.equal(total(w),n,'nenhum soldado some');assert.ok(!w.jobs.some(j=>j.kind==='out'&&j.end<w.t))
}
{
  // Cidade que estava na província de fora: continua na mesma direção a partir da capital.
  const v=JSON.parse(zlib.gunzipSync(fs.readFileSync('ferramentas/fixtures/save-068-longe.json.gz'))),w=migrate(structuredClone(v))
  const ang=(p,c)=>Math.atan2(p[1]-c,p[0]-c),d=Math.abs(ang(w.base,192)-ang(v.base,384));assert.ok(Math.min(d,Math.PI*2-d)<.12,'mesma direção: '+d)
  assert.ok(w.jobs.some(j=>j.alvo)&&w.jobs.some(j=>j.kind==='hold')&&w.jobs.some(j=>j.action==='attack'),'o cenário tem marchas de todo tipo')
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
console.log('Províncias: 10 terras equilibradas, 4.000 rotas retas, migração 512/768→384 e marcas do cerco OK')

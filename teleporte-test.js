const assert=require('node:assert/strict')
const T=Date.UTC(2026,0,5),h=3600000
function mundo(){
  const w=newWorld(T);w.levels[0]=20;for(let i=1;i<16;i++)w.levels[i]=10
  for(const g of governors(w)){g.army=[2000,2000,500,0];for(let i=0;i<16;i++)g.levels[i]=10;g.levels[0]=20;g.region.shield=0;g.region.peace=0}
  w.region.clan=-1;return w
}
let cid=0
const cmdo=(w,type,payload)=>decide(w,{worldId:'vale-01',expectedVersion:w.v,commandId:'tp'+(++cid),type,payload},null,false)
const livre=(w,b,x,y)=>{for(let r=0;r<40;r++)for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){const p=[x+dx,y+dy];if(!cityBlock(w,b,p))return p}throw Error('sem terreno')}
const contar=g=>[0,1,2,3].map(u=>g.army[u]+g.hurt[u]+g.dead[u]+g.jobs.reduce((n,j)=>n+(j.a?.[u]||0)*Number(!!j.p||j.kind==='heal'),0))

// Identidade e validação: cada governador tem assento próprio e posição única.
{
  const w=mundo();assert.ok(valid(w))
  assert.equal(w.seat,-1);assert.deepEqual(w.bots.map(b=>b.seat),[0,1,2,3,4,5,6,7,8,9,10,11])
  const dup=structuredClone(w);dup.bots[1].base=dup.bots[0].base.slice();assert.equal(valid(dup),false,'duas cidades no mesmo lugar')
  const fora=structuredClone(w);fora.base=[-1,4];assert.equal(valid(fora),false)
  const capitalOcupada=structuredClone(w);capitalOcupada.base=capital.slice();assert.equal(valid(capitalOcupada),false)
}
// Destino: serra, recurso, cidade vizinha, distrito imperial e forte inimigo são recusados sem consumir o item.
{
  const w=mundo();modifyItem(w,'tpTarget',5)
  const outro=w.bots[0]
  let serra=null;for(let x=20;x<size&&!serra;x+=3)for(let y=20;y<size&&!serra;y+=3)if(tile([x,y]).k>=0&&tile([x,y]).k<=4)serra=[x,y]
  for(const p of [capital,serra,outro.base,[outro.base[0]+1,outro.base[1]],[-3,0],w.base]){
    const antes=JSON.stringify([w.base,w.inventory])
    assert.ok(cmdo(w,'useItem',{item:'tpTarget',n:1,p}).error,String(p))
    assert.equal(JSON.stringify([w.base,w.inventory]),antes,'recusa não altera nem consome')
  }
  const destino=livre(w,w,140,330)
  assert.equal(cmdo(w,'useItem',{item:'tpTarget',n:1,p:destino}).error,undefined)
  assert.deepEqual(w.base,destino);assert.equal(itemCount(w,'tpTarget'),4);assert.ok(valid(w))
  assert.equal(governors(w).length,13,'nada duplicado')
  // espera entre mudanças
  assert.equal(cmdo(w,'useItem',{item:'tpTarget',n:1,p:livre(w,w,100,300)}).error,'COOLDOWN')
  assert.equal(itemCount(w,'tpTarget'),4)
  simulate(w,w.t+RULES.teleporte.esperaMs+1000)
  assert.equal(cmdo(w,'useItem',{item:'tpTarget',n:1,p:livre(w,w,100,300)}).error,undefined)
  assert.equal(town(w,w.base),w)
}
// Marcha própria impede a mudança; recolhida, libera.
{
  const w=mundo();modifyItem(w,'tpRandom',2)
  assert.equal(cmdo(w,'march',{p:[w.base[0]+3,w.base[1]],action:'scout',a:[1,0,0,0]}).error,undefined)
  assert.equal(cmdo(w,'useItem',{item:'tpRandom',n:1}).error,'MARCHES')
  simulate(w,w.t+h)
  assert.equal(cmdo(w,'useItem',{item:'tpRandom',n:1}).error,undefined)
  assert.ok(valid(w)&&itemCount(w,'tpRandom')===1)
}
// Ataques a caminho do endereço antigo voltam; tropas conservadas; acordos acompanham o novo endereço.
{
  const w=mundo(),bot=w.bots[2],amigo=w.bots[4]
  const antes=contar(bot)
  act(bot,'march',{p:w.base.slice(),action:'raid',a:[500,500,0,0]},w)
  bot.grudge={p:w.base.slice(),until:w.t+h}
  amigo.estates.treaty={p:w.base.slice(),until:w.t+h};w.estates.treaty={p:amigo.base.slice(),until:w.t+h}
  modifyItem(w,'tpRandom',1)
  const velho=w.base.slice()
  applyItem(w,'tpRandom',1,undefined,w)
  assert.ok(!same(w.base,velho))
  const volta=bot.jobs.find(j=>j.p&&same(j.p,velho))
  assert.equal(volta.kind,'back','o atacante volta')
  assert.deepEqual(amigo.estates.treaty.p,w.base,'o pacto segue a cidade')
  assert.deepEqual(bot.grudge.p,w.base)
  simulate(w,w.t+2*h)
  assert.deepEqual(contar(bot),antes,'nenhuma tropa criada ou perdida')
  assert.ok(valid(w),'mundo válido')
}
// Caravana a caminho volta com a carga inteira.
{
  const w=mundo()
  w.levels[62]=5;w.region.clan=0;syncAlliance(w)
  const dest=w.bots.find(b=>allied(w,b))
  for(const g of [w,dest]){g.region.joined=0;g.levels[MERCADO]=10}
  w.r=[50000,50000,50000,50000]
  const soma=w.r.reduce((a,b)=>a+b,0)
  act(w,'send',{p:dest.base.slice(),a:[1000,1000,0,0]},w)
  const caravana=w.jobs.find(j=>j.action==='send')
  const carga=caravana.load.slice()
  modifyItem(dest,'tpRandom',1);applyItem(dest,'tpRandom',1,undefined,w)
  assert.equal(caravana.kind,'back');assert.deepEqual(caravana.load,carga)
}
// Ataque conjunto montado contra a cidade é desfeito e as tropas voltam.
{
  const w=mundo(),host=w.bots[1],ajuda=w.bots[3]
  host.levels[SALAO]=10
  const antes=[contar(host),contar(ajuda)]
  startRally(w,host,w.base,[300,0,0,0],10)
  modifyItem(w,'tpRandom',1);applyItem(w,'tpRandom',1,undefined,w)
  simulate(w,w.t+2*h)
  assert.ok(!host.jobs.some(j=>j.action==='wrally'||j.rallyHost),'reunião desfeita')
  assert.deepEqual([contar(host),contar(ajuda)],antes)
  assert.ok(valid(w))
}
// Aliança: perto do aliado; estreia só até o castelo 5; item de aliança exige aliança.
{
  const w=mundo();modifyItem(w,'tpAlliance',2)
  assert.equal(cmdo(w,'useItem',{item:'tpAlliance',n:1}).error,'NOT_ALLY')
  w.region.clan=0;syncAlliance(w)
  assert.equal(cmdo(w,'useItem',{item:'tpAlliance',n:1}).error,undefined)
  assert.ok(governors(w).some(g=>g!==w&&allied(w,g)&&cityGap(g.base,w.base)<=RULES.teleporte.raioAliado))
  modifyItem(w,'tpStart',1)
  assert.equal(itemAvailability(w,itemsById.tpStart).code,w.jobs.some(j=>j.p)?'MARCHES':'COOLDOWN')
  simulate(w,w.t+h)
  assert.equal(itemAvailability(w,itemsById.tpStart).code,'REQUIREMENT')
  const novo=pioneerWorld(T);assert.equal(itemCount(novo,'tpStart'),1)
}
// Save antigo: ganha identidade sem mudar de lugar; iniciante recebe uma mudança de estreia.
{
  const w=pioneerWorld(T);delete w.seat;for(const b of w.bots)delete b.seat;delete w.inventory.tpStart
  const lugar=w.base.slice()
  migrate(w)
  assert.ok(valid(w));assert.deepEqual(w.base,lugar);assert.equal(w.inventory.tpStart,1)
  assert.equal(lordOf(w.bots[0]),'Alda · IA')
  migrate(w);assert.equal(w.inventory.tpStart,1,'não repete')
}
// Reparo: duas cidades no mesmo lugar voltam a ficar separadas, sem apagar nada.
{
  const w=mundo();w.bots[3].base=w.bots[2].base.slice()
  assert.equal(valid(w),false)
  const r=repairSave(w)
  assert.ok(r&&valid(r.world),'reparado'+JSON.stringify(r?.notes));assert.ok(!same(r.world.bots[3].base,r.world.bots[2].base));assert.equal(r.world.bots[3].levels[0],w.bots[3].levels[0],'progresso preservado')
}
console.log('teleporte OK')

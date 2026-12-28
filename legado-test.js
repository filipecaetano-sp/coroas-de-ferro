{
  const A=require('node:assert/strict'),fs=require('node:fs')
  const inicio=pioneerWorld(0),encerrado=pioneerWorld(0)
  encerrado.levels[0]=40
  for(let k=0;k<GOALS.length;k++){
    let premio=0
    for(let n=0;n<GOALS[k].passos.length;n++){
      inicio.goals=encerrado.goals=GOALS.map(()=>n)
      const p=goalState(inicio,k)
      A.deepEqual(p.recursos,goalState(encerrado,k).recursos)
      A.ok(sum(p.recursos)>premio)
      premio=sum(p.recursos)
    }
  }
  const velho=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync('ferramentas/fixtures/save-074-remessas.json.gz')))
  const w=migrate(structuredClone(velho))
  A.ok(valid(w));A.deepEqual(w.r,velho.r);A.deepEqual(w.inventory,velho.inventory);A.deepEqual(w.jobs,velho.jobs)
  A.deepEqual(migrate(structuredClone(w)),w)
  let seq=0
  const pedir=(type,payload,commandId=String(++seq))=>({type,payload,worldId:'vale-01',expectedVersion:w.v,commandId})
  const falha=(type,payload)=>{const antes=structuredClone(w);A.ok(decide(w,pedir(type,payload),null).error);A.deepEqual(w,antes)}
  falha('legado',{i:0})
  const simples=pioneerWorld(0)
  for(let n=1;n<=40;n++){
    simples.levels[0]=n
    for(const i in TABLE_OF)levelCost(+i,n).cost.forEach((v,k)=>A.ok(v<=limiteLocal(simples,k),n+' · '+i+' · '+k))
    levelCost(0,Math.min(40,n+1)).cost.forEach((v,k)=>A.ok(v<=limiteLocal(simples,k)))
  }
  simulate(w,w.jobs[0].end)
  w.stock[0]=w.held[1]=300*3600000
  A.equal(collectableUnit(w,1),0)
  falha('collectUnit',{i:1});falha('useItem',{item:'carga12',n:1})
  w.r[0]=limiteLocal(w,0)-120
  act(w,'collectUnit',{i:1})
  A.equal(w.held[1],180*3600000);A.equal(w.r[0],limiteLocal(w,0));A.equal(w.pending[0],0)
  w.r=zero()
  A.equal(itemAvailability(w,itemsById.carga12).max,2)
  act(w,'useItem',{item:'carga12',n:2})
  A.equal(remessasLivres(w),0);falha('useItem',{item:'carga12',n:1})
  simulate(w,w.t+day)
  A.equal(remessasLivres(w),24)
  w.levels[0]=40;w.r=zero()
  falha('legado',{i:2});falha('legado',{i:3});falha('legado',{i:-1})
  w.r=RULES.legado.projetos[0].custo.slice()
  const c=pedir('legado',{i:0}),antes=cargo(w,{a:[100,0,0,0]}),r=decide(w,c,null)
  A.ok(!r.error,r.error);A.deepEqual(w.r,zero());A.deepEqual(decide(w,c,r),r);A.equal(w.legado.obras[0],1)
  A.ok(cargo(w,{a:[100,0,0,0]})>antes)
  w.r=[1e9,1e9,1e9,1e9];falha('legado',{i:1})
  const chave=structuredClone(w)
  A.deepEqual(fromEntities(toEntities(w)).legado,w.legado)
  for(let i=0;i<3;i++)for(let n=0;n<8;n++){
    const o=structuredClone(chave);o.legado.ate=o.t;o.legado.obras[i]=Math.max(1,Math.min(6,n))
    A.equal(legadoBonus(o,'carga'),0)
    const base=[cargo(o,{a:[100,0,0,0]}),healPlan(500,o).sec,modifierTime(o,'tech',300)][i]
    act(o,'legado',{i})
    A.ok(valid(o));A.ok(o.legado.obras[i]<=6)
    const depois=[cargo(o,{a:[100,0,0,0]}),healPlan(500,o).sec,modifierTime(o,'tech',300)][i]
    A.ok(i?depois<base:depois>base)
  }
  w.legado.obras[0]=7;A.ok(!valid(w))
  A.equal(activeFormation([61,39,0,0],4),0);A.equal(activeFormation([60,40,0,0],4),4)
  A.ok(formationDamage(4,1,0)>1&&formationReceived(4,1)>1&&formationDamage(4,2,0)<1)
  const x=newWorld(0);x.levels[3]=3;x.army=[40,0,0,0];adminOrder(x,{target:0,action:'wound',i:0,n:5})
  A.equal(x.army[0],35);A.equal(x.hurt[0],5);A.throws(()=>adminOrder(x,{target:0,action:'wound',i:0,n:36}))
  console.log('Giro, reserva, carregamentos, 40 níveis, legado, modificadores, feridos e migração 0.74 OK')
}

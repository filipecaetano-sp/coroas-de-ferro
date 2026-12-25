{
const ok=(c,m)=>{if(!c)throw Error(m)},w=pioneerWorld(0)
w.bots.forEach(b=>b.next=1e15);w.levels=names.map(()=>0);w.levels[0]=10;w.levels[12]=1;w.levels[13]=1;w.r=[9e8,9e8,9e8,9e8];delete w.layout;delete w.cityLayoutRevision;ensureLayout(w)
ok(valid(w),'preparo');let n=0;const run=(type,payload={})=>decide(w,{commandId:'a'+(n++),worldId:'vale-01',expectedVersion:w.v,type,payload},undefined,false)
const jr=run('join',{i:0});ok(w.region.clan===0,'entrou '+JSON.stringify(jr).slice(0,200))
const prod=modifierSum(w,'producao'),atk=modifierSum(w,'ataque')
for(let k=0;k<8;k++){w.region.gift=0;w.strategy.donations=0;run('give',{i:1+(k>>2)})}
ok(allyPoints(w,0,1)===4&&allyPoints(w,0,2)===4&&allyPoints(w,0,0)===0,'ramos')
ok(allyRank(w)===1&&w.region.given===8,'posto')
ok(Math.abs(modifierSum(w,'ataque')-atk-.01)<1e-9,'ataque');ok(Math.abs(modifierSum(w,'producao')-prod-.02)<1e-9,'produção')
const mate=w.bots.find(b=>allied(w,b));ok(!mate||mate.ally[0]===1,'aliados recebem')
w.region.gift=0;w.strategy.donations=0;const m=w.strategy.merit;run('give');ok(allyPoints(w,0,0)===1&&w.strategy.merit-m===Math.round(donationMerit(w)*1.1),'sem ramo vai para rotas e posto dá bônus')
ok(valid(w),'save válido')
const old=JSON.parse(JSON.stringify(pioneerWorld(0)));for(const b of [old,...old.bots]){delete b.region.tech;delete b.region.given;delete b.ally}
ok(valid(migrate(old))&&old.region.tech.length===2&&old.ally[0]===0,'migração')
console.log('Aliança OK')
}

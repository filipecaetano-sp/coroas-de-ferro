const assert=require('node:assert/strict')
const T=Date.UTC(2026,0,5),h=3600000
let cid=0
const usar=(w,item,n=1)=>decide(w,{worldId:'vale-01',expectedVersion:w.v,commandId:'b'+(++cid),type:'useItem',payload:{item,n}},null,false)
function mundo(){const w=pioneerWorld(T);w.region.shield=0;for(let i=1;i<=4;i++)w.levels[i]=5;w.levels[0]=10;return w}

// Produção: +25% só enquanto durar, inclusive quando termina no meio de uma ausência.
{
  const a=mundo(),b=mundo(),c=mundo();for(const w of [a,b,c])modifyItem(w,'buffProd8',20)
  applyItem(b,'buffProd8',1)
  assert.equal(b.buffs.producao,T+8*h)
  assert.ok(activeModifiers(b).some(m=>m.id==='bonus_producao'&&m.pct===25))
  accrueStock(a,T+4*h);accrueStock(b,T+4*h)
  const soma=w=>w.stock.reduce((x,y)=>x+y,0)
  assert.ok(Math.abs(soma(b)/soma(a)-1.25)<.01,'+25% durante o bônus: '+soma(b)/soma(a))
  // Salto único além do fim = mesmos 25% só nas primeiras 8 h.
  applyItem(c,'buffProd8',1)
  const semTeto=BALANCE.hoursStored
  assert.ok(semTeto>0)
  const d=mundo(),e=mundo();modifyItem(e,'buffProd8',1);applyItem(e,'buffProd8',1)
  accrueStock(c,T+10*h);accrueStock(e,T+8*h);accrueStock(e,T+10*h);accrueStock(d,T+10*h)
  assert.deepEqual(c.stock,e.stock,'o salto é igual aos dois trechos')
  assert.ok(soma(c)>=soma(d))
  assert.ok(!activeModifiers(c).some(m=>m.id==='bonus_producao'),'expirou')
}
// Acúmulo: soma duração, respeita o teto e não consome quando recusado.
{
  const w=mundo();modifyItem(w,'buffAtk1',20)
  applyItem(w,'buffAtk1',5);applyItem(w,'buffAtk1',7)
  assert.equal(w.buffs.ataque,T+12*h)
  assert.equal(attackSkill(w,{}),attackSkill({...w,buffs:{}},{})+.1,'força não dobra')
  assert.throws(()=>applyItem(w,'buffAtk1',1));assert.equal(itemCount(w,'buffAtk1'),8)
}
// Defesa: avaliada no instante da batalha, mesmo que o dono esteja atrasado no relógio.
{
  const w=mundo();modifyItem(w,'buffDef4',1);applyItem(w,'buffDef4',1)
  const base=defenseSkill({...w,buffs:{}})
  assert.ok(Math.abs(defenseSkill(w,T+h)-base-.1)<1e-9)
  assert.ok(Math.abs(defenseSkill(w,T+5*h)-base)<1e-9)
}
// Comando, validação, recuperação, save antigo e loja.
{
  let w=mundo();modifyItem(w,'buffDef4',1)
  assert.equal(usar(w,'buffDef4').error,undefined)
  assert.ok(valid(w));assert.equal(itemCount(w,'buffDef4'),0)
  const ruim=structuredClone(w);ruim.buffs={defesa:T+999*h};assert.equal(valid(ruim),false,'fim além do teto')
  ruim.buffs={invencivel:T};assert.equal(valid(ruim),false)
  const antigo=structuredClone(w);delete antigo.buffs;antigo.strategy.bought=antigo.strategy.bought.slice(0,11)
  assert.ok(valid(antigo),'save anterior continua válido')
  antigo.region.clan=0;antigo.strategy.merit=500
  const i=allianceStore.findIndex(x=>x.id==='buffProd8')
  assert.equal(storeAvailability(antigo,i),1)
  buyAlliance(antigo,i,1);assert.equal(antigo.strategy.bought.length,allianceStore.length);assert.ok(validStrategy(antigo))
  assert.ok(itemOrigins('buffAtk1').includes('presente diário')&&itemOrigins('buffAtk1').includes('loja da aliança'))
}
console.log('bônus temporários OK')

// Auditoria de TODO o catálogo: cada item aplicável é consumido exatamente uma vez e produz efeito;
// comando repetido não consome de novo; item recusado não é consumido; efeitos temporários expiram.
const assert=require('node:assert/strict')
const base=pioneerWorld(100000);ensureLayout(base)
let n=0
const run=(w,type,payload,priv=false,cid='it-'+(++n))=>decide(w,{worldId:'vale-01',expectedVersion:w.v,commandId:cid,type,payload},null,priv)
const adm=(w,d)=>assert.equal(run(w,'admin',{target:0,...d},true).error,undefined,d.action)
adm(base,{action:'building',i:0,n:12})
for(let i=1;i<16;i++)if(i!==13)adm(base,{action:'building',i,n:10})
for(const d of itemCatalog)adm(base,{action:'item',item:d.id,n:3})
const aliado=base.bots.find(b=>b.region.clan>=0)||base.bots[0]
if(aliado.region.clan<0)aliado.region.clan=1
const job=(w,kind,dur=7200000)=>{const j={id:++w.id,start:w.t,end:w.t+dur,kind,q:kind==='train'?'train0':kind,i:kind==='train'?0:1,a:[1,0,0,0],cost:zero()};w.jobs.push(j);return j}
// Situação em que o item tem o que fazer. Devolve os dados extras do comando.
function preparar(w,d){
  switch(d.kind){
    case 'vigor':w.vigor={n:0,t:w.t};return {}
    case 'speed':return {i:job(w,d.job||'build').id}
    case 'march':{const j={id:++w.id,start:w.t,end:w.t+100000,kind:'out',q:'Lia',p:first.slice(),a:[1,0,0,0],cost:zero(),action:'gather'};w.jobs.push(j);return {i:j.id}}
    case 'xp':return {i:0}
    case 'repair':w.region.breach=300;return {}
    case 'heal':w.hurt=[500,0,0,0];return {}
    case 'shield':w.region.shield=0;return {}
    case 'teleport':
      if(d.mode==='alianca')w.region.clan=aliado.region.clan
      if(d.mode==='alvo'||d.mode==='inicial')for(let r=4;r<200;r++){const p=[w.base[0]+r,w.base[1]+3];if(!cityBlock(w,w,p,d.mode))return {p}}
      return {}
    default:return {}
  }
}
const sem=w=>JSON.stringify({...w,inventory:0,boost:0,v:0,receipts:0,audit:0,id:0,commands:0,log:0,mail:0,ledger:0})
const usados=[],recusados=[]
for(const d of itemCatalog){
  // O teleporte de estreia só vale em conta nova (castelo até 5): usa um reino recém-criado.
  let w=structuredClone(base)
  if(d.mode==='inicial'){w=pioneerWorld(100000);ensureLayout(w);adm(w,{action:'item',item:d.id,n:3})}
  const extra=preparar(w,d),antes=itemCount(w,d.id),foto=sem(w),cid='uso-'+d.id
  const r=run(w,'useItem',{item:d.id,n:1,...extra},false,cid)
  if(['material','trofeu'].includes(d.kind)){
    assert.equal(r.error,'ITEM_TARGET',d.id);assert.equal(itemCount(w,d.id),antes,d.id);recusados.push(d.id);continue
  }
  assert.equal(r.error,undefined,d.id+' '+r.error)
  assert.equal(itemCount(w,d.id),antes-1,'consumo '+d.id)
  if(d.kind==='chest')for(const [c,q] of Object.entries(d.contents))assert.equal(itemCount(w,c),itemCount(base,c)+q,'conteúdo '+d.id)
  else assert.notEqual(sem(w),foto,'sem efeito: '+d.id)
  assert(valid(w),'estado inválido após '+d.id)
  // Reenvio do mesmo comando (rede instável): não consome de novo.
  decide(w,{worldId:'vale-01',expectedVersion:w.v-1,commandId:cid,type:'useItem',payload:{item:d.id,n:1,...extra}},null,false)
  assert.equal(itemCount(w,d.id),antes-1,'reenvio duplicou '+d.id)
  // Quantidade inválida nunca consome.
  for(const q of [0,-1,1.5,100000])assert(run(w,'useItem',{item:d.id,n:q,...extra}).error,d.id+' n='+q)
  assert.equal(itemCount(w,d.id),antes-1,'quantidade inválida consumiu '+d.id)
  usados.push(d.id)
}
assert.equal(usados.length+recusados.length,itemCatalog.length)
// Sem situação de uso, a recusa não consome.
for(const d of itemCatalog.filter(d=>['speed','march','repair','heal'].includes(d.kind))){
  const w=structuredClone(base),antes=itemCount(w,d.id);w.jobs=[];w.hurt=[0,0,0,0];w.region.breach=0
  assert(run(w,'useItem',{item:d.id,n:1,i:999999}).error,d.id);assert.equal(itemCount(w,d.id),antes,d.id)
}
// Bônus e escudos vencem pelo relógio, mesmo depois de meses fora; o teto impede acúmulo sem fim.
{
  const w=structuredClone(base)
  for(const d of itemCatalog.filter(d=>d.kind==='buff')){
    assert.equal(run(w,'useItem',{item:d.id,n:1}).error,undefined,d.id)
    assert(w.buffs[d.buff]>w.t)
    assert(w.buffs[d.buff]-w.t<=RULES.bonus[d.buff].tetoHoras*3600000,'teto '+d.id)
  }
  simulate(w,w.t+90*86400000)
  for(const k of Object.keys(RULES.bonus))assert(!(w.buffs?.[k]>w.t),'bônus não venceu: '+k)
  assert(!(w.region.shield>w.t+72*3600000));assert(valid(w))
}
console.log('itens OK: '+usados.length+' usados uma vez, '+recusados.length+' materiais recusados sem consumo')

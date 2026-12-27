// Danos aleatórios, um campo por vez: sempre há reparo, sem tropas novas, idempotente e jogável.
{
const ok=(c,m)=>{if(!c)throw Error(m)}
let rnd=+(process.env.SEED||1);const R=k=>(rnd=(rnd*48271)%2147483647)%k
const base=pioneerWorld(0);ensureLayout(base)
for(let h=1;h<=3*96;h++)simulate(base,h*900000)
base.levels[0]=12;for(const i of [1,3,4,5,12,13,15])base.levels[i]=8;delete base.layout;delete base.cityLayoutRevision;ensureLayout(base)
base.r=[500000,400000,90000,50000];base.army=[300,200,100,40]
for(const [t,p] of [['train',{i:0,n:20}],['build',{i:1}],['march',{p:first,a:[10,0,0,0],action:'attack'}]]){try{act(base,t,p,base)}catch{}}
ok(valid(base),'base')
const tropas=w=>[w,...w.bots].map(b=>sum(b.army)+sum(b.hurt)+sum(b.jobs.filter(j=>['out','back','hold','heal'].includes(j.kind)).map(j=>sum(j.a||[])+sum(j.wounds||[]))))
const caminhos=[];(function andar(o,p,d){if(d>4)return;for(const k of Object.keys(o)){if(k==='bots'&&!d){for(const i of [0,5])andar(o.bots[i],['bots',i],1);continue}caminhos.push([...p,k]);if(o[k]&&typeof o[k]==='object')andar(o[k],[...p,k],d+1)}})(base,[],0)
// Texto numérico não entra aqui: ele vira o número escrito, que pode ser maior que o original.
const ruins=[null,undefined,NaN,-1,'x',1e300,1.5,{},[],true]
const antes=tropas(base);let reparados=0
for(let n=0;n<+(process.env.N||400);n++){
  const w=structuredClone(base),path=caminhos[R(caminhos.length)];let o=w;for(const k of path.slice(0,-1))o=o?.[k]
  if(!o||typeof o!=='object')continue
  const k=path.at(-1),como=R(12);if(como===10)delete o[k];else if(como===11&&Array.isArray(o))o.push(structuredClone(o[k]));else o[k]=ruins[como%10]
  const caso=path.join('.')+' '+como
  let boa=false;try{boa=valid(migrate(structuredClone(w)))}catch{}
  if(boa)continue
  const f=repairSave(migrateSafe(w),base);ok(f,'sem reparo: '+caso);reparados++
  tropas(f.world).forEach((v,i)=>ok(v<=antes[i]+1,'tropas novas: '+caso+' '+[v,antes[i]]))
  ok(f.world.levels[0]===12,'castelo perdido: '+caso)
  const g=repairSave(f.world);ok(g&&!g.notes.length&&JSON.stringify(g.world)===JSON.stringify(f.world),'não idempotente: '+caso+' '+g?.notes)
  simulate(f.world,f.world.t+900000);ok(valid(f.world),'quebra ao simular: '+caso)
}
ok(reparados>50,'poucos casos '+reparados)
// Contadores, contratos do dia, poço e comércio estragados não derrubam a partida, e o que estava certo fica (0.71)
for(const [nome,estraga] of Object.entries({contador:w=>{w.stats={coleta:500,treino:NaN,dias:-3}},contadores:w=>{w.stats='x'},dia:w=>{w.daily={day:-1}},diaNulo:w=>{w.daily=null},poco:w=>{w.well=null},comercio:w=>{w.region.trade=[{t:'x'}]},mercado:w=>{w.region.market={a:-1}},rival:w=>{w.bots[2].stats={vitorias:1.5}}})){
  const w=structuredClone(base);estraga(w);let certo=true;try{certo=valid(w)}catch{certo=false}ok(!certo,'caso inofensivo: '+nome)
  const f=repairSave(w,base);ok(f&&valid(f.world),'sem reparo: '+nome);ok(f.world.levels[0]===12,nome);if(nome==='contador')ok(f.world.stats.coleta===500,'contador certo perdido')
}
console.log('Danos aleatórios OK',reparados)
}

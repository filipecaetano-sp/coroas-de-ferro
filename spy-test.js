{
const w=pioneerWorld(0),b=w.bots[0];b.traps=7
const nivel=(meu,alvo)=>{w.levels[13]=meu;b.levels[13]=alvo;return spyReport(w,w,b)}
const ok=(c,m)=>{if(!c)throw Error(m)}
let r=nivel(1,1);ok(r.nivel===3&&r.tiers&&r.traps===7&&r.defense!==undefined,'completo')
r=nivel(1,5);ok(r.nivel===2&&r.traps===7&&r.tiers===undefined&&r.defense===undefined,'parcial')
r=nivel(1,6);ok(r.nivel===1&&r.traps===undefined&&r.perfil===undefined&&r.tiers===undefined&&r.loot.length===4,'básico')
ok(nivel(10,6).nivel===3,'torre maior')
console.log('Espionagem por níveis OK')
}
// O save precisa continuar válido com relatórios parciais (falha grave nas versões 0.53–0.57).
{
for(const alvo of [1,5,9]){
  const w=pioneerWorld(0);ensureLayout(w);w.bots.forEach(b=>b.next=1e15);const b=w.bots[0];b.levels[0]=10;b.levels[12]=1;b.levels[13]=alvo;delete b.layout;delete b.cityLayoutRevision;ensureLayout(b)
  w.army=[5,0,0,0];w.r=[9e8,9e8,9e8,9e8];w.levels=names.map((_,i)=>[0,13].includes(i)?1:0);w.levels[0]=10;w.levels[12]=1;w.levels[16]=5;delete w.layout;delete w.cityLayoutRevision;ensureLayout(w)
  if(!valid(w))throw Error('preparo '+alvo)
  act(w,'march',{p:b.base,a:[1,0,0,0],action:'scout'},w);simulate(w,w.jobs[0].end)
  const m=w.mail.find(m=>m.action==='scout')
  if(!m?.intel||!valid(w))throw Error('save inválido após espionagem com torre '+alvo)
}
console.log('Save válido com relatório parcial OK')
}
// Batedor a cavalo: velocidade em RULES.rota.batedor, a mesma função para jogador e rival, ida igual à volta.
{
const w=pioneerWorld(0),b=w.bots[0],ok=(c,m)=>{if(!c)throw Error(m)};ensureLayout(w);w.bots.forEach(q=>q.next=1e15)
for(const alvo of [b.base,w.bots[5].base,[w.base[0]+60,w.base[1]-40]]){
  const bat=marchSeconds(w,w,alvo,[1,0,0,0],w.base,'scout')
  for(const a of [[1,0,0,0],[0,1,0,0],[0,0,1,0],[0,0,0,1]])ok(bat<marchSeconds(w,w,alvo,a)||bat<=2,'mais rápido que '+a)
  ok(Math.abs(marchSeconds(w,w,alvo,[30,0,0,0])/bat-RULES.rota.batedor)<.25||bat<12,'proporção da regra '+bat)
}
ok(marchSeconds(w,b,w.base,[1,0,0,0],b.base,'scout')===marchSeconds(w,w,b.base,[1,0,0,0],w.base,'scout'),'rival e jogador iguais')
w.army=[5,0,0,0];w.r=[1e4,1e4,1e4,1e4];const longe=w.bots.map(q=>q.base).sort((a,c)=>distance(c,w.base)-distance(a,w.base))[0]
act(w,'march',{p:longe,a:[1,0,0,0],action:'scout'},w);const j=w.jobs.find(j=>j.action==='scout'),ida=j.end-j.start;ok(j&&j.kind==='out'&&ida===marchSeconds(w,w,longe,[1,0,0,0],w.base,'scout')*1000,'duração da ida')
simulate(w,j.end);const v=w.jobs.find(j=>j.action==='scout');ok(v?.kind==='back'&&v.end-v.start===ida,'volta igual à ida');simulate(w,v.end);ok(!w.jobs.some(j=>j.action==='scout')&&w.army[0]===5&&valid(w),'batedor de volta à tropa')
console.log('Batedor a cavalo: velocidade, ida e volta OK')
}

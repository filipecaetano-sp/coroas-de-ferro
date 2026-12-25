// Proteção contra exploração: trégua que cresce a cada derrota no dia, sem acúmulo de ataques,
// castelo mínimo, perda da proteção ao atacar e rotação de atacantes.
{
const ok=(c,m)=>{if(!c)throw Error(m)}
const H=3600000
const mundo=()=>{const w=pioneerWorld(0);ensureLayout(w);w.region.shield=0
  for(const b of [w,...w.bots]){b.levels=b.levels.map(()=>0);for(const i of [0,3,13,15])b.levels[i]=12;b.levels[4]=1;b.region.shield=0}
  w.r=[9e5,9e5,9e5,9e5];w.army=[10,0,0,0];return w}
const ataca=(w,i)=>{const b=w.bots[i];b.t=w.t;b.army=[2000,0,0,0];b.spy=undefined
  act(b,'march',{p:w.base,a:[500,0,0,0],action:'raid',confirm:true},w)
  const j=b.jobs.find(x=>x.action==='raid');b.jobs.splice(b.jobs.indexOf(j),1);w.t=b.t=j.end;cityArrival(w,b,j);return w.region.peace-w.t}
let w=mundo()
ok(ataca(w,2)===8*H,'1ª derrota: 8 h');
ok(w.bots[2].spurned.some(x=>same(x.p,w.base)),'o vencedor deve procurar outro alvo')
ok(safeUntil(w)>w.t,'sem trégua')
w.t=w.region.peace+1;ok(ataca(w,3)===16*H,'2ª derrota no dia: 16 h')
w.t=w.region.peace+1;ok(ataca(w,6)===24*H,'3ª derrota recente: 24 h')
w.t+=72*H;ok(ataca(w,7)===8*H,'depois de dois dias sem derrotas volta a 8 h')
// Defesa vitoriosa não escala.
w=mundo();w.army=[5000,3000,2000,0];ok(ataca(w,2)===6*H&&!w.region.raided?.length,'rival repelido: 6 h sem escalar')
// Perda pesada de tropas já vale a segunda trégua.
w=mundo();w.army=[200,0,0,0];ok(ataca(w,2)===16*H,'perda pesada: 16 h')
// Campo corrompido não derruba o combate.
w=mundo();w.region.raided='x';ok(ataca(w,2)===8*H,'histórico ilegível')
// Atacar encerra a própria trégua.
w=mundo();w.region.peace=w.t+8*H;w.army=[500,0,0,0]
act(w,'march',{p:w.bots[0].base,a:[100,0,0,0],action:'raid',confirm:true},w);ok(safeUntil(w)<=w.t,'atacar deve encerrar a trégua')
// Castelo mínimo e um ataque por vez.
w=mundo();ok(raidableBy(w,w.bots[2],w),'alvo normal')
w.levels[0]=7;ok(!raidableBy(w,w.bots[2],w),'abaixo do castelo 8 não é saqueado por rival')
ok(raidableBy(w,w.bots[2],w.bots[1]),'o mínimo vale para cidades de jogador')
w.levels[0]=12;w.bots[3].jobs.push({kind:'out',action:'raid',p:w.base.slice(),start:w.t,end:w.t+H})
ok(!raidableBy(w,w.bots[2],w)&&raidableBy(w,w.bots[3],w),'não somar ataques')
// Ritmos: cada grupo mistura as quatro personalidades e todos decidem ao menos uma vez a cada 8 h.
w=pioneerWorld(0)
for(let i=0;i<12;i++){const n=Array.from({length:96},(_,k)=>botAwake(w,i,w.t+(k+1)*900000)).filter(Boolean).length
  ok(n===96/PVP.ritmo[Math.floor(i/4)],'ritmo do rival '+i+': '+n)}
console.log('Proteção e agressividade OK')
}

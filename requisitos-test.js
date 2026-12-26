// Exigências do castelo: poucas por nível, variadas, sempre possíveis, do nível 1 ao 40.
const A=require('node:assert/strict')
const nivelMax=MAX_LEVEL
// 1) A tabela cobre todos os níveis, com uma a três exigências, e nunca pede a mesma combinação de construções em níveis seguidos.
const vistas=new Set();let repetidas=0,anterior=''
for(let l=2;l<=nivelMax;l++){
  const req=castleNeeds(l);A.ok(req.length>=1&&req.length<=3,'castelo '+l);const chave=req.map(x=>x[0]).sort().join()
  if(chave===anterior)repetidas++;anterior=chave;req.forEach(x=>vistas.add(x[0]))
  for(const [t,n] of req){
    A.ok(t!==undefined&&t>0,'tipo desconhecido no castelo '+l)
    A.ok(n<=l-1,'castelo '+l+' pede '+names[t]+' '+n+', acima do castelo atual')
    A.ok(UNLOCKS[slotsOf(t)[0]].nivel<=l-1,'castelo '+l+' pede '+names[t]+', ainda bloqueada')
  }
}
A.equal(repetidas,0);A.ok(vistas.size>=14,'só '+vistas.size+' construções diferentes')
// Não é "tudo em todo nível": nenhuma construção aparece em mais da metade dos níveis.
for(const t of vistas){let n=0;for(let l=2;l<=nivelMax;l++)if(castleNeeds(l).some(x=>x[0]===t))n++;A.ok(n<=nivelMax/2+1,names[t]+' em '+n)}
// 2) Partida real: seguindo só o próximo passo indicado pelo jogo, o castelo chega ao nível máximo com terreno para tudo.
{
  const s=pioneerWorld(Date.UTC(2026,11,26));s.bots=[];s.perfil.registrado=true
  let passos=0
  while(s.levels[0]<nivelMax){
    A.ok(++passos<4000,'sem saída no castelo '+s.levels[0])
    const alvo=nextInvestment(s,0);A.ok(alvo,'sem próximo passo no castelo '+s.levels[0])
    s.r=s.r.map(()=>cap(s));const d=plan(s,alvo.i);A.deepEqual(d.req,[],'passo indicado ainda trancado: '+names[alvo.i])
    if(alvo.i&&s.layout&&s.layout[alvo.i]===null){const lote=suggestParcel(s,alvo.i);A.ok(lote!==null&&lote!==undefined,'sem terreno para '+names[alvo.i]+' no castelo '+s.levels[0]);s.layout[alvo.i]=lote}
    // Custo sempre pagável: cabe no armazém daquele momento ou o armazém ainda pode crescer.
    A.ok(d.cost.every(v=>v<=cap(s))||s.levels[4]<s.levels[0],'custo de '+names[alvo.i]+' não cabe no castelo '+s.levels[0])
    s.levels[alvo.i]++
  }
  console.log('Castelo 1 a '+nivelMax+' em '+passos+' obras, sem impasse')
}
// 3) Partidas antigas: nada é rebaixado e o nível já alcançado continua valendo mesmo sem as exigências novas.
{
  const s=pioneerWorld(Date.UTC(2026,11,26));s.levels[0]=12;s.levels[12]=11;const antes=s.levels.slice();simulate(s,s.t+60000);A.deepEqual(s.levels,antes);A.ok(valid(s))
  A.ok(plan(s,0).req.length>0);A.ok(plan(s,12).req.length===0)
}
console.log('Exigências do castelo OK: '+vistas.size+' construções diferentes ao longo da progressão')

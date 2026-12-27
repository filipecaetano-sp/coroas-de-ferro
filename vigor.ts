// Vigor: fôlego das expedições contra criaturas. Um registro por governante ({n, t}): n pontos no instante t.
// O valor atual é sempre calculado pelo relógio da partida, então a recuperação vale com o jogo fechado e um
// servidor chega ao mesmo número. Pontos de uma marcha a caminho ficam RESERVADOS (na própria marcha) e só saem
// da conta quando a batalha começa: voltar antes, ou não achar o alvo, não custa nada nem devolve em dobro.
const VIGOR=RULES.vigor
// Partidas anteriores à 0.67.0 não têm o registro: valem a barra cheia, como um reino novo.
const vigorRegistro=(s:any)=>s.vigor||{n:VIGOR.maximo,t:s.t}
// Pontos presos em marchas e preparos que ainda não lutaram.
const vigorReserva=(s:any)=>s.jobs.reduce((n:number,j:any)=>n+(j.kind!=='back'&&j.vigor||0),0)
function vigorTotal(s:any,t=s.t){
  const v=vigorRegistro(s)
  return v.n>=VIGOR.maximo?v.n:Math.min(VIGOR.maximo,v.n+Math.floor(Math.max(0,t-v.t)/VIGOR.regeneraMs))
}
const vigorLivre=(s:any)=>Math.max(0,vigorTotal(s)-vigorReserva(s))
// Traz o registro para agora sem perder a fração do próximo ponto.
function vigorAcerta(s:any){
  const v=vigorRegistro(s),n=vigorTotal(s)
  s.vigor={...v,n,t:n>=VIGOR.maximo?s.t:v.t+(n-v.n)*VIGOR.regeneraMs}
  return s.vigor
}
const vigorDia=(s:any)=>s.vigor?.dia?.d===periodDay(s.t)?s.vigor.dia.n:0
// Quanto ainda dá para beber agora: respeita o teto da barra e o limite do dia.
const vigorCabe=(s:any)=>Math.max(0,Math.min(VIGOR.maximo-vigorTotal(s),VIGOR.pocaoPorDia-vigorDia(s)))
function vigorSoma(s:any,pontos:number,pocao=false){
  check(Number.isSafeInteger(pontos)&&pontos>0,'INVALID')
  if(pocao)check(pontos<=vigorCabe(s),'VIGOR_LIMIT')
  const v=vigorAcerta(s)
  v.n=Math.min(VIGOR.teto,v.n+pontos)
  if(pocao)v.dia={d:periodDay(s.t),n:vigorDia(s)+pontos}
}
// Cobrança única, no começo da batalha. A marca sai da marcha: a mesma ordem nunca é cobrada duas vezes.
function vigorCobra(s:any,j:any){
  const custo=j.vigor||0
  if(!custo)return 0
  const v=vigorAcerta(s)
  v.n=Math.max(0,v.n-custo);delete j.vigor;j.gasto=custo
  return custo
}
// Tudo o que o indicador e o painel mostram.
function vigorInfo(s:any){
  const total=vigorTotal(s),v=vigorRegistro(s),cheio=total>=VIGOR.maximo,reserva=vigorReserva(s)
  const proximo=cheio?0:v.t+(total-v.n+1)*VIGOR.regeneraMs-s.t
  return {total,livre:Math.max(0,total-reserva),reserva,maximo:VIGOR.maximo,teto:VIGOR.teto,cheio,proximoMs:proximo,cheioMs:cheio?0:proximo+(VIGOR.maximo-total-1)*VIGOR.regeneraMs,cabe:vigorCabe(s),bebido:vigorDia(s),porDia:VIGOR.pocaoPorDia}
}
function validVigor(s:any){
  const v=s.vigor,nat=(n:any)=>Number.isSafeInteger(n)&&n>=0
  if(v===undefined)return s.jobs.every((j:any)=>!j.vigor)||vigorReserva(s)<=VIGOR.maximo
  return !!v&&typeof v==='object'&&nat(v.n)&&v.n<=VIGOR.teto&&nat(v.t)&&v.t<=s.t&&(v.dia===undefined||nat(v.dia.d)&&nat(v.dia.n)&&v.dia.n<=VIGOR.pocaoPorDia)&&vigorReserva(s)<=vigorTotal(s)
}

// Simula um jogador de um perfil, sem nenhum recurso de graça, e mede progressão, saques e perdas.
// Uso: cat core.js balance-sim.js | PERFIL=casual SEMENTE=0 DIAS=90 node
// Perfis: iniciante casual inativo economico militar defensivo agressivo rico derrotas retorno acelerador
{
const perfil=process.env.PERFIL||'casual',semente=+(process.env.SEMENTE||0),dias=+(process.env.DIAS||90)
// papel = prioridade da IA que joga no lugar da pessoa; cada = intervalo entre visitas, em horas.
const P={iniciante:{papel:0,cada:12},casual:{papel:0,cada:8},inativo:{papel:0,cada:8,ate:15},economico:{papel:0,cada:1},
  militar:{papel:1,cada:2},defensivo:{papel:1,cada:4,sem:['march']},agressivo:{papel:3,cada:2},
  rico:{papel:0,cada:4,sem:['train','trap','march']},derrotas:{papel:0,cada:6,sem:['train','trap'],fraco:true},
  retorno:{papel:0,cada:4,ausente:[15,45]},acelerador:{papel:0,cada:1,itens:true}}[perfil]
const w=pioneerWorld(semente*3600000*7);ensureLayout(w);const t0=w.t
const M={saques:[],perdido:0,mortos:0,maxEm24h:0}
const _cidade=cityArrival
cityArrival=function(mundo,s,j){
  const alvo=town(mundo,j.p),meu=alvo===mundo&&s!==mundo&&j.action==='raid'
  const r0=meu?sum(mundo.r):0,a0=meu?sum(mundo.dead):0
  _cidade(mundo,s,j)
  if(meu){const t=(mundo.t-t0)/3600000,perdido=r0-sum(mundo.r);M.saques.push({t,perdido,mortos:sum(mundo.dead)-a0});M.perdido+=perdido;M.mortos+=sum(mundo.dead)-a0}
}
const _agir=act
act=function(s,type,d,wr){
  if(s===w&&P.sem?.includes(type))throw Error('PERFIL')
  if(s===w&&type==='build'&&!d.lot&&!s.levels[d.i])d={...d,lot:suggestParcel(s,d.i)}
  return _agir(s,type,d,wr)}
const _pacto=proposePact;proposePact=(mundo,b,i)=>b===mundo?false:_pacto(mundo,b,i)
if(P.fraco){w.army=[20,0,0,0]}
const linha=dia=>{const L=w.bots.map(b=>b.levels[0]).sort((a,b)=>a-b);const janela=M.saques.filter(x=>x.t>(dia-15)*24)
  return {dia,castelo:w.levels[0],rivais:L[0]+'-'+L[11],exercito:sum(w.army),recursos:Math.round(sum(w.r)/1000),producaoHora:Math.round([0,1,2,3].reduce((a,k)=>a+rate(w,k),0)),saques:M.saques.length,porDia15:+(janela.length/15).toFixed(2),perdidoMil:Math.round(M.perdido/1000),mortos:M.mortos,filas:w.jobs.length}}
const ini=Date.now(),marcos=[1,3,7,15,30,60,90,180].filter(d=>d<=dias),saida=[]
let h=0
while(marcos.length){
  h+=P.ate&&h/24>=P.ate?24:P.cada;const dia=h/24
  const fora=P.ausente&&dia>P.ausente[0]&&dia<=P.ausente[1]
  if(fora){const volta=P.ausente[1]*24;simulate(w,t0+volta*3600000);h=volta}
  else simulate(w,t0+h*3600000)
  if(!valid(w))throw Error('partida inválida no dia '+dia)
  if(!(P.ate&&dia>P.ate)&&!fora){
    if(P.itens&&h%24===0){for(const id of ['speed300'])try{modifyItem(w,id,6)}catch{}}
    if(P.itens)for(const j of w.jobs.filter(j=>['build','train','tech'].includes(j.kind))){try{act(w,'useItem',{item:'speed300',n:1,i:j.id},w)}catch{}}
    turnBot(w,w,P.papel)
    for(const t of ['claimDaily','claimWeekly','dailyItem','reward','claimLord'])for(let i=0;i<3;i++)try{act(w,t,{i},w)}catch{}
    if(w.goals===undefined||true)for(let i=0;i<GOALS.length;i++)try{act(w,'goal',{i},w)}catch{}
    for(const b of [w,...w.bots])if([...b.r,...b.army].some(v=>!(v>=0)))throw Error('número inválido no dia '+dia)
  }
  while(marcos.length&&dia>=marcos[0])saida.push(linha(marcos.shift()))
}
for(const x of M.saques)M.maxEm24h=Math.max(M.maxEm24h,M.saques.filter(y=>y.t>=x.t&&y.t<x.t+24).length)
console.log(JSON.stringify({perfil,semente,maxEm24h:M.maxEm24h,segundos:Math.round((Date.now()-ini)/1000)}))
for(const l of saida)console.log(' ',Object.entries(l).map(([k,v])=>k+'='+v).join(' '))
}

// Classificações separadas. Poder acumulado (o que a cidade construiu) e força efetiva (o que pode
// lutar agora) são medidas diferentes e nunca se misturam.
const RANKINGS=[
  {id:'poder',nome:'Poder total',desc:'Construções, pesquisas e todas as tropas, inclusive feridos.'},
  {id:'forca',nome:'Força militar',desc:'Só tropas aptas, com o equipamento e as pesquisas atuais. Feridos não contam.'},
  {id:'desenvolvimento',nome:'Desenvolvimento',desc:'Somente construções e pesquisas.'},
  {id:'abates',nome:'Abates',desc:'Soldados de outras cidades derrotados. Contam até 2 batalhas por adversário a cada dia.'},
  {id:'coleta',nome:'Coleta',desc:'Recursos trazidos do mapa.'},
  {id:'eventos',nome:'Eventos',desc:'5 pontos por coroa e 1 por participação nas temporadas recentes da capital.'},
  {id:'conquistas',nome:'Conquistas',desc:'Fortes tomados. O mesmo forte conta uma vez por dia.'},
  {id:'vitorias',nome:'Vitórias',desc:'Batalhas vencidas contra o reino.'},
  {id:'fortes',nome:'Territórios',desc:'Terras dominadas neste momento.'},
  {id:'nivel',nome:'Nível',desc:'Nível do governante.'},
]
const batalhasPorAdversario=2
// Registro diário contra inflação artificial de pontos.
function fama(b){
  const dia=gameDay(b.t)
  if(!b.fame||b.fame.day!==dia)b.fame={day:dia,vs:{},forts:[],ruins:[],drops:0}
  return b.fame
}
function validFame(f){
  return !!f&&Number.isSafeInteger(f.day)&&f.day>=0&&!!f.vs&&typeof f.vs==='object'&&!Array.isArray(f.vs)&&
    Object.values(f.vs).every((n:any)=>Number.isSafeInteger(n)&&n>=0)&&Array.isArray(f.forts)&&f.forts.every(p=>typeof p==='string')&&
    (f.ruins===undefined||Array.isArray(f.ruins)&&f.ruins.every(p=>typeof p==='string'))&&(f.drops===undefined||Number.isSafeInteger(f.drops)&&f.drops>=0)
}
function honrar(w,quem,contra,abates){
  if(!(abates>0))return
  const k=governors(w).indexOf(contra),f=fama(quem)
  if(k<0||(f.vs[k]||0)>=batalhasPorAdversario)return
  f.vs[k]=(f.vs[k]||0)+1
  bump(quem,'honra',abates)
}
function registrarConquista(s,p){
  const f=fama(s),chave=String(p)
  if(f.forts.includes(chave))return
  f.forts.push(chave)
  bump(s,'conquistas',1)
}
function forcaMilitar(b){
  const kit=combatKit(b),aptas=[b.army,...b.jobs.filter(j=>j.p&&j.a).map(j=>j.a)]
  return Math.round(aptas.reduce((n,a)=>n+a.reduce((m,q,u)=>m+q*(stats[u][0]*kitPower(kit,u,0)+stats[u][1]*kitPower(kit,u,1)),0),0))
}
// Online, força e desenvolvimento dos outros chegam em faixas de 15%: o número exato entregaria as tropas que só um batedor revela.
const emFaixa=(n:number)=>n>0?Math.round(1.15**Math.round(Math.log(n)/Math.log(1.15))/10)*10:0
const RANKING_RESERVADO=['forca','desenvolvimento','abates','coleta','conquistas']
function rankValue(w,b,id:string){
  if(b.aprox&&Object.hasOwn(b.aprox,id))return b.aprox[id]
  if(id==='poder')return power(b)
  if(id==='forca')return forcaMilitar(b)
  if(id==='desenvolvimento')return sum(b.levels)*100+sum(b.tech)*70
  if(id==='abates')return b.stats?.honra||0
  if(id==='coleta')return b.stats?.coleta||0
  if(id==='conquistas')return b.stats?.conquistas||0
  if(id==='eventos'){const i=governors(w).indexOf(b);return w.imperialHistory.reduce((n,h)=>n+(h.winner===i?5:0)+(h.entries.includes(i)?1:0),0)}
  if(id==='vitorias')return b.region.wins
  if(id==='fortes')return b.estates.lands.length
  if(id==='nivel')return lordLevel(b)
  return 0
}
// Empates mantêm a ordem de fundação das cidades.
// Quem escondeu os próprios números não aparece nas listas que os mostrariam.
const rankTable=(w,id:string)=>governors(w).map((b,i)=>({i,b})).filter(x=>noMapa(x.b)&&(!x.b.reservado||!RANKING_RESERVADO.includes(id))).map(x=>({...x,value:rankValue(w,x.b,id)})).sort((a,b)=>b.value-a.value||a.i-b.i)

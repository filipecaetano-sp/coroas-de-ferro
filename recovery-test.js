// Saves com registros defeituosos não podem travar o jogo nem perder o restante do progresso.
{
const ok=(c,m)=>{if(!c)throw Error(m)}
const base=()=>{const w=pioneerWorld(0);w.levels=w.levels.map((_,i)=>!i?10:UNLOCKS[i].nivel<=10&&i<16?8:0);ensureLayout(w);w.army=[200,100,50,10];w.r=[5000,5000,5000,5000];w.inventory={speed300:3};w.lordXP=900;ok(valid(w),'preparo');return w}
const casos=[
  ['correio vazio',w=>w.mail.push({})],
  ['correio nulo',w=>w.mail.push(null)],
  ['relatório sem tropas',w=>w.mail.push({title:'x',id:1,start:0,end:0,q:'Lia',p:[1,1]})],
  ['tropa NaN',w=>w.army[1]=NaN],
  ['recurso negativo',w=>w.r[0]=-5],
  ['item desconhecido',w=>w.inventory.naoExiste=4],
  ['fila sem custo',w=>{act(w,'train',{i:0,n:10});delete w.jobs[0].cost}],
  ['fila duplicada',w=>{act(w,'train',{i:0,n:10});w.jobs.push(structuredClone(w.jobs[0]))}],
  ['prazo vencido',w=>{act(w,'train',{i:0,n:10});w.jobs[0].end=-1}],
  ['layout sobreposto',w=>w.layout[1]=w.layout[5]],
  ['estratégia ausente',w=>w.strategy={}],
  ['atividade quebrada',w=>w.activity.daily=null],
  ['rival destruído',w=>w.bots[3]={base:[0,0]}],
  ['capital sem ocupante',w=>w.cup.owner=4],
  ['pesquisa acima do limite',w=>w.tech[2]=40],
]
for(const [nome,estraga] of casos){
  const w=base();estraga(w)
  ok(!valid(w),nome+': o defeito deveria reprovar')
  const fixed=repairSave(w)
  ok(fixed,nome+': sem reparo')
  const s=fixed.world
  ok(valid(s),nome+': reparo inválido')
  ok(s.levels[0]===10&&s.lordXP===900&&s.inventory.speed300===3,nome+': progresso perdido '+JSON.stringify([s.levels[0],s.lordXP,s.inventory]))
  if(nome!=='tropa NaN')ok(s.army[0]>=190&&s.army[2]===50,nome+': tropas perdidas '+s.army)
  simulate(s,3600000);ok(valid(s),nome+': quebra ao simular')
}
// a mesma ordem gravada duas vezes não devolve nada (antes devolvia o custo: treino de graça)
{const w=base();act(w,'train',{i:0,n:10});const pago=w.r[1];w.jobs.push(structuredClone(w.jobs[0]))
 const s=repairSave(w).world;ok(s.jobs.length===1&&s.r[1]===pago,'recompensa por duplicata: '+[s.jobs.length,s.r[1],pago])}
{const w=base();w.army=[200,0,0,0];act(w,'march',{p:first,a:[40,0,0,0],action:'attack'},w);w.jobs.push(structuredClone(w.jobs[0]))
 const s=repairSave(w).world;ok(s.jobs.length===1&&s.army[0]===160,'tropas duplicadas: '+s.army[0])}
// fila com conteúdo próprio e inválida devolve o que custou
{const w=base();act(w,'train',{i:0,n:10});const pago=w.r[1],custo=w.jobs[0].cost[1];w.jobs[0].kind='x'
 const s=repairSave(w).world;ok(!s.jobs.length&&s.r[1]===pago+custo,'devolução: '+[s.r[1],pago,custo])}
// identificador danificado é trocado e a ordem continua
{const w=base();act(w,'train',{i:0,n:10});w.jobs[0].id={};const s=repairSave(w).world;ok(s.jobs.length===1&&valid(s),'identificador')}
// um Castelo ilegível não rebaixa a cidade
for(const ruim of ['10',NaN,null,-1,1]){const w=base();const antes=sum(w.levels);w.levels[0]=ruim;const s=repairSave(w,base()).world
 ok(s.levels[0]===10&&sum(s.levels)===antes,'castelo '+ruim+': '+[s.levels[0],sum(s.levels),antes])}
// texto numérico é o mesmo número; valor absurdo vem da cópia anterior
{const w=base();w.r[0]='5000';w.r[1]=1e300;const c=base();c.r[1]=4321;const s=repairSave(w,c).world;ok(s.r[0]===5000&&s.r[1]===4321,'recursos '+s.r)}
// registro ruim do torneio de um rival não troca o rival por outro novo
{const w=base();for(let h=1;h<=200;h++)simulate(w,h*900000);const n=sum(w.bots[2].levels),a=sum(w.bots[2].army);w.bots[2].cup.lastDispatch[9]=1e300
 const s=repairSave(w).world;ok(sum(s.bots[2].levels)===n&&sum(s.bots[2].army)===a,'rival substituído')}
// reparar de novo não muda nada
{const w=base();w.army[1]=NaN;w.mail.push({});const s=repairSave(w).world,t=repairSave(s);ok(t&&!t.notes.length&&JSON.stringify(t.world)===JSON.stringify(s),'idempotência '+t?.notes)}
// estrutura irrecuperável não é "consertada" apagando o jogador
ok(repairSave({bots:[]})===null&&repairSave(null)===null,'irrecuperável')
// um evento que lança erro não trava o relógio: o modo seguro isola só a fila defeituosa
{const w=base();act(w,'train',{i:0,n:10});const fim=w.jobs[0].end,real=finish
 finish=(s,j,x)=>{if(j.kind==='train')throw Error('defeito simulado');return real(s,j,x)}
 let erro='';try{simulate(structuredClone(w),fim)}catch(e){erro=e.message}
 ok(erro==='defeito simulado','modo normal acusa')
 const s=structuredClone(w),r=s.r[1];simulate(s,fim,true)
 ok(valid(s)&&!s.jobs.length&&s.r[1]>r&&simFaults.length>0,'modo seguro '+[valid(s),s.jobs.length])
 finish=real}
// texto importado não vira marcação
{const w=base();w.mail.push({title:'<img src=x onerror=alert(1)>',nota:'a"b'});scrubText(w)
 ok(w.mail[0].title==='img src=x onerror=alert(1)'&&w.mail[0].nota==='ab','limpeza de texto')}
console.log('Recuperação de partidas OK')
}

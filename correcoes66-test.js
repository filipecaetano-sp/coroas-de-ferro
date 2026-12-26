// Defeitos corrigidos na 0.66.0: cada bloco reproduz a situação que falhava.
const A=require('node:assert/strict')
const T0=Date.UTC(2026,11,26)
function mundo(){
  const w=newWorld(T0);w.bots.forEach(b=>{b.next=9e15;b.jobs=[]})
  for(const b of [w,w.bots[0],w.bots[1]]){b.levels[0]=12;b.levels[3]=10;b.levels[12]=10;b.levels[15]=8;b.levels[13]=8;b.region.shield=0;b.region.peace=0;b.region.clan=-1;b.army=[400,200,100,0];b.r=[1e6,1e6,1e6,1e6]}
  delete w.alliances;ensureAlliances(w);w.used={};return w
}
const ponto=(w,k=0,l=3)=>{for(let r=2;r<30;r++)for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){const p=[w.base[0]+dx,w.base[1]+dy];if(inRealm(p)&&tile(p).k===k&&tile(p).l>=l&&!town(w,p))return p}}
const anda=(w,t)=>{w.bots.forEach(b=>b.next=9e15);simulate(w,t);w.bots.forEach(b=>b.next=9e15)}
const chega=(w,b,q='gather')=>{const j=b.jobs.find(x=>x.p&&x.kind==='out');anda(w,j.end);return b.jobs.find(x=>x.id===j.id)}
// ---- estoque dos pontos acompanha o nível ----
for(const k of [0,1,2,3]){const e=RULES.mundo.estoque[k];A.equal(e.length,5);for(let l=1;l<5;l++)A.ok(e[l]>e[l-1]);const w=mundo();for(let l=1;l<5;l++){const p=ponto(w,k,l);if(p)A.equal(nodeCapacity(p),e[tile(p).l-1])}}
// ---- conquistar um ponto e ficar colhendo conta como batalha vencida ----
{
  const w=mundo(),b=w.bots[0],p=ponto(w);b.army=[20,0,0,0];act(b,'march',{p,a:[20,0,0,0],action:'gather'},w);anda(w,b.jobs[0].end);A.equal(b.jobs[0].kind,'hold')
  syncActivity(w);const i=dailyTasks.findIndex(d=>/batalh|combat|vit/i.test(d[0]));A.ok(i>=0);const antes=w.activity.daily[i]
  act(w,'march',{p,a:[400,200,100,0],action:'attack',confirm:true},w);const j=chega(w,w);A.equal(j.kind,'hold');A.equal(j.venceu,true)
  anda(w,j.end);const v=w.jobs.find(x=>x.id===j.id);anda(w,v.end);A.ok(!w.jobs.some(x=>x.p));A.ok(w.activity.daily[i]>antes||w.activity.daily[i]>=dailyGoal(w,i),'a tarefa de batalha avançou')
  // carga tomada nunca passa do que o derrotado carregava nem se multiplica
  A.ok(valid(w))
}
// ---- forja com arsenal cheio: o tempo não trava, custo e materiais voltam; a recuperação também devolve a fila perdida ----
{
  const w=pioneerWorld(T0);ensureLayout(w);w.bots.forEach(b=>b.next=9e15);for(const i of [0,1,5,6,7,4,12,FERRARIA])w.levels[i]=30;w.levels[8]=10;delete w.layout;delete w.cityLayoutRevision;ensureLayout(w)
  w.r=[1e6,1e6,1e6,1e6];w.inventory.mat1=100;w.lordXP=lordXPFor(LORD_MAX);act(w,'forge',{i:0,line:0,rarity:0,tier:0},w)
  const j=w.jobs.find(x=>x.kind==='forge'),r=w.r.slice(),m=itemCount(w,'mat1'),perdida=structuredClone(w)
  while(w.gear.items.length<RULES.equipamento.maximo)addGear(w,0,0,0,0)
  anda(w,j.end);A.equal(w.jobs.length,0);A.equal(w.gear.items.length,RULES.equipamento.maximo);A.equal(itemCount(w,'mat1'),m+j.mats.n);A.ok(j.cost.every((v,k)=>w.r[k]>=r[k]+v));A.ok(valid(w))
  // fila de forja ilegível num save danificado: os materiais voltam
  perdida.jobs.find(x=>x.kind==='forge').line=77;A.ok(!valid(perdida));const v=repairSave(perdida);A.ok(v);A.ok(!v.world.jobs.some(x=>x.kind==='forge'));A.equal(itemCount(v.world,'mat1'),m+j.mats.n)
}
// ---- os dois lados aniquilados no ponto: o mesmo relatório para os dois, sem vitória contada ----
{
  const w=mundo(),b=w.bots[0],p=ponto(w);let visto=false
  for(let n=30;n<=60&&!visto;n++){
    const x=structuredClone(w),y=x.bots[0];y.army=[40,0,0,0];act(y,'march',{p,a:[40,0,0,0],action:'gather'},x);anda(x,y.jobs[0].end)
    x.army=[n,0,0,0];const antes=x.region.wins;act(x,'march',{p,a:[n,0,0,0],action:'attack',confirm:true},x);chega(x,x)
    const m=x.mail.find(m=>m.battle&&same(m.p,p)),o=y.mail.find(m=>m.battle&&same(m.p,p));if(!m||!o)continue
    A.equal(o.title,{'Ponto conquistado':'Ponto perdido','Ataque ao ponto repelido':'Ponto defendido','Ponto sem sobreviventes':'Ponto sem sobreviventes'}[m.title],'os dois lados contam a mesma batalha')
    A.equal(x.region.wins,antes+(m.title==='Ponto conquistado'?1:0));if(m.title==='Ponto sem sobreviventes')visto=true
  }
  A.ok(visto,'o caso de aniquilação dos dois lados foi exercitado');void b
}
// ---- VIP gratuito se renova com o dia e a semana completos ----
{
  const w=pioneerWorld(T0);w.bots.forEach(b=>b.next=9e15);vipIniciar(w);w.vip.ativoAte=w.t;const pts=w.vip.pontos
  syncActivity(w);w.activity.daily=dailyTasks.map((_,i)=>dailyGoal(w,i));act(w,'claimDaily',{i:2},w)
  A.equal(w.vip.ativoAte-w.t,VIP.fontes.dia.horas*3600000);A.equal(w.vip.pontos-pts,VIP.fontes.dia.pontos);A.throws(()=>act(w,'claimDaily',{i:2},w),/REQUIREMENT/)
  w.activity.weekly=weeklyEvent(w).goals[2];act(w,'claimWeekly',{i:2},w);A.equal(w.vip.ativoAte-w.t,(VIP.fontes.dia.horas+VIP.fontes.semana.horas)*3600000)
  A.ok(valid(w));A.ok(vipView(w).ativo)
}
// ---- contas humanas têm ficha própria; rivais nunca ----
{
  const w=mundo(),b=w.bots[0];fichaPessoal(b);A.ok(!valid(w),'rival com ficha pessoal é inválido');b.human=true;A.ok(valid(w));A.ok(b.story&&b.perfil&&b.vip)
  b.vip.diaria=undefined;act(b,'vip',{op:'diario'},w);A.throws(()=>act(b,'vip',{op:'diario'},w));A.throws(()=>act(w.bots[1],'vip',{op:'diario'},w),/FORBIDDEN/);A.ok(valid(w))
  const volta=repairSave(structuredClone(w));A.ok(volta&&volta.world.bots[0].vip,'a recuperação não apaga a ficha de quem é pessoa')
}
// ---- relógio atrasado e aparelho que recusa guardar preferências: o tempo do jogo continua ----
{
  const antes=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw Error('QuotaExceededError')}})
  try{
    let agora=500000;const relogio=()=>agora,salvo=1000000
    A.equal(gameNow(salvo,0,relogio),salvo);agora+=700;A.equal(gameNow(salvo,0,relogio),salvo+700,'o tempo não pode parar');agora+=300;A.equal(gameNow(salvo+700,0,relogio),salvo+1000)
    agora=2000000;A.equal(gameNow(salvo,0,relogio),agora,'alcançado o jogo, vale o relógio real')
  }finally{if(antes)Object.defineProperty(globalThis,'localStorage',antes);else delete globalThis.localStorage}
}
console.log('correções 0.66 OK')

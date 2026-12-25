// Conta gratuita simulada com as próprias regras do jogo: só produção, sem itens, saques ou coleta no mapa.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const c=vm.createContext({console,structuredClone,assert,process})
vm.runInContext(fs.readFileSync('core.js','utf8')+String.raw`
const H=3600000
function chain(s,i,seen=new Set()){
  assert(!seen.has(i),'dependência circular em '+names[i])
  seen.add(i)
  const d=plan(s,i)
  for(const [k,l] of d.req)if(bestLevel(s,k)<l){
    const j=slotsOf(k).reduce((a,b)=>s.levels[b]>s.levels[a]?b:a,slotsOf(k)[0])
    return chain(s,j,seen)
  }
  return i
}
function simulate(name,gap,army,maxDays){
  let w=pioneerWorld(0),s=w;delete s.layout;s.bots=[]
  const marks={},stuck={last:0,worst:0,at:0}
  let t=0,negative=0
  while(s.levels[0]<MAX_LEVEL&&t<maxDays*24*H){
    // Sessão a cada "gap" horas; obras de até 5 min são concluídas de graça na própria sessão.
    for(const j of s.jobs)if(j.end-t<=FREE_SECONDS*1000)j.end=t
    const quick=s.jobs.some(j=>j.end<=t)
    if(!quick)t+=gap*H
    // recolhe a cada sessão
    advance(s,t)
    const got=s.stock.map(v=>Math.floor(v/H));s.r=s.r.map((v,k)=>v+got[k]);s.stock=s.stock.map((v,k)=>v-got[k]*H)
    if(army&&!quick){const want=Math.min(army*s.levels[0],armySpace(s));if(want>0&&s.r[1]>want*40){const x=train(s,0,want);if(x.cost.every((v,k)=>s.r[k]>=v)){s.r=s.r.map((v,k)=>v-x.cost[k]);s.army[0]+=want}}}
    for(let guard=0;guard<6;guard++){
      const q=freeBuildQueue(s);if(!q)break
      const busy=i=>s.jobs.some(j=>j.kind==='build'&&j.i===i)
      const ready=i=>{const d=plan(s,i);return !busy(i)&&s.levels[i]<MAX_LEVEL&&!d.req.length&&d.cost.every((v,k)=>s.r[k]>=v)?d:null}
      let pick=null
      const goal=chain(s,0)
      const producers=names.map((_,i)=>i).filter(i=>PRODUCES[typeOf(i)]!==undefined&&!castleLock(s,i))
      // 1) nova unidade produtora  2) caminho do castelo  3) produtora mais atrasada
      pick=producers.find(i=>!s.levels[i]&&ready(i))
      if(pick===undefined&&ready(goal))pick=goal
      if(pick===undefined){
        const lack=plan(s,goal).cost.map((v,k)=>(v-s.r[k])/Math.max(1,rate(s,k)))
        pick=producers.filter(i=>s.levels[i]<s.levels[0]&&ready(i)).sort((a,b)=>lack[PRODUCES[typeOf(b)]]-lack[PRODUCES[typeOf(a)]]||s.levels[a]-s.levels[b])[0]
      }
      if(pick===undefined)break
      const d=plan(s,pick);s.r=s.r.map((v,k)=>v-d.cost[k])
      s.jobs.push({kind:'build',q,i:pick,cost:d.cost,id:++s.id,start:t,end:t+d.sec*1000})
    }
    assert(s.r.every(v=>v>=0),'recurso negativo')
    if(rate(s,1)<upkeepPerHour(s))negative++
    if(!marks[s.levels[0]]){marks[s.levels[0]]=+(t/H/24).toFixed(2);stuck.last=t}
    else if(t-stuck.last>stuck.worst){stuck.worst=t-stuck.last;stuck.at=s.levels[0]}
  }
  return {name,castelo:s.levels[0],dias:+(t/H/24).toFixed(1),marcos:[2,5,8,10,13,16,20,25,30,35,40].map(l=>l+':'+(marks[l]??'-')).join(' '),
    maiorEsperaDias:+(stuck.worst/H/24).toFixed(1),noNivel:stuck.at,saldoNegativo:negative,fazendas:unitCount(s,5),exercito:s.army[0]}
}
for(const args of [['iniciante',8,0,1500],['intermediário',4,5,1500],['avançado',1,10,1500]]){
  const r=simulate(...args);console.log(JSON.stringify(r));assert(r.castelo===MAX_LEVEL,'progressão travada: '+r.name)
}
// Offline: um salto longo dá o mesmo resultado de muitos passos curtos.
const a=pioneerWorld(0);delete a.layout;a.bots=[];a.levels[5]=8;a.army=[900,0,0,0];a.r=[0,3000,0,0]
const b=structuredClone(a);accrueStock(a,200*H);for(let k=1;k<=20000;k++)accrueStock(b,k*H/100)
assert.deepEqual([a.r[1],a.stock[1],a.foodCarry],[b.r[1],b.stock[1],b.foodCarry]);assert(a.r[1]>=0)
const p=pioneerWorld(0);p.bots=[];accrueStock(p,24*365*H)
for(let k=0;k<4;k++)assert(p.stock[k]<=produceCap(p,k)*H,'acúmulo acima de 10 h')
// Custos nunca caem de um nível para o outro e nenhuma pedra/ferro antes do desbloqueio.
for(let t=0;t<17;t++)for(let l=2;l<=MAX_LEVEL;l++){const x=levelCost(t,l),y=levelCost(t,l-1);assert(x.cost.reduce((n,v)=>n+v)>=y.cost.reduce((n,v)=>n+v),'custo caiu '+t+' '+l);assert(x.sec>=y.sec)}
for(let l=2;l<=10;l++)assert.equal(levelCost(0,l).cost[2]+levelCost(0,l).cost[3],0)
console.log('offline, limites e curvas PASS')
`,c)

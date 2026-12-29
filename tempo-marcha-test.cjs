// Tempos de marcha: formatos, hora marcada no fuso do Brasil, ida igual à volta e relógio do reino com o aparelho errado.
// Uso: node tempo-marcha-test.cjs
process.env.TZ='America/Sao_Paulo'
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),read=f=>fs.readFileSync(f,'utf8'),corte=(f,a,b)=>{const t=read(f),i=t.indexOf(a),j=t.indexOf(b,i);assert(i>=0&&j>i,f+': '+a);return t.slice(i,j)}
let agora=5000
const c=vm.createContext({console,structuredClone,assert,Date,performance:{now:()=>agora},passa:ms=>{agora+=ms},setTimeout,clearTimeout,AbortController,fetch:()=>{}})
vm.runInContext(read('core.js')+`\nlet s=pioneerWorld(Date.UTC(2027,0,5,2,30,0)),world=0;const onlineErro=e=>Error(e),onlineFalha=(a,e)=>{throw e},ONLINE_RITMO={ligado:15000,desligado:4000}\n`+
  corte('ui.js','function duration(','// Situação dos lotes, em palavras')+corte('ui.js','function shortTime','\n')+'\n'+corte('online.js','function onlineAplica(','// ---------- ligação com o reino')+corte('online.js','class OnlineGateway{','\n}\n')+'\n}\n'+'\nglobalThis.OG=OnlineGateway',c)
vm.runInContext(`
for(const [ms,t] of [[0,'0s'],[1,'1s'],[45000,'45s'],[59001,'1m'],[60000,'1m'],[150000,'2m 30s'],[3599000,'59m 59s'],[3600000,'1h'],[4500000,'1h 15m'],[86400000,'1d'],[187200000,'2d 4h'],[-9000,'0s']])assert.equal(duration(ms),t)
assert.equal(shortTime(150000),'2m')
// 23:30 em São Paulo: a chegada depois da meia-noite traz a data do aparelho, não a de Londres.
assert.equal(horaMarcada(s.t+600000),'23:40');assert.equal(horaMarcada(s.t+3600000),'05/01 00:30')
// Ida e volta pela mesma régua, em toda missão que parte da cidade.
{
  const w=pioneerWorld(1.8e12);ensureLayout(w);w.army=[400,200,100,20];w.levels[0]=9;let n=0
  for(let q=0;q<3000&&n<12;q+=7){const p=[w.base[0]-27+q%55,w.base[1]-27+Math.floor(q/55)]
    if(!inRealm(p)||!(tile(p).k>=0&&tile(p).k<4))continue
    const x=structuredClone(w);try{act(x,'march',{p,a:[50,10,0,0],action:'gather'})}catch{continue}
    const j=x.jobs.find(q=>q.p),ida=j.end-j.start;assert.equal(ida,1000*marchSeconds(w,w,p,[50,10,0,0]),'previsão e marcha');assert.equal(marchaVolta(x,j),ida);n++
    simulate(x,j.end);const h=x.jobs.find(q=>q.id===j.id);if(h?.kind!=='hold')continue
    assert.equal(marchaVolta(x,h),ida,'na coleta a volta é a do caminho, não a do trabalho')
    const fim=h.end;simulate(x,fim);const b=x.jobs.find(q=>q.id===j.id);assert.equal(b.kind,'back');assert.equal(b.end-b.start,ida,'volta igual à ida');assert.equal(b.end,fim+ida)
  }
  assert(n>=4,'poucas marchas conferidas '+n)
}
// Relógio do reino: vale a hora do servidor, com o aparelho errado, dormindo ou numa rede lenta.
{
  const T=1.8e12,visto=[],g=new OG({aoMudar(){}},{url:''});g.assinarEventos(x=>visto.push(x.t))
  const inteiro=(relogio,viagem)=>g.apply({inteiro:true,seq:++g.n,vista:1,s:{t:relogio-2000,jobs:[{end:relogio+60000}],bots:[]},relogio},performance.now()-viagem)
  g.n=0;inteiro(T,200);assert.equal(g.hora(),T+100,'hora do servidor mais metade da viagem, sem olhar o relógio do aparelho')
  passa(30000);assert.equal(g.passar().t,T+30100);assert.equal(duration(g.base.jobs[0].end-g.hora()),'30s')
  // Resposta que demorou três segundos não desloca a contagem que já estava certa.
  passa(5000);inteiro(T+35100-1500,3000);assert(Math.abs(g.hora()-(T+35100))<=2,'resposta lenta mexeu no relógio '+(g.hora()-T))
  // Aparelho dormiu dez minutos e o cronômetro do navegador parou junto: a primeira resposta acerta.
  inteiro(T+635100,150);assert(Math.abs(g.hora()-(T+635175))<=2,'não acertou depois de dormir')
  for(let k=1;k<visto.length;k++)assert(visto[k]>=visto[k-1],'a contagem andou para trás')
}
`,c)
console.log('Tempos: formatos, fuso do Brasil, previsão, ida igual à volta e relógio do servidor OK')

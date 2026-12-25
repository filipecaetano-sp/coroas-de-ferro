// Centenas de comandos sobre o mesmo ponto, reenvio, ordem trocada e simultaneidade:
// nenhuma tropa pode ser duplicada, sumir ou estar em duas operações, e nenhum custo volta duas vezes.
{
const ok=(c,m)=>{if(!c)throw Error('FALHA '+m)}
let n=0
const pedido=(s,type,payload,versao=s.v,id='c'+(++n))=>({commandId:id,worldId:'vale-01',expectedVersion:versao,type,payload})
const envia=(s,type,payload)=>decide(s,pedido(s,type,payload),null)
const mundo=()=>{const w=pioneerWorld(0);w.levels=names.map(()=>12);w.levels[0]=14;delete w.layout;delete w.cityLayoutRevision;ensureLayout(w);w.army=[1500,900,500,200];w.r=[4e5,4e5,4e5,4e5];w.tech[0]=2;ensureBeacon(w);return w}
// Tropas do dono: em casa, em marcha, feridas, em treino, mortas e emprestadas a aliados.
const tropas=b=>sum(militaryLedger(b).map(r=>r.total+r.dead))+(b.region.loan||0)
let ponto
{const w=mundo();for(let x=0;x<size&&!ponto;x++)for(let y=0;y<size&&!ponto;y++){const p=[x,y],t=tile(p);if(t.k>=0&&t.k<4&&inRealm(p)&&!same(p,w.base)&&Math.abs(x-w.base[0])+Math.abs(y-w.base[1])<14)ponto=p}}
ok(ponto,'há ponto de coleta perto')

// 1. 300 ordens seguidas para o mesmo ponto: só entram as que cabem nas vagas de marcha.
const w=mundo(),antes=tropas(w),vagas=marchLimit(w)
let aceitas=0;const recusas={}
for(let k=0;k<300;k++){const r=envia(w,'march',{p:ponto,a:[10,5,0,0],action:'gather'});if(r.error)recusas[r.error]=(recusas[r.error]||0)+1;else aceitas++}
ok(aceitas===vagas,'aceitas '+aceitas+' de '+vagas+' '+JSON.stringify(recusas))
ok(tropas(w)===antes,'tropas conservadas ao enviar');ok(valid(w),'estado válido após o envio')

// 2. Simultâneas: cem pedidos montados sobre a mesma versão; só o primeiro vale.
const s=mundo(),lote=Array.from({length:100},()=>pedido(s,'march',{p:ponto,a:[1,0,0,0],action:'gather'},s.v))
const res=lote.map(c=>decide(s,c,null))
ok(res.filter(r=>!r.error).length===1&&res.filter(r=>r.error==='STALE_VERSION').length===99,'uma única ordem por versão')

// 3. Reenvio e identificador reaproveitado.
const c=pedido(s,'march',{p:ponto,a:[2,0,0,0],action:'gather'},s.v,'fixo'),r1=decide(s,c,null),foto=JSON.stringify(s)
ok(!r1.error&&decide(s,c,r1)===r1&&JSON.stringify(s)===foto,'reenvio não repete o efeito')
ok(decide(s,{...c,payload:{...c.payload,a:[9,0,0,0]}},r1).error==='REUSED_ID','mesmo id com outro conteúdo')

// 4. Retorno pedido muitas vezes e depois que a marcha já acabou.
const ids=w.jobs.filter(j=>j.p).map(j=>j.id)
for(const id of ids){ok(!envia(w,'recall',{i:id}).error,'primeiro retorno');for(let k=0;k<30;k++)ok(envia(w,'recall',{i:id}).error,'retorno repetido recusado')}
ok(tropas(w)===antes,'tropas conservadas no retorno')
simulate(w,w.t+86400000)
ok(!w.jobs.some(j=>ids.includes(j.id))&&tropas(w)===antes,'todas voltaram uma vez')
for(const id of ids)ok(envia(w,'recall',{i:id}).error,'retorno de marcha encerrada')

// 5. Cancelamento devolve o custo uma única vez.
const b=mundo(),r0=b.r.slice()
const tr=envia(b,'train',{i:0,n:50});ok(!tr.error,'treino '+tr.error);const job=b.jobs.find(j=>j.kind==='train'),pago=r0.map((v,k)=>v-b.r[k])
let voltas=0;for(let k=0;k<50;k++)if(!envia(b,'cancel',{i:job.id}).error)voltas++
ok(voltas===1&&b.r.every((v,k)=>v<=r0[k]&&v>=r0[k]-pago[k]),'um único reembolso')

// 6. Entradas hostis não mudam nada.
const h=mundo(),hf=JSON.stringify(h)
for(const [type,payload] of [['march',{p:ponto,a:[-5,0,0,0],action:'gather'}],['march',{p:ponto,a:[1.5,0,0,0],action:'gather'}],['march',{p:ponto,a:[NaN,0,0,0],action:'gather'}],['march',{p:ponto,a:[1e15,0,0,0],action:'gather'}],['march',{p:[-1,0],a:[1,0,0,0],action:'gather'}],['march',{p:[1e9,1e9],a:[1,0,0,0],action:'gather'}],['march',{p:h.base,a:[1,0,0,0],action:'raid'}],['march',{p:ponto,a:['1',0,0,0],action:'gather'}],['train',{i:0,n:-10}],['train',{i:0,n:Infinity}],['train',{i:9,n:1}],['useItem',{item:'inexistente',n:1}],['useItem',{item:'speed30',n:-1}],['recall',{i:999999}],['cancel',{i:'constructor'}],['build',{i:-1}],['build',{i:'__proto__'}],['inexistente',{}],['admin',{target:0,action:'advanceTime',n:60}],['march',null]]){
  const r=envia(h,type,payload);ok(r.error,'aceitou '+type+' '+JSON.stringify(payload))
}
ok(JSON.stringify(h)===hf,'estado intacto após entradas hostis')

// 7. Sessões longas sorteadas: ordens, retornos e tempo embaralhados.
let semente=7;const sorte=m=>(semente=(semente*48271)%2147483647)%m
for(let rodada=0;rodada<20;rodada++){
  const z=mundo(),total=tropas(z)
  for(let k=0;k<60;k++){
    const acao=sorte(5),marchas=z.jobs.filter(j=>j.p)
    if(acao<2)envia(z,'march',{p:ponto,a:[sorte(20),sorte(10),sorte(5),sorte(3)],action:'gather'})
    else if(acao===2&&marchas.length)envia(z,'recall',{i:marchas[sorte(marchas.length)].id})
    else if(acao===3)decide(z,pedido(z,'march',{p:ponto,a:[5,0,0,0],action:'gather'},z.v-1),null)
    else simulate(z,z.t+1000*(1+sorte(1200)))
    ok(tropas(z)===total,'conservação na rodada '+rodada+' passo '+k+': '+tropas(z)+' de '+total)
  }
  simulate(z,z.t+86400000);ok(tropas(z)===total&&valid(z),'fim da rodada '+rodada)
}
console.log('Marchas e comandos concorrentes OK')
}

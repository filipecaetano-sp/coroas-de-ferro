// Coleta e acúmulo por construção, teto, consumo, comandos e migração de save antigo.
const ok=(c,m)=>{if(!c)throw Error('FALHA '+m)}
const Hh=3600000,total=(s,k)=>producers(s,k).reduce((a,i)=>a+s.held[i],0)
let n=0
const cmd=(s,type,payload={})=>decide(s,{commandId:'u'+(++n),worldId:'vale-01',expectedVersion:s.v,type,payload},null)
let s=pioneerWorld(0);s.bots.forEach(b=>b.next=1e15);s.levels[0]=8;s.levels[1]=1;const serr=slotsOf(1);s.levels[serr[1]]=3;s.levels[5]=2;s.layout=undefined;ensureLayout(s);s.army=[0,0,0,0]
accrueStock(s,Hh)
const [a,b]=serr
ok(s.held[a]>0&&s.held[b]>s.held[a],'cada serraria produz pelo próprio nível')
ok(total(s,0)===s.stock[0],'soma igual ao total')
const r=s.r[0],va=collectableUnit(s,a),hb=s.held[b]
let x=cmd(s,'collectUnit',{i:a});ok(!x.error,'coleta '+x.error)
ok(s.r[0]===r+va&&s.held[b]===hb&&s.held[a]<Hh,'coleta só a construção escolhida')
ok(cmd(s,'collectUnit',{i:a}).error==='EMPTY','não coleta duas vezes')
ok(cmd(s,'collectUnit',{i:0}).error&&cmd(s,'collectUnit',{i:999}).error,'lote inválido recusado')
accrueStock(s,s.t+48*Hh)
ok(s.held[a]===unitCap(s,a)&&s.held[b]===unitCap(s,b),'teto individual de 12 h')
cmd(s,'collectUnit',{i:a});const before=s.held[b],fracao=s.held[a];accrueStock(s,s.t+Hh)
ok(s.held[b]===before&&fracao<Hh&&s.held[a]-fracao===Math.round(unitRate10(s,a)*Hh/10),'cheia não cresce; coletada volta no próprio ritmo')
cmd(s,'collect');ok(total(s,0)<=s.stock[0]&&s.stock[0]<Hh,'recolher tudo zera os lotes')
s.army=[5000,0,0,0];s.r[1]=1000;accrueStock(s,s.t+5*Hh)
ok(s.stock[1]>=0&&s.r[1]>=0&&total(s,1)<=s.stock[1],'consumo nunca negativa')
// demolição devolve o acumulado aos demais sem criar recurso
s.army=[0,0,0,0];accrueStock(s,s.t+3*Hh);const antes=s.stock[0];s.levels[b]=0;balanceHeld(s)
ok(s.held[b]===0&&s.stock[0]===antes&&total(s,0)<=antes,'demolição não perde nem duplica')
// save antigo sem held
let w=pioneerWorld(0);w.bots.forEach(b=>b.next=1e15);w.levels[0]=8;w.levels[1]=2;w.layout=undefined;ensureLayout(w);accrueStock(w,4*Hh)
const est=w.stock.slice();delete w.held;w=migrate(w);ensureLayout(w)
ok(valid(w),'migrado é válido');ok(JSON.stringify(w.stock)===JSON.stringify(est),'estoque preservado')
balanceHeld(w);ok(est[0]-total(w,0)>=0&&est[0]-total(w,0)<Hh,'estoque distribuído')
console.log('Coleta por construção OK')

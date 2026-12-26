// Sir Aldric depois do tutorial: contexto real, sem repetição, sem inventar alerta, adaptado ao progresso.
const A=require('node:assert/strict')
const T0=Date.UTC(2026,11,26),HORA=3600000
function reino(castelo){const w=pioneerWorld(T0);w.story.tutorial='concluido';w.story.premio=true;w.levels=w.levels.map((_,i)=>i<14&&UNLOCKS[i].nivel<=castelo?castelo:0);w.bots.forEach(b=>{b.next=9e15;b.jobs=[]});ensureLayout(w);w.r=[300,300,100,50];return w}
const ids=w=>conselhosAgora(w).map(c=>c.id)
{ // tutorial em andamento: silêncio total
  const w=pioneerWorld(T0);A.deepEqual(conselhosAgora(w),[]);A.equal(conselhoProximo(w),null)
}
{ // nada de alerta inventado; com ataque real, o alerta vem antes de tudo e não espera intervalo
  const w=reino(10);A.ok(!ids(w).includes('ataque')&&!ids(w).includes('ponto'))
  const b=w.bots[0];b.jobs=[{id:1,q:'Lia',kind:'out',action:'raid',p:w.base.slice(),a:[50,0,0,0],start:w.t,end:w.t+600000,cost:zero()}]
  conselhoMarcar(w,'obra');A.equal(conselhoProximo(w).id,'ataque');conselhoMarcar(w,'ataque');A.notEqual(conselhoProximo(w)?.id,'ataque')
  b.jobs=[];A.ok(!ids(w).includes('ataque'))
}
{ // sem repetição nem enxurrada
  const w=reino(6);w.r=w.r.map(()=>cap(w));w.army=[100,0,0,0];w.hurt=[10,0,0,0];const vistos=[]
  for(let m=0;m<12*60;m+=2){const c=conselhoProximo(w);if(c){vistos.push([m,c.id]);conselhoMarcar(w,c.id)}w.t+=120000}
  for(let i=1;i<vistos.length;i++)A.ok(vistos[i][0]-vistos[i-1][0]>=CONSELHO_RITMO.entreMs/60000,'dois balões colados')
  const conta={};for(const [,id] of vistos)conta[id]=(conta[id]||0)+1
  A.ok(Object.values(conta).every(n=>n<=4),JSON.stringify(conta));A.ok(vistos.length<=24,'excesso: '+vistos.length);A.ok(Object.keys(conta).length>=5)
  A.ok(LENDAS.every(l=>!conta[l.id]||conta[l.id]===1),'lembrança contada duas vezes')
}
{ // cada conselho some quando a condição deixa de valer e o destino existe
  const w=reino(6);w.hurt=[10,0,0,0];A.ok(ids(w).includes('feridos'));w.hurt=zero();A.ok(!ids(w).includes('feridos'))
  w.r=w.r.map(()=>cap(w));A.ok(ids(w).includes('armazem'));w.r=[0,0,0,0];A.ok(!ids(w).includes('armazem')&&!ids(w).includes('obra'))
  for(let c=1;c<=MAX_LEVEL;c++){const x=reino(c);x.r=x.r.map(()=>cap(x));x.army=[200,0,0,0];x.hurt=[9,0,0,0]
    for(const k of conselhosAgora(x)){A.ok(k.texto.length<=150,k.texto.length+': '+k.texto);A.ok(!/[{}]|undefined|NaN/.test(k.texto),k.texto);A.match(k.alvo,/^(protecao|marchas|pesquisa|mapa|treinar|lote:\d+|recolher:\d|marcha:\d+,\d+|caca:\d+,\d+|vigor|pavilhao:(invasao|chefes))$/);if(k.alvo.startsWith('lote:')){const i=+k.alvo.slice(5);A.ok(names[i]&&(x.levels[i]>0||UNLOCKS[i].nivel<=c),'conselho sobre algo bloqueado: '+names[i])}}}
}
{ // caçadas: só depois que abrem, com criatura vencível de verdade; a apresentação some na primeira vitória
  const w=reino(3);w.army=[400,100,60,0];A.ok(!ids(w).some(i=>['caca_estreia','vigor','chefe','invasao'].includes(i)),'caçada antes da hora')
  let achou=0;for(let c=4;c<=12;c++){const x=reino(c);x.army=[900,300,200,0];const k=conselhosAgora(x).find(k=>k.id==='caca_estreia');if(!k)continue
    achou++;const p=k.alvo.slice(5).split(',').map(Number),m=monstroEm(x,p);A.ok(m&&!cacaBloqueio(x,m),'aponta para criatura que existe e pode ser atacada')
    x.caca={...cacaVazio(x),abates:{lobo:1}};A.ok(!ids(x).includes('caca_estreia'));A.ok(ids(x).includes('vigor'),'vigor cheio');x.vigor={n:10,t:x.t};A.ok(!ids(x).includes('vigor'))}
  A.ok(achou>=5,'criatura fácil por perto na maioria dos castelos: '+achou)
}
{ // lembranças seguem a reconstrução e o tratamento
  A.ok(LENDAS.every(l=>l.texto.length<=150),'lembrança longa');const a=lendasAbertas(reino(1)).map(l=>l.id),z=lendasAbertas(reino(20)).map(l=>l.id)
  A.ok(a.includes('l_chegada')&&!a.includes('l_tapete')&&!a.includes('l_capital'));A.ok(z.includes('l_tapete')&&!z.includes('l_chegada')&&!z.includes('l_andaimes'))
}
{ // desligado: nenhum balão, mas a consulta continua; gravação válida e só com nomes conhecidos
  const w=reino(6);w.story.semDicas=true;w.hurt=[9,0,0,0];A.equal(conselhoProximo(w),null);A.ok(conselhosAgora(w).length>0)
  conselhoMarcar(w,'obra');A.ok(validStory(w.story));A.ok(!validStory({...w.story,conselhos:{xyz:1}}));A.throws(()=>conselhoMarcar(w,'xyz'),/INVALID/)
}
console.log('Conselheiro OK: '+CONSELHOS.length+' conselhos e '+LENDAS.length+' lembranças')

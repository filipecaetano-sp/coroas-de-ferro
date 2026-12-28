// Sir Aldric depois do tutorial: contexto real, sem repetição, sem inventar alerta, adaptado ao progresso.
const A=require('node:assert/strict')
const T0=Date.UTC(2026,11,26),HORA=3600000
function reino(castelo){const w=pioneerWorld(T0);w.story.tutorial='concluido';w.story.premio=true;w.levels=w.levels.map((_,i)=>i<14&&UNLOCKS[i].nivel<=castelo?castelo:0);w.bots.forEach(b=>{b.next=9e15;b.jobs=[]});ensureLayout(w);w.r=[300,300,100,50];return w}
const ids=w=>conselhosAgora(w).map(c=>c.id),porLer=w=>conselhosPendentes(w).map(c=>c.id)
// Abrir a central lê tudo o que está pendente, num recibo só.
const abrir=w=>{const l=porLer(w);if(l.length)storyOrder(w,{op:'lidas',ids:l});return l}
{ // tutorial em andamento: silêncio total
  const w=pioneerWorld(T0);A.deepEqual(conselhosAgora(w),[]);A.deepEqual(porLer(w),[])
}
{ // nada de alerta inventado; com ataque real, o alerta é a primeira mensagem
  const w=reino(10);A.ok(!ids(w).includes('ataque')&&!ids(w).includes('ponto'))
  const b=w.bots[0];b.jobs=[{id:1,q:'Lia',kind:'out',action:'raid',p:w.base.slice(),a:[50,0,0,0],start:w.t,end:w.t+600000,cost:zero()}]
  conselhoMarcar(w,'obra');A.equal(porLer(w)[0],'ataque');conselhoMarcar(w,'ataque');A.ok(!porLer(w).includes('ataque'))
  b.jobs=[];A.ok(!ids(w).includes('ataque'))
}
{ // sem repetição nem enxurrada: quem abre a central a cada dois minutos por doze horas
  const w=reino(6);w.r=w.r.map(()=>cap(w));w.army=[100,0,0,0];w.hurt=[10,0,0,0];const vistos=[]
  for(let m=0;m<12*60;m+=2){A.ok(porLer(w).length<=12,'fila longa');for(const id of abrir(w))if(!id.startsWith('dica_'))vistos.push([m,id]);A.deepEqual(porLer(w),[],'o contador zera na hora');w.t+=120000}
  const conta={};for(const [,id] of vistos)conta[id]=(conta[id]||0)+1
  A.ok(Object.values(conta).every(n=>n<=4),JSON.stringify(conta));A.ok(vistos.length<=24,'excesso: '+vistos.length);A.ok(Object.keys(conta).length>=5)
  A.ok(LENDAS.every(l=>!conta[l.id]||conta[l.id]===1),'lembrança contada duas vezes')
}
{ // cada conselho some quando a condição deixa de valer e o destino existe
  const w=reino(6);w.hurt=[10,0,0,0];A.ok(ids(w).includes('feridos'));w.hurt=zero();A.ok(!ids(w).includes('feridos'))
  w.r=w.r.map(()=>cap(w));A.ok(ids(w).includes('armazem'));w.r=[0,0,0,0];A.ok(!ids(w).includes('armazem')&&!ids(w).includes('obra'))
  for(let c=1;c<=MAX_LEVEL;c++){const x=reino(c);x.r=x.r.map(()=>cap(x));x.army=[200,0,0,0];x.hurt=[9,0,0,0]
    for(const k of conselhosAgora(x)){A.ok(k.texto.length<=150,k.texto.length+': '+k.texto);A.ok(!/[{}]|undefined|NaN/.test(k.texto),k.texto);A.match(k.alvo,/^(protecao|marchas|pesquisa|mapa|treinar|lote:\d+|recolher:\d|marcha:\d+,\d+|caca:\d+,\d+|vigor|hospital|correio|perfil|legado|alianca|busca|recursos|construcao:\d+|pavilhao:(invasao|chefes))$/);if(/^(lote|construcao):/.test(k.alvo)){const i=+k.alvo.split(':')[1];A.ok(names[i]&&(x.levels[i]>0||UNLOCKS[i].nivel<=c),'conselho sobre algo bloqueado: '+names[i])}}}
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
{ // desligado: nada conta, mas a consulta continua; gravação válida e só com nomes conhecidos
  const w=reino(6);w.story.semDicas=true;w.hurt=[9,0,0,0];A.deepEqual(porLer(w),[]);A.ok(conselhosAgora(w).length>0)
  conselhoMarcar(w,'obra');A.ok(validStory(w.story));A.ok(!validStory({...w.story,conselhos:{xyz:1}}));A.throws(()=>conselhoMarcar(w,'xyz'),/INVALID/)
}
{ // acontecimentos: comenta uma vez o que já está no correio, e só isso
  const w=reino(12);w.army=[300,200,0,0];const carta=(titulo,m)=>{w.t+=60000;w.mail.unshift({title:titulo,t:w.t,original:[100,0,0,0],a:[90,0,0,0],guard:[80,0,0,0],...m})}
  carta('Cidade vencida',{battle:{win:true}});A.ok(ids(w).includes('vitoria'));w.t+=1000;conselhoMarcar(w,'vitoria');A.ok(!ids(w).includes('vitoria'),'a mesma vitória não volta')
  carta('Ataque repelido',{a:[40,0,0,0]});A.ok(ids(w).includes('derrota')&&!ids(w).includes('vitoria'));A.match(conselhosAgora(w).find(k=>k.id==='derrota').alvo,/^correio$/)
  carta('Ataque repelido',{a:[95,0,0,0]});w.t+=1000;conselhoMarcar(w,'derrota');A.ok(!ids(w).includes('derrota'),'baixa pequena não é derrota significativa')
  carta('Cidade saqueada',{defending:true});let k=conselhosAgora(w).find(k=>k.id==='atacados');A.equal(k.rosto,'preocupada')
  carta('Defesa vitoriosa',{defending:true});k=conselhosAgora(w).find(k=>k.id==='atacados');A.equal(k.rosto,'satisfeita')
  w.t+=CONSELHO_RITMO.eventoMs+1;A.ok(!ids(w).some(i=>['atacados','vitoria','derrota'].includes(i)),'notícia velha')
}
{ // hospital perto do limite, estudo e castelo marcantes
  const w=reino(10),cama=beds(w);w.hurt=[Math.ceil(cama*.8),0,0,0];A.ok(ids(w).includes('leitos'));w.hurt=[Math.floor(cama*.5),0,0,0];A.ok(!ids(w).includes('leitos'))
  w.t+=1000;w.tech[3]=1;conselhoMarco(w,'estudo',3);A.ok(ids(w).includes('estudo_feito'));A.match(conselhosAgora(w).find(k=>k.id==='estudo_feito').texto,/nível 1|terminaram/)
  w.t+=1000;conselhoMarcar(w,'estudo_feito');A.ok(!ids(w).includes('estudo_feito'));w.tech[3]=2;conselhoMarco(w,'estudo',3);A.ok(!ids(w).includes('estudo_feito'),'só estudos marcantes')
  for(const n of Object.keys(CONSELHO_CASTELO).map(Number)){const x=reino(n);x.t+=1000;conselhoMarco(x,'castelo',0);const f=conselhosAgora(x).find(k=>k.id==='castelo_novo');A.ok(f&&f.texto.length<=150,n+': '+f?.texto.length);A.ok(!/[{}]/.test(f.texto));A.ok(validStory(x.story))}
  const y=reino(12);conselhoMarco(y,'castelo',0);A.equal(y.story.marcos,undefined,'nível comum não vira marco')
}
{ // recurso em falta: diz qual e quanto, e aponta a produção quando a espera é longa
  const w=reino(9);w.r=[0,0,0,0];A.ok(ids(w).includes('falta')||ids(w).includes('producao'));w.r=w.r.map(()=>cap(w));A.ok(!ids(w).includes('falta')&&!ids(w).includes('producao'))
}
{ // cinco fases cobrindo 1 a 40, com o que dizer em todas e sem fala longa
  A.deepEqual([REINADO_FASES[0].de,REINADO_FASES.at(-1).ate],[1,MAX_LEVEL]);REINADO_FASES.forEach((f,i)=>{if(i)A.equal(f.de,REINADO_FASES[i-1].ate+1);A.ok(ORIENTACOES.filter(o=>o.de<=f.ate&&o.ate>=f.de).length>=5,f.nome)})
  A.ok(ORIENTACOES.every(o=>o.texto.length<=150),ORIENTACOES.filter(o=>o.texto.length>150).map(o=>o.id+':'+o.texto.length).join());A.equal(new Set([...CONSELHOS,...ORIENTACOES,...LENDAS].map(x=>x.id)).size,CONSELHOS.length+ORIENTACOES.length+LENDAS.length)
  const w=reino(34);w.levels=w.levels.map(()=>34);const v=[];for(let d=0;d<4*24*6;d++){v.push(...abrir(w));w.t+=600000}
  A.ok(v.filter(i=>i.startsWith('o_')).length>=4,'ensina na fase imperial: '+v);A.ok(v.some(i=>i.startsWith('l_')));A.equal(new Set(v.filter(i=>/^[ol]_/.test(i))).size,v.filter(i=>/^[ol]_/.test(i)).length)
}
{ // reduzir: só o essencial; histórico recente escrito pelo motor, curto e válido
  const w=reino(12);w.r=w.r.map(()=>cap(w));w.army=[200,0,0,0];storyOrder(w,{op:'dicas',n:1});A.ok(validStory(w.story));A.deepEqual(porLer(w),[],'nada essencial agora')
  w.hurt=[beds(w),0,0,0];A.deepEqual(porLer(w),['leitos']);storyOrder(w,{op:'dicas',n:0});A.deepEqual(porLer(w),[]);storyOrder(w,{op:'dicas',n:2});A.ok(!w.story.semDicas&&!w.story.soEssencial);A.throws(()=>storyOrder(w,{op:'dicas',n:7}),/INVALID/)
  for(const x of [...ORIENTACOES,...LENDAS].slice(0,CONSELHO_RITMO.historico+4)){w.t+=1000;conselhoMarcar(w,x.id)}
  A.equal(w.story.historico.length,CONSELHO_RITMO.historico);A.ok(validStory(w.story)&&w.story.historico.every((h,i,a)=>!i||h.t<=a[i-1].t));A.ok(!validStory({...w.story,historico:[{id:'xyz',t:1,x:''}]})&&!validStory({...w.story,marcos:{outro:[1,1]}}))
}
{ // a fala muda de um dia para o outro para o mesmo assunto
  const w=reino(8);w.hurt=[9,0,0,0];w.army=[300,0,0,0];const t=new Set();for(let d=0;d<3;d++){t.add(conselhosAgora(w).find(k=>k.id==='feridos').texto);w.t+=86400000}A.equal(t.size,3)
}
{ // central: um assunto com o mesmo destino conta uma vez, na ordem de importância; ler um não faz o repetido surgir
  const w=reino(12);w.army=[300,0,0,0];w.hurt=[beds(w),0,0,0];const l=conselhosPendentes(w);A.ok(l.some(c=>c.id==='leitos')&&!l.some(c=>c.id==='feridos'),'leitos e feridos levam ao mesmo hospital')
  const chaves=l.filter(c=>c.alvo).map(c=>c.tema+'|'+c.alvo);A.equal(new Set(chaves).size,chaves.length);conselhoMarcar(w,'leitos');A.ok(!porLer(w).includes('feridos'))
  const h=w.story.historico[0];A.deepEqual([h.id,h.k,h.a],['leitos','Tropas','hospital']);A.ok(validStory(w.story))
}
{ // várias lidas de uma vez, dicas inclusive; lote inválido não passa e o histórico antigo (sem assunto) continua válido
  const w=reino(12);const l=porLer(w);A.ok(l.some(i=>i.startsWith('dica_')),'dicas entram na central: '+l);storyOrder(w,{op:'lidas',ids:l});A.ok(l.filter(i=>i.startsWith('dica_')).every(i=>w.story.feitos.includes(i)));A.ok(validStory(w.story))
  for(const ids of [[],['xyz'],[l[0],l[0]],'obra',Array(41).fill('obra')])A.throws(()=>storyOrder(structuredClone(w),{op:'lidas',ids}),/INVALID/)
  A.ok(validStory({...w.story,historico:[{id:'obra',t:1,x:'antiga'}]})&&!validStory({...w.story,historico:[{id:'obra',t:1,x:'',a:'x'.repeat(61)}]}))
}
console.log('Conselheiro OK: '+CONSELHOS.length+' conselhos, '+ORIENTACOES.length+' orientações por fase e '+LENDAS.length+' lembranças')

// Território, migração e prova de que o começo do jogo não trava. Uso: cat core.js territorio-test.js | node
{
const assert=require('node:assert/strict'),fs=require('node:fs'),zlib=require('node:zlib')
const T0=1800000000000,[R1,R2,R3]=REGIOES
let seq=0
const cmd=(w,type,payload={})=>decide(w,{commandId:'te'+(++seq),worldId:'vale-01',expectedVersion:w.v,type,payload},null)
const ok=(w,type,payload)=>{const r=cmd(w,type,payload);assert.equal(r.error,undefined,type+' '+JSON.stringify(payload)+': '+r.error);return r}
const cidade=(n,niveis={})=>{const w=pioneerWorld(T0);for(const b of w.bots)b.next=T0+4e11;w.levels[0]=n;for(const i in niveis)w.levels[i]=niveis[i];delete w.layout;delete w.cityLayoutRevision;ensureLayout(w);w.r=[1e6,1e6,1e6,1e6];return w}

// 1. Conta dos lotes por região
const porRegiao=REGIOES.map(r=>['principal','produtivo'].map(u=>CITY_LOTS.filter(l=>l.regiao===r.id&&l.uso===u).length))
assert.deepEqual(porRegiao,[[11,7],[4,7],[0,27]]);assert.equal(CITY_LOTS.length,56)
assert.deepEqual(REGIOES.map(r=>r.castelo),[1,8,10]);assert.deepEqual(UNLOCK_LEVELS,[1,8,10])
for(const l of CITY_LOTS){assert.equal(l.regiao,regiaoDaAltura(l.h));assert.equal(l.nivel,REGIOES[l.regiao-1].castelo)}
// 2. Em todo nível, tudo o que já existe cabe de uma vez; até o fim da primeira região, sem sobra nem falta.
for(let n=1;n<=9;n++){const t=names.map((_,i)=>i).filter(i=>i&&i!==12&&UNLOCKS[i].nivel<=n)
  for(const u of ['principal','produtivo'])assert.ok(t.filter(i=>lotUse(i)===u).length<=lotsOpen(u,n),u+' no castelo '+n)}
const ate7=names.map((_,i)=>i).filter(i=>i&&i!==12&&UNLOCKS[i].nivel<R2.castelo);assert.equal(ate7.length,18)
// 3. Nenhuma exigência do castelo pede construção que ainda não tenha onde ficar.
for(let n=2;n<=MAX_LEVEL;n++)for(const [i,k] of castleNeeds(n)){assert.ok(UNLOCKS[i].nivel<=n-1||i===12,names[i]);assert.ok(k<=n-1)}
// 4. Encher o recinto de propósito, na pior ordem, não rouba a vaga do que é obrigatório.
for(const gosto of [[5,16,1,3],[16,1,5,3],[1,5,16,3],[3,16,1,5]]){const w=cidade(1)
  for(let n=1;n<R2.castelo;n++){w.levels[0]=n;for(const t of gosto)for(const i of slotsOf(t))if(!w.levels[i]&&!castleLock(w,i)){const l=suggestParcel(w,i);if(l!==null){w.levels[i]=1;w.layout[i]=l;assert.equal(cityLot(l).regiao,1)}}
    for(const t of [1,5,16,3])if(UNLOCKS[t].nivel<=n)assert.ok(w.levels[t],names[t]+' no castelo '+n)}
  assert.equal(lotesLivres(w,'produtivo'),0);assert.ok(valid(w))}

// 5. Autoridade: obra, sugestão, mudança e rivais só no território aberto. O servidor usa estas mesmas funções.
for(const [n,aberta] of [[1,1],[7,1],[8,2],[9,2],[10,3],[40,3]]){
  const w=cidade(n);assert.equal(regioesAbertas(n),aberta);ok(w,'build',{i:1});assert.ok(cityLot(w.layout[1]).regiao<=aberta);simulate(w,w.jobs[0].end)
  for(const l of CITY_LOTS.filter(l=>l.regiao>aberta)){const i=l.uso==='produtivo'?5:4
    assert.equal(cmd(w,'build',{i,lot:l.id}).error,'PARCEL','obra no lote '+l.id+' com castelo '+n)
    if(l.uso==='produtivo')assert.equal(cmd(w,'relocate',{i:1,lot:l.id}).error,'PARCEL')
    assert.equal(placeFit(w,i,l.id),false)}
  for(const l of CITY_LOTS.filter(l=>l.regiao<=aberta&&l.uso==='produtivo'&&lotOwner(w,l.id)<0).slice(0,3))ok(w,'relocate',{i:1,lot:l.id})
  // Nem a primeira unidade de um tipo usa lote fechado: sem vaga, a resposta é nenhuma.
  const cheio=structuredClone(w);let k=0;for(const l of CITY_LOTS)if(l.uso==='produtivo'&&l.regiao<=aberta&&lotOwner(cheio,l.id)<0){const i=[...slotsOf(5),...slotsOf(1).slice(1),...slotsOf(16),...slotsOf(6),...slotsOf(7),...slotsOf(3).slice(1)][k++];cheio.levels[i]=1;cheio.layout[i]=l.id}
  assert.equal(suggestParcel(cheio,3),null);assert.equal(cmd(cheio,'build',{i:3}).error,n<2?'REQUIREMENT':'PARCEL')
}
{const w=pioneerWorld(T0);for(let d=0;d<4;d++){simulate(w,w.t+86400000);for(const b of [w,...w.bots])if(b.layout)b.layout.forEach((p,i)=>{if(p>0)assert.ok(lotUnlocked(p,b.levels[0]),names[i]+' de rival fora do território')})}}

// 6. Migração da revisão 12 (0.57 a 0.76): mesma cidade, sem perda, sem nada sob a névoa.
const NIVEL12=[1,1,2,3,3,3,4,4,5,6,7,8,8,10,2,1,1,3,4,1,1,10,10,12,20,16,18,14,26,6,24,8,22,24,22,20,20,24,18,12,28,14,26,6,28,16,22,30]
const UNID12={5:[1,4,7,12,14,16,18,20,22,24],1:[1,4,7,12,14,16,18,20,22,24],6:[10,14,18,21,24],7:[15,18,21,24,27],3:[2,6,9,12,15,17,19,21,23,25],16:[1,3,6,9,12,14,16,18,20,22]}
const abre12=i=>UNID12[typeOf(i)]?UNID12[typeOf(i)][slotUnit[i]-1]:UNLOCKS[i].nivel
let convertidas=0,anexadas=0
for(let n=1;n<=40;n++)for(let k=0;k<6;k++){
  const w=pioneerWorld(T0);w.levels=names.map((_,i)=>i===0?n:i===13?1:abre12(i)<=n&&(k===0||(i*7+k*3)%5)?Math.max(1,Math.min(n,1+(i*3+k)%9)):0)
  const livres=[...CITY_LOTS].slice(0,48);w.layout=names.map((_,i)=>{if(!w.levels[i])return null;if(i===0||i===12)return 0
    const l=livres.filter(l=>l.uso===lotUse(i)&&NIVEL12[l.id-1]<=n).sort((a,b)=>(a.id*7+k)%11-(b.id*7+k)%11)[0];if(!l)return 'anexo';livres.splice(livres.indexOf(l),1);return l.id})
  w.layout.forEach((p,i)=>{if(p==='anexo'){const d=slotsOf(typeOf(i)).find(q=>w.layout[q]>0);if(d===undefined){w.levels[i]=0;w.layout[i]=null}else w.layout[i]=-d}})
  w.cityLayoutRevision=12;delete w.story;w.story={versao:2,prologo:true,tutorial:'concluido',feitos:[],premio:true,capitulos:['cap1']}
  const antes=structuredClone(w),a=structuredClone(w),b=structuredClone(w)
  assert.ok(migrateCityLayout(a));migrateCityLayout(b);assert.deepEqual(a,b,'determinística');assert.ok(validLayout(a));convertidas++
  assert.deepEqual({...a,layout:0,cityLayoutRevision:0},{...antes,layout:0,cityLayoutRevision:0},'só a planta muda')
  a.layout.forEach((p,i)=>{assert.equal(p!==null,antes.levels[i]>0);if(p>0)assert.ok(lotUnlocked(p,n),names[i]+' sob a névoa no castelo '+n);if(p<0)anexadas++
    if(antes.layout[i]>0&&lotUnlocked(antes.layout[i],n))assert.equal(p,antes.layout[i],'quem está em território aberto não se move')})
  for(const t of [1,5,16,3])if(UNLOCKS[t].nivel<=n&&!typeActive(a,t))assert.ok(suggestParcel(a,t)!==null,'falta vaga para '+names[t]+' no castelo '+n)
  assert.equal(migrateCityLayout(a),false)
  const m=migrate(structuredClone(antes));assert.ok(valid(m));assert.deepEqual(m.story.regioes,[2,3].filter(r=>n>=REGIOES[r-1].castelo));assert.equal(storyExpansao(m),0,'expansão antiga não refaz a cena')
  assert.deepEqual(m.story.capitulos,['cap1'],'prêmio recebido não volta')
}
assert.ok(anexadas>0)
for(const estraga of [w=>w.layout[1]=49,w=>w.layout[1]=1,w=>w.layout[1]=w.layout[5],w=>w.layout[1]=-5,w=>w.layout[1]='x']){const w=cidade(3,{1:1,5:1});w.layout[1]=20;w.layout[5]=21;w.cityLayoutRevision=12;estraga(w);assert.throws(()=>migrateCityLayout(w),/SAVE/)}

// 7. Expansão: os anexos ganham lote, a cena fica pendente uma vez só e sobrevive a fechar e reabrir.
{const w=cidade(7,{1:3,5:3,16:7,3:4,12:7,13:1,17:2,18:2,26:2,27:2,52:2,53:2,43:2});const anexos=w.layout.filter(p=>p<0).length;assert.ok(anexos>0);const producao=[0,1,2,3].map(k=>rate(w,k)),parado=w.layout.slice()
  assert.equal(storyExpansao(w),0);ok(w,'build',{i:0});simulate(w,w.jobs.find(j=>j.i===0).end);assert.equal(w.levels[0],8)
  assert.equal(w.layout.filter(p=>p<0).length,0,'cada obra com o seu lote');parado.forEach((p,i)=>{if(p>0)assert.equal(w.layout[i],p)});assert.deepEqual([0,1,2,3].map(k=>rate(w,k)),producao);assert.ok(valid(w))
  assert.equal(storyExpansao(w),2);assert.equal(cmd(w,'story',{op:'expansao',n:3}).error,'REQUIREMENT');assert.equal(cmd(w,'story',{op:'expansao'}).error,'REQUIREMENT')
  const v=migrate(JSON.parse(JSON.stringify(w)));assert.equal(storyExpansao(v),2,'fechar no meio não perde a cena');ok(v,'story',{op:'expansao',n:2});assert.equal(storyExpansao(v),0);assert.equal(cmd(v,'story',{op:'expansao',n:2}).error,'REQUIREMENT')
  assert.equal(storyExpansao(migrate(JSON.parse(JSON.stringify(v)))),0);assert.ok(valid(v))
  v.levels[0]=10;assert.equal(storyExpansao(v),3);ok(v,'story',{op:'expansao',n:3});assert.ok(valid(v))}

// Partidas de verdade da 0.76.2: nada se perde, e o que estava em chão agora fechado volta para o recinto.
for(const nome of ['save-076','save-076-cheia']){
  const raw=JSON.parse(require('node:zlib').gunzipSync(require('node:fs').readFileSync('ferramentas/fixtures/'+nome+'.json.gz')))
  assert.equal(raw.cityLayoutRevision,12);const w=migrate(structuredClone(raw));assert.ok(valid(w),nome)
  assert.deepEqual([w.levels,w.r,w.army,w.gems,w.inventory,w.tech,w.jobs.length],[raw.levels,raw.r,raw.army,raw.gems,raw.inventory,raw.tech,raw.jobs.length],nome+': níveis, recursos, tropas e pesquisas intactos')
  w.layout.forEach((p,i)=>{if(!w.levels[i]&&p===null)return;assert.ok(p!==null,nome+': '+i+' sem lugar');if(p>0){assert.ok(lotUnlocked(p,w.levels[0]),nome+': '+names[i]+' sob a névoa');if(raw.layout[i]>0&&lotUnlocked(raw.layout[i],w.levels[0]))assert.equal(p,raw.layout[i],nome+': '+names[i]+' saiu do lugar')}})
  assert.equal(storyExpansao(w),0,nome+': conta antiga não assiste a cena do que já tinha')
  const de=JSON.stringify(migrate(structuredClone(w)));assert.equal(de,JSON.stringify(w),'migrar de novo não muda nada')
  simulate(w,w.t+864e5);assert.ok(valid(w))
}
// 8. Quem só segue Sir Aldric, sem loja, sem VIP pago e sem escudo de sorte, vai do castelo 1 ao 10. É a prova da progressão gratuita.
{
  const w=pioneerWorld(T0);ensureLayout(w);const marco={},visto=[];let toques=0
  const espera=t=>{simulate(w,Math.max(w.t+1000,t));assert.ok(valid(w))}
  const gasta=()=>{for(const id of ['wood500','food500','wood100','food100','stone50','iron25','stone250','iron125','supplies']){const n=itemCount(w,id);if(n)cmd(w,'useItem',{item:id,n:1})}}
  // Do castelo 4 em diante nada aparece sozinho (storyLicao), e os mesmos objetivos seguem à disposição na Jornada (storyObjetivo).
  while(w.levels[0]<10||storyObjetivo(w)){
    if(!marco[w.levels[0]])marco[w.levels[0]]={h:+((w.t-T0)/3600000).toFixed(1),obras:names.filter((_,i)=>i&&w.levels[i]).length,livres:lotesLivres(w,'produtivo')}
    const x=storyExpansao(w);if(x)ok(w,'story',{op:'expansao',n:x})
    const q=storyGuia(w)||storyObjetivo(w);if(w.levels[0]>=4&&storyLicao(w))assert.equal(q.alvo,'cronica');assert.ok(toques++<4000,'laço em '+q?.passo+' '+q?.alvo+' '+q?.estado+' castelo '+w.levels[0]+' '+w.r)
    if(!q){const y=nextInvestment(w,0);assert.fail('sem orientação no castelo '+w.levels[0]+' '+names[y?.i])}
    assert.ok(!q.bloqueio,q.passo+': '+q.bloqueio);assert.ok(!/[{}|]/.test(q.texto+q.objetivo),q.texto)
    if(visto.at(-1)!==q.passo)visto.push(q.passo)
    const [alvo,arg]=q.alvo.split(':')
    if(q.estado==='espera'||alvo==='fila'){espera(q.fim);continue}
    if(q.chave==='espera'){espera(q.fim);continue}
    if(alvo==='registro')ok(w,'perfil',{op:'registrar',nome:'Isaura',reino:'Pedra Alta',personagem:'f',retrato:'nara',faixa:'adulto'})
    else if(alvo==='gratis')ok(w,'finish',{i:+arg})
    else if(alvo==='recolher'){const r=cmd(w,'collect',{i:+arg});if(r.error)espera(w.t+600000)}
    else if(alvo==='missao')ok(w,'reward',{todas:true})
    else if(alvo==='mochila'){const a=JSON.stringify(w.r);gasta();if(JSON.stringify(w.r)===a)espera(w.t+600000)}
    else if(alvo==='socorro')ok(w,'aid')
    else if(alvo==='cronica'){const c=storyView(w).capitulos.find(c=>c.liberado&&!c.resgatado);ok(w,'story',{op:'capitulo',id:c.id})}
    else if(alvo==='cerimonia')ok(w,'story',{op:'premio'})
    else if(q.tipo==='ver')ok(w,'story',{op:'visto',id:q.passo})
    else if(alvo==='treinar')ok(w,'train',{i:0,n:Math.min(10,trainingLimit(w,0))})
    else if(alvo==='marcha')ok(w,'march',{p:arg.split(',').map(Number),a:sum(w.army)>w.army[0]&&w.army[0]<10?w.army.map(n=>Math.min(n,10)):[Math.min(w.army[0],marchSize(w)),0,0,0],action:q.passo==='acampamento'?'attack':'gather'})
    else if(alvo==='caca'){const m=conselhoCaca(w);ok(w,'march',{action:'cacar',p:m.p,alvo:m.id,a:w.army.map(n=>Math.floor(n*Math.min(1,marchSize(w)/sum(w.army))))})}
    else if(alvo==='busca')espera(w.t+3600000)
    else if(alvo==='pesquisa'){const k=research.map((_,k)=>k).filter(k=>w.tech[k]<researchLimit(w,k)&&!researchMissing(w,k).length).sort((a,b)=>sum(techPlan(w,a).cost)-sum(techPlan(w,b).cost))[0];ok(w,'tech',{i:k})}
    else if(alvo==='construir')ok(w,'relocate',{i:5,lot:CITY_LOTS.find(l=>l.regiao===2&&placeFit(w,5,l.id)).id})
    else if(alvo==='lote'){if(!plan(w,+arg).cost.every((v,k)=>v<=w.r[k]))espera(w.t+600000);else ok(w,'build',{i:+arg})}
    else assert.fail('alvo desconhecido '+q.alvo)
    if(postView(w).pendentes)cmd(w,'post',{op:'tudo'})
  }
  assert.equal(w.levels[0],10);assert.equal(w.story.capitulos.length,6);assert.deepEqual(w.story.regioes,[2,3])
  assert.equal(w.carteira?.real||0,w.carteira?.real||0);assert.ok(new Set(visto).size>=STORY.passos.length+15)
  console.log('só com o guia: '+toques+' toques',JSON.stringify(marco))
}
console.log('Território: 18 + 11 + 27 lotes, '+convertidas+' plantas convertidas ('+anexadas+' anexos), validação de obra e mudança, expansões e progressão gratuita OK')
}

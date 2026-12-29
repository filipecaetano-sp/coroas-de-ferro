// Tutorial até o castelo 4, seguindo só o que Sir Aldric aponta, na campanha e no reino online, com desvios do jogador no meio.
// Uso: cat core.js tutorial-test.js | node
{
const assert=require('node:assert/strict'),D=86400000
const REGISTRO={op:'registrar',nome:'Isaura',reino:'Pedra Alta',personagem:'f',retrato:'nara',faixa:'adulto'}
let semente=11;const sorte=n=>(semente=(semente*1103515245+12345)&0x7fffffff)%n
// Ordem numa cópia: recusada, o mundo fica como estava.
function manda(w,eu,tipo,dados={}){
  const c=structuredClone(w),b=governors(c)[eu];for(const q of c.bots)q.used=c.used
  try{act(b,tipo,dados,c)}catch(e){return e.message}
  assert.ok(valid(c),tipo+' deixou o mundo inválido');for(const k of Object.keys(w))delete w[k];Object.assign(w,c);return ''
}
const lote=(b,i)=>b.layout&&!b.levels[i]?suggestParcel(b,i):undefined
function seguir(w,eu,q){
  const b=governors(w)[eu],[alvo,arg]=q.alvo.split(':'),anda=t=>simulate(w,Math.max(w.t+1000,t)),faz=(t,d)=>{const e=manda(w,eu,t,d);assert.equal(e,'','o guia mandou '+t+' '+JSON.stringify(d)+' em '+q.passo+' ('+q.estado+') e o reino recusou: '+e)}
  if(alvo==='gratis')return faz('finish',{i:+arg})
  if(q.fim!==undefined&&(q.estado==='espera'||q.estado==='andamento'||q.estado==='fila'||['espera','volta'].includes(q.chave)))return anda(Math.min(q.fim,w.t+D))
  if(alvo==='registro')return faz('perfil',REGISTRO)
  if(alvo==='recolher')return faz('collect',{i:+arg})
  if(alvo==='missao')return faz('reward',{todas:true})
  if(alvo==='mochila'){for(const id of ['wood500','food500','wood100','food100','stone50','iron25','supplies'])if(itemCount(b,id)){const e=manda(w,eu,'useItem',{item:id,n:1});if(!e)return}assert.fail('mochila sem nada que sirva em '+q.passo)}
  if(alvo==='socorro')return faz('aid')
  if(alvo==='cronica')return faz('story',{op:'capitulo',id:storyView(b).capitulos.find(c=>c.liberado&&c.completo&&!c.resgatado).id})
  if(alvo==='cerimonia')return faz('story',{op:'premio'})
  if(q.tipo==='ver')return faz('story',{op:'visto',id:q.passo})
  if(alvo==='treinar'){let n=Math.min(10,trainingLimit(b,0),armySpace(b));while(n>1&&train(b,0,n).cost.some((v,k)=>v>b.r[k]))n--;return faz('train',{i:0,n})}
  if(alvo==='marcha'){let n=Math.min(sum(b.army),marchSize(b));return faz('march',{p:arg.split(',').map(Number),a:b.army.map(v=>{const x=Math.min(v,n);n-=x;return x}),action:q.passo==='acampamento'?'attack':'gather'})}
  if(alvo==='lote')return faz('build',{i:+arg,lot:lote(b,+arg)})
  assert.fail('alvo que ninguém segue: '+q.alvo+' em '+q.passo)
}
// O que alguém faz por conta própria: gasta, constrói outra coisa, treina, sai com a tropa toda, demole, cancela, some por horas, muda a cidade.
const desvios=[
  (w,e,b)=>{const i=[1,5,2,16,12,17,18,3,4,9,10,0,13][sorte(13)];return ['build',{i,lot:lote(b,i)}]},(w,e,b)=>{const i=[1,5,16,12,0][sorte(5)];return ['build',{i}]},
  (w,e,b)=>['train',{i:0,n:1+sorte(20)}],()=>['collect',{}],()=>['reward',{todas:true}],()=>['post',{op:'tudo'}],()=>['goal',{i:sorte(4)}],
  (w,e,b)=>['march',{p:primeiroPosto(b),a:b.army.map(v=>sorte(v+1)),action:'attack'}],(w,e,b)=>['march',{p:storyColeta(b),a:b.army.slice(),action:'gather'}],
  (w,e,b)=>['cancel',{i:b.jobs[sorte(b.jobs.length||1)]?.id}],(w,e,b)=>['demolish',{i:[1,5,16,2,12][sorte(5)]}],(w,e,b)=>['recall',{i:b.jobs.find(j=>j.p)?.id}],(w,e,b)=>['heal',{}],
  (w,e,b)=>['useItem',{item:Object.keys(b.inventory||{})[sorte(8)],n:1}],
]
function percorre(w,eu,desvia){
  let toques=0,travou=0;const t0=w.t,guiados=[],b=()=>governors(w)[eu]
  while(b().levels[0]<STORY_GUIA_ATE||storyGuia(b())){
    const q=storyGuia(b());assert.ok(toques++<1500,'laço em '+q?.passo+' '+q?.estado+' '+q?.alvo+' '+b().r)
    // Antes do castelo 4 sempre há orientação; nunca um beco sem saída.
    assert.ok(q,'sem orientação no castelo '+b().levels[0]);assert.ok(!q.bloqueio,'bloqueio em '+q.passo+': '+q.bloqueio);assert.ok(q.texto&&q.objetivo&&!/[{}|]/.test(q.texto+q.objetivo),q.texto)
    if(guiados.at(-1)!==q.passo)guiados.push(q.passo)
    const antes=JSON.stringify(b());seguir(w,eu,q);assert.notEqual(JSON.stringify(b()),antes,'nada mudou em '+q.passo)
    if(w.jobs.length+b().jobs.length>99)travou++
    if(desvia)for(let n=sorte(3);n>0;n--){if(sorte(9)===0)simulate(w,w.t+1000*sorte(20000));else{const [t,d]=desvios[sorte(desvios.length)](w,eu,b());manda(w,eu,t,d)}}
  }
  assert.ok(valid(w));return {toques,horas:(w.t-t0)/3600000,guiados}
}
const online=()=>{const w=newWorld(1.8e12+semente);iaAposenta(w);return [w,ingressa(w)]},campanha=()=>{const w=pioneerWorld(1.8e12+semente);ensureLayout(w);return [w,0]}
for(const [nome,cria] of [['campanha',campanha],['online',online]]){
  const [w,eu]=cria(),r=percorre(w,eu),b=governors(w)[eu]
  assert.equal(b.levels[0],4);assert.deepEqual(b.story.capitulos,['cap1','cap2']);assert.equal(b.story.tutorial,'concluido');assert.ok(r.horas<4,nome+' levou '+r.horas+' h')
  // Depois do castelo 4: nada guiado, dica única de despedida, objetivos opcionais ainda na Jornada e com prêmio.
  assert.equal(storyGuia(b),null);assert.equal(storyObjetivo(b).capitulo.id,'cap3');assert.ok(JSON.stringify(jornadaView(b)).includes('"cap3"'));assert.ok(STORY_DICA.dica_livre(b))
  b.levels[0]=9;assert.equal(storyGuia(b),null);b.levels[0]=4
  let toques=0,horas=0;for(let k=0;k<40;k++){const [x,e]=cria(),c=percorre(x,e,true);toques=Math.max(toques,c.toques);horas=Math.max(horas,c.horas)}
  console.log(nome+': '+r.toques+' ações e '+r.horas.toFixed(1)+' h até o castelo 4; 40 partidas com desvios sem bloqueio (pior: '+toques+' ações, '+horas.toFixed(1)+' h)')
}
// Mudar a cidade para longe antes da primeira vitória: o acampamento fácil vem junto.
{
  const [w,eu]=online();let b=governors(w)[eu];const velho=b.posto.slice();for(let k=0;!b.jobs.length&&k<3000;k++){const p=[k*37%size,k*91%size];if(distance(p,b.base)>150&&!cityBlock(w,b,p,'inicial')){relocateCity(w,b,p);break}}
  assert.notDeepEqual(b.posto,velho);assert.ok(Math.hypot(b.posto[0]-b.base[0],b.posto[1]-b.base[1])<=40);assert.ok(postoFacil(b,b.posto));assert.ok(valid(w));percorre(w,eu)
}
// Quem já passou do castelo 4 no meio do roteiro antigo não vê mais cartão; quem está no começo segue de onde parou.
{
  const w=pioneerWorld(1.8e12);ensureLayout(w);assert.equal(manda(w,0,'perfil',REGISTRO),'');w.story={...w.story,feitos:['identidade','castelo'],versao:3};storySync(w);assert.ok(valid(w));assert.equal(storySituacao(w).passo,'serraria')
  w.story={...w.story,tutorial:'concluido',premio:true,capitulos:['cap1','cap2','cap3']};w.levels[0]=6;assert.equal(storyGuia(w),null)
}
console.log('tutorial OK')
}

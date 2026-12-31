// Simula uma pessoa jogando do zero, com o MESMO motor e os mesmos comandos da tela, sem compras e sem recurso de graça.
// Uso: node compile-core.cjs && cat core.js ferramentas/progressao.js | PERFIL=casual SEMENTE=1 DIAS=60 node
// Premissas dos perfis (declaradas, não medidas em pessoas reais):
//   casual: 2 visitas por dia, 7 min cada, falta 1 dia em cada 7; primeira visita de 25 min.
//   ativo:  7 visitas por dia, 12 min cada, falta 1 dia em cada 30; primeira visita de 75 min.
//   intensivo: 12 visitas por dia, 25 min cada, não falta; primeira visita de 150 min.
// Os dois recolhem, constroem, pesquisam, treinam, coletam no mapa, vencem acampamentos, usam itens e recebem prêmios.
// Loja Real: LOJA=gratis|casual|moderado|intensivo|elevado liga a carteira. Sem a variável, a loja não é usada (compara com versões antigas).
//   gratis: só cesta, feitos e eventos. casual: Madeira e Ferro por mês (R$ 10,50). moderado: Ferro, Bronze e Prata (R$ 52,70).
//   intensivo: um de cada até o Ouro (R$ 115,20). elevado: todos os pacotes até o limite do mês (R$ 303,50).
//   As moedas vão inteiras para aceleração e recursos, nunca para aparência: é o pior caso para o equilíbrio.
// Roteiro automatizado. Apenas o perfil de guerra força ataques a cidades. Nenhum disputa a capital.
// Decisões a cada 20 a 120 s ou em intervalos de 6 min no ensaio anual. MINUTOS mede só a primeira sessão.
{
const PERFIS={
  moderado:{horas:[8,13,18,22],minutos:11,primeira:45,falta:1/14,treina:.65,acampa:2},
  casual:{horas:[12.5,21],minutos:7,primeira:25,falta:1/7,treina:.55,acampa:1},
  ativo:{horas:[7.2,9.8,12.4,15.2,18.1,20.4,22.6],minutos:12,primeira:75,falta:1/30,treina:.75,acampa:3},
  intensivo:{horas:[6.8,8.2,9.8,11.4,12.9,14.6,16.2,17.8,19.2,20.6,21.9,23.2],minutos:25,primeira:150,falta:0,treina:.85,acampa:6},
}
const id=process.env.PERFIL||'casual',P=PERFIS[id],DIAS=+process.env.DIAS||60,SEMENTE=+process.env.SEMENTE||1,MARCOS=[1,7,14,15,30,60,90,120,180,365,730].filter(d=>d<=DIAS)
const modo=process.env.ESTILO
// A mesma política pode ser executada com o motor anterior, para ter um controle.
const campanha={incursoes:0,derrotas:0,vitorias:0,projetos:0,gasto:0,niveis:{1:0}}
let ataqueDia=-1
function campanhaVisita(){
  const nivel=w.levels[0],d=periodDay(w.t)
  // Choque exógeno para medir reposição, sem fabricar um saque nem alterar o PvP.
  if(modo==='atacado'&&nivel>=5&&d!==ataqueDia&&d%7===0&&sum(w.army)>10){
    const left=w.army.map(n=>Math.floor(n*.75)),baixa=harm(w,w.army,left)
    w.army=left;baixa.w.forEach((n,i)=>w.hurt[i]+=n)
    campanha.derrotas++;ataqueDia=d
  }
  if(modo==='guerra'&&nivel>=8&&d!==ataqueDia&&d%3===0&&sum(w.army)>=100){
    const a=botMarchArmy(w,.48)
    for(const b of w.bots.filter(b=>sum(b.army)>0).sort((x,y)=>sum(y.army)-sum(x.army))){
      if(faz('march',{action:'raid',p:b.base.slice(),a,confirm:true})){ataqueDia=d;campanha.incursoes++;break}
    }
  }
  if(nivel===40&&typeof legadoPlano==='function'&&process.env.SEM_PROJETOS!=='1'){
    for(const i of [0,1,2].sort((a,b)=>(w.legado?.obras[a]||0)-(w.legado?.obras[b]||0))){
      const p=legadoPlano(w,i)
      if(!p.disponivel||p.custo.some((v,k)=>v*1.35>w.r[k]))continue
      if(faz('legado',{i})){campanha.projetos++;campanha.gasto+=sum(p.custo);break}
    }
  }
}
function mochilaDetalhe(){
  let recursos=0,horas=0
  const inclui=(i,n)=>{if(i.kind==='resource')recursos+=i.amount*n
    if(i.kind==='carga')horas+=i.amount*n
    if(i.contents)for(const [k,v] of Object.entries(i.contents))inclui(itemsById[k],v*n)}
  for(const i of itemCatalog)if(itemCount(w,i.id))inclui(i,itemCount(w,i.id))
  return {recursos,horas,valorAtual:recursos+sum(cargaRende(w,horas))}
}
if(modo==='militar')Object.assign(P,{treina:.98,acampa:8})
if(modo==='economico')Object.assign(P,{treina:.32,acampa:0})
if(modo==='coleta')Object.assign(P,{treina:.8,acampa:0})
let g=SEMENTE*7919+({ativo:77,intensivo:131}[id]||13);const rnd=()=>(g=(g*48271)%2147483647)/2147483647
const D=86400000,H=3600000,T0=Date.UTC(2027,0,3+SEMENTE)+11*H
const w=pioneerWorld(T0);ensureLayout(w)
if(process.env.SEM_TURNOS)for(const b of w.bots)b.next=T0+(DIAS+1)*D
// ---------- fluxo de recursos da pessoa, por origem ----------
const porMaterial={},fluxo={},_book=book;let agora=0
const custosFilas={}
book=function(s,d,c,custo){
  if(s===w&&custo){
    const chave=(custo.evento||'pagamento')+'/'+custo.classe
    const linha=custosFilas[chave]??=zero()
    ;(custo.restituido||d).forEach((v,k)=>linha[k]+=v)
  }
  if(s===w){const linha=porMaterial[c]??=zero();d.forEach((v,k)=>linha[k]+=v);const f=fluxo[c]??=[0,0];for(const v of d)f[v>0?0:1]+=v}return _book(s,d,c,custo)}
// As revisões anteriores podem continuar servindo de controle, mas não têm
// a decomposição por origem. Não preencher séries históricas com zeros.
const temMarchas=typeof posicaoMarchas==='function'
const movimentosMarcha={},movimentosItens={},movimentosReserva={}
const movimentosValores={}
const valoresAtuais=()=>posicaoValores([w],Object.values(w.alliances?.list||{}))
const saldosIniciais=typeof posicaoValores==='function'?valoresAtuais():null
const acervoInicial=typeof posicaoItens==='function'?posicaoItens([w]):null
const porOrigem={},estoques={}
function registrarOrigem(b,fonte,conta,chave,d){
  if(b!==w||!fonte)return
  const grupo=porOrigem[fonte]??={}
  const serie=grupo[conta]??={}
  if(typeof d==='number')serie[chave]=(serie[chave]||0)+d
  else{
    const linha=serie[chave]??=zero()
    d.forEach((v,k)=>linha[k]+=v)
  }
}
if(temMarchas)watchFlows((d,c,t,custo,b,fonte)=>{
  // A manutenção periódica debita o caixa sem passar pelo livro de ordens.
  if(b===w&&c==='Manutenção militar'){
    const linha=porMaterial[c]??=zero()
    d.forEach((v,k)=>linha[k]+=v)
    const f=fluxo[c]??=[0,0]
    f[1]+=d[1]
  }
  registrarOrigem(b,fonte,'porMaterial',c,d)
  if(custo)registrarOrigem(b,fonte,'custosFilas',custo.evento+'/'+custo.classe,custo.restituido||d)
},(b,c,d,t,fonte)=>{
  if(b!==w)return
  const linha=estoques[c]??=zero()
  d.forEach((v,k)=>linha[k]+=v)
  registrarOrigem(b,fonte,'estoques',c,d)
},
(b,j,evento,d,fonte)=>{
  registrarOrigem(b,fonte,'movimentosMarcha',evento,d)
  if(b!==w)return
  const linha=movimentosMarcha[evento]??=zero()
  d.forEach((v,k)=>linha[k]+=v)
},(b,conta,evento,id,n,fonte)=>{
  if(conta==='reserva')registrarOrigem(b,fonte,'movimentosReserva',evento,n)
  else registrarOrigem(b,fonte,'movimentosItens',[conta,evento,id].join('/'),n)
  if(b!==w)return
  if(conta==='reserva'){
    const linha=movimentosReserva[evento]??=zero()
    n.forEach((v,k)=>linha[k]+=v)
  }else{
    const chave=[conta,evento,id].join('/')
    movimentosItens[chave]=(movimentosItens[chave]||0)+n
  }
},(b,conta,evento,d,fonte)=>{
  registrarOrigem(b,fonte,'movimentosValores',conta+'/'+evento,d)
  if(b!==w)return
  const linha=movimentosValores[conta+'/'+evento]??=zero()
  d.forEach((v,k)=>linha[k]+=v)
})
// Tempo de obra de fato, para medir quanto as filas ficam vazias.
const _finish=finish;finish=function(s,j,m){if(s===w&&['tech','build','forge'].includes(j.kind))diasComAvanco.add(Math.floor((s.t-T0)/D));if(s===w&&j.kind==='build'){conta.obrando+=j.end-j.start;if(j.i===0&&!j.demolition)campanha.niveis[s.levels[0]+1]=+((s.t-T0)/D).toFixed(3)}return _finish(s,j,m)}
// Baixas por tipo de luta: mortos e feridos, o que faltou de leito, vigor gasto, saque trazido e custo de repor e de curar.
const luta={},_anota=(tipo,mortos,feridos,cheio=0)=>{const l=luta[tipo]??={lutas:0,mortos:0,feridos:0,semLeito:0,repor:0,curar:0,saque:0,vigor:0};l.lutas++;l.mortos+=sum(mortos);l.feridos+=sum(feridos);l.semLeito+=cheio
  mortos.forEach((n,u)=>{if(n)l.repor+=sum(train(w,u,n).cost)});if(sum(feridos))l.curar+=sum(healPlan(sum(feridos),w).cost);return l}
if(typeof cacaBaixas==='function'){const _b=cacaBaixas;cacaBaixas=function(s,j,left){const a=j.a.slice(),r=_b(s,j,left);if(s===w){const caiu=a.reduce((n,v,i)=>n+v-left[i],0),f=cacaEspecie(j.alvo.e),l=_anota(f.encontro?'chefe':f.covil?'covil':'caçada',j.loss,j.wounds,Math.max(0,sum(j.loss)-(f.encontro?Math.floor(caiu*.03)+4:0)));l.vigor+=j.gasto||f.vigor}return r}}
{const _h=harm;harm=function(b,a,left){const r=_h(b,a,left);if(b===w)_anota('cidade ou reunião',r.loss,r.w);return r}
const _r=report;report=function(s,j,titulo){if(s===w&&j.action==='raid'&&['Cidade vencida','Ataque repelido'].includes(titulo))campanha[j.battle.win?'vitorias':'derrotas']++;if(s===w&&j.p&&j.battle&&j.action==='attack'&&j.guard&&!j.lado&&[4,5].includes(tile(j.p).k)){const l=_anota('acampamento',j.loss||zero(),j.wounds||zero())}if(s===w&&j.p&&j.loot&&j.alvo){const f=cacaEspecie(j.alvo.e),l=luta[f.encontro?'chefe':f.covil?'covil':'caçada'];if(l)l.saque+=sum(j.loot)}return _r.apply(this,arguments)}}
let recusa='';const tenta=(tipo,dados={})=>{try{act(w,tipo,dados,w);return true}catch(e){recusa=e.message;return false}}
const diasComAvanco=new Set()
const conta={agendadas:0,trocas:0,diasCompletos:0,semanasCompletas:0,sessoes:0,comandos:0,obras:0,estudos:0,treinados:0,acelerado:0,gratis:0,filas:0,obrando:0,relogio:0,saques:0,defesas:0,pontosPerdidos:0,coletas:0,ataques:0,paradas:{},recusas:{}}
const faz=(tipo,dados)=>{const r=tenta(tipo,dados);if(r)conta.comandos++;return r}
// ---------- Loja Real ----------
const GASTO={gratis:{},casual:{madeira:1,ferro:1},moderado:{ferro:1,bronze:1,prata:1},intensivo:{madeira:1,ferro:1,bronze:1,prata:1,ouro:1},elevado:typeof LOJA==='undefined'?{}:Object.fromEntries(LOJA.pacotes.map(p=>[p.id,p.mes]))}
// Tropa inteira do jogador, por arma: em casa, em marcha e no hospital. É o que se compara entre quem paga e quem não paga.
const tropaInteira=()=>w.army.map((v,k)=>v+w.hurt[k]+w.jobs.reduce((n,j)=>n+(j.p?(j.a?.[k]||0)+(j.wounds?.[k]||0):0),0))
const PAGA=process.env.LOJA?GASTO[process.env.LOJA]:null,loja={centavos:0,pacotes:0,moedas:0,gratis:0,gasto:{},horas:0};if(PAGA){carteiraIniciar(w);carteiraAmbiente(w,'ensaio')}
function lojaReal(){
  if(!PAGA)return
  for(const g of lojaGanhos(w))if(g.pronto&&faz('loja',{op:'resgatar',id:g.id}))loja.gratis+=g.moedas||0
  // Do maior para o menor: quem paga leva primeiro o de melhor valor que o castelo já libera.
  for(const p of [...LOJA.pacotes].reverse())while(lojaUso(w,'k:'+p.id,'mes')<(PAGA[p.id]||0)&&lojaPacoteCabe(w,p).ok){
    lojaEntregaPacote(w,{pedido:'SIMULADO-'+(++loja.pacotes),pacote:p.id,ambiente:'ensaio'});loja.centavos+=p.centavos;loja.moedas+=p.moedas}
  const r=rota(),falta=r&&!r.inProgress&&r.d.cost.some((v,k)=>v>w.r[k]),ordem=falta?['item:carga12','item:carga4','of_obra']:['of_obra','item:speed28800','item:speed3600','item:build3600','of_estudo','item:research3600','item:train3600','item:buffProd8','item:vigor100']
  for(const k of ordem){const p=LOJA_POR_ID[k];while(p&&lojaPreco(w,p).preco<=w.carteira.saldo&&lojaCabe(w,p).max>0){const preco=lojaPreco(w,p).preco;if(!faz('loja',{op:'comprar',produto:k,n:1,preco}))break;loja.gasto[k]=(loja.gasto[k]||0)+preco}}
}
// ---------- prêmios e itens ----------
function recebe(){
  if(w.story){
    for(const p of STORY.passos)if(p.tipo==='ver'&&!w.story.vistos?.includes?.(p.id))tenta('story',{op:'visto',id:p.id})
    if(!w.story.prologo)tenta('story',{op:'prologo'})
    const v=storyView(w);if(v.premioDisponivel)faz('story',{op:'premio'})
    for(const c of v.capitulos)if(c.liberado&&c.completo&&!c.resgatado)faz('story',{op:'capitulo',id:c.id})
  }
  if(storyMissoes(w))faz('reward',{todas:true})
  for(let i=0;i<4;i++)if(goalState(w,i).pronta)faz('goal',{i})
  if(modo!=='semResgate'&&vipHoje(w))faz('vip',{op:'diario'})
  if(w.post?.some(postPendente))faz('post',{op:'coletarTudo'})
  if(w.t>=w.dailyNext)faz('dailyItem')
  if(activityReady(w))for(let i=0;i<3;i++){if(tenta('claimDaily',{i})&&i===2)conta.diasCompletos++;if(tenta('claimWeekly',{i})&&i===2)conta.semanasCompletas++}
  while((w.lordClaimed+1)*5<=lordLevel(w)&&faz('claimLord'));
  if(w.levels[TAVERNA])for(const c of contracts(w))if(!c.claimed&&c.progress>=c.goal)faz('contract',{i:c.i})
  if(w.pending.some(v=>v>0))tenta('pending')
  if(typeof cacaProntas==='function'&&cacaProntas(w))faz('caca',{op:'tudo'})
}
function usaItens(){
  for(const id of ['supplies','military','royal','campaignChest',...(PAGA?['bauTesouro']:[])])while(itemCount(w,id)&&faz('useItem',{item:id,n:1}));
  for(let u=0;u<4;u++)while(itemCount(w,'recruit'+u)&&faz('useItem',{item:'recruit'+u,n:1}));
  if(sum(w.hurt)&&itemCount(w,'medkit'))faz('useItem',{item:'medkit',n:1})
  for(const id of ['xp20','xp100'])if(itemCount(w,id))faz('useItem',{item:id,n:itemCount(w,id),i:1})
  for(let i=0;i<3;i++)while(tenta('talent',{i}));
}
// Pacotes de recurso só saem da mochila quando falta algo para a próxima obra.
function abrePacotes(custo){
  for(const [k,ids] of [[0,['wood2500','wood500','wood100']],[1,['food2500','food500','food100']],[2,['stone1250','stone250','stone50']],[3,['iron625','iron125','iron25']]])
    for(const id of ids){const falta=custo[k]-w.r[k],v=itemsById[id].amount,n=Math.min(1000,itemCount(w,id),Math.ceil(falta/v));if(falta>0&&n>0)faz('useItem',{item:id,n})}
  if(PAGA)for(const id of ['carga12','carga4','carga1'])while(!cabe(custo)&&itemCount(w,id)&&faz('useItem',{item:id,n:1}));
}
const acelera=(j,tipos)=>{for(const id of tipos){
  const v=itemsById[id].amount*1000
  while(j.end-w.t>freeState(w,j).limite&&itemCount(w,id)&&(j.end-w.t)>=v*.8){const antes=j.end;if(!faz(id==='speed30'?'boost':'useItem',id==='speed30'?{i:j.id}:{item:id,n:1,i:j.id}))break;conta.acelerado+=antes-Math.max(w.t,j.end);if(!w.jobs.includes(j))return}
}}
// Tempo poupado pelo GRÁTIS, por tipo de fila, em milissegundos.
const poupado={build:0,tech:0,train:0,heal:0}
const conclui=()=>{for(const j of w.jobs.slice()){const resta=j.end-w.t;if(freeFinish(w,j)&&faz('finish',{i:j.id})){conta.gratis++;if(j.kind in poupado)poupado[j.kind]+=Math.max(0,resta)}}}
// ---------- decisões ----------
const rota=()=>nextInvestment(w,0)
const cabe=(c,reserva=zero())=>c.every((v,k)=>!v||v<=w.r[k]-reserva[k])
// Barato: não atrasa a reserva em nenhum recurso de forma sensível.
const barato=(c,reserva)=>c.every((v,k)=>!v||v<=w.r[k]-reserva[k]||v<=w.r[k]*.04)
function ergue(i){
  const dados={i};if(!w.levels[i]){const lot=suggestParcel(w,i);if(lot===null){conta.recusas[names[i]+' sem lote']=(conta.recusas[names[i]+' sem lote']||0)+1;return false}dados.lot=lot}
  if(!faz('build',dados)){conta.recusas[names[i]+' '+recusa]=(conta.recusas[names[i]+' '+recusa]||0)+1;return false}
  conta.obras++;const j=w.jobs.at(-1);if(w.region.clan>=0)tenta('help',{i:j.id});return true
}
function constroi(){
  const horas=x=>x.ganho?x.c/x.ganho:Infinity,nao=new Set()
  for(let n=0;n<12&&freeBuildQueue(w);n++){
    const alvo=rota(),lista=listedSlots(w).filter(i=>w.levels[i]<w.levels[0]&&!castleLock(w,i)&&!w.jobs.some(j=>j.kind==='build'&&j.i===i)).map(i=>{
      const d=plan(w,i),t=typeOf(i),c=sum(d.cost),ganho=PRODUCES[t]===undefined?0:unitRate(t,w.levels[i]+1)-unitRate(t,w.levels[i])
      return {i,d,ganho,c}
    }).filter(x=>!x.d.req.length&&!nao.has(x.i))
    // Produtor que se paga em até um dia e meio vem antes de tudo.
    const rapido=lista.filter(x=>horas(x)<36&&cabe(x.d.cost)).sort((x,y)=>horas(x)-horas(y))[0]
    if(rapido){if(!ergue(rapido.i))nao.add(rapido.i);continue}
    // Praça de reunião: marcha maior quando o exército já não cabe nas marchas.
    const praca=lista.find(x=>x.i===15);if(praca&&marchSize(w)*marchLimit(w)<armyCommitted(w)*1.1&&praca.c<sum(w.r)*.3&&cabe(praca.d.cost)&&ergue(15))continue
    let reserva=zero()
    if(alvo&&!alvo.inProgress&&!alvo.d.req.length){abrePacotes(alvo.d.cost);if(cabe(alvo.d.cost)){if(ergue(alvo.i))continue}else reserva=alvo.d.cost}
    // Enquanto junta para a obra principal: o que cabe sem mexer na reserva, ou é barato perto do estoque.
    const outro=lista.filter(x=>cabe(x.d.cost)&&barato(x.d.cost,reserva)).sort((x,y)=>Math.min(horas(x),400+w.levels[x.i]*8)-Math.min(horas(y),400+w.levels[y.i]*8))[0]
    if(!outro)break
    if(!ergue(outro.i))nao.add(outro.i)
  }
}
// Antes de sair: enche a agenda com o caminho do castelo e, na falta, com produtores ou apoio barato.
function agenda(){
  while(!freeBuildQueue(w)&&agendaDe(w).length<agendaLimite(w)){
    const niveis=niveisPrevistos(w),v={...w,levels:niveis,jobs:w.jobs.filter(j=>j.kind!=='build')},alvo=nextInvestment(v,0)
    if(alvo&&niveis[alvo.i]&&!agendaPlano(w,alvo.i).erro){if(faz('agenda',{i:alvo.i})){conta.agendadas++;continue}}
    const reserva=alvo&&niveis[alvo.i]?alvo.d.cost:zero()
    const outro=listedSlots(w).filter(i=>niveis[i]&&!agendaPlano(w,i).erro).map(i=>{const d=agendaPlano(w,i),t=typeOf(i),c=sum(d.cost),g=PRODUCES[t]===undefined?0:unitRate(t,d.alvo)-unitRate(t,d.alvo-1);return {i,d,c,h:g?c/g:400+d.alvo*8}})
      .filter(x=>x.h<36||barato(x.d.cost,reserva)).sort((x,y)=>x.h-y.h)[0]
    if(!outro||!faz('agenda',{i:outro.i}))break
    conta.agendadas++
  }
}
// Economia e obra primeiro, depois tropa, defesa e, por fim, as especializações. Os números são os de academia.ts.
const ESTUDOS=[1,3,0,16,17,18,19,1,8,6,4,23,42,2,28,30,32,7,22,20,21,26,5,24,27,35,9,36,37,45,29,31,33,34,25,44,43,40,39,38,41,14,15,10,11,12,13,46,47,48]
function pesquisa(){
  if(!w.levels[8]||w.jobs.some(j=>j.q==='tech'))return
  for(let k of ESTUDOS){
    for(let n=0;n<4;n++){const m=researchMissing(w,k)[0];if(!m)break;k=m[0]}
    if(w.tech[k]>=researchLimit(w,k)||researchMissing(w,k).length)continue
    const d=techPlan(w,k);if(d.cost.every((v,n)=>v<=Math.min(w.r[n],rate(w,n)*30))&&faz('tech',{i:k})){conta.estudos++;return}
  }
}
function treina(){
  const alvo=Math.min(armyCapacity(w)*P.treina,rate(w,1)*.55/BALANCE.upkeep[0]),r=rota(),reserva=r&&!r.inProgress&&!r.d.req.length?r.d.cost.map(v=>v*.5):zero()
  for(const u of [0,1,2,3]){
    if(!w.levels[schools[u]]||w.jobs.some(j=>j.q==='train'+u)||armyCommitted(w)>=alvo)continue
    let n=Math.min(trainingLimit(w,u),armySpace(w),Math.ceil(alvo-armyCommitted(w)))
    while(n>0&&!cabe(train(w,u,n).cost,reserva))n=Math.floor(n/2)
    if(n>0&&faz('train',{i:u,n}))conta.treinados+=n
  }
  for(let u=0;u<4;u++){const d=promotionPlan(w,u);if(!d.block&&w.army[u]>=20&&d.cost.every((v,k)=>v*4<=w.r[k]))faz('promote',{i:u,n:d.tier})}
  if(sum(w.hurt)&&healMax(w)&&!w.jobs.some(j=>j.q==='heal'))faz('heal')
}
// Mercado: troca o que sobra pelo que falta à próxima obra do castelo.
function mercado(){
  if(typeof trocaPlano!=='function'||!w.levels[MERCADO])return
  const r=rota();if(!r||r.inProgress)return
  const c=r.d.cost,falta=[0,1,2,3].filter(k=>c[k]>w.r[k]).sort((x,y)=>c[y]/(1+w.r[y])-c[x]/(1+w.r[x]))[0];if(falta===undefined)return
  const de=[0,1,2,3].filter(k=>k!==falta).sort((x,y)=>(w.r[y]-c[y])*RULES.mercado.troca.valor[y]-(w.r[x]-c[x])*RULES.mercado.troca.valor[x])[0]
  const v=RULES.mercado.troca.valor,p=trocaPlano(w,de,falta,1),n=Math.min(p.maximo,Math.floor((w.r[de]-c[de])*.6),Math.ceil((c[falta]-w.r[falta])*v[falta]/v[de]/(1-p.taxa)))
  if(n>0&&trocaPlano(w,de,falta,n).recebe>0&&faz('troca',{i:de,para:falta,n}))conta.trocas++
}
let acampou={dia:-1,n:0}
// Caçada: gasta o vigor enquanto houver alvo com vitória folgada, sempre deixando uma marcha para a coleta quando der.
// SEMCACA=1 joga como na 0.66.0, para comparar as duas economias com o mesmo roteiro.
const CACADOR=typeof cacaEscala==='function'&&!process.env.SEMCACA
function cacada(){
  const livres=marchLimit(w)-w.jobs.filter(j=>j.p).length
  if(!CACADOR||w.levels[0]<CACA.castelo||!w.levels[3]||sum(w.army)<30||livres<1||livres<2&&marchLimit(w)>1&&w.jobs.some(j=>j.action==='cacar'))return false
  // Troca de troféus: o que o reino usa de fato.
  for(const x of cacaLoja(w))if(['mat2','mat3','speed3600','mat4','mat5'].includes(x.id)&&x.restam&&!x.falta.length)faz('caca',{op:'troca',id:x.id})
  if(vigorLivre(w)<20)for(const v of [...(PAGA?['vigor100']:[]),'vigor50','vigor25','vigor10'])if(itemCount(w,v)&&faz('useItem',{item:v,n:1})){conta.pocoes=(conta.pocoes||0)+itemsById[v].amount;break}
  const officer=officers.find(o=>!w.jobs.some(j=>j.q===o)),chefe=(w.cacadas?.chefes||[]).find(c=>!cacaBloqueio(w,chefeAlvo(c))&&vigorLivre(w)>=cacaEspecie(c.e).vigor)
  if(chefe){const e=cacaEscala(w,w,chefeAlvo(chefe));if(e&&e.parte>=.5&&e.perdas<=.45&&faz('march',{p:chefe.p,a:e.a,action:'cacar',formation:e.formation,officer})){conta.assaltos=(conta.assaltos||0)+1;return true}}
  const l=monstrosPerto(w,w.base,id==='casual'?30:45).filter(m=>!cacaEspecie(m.e).encontro&&!cacaBloqueio(w,m)&&cacaEspecie(m.e).vigor<=vigorLivre(w)&&m.n>=w.levels[0]-8)
    .sort((x,y)=>y.n*cacaEspecie(y.e).vigor/(20+distance(y.p,w.base))-x.n*cacaEspecie(x.e).vigor/(20+distance(x.p,w.base))).slice(0,40)   // procura por dificuldade, como na busca do jogo
  for(const m of l){const e=cacaEscala(w,w,m);if(e?.r.win&&e.perdas<=.15&&faz('march',{p:m.p,a:e.a,action:'cacar',formation:e.formation,officer})){conta.cacadas=(conta.cacadas||0)+1;return true}}
  return false
}
function marchas(){
  if(modo!=='coleta')while(cacada());
  const livres=()=>marchLimit(w)-w.jobs.filter(j=>j.p).length
  if(!sum(w.army)||livres()<1)return
  const hoje=periodDay(w.t);if(acampou.dia!==hoje)acampou={dia:hoje,n:0}
  // Acampamento: só com vitória prevista e poucas baixas, como a prévia da tela mostra.
  if(w.levels[3]&&acampou.n<P.acampa&&livres()>0){
    const a=botMarchArmy(w,.8),alvos=w.won?findTargets(w,4,0,4):[{p:first}]
    for(const x of alvos){const r=fight(a,x.p===first?guard(x.p):challengeGuard(x.p,0),attackSkill(w),0,0,0,0,combatKit(w))
      if(r.win&&sum(r.left)>=sum(a)*.75&&faz('march',{p:x.p,a,action:'attack',officer:officers.find(o=>!w.jobs.some(j=>j.q===o))})){acampou.n++;conta.ataques++;break}}
  }
  while(livres()>0&&sum(w.army)>=5){
    // Coleta o que mais falta para a próxima obra; sem falta, o recurso com menos horas de estoque.
    const r=rota(),c=r?r.d.cost:zero(),ordem=[0,1,2,3].filter(k=>k<2||bestLevel(w,k===2?6:7)||w.levels[0]>=9).sort((x,y)=>(w.r[x]-c[x])/(1+c[x])-(w.r[y]-c[y])/(1+c[y]))
    const n=livres(),a=w.army.map(v=>Math.floor(v/n));let tam=marchSize(w)/Math.max(1,sum(a));if(tam<1)for(let k=0;k<4;k++)a[k]=Math.floor(a[k]*tam)
    if(!sum(a))break
    let foi=false
    for(const k of ordem){for(const x of findTargets(w,k,0,12).sort((p,q)=>q.stock/(4+q.d)-p.stock/(4+p.d)))
      if(!pontoOcupado(w,x.p)&&faz('march',{p:x.p,a,action:'gather',officer:['Breno','Lia','Íris'].find(o=>!w.jobs.some(j=>j.q===o))})){foi=true;conta.coletas++;break}
      if(foi)break}
    if(!foi)break
  }
}
function alianca(){
  if(w.region.clan<0&&w.levels[0]>=2)for(const a of Object.values(ensureAlliances(w).alliances.list))if(faz('join',{i:a.id}))break
  if(w.region.clan>=0&&w.t>=w.region.gift&&w.strategy.donations<(id==='casual'?2:6)&&donationCost(w).every((v,k)=>v*5<=w.r[k]))faz('give',{i:0})
}
function passada(){
  if(w.stock.some(v=>v>=3600000))faz('collect');recebe();lojaReal();usaItens();conclui();mercado();constroi();conclui();if(typeof agendaPlano==='function')agenda();pesquisa();alianca();campanhaVisita();marchas();treina()
  if(w.levels[POCO]){const i=wellInfo(w),r=rota();for(let n=0;n<i.restamGratis;n++)faz('wish',{i:r?[0,1,2,3].sort((x,y)=>(w.r[x]-r.d.cost[x])/(1+r.d.cost[x])-(w.r[y]-r.d.cost[y])/(1+r.d.cost[y]))[0]:0})}
  const r=rota(),j=r?.inProgress&&w.jobs.find(j=>j.kind==='build'&&j.i===r.i)
  if(j)acelera(j,w.levels[0]<5?['speed30','speed300']:[...(PAGA?['build3600']:[]),'speed28800','speed3600','build900','speed300','speed30'])
  const e=w.jobs.find(j=>j.kind==='tech');if(e)acelera(e,[...(PAGA?['research3600']:[]),'research900']);const t=w.jobs.find(j=>j.kind==='train');if(t)acelera(t,[...(PAGA?['train3600']:[]),'train900']);const h=PAGA&&w.jobs.find(j=>j.q==='heal');if(h)acelera(h,['heal3600','heal900'])
  if(PAGA&&itemCount(w,'buffProd8'))tenta('useItem',{item:'buffProd8',n:1})
  conclui()
}
function anda(t){
  t=Math.round(t)
  const lim=buildLimit(w),antes=w.t
  conta.filas+=(t-antes)*lim
  conta.relogio+=t-antes
  compactHistory(w) // Mesma retenção de cartas e lançamentos do aparelho.
  const m=w.mail.length?w.mail[0].t:0,ids=new Set(w.mail.map(x=>x.id+x.title))
  simulate(w,t)
  for(const x of w.mail)if(!ids.has(x.id+x.title)){if(x.title==='Cidade saqueada')conta.saques++;else if(x.title==='Defesa vitoriosa')conta.defesas++;else if(x.title==='Ponto perdido')conta.pontosPerdidos++}
}
function sessao(ini,min){
  anda(Math.max(w.t,ini));conta.sessoes++
  const fim=w.t+min*60000
  while(w.t<fim){
    passada()
    const prox=Math.min(...w.jobs.filter(j=>!j.p||j.kind!=='hold').map(j=>{const s=freeState(w,j);return s.elegivel?j.end-s.limite:j.end}),Infinity)
    const passo=Math.max(process.env.ANUAL?360000:20000,Math.min(prox-w.t+500,120000));if(w.t+passo>fim){anda(fim);break}
    anda(w.t+passo)
  }
  passada()
  const r=rota();let motivo='obra em curso'
  if(!r)motivo='castelo máximo';else if(!r.inProgress){if(r.d.req.length)motivo='requisito';else{const f=r.d.cost.map((v,k)=>v>w.r[k]?goods[k]:'').filter(Boolean);motivo=f.length?'falta '+f.join(' e '):'fila ocupada'}}
  conta.paradas[motivo]=(conta.paradas[motivo]||0)+1
  // Ao sair por muitas horas: escudo, se houver na mochila e a cidade já puder ser saqueada.
  if(w.levels[0]>=PVP.casteloMinimo&&safeUntil(w)<w.t+6*H)for(const s of ['shield8','shield24'])if(itemCount(w,s)&&faz('useItem',{item:s,n:1}))break
}
// Resumo de uma linha por marco, para comparar curvas.
let paradasAntes={}
// O que mais segurou o castelo entre um marco e o seguinte, em visitas.
const gargalo=()=>{const d=Object.entries(conta.paradas).map(([k,n])=>[k,n-(paradasAntes[k]||0)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);paradasAntes={...conta.paradas};return d.slice(0,2).map(([k,n])=>k+' '+n+'x').join(', ')}
const pontos=[],ficha=d=>{
  const cc=typeof cacaDe==='function'?w.caca:null
  const prod=[0,1,2,3].map(k=>Math.round(rate(w,k))),cp=w.bots.map(b=>b.levels[0]).sort((a,b)=>a-b)
  return {dia:d,diasComAvanco:diasComAvanco.size,...(typeof origemFluxo==='function'?{porOrigem:structuredClone(porOrigem),estoques:structuredClone(estoques)}:{}),porMaterial:structuredClone(porMaterial),custosFilas:structuredClone(custosFilas),
    ...(saldosIniciais?{saldosIniciais,saldos:valoresAtuais(),movimentosValores:structuredClone(movimentosValores),escalaMercado:ESCALA_MERCADO}:{}),
    ...(acervoInicial?{acervoInicial,acervo:posicaoItens([w]),movimentosItens:{...movimentosItens},movimentosReserva:structuredClone(movimentosReserva)}:{}),
    ...(temMarchas?{movimentosMarcha:structuredClone(movimentosMarcha),emTransito:posicaoMarchas([w])}:{}),campanha:structuredClone(campanha),mochila:mochilaDetalhe(),reserva:sum(w.pending),militar:forcaMilitar(w),horasObra:Math.round(conta.obrando/H),gargalo:gargalo(),castelo:w.levels[0],poder:power(w),senhor:lordLevel(w),construcoes:w.levels.filter(Boolean).length,somaNiveis:sum(w.levels),pesquisa:sum(w.tech),exercito:armyCommitted(w),capacidade:armyCapacity(w),recursos:w.r.map(Math.round),producaoHora:prod,consumoHora:upkeepPerHour(w),curados:w.healed,
    vip:vipNivel(w)+(vipAtivo(w)?'':' (parado)'),luta:structuredClone(luta),mortos:sum(w.dead),mochilaRecursos:itemCatalog.filter(i=>i.kind==='resource').reduce((n,i)=>n+itemCount(w,i.id)*i.amount,0),aceleradorHoras:+(itemCatalog.filter(i=>i.kind==='speed').reduce((n,i)=>n+itemCount(w,i.id)*i.amount,0)/3600).toFixed(1),
    caca:cc?{vitorias:cacaTotal(w),abates:cc.abates,vigor:conta.pocoes||0,troféus:Object.fromEntries(CACA_TROFEUS.map(k=>[k,itemCount(w,k)])),mats:[1,2,3,4,5].map(k=>itemCount(w,'mat'+k)),vipPontos:w.vip?.pontos}:{mats:[1,2,3,4,5].map(k=>itemCount(w,'mat'+k)),vipPontos:w.vip?.pontos},poupadoHoras:Object.fromEntries(Object.entries(poupado).map(([k,v])=>[k,+(v/H).toFixed(1)])),feridosAgora:sum(w.hurt),combate:{a:tropaInteira(),forca:attackSkill(w),kit:combatKit(w)},...(PAGA?{loja:{...structuredClone(loja),reais:loja.centavos/100,saldo:w.carteira.saldo}}:{}),...structuredClone(conta),mortos:sum(w.dead),acelerado:+(conta.acelerado/H).toFixed(1),ocioso:Math.round(100-conta.obrando/Math.max(1,conta.filas)*100),rivais:cp[0]+'/'+cp[6]+'/'+cp[11],fluxo:structuredClone(fluxo)}
}
// Marca exata: o reino é medido 24 h x dia depois do início, sem esperar a visita seguinte.
let m=0
const visita=(t,min)=>{while(m<MARCOS.length&&T0+MARCOS[m]*D<=t){anda(T0+MARCOS[m]*D);pontos.push(ficha(MARCOS[m]));m++}if(m<MARCOS.length)sessao(t,min)}
// Uma ausência atravessa os marcos sem abrir a cidade ou executar comandos.
const visitaSemSessao=t=>{while(m<MARCOS.length&&T0+MARCOS[m]*D<=t){anda(T0+MARCOS[m]*D);pontos.push(ficha(MARCOS[m++]));}}
if(process.env.MINUTOS){
  const min=Number(process.env.MINUTOS)
  if(!Number.isInteger(min)||min<5||min>1440)throw Error('Duração de sessão inválida')
  // O ensaio curto parte de um registro real e segue os alvos do guia. O longo mantém a rotina histórica.
  const ordemInicial=(tipo,dados)=>{
    if(!faz(tipo,dados))throw Error('Ordem inicial recusada '+tipo+' '+recusa)
    anda(w.t+2000)
  }
  ordemInicial('perfil',{op:'registrar',nome:'Isaura',reino:'Pedra Alta',personagem:'f',retrato:'nara',faixa:'adulto'})
  ordemInicial('story',{op:'prologo'})
  if(modo==='pular')ordemInicial('story',{op:'pular'})
  const limite=T0+min*60000
  for(let passos=0;w.story.tutorial==='ativo'&&w.t<limite;passos++){
    const q=storySituacao(w)
    if(!q||q.bloqueio||passos>100)throw Error('Guia sem saída '+q?.passo)
    const [alvo,arg]=q.alvo.split(':')
    if(q.estado==='espera'||alvo==='fila'){anda(Math.min(limite,Math.max(w.t+1,q.fim)));continue}
    if(q.tipo==='ver')ordemInicial('story',{op:'visto',id:q.passo})
    else if(alvo==='gratis')ordemInicial('finish',{i:+arg})
    else if(alvo==='recolher')ordemInicial('collect',{i:+arg})
    else if(alvo==='missao')ordemInicial('reward',{todas:true})
    else if(alvo==='mochila'){
      const item=['wood500','wood100','food500','food100','supplies'].find(id=>itemCount(w,id)&&(id==='supplies'||id.startsWith(q.falta[0]?'wood':'food')))
      ordemInicial('useItem',{item,n:1})
    }else if(alvo==='socorro')ordemInicial('aid')
    else if(alvo==='treinar')ordemInicial('train',{i:0,n:Math.max(1,10-Math.min(w.trained,w.army[0]))})
    else if(alvo==='marcha')ordemInicial('march',{p:arg.split(',').map(Number),a:[w.army[0],0,0,0],action:q.passo==='acampamento'?'attack':'gather'})
    else if(alvo==='cerimonia')ordemInicial('story',{op:'premio'})
    else if(alvo==='lote')ordemInicial('build',{i:+arg,lot:w.layout&&!w.levels[+arg]?suggestParcel(w,+arg):undefined})
    else throw Error('Etapa desconhecida '+alvo)
  }
  if(w.t<limite)sessao(w.t,(limite-w.t)/60000)
  if(w.t!==limite)throw Error('Marco de sessão incorreto')
  pontos.push({...ficha(min/1440),min,tutorial:w.story.tutorial,premio:w.story.premio})
}else{
  visita(T0,P.primeira)
  for(let dia=0;m<MARCOS.length;dia++){
    if(modo==='retorno'&&dia>=30&&dia<60||modo==='pausa'&&dia>=30&&dia<180||modo==='inativo'&&dia>=7){visitaSemSessao(T0+(dia+1)*D);continue}
    const base=Math.floor(T0/D)*D+dia*D
    if(!(dia>0&&rnd()<P.falta))for(const h of P.horas){const t=base+h*H+rnd()*20*60000;if(t>w.t)visita(t,P.minutos*(.7+rnd()*.6))}
  }
}
if(!valid(w))throw Error('estado inválido no fim da simulação')
if(process.env.JSON)console.log(JSON.stringify({id,modo,semente:SEMENTE,pontos}))
else if(process.env.CURTO)for(const p of pontos)console.log([id,'d'+p.dia,'castelo '+p.castelo,'soma '+p.somaNiveis,'poder '+p.poder,'senhor '+p.senhor,'pesq '+p.pesquisa,'exer '+p.exercito+'/'+p.capacidade,'rec '+p.recursos.map(v=>Math.round(v/1000)+'k').join(' '),'prod '+p.producaoHora.map(v=>(v/1000).toFixed(1)).join(' '),'mapa '+Math.round((p.fluxo.Retorno?.[0]||0)/Math.max(1,(p.fluxo.Coleta?.[0]||0)+(p.fluxo.Retorno?.[0]||0))*100)+'%','ocioso '+p.ocioso+'%','saques '+p.saques+' defesas '+p.defesas+' pontos '+p.pontosPerdidos,'dias '+p.diasCompletos+' sem '+p.semanasCompletas,'vip '+p.vip,'mortos '+p.mortos+' curados '+p.curados,'saque -'+Math.round(-Object.entries(p.fluxo).filter(([k])=>k.startsWith('Saque')).reduce((n,x)=>n+x[1][1],0)/1000)+'k','agendadas '+p.agendadas+' trocas '+p.trocas,'rivais '+p.rivais,p.gargalo].join(' | '))
else for(const p of pontos){
  const {fluxo:f,paradas,recusas,...x}=p;console.log(JSON.stringify(x))
  if(p===pontos.at(-1)||process.env.FLUXO){console.log('paradas',JSON.stringify(paradas));console.log('recusas',JSON.stringify(recusas));console.log(Object.entries(f).sort((a,b)=>Math.abs(b[1][0]-b[1][1])-Math.abs(a[1][0]-a[1][1])).map(([k,v])=>k+' '+v.map(n=>Math.round(n/1000)+'k').join('/')).join(' · '))}
}
}

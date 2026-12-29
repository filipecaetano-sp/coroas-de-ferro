// Personalidades dos reinos do jogo e estados explícitos de marcha.
// A personalidade segue a posição do reino (índice % 4), então saves antigos já a possuem.
const PERSONALITIES=[
  {id:'mercador',nome:'Mercador',texto:'Investe em economia e coleta; não saqueia.',ramos:[1,2,2],armadilhas:.5},
  {id:'guardiao',nome:'Guardião',texto:'Mantém um exército maior e muitas armadilhas; não saqueia.',ramos:[1,2,0],armadilhas:1},
  {id:'conquistador',nome:'Conquistador',texto:'Disputa fortes e ataca vizinhos.',ramos:[2,1,1],armadilhas:.5},
  {id:'saqueador',nome:'Saqueador',texto:'Prefere saques e ofensiva.',ramos:[2,1,1],armadilhas:.3},
]
const personalityAt=i=>PERSONALITIES[((i%4)+4)%4]
// Vale o assento gravado: no reino online a lista de cada conta tem outra ordem. Pessoa não tem personalidade.
// Castelo posto pela Central tem personalidade escolhida: devolve o assento do mesmo grupo de quatro que a representa.
const lugarDe=(w,b)=>{const i=Number.isInteger(b.seat)?b.seat:w.bots.indexOf(b);return b.ia?i-i%4+b.ia.perfil:i}
function personalityOf(w,b){const i=lugarDe(w,b);return i<0||b.human||b===w?null:personalityAt(i)}
// Estados: reunião → indo → (coletando | em posição | dominando a capital) → voltando.
const MARCH_STATES={reuniao:'Reunião',indo:'Indo ao destino',coletando:'Coletando recursos',posicao:'Reforço em posição',capital:'Domínio da capital',guerra:'Reunião de guerra',voltando:'Voltando',combate:'Em combate'}
function marchState(s,j){
  if(!['out','hold','back'].includes(j.kind))return null
  if(j.kind==='hold')return j.action==='rally'?'guerra':j.action==='gather'?'coletando':j.action==='assist'?'posicao':'capital'
  if(j.start>s.t)return j.alvo&&j.kind==='back'?'combate':'reuniao'
  return j.kind==='out'?'indo':'voltando'
}

// Resposta de um rival a um pacto de não agressão (regra Coroas, estimada). A recusa não custa nada.
function pactTerms(w,b,d){
  const nome=personalityOf(w,d)?.nome||'',cost=[0,120,0,25]
  if(standingOf(d,w.t)<=-30)return {cost,motivo:'Relação hostil: este reino não negocia agora.',nota:''}
  if(nome==='Mercador')return {cost:[0,60,0,15],motivo:'',nota:'O Mercador aceita por menos.'}
  if(nome==='Saqueador')return {cost:[0,240,0,50],motivo:'',nota:'O Saqueador cobra o dobro.'}
  if(nome==='Conquistador'&&sum(d.army)>sum(b.army)*1.5)return {cost,motivo:'O Conquistador não negocia com um exército muito menor que o dele.',nota:''}
  return {cost,motivo:'',nota:''}
}

// Memória de agressões: quem atacou um reino vira o alvo preferido dele por 24 h.
const GRUDGE_MS=PVP.rancorMs
const holdsGrudge=(bot,d,t)=>!!bot.grudge&&bot.grudge.until>t&&same(bot.grudge.p,d.base)
// Um alvo que o batedor reprovou fica de lado por um dia; o rival passa a avaliar outros.
const SPURN_MS=PVP.desprezoMs
const spurned=(b,d,t)=>!!b.spurned?.some(x=>x.until>t&&same(x.p,d.base))
function spurn(b,p,t,ms=SPURN_MS){b.spurned=[{p:p.slice(),until:t+ms},...(b.spurned||[]).filter(x=>x.until>t&&!same(x.p,p))].slice(0,8)}
// Escolhe entre alvos já permitidos (alcance, proteção, pacto e nível são filtrados antes).
function botTarget(w,b,i,cities){
  const vinganca=cities.find(d=>holdsGrudge(b,d,w.t))
  if(vinganca)return vinganca
  // Aliança em guerra declarada vem antes dos demais alvos.
  const inimigo=cities.find(d=>b.wars?.includes(d.region.clan))
  if(inimigo)return inimigo
  const perto=cities.slice().sort((a,c)=>distance(a.base,b.base)-distance(c.base,b.base))
  const nome=personalityAt(papelDe(b,i)).nome
  if(cities.includes(w)&&standingOf(b,w.t)<=-30)return w
  if(nome==='Conquistador'&&cities.includes(w))return w
  if(nome==='Saqueador'){
    const exposto=d=>sum(d.r.map(v=>Math.max(0,v-reserve(d))))
    return perto.sort((a,c)=>exposto(c)-exposto(a))[0]
  }
  return perto[0]
}

// ---------- Decisões estratégicas dos rivais (regra Coroas, valores estimados) ----------
// Ordem de pesquisa de cada perfil. Se o primeiro da lista exige outro estudo, ele é feito antes.
const RESEARCH_PLAN={Mercador:[1,16,17,8,0,3,22,18,42,6,21,19,26,7,23,45,20,25,24,46,15,14,10,11,12,13],Guardião:[2,9,36,5,1,16,8,3,39,28,24,37,40,38,29,41,27,17,14,11,13,10,12,15],Conquistador:[2,28,4,0,7,30,5,1,29,32,35,44,31,33,34,48,47,10,12,11,13,15,14],Saqueador:[0,7,2,42,4,32,1,43,3,45,33,44,28,48,12,10,15,11,13,14]}
function nextResearch(b,i){
  for(let k of RESEARCH_PLAN[personalityAt(papelDe(b,i)).nome]){
    for(let n=0;n<8;n++){const need=researchMissing(b,k)[0];if(!need)break;k=need[0]}
    if(b.tech[k]<researchLimit(b,k)&&!researchMissing(b,k).length)return k
  }
  return -1
}
// Relação com o jogador: -100 a 100, volta a zero 1 ponto por hora.
function standingOf(b,t){
  const s=b.standing;if(!s)return 0
  const faded=Math.max(0,Math.abs(s.v)-Math.floor((t-s.t)/3600000))
  return Math.sign(s.v)*faded
}
function shiftStanding(b,t,delta){b.standing={v:Math.max(-100,Math.min(100,standingOf(b,t)+delta)),t}}
const relationName=v=>v<=-30?'Hostil':v>=20?'Amistosa':'Neutra'
// Histórico de conflitos com o jogador (últimos 5).
function addClash(b,t,texto){b.clashes=[{t,texto},...(b.clashes||[])].slice(0,5)}
// Objetivo atual, decidido pela situação antes da personalidade.
function goalOf(w,b){
  if(rate(b,1)<upkeepPerHour(b)*1.25)return 'Garantir comida para o exército'
  if(b.region.breach)return 'Reparar a muralha'
  if(sum(b.hurt)>sum(b.army)*.3)return 'Recuperar os feridos'
  if(b.grudge?.until>w.t)return 'Revidar um ataque'
  return ['Enriquecer e negociar','Fortalecer a defesa','Conquistar fortalezas','Buscar saques'][lugarDe(w,b)%4]
}
// O que um governante percebe de um reino do jogo: relação, objetivo e condições de pacto. O servidor calcula, porque os dados
// de origem (tropas, estudos, muro) são segredo do rival; a tela da campanha usa a mesma função.
function tratoCom(w,s,b){return b.trato||{relacao:standingOf(b,w.t),objetivo:goalOf(w,b),pacto:pactTerms(w,s,b)}}
// Enquanto se recupera, o rival não inicia ataques.
const recovering=b=>sum(b.hurt)>sum(b.army)*.3||b.region.breach>0
const SPY_FRESH_MS=PVP.espiaoValidoMs
// Parcela do exército que um rival leva num saque.
const RAID_SHARE=PVP.parcelaSaque
// Decide com o mesmo motor de combate e somente com o que o batedor trouxe.
function raidAssessment(w,b,i,spy){
  const a=botMarchArmy(b,RAID_SHARE),intel=spy.intel||{}
  const r=fight(a,spy.guard,attackSkill(b),Math.ceil((spy.fort||0)/40),intel.defense||0,activeFormation(a,1),intel.formation||0,combatKit(b),intel.tiers||BASE_TIERS,intel.traps||0,intel.armadilha||1)
  const perdas=sum(a)?1-sum(r.left)/sum(a):1,saque=sum(intel.loot||[])
  const ousado=personalityAt(papelDe(b,i)).nome==='Conquistador'
  return {win:r.win,perdas,saque,vale:r.win&&perdas<=(ousado?.65:.4)&&(ousado||saque>=100)}
}
// Ritmo de cada reino: há governantes muito ativos, regulares e casuais, como entre jogadores.
// Os três grupos misturam as quatro personalidades; guerra, diplomacia e socorro seguem sempre atentos.
// Quantos turnos de 15 min o passo atual cobre (1 em jogo normal; mais na recuperação de ausência longa).
let turnSpan=1
const slotDue=(phase:number,mod:number,rest:number)=>{
  for(let k=0;k<Math.min(turnSpan,mod);k++)if((((phase-k)%mod)+mod)%mod===rest)return true
  return false
}
function botAwake(w,i,t){
  const n=Math.floor((t-w.start)/900000),cada=PVP.ritmo[Math.floor(i/4)%PVP.ritmo.length]
  return n<=0||n%cada===i%cada
}
// Pedido de reforço: um aliado próximo envia infantaria se conseguir chegar antes do ataque.
function requestReinforcement(w,alvo,ataque){
  if(alvo===w||alvo.human||alvo.region.clan<0||!alvo.levels[13]||stationed(w,alvo).length)return false
  for(const amigo of w.bots){
    if(amigo===alvo||amigo.human||!allied(amigo,alvo)||amigo.army[0]<40||amigo.jobs.some(j=>j.p))continue
    const a=[Math.min(Math.floor(amigo.army[0]*.25),marchSize(amigo)),0,0,0]
    const chegada=w.t+marchSeconds(w,amigo,alvo.base,a)*1000
    if(!sum(a)||chegada>=ataque.end||ataque.end>chegada+600000)continue
    try{act(amigo,'march',{p:alvo.base,a,action:'assist'},w);return true}catch{}
  }
  return false
}
// Mercador e Guardião propõem pactos ao jogador quando a relação não é hostil.
const OFFER_MS=3600000
function proposePact(w,b,i){
  if(w.human||w.fora||papelDe(b,i)>1||!b.levels[14]||allied(w,b)||standingOf(b,w.t)<0||distance(w.base,b.base)>=24)return false
  if(!slotDue(Math.floor((w.t-w.start)/900000),8,(i+1)%8))return false
  if(w.estates.treaty?.until>w.t||b.estates.treaty?.until>w.t)return false
  const vivos=(w.offers||[]).filter(o=>o.until>w.t)
  if(vivos.length>=2||vivos.some(o=>same(o.p,b.base))||!([0,120,0,25].every((v,k)=>b.r[k]>=v)))return false
  w.offers=[...vivos,{p:b.base.slice(),until:w.t+OFFER_MS}]
  inform(w,w.t,'Proposta de pacto',b.base.slice())
  return true
}
function answerOffer(w,b,p,accept){
  const oferta=(w.offers||[]).find(o=>same(o.p,p)&&o.until>w.t)
  check(oferta,'OFFER_EXPIRED')
  const d=w.bots.find(x=>same(x.base,p))
  check(d&&b===w,'INVALID')
  if(accept){
    check(![d,b].some(x=>x.estates.treaty?.until>w.t)&&!allied(b,d),'TREATY')
    check(![d,b].some(x=>x.jobs.some(j=>hostile(j.action)&&j.kind==='out'&&same(j.p,x===b?d.base:b.base))),'TREATY')
    spend(d,[0,120,0,25],'Tratado')
    const until=w.t+1800000*d.levels[14]
    b.estates.treaty={p:d.base.slice(),until};d.estates.treaty={p:b.base.slice(),until}
    shiftStanding(d,w.t,15);d.v++
  }else shiftStanding(d,w.t,-5)
  w.offers=w.offers.filter(o=>o!==oferta)
}
// Acampamentos e fortes também são avaliados antes: a guarnição é a mesma que o jogador vê na prévia.
function pveWorth(w,b,p,k){
  const a=botMarchArmy(b,.85),guard=k===5?fortGuard(w,p):challengeGuard(p,0)
  if(!sum(a))return false
  const r=fight(a,guard,attackSkill(b),k===5?5:0,0,activeFormation(a,1),0,combatKit(b))
  return r.win&&sum(r.left)>=sum(a)*.7
}
// Tropas que faltam para o efetivo desejado, limitadas pelo lote e pelas vagas.
const recruitBatch=(b,u,alvo)=>Math.min(trainingLimit(b,u),armySpace(b),Math.max(0,alvo-sum(b.army)))
// A reserva da próxima obra não pode zerar o exército: até um quarto do estoque vai para recrutar.
function recruitOrder(b,u,alvo,reserva){
  for(let n=recruitBatch(b,u,alvo);n>0;n=n>10?Math.floor(n/2):0)
    if(train(b,u,n).cost.every((v,k)=>v<=Math.max(b.r[k]-reserva[k],b.r[k]*.25)))return n
  return 0
}
// Efetivo que o rival tenta manter: parte da capacidade conforme o perfil, limitada ao que a comida sustenta.
const ARMY_SHARE={Mercador:.2,Guardião:.4,Conquistador:.45,Saqueador:.35}
const armyFloor=(b,i)=>Math.max(papelDe(b,i)===1?120:60,b.levels[0]*25)
// Até o Castelo 8 nada muda (começo acessível); o efetivo maior entra aos poucos até o nível 14.
function armyGoal(b,i){
  const ritmo=Math.min(1,Math.max(0,(b.levels[0]-8)/6))
  const sustento=Math.floor(rate(b,1)*.7/BALANCE.upkeep[0])
  const desejado=Math.floor(armyCapacity(b)*ARMY_SHARE[personalityAt(papelDe(b,i)).nome]*ritmo)
  return Math.min(armyCapacity(b),Math.max(armyFloor(b,i),Math.min(desejado,sustento)))
}
// Produtor (novo ou melhoria) que se paga mais rápido entre os recursos pedidos, se couber no estoque.
const PAYBACK_HOURS=240
function bestProducer(b,kinds){
  let best=null
  for(const k of kinds)for(const i of PRODUCER_SLOTS[k]){
    const l=b.levels[i]
    if(l>=b.levels[0]||castleLock(b,i))continue
    const d=plan(b,i);if(d.req.length||d.cost.some((v,r)=>v>b.r[r]))continue
    const ganho=unitRate(typeOf(i),l+1)-unitRate(typeOf(i),l);if(!(ganho>0))continue
    const horas=sum(d.cost)/ganho
    if(horas<=PAYBACK_HOURS&&(!best||horas<best.horas))best={i,horas}
  }
  return best
}

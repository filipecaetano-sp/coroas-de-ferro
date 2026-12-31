// A single catalogue shared by the offline simulation and local test server.
// Legacy 30-second accelerators keep their original counter (boost).
type Item = {id:string; name:string; category:string; description:string; kind:string; amount?:number; target?:number; job?:string; rarity?:string; art?:string; contents?:Record<string,number>; buff?:string; mode?:string}
const itemCatalog:Item[] = [
  {id:'wood100',name:'Madeira · 100',category:'Recursos',description:'Receba 100 unidades de madeira.',kind:'resource',target:0,amount:100},
  {id:'wood500',name:'Madeira · 500',category:'Recursos',description:'Receba 500 unidades de madeira.',kind:'resource',target:0,amount:500,rarity:'uncommon'},
  {id:'food100',name:'Comida · 100',category:'Recursos',description:'Receba 100 unidades de comida.',kind:'resource',target:1,amount:100},
  {id:'food500',name:'Comida · 500',category:'Recursos',description:'Receba 500 unidades de comida.',kind:'resource',target:1,amount:500,rarity:'uncommon'},
  {id:'stone50',name:'Pedra · 50',category:'Recursos',description:'Receba 50 unidades de pedra.',kind:'resource',target:2,amount:50},
  {id:'stone250',name:'Pedra · 250',category:'Recursos',description:'Receba 250 unidades de pedra.',kind:'resource',target:2,amount:250,rarity:'uncommon'},
  {id:'iron25',name:'Ferro · 25',category:'Recursos',description:'Receba 25 unidades de ferro.',kind:'resource',target:3,amount:25},
  {id:'iron125',name:'Ferro · 125',category:'Recursos',description:'Receba 125 unidades de ferro.',kind:'resource',target:3,amount:125,rarity:'uncommon'},
  {id:'speed30',name:'Aceleração · 30 s',category:'Aceleradores',description:'Reduz em 30 segundos uma fila de construção, pesquisa, treinamento ou cura.',kind:'speed',amount:30},
  {id:'speed300',name:'Aceleração · 5 min',category:'Aceleradores',description:'Reduz em 5 minutos uma fila de construção, pesquisa, treinamento ou cura.',kind:'speed',amount:300,rarity:'uncommon'},
  {id:'speed3600',name:'Aceleração · 1 h',category:'Aceleradores',description:'Reduz em 1 hora uma fila de construção, pesquisa, treinamento ou cura.',kind:'speed',amount:3600,rarity:'rare'},
  {id:'build900',name:'Aceleração de construção · 15 min',category:'Aceleradores',description:'Reduz em 15 minutos o tempo restante de uma construção.',kind:'speed',amount:900,job:'build',rarity:'uncommon'},
  {id:'research900',name:'Aceleração de pesquisa · 15 min',category:'Aceleradores',description:'Reduz em 15 minutos o tempo restante de uma pesquisa.',kind:'speed',amount:900,job:'tech',rarity:'uncommon'},
  {id:'train900',name:'Aceleração de treinamento · 15 min',category:'Aceleradores',description:'Reduz em 15 minutos o tempo restante do treinamento de tropas.',kind:'speed',amount:900,job:'train',rarity:'uncommon'},
  {id:'heal900',name:'Aceleração de cura · 15 min',category:'Aceleradores',description:'Reduz em 15 minutos o tempo restante da cura no hospital.',kind:'speed',amount:900,job:'heal',rarity:'uncommon'},
  {id:'march25',name:'Aceleração de marcha · 25%',category:'Aceleradores',description:'Reduz em 25% o tempo restante do percurso atual, sem alterar o progresso já percorrido. Não se aplica às marchas imperiais, de ajuda ou de ataque conjunto.',kind:'march',amount:25,rarity:'rare'},
  {id:'shield1',name:'Escudo da Paz · 1 h',category:'Proteção',description:'Adiciona 1 hora de proteção contra invasões (até 72 horas acumuladas).',kind:'shield',amount:3600,rarity:'uncommon'},
  {id:'shield8',name:'Escudo da Paz · 8 h',category:'Proteção',description:'Adiciona 8 horas de proteção contra invasões (até 72 horas acumuladas).',kind:'shield',amount:28800,rarity:'rare'},
  {id:'repair',name:'Kit de reparo',category:'Proteção',description:'Repara até 50 pontos de dano à muro construído.',kind:'repair',amount:50},
  {id:'medkit',name:'Kit de cura',category:'Proteção',description:'Cura instantaneamente até 10 soldados feridos que ainda não estão em tratamento.',kind:'heal',amount:10},
  {id:'xp20',name:'Experiência de comandante · 20',category:'Comandantes',description:'Concede 20 pontos de experiência ao comandante escolhido.',kind:'xp',amount:20},
  {id:'xp100',name:'Experiência de comandante · 100',category:'Comandantes',description:'Concede 100 pontos de experiência ao comandante escolhido.',kind:'xp',amount:100,rarity:'rare'},
  {id:'sword',name:'Espada da Aurora',category:'Equipamentos',description:'Use para guardar no arsenal uma peça rara: Arma militar. Equipe-a na tela da Ferraria.',kind:'gear',target:0,rarity:'rare'},
  {id:'bow',name:'Arco do Explorador',category:'Equipamentos',description:'Use para guardar no arsenal uma peça rara: Acessório de coleta. Equipe-a na tela da Ferraria.',kind:'gear',target:1,rarity:'rare'},
  {id:'armor',name:'Armadura do Vale',category:'Equipamentos',description:'Use para guardar no arsenal uma peça rara: Armadura defensiva. Equipe-a na tela da Ferraria.',kind:'gear',target:2,rarity:'rare'},
  {id:'recruit0',name:'Carta de recrutamento · Infantaria',category:'Recrutamento',description:'Recruta 10 soldados de infantaria instantaneamente. Requer o Quartel.',kind:'recruit',target:0,amount:10},
  {id:'recruit1',name:'Carta de recrutamento · Arqueiros',category:'Recrutamento',description:'Recruta 10 arqueiros instantaneamente. Requer o Campo de arqueiros.',kind:'recruit',target:1,amount:10},
  {id:'recruit2',name:'Carta de recrutamento · Cavalaria',category:'Recrutamento',description:'Recruta 10 cavaleiros instantaneamente. Requer o Estábulo.',kind:'recruit',target:2,amount:10,rarity:'uncommon'},
  {id:'recruit3',name:'Carta de recrutamento · Cerco',category:'Recrutamento',description:'Recruta 5 máquinas de cerco instantaneamente. Requer a Oficina de cerco.',kind:'recruit',target:3,amount:5,rarity:'uncommon'},
  {id:'build3600',name:'Aceleração de construção · 1 h',category:'Aceleradores',description:'Reduz em 1 hora o tempo restante de uma construção.',kind:'speed',amount:3600,job:'build',rarity:'rare'},
  {id:'research3600',name:'Aceleração de pesquisa · 1 h',category:'Aceleradores',description:'Reduz em 1 hora o tempo restante de uma pesquisa.',kind:'speed',amount:3600,job:'tech',rarity:'rare'},
  {id:'train3600',name:'Aceleração de treinamento · 1 h',category:'Aceleradores',description:'Reduz em 1 hora o tempo restante do treinamento de tropas.',kind:'speed',amount:3600,job:'train',rarity:'rare'},
  {id:'heal3600',name:'Aceleração de cura · 1 h',category:'Aceleradores',description:'Reduz em 1 hora o tempo restante da cura no hospital.',kind:'speed',amount:3600,job:'heal',rarity:'rare'},
  {id:'carga1',name:'Carregamento real · 1 h',category:'Recursos',description:'Entrega o que as suas próprias produções rendem em 1 hora, nos quatro recursos.',kind:'carga',amount:1,rarity:'uncommon'},
  {id:'carga4',name:'Carregamento real · 4 h',category:'Recursos',description:'Entrega o que as suas próprias produções rendem em 4 horas, nos quatro recursos.',kind:'carga',amount:4,rarity:'rare'},
  {id:'carga12',name:'Carregamento real · 12 h',category:'Recursos',description:'Entrega o que as suas próprias produções rendem em 12 horas, nos quatro recursos.',kind:'carga',amount:12,rarity:'epic'},
  {id:'supplies',name:'Baú de recursos',category:'Baús',description:'Contém pacotes de 100 madeira, 100 comida e 50 pedra. Os pacotes ficam no inventário.',kind:'chest',contents:{wood100:1,food100:1,stone50:1}},
  {id:'military',name:'Baú militar',category:'Baús',description:'Contém uma carta de recrutamento de infantaria (10), um kit de cura e uma aceleração de 5 minutos.',kind:'chest',contents:{recruit0:1,medkit:1,speed300:1},rarity:'uncommon'},
  {id:'royal',name:'Baú imperial',category:'Baús',description:'Contém pacotes de 500 madeira e 500 comida, um Escudo da Paz de 8 horas e 100 pontos de experiência de comandante.',kind:'chest',contents:{wood500:1,food500:1,shield8:1,xp100:1},rarity:'rare'},
  {id:'wood2500',name:'Madeira · 2.500',category:'Recursos',description:'Receba 2.500 unidades de madeira.',kind:'resource',target:0,amount:2500,rarity:'rare'},
  {id:'food2500',name:'Comida · 2.500',category:'Recursos',description:'Receba 2.500 unidades de comida.',kind:'resource',target:1,amount:2500,rarity:'rare'},
  {id:'stone1250',name:'Pedra · 1.250',category:'Recursos',description:'Receba 1.250 unidades de pedra.',kind:'resource',target:2,amount:1250,rarity:'rare'},
  {id:'iron625',name:'Ferro · 625',category:'Recursos',description:'Receba 625 unidades de ferro.',kind:'resource',target:3,amount:625,rarity:'rare'},
  {id:'speed28800',name:'Aceleração · 8 h',category:'Aceleradores',description:'Reduz em 8 horas o tempo restante de uma fila interna.',kind:'speed',amount:28800,rarity:'rare'},
  {id:'shield24',name:'Escudo da Paz · 24 h',category:'Proteção',description:'Adiciona 24 horas de proteção até o limite de 72 horas.',kind:'shield',amount:86400,rarity:'rare'},
  {id:'campaignChest',name:'Baú de campanha',category:'Baús',description:'Pacotes de 2.500 madeira, 2.500 comida, 1.250 pedra, 625 ferro, aceleração de 1 hora e 100 XP.',kind:'chest',contents:{wood2500:1,food2500:1,stone1250:1,iron625:1,speed3600:1,xp100:1},rarity:'rare'}
  ,{id:'bauTesouro',name:'Baú do tesouro real',category:'Baús',description:'Contém um carregamento de 4 horas, uma aceleração de construção e uma de pesquisa de 1 hora cada, e um tônico de 25 de vigor.',kind:'chest',contents:{carga4:1,build3600:1,research3600:1,vigor25:1},rarity:'epic'}
  ,{id:'mat1',name:'Couro curtido',category:'Materiais',description:'Material comum de forja.',kind:'material'},
  {id:'mat2',name:'Ferro temperado',category:'Materiais',description:'Material incomum de forja.',kind:'material',rarity:'uncommon'},
  {id:'mat3',name:'Aço de guerra',category:'Materiais',description:'Material raro de forja.',kind:'material',rarity:'rare'},
  {id:'mat4',name:'Gema do reino',category:'Materiais',description:'Material épico de forja.',kind:'material',rarity:'epic'},
  {id:'mat5',name:'Relíquia antiga',category:'Materiais',description:'Material lendário de forja.',kind:'material',rarity:'legendary'},
  {id:'presa',name:'Presa de lobo',category:'Troféus',description:'Arrancada de lobos e tocas. Troque no Pavilhão de caça.',kind:'trofeu'},
  {id:'insignia',name:'Insígnia de clã',category:'Troféus',description:'Osso e ferro com a marca de uma tribo orc. Troque no Pavilhão de caça.',kind:'trofeu',rarity:'uncommon'},
  {id:'runa',name:'Runa de granito',category:'Troféus',description:'Lasca da pele de um gigante, ainda morna. Só sai do Gigante de granito.',kind:'trofeu',rarity:'epic'},
  {id:'cinza',name:'Brasa do Rei',category:'Troféus',description:'Brasa da coroa partida, que não apaga. Só sai do Rei das Cinzas.',kind:'trofeu',rarity:'legendary'},
  {id:'vigor10',name:'Caldo de campanha · 10',category:'Vigor',description:'Repõe 10 pontos de vigor.',kind:'vigor',amount:10,rarity:'uncommon'},
  {id:'vigor25',name:'Tônico do caçador · 25',category:'Vigor',description:'Repõe 25 pontos de vigor.',kind:'vigor',amount:25,rarity:'rare'},
  {id:'vigor50',name:'Elixir de vigor · 50',category:'Vigor',description:'Repõe 50 pontos de vigor.',kind:'vigor',amount:50,rarity:'epic'},
  {id:'vigor100',name:'Fôlego do campeão · 100',category:'Vigor',description:'Repõe 100 pontos de vigor.',kind:'vigor',amount:100,rarity:'legendary'},
  {id:'buffProd8',name:'Bênção da Colheita · 8 h',category:'Bônus',description:'Produção 25% maior por 8 horas. Usos repetidos somam duração, até 72 horas.',kind:'buff',buff:'producao',amount:28800,rarity:'rare'},
  {id:'buffAtk1',name:'Estandarte de Guerra · 1 h',category:'Bônus',description:'Ataque 10% maior por 1 hora. Usos repetidos somam duração, até 12 horas.',kind:'buff',buff:'ataque',amount:3600,rarity:'rare'},
  {id:'buffDef4',name:'Juramento da Guarda · 4 h',category:'Bônus',description:'Defesa 10% maior por 4 horas. Usos repetidos somam duração, até 24 horas.',kind:'buff',buff:'defesa',amount:14400,rarity:'rare'},
  {id:'tpStart',name:'Teleporte de estreia',category:'Teletransporte',description:'Leva sua cidade a um local escolhido. Vale só até o castelo 5.',kind:'teleport',mode:'inicial',rarity:'uncommon'},
  {id:'tpRandom',name:'Teleporte aleatório',category:'Teletransporte',description:'Leva sua cidade a um terreno livre sorteado no reino.',kind:'teleport',mode:'aleatorio',rarity:'uncommon'},
  {id:'tpAlliance',name:'Teleporte de aliança',category:'Teletransporte',description:'Leva sua cidade para perto de um aliado ou de um forte da aliança.',kind:'teleport',mode:'alianca',rarity:'rare'},
  {id:'tpTarget',name:'Teleporte dirigido',category:'Teletransporte',description:'Leva sua cidade a qualquer terreno livre que você escolher.',kind:'teleport',mode:'alvo',rarity:'epic'},
]
// Ficha completa de cada item, derivada num só lugar: raridade padrão, empilhamento, limite e validade.
// Peças recebidas como item vão para o arsenal da Ferraria quando usadas.
// Nenhum item expira hoje (expira: null); um servidor poderá preencher datas de eventos.
for(const d of itemCatalog)Object.assign(d,{rarity:d.rarity||'common',empilha:true,limite:100000,expira:null,arte:d.art||d.id})
// Origens legítimas (sem contar ferramentas administrativas), para auditoria e documentação.
function itemOrigins(id:string){
  const o:string[]=[]
  if(itemsById[id]?.kind==='trofeu')o.push('caçadas · '+itemsById[id].description.split('.')[0])
  if(id==='tpStart')o.push('início da conta')
  if(missionItems.includes(id))o.push('missões')
  if(dailyItems.includes(id))o.push('presente diário')
  if(dailyPrizes.some(p=>p[id]))o.push('atividade diária')
  if(weeklyPrizes.some(p=>p[id]))o.push('atividade semanal')
  if(allianceStore.some(x=>x.id===id))o.push('loja da aliança')
  if([1,5,10,20,50].some(l=>lordPrize(l)[id]))o.push('nível do senhor')
  if(id==='xp20')o.push('vitória em expedição')
  if(id==='speed30')o.push('recompensas de capítulo')
  if(/^mat/.test(id))o.push('poço dos desejos','contratos da taverna')
  if(id==='speed300'||id==='speed3600'||id==='xp100')o.push('contratos da taverna')
  if(LOJA.cesta.itens[id])o.push('cesta do intendente, toda semana')
  if(LOJA_VALOR[id])o.push('Loja Real')
  for(const c of itemCatalog)if(c.contents?.[id])o.push('baú: '+c.name)
  return o
}
const itemsById = Object.fromEntries(itemCatalog.map(x=>[x.id,x])) as Record<string,Item>
const itemLimit=100000
function itemCount(s,id) {return id==='speed30'?s.boost:(s.inventory?.[id]||0)}
// Unidades físicas, inclusive a pilha legada de aceleração de 30 s.
// O anexo ainda fechado não está na mochila. Não avaliar o conteúdo futuro.
function posicaoItens(cidades){
  const mochila={},correio={},reserva=zero()
  function incluir(conta,id,n){
    if(n)conta[id]=(conta[id]||0)+n
  }
  for(const b of cidades){
    incluir(mochila,'speed30',b.boost)
    for(const [id,n] of Object.entries(b.inventory||{}))incluir(mochila,id,n)
    for(const m of b.post||[])if(postPendente(m)){
      for(const [id,n] of Object.entries(m.itens))incluir(correio,id,n)
    }
    b.pending.forEach((v,k)=>{
      const antes=reserva[k]
      // Cada partida cabe em um inteiro seguro. A soma de várias reservas
      // legadas pode ser maior. Serializar esse caso sem perda em JSON.
      reserva[k]=Number.isSafeInteger(antes+v)?antes+v:String(BigInt(antes)+BigInt(v))
    })
  }
  return {mochila,correio,reserva}
}
function registrarAcervo(b,evento,sinal){
  if(!itemWatcher)return
  const p=posicaoItens([b])
  for(const conta of ['mochila','correio']){
    for(const [id,n] of Object.entries(p[conta]))itemWatcher(b,conta,evento,id,sinal*Number(n))
  }
  if(p.reserva.some(Boolean))itemWatcher(b,'reserva',evento,null,p.reserva.map(v=>v*sinal))
}
// Prêmios que historicamente só concedem a parte que cabe na pilha.
function premiarAteLimite(s,id,n){
  const recebido=Math.min(n,itemLimit-itemCount(s,id))
  if(recebido>0)modifyItem(s,id,recebido)
}
function modifyItem(s,id,amount,evento=amount>0?'entrada':'saida') {
  check(Object.hasOwn(itemsById,id)&&Number.isSafeInteger(amount),'INVALID')
  const total=itemCount(s,id)+amount
  check(total>=0 && total<=itemLimit,'ITEM_LIMIT')
  if(id==='speed30')s.boost=total
  else if(total)s.inventory[id]=total
  else delete s.inventory[id]
  if(amount&&itemWatcher)itemWatcher(s,'mochila',evento,id,amount)
}
function validInventory(s) {
  return s.inventory && Object.getPrototypeOf(s.inventory)!==null &&
    typeof s.inventory==='object'&&!Array.isArray(s.inventory)&&
    Object.entries(s.inventory).every(([k,n])=>Object.hasOwn(itemsById,k)&&k!=='speed30'&&Number.isSafeInteger(n)&&Number(n)>0&&Number(n)<=itemLimit)
    && Number.isSafeInteger(s.boost)&&s.boost>=0&&s.boost<=itemLimit
}
function itemJobs(s,item:Item) {
  return s.jobs.filter(j=>j.end>s.t && j.start<=s.t && (item.kind==='march'
    ? ['out','back'].includes(j.kind)&&!['capital','assist','rally'].includes(j.action)
    : ['build','tech','train','heal','trap','forge'].includes(j.kind)&&(!item.job||j.kind===item.job)))
}
const shieldLimitHours=72
function itemAvailability(s,d:Item,i?:number){
  const owned=itemCount(s,d.id),no=(reason:string,code='ITEM_TARGET')=>({max:0,reason,code})
  if(!owned)return no('Você não possui este item.','ITEM_EMPTY')
  let max=Math.min(1000,owned),reason=''
  if(d.kind==='resource'){
    const k=d.target,remaining=espacoLocal(s,k)
    max=Math.min(max,Math.floor(remaining/d.amount));reason='Use parte do estoque de '+goods[k].toLowerCase()+' antes de abrir o pacote.'
  }
  if(d.kind==='carga'){
    const rende=cargaRende(s,d.amount);if(!sum(rende))return no('Construa uma produção primeiro.')
    const horas=remessasLivres(s),porEspaco=Math.min(...rende.map((v,k)=>v?Math.floor(espacoLocal(s,k)/v):1000))
    max=Math.min(max,Math.floor(horas/d.amount),porEspaco)
    if(!max)reason=horas<d.amount?'Cota diária de carregamentos insuficiente.':'Use parte do estoque de '+goods[rende.findIndex((v,k)=>v>espacoLocal(s,k))]?.toLowerCase()+' para receber a carga inteira.'
  }
  if(d.kind==='speed'||d.kind==='march'){
    const j=itemJobs(s,d).find(j=>j.id===i)
    if(!j)return no(d.kind==='march'?'Nenhuma marcha comum em andamento.':'Nenhuma fila compatível em andamento.')
    max=Math.min(max,d.kind==='march'?marchaLimite(s,j):Math.ceil((j.end-s.t)/(d.amount*1000)))
  }
  if(d.kind==='material')return no('Materiais são usados na Ferraria.')
  if(d.kind==='trofeu')return no('Troféus são trocados no Pavilhão de caça.')
  if(d.kind==='vigor'){
    max=Math.min(max,Math.ceil(vigorCabe(s)/d.amount))
    if(vigorTotal(s)>=VIGOR.maximo)return no('Seu vigor já está cheio.','VIGOR_FULL')
    reason='O limite de poções de hoje, '+VIGOR.pocaoPorDia+' pontos, foi alcançado.'
  }
  if(d.kind==='shield'){
    if(s.jobs.some(j=>(j.kind==='out'&&hostile(j.action))||j.kind==='hold'&&j.action==='rally'&&(j.rallyHost||!j.capital)))return no('Aguarde o término da invasão para ativar o escudo.')
    max=Math.min(max,Math.floor((s.t+shieldLimitHours*3600000-Math.max(s.t,s.region.shield))/(d.amount*1000)))
    reason='A proteção acumulada não pode passar de 72 horas.'
  }
  if(d.kind==='teleport'){
    const motivo=teleportBlock(s,d.mode)
    if(motivo)return no(TELEPORT_WHY[motivo],motivo)
    max=1
  }
  if(d.kind==='buff'){
    max=Math.min(max,Math.floor((s.t+RULES.bonus[d.buff].tetoHoras*3600000-Math.max(s.t,s.buffs?.[d.buff]||0))/(d.amount*1000)))
    reason='Este bônus já está no limite de '+RULES.bonus[d.buff].tetoHoras+' horas.'
  }
  if(d.kind==='gear'){
    max=Math.min(max,1)
    // A peça que está na forja já tem lugar reservado.
    if((s.gear?.items.length||0)+s.jobs.filter(j=>j.kind==='forge').length>=RULES.equipamento.maximo)return no('O arsenal está cheio. Desmanche uma peça na Ferraria.')
  }
  if(d.kind==='xp'){
    if(!Number.isSafeInteger(i)||i<0||i>=3)return no('Selecione um comandante.')
    max=Math.min(max,Math.floor((Number.MAX_SAFE_INTEGER-s.region.xp[i])/d.amount));reason='O comandante atingiu o limite de XP.'
  }
  if(d.kind==='repair'){
    if(!s.levels[12])return no('Construa o muro primeiro.')
    max=Math.min(max,Math.ceil(s.region.breach/d.amount));reason='O muro já está totalmente reparado.'
  }
  if(d.kind==='heal'){
    if(!s.levels[3])return no('Construa o hospital primeiro.')
    max=Math.min(max,Math.ceil(sum(s.hurt)/d.amount));reason='Não há soldados feridos aguardando tratamento.'
  }
  if(d.kind==='recruit'){
    if(!s.levels[schools[d.target]])return no('Construa '+names[schools[d.target]]+' primeiro.')
    max=Math.min(max,Math.floor(armySpace(s)/d.amount))
    if(max<1)return no('Não há vagas suficientes no exército. Melhore o castelo ou as construções militares.','ARMY_CAPACITY')
  }
  if(d.kind==='chest'){
    for(const [id,n] of Object.entries(d.contents))max=Math.min(max,Math.floor((itemLimit-itemCount(s,id))/n))
    if(max<1)return no('O inventário está cheio para um dos itens deste baú.','ITEM_LIMIT')
  }
  return max>0?{max,reason:'',code:''}:no(reason||'O item ainda não pode ser utilizado.')
}
function marchProgress(j,t){
  const start=j.motionAt??j.start,from=j.motionFraction??0
  return Math.max(0,Math.min(1,from+(1-from)*(t-start)/Math.max(1,j.end-start)))
}
function travelDuration(j){return j.travelDuration??Math.max(1,j.end-j.start)}
const TELEPORT_WHY={MARCHES:'Recolha todas as marchas, coletas, reforços e caravanas antes de mudar.',COOLDOWN:'Espere 30 minutos entre duas mudanças.',REQUIREMENT:'Só vale até o castelo 5.',NOT_ALLY:'Entre em uma aliança para usar.'}
// Carregamento real: horas da produção de base das próprias construções, sem VIP, bênção nem outro bônus passageiro.
// Assim vale o mesmo, em tempo, no castelo 5 e no 35, e ligar um bônus antes de abrir não rende nada.
function cargaRende(s,horas){return [0,1,2,3].map(k=>Math.floor(producers(s,k).reduce((n,i)=>n+unitRate(typeOf(i),s.levels[i]),0)*horas))}
function applyItem(s,id,n=1,i?,w=s,p?,perdaConfirmada?:number) {
  check(typeof id==='string'&&Object.hasOwn(itemsById,id),'INVALID')
  const item=itemsById[id],k=item.target,amount=item.amount||0
  check(Number.isSafeInteger(n)&&n>0&&n<=1000&&itemCount(s,id)>=n,'ITEM_EMPTY')
  const available=itemAvailability(s,item,i)
  check(n<=available.max,available.code||'ITEM_TARGET')
  // Apply changes to a cloned command candidate; failed validation never consumes items.
  switch(item.kind){
    case 'vigor':{
      const ganho=Math.min(vigorCabe(s),amount*n)
      check(ganho>0,'VIGOR_LIMIT')
      check(ganho===amount*n||perdaConfirmada===amount*n-ganho,'VIGOR_REVIEW')
      vigorSoma(s,ganho,true)
      break
    }
    case 'resource': {
      let d=zero();d[k]=amount*n
      credit(s,d,'Inventário: '+item.name)
      break
    }
    case 'carga':s.remessas={dia:periodDay(s.t),horas:RULES.abastecimento.cargaDiaria-remessasLivres(s)+n*amount};credit(s,cargaRende(s,amount).map(v=>v*n),'Inventário: '+item.name);break
    case 'speed':
    case 'march':{
      let j=itemJobs(s,item).find(j=>j.id===i)
      check(j,'ITEM_TARGET')
      let remain=j.end-s.t
      if(item.kind==='speed')check(n<=Math.ceil(remain/(amount*1000)),'ITEM_TARGET')
      if(item.kind==='march'){
        j.travelDuration=travelDuration(j);j.motionFraction=marchProgress(j,s.t);j.motionAt=s.t
      }
      // O selo de marcha não vale segundos fixos. Medir seu corte composto.
      const nominal=item.kind==='march'?marchaAcelerada(s,j,n).corta:amount*n*1000
      const usado=Math.min(remain,nominal)
      if(valueWatcher)valueWatcher(s,'tempo',id+'-'+j.kind,[n,nominal,usado,nominal-usado])
      j.end-=usado
      advance(s,s.t,w)
      break
    }
    case 'shield':
      s.region.shield=Math.max(s.t,s.region.shield)+amount*n*1000
      break
    case 'teleport':
      useTeleport(w,s,item.mode,p)
      break
    case 'buff':
      s.buffs={...s.buffs,[item.buff]:Math.max(s.t,s.buffs?.[item.buff]||0)+amount*n*1000}
      break
    case 'repair':
      check(s.levels[12]&&s.region.breach>0&&n<=Math.ceil(s.region.breach/amount),'ITEM_TARGET')
      s.region.breach=Math.max(0,s.region.breach-amount*n);if(!s.region.breach)muroPronto(s)
      break
    case 'heal':{
      check(s.levels[3]&&sum(s.hurt)>0&&n<=Math.ceil(sum(s.hurt)/amount),'ITEM_TARGET')
      let rest=amount*n
      s.hurt.forEach((v,k)=>{let healed=Math.min(v,rest);s.hurt[k]-=healed;s.army[k]+=healed;s.healed+=healed;rest-=healed})
      recordActivity(s,2,amount*n-rest)
      break
    }
    case 'xp':
      check(Number.isSafeInteger(i)&&i>=0&&i<3,'ITEM_TARGET')
      s.region.xp[i]+=amount*n
      break
    case 'gear':{const d=LEGACY_GEAR[k];addGear(s,d.slot,d.line,2,0);break}
    case 'recruit':
      check(s.levels[schools[k]],'ITEM_TARGET');check(amount*n<=armySpace(s),'ARMY_CAPACITY');s.army[k]+=amount*n;if(k===0)s.trained+=amount*n;recordActivity(s,2,amount*n);break
    case 'chest':
      for(const [id,count] of Object.entries(item.contents))modifyItem(s,id,count*n,'conteudo')
      break
    default:throw Error('INVALID')
  }
  modifyItem(s,id,-n,item.kind==='chest'?'abrir':['carga','resource'].includes(item.kind)?'converter':'usar')
}
// Itens das próximas n recompensas da campanha, somados: a tela mostra antes o que será pago.
function missionItemsAhead(s,n){const r:Record<string,number>={};for(let k=0;k<n;k++){const id=missionItem(s.reward+k);r[id]=(r[id]||0)+1}return r}
// Na primeira volta, que se cumpre na abertura do reino, a hora de aceleração do fim da lista é um quarto de hora de treino.
const missionItem=(n:number)=>n<missionItems.length&&missionItems[n]==='speed3600'?'train900':missionItems[n%missionItems.length]
const missionItems=['wood100','food100','stone50','speed300','build900','supplies','recruit0','military','medkit','xp20','shield1','research900','royal','speed3600']
function rewardItem(s) {
  const id=missionItem(s.reward-1)
  if(itemCount(s,id)<itemLimit)modifyItem(s,id,1)
}

// One rotating item per day, beginning after the first 24 hours; all catalogue types obtainable without owner privileges.
const dailyItems=['wood100','food100','stone50','speed30','iron25','supplies','speed300','xp20','medkit','repair','build900','recruit0','train900','wood500','food500','stone250','shield1','iron125','research900','heal900','march25','recruit1','military','recruit2','xp100','recruit3','shield8','sword','bow','armor','speed3600','royal','buffProd8','buffAtk1','buffDef4','tpRandom']

// ---------- VIP e correio. Só a cidade do jogador tem s.vip e s.post; rivais ficam no nível 0. ----------
// s.vip = {versao, pontos, ativoAte, hist, concessoes, pacote}. O nível sai dos pontos e não cai com o vencimento.
const VIP_VERSAO=2
const vipNivel=(s:any)=>{if(!s.vip)return 0;let n=1;for(const l of VIP.niveis)if(s.vip.pontos>=l.pontos)n=l.n;return n}
const vipAtivo=(s:any,at=s.t)=>!!s.vip&&at<s.vip.ativoAte
const vipGratis=(s:any)=>{const n=vipNivel(s);return n?VIP.niveis[n-1].gratisSeg:FREE_SECONDS}
const vipProducao=(s:any)=>vipAtivo(s)?VIP.niveis[vipNivel(s)-1].producao:0
const vipHoje=(s:any)=>!!s.vip&&periodDay(s.t)>(s.vip.concessoes.presenca??-1)
function vipView(s:any){
  const nivel=vipNivel(s),dados=nivel?VIP.niveis[nivel-1]:null,ativo=vipAtivo(s)
  return {
    nivel,pontos:s.vip?.pontos||0,proximo:VIP.niveis[nivel]?.pontos??null,
    ativo,venceEm:s.vip?.ativoAte||0,restante:ativo?s.vip.ativoAte-s.t:0,
    gratisSeg:vipGratis(s),producao:vipProducao(s),
    diarioDisponivel:vipHoje(s),presenca:VIP.fontes.presenca.pontos,
    diario:{...(ativo?dados!.diario:{})} as Record<string,number>,
    historico:(s.vip?.hist||[]).map((h:any)=>({...h})),
  }
}
function postAdd(s:any,m:any){
  s.post=s.post||[]
  if(s.post.some((x:any)=>x.id===m.id))return
  s.post.unshift({de:'Chancelaria do vale',t:s.t,lido:false,itens:{},resgatado:false,expira:null,importante:false,...m})
  const nova=s.post[0]
  if(itemWatcher&&postPendente(nova)){
    for(const [id,n] of Object.entries(nova.itens))itemWatcher(s,'correio','postagem',id,n)
  }
  // O excedente sai do mais antigo; presente por resgatar nunca é cortado.
  for(let i=s.post.length-1;i>=0&&s.post.length>RULES.correio.maximo;i--)if(!postPendente(s.post[i]))s.post.splice(i,1)
}
const postPendente=(m:any)=>!m.resgatado&&Object.keys(m.itens).length>0
// Porta única de concessão (pontos e/ou tempo de ativação). A chave com o período torna a operação idempotente:
// repetir a mesma chave no mesmo período, ou com o relógio atrasado, não credita nada. Uma futura compra ou recompensa
// especial entra por aqui com o recibo do servidor como chave; nenhum comando do jogador chama isto direto.
function vipConcessao(s:any,{chave,periodo=1,pontos=0,ms=0,origem}:any){
  if(!s.vip||(s.vip.concessoes[chave]??-1)>=periodo)return false
  check(Number.isSafeInteger(pontos)&&pontos>=0&&Number.isSafeInteger(ms)&&ms>=0&&(pontos>0||ms>0),'INVALID')
  const antes=vipNivel(s)
  s.vip.concessoes[chave]=periodo
  s.vip.pontos+=pontos
  if(ms)s.vip.ativoAte=Math.max(s.t,s.vip.ativoAte)+ms
  s.vip.hist=[{t:s.t,pontos,origem,...(ms?{ms}:{})},...s.vip.hist].slice(0,VIP.historico)
  for(let l=antes+1;l<=vipNivel(s);l++)postAdd(s,{id:'vip-'+l,cat:'sistema',titulo:'VIP '+l+' alcançado',
    texto:'Conclusão grátis de obra e pesquisa até '+VIP.niveis[l-1].gratisSeg/60+' minutos, para sempre. Com o VIP ativo, o mesmo vale para treino e cura, e a produção é '+Math.round(VIP.niveis[l-1].producao*100)+'% maior.'})
  return true
}
function vipPontos(s:any,fonte:string,id='',indice=0){
  const f=(VIP.fontes as any)[fonte],pontos=Array.isArray(f.pontos)?f.pontos[indice]:f.pontos
  return vipConcessao(s,{chave:fonte+(id?':'+id:''),periodo:f.ciclo==='dia'?periodDay(s.t):f.ciclo==='semana'?periodWeek(s.t):1,pontos,ms:(f.horas||0)*3600000,origem:f.nome})
}
// Registro VIP de um reino: VIP 1, nenhum ponto e a ativação inicial. Nasce com o mundo do jogador.
function vipIniciar(s:any){
  s.vip={versao:VIP_VERSAO,pontos:0,ativoAte:0,hist:[],concessoes:{},pacote:false}
  vipConcessao(s,{chave:'inicial',ms:VIP.ativacaoInicialDias*86400000,origem:'Ativação inicial'})
}
// Versão 1 (0.62 e 0.63): os pontos ficam; só o que o histórico prova ter vindo de missões e metas do começo é
// devolvido, e os capítulos passam a valer o que valem hoje. Todos recebem os 30 dias da ativação inicial.
function vipMigrar(s:any){
  const v=s.vip;if(!v||v.versao===VIP_VERSAO||!Number.isSafeInteger(v.pontos)||v.pontos<0||!Array.isArray(v.hist))return
  const antigos=[100,150,200,300,400],caps=VIP.fontes.capitulo.pontos
  let excesso=0
  const hist=v.hist.filter((h:any)=>{
    if(h?.origem==='Missão'||h?.origem==='Meta do reino'){excesso+=h.pontos;return false}
    if(h?.origem==='Capítulo'){const k=antigos.indexOf(h.pontos);if(k>=0){excesso+=h.pontos-caps[k];h.pontos=caps[k];h.origem=VIP.fontes.capitulo.nome}}
    return true
  })
  s.vip={versao:VIP_VERSAO,pontos:Math.max(0,v.pontos-excesso),ativoAte:0,hist,concessoes:{presenca:Number.isSafeInteger(v.diario)?v.diario:-1},pacote:true}
  for(const id of s.story?.capitulos||[])s.vip.concessoes['capitulo:'+id]=1
  if(excesso){
    s.vip.hist.unshift({t:s.t,pontos:-excesso,origem:'Ajuste de missões iniciais'})
    postAdd(s,{id:'vip-ajuste',cat:'sistema',de:'Sir Aldric',titulo:'O VIP mudou',
      texto:'Missões comuns deixaram de dar pontos VIP: '+excesso+' pontos delas foram devolvidos. Os demais continuam seus, e a ativação de 30 dias começou agora.'})
  }
  vipConcessao(s,{chave:'inicial',ms:VIP.ativacaoInicialDias*86400000,origem:'Ativação inicial'})
}
// Pacote de boas-vindas, uma única vez por jogador: é o prêmio do tutorial. A marca fica no registro VIP, que
// sobrevive mesmo quando a narrativa volta de uma cópia anterior.
function vipConceder(s:any){
  if(!s.vip)vipIniciar(s)
  if(!s.story)return
  const enviado=s.vip.pacote||s.story.pacote
  s.vip.pacote=s.story.pacote=s.story.premio=true
  if(enviado)return
  postAdd(s,{id:'boasvindas',cat:'presentes',de:'Sir Aldric',titulo:'Boas-vindas ao vale',importante:true,
    texto:tratar(s,'{Meu senhor|Minha senhora}, as casas fiéis enviaram mantimentos. O VIP 1 do seu reino já está ativo. Guarde o Escudo da Paz para quando precisar.'),
    itens:{...RULES.boasVindas}})
}
// Presença do dia: os pontos valem sempre; os itens do nível, só com o VIP ativo.
function vipOrder(s:any,{op}:any){
  check(op==='diario','INVALID')
  check(vipHoje(s),'REQUIREMENT')
  for(const [id,n] of Object.entries(vipView(s).diario)){check(itemCount(s,id)+n<=itemLimit,'ITEM_LIMIT');modifyItem(s,id,n)}
  vipPontos(s,'presenca')
}
// Uma carta quando a ativação termina, datada do próprio vencimento.
function vipAviso(s:any){
  const fim=s.vip?.ativoAte||0
  if(!fim||fim>s.t||(s.vip.concessoes.aviso??-1)>=fim)return
  s.vip.concessoes.aviso=fim
  postAdd(s,{id:'vip-fim-'+fim,cat:'sistema',de:'Sir Aldric',titulo:'A ativação VIP terminou',t:fim,
    texto:'O nível VIP '+vipNivel(s)+', os pontos e a conclusão grátis de obra e pesquisa continuam seus. A de treino e cura, a produção extra e os itens do dia voltam quando o VIP for reativado.'})
}
// Aviso único por proteção ativada: vale pelo instante em que ela termina, não pelo ritmo da simulação.
function postAviso(s:any){
  const fim=s.region.shield
  if(!s.vip||s.avisoEscudo===fim||fim<=s.t||s.t<fim-RULES.correio.avisoEscudoMs)return
  s.avisoEscudo=fim
  postAdd(s,{id:'escudo-'+fim,cat:'militar',de:'Sir Aldric',titulo:'A proteção está no fim',t:s.t,expira:fim,
    texto:'O Escudo da Paz termina em menos de duas horas. Reforce a muralha ou use outro escudo.'})
}
function postView(s:any){
  const mensagens=(s.post||[]).filter((m:any)=>m.expira===null||m.expira>s.t||postPendente(m))
    .map((m:any)=>({...m,itens:{...m.itens}})).sort((a:any,b:any)=>b.t-a.t)
  return {mensagens,naoLidas:mensagens.filter((m:any)=>!m.lido).length,pendentes:mensagens.filter(postPendente).length}
}
const postCabe=(s:any,m:any)=>Object.entries(m.itens).every(([id,n]:any)=>itemCount(s,id)+n<=itemLimit)
function postColetar(s:any,m:any){
  check(postPendente(m),'REQUIREMENT')
  check(postCabe(s,m),'ITEM_LIMIT')
  for(const [id,n] of Object.entries(m.itens) as any){
    if(itemWatcher)itemWatcher(s,'correio','resgate',id,-n)
    modifyItem(s,id,n,'resgate')
  }
  m.resgatado=true;m.lido=true
}
function postOrder(s:any,d:any){
  const {op,id}=d,lista:any[]=s.post||[]
  if(op==='apagarRelatorio'){
    const i=s.mail.findIndex((m:any)=>m.t===d.t&&m.id===d.id&&m.title===d.titulo)
    check(i>=0,'INVALID');s.mail.splice(i,1);return
  }
  if(op==='lerTudo'){for(const m of lista)m.lido=true;return}
  if(op==='apagarLidas'){s.post=lista.filter(m=>!m.lido||postPendente(m));return}
  if(op==='coletarTudo'){
    check(lista.some(postPendente),'EMPTY')
    let n=0
    for(const m of lista)if(postPendente(m)&&postCabe(s,m)){postColetar(s,m);n++}
    check(n>0,'ITEM_LIMIT');return
  }
  const m=lista.find(x=>x.id===id)
  check(m,'INVALID')
  if(op==='ler')m.lido=true
  else if(op==='coletar')postColetar(s,m)
  else if(op==='apagar'){check(!postPendente(m),'REQUIREMENT');s.post=lista.filter(x=>x!==m)}
  else check(false,'INVALID')
}
const validVip=(v:any)=>!!v&&v.versao===VIP_VERSAO&&Number.isSafeInteger(v.pontos)&&v.pontos>=0&&Number.isSafeInteger(v.ativoAte)&&v.ativoAte>=0&&typeof v.pacote==='boolean'&&(v.folego===undefined||!!v.folego&&typeof v.folego==='object'&&!Array.isArray(v.folego)&&Object.entries(v.folego).every(([k,n])=>/^(train[0-3]|heal)$/.test(k)&&Number.isSafeInteger(n)&&(n as number)>=0))&&
  !!v.concessoes&&typeof v.concessoes==='object'&&!Array.isArray(v.concessoes)&&Object.values(v.concessoes).every(n=>Number.isSafeInteger(n))&&
  Array.isArray(v.hist)&&v.hist.every((h:any)=>h&&Number.isSafeInteger(h.t)&&Number.isSafeInteger(h.pontos)&&typeof h.origem==='string'&&(h.ms===undefined||Number.isSafeInteger(h.ms)))
const validMensagem=(m:any)=>!!m&&['id','de','titulo','texto'].every(k=>typeof m[k]==='string')&&['sistema','presentes','militar'].includes(m.cat)&&
  Number.isSafeInteger(m.t)&&(m.expira===null||Number.isSafeInteger(m.expira))&&['lido','resgatado','importante'].every(k=>typeof m[k]==='boolean')&&
  !!m.itens&&typeof m.itens==='object'&&!Array.isArray(m.itens)&&Object.entries(m.itens).every(([k,n]:any)=>Object.hasOwn(itemsById,k)&&Number.isSafeInteger(n)&&n>0&&n<=itemLimit)
const validPost=(p:any)=>Array.isArray(p)&&p.every(validMensagem)&&new Set(p.map((m:any)=>m.id)).size===p.length

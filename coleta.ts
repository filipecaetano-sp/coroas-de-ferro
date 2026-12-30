// Coleta no mapa e disputa de pontos. A tropa marcha, fica no ponto trabalhando e volta com o que juntou. Números em RULES.coleta.
// O ponto entrega à marcha, na chegada, o que ela pretende colher (sai do estoque); quem é interrompido devolve o que não colheu. Nada
// se perde nem se cria: colhido + devolvido = retirado.
const COLETA=RULES.coleta
const FRENTE_SAFRA=Array.from({length:MAX_LEVEL+1},(_,l)=>ramp(RULES.safra.coleta,l))
// Unidades por segundo de uma tropa num ponto: soma do trabalho de cada soldado, limitada pelas frentes do ponto, vezes os bônus.
function coletaRitmo(w,s,p,a){
  const frente=a.reduce((n,v,u)=>n+v*COLETA.porTropa[u],0),teto=(COLETA.tetoBase+COLETA.tetoPorNivel*tile(p).l)*FRENTE_SAFRA[s.levels[0]]
  const bonus=(1+estudo(s,'coleta'))*(1+COLETA.logistica*logisticsExtra(s.tech[0]))*(1+COLETA.castelo*Math.max(0,s.levels[0]-10))*(1+gearBonus(s,3))*territoryBonus(w,s,p)
  return {porSegundo:Math.min(frente,teto)*bonus,lotado:frente>=teto,bonus}
}
function coletaSegundos(w,s,p,a,quantidade){
  const r=coletaRitmo(w,s,p,a).porSegundo
  if(quantidade<=0||r<=0)return 0
  const inicio=COLETA.inicio.find(f=>s.levels[0]<=f.ate),t=Math.max(COLETA.minimoSeg,Math.ceil(quantidade/r))
  return inicio?Math.min(inicio.maximo,t):t
}
// Previsão mostrada antes do envio; é a mesma conta usada na chegada.
function coletaPrevia(w,s,p,a,q?){
  const capacidade=cargo(s,{a,q}),estoque=nodeStock(w,p,s.t),quantidade=Math.min(capacidade,estoque),segundos=coletaSegundos(w,s,p,a,quantidade),ritmo=coletaRitmo(w,s,p,a)
  const viagem=sum(a)?marchSeconds(w,s,p,a,s.base,'gather'):0,ciclo=2*viagem+segundos
  return {ciclo,horaCiclo:ciclo?Math.floor(3600*quantidade/ciclo):0,recurso:tile(p).k,capacidade,estoque,quantidade,segundos,lotado:ritmo.lotado,bonus:ritmo.bonus,porHora:segundos?Math.round(quantidade/segundos*3600):0,limite:capacidade<=estoque?'carga':'ponto'}
}
// Quem está colhendo num ponto agora: governador e marcha.
function pontoOcupado(w,p){
  for(const b of governors(w))for(const j of b.jobs)if(j.kind==='hold'&&j.action==='gather'&&same(j.p,p))return {b,j}
  return null
}
// Colhido até t: o que já havia no início do trecho mais a parte proporcional do restante.
function gatheredSoFar(j,t){
  const f=Math.max(0,Math.min(1,(t-j.start)/Math.max(1,j.end-j.start))),base=j.colhido||0
  return j.loot.map(n=>n?Math.floor(Math.min(n,base)+Math.max(0,n-base)*f):0)
}
// Situação completa de uma marcha no ponto, para o painel e o mapa.
function coletaEstado(s,j){
  const colhido=sum(gatheredSoFar(j,s.t)),meta=sum(j.loot),k=j.loot.findIndex(n=>n>0),falta=Math.max(0,j.end-s.t)
  return {recurso:k<0?tile(j.p).k:k,colhido,meta,capacidade:cargo(s,j),saque:j.saque||0,tropas:sum(j.a),porHora:falta?Math.round((meta-colhido)/falta*3600000):0,fim:j.end,falta,limite:j.limite||'carga'}
}
// Começa (ou retoma) a estadia. Falso quando não há o que colher.
function iniciarColeta(w,s,j,ms,saque=0){
  const k=tile(j.p).k,estoque=nodeStock(w,j.p,s.t),livre=Math.max(0,cargo(s,j)-saque),n=Math.min(livre,estoque)
  if(n<1)return false
  drawNode(w,j.p,n,s.t)
  j.loot=zero();j.loot[k]=n;j.colhido=0;j.limite=livre<=estoque?'carga':'ponto'
  if(saque)j.saque=saque
  j.kind='hold';j.duration=ms;j.start=s.t;j.end=s.t+coletaSegundos(w,s,j.p,j.a,n)*1000
  delete j.motionAt;delete j.motionFraction;delete j.travelDuration;delete j.parte;delete j.voltaMs
  registrarCargas(s,j,'ocupacao',1)
  w.used[String(j.p)]=j.end;s.jobs.push(j)
  return true
}
// A jazida pode ter se regenerado durante a ocupação. Registrar a parte
// absorvida e a parcela que encontra o ponto cheio, sem ultrapassar o teto.
function devolverJazida(w,b,j,n){
  if(n<=0)return
  const devolvido=-drawNode(w,j.p,-n,b.t)
  if(marchWatcher){
    const k=tile(j.p).k,d=zero()
    d[k]=devolvido
    if(devolvido)marchWatcher(b,j,'devolucao/jazida',d)
    if(n>devolvido){
      const excesso=zero();excesso[k]=n-devolvido
      marchWatcher(b,j,'teto/jazida',excesso)
    }
  }
}
// Encerra a estadia: fica com o que colheu (mais o que tomou), limitado à carga de quem sobrou, e devolve o resto ao ponto.
function fecharColeta(w,s,j,colhido){
  const k=tile(j.p).k,retirado=j.loot[k]||0,leva=Math.min(colhido,Math.max(0,cargo(s,j)-(j.saque||0)))
  registrarCargas(s,j,'liberacao',-1)
  devolverJazida(w,s,j,retirado-leva)
  j.loot=zero();j.loot[k]=leva+(j.saque||0)
  if(j.venceu&&j.saque===undefined)j.saque=0
  delete j.colhido;delete w.used[String(j.p)]
  return leva
}
// Impedimento para atacar quem está num ponto. Mesma regra para jogador, rival e servidor.
function disputaBloqueio(w,s,b){
  if(b===s||allied(s,b))return 'ALLIED'
  if(pact(s,b,w.t))return 'TREATY'
  if(COLETA.disputa.protegeIniciante&&newcomer(b,s.t))return 'NEWCOMER'
  if(COLETA.disputa.protegeEscudo&&safeUntil(b)>s.t)return 'PROTECTED'
  return ''
}
// Batedor num ponto ocupado: a Torre de vigia de cada lado decide quanto se vê.
function pontoIntel(s,b,h){
  const nivel=spyLevel(s,b),total=sum(h.a),passo=Math.max(10,Math.ceil(total*.25/10)*10),r:any={nivel,castle:b.levels[0],formation:h.formation||0,loot:zero(),ponto:true}
  r.faixa=nivel>=2?[total,total]:[Math.max(1,Math.floor(total/passo)*passo),Math.floor(total/passo)*passo+passo]
  if(nivel>=2)r.loot=gatheredSoFar(h,s.t)
  if(nivel>=3)r.tiers=combatKit(b)
  return r
}
// Chegada de um ataque ou de um batedor a um ponto.
function disputaPonto(w,s,j){
  const ms=voltaDe(j),x=pontoOcupado(w,j.p)
  j.original=j.a.slice();j.loot=zero();j.wounds=zero();j.loss=zero();j.ponto=true
  if(!x){back(s,j,ms);report(s,j,'Ponto vazio · retorno');return}
  const {b,j:h}=x
  if(j.action==='scout'){
    j.intel=pontoIntel(s,b,h);j.who=lordOf(b);j.guard=j.intel.nivel>=2?h.a.slice():zero()
    if((b===w||b.human)&&b!==s&&b.levels[13]>=2)b.mail.unshift({title:'Espião avistado',id:j.id,t:b.t,p:j.p.slice(),who:lordOf(s),a:[1,0,0,0],q:j.q,action:'scout',defending:true,sighted:true,ponto:true,start:j.start,end:b.t,kind:'back'})
    back(s,j,ms);report(s,j,'Espionagem do ponto concluída');return
  }
  if(disputaBloqueio(w,s,b)){back(s,j,ms);report(s,j,'Ponto protegido · retirada');return}
  const guarda=h.a.slice(),k=tile(j.p).k,colhido=sum(gatheredSoFar(h,s.t)),bonus=attackSkill(s,j),defense=defenseSkill(b,s.t),atacante=j.a.slice()
  const extra=beaconIntel(b,s,{...j,end:s.t}),r=fight(j.a,guarda,bonus,0,defense,j.formation||0,h.formation||0,combatKit(s),combatKit(b))
  const batalha={...r,bonus,wall:0,defense,rules:2,versao:RULES_VERSION},caidos=sum(guarda)-sum(r.enemy),abatidos=sum(atacante)-sum(r.left)
  j.guard=guarda;j.battle=batalha
  bump(s,'abates',caidos);bump(s,'guerra',sum(atacante));if(r.win)bump(s,'vitorias',1)
  bump(b,'abates',abatidos);honrar(w,s,b,caidos);honrar(w,b,s,abatidos)
  const da=harm(s,atacante,r.left);j.a=r.left.slice();j.loss=da.loss;j.wounds=da.w
  const dd=harm(b,guarda,r.enemy);h.a=r.enemy.slice();h.loss=(h.loss||zero()).map((v,i)=>v+dd.loss[i]);h.wounds=(h.wounds||zero()).map((v,i)=>v+dd.w[i])
  // Relato de cada lado: só os fatos do combate e o que a Torre de vigia daquele lado alcança.
  const relato=(titulo,mais)=>report(b,{...h,...mais,p:j.p.slice(),who:lordOf(s),from:extra.origin,intelTorre:{level:extra.level,formation:extra.formation,commander:extra.commander,castle:extra.castle,bonus:extra.bonus},original:guarda,a:r.enemy.slice(),
    guard:atacante,wounds:dd.w,loss:dd.loss,battle:batalha,defending:true,ponto:true,action:'attack'},titulo)
  if(s===w&&!b.human){shiftStanding(b,w.t,-15);addClash(b,w.t,r.win?'Você tomou um ponto de coleta deste reino':'Seu ataque a um ponto foi repelido')}
  if(b===w&&!s.human)addClash(s,w.t,r.win?'Este reino tomou um ponto de coleta seu':'Você defendeu um ponto contra este reino')
  if(!b.human)b.grudge={p:s.base.slice(),until:s.t+GRUDGE_MS}
  if(!s.human&&s!==w)spurn(s,b.base,s.t)
  registrarCargas(b,h,'liberacao',-1)
  if(!r.win&&sum(h.a)){
    // Defesa vitoriosa: quem sobrou continua, com a carga e o ritmo de quem sobrou.
    // O que já não cabe do saque anterior volta ao ponto: ninguém carrega mais do que os sobreviventes aguentam.
    const cabe=Math.min(h.saque||0,cargo(b,h));if((h.saque||0)>cabe){devolverJazida(w,b,h,h.saque-cabe);h.saque=cabe}
    const antes=h.loot[k],leva=Math.min(colhido,Math.max(0,cargo(b,h)-(h.saque||0))),alvo=Math.max(leva,Math.min(antes,Math.max(0,cargo(b,h)-(h.saque||0))))
    devolverJazida(w,b,h,antes-alvo)
    if(alvo<antes)h.limite='carga'
    h.loot=zero();h.loot[k]=alvo;h.colhido=leva;h.start=b.t;h.end=b.t+(alvo>leva?coletaSegundos(w,b,h.p,h.a,alvo-leva)*1000:1000)
    registrarCargas(b,h,'ocupacao',1)
    w.used[String(h.p)]=h.end
    relato('Ponto defendido',{loot:zero(),carga:{colhido,preservado:leva,meta:alvo,continua:true}})
    back(s,j,ms);report(s,j,'Ataque ao ponto repelido')
  }else{
    // Defesa vencida: o vencedor leva parte do colhido; os sobreviventes voltam com o que conseguem carregar.
    const tomado=r.win?Math.min(Math.floor(colhido*COLETA.disputa.saque),cargo(s,j)):0
    b.jobs.splice(b.jobs.indexOf(h),1)
    const antes=h.loot[k],salvo=Math.min(colhido-tomado,Math.max(0,cargo(b,h)-(h.saque||0))),devolvido=antes-tomado-salvo
    const saqueAnterior=h.saque||0,preservado=Math.min(saqueAnterior,cargo(b,h))
    devolverJazida(w,b,h,devolvido+saqueAnterior-preservado)
    const guardado=salvo+preservado
    if(h.venceu||saqueAnterior)h.saque=preservado
    h.loot=zero();h.loot[k]=guardado;delete h.colhido;delete w.used[String(h.p)]
    back(b,h,h.duration)
    relato(r.win?'Ponto perdido':'Ponto sem sobreviventes',{loot:h.loot.slice(),carga:{colhido,preservado:guardado,tomado,continua:false}})
    if(r.win){
      s.region.wins++
      const fica=COLETA.disputa.vencedorColhe&&sum(j.a)>0&&iniciarColeta(w,s,Object.assign(j,{action:'gather'}),ms,tomado)
      if(!fica){j.action='attack';j.loot=zero();j.loot[k]=tomado;back(s,j,ms)}
      const l=zero();l[k]=tomado
      report(s,{...j,action:'attack',loot:l,saque:undefined,ocupou:fica},'Ponto conquistado')
      // Quem fica colhendo já recebe agora a experiência da vitória; o relatório da coleta não repete a batalha.
      if(fica){j.venceu=true;delete j.battle;delete j.guard;j.original=j.a.slice();j.loss=zero();s.region.xp[officers.indexOf(j.q)]=Math.min(Number.MAX_SAFE_INTEGER,s.region.xp[officers.indexOf(j.q)]+5);if(itemCount(s,'xp20')<itemLimit)modifyItem(s,'xp20',1)}
    }else{back(s,j,ms);report(s,j,'Ponto sem sobreviventes')}
  }
  b.v++
}
// Ataques a caminho de pontos onde o governador tem tropa (alerta do farol; o detalhe depende do nível, em beaconIntel).
function ataquesAosPontos(w,s=w){
  const meus=s.jobs.filter(j=>j.kind==='hold'&&j.action==='gather')
  return !meus.length?[]:governors(w).filter(b=>b!==s).flatMap(b=>b.jobs.filter(j=>j.kind==='out'&&j.action==='attack'&&j.end>s.t&&meus.some(m=>same(m.p,j.p)&&m.end>j.end)).map(j=>({b,j,ponto:true,key:b.base.join(',')+':'+(j.id??j.start)}))).sort((x,y)=>x.j.end-y.j.end)
}
// Rivais de guerra disputam pontos próximos. Supõem a guarda pelo castelo do ocupante: não leem o que não espionaram.
function botPonto(w,b,i){
  const fase=Math.floor((w.t-w.start)/RULES.mundo.turnoMs),ia=COLETA.ia
  if(papelDe(b,i)<2||fase<4||!slotDue(fase,8,(4+i)%8)||b.levels[0]<PVP.casteloMinimo||!b.levels[3]||recovering(b)||b.jobs.some(j=>j.p))return false
  const alvos=[]
  for(const d of governors(w))if(d!==b)for(const j of d.jobs)if(j.kind==='hold'&&j.action==='gather'&&distance(j.p,b.base)<=ia.alcance&&!disputaBloqueio(w,b,d)&&raidableBy(w,b,d)&&!spurned(b,d,w.t))alvos.push({d,j,l:distance(j.p,b.base)})
  alvos.sort((x,y)=>x.l-y.l)
  for(const {d,j} of alvos){
    const a=botMarchArmy(b,ia.parcela),n=Math.min(d.levels[0]*ia.guardaPorCastelo,marchSize(d)),suposta=[Math.ceil(n*.6),Math.ceil(n*.25),Math.ceil(n*.15),0]
    if(!sum(a)||w.t+marchSeconds(w,b,j.p,a)*1000>=j.end)continue
    const r=fight(a,suposta,attackSkill(b),0,0,activeFormation(a,1),0,combatKit(b),BASE_TIERS)
    if(!r.win||1-sum(r.left)/sum(a)>ia.perdaMaxima)continue
    act(b,'march',{p:j.p.slice(),a,action:'attack',formation:activeFormation(a,1),confirm:true},w)
    return true
  }
  return false
}

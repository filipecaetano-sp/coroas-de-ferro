const intervalText = (ms) => {
  let minutes = Math.ceil(ms / 60000)
  return minutes >= 60 ? Math.floor(minutes / 60) + ' h ' + (minutes % 60) + ' min' : minutes + ' min'
}
// A cidade neutra do reino online tem escudo sem fim.
const shieldText = (b) =>
  safeUntil(b) - s.t > 31536000000 ? 'Cidade neutra · sob proteção do reino'
    : safeUntil(b) > s.t
    ? (b.region.shield > b.region.peace ? 'Escudo da Paz' : 'Trégua') +
      ' · ' +
      intervalText(safeUntil(b) - s.t)
    : newcomer(b, s.t) ? 'Proteção de iniciante (castelo abaixo de 8)' : 'Exposto a invasões'
// Relatórios anteriores aos níveis não têm o campo e eram completos.
function spyText(r) {
  const n = r.nivel || 3
  return n === 3 ? 'Relatório completo' : n === 2 ? 'Relatório parcial: a Torre de vigia inimiga esconde níveis de tropas e bônus' : 'Relatório básico: melhore sua Torre de vigia para ver armadilhas, tropas e bônus'
}
function crest(c, title, sub) {
  return (
    '<div class="crest c' +
    c +
    '">' +
    portrait(conselhoCfg.emblemas[allianceOf(s,c)?.emblema]||crestArt(c),'crest-art') +
    '<div><strong>' +
    esc(title) +
    '</strong><small>' +
    esc(sub) +
    '</small></div></div>'
  )
}
function invasionList(state=s){return incomingRaids(state)}
function warning(){
 const a=[...invasionList(),...ataquesAosPontos(s)]
 return a.length?btn('⚔ Farol · '+a.length+(a.length===1?' ameaça · ':' ameaças · ')+secs(a[0].j.end-s.t),'defense()','danger'):''
}
function beaconPanel(l){
 const now=beaconMilestones.filter(([n])=>n<=l),future=beaconMilestones.filter(([n])=>n>l),perto=invasionList().length
 return pdLinha('Marchas hostis',perto?perto+' a caminho':'Nenhuma')+(future[0]?pdLinha('No nível '+future[0][0],esc(future[0][1])):pdLinha('Vigilância','Completa'))+go('Abrir posto de vigilância','defense()')+
 pdDobra('farol','O que a torre revela · '+now.length+' de '+beaconMilestones.length,'<ul class="fa-lista">'+beaconMilestones.map(([n,v])=>'<li><b>'+(n<=l?'✓':'Nível '+n)+'</b>'+esc(v)+'</li>').join('')+'</ul>')
}
function beaconThreatCard(b,j,ponto){
 const d=j.beaconIntel||beaconIntel(s,b,j),rows=ponto?['Alvo: sua tropa no ponto de '+goods[tile(j.p).k].toLowerCase()+' em '+j.p.join(', ')]:[]
 if(d.origin)rows.push('Origem: '+d.origin.join(' · '))
 if(d.range)rows.push('Tropas estimadas: '+d.range.join('–'))
 if(d.total!==undefined)rows.push('Tropas: '+d.total.toLocaleString('pt-BR'))
 if(d.classes)rows.push(fmt(d.classes,units))
 if(d.formation)rows.push('Formação: '+d.formation)
 if(d.commander)rows.push('Comandante: '+d.commander)
 if(d.bonus!==undefined)rows.push('Bônus de ataque: +'+d.bonus+'%')
 if(d.duration!==undefined)rows.push('Duração da marcha: '+secs(d.duration*1000))
 if(d.wallRisk!==undefined)rows.push('Dano potencial ao muro: '+d.wallRisk)
 if(d.castle!==undefined)rows.push('Castelo inimigo: '+d.castle)
 if(d.clan!==undefined)rows.push('Aliança: '+allianceName(s,d.clan))
 if(d.offense!==undefined)rows.push('Força ofensiva estimada: '+d.offense.toLocaleString('pt-BR'))
 if(d.risk)rows.push('Risco estimado: '+d.risk+' (não prevê o resultado da batalha)')
 return '<div class="strategy-panel beacon-threat"><b>'+esc(d.name||'Marcha hostil não identificada')+'</b><p>Chegada em <span data-clock="'+j.end+'">'+secs(Math.max(0,j.end-s.t))+'</span></p>'+
 rows.map(t=>'<small>'+esc(t)+'</small>').join('<br>')+
 (ponto?btn('Ver o ponto','target(['+j.p+'])'):'')+(d.origin?btn('Ver origem','center(['+d.origin+'])'):'')+'</div>'
}
function defense(){
 show(()=>[
  'Farol · Vigilância do castelo',
  crest(-1,'Castelo '+s.levels[0],shieldText(s))+
  '<div class="strategy-panel"><b>Farol nível '+(s.levels[13]||1)+'</b><small>Monitoramento contínuo das marchas hostis.</small></div>'+
  ([...invasionList(),...ataquesAosPontos(s)].map(({b,j,ponto})=>beaconThreatCard(b,j,ponto)).join('')||'<p>Nenhuma ameaça detectada neste momento.</p>')+
  '<p>Tropas de defesa · '+fmt(s.army,units)+'</p>'+supportText()+
  '<p>Proteção · '+reserve(s).toLocaleString('pt-BR')+' de cada recurso</p>'+
  btn('Muro · '+hpWall(s)+' / '+wallMax(s),'buildingUI(12)')+
  btn('Evoluir Farol · '+s.levels[13],'buildingUI(13)')+
  btn('Pedir reforços','alliance()')+btn('Escudos da Paz',"bag();setInventoryTab('Proteção')")
 ],true,'defense')
}
function supportText() {
  return stationed(s, s)
    .map(
      ({ b, j }) =>
        '<p><b>' +
        lordOf(b) +
        '</b> · ' +
        j.a[0] +
        ' aliados<br>' +
        (j.kind === 'hold' ? 'Defendem até ' : 'Chegam às ') +
        horaMarcada(j.end) +
        '</p>',
    )
    .join('')
}
function allianceStoreUI(){
  if(s.region.clan<0)return alliance()
  show(()=>['Loja da aliança',
    menuBanner('item_royal','Mercado de provisões',s.strategy.merit.toLocaleString('pt-BR')+' créditos disponíveis')+
    (s.region.compras?.length?'<details><summary>Compras recentes</summary>'+s.region.compras.map(x=>'<p>'+clock(x.t)+' · '+esc(itemsById[allianceStore[x.i].id].name)+' ×'+x.n+' · −'+x.valor+'</p>').join('')+'</details>':'')+
    '<div class="strategy-panel"><b>Contribuições e campanhas</b><small>Ganhe créditos contribuindo para sua aliança ou vencendo acampamentos de desafio. Estoque diário por jogador; não há compras com dinheiro real.</small></div>'+
    allianceStore.map((d,i)=>{const item=itemsById[d.id],max=storeAvailability(s,i),locked=s.levels[0]<d.level
      return '<article class="alliance-offer">'+inventoryIcon(item,'store-art')+'<div><b>'+esc(item.name)+'</b><small>'+esc(item.description)+'</small><small>'+(locked?'Castelo nível '+d.level+' necessário':(d.limit-s.strategy.bought[i])+' / '+d.limit+' hoje')+'</small></div><button '+(max?'':'disabled')+' onclick="compraCasa('+i+')">'+d.price+'<small>créditos</small></button></article>'
    }).join('')+btn('Voltar à aliança','prev()')],true,'allianceStoreUI')
}
function rankText() {
  const k = allyRank(s), given = s.region.given || 0, next = ALLY_RANKS[k + 1]
  return '<div class="strategy-panel"><b>Seu posto: ' + ALLY_RANKS[k][0] + '</b><small>' + given + ' contribuições' + (next ? ' · ' + next[0] + ' com ' + next[1] : ' · posto máximo') +
    '</small><small>Benefícios: +' + k * 10 + '% créditos · +' + k * 15 + ' s na ajuda · reforço de ' + ALLY_SUPPORT[k] + ' soldados</small></div>'
}
function quadroMutirao(){
  if(!s.human||governors(s).filter(b=>b.human).length<RULES.alianca.mutirao.minimo)return ''
  const m=mutirao(s,s),c=RULES.alianca.mutirao
  const aviso=m.ativo?'Sua casa tem o benefício':m.participa?'Sua casa já contribuiu':m.usado?'Sua casa já apoiou outra aliança':s.levels[0]<c.castelo?'Requer castelo '+c.castelo:m.espera?'Permanência necessária · '+secs(m.espera):'Faça uma contribuição abaixo para participar'
  return '<div class="strategy-panel"><b>Mutirão das guildas · '+m.n+' / '+c.minimo+'</b><progress max="'+c.minimo+'" value="'+Math.min(m.n,c.minimo)+'"></progress><small>Com '+c.minimo+' casas de jogadores na aliança, quem contribuiu ganha até '+c.segundos+' s a mais de ajuda em cura e pesquisa. Continua valendo o teto de 20%.</small><small>'+aviso+' · Termina em '+secs(m.fim-s.t)+'</small></div>'
}
function alliance() {
  show(() => {
    let c = s.region.clan,
      r = s.region,
      pts = r.points[c],
      lv = clanLevel(s, c),
      friends = s.bots.filter((b) => allied(s, b))
    let header =
      c < 0
        ? '<p>Entre em uma aliança ou funde a sua. A troca é liberada após uma hora, sem expedições ou reforços ativos.</p>'
        : '<p>' +
          friends.map((b) => lordOf(b).split(' ·')[0]).join(' · ') +
          '</p>'+rankText()+quadroMutirao()+
          '<div class="strategy-panel"><div class="strategy-stat"><div><small>Créditos da aliança</small><b>'+s.strategy.merit.toLocaleString('pt-BR')+'</b></div><div><small>Contribuições hoje</small><b>'+s.strategy.donations+' / 6</b></div></div>'+
          (r.gift>s.t?'<small>Próxima contribuição às '+clock(r.gift)+'</small>':s.strategy.donations>=6?'<small>Limite diário atingido.</small>':'<small>Cada contribuição custa '+fmt(donationCost(s))+' e rende '+Math.round(donationMerit(s)*(1+.1*allyRank(s)))+' créditos.</small>')+'</div>'+
          ALLY_TECH.map(([name,effect,step],k)=>{const p=allyPoints(s,c,k),n=allyLevel(s,c,k);return '<b>'+name+' · Nível '+n+'</b><progress max="20" value="'+p+'"></progress><small>'+p+' / 20 · '+(step<0?'−':'+')+n*Math.abs(step)+'% '+effect+'</small>'+(r.gift>s.t||s.strategy.donations>=6?'':btn('Contribuir em '+name,"cmd('give',{i:"+k+"})"))}).join('')+
          '<hr><b>Ajuda da aliança</b><small>Encurta uma fila em 20% do tempo restante, até '+secs(ajudaFila(s,s,{kind:'build'})*1000)+'. Uma ajuda por tarefa. A Embaixada amplia o limite.</small>' +
          s.jobs
            .filter((j) => !j.p && !j.helped)
            .map((j) => btn('Ajudar · ' + jobName(j), "cmd('help',{i:" + j.id + '})'))
            .join('') +
          supportText() +
          (r.support > s.t
            ? '<p>Novo pedido às ' + clock(r.support) + '</p>'
            : go('Pedir '+ALLY_SUPPORT[allyRank(s)]+' soldados de infantaria por 10 min', "cmd('support')")) +
          '<hr>'
    let options=c<0?allianceFound()+allianceList():''
    if(c>=0)header=casaCentral(minhaCasa())+'<details data-persistir="trilhas"><summary>Tradições e reforços</summary>'+header+'</details>'
    return [
      'Aliança',
      menuBanner(conselhoCfg.emblemas[minhaCasa()?.emblema]||crestArt(c),c<0?'Forje uma aliança':allianceName(s,c),c<0?'Escolha seus aliados no reino':(friends.length+1)+' / '+RULES.alianca.maxMembros+' membros')+
        (c<0?row(btn('Procurar alianças','casaBusca()'),btn('Diplomacia','diplomacyUI()')) :'') +
        header +
        listAction('capital','Disputa da capital','Conquiste o trono','capitalUI()') +
        listAction('item_royal','Classificação e cidades','Poder, vitórias e fortalezas','ranks()') +
        listAction('item_supplies','Missões e recompensas','Objetivos da campanha','missionList()') +
        options,
    ]
  },true,'alliance')
}
function relationText(b) {
  const t = tratoCom(s, s, b), v = t.relacao
  return '<div class="strategy-panel"><b>Relação: ' + relationName(v) + ' (' + (v > 0 ? '+' : '') + v + ')</b><small>Objetivo observado: ' + t.objetivo + '</small>' +
    (b.clashes || []).slice(0, 3).map((c) => '<small>' + clock(c.t) + ' · ' + esc(c.texto) + '</small>').join('') + '</div>'
}
function cityTarget(p) {
  selected = p
  show(() => {
    let b = town(s, p),
      friendly = allied(s, b),
      scout = s.mail.find((m) => same(m.p, p) && m.action === 'scout' && m.guard)
    return [
      lord(p,s),
      perfilCartao(perfilPublico(s,b),governorArt(b),'<small>Castelo '+b.levels[0]+' · '+power(b).toLocaleString('pt-BR')+' de poder</small><button type="button" class="pf-ver" onclick="governanteUI(town(s,['+p+']))">Ver perfil</button>')+crest(
        b.region.clan,
        b.region.clan<0?'Independente':allianceName(s,b.region.clan),
        (friendly ? 'Aliado' : 'Rival') + (b.human ? gateway.online ? ' · Governante do reino' : ' · Conta de teste' : ' · Conduzido pelo jogo'),
      ) +
        (personalityOf(s,b)?'<p><b>'+personalityOf(s,b).nome+'</b> · '+personalityOf(s,b).texto+'</p>':'')+
        (personalityOf(s,b)&&!friendly?relationText(b):'')+
        (holdsGrudge(b,s,s.t)&&lugarDe(s,b)%4>=2?'<p><small>Este reino lembra do seu ataque e prefere revidar em você até '+clock(b.grudge.until)+'.</small></p>':'')+
        '<p>Coordenadas · ' + p + '</p><small>' +
        route(p,s.base).len.toFixed(1).replace('.',',') +
        ' casas em linha reta · ' +
        provinciaNome(p) +
        '</small>' +
        (scout
          ? '<p>Espionagem às ' +
            clock(scout.t) +
            '<br>' +
            fmt(scout.guard, units) +
            ' · Muro ' +
            Number(scout.fort || 0) +
            '</p>'+(scout.intel?'<div class="strategy-panel"><b>Relatório de inteligência</b><small>'+spyText(scout.intel)+'</small><small>Formação: '+formations[scout.intel.formation].name+'</small><small>Recursos expostos na hora da espionagem: '+fmt(scout.intel.loot)+'</small><small>'+ (s.t-scout.t>=1800000?'Informação antiga: envie novo batedor.':'A defesa pode mudar antes da chegada.')+'</small></div>':'')
          : '<p>Envie um batedor para conhecer a defesa.</p>') +
        (friendly
          ? go('Enviar reforço', "dispatchUI('assist',[" + p + "])") + btn('Abrir aliança', 'alliance()')
          : pact(s, b, s.t)
            ? '<p>Tratado de paz em vigor</p>'
            : safeUntil(b) > s.t || newcomer(b, s.t)
              ? '<b>' + shieldText(b) + '</b>'
              : go('Preparar invasão', "dispatchUI('raid',[" + p + "])")) +
        btn('Espionar', "dispatchUI('scout',[" + p + "])") +
        btn('Ver rota', 'overview([' + p + '])') +
        btn(
          s.fav.some((a) => same(a, p)) ? 'Remover favorito' : 'Salvar favorito',
          "cmd('fav',{p:[" + p + "]})",
        ),
    ]
  },true,'cityTarget')
}
function overview(p) {
  let pts = route(p).stops.map((v) => project(v)),
    xx = pts.map((v) => v[0]),
    yy = pts.map((v) => v[1]),
    x = Math.min(...xx),
    y = Math.min(...yy),
    dx = Math.max(...xx) - x,
    dy = Math.max(...yy) - y
  cams[1] = [
    x + dx / 2,
    y + dy / 2,
    Math.max(worldZoomMin, Math.min(1.32, Math.max(70,W-100) / Math.max(1, dx), Math.max(80,H-240) / Math.max(1, dy))),
  ]
  switchMap(1)
  saveCam()
}
function dispatchUI(action,p=selected) {
  let available = officers.filter((v) => !s.jobs.some((j) => j.q === v)),
    officer = action === 'gather' && available.includes('Breno') ? 'Breno' : available[0],
    joint = action === 'rally', formation=0, challenge=0, post=0
  if (s.jobs.filter((j) => j.p).length >= marchLimit(s))
    return toast('Marchas ocupadas. Pesquise Logística ou aguarde.')
  if(!p||!Array.isArray(p)||!available.length)return toast('Nenhum comandante disponível.')
  p=p.slice()
  let a = zero(),
    space = action === 'scout' ? 1 : marchSize(s),
    ocupante = action==='attack'&&tile(p).k<4?pontoOcupado(s,p):null, disputa=!!ocupante, raid = action === 'raid'||disputa,
    intel = disputa?s.mail.find(m=>m.ponto&&m.action==='scout'&&m.intel?.nivel>1&&same(m.p,p)&&m.t>=ocupante.j.start):s.mail.find((m) => same(m.p, p) && m.action === 'scout' && m.guard), maxChallenge=action==='attack'&&!disputa?challengeMax(s,p):0, tactical=['attack','rally','raid','capital'].includes(action)
  for (let i = 0; i < 4; i++) {
    a[i] = Math.min(s.army[i], space)
    space -= a[i]
  }
  function refresh() {
    let army = a.slice()
    if (joint) army[0] += 10
    let test = fight(
        army,
        raid && intel ? intel.guard : tile(p).k === 5 ? fortGuard(s, p) : challengeGuard(p,challenge,s),
        attackSkill(s, { q: officer }),
        raid && intel ? Math.ceil((intel.fort || 0) / 40) : tile(p).k === 5 ? 5 : 0,
        raid&&intel?.intel?intel.intel.defense||0:0,formation,raid&&intel?.intel?intel.intel.formation:0,combatKit(s),raid&&intel?.intel?.tiers||BASE_TIERS,raid&&intel?.intel?.traps||0,raid&&intel?.intel?.armadilha||1
      ),
      risk =
        action === 'capital'
          ? 'Exército adversário desconhecido'
          : raid && !intel
            ? 'Desconhecido'
            : !raid && !joint && action !== 'attack'
              ? 'Sem combate'
              : !test.win
                ? 'Alto · derrota provável'
                : sum(test.left) < sum(a) * 0.65
                  ? 'Moderado'
                  : 'Baixo'
    let sec = marchSeconds(s,s,p,a,s.base,action)
    if(!$('#estimate'))return
    $('#estimate').innerHTML =
      '<b>' +
      sum(a) +
      ' / ' +
      marchSize(s) +
      ' soldados · Carga ' +
      cargo(s, { q: officer, a }) +
      '</b><p>Ida ' + secs(sec*1000) + ' · chega às ' + horaMarcada(s.t+sec*1000+(joint?rallyDelay(s)*1000:0)) + ' · volta ' + secs(sec*1000) + '</p><p>'+(joint?'Parte em '+secs(rallyDelay(s)*1000)+' · ':'')+'Risco ' + risk + '</p>' +
      (action==='gather'?coletaPrevisao(p,a,officer):'')+
      (tactical?'<div class="strategy-estimate"><small>'+formations[activeFormation(a,formation)].name+(formation&&!activeFormation(a,formation)?' · requisitos da formação não atingidos':'')+'</small>'+(action!=='capital'&&(!raid||intel)?'<small>Baixas estimadas: '+Math.max(0,sum(army)-sum(test.left))+' de '+sum(army)+'</small>':'')+'</div>':'')+
      (challenge?'<small>Desafio nível '+challenge+' · '+fmt(challengeGuard(p,challenge,s),units)+' · recuperação do local '+secs(challengeCooldown(challenge))+'. As primeiras 8 vitórias por dia concedem experiência extra e itens.</small>':'')+
      (raid&&intel&&s.t-intel.t>=1800000?'<small>Espionagem com mais de 30 min: estimativa desatualizada.</small>':'')+
      (action==='capital'&&cupStatus(s,s,sec,post)!=='ready'?'<p class="'+(cupStatus(s,s,sec,post)==='reinforce'?'small':'alert')+'">'+cupLabels[cupStatus(s,s,sec,post)]+'</p>':'')+
      (action === 'attack' || joint || raid
        ? postoFacil(s, p)
          ? '<small>Primeiro posto · atendimento provisório garantido.</small>'
          : (raid && !intel ? sum(a) : sum(a) - sum(test.left)) > freeBeds(s)
            ? '<small>Risco de exceder os ' + freeBeds(s) + ' leitos livres.</small>'
            : ''
        : '')
  }
  window.refreshMarch=refresh
  show(() => [
    'Expedição · ' + p,
    '<div class="expedition-head">'+portrait(officerArt[officers.indexOf(officer)],'march-commander')+'<div><b>'+esc(officer)+'</b><small>Comandante · destino: '+esc(tile(p).name)+'</small></div></div><div class="row"><label>Comandante</label><select id="officer" onchange="changeMarchOfficer(this.value)">' +
      available
        .map((v) => '<option ' + (v === officer ? 'selected' : '') + '>' + v + '</option>')
        .join('') +
      '</select></div>' +
      (maxChallenge?'<div class="strategy-panel"><label for="challenge">Dificuldade do acampamento</label><select id="challenge" onchange="changeChallenge(this.value)"><option value="0" '+(!challenge?'selected':'')+'>Normal · nível '+tile(p).l+'</option>'+Array.from({length:maxChallenge-4},(_,i)=>i+5).map(n=>'<option value="'+n+'" '+(n===challenge?'selected':'')+'>Desafio nível '+n+'</option>').join('')+'</select><small>Riscos e recompensas aumentam até o nível do seu castelo.</small></div>':'')+
      (action==='capital'?'<div class="strategy-panel"><label for="capitalPost">Posto</label><select id="capitalPost" onchange="changePost(this.value)">'+capitalPosts.map((n,i)=>'<option value="'+i+'" '+(i===post?'selected':'')+'>'+n+' · '+(postOwner(s.cup,i)<0?'livre':esc(royalName(postOwner(s.cup,i))))+'</option>').join('')+'</select><small>Cada torre soma '+Math.round(RULES.capital.pontosTorre*100)+'% do tempo ocupado à pontuação e dá +'+Math.round(RULES.capital.bonusTorre*100)+'% de ataque contra o Trono.</small></div>':'')+
      (tactical?'<div class="strategy-panel"><label for="marchFormation">Formação de combate</label><select id="marchFormation" onchange="changeFormation(this.value)">'+formations.map((f,i)=>'<option value="'+i+'" '+(i===formation?'selected':'')+'>'+esc(f.name)+'</option>').join('')+'</select><small id="formationDescription">'+formations[formation].desc+'</small></div>':'')+
      (joint
        ? '<small>10 soldados de infantaria aliados · reunião de ' +
          rallyDelay(s) +
          ' s antes da partida. Saque dividido conforme a participação e a carga.</small>'
        : '') +
      '<div class="march-presets">'+btn('Máximo','marchPreset(0)')+btn('Balancear','marchPreset(1)')+btn('Limpar','marchPreset(2)')+'</div>'+
      units
        .map((v, i) =>
          s.army[i]
            ? row(
                '<span>' + portrait(soldiers[i]) + v + ' / ' + s.army[i] + '</span>',
                '<input type="number" min="0" max="' +
                  s.army[i] +
                  '" value="' +
                  a[i] +
                  '" oninput="editMarch(this)" data-i="' +
                  i +
                  '">',
              )
            : '',
        )
        .join('') +
      '<div id="estimate"></div>' +
      (raid && protecaoPerdas(s).length
        ? '<div class="alert">'+(disputa?'Atacar':'Invadir')+' encerra: '+esc(protecaoPerdas(s).join(', '))+'. Outros reinos poderão saquear sua cidade.</div>'
        : '') +
      (sum(s.army)
        ? go(disputa?'Atacar o ponto':raid ? 'Confirmar invasão' : 'Enviar marcha', 'sendMarch()')
        : btn('Treinar tropas', 'army()'))+
      (action==='capital'&&s.levels[SALAO]>0&&s.region.clan>=0&&sum(s.army)?btn('Convocar aliados · parte em '+RULES.salao.preparoMin[0]+' min','sendCapitalRally()'):''),
  ],true,'dispatchUI')
  window.changePost=value=>{const n=Number(value);if([0,1,2].includes(n)){post=n;refresh()}}
  window.sendCapitalRally=async()=>{
    if(!sum(a)||sum(a)>marchSize(s))return toast('Escolha entre 1 e '+marchSize(s)+' soldados disponíveis.')
    await cmd('rallyStart',{p:capital.slice(),n:RULES.salao.preparoMin[0],a,formation,post})
  }
  window.marchPreset=mode=>{
    const limit=action==='scout'?1:marchSize(s)
    if(mode===2)a.fill(0)
    else if(mode===1){const total=sum(s.army),target=Math.min(limit,total);a=s.army.map(n=>total?Math.floor(n/total*target):0);let rest=target-sum(a);for(let i=0;i<4;i++){const n=Math.min(rest,s.army[i]-a[i]);a[i]+=n;rest-=n}}
    else {let rest=limit;a=s.army.map(n=>{const v=Math.min(rest,n);rest-=v;return v})}
    for(let i=0;i<4;i++){const el=$('input[data-i="'+i+'"]');if(el)el.value=a[i]}
    refresh()
  }
  window.changeFormation=value=>{const n=Number(value);if(!validFormation(n))return;formation=n;const el=$('#formationDescription');if(el)el.textContent=formations[n].desc;refresh()}
  window.changeChallenge=value=>{const n=Number(value);if(challengeValid(s,p,n)){challenge=n;refresh()}}
  window.changeMarchOfficer = (value) => {if(!available.includes(value))return;officer=value;const img=$('.march-commander');if(img)img.src=textures.get(officerArt[officers.indexOf(officer)]).src;const nome=$('.expedition-head b');if(nome)nome.textContent=officer;refresh()}
  window.editMarch = (input) => {
    const e={target:input}
    if (e.target.dataset.i != null) {
      a[+e.target.dataset.i] = Math.max(
        0,
        Math.min(s.army[+e.target.dataset.i], Math.floor(Number(e.target.value)||0)),
      )
      e.target.value = a[+e.target.dataset.i]
      refresh()
    }
  }
  window.sendMarch = async () => {
    if (!officers.includes(officer)||s.jobs.some(j=>j.q===officer)||a.some((n,i)=>!Number.isSafeInteger(n)||n>s.army[i])||!sum(a) || sum(a) > (action==='scout'?1:marchSize(s)))
      return toast(action==='scout'?'Envie exatamente um batedor.':'Escolha entre 1 e '+marchSize(s)+' soldados disponíveis.')
    if (raid && !await protecaoConfirmar(disputa?'Atacar o ponto de '+lordOf(ocupante.b):'Invadir '+lord(p,s))) return
    await cmd('march', { a, p, action, officer, confirm: raid,formation,challenge,...(action==='capital'?{post}:{}) })
    if (!panel && raid && !disputa) overview(p)
  }
  refresh()
}
function ranks(mode = 'poder') {
  // Atalhos antigos passavam um número.
  if(typeof mode==='number')mode=['poder','vitorias','fortes','nivel'][mode]||'poder'
  const info=RANKINGS.find(r=>r.id===mode),aliancas=mode==='aliancas'
  show(() => {
    const picker='<div class="strategy-panel"><label for="rankMode">Classificar por</label><select id="rankMode" onchange="prev();ranks(this.value)">'+
      [...RANKINGS,{id:'aliancas',nome:'Alianças'}].map(r=>'<option value="'+r.id+'" '+(r.id===mode?'selected':'')+'>'+r.nome+'</option>').join('')+'</select><small>'+
      (aliancas?'Soma do poder dos membros.':info.desc)+'</small></div>'
    const rows=aliancas
      ?allianceRanking(s,power).map((a,j)=>'<div class="court-rank"><b>'+(j+1)+'</b><span>'+esc(a.name)+' ['+esc(a.tag)+'] · '+a.members+' membros</span><strong>'+a.power.toLocaleString('pt-BR')+'</strong></div>').join('')
      :rankTable(s,mode).map(({b,value},j)=>btn('<span class="rank-position">'+(j+1)+'</span>'+avatarHtml(avatarDe(b),'governor-thumb')+brasaoImg(brasaoDe(s,b),'rank-brasao',72,true)+'<span class="list-text"><span class="list-title">'+esc(lordOf(b))+'</span><small>'+esc(b.region.clan<0?'Independente':allianceName(s,b.region.clan))+' · Nv. '+lordLevel(b)+' · Castelo '+b.levels[0]+'</small></span><b class="rank-score">'+(b.aprox&&Object.hasOwn(b.aprox,mode)?'~ ':'')+value.toLocaleString('pt-BR')+'</b>','target(['+b.base+'])','menu-list ranking-entry')).join('')
    return ['Classificação',picker+(aliancas?'':'<small>Toque em uma cidade para abrir as ações.</small>')+rows]
  },true,'ranks')
}

function officersUI() {
  show(() => [
    'Comandantes',
    officers.map((v,i)=>{
      const r=s.region,l=r.talents[i],busy=s.jobs.some(j=>j.q===v),art=officerArt[i],limit=talentLimit(s),goal=talentXP(l+1)
      return '<section class="officer-card"><div class="officer-top">'+portrait(art,'officer-art')+'<div><strong>'+esc(v)+'</strong><small>'+esc(specialty[i])+' · '+(busy?'Em marcha':'Na cidade')+'</small><b class="officer-level">Talento '+l+' / '+TALENT_MAX+'</b></div></div>'+
        '<p class="officer-bonus">+'+(skill(s,i)*(i===1?300:100)).toFixed(1)+'% '+['de ataque na expedição','de carga na expedição','de defesa enquanto estiver na cidade'][i]+'</p>'+
        '<div class="cost-top"><span>Experiência</span><b>'+r.xp[i]+' XP'+(l===TALENT_MAX?' · Máximo':'')+'</b></div>'+
        '<progress max="'+(l===TALENT_MAX?1:goal)+'" value="'+(l===TALENT_MAX?1:Math.min(goal,r.xp[i]))+'"></progress>'+
        (l===TALENT_MAX?'':l>=limit?'<small>Melhore o castelo para desbloquear novos talentos.</small>':r.xp[i]>=goal?go('Aprimorar talento',"cmd('talent',{i:"+i+'})'):'<small>Próximo talento com '+goal+' XP</small>')+
        btn('Equipamentos do governante','buildingUI(FERRARIA)')+'</section>'
    }).join('')
  ],true,'officersUI')
}
// Os dois lados do relatório pelo brasão: o seu e o de quem estava do outro lado, quando era um reino.
function relatorioPartes(m,defendendo){
  const outro=town(s,m.p),lado=(b,nome,papel)=>'<div>'+(b?brasaoImg(brasaoDe(s,b),'',96,true):portrait('map_bandit',''))+'<b>'+esc(nome)+'</b><small>'+papel+'</small></div>'
  if(!m.battle&&!m.guard)return ''
  const rival=outro&&outro!==s?outro:null
  return '<div class="rl-partes">'+lado(s,reinoNome(s),defendendo?'Defesa':'Ataque')+'<i>×</i>'+lado(rival,rival?(m.who||lord(m.p,s)):tile(m.p).name,defendendo?'Ataque':'Defesa')+'</div>'
}
function combatInfo(m) {
  if (m.alvo) return cacaRelatorio(m)
  if (m.ponto) return pontoRelatorio(m)
  if (m.sighted) return ['Espião avistado', menuBanner(avatarDe(m.p), (m.who||lord(m.p,s)), 'Coordenadas · ' + m.p) + '<small>' + clock(m.t) + '</small><p>Sua Torre de vigia percebeu um batedor deste reino. Um ataque pode vir em seguida.</p>']
  let side = m.defending,
    scout = m.action === 'scout',
    b = m.battle
  return [
    m.title,
    relatorioPartes(m,side)+menuBanner(side?avatarDe(m.p):marchArt(m),side?'Invasor · '+(m.who||lord(m.p,s)):esc(m.q)+' · '+tile(m.p).name,'Coordenadas · '+m.p)+'<small>' +
      clock(m.t) +
      (side ? '' : m.kind === 'hold' ? (m.action==='rally'?' · Reunião até ':' · Defesa até ') + clock(m.end) : ' · De volta às ' + horaMarcada(m.end)) +
      '</small>' +
      '<p>' +
      (side ? 'Tropas de defesa' : 'Enviados') +
      ' · ' +
      fmt(m.original || m.a, units) +
      '</p>' +
      (m.guard && (b || scout)
        ? '<p>' + (side ? 'Invasores' : 'Defesa') + ' · ' + fmt(m.guard, units) + '</p>'
        : '') +
      (m.partner
        ? '<p>Aliado · ' + lord(m.partner,s) + ' · ' + m.assist + ' de 10 retornam aptos</p>'
        : '') +
      (m.fort != null
        ? '<p>Muro · ' +
          Number(m.fort) +
          (b ? ' → ' + (m.fort - m.damage) : '') +
          '<br>Armazém · ' +
          Number(m.protected) +
          ' protegidos por recurso</p>'
        : '') +
      (scout&&m.intel?'<div class="strategy-panel"><b>Inteligência militar</b><small>'+spyText(m.intel)+'</small><small>Castelo nível '+m.intel.castle+' · '+formations[m.intel.formation].name+'</small>'+(m.intel.perfil?'<small>Perfil: '+esc(m.intel.perfil)+'</small>':'')+(m.intel.traps===undefined?'':'<small>Armadilhas: '+Number(m.intel.traps)+'</small>')+'<small>Recursos expostos: '+fmt(m.intel.loot)+'</small></div>':'')+
      (b?leituraTatica(m):'')+
      (m.challenge?'<p>Desafio de campanha · nível '+m.challenge+'</p>':'')+
      (m.found?'<p>Encontrado no local · '+m.found.n+' × '+materialName(m.found.id)+'</p>':'')+
      (b?'<details class="battle-log"><summary>Formações, bônus e baixas por classe</summary>':'')+
      (b&&b.formation!==undefined?'<div class="strategy-panel"><small>Formação atacante: '+formations[b.formation].name+'</small><small>Formação defensora: '+formations[b.defenderFormation||0].name+'</small></div>':'')+
      (b&&b.trapped?'<p>Armadilhas acionadas: '+Number(b.trapped)+'</p>':'')+
      (b&&b.log?.length?'<details class="battle-log"><summary>Rodada a rodada</summary>'+b.log.map((r,n)=>'<small>Rodada '+(n+1)+': atacantes '+Number(r[0])+' · defensores '+Number(r[1])+'</small>').join('')+'</details>':'')+
      (b
        ? '<b>' +
          Number(b.rounds) +
          ' rodadas · Ataque +' +
          (b.bonus * 100).toFixed(1) +
          '%</b><small>Defesa +' +
          ((b.defense || 0) * 100).toFixed(1) +
          '% · Bônus do muro ' +
          Number(b.wall) +
          '</small><p>' +
          (b.win
            ? 'As tropas de defesa foram vencidas.'
            : !sum(b.left) && !sum(b.enemy)
              ? 'Empate por eliminação simultânea. A defesa manteve a posição.'
              : 'A defesa manteve a posição.') +
          '</p><p>Sobreviventes · ' +
          fmt(m.a, units) +
          '<br>Feridos · ' +
          fmt(m.wounds, units) +
          '<br>Mortos · ' +
          fmt(m.loss, units) +
          '</p></details>'
        : '') +
      '<hr><b>' +
      (side ? 'Recursos perdidos' : 'Sua carga') +
      ' · ' +
      fmt(m.loot || zero()) +
      '</b>' +
      (m.allyLoot ? '<small>Parte do aliado · ' + fmt(m.allyLoot) + '</small>' : '') +
      (side
        ? '<p>Uma trégua temporária foi concedida após a defesa.</p>'
        : sum(m.loot || zero())
          ? '<p>A carga chega inteira quando a tropa voltar.</p>'
          : '') +
      (!sum(s.army) && !sum(s.hurt) && !s.jobs.some((j) => j.p)
        ? go('Pedir ajuda no inventário', 'bag()')
        : go('Hospital', 'buildingUI(3)')) +
      btn('Ver local', 'center([' + m.p + '])'),
  ]
}
function royalName(i){
  return i<0?'Vago':i===0?(s.cityName||'Valedouro'):lordOf(governors(s)[i])
}
function appointRoyal(role){
  const el=$('#royalCandidate'+role)
  if(!el||el.value==='')return
  const target=governors(s)[Number(el.value)]
  if(target)cmd('royalAppoint',{i:role,p:target.base})
}
const cupLabels={
  ready:'Dispute o domínio da capital.',closed:'Disputa encerrada ou ainda não iniciada.',
  unregistered:'Inscrições encerradas para esta temporada.',busy:'Sua expedição imperial ainda está em andamento.',
  limit:'Você utilizou todas as expedições desta temporada.',cooldown:'Prepare a próxima investida.',
  ally:'Você já ocupa este posto.',reinforce:'Um aliado ocupa este posto: suas tropas reforçam a guarnição.',late:'O exército não chegará antes do encerramento.'
}
function cupBoard(){
  const c=s.cup,scores=c.entries.map(i=>({i,ms:cupScore(s,i)})).sort((a,b)=>b.ms-a.ms)
  const max=Math.max(1,...scores.map(o=>o.ms)),rank=scores.findIndex(o=>o.i===0)
  return '<h3>Classificação da disputa · '+scores.length+'</h3>'+
    (rank>=0?'<small>Você: '+(rank+1)+'º de '+scores.length+'</small>':'')+
    (scores.length?scores.map((o,i)=>'<div class="court-rank imperial-ranking"><b>'+(i+1)+'</b>'+avatarHtml(avatarDe(governors(s)[o.i]),'court-mini')+
      '<div><span>'+esc(royalName(o.i))+(o.i===0?' · Você':'')+(o.i===c.owner?' · No trono':'')+'</span><div class="imperial-bar"><i style="width:'+Math.round(o.ms/max*100)+'%"></i></div></div><strong>'+duration(o.ms)+'</strong></div>').join(''):'<p>Nenhum governador inscrito.</p>')
}
function imperialEvent(e){
  const who=esc(royalName(e.actor)),other=e.other>=0?esc(royalName(e.other)):'',torre=e.post?capitalPosts[e.post]:''
  const msg={dispatch:who+' enviou uma expedição.',occupy:who+' assumiu a '+(torre||'capital')+(other?' de '+other:'')+'.',
    defend:who+' defendeu a '+(torre||'capital')+' de '+other+'.',repel:who+' teve uma investida repelida por '+other+'.',
    withdraw:who+' retirou a tropas de defesa.',recall:who+' recolheu a expedição.',crown:who+' recebeu a coroa.'}
  return '<div class="imperial-event"><time>'+clock(e.t)+'</time><span>'+msg[e.type]+'</span></div>'
}
function imperialHistoryUI(){
  const h=s.imperialHistory
  return '<div class="royal-section"><h3>Histórico de Valedouro</h3><p>Resultados das últimas temporadas concluídas. A coroa permanece até uma nova conquista.</p></div>'+
    (h.length?h.map(r=>'<article class="royal-role"><div class="royal-role-main">'+(r.winner<0?portrait('item_royal','court-portrait'):avatarHtml(avatarDe(governors(s)[r.winner]),'court-portrait'))+
    '<div><small>Temporada '+(Math.floor((r.start-s.start)/cycle)+1)+' · '+new Date(r.start).toLocaleDateString('pt-BR')+'</small><strong>'+esc(r.winner<0?'Sem vencedor':royalName(r.winner))+'</strong><span>'+r.entries.length+' inscritos'+(r.winner>=0?' · '+duration(r.totals[r.winner])+' de domínio':'')+'</span></div></div>'+
    (r.entries.length?'<div class="imperial-history-ranks">'+r.entries.map(i=>({i,ms:r.totals[i]})).sort((a,b)=>b.ms-a.ms).slice(0,3).map((o,i)=>'<div class="imperial-event"><b>'+(i+1)+'º</b><span>'+esc(royalName(o.i))+'</span><strong>'+duration(o.ms)+'</strong></div>').join('')+'</div>':'')+'</article>').join(''):'<p class="royal-section">Os primeiros registros surgirão quando a guerra do trono terminar.</p>')
}
function capitalUI(initialTab='court') {
  selected=capital
  let tab=initialTab
  window.capitalTab=t=>{tab=t;render();aside.scrollTop=0}
  show(()=>{
    const c=s.cup,elapsed=clockCapital(s),active=capitalWarOpen(s),
      registered=c.entries.includes(0),used=cupAttempts(c,0),
      end=c.start+(c.done?cycle:active?finalBell:registration),king=s.court.holders[0]
    const hero='<div class="capital-hero" id="capitalPanel">'+portrait('imperial_capital','capital-art')+
      '<div class="capital-hero-copy"><span>CAPITAL IMPERIAL · '+capital.join(', ')+'</span><strong>'+
      (king<0?'Trono de Valedouro':esc(royalName(king)))+'</strong><small>'+
      (king<0?'Aguardando a primeira coroação':'Rei do reino')+'</small><small class="capital-shield-state '+(active?'war':'protected')+'">'+(active?'⚔ Campo aberto à guerra do trono':'◈ Campo protetor ativo')+'</small></div></div>'+
      '<div class="capital-status"><div><small>Temporada '+(Math.floor((c.start-s.start)/cycle)+1)+' · '+(c.done?'Nova temporada':active?'Guerra do trono':'Inscrições abertas')+
      '</small><b data-clock="'+end+'">'+secs(end-s.t)+'</b></div>'+
      btn('Localizar no mapa','focusCapital()')+'</div>'+
      '<div class="invTabs">'+btn('Conselho real',"capitalTab('court')",'invTab '+(tab==='court'?'active':''))+
      btn('Guerra do trono',"capitalTab('war')",'invTab '+(tab==='war'?'active':''))+
      btn('Histórico',"capitalTab('history')",'invTab '+(tab==='history'?'active':''))+'</div>'
    if(tab==='history')return ['Capital Imperial',hero+imperialHistoryUI()]
    if(tab==='war'){
      const status=[0,1,2].map(n=>cupStatus(s,s,0,n)).find(v=>v==='ready'||v==='reinforce')||cupStatus(s,s),j=s.jobs.find(j=>(j.action==='capital'||j.capital)&&j.p),
        guarda=j?.kind==='hold'&&j.action==='capital'
      let action=c.done?(c.winner===0?'<p>Prêmio entregue ao armazém e ao inventário.</p>':''):
        active?(j?.capital&&j.action==='rally'?'<p>Ataque conjunto em preparo · parte em <b data-clock="'+j.end+'">'+duration(j.end-s.t)+'</b></p>'+(j.rallyHost?btn('Cancelar reunião',"cmd('rallyCancel')",'danger'):btn('Retirar minha tropa',"cmd('rallyLeave')",'danger')):
          guarda?go('Retirar tropas de defesa',"pedirCmd('Retirar as tropas da capital?','O tempo já conquistado é preservado.','Retirar','capitalWithdraw')"):
          j?.kind==='out'?'<p>Expedição a caminho · <b data-clock="'+j.end+'">'+duration(j.end-s.t)+'</b></p>'+btn('Recolher expedição',"pedirCmd('Recolher a expedição?','A tentativa será consumida.','Recolher','recall',{i:"+j.id+"})"):
          j?.kind==='back'?'<p>Expedição retornando · <b data-clock="'+j.end+'">'+duration(j.end-s.t)+'</b></p>':
          status==='ready'?go('Disputar capital',"dispatchUI('capital',capital)"):status==='reinforce'?go('Reforçar a capital',"dispatchUI('capital',capital)"):
          status==='cooldown'?'<p>'+cupLabels.cooldown+' <b data-clock="'+(c.lastDispatch[0]+capitalCooldown)+'">'+duration(c.lastDispatch[0]+capitalCooldown-s.t)+'</b></p>':
          '<p>'+cupLabels[status]+'</p>'):
        registered?'<p>Inscrição confirmada. Aguarde o início da disputa.</p>':go('Inscrever cidade',"cmd('signup')")
      const phases=['Inscrição','Disputa','Descanso'],phase=c.done?2:active?1:0
      const stage='<div class="imperial-phases">'+phases.map((v,i)=>'<div class="'+(phase===i?'active':phase>i?'past':'')+'"><i></i><small>'+v+'</small></div>').join('')+'</div>'
      return ['Capital Imperial',hero+stage+'<div class="royal-section"><h3>'+(c.done?'Vencedor':'Ocupante atual')+'</h3><strong>'+
        esc(royalName(c.done?c.winner:c.owner))+'</strong><div class="imperial-metrics"><div><small>Suas expedições</small><b>'+used+' / '+capitalAttempts+'</b></div><div><small>Seu domínio</small><b data-cup-time>'+duration(cupScore(s,0))+'</b></div></div>'+
        [1,2].map(n=>'<div class="imperial-event"><b>'+capitalPosts[n]+'</b><span>'+(postOwner(c,n)<0?'Livre':esc(royalName(postOwner(c,n))))+'</span></div>').join('')+
        (championFatigue(s,0)<1?'<small>Coroas seguidas: seus pontos desta temporada valem '+Math.round(championFatigue(s,0)*100)+'%.</small>':'')+action+
        '<p>Vence quem acumular mais pontos de domínio. O trono vale o tempo cheio e cada torre '+Math.round(RULES.capital.pontosTorre*100)+'%. Aliados reforçam a guarnição e dividem as perdas. Até '+capitalAttempts+' expedições por temporada, com '+duration(capitalCooldown)+' entre partidas e retorno obrigatório. Aliados não se atacam. Empate: inscrição mais antiga.</p><small>Prêmio · '+fmt(prize)+' e 2 aceleradores</small></div>'+
        '<div data-cup-board>'+cupBoard()+'</div><h3>Acontecimentos recentes</h3>'+
        (c.events.length?c.events.slice(-8).reverse().map(imperialEvent).join(''):'<p>Nenhum acontecimento nesta temporada.</p>')]
    }
    const roles=royalRoles.map((role,i)=>{
      const id=s.court.holders[i],me=id===0,choices=king<0?[]:courtCandidates(s).filter(n=>s.court.holders.indexOf(n)!==1||king===0)
      const control=royalCanAppoint(s,0,i)?'<div class="royal-controls"><select aria-label="Candidato para '+esc(role.name)+'" id="royalCandidate'+i+'"><option value="">Selecionar candidato</option>'+
        choices.map(n=>'<option value="'+n+'">'+esc(royalName(n))+' · '+s.court.influence[n].toLocaleString('pt-BR')+'</option>').join('')+'</select>'+
        btn('Nomear','appointRoyal('+i+')')+(id>=0?btn('Liberar',"cmd('royalAppoint',{i:"+i+",n:-1})"):'')+'</div>':''
      return '<article class="royal-role '+(i===0?'royal-sovereign':'')+'"><div class="royal-role-main">'+
        (id>=0?avatarHtml(avatarDe(governors(s)[id]),'court-portrait'):portrait('item_royal','court-portrait'))+
        '<div><small>'+esc(role.name)+'</small><strong>'+esc(royalName(id))+(me?' · Você':'')+'</strong><span>'+esc(role.bonus)+'</span></div></div>'+control+'</article>'
    }).join('')
    const ranking=king<0?governors(s).map((b,i)=>({i,pts:royalInfluence(b)})).sort((a,b)=>b.pts-a.pts||a.i-b.i):courtRank(s).map(i=>({i,pts:s.court.influence[i]}))
    return ['Capital Imperial',hero+'<div class="royal-section"><h3>Conselho real</h3><p>'+
      (king<0?'O campeão da capital será coroado. Os seis governadores mais influentes receberão automaticamente um cargo.':active?'Bônus e nomeações suspensos durante a guerra do trono.':'Os cargos duram até a próxima coroação. O rei pode nomear o ministro de viagens e os demais ministros; o ministro de viagens pode nomear os outros ministros.')+
      '</p>'+(s.royalRole>=0?'<b>Seu cargo: '+royalRoles[s.royalRole].name+'</b>':'')+'</div>'+roles+
      '<h3>'+(king<0?'Influência atual':'Influência na coroação')+'</h3><small>Poder + 100 por vitória + 250 por forte + 2 por segundo de domínio. Nomeações entre os 8 candidatos de maior influência, excluindo o rei.</small>'+
      ranking.slice(0,9).map((o,i)=>'<div class="court-rank"><b>'+(i+1)+'</b>'+avatarHtml(avatarDe(governors(s)[o.i]),'court-mini')+'<span>'+esc(royalName(o.i))+'</span><strong>'+o.pts.toLocaleString('pt-BR')+'</strong></div>').join('')]
  },true,'capitalUI')
}

const FORMACAO_ARTE=['formacao_equilibrada','formacao_escudos','formacao_investida','formacao_cerco','arqueiro']
function strategyUI(){
  show(()=>['Formações e campanhas',
    menuBanner('hero_lia','Conselho de guerra','Treine, organize e comande suas tropas')+
    '<div class="strategy-panel"><div class="strategy-stat"><div><small>Vitórias de desafio</small><b>'+s.strategy.victories+'</b></div><div><small>Maior nível vencido</small><b>'+s.strategy.best+'</b></div></div>'+ 
    '<small>Bônus de campanha hoje: '+s.strategy.campaignRewards+' / 8</small><small>'+(s.levels[0]>=5?'Encontre acampamentos de desafio do nível 5 ao '+s.levels[0]+'.':'Desafios militares são liberados no castelo nível 5.')+'</small>'+go('Encontrar acampamentos próximos','campaignFinder()')+'</div>'+
    '<h3>Formação de defesa da cidade</h3><div class="formation-list">'+formations.map((f,i)=>'<button onclick="cmd(\'formation\',{i:'+i+'})" class="formation-option '+(s.strategy.formation===i?'chosen':'')+'">'+portrait(FORMACAO_ARTE[i],'formation-art')+'<span><b>'+esc(f.name)+'</b><small>'+esc(f.desc)+'</small><small>'+(s.strategy.formation===i?(activeFormation(s.army,i)===i?'Selecionada · ativa':'Selecionada · composição insuficiente'):'Selecionar')+'</small></span></button>').join('')+'</div>'+
    '<small>Se a composição exigida não estiver presente no início do combate, a formação equilibrada é aplicada. A formação da marcha é escolhida separadamente.</small>'+
    btn('Treinar tropas','army()')],true,'strategyUI')
}
function campaignFinder(){
  show(()=>{
    const [u,v]=s.base,targets=[]
    for(let x=Math.max(0,u-14);x<=Math.min(size-1,u+14);x++)for(let y=Math.max(0,v-14);y<=Math.min(size-1,v+14);y++){
      const p=[x,y],t=tile(p)
      if(t.k===4&&!same(p,first)&&!(s.used[p]>s.t))targets.push({p,l:t.l,d:distance(p,s.base)})
    }
    targets.sort((a,b)=>a.d-b.d||b.l-a.l)
    return ['Acampamentos do reino',menuBanner('hero_lia','Expedições próximas','Alvos disponíveis até 14 coordenadas de cada lado da cidade')+
      (targets.length?targets.slice(0,12).map(o=>'<article class="campaign-target">'+portrait(worldArt(4,o.l),'store-art')+'<div><b>Acampamento nível '+o.l+'</b><small>'+o.p.join(' · ')+' · '+o.d.toFixed(1)+' de distância</small><small>'+(challengeMax(s,o.p)?'Desafio até nível '+challengeMax(s,o.p):'Combate normal')+'</small></div>'+btn('Preparar',"dispatchUI('attack',["+o.p+"])")+'</article>').join(''):'<p>Nenhum acampamento disponível nas proximidades.</p>')+
      btn('Ver mapa do reino','center(s.base);closeAll()')]
  },true,'campaignFinder')
}

// Usa os dados registrados no choque. Nunca reconstitui bônus antigos pelo estado atual.
function leituraTatica(m){
  const b=m.battle
  if(!b||!m.a||!m.original)return ''
  const lado=!!m.defending,f=lado?b.defenderFormation:b.formation
  const nossa=m.original,rival=m.guard||zero(),total=sum(nossa)
  if(!total)return ''
  const partes=[sum(m.a),sum(m.wounds||zero()),sum(m.loss||zero())]
  const barra=partes.reduce((a,n)=>a+n,0)===total?'<div class="bt-barra">'+partes.map(n=>'<i style="width:'+100*n/total+'%"></i>').join('')+'</div><div class="bt-dados">'+partes.map((n,i)=>'<span>'+['Aptos','Feridos','Mortos'][i]+'<b>'+numero(n)+'</b></span>').join('')+'</div>':''
  const fatos=[]
  if(f)fatos.push(formations[f].name+' em ação.')
  else if(!lado&&m.formation)fatos.push('A tropa saiu sem a proporção exigida e lutou em formação equilibrada.')
  if(b.wall>0&&nossa[3]===0&&!lado)fatos.push('Sem máquinas de cerco, todas as suas tropas enfrentaram a proteção do muro.')
  if(b.trapped)fatos.push('A muralha usou '+numero(b.trapped)+' armadilhas, contando as desarmadas.')
  const maior=a=>a.indexOf(Math.max(...a)),k=maior(nossa),r=maior(rival)
  if(sum(rival)&&nossa[k]>=total*.5&&rival[r]>=sum(rival)*.5){
    if(COMBATE.contra[k]===r)fatos.push(units[k]+' tiveram vantagem contra '+units[r].toLowerCase()+'.')
    if(COMBATE.contra[r]===k)fatos.push(units[r]+' do adversário tiveram vantagem contra '+units[k].toLowerCase()+'.')
  }
  if(!fatos.length&&sum(rival))fatos.push('Força inicial em campo · '+numero(total)+' contra '+numero(sum(rival))+'.')
  return '<section class="bt-leitura"><strong>'+numero(total)+(lado?' na defesa':' enviados')+'</strong>'+barra+fatos.map(x=>'<small>'+esc(x)+'</small>').join('')+'</section>'
}

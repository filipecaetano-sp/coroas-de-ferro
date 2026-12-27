const $ = (q) => document.querySelector(q),
  gateway = window.testServer ? new RemoteGateway() : new LocalGateway(),
  aside = $('aside'),
  shade = $('#shade')
let stack = [],
  panel,
  fold = false,
  lastHud = '',
  timer,
  ac,
  music,
  selected,
  points = new Map(),
  drag = false,
  down
const icon = i => portrait(hudIcons[i]||'crest_neutral','ui-icon'),
  btn = (name, op, css = '') => '<button class="' + css + '" onclick="' + op + '">' + name + '</button>',
  go = (name, op) => btn(name, op, 'go'),
  row = (...a) => '<div class="row">' + a.join('') + '</div>',
  secs = (ms) => duration(ms),
  fmt = (a, labels = goods) =>
    a
      .map((v, k) => (v ? v.toLocaleString('pt-BR') + ' ' + labels[k].toLowerCase() : ''))
      .filter(Boolean)
      .join(' · ') || 'Nenhum',
  esc = (v) =>
    String(v)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;'),
  clock = (t) => new Date(t).toLocaleTimeString('pt-BR')
function toast(msg) {
  $('#notice').textContent = msg
  if (motionOn())
    $('#notice').animate(
      [
        { opacity: 0, translate: '0 7px' },
        { opacity: 1, translate: '0 0' },
      ],
      { duration: 180, easing: 'ease-out' },
    )
  clearTimeout(timer)
  timer = setTimeout(() => ($('#notice').textContent = ''), 3100)
}
document.addEventListener('pointerdown', () => {
  if (ac) {if(ac.state==='suspended')ac.resume().catch(()=>{});return}
  try{ac=new AudioContext()}catch{return}
  let k = 0
  setInterval(() => {
    if (!audioVolume('music') || document.hidden || window.introAtiva) return
    let a = ac.createGain(),
      o = ac.createOscillator()
    o.frequency.value = [147, 220, 294, 349, 330, 220, 196, 165][k++ % 8]
    o.connect(a).connect(ac.destination)
    a.gain.value = Math.max(.001,.055*audioVolume('music'))
    a.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 1.8)
    o.start()
    o.stop(ac.currentTime + 1.9)
  }, 730)
})
let menuReturnFocus=null
const modalBackground=()=>document.querySelectorAll('header,footer,#tasks,#region,canvas,#placementBar')
function modalState(open){
  document.body.classList.toggle('menu-open',open)
  for(const el of modalBackground())el.inert=open
}
function show(fn, keep = true) {
  $('#notice').textContent = ''
  const wasOpen=!!panel
  if (!wasOpen) menuReturnFocus=document.activeElement
  if (panel && keep) stack.push(panel)
  panel=fn
  if(!wasOpen)tocar('abrir')
  aside.oninput=null
  abrePainel()
  modalState(true)
  render()
  aside.scrollTop=0
  animateMenu(wasOpen)
  aside.focus({preventScroll:true})
}
// Faixas que rolam de lado (abas, espécies) guardam o lugar entre um redesenho e outro; opção nova vem para a vista.
function faixasRoladas(antes){
  const l=[...aside.querySelectorAll('[data-rola]')].map(e=>({e,k:e.dataset.rola,x:e.scrollLeft,n:[...e.children].findIndex(b=>b.classList.contains('ativa'))}))
  if(antes)for(const f of l){
    const a=antes.find(a=>a.k===f.k);if(a)f.e.scrollLeft=a.x
    const b=(!a||a.n!==f.n)&&f.e.children[f.n];if(b)f.e.scrollLeft=b.offsetLeft-f.e.offsetLeft-(f.e.clientWidth-b.offsetWidth)/2
  }
  return l
}
function render() {
  if (!panel) return
  let [title, html] = panel()
  const [tone,emblem]=menuTheme(title,html)
  aside.dataset.tone=tone
  const land=textures.get('Vale')
  if(land)aside.style.setProperty('--landscape','url("'+land.src+'")')
  const faixas=faixasRoladas()
  aside.innerHTML =
    '<h2>' +
    (stack.length ? '<button class="back-control" aria-label="Voltar" onclick="prev()">‹</button>' : '') +
    (emblem&&textures.has(emblem)?'<span class="menu-emblem" aria-hidden="true">'+portrait(emblem,'')+'</span>':'') +
    '<span class="menu-heading"><span id="menuTitle" class="menu-title">' +
    esc(title) +
    '</span></span><button aria-label="Fechar" onclick="closeAll()">×</button></h2>' +
    html
  faixasRoladas(faixas)
  decorateVisualMenus()
  orientaPainel(title)
  if($('#estimate')&&window.refreshMarch)window.refreshMarch()
  for(const b of aside.querySelectorAll('.catalog-filters button,.invTabs .invTab'))b.setAttribute('aria-pressed',String(b.classList.contains('active')))
}
// Redesenho que não veio do jogador (estado novo, resposta do servidor): com o dedo no painel, espera soltar. Trocar o botão
// entre encostar e soltar fazia o toque se perder.
let dedoNoPainel=0,renderPendente=false
function renderSuave(){if(dedoNoPainel&&performance.now()-dedoNoPainel<3000)renderPendente=true;else render()}
function soltaPainel(){if(dedoNoPainel)setTimeout(()=>{dedoNoPainel=0;if(renderPendente){renderPendente=false;render()}},50)}
aside.addEventListener('pointerdown',()=>{dedoNoPainel=performance.now()},true)
for(const e of ['pointerup','pointercancel','blur'])window.addEventListener(e,soltaPainel,true)
function prev() {
  if (!stack.length) return closeAll()
  show(stack.pop(), false)
}
function closeAll() {
  if(panel)tocar('fechar')
  fechaPainel()
  modalState(false)
  panel=null
  if(!placement)chosenLot=null
  stack=[]
  aside.oninput=null
  if(menuReturnFocus?.isConnected)menuReturnFocus.focus({preventScroll:true})
  menuReturnFocus=null
}
syncMenuMotion()
document.addEventListener('keydown',e=>{
  if(e.key!=='Tab'||!panel)return
  const nodes=[...aside.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),[tabindex="0"]')].filter(el=>el.getClientRects().length)
  if(!nodes.length){e.preventDefault();aside.focus();return}
  if(!aside.contains(document.activeElement)||document.activeElement===aside||(e.shiftKey?document.activeElement===nodes[0]:document.activeElement===nodes.at(-1))){
    e.preventDefault();nodes[e.shiftKey?nodes.length-1:0].focus()
  }
})
shade.onclick = (e) => {
  if (e.target === shade) closeAll()
}
window.backGame = () => {
  if (placement) {
    cancelPlacement()
    return true
  }
  if (panel) prev()
  else if (world) switchMap(0)
  else return false
  return true
}
onkeydown = (e) => {
  if (e.key === 'Escape') backGame()
}
// Vale VIP e correio: o mesmo código de erro, dito no contexto da tela.
const errosTela={
  vip:{REQUIREMENT:'A presença de hoje já foi registrada.',ITEM_LIMIT:'Sua mochila está no limite de um dos itens. Use alguns e tente de novo.',INVALID:'Não foi possível registrar a presença.'},
  caca:{REQUIREMENT:'Esta recompensa ainda não está pronta.',LIMIT:'Limite desta troca atingido nesta semana.',ITEM_EMPTY:'Faltam troféus para esta troca.',ITEM_LIMIT:'Sua mochila está no limite de um dos itens. Use alguns e tente de novo.',EMPTY:'Nenhuma recompensa pronta.'},
  post:{REQUIREMENT:'Colete o presente antes de apagar esta mensagem.',EMPTY:'Não há nada aqui para esta ação.',ITEM_LIMIT:'Sua mochila está no limite de um dos itens. O presente continua guardado no correio.',INVALID:'Esta mensagem não está mais disponível.'}
}
const errors = {
  REUSED_ID: 'Este pedido já foi processado. Atualize a tela e tente novamente.',
  SAVE: 'Não foi possível validar ou salvar a partida. Nenhuma alteração foi confirmada.',
  EXPIRED: 'O pedido expirou ou já foi encerrado.',
  TREATY: 'Pacto ativo ou invasão em andamento.',
  OFFER_EXPIRED: 'Esta proposta não está mais disponível.',
  PACT_REFUSED: 'Este reino recusou o pacto. Nada foi gasto.',
  CUP: 'A disputa está indisponível ou a marcha chegaria tarde demais.',
  IMPERIAL_SHIELD:'Campo protetor imperial: somente expedições autorizadas para a capital durante a guerra do trono.',
  PROTECTED: 'Destino protegido.',
  ALLIED: 'Reino aliado: vocês não disputam pontos.',
  NEWCOMER: 'Proteção de iniciante: cidade abaixo do castelo 8 que não atacou ninguém nas últimas 24 h.',
  NO_ALLY: 'Nenhum aliado disponível no momento.',
  SHIELD: 'Confirme a perda da proteção da cidade.',
  STALE_VERSION: 'A cidade mudou. Confira e tente novamente.',
  DESVIO: 'Esta marcha não pode ir para esse destino.',
  QUEUE_BUSY: 'Fila ocupada. Aguarde ou use um acelerador.',
  AGENDA_CHEIA: 'A agenda de obras está cheia.',
  ASSIST_FULL: 'A Embaixada do aliado não comporta mais reforços.',
  INSUFFICIENT_RESOURCES: 'Recursos insuficientes. Use a reserva do inventário.',
  EMPTY: 'Nada para recolher ou armazém cheio.',
  PARCEL: 'Área ocupada ou fora do terreno disponível.',
  REQUIREMENT: 'Complete os requisitos.',
  DEMOLITION_CONFIRM:'Confirme a demolição.',
  DEMOLITION_BLOCKED:'A demolição não é permitida agora. Confira os requisitos.',
  INVALID: 'Ação indisponível.',
  SEM_ALVO:'A criatura já não está aqui. O vigor não foi gasto.',
  NIVEL_ALTO:'Nível alto demais para o seu castelo.',
  VIGOR:'Vigor insuficiente. Espere ou beba uma poção.',
  VIGOR_FULL:'Seu vigor já está cheio.',VIGOR_REVIEW:'O vigor mudou. Confira a recuperação novamente.',
  VIGOR_LIMIT:'A barra de vigor não comporta esta poção agora.',
  FORBIDDEN:'Acesso administrativo bloqueado.',
  ROYAL:'Nomeação indisponível: confirme o cargo, a elegibilidade e a fase do torneio.',
  ARMY_CAPACITY:'Limite total de tropas atingido. Melhore o castelo, edifícios militares ou a Praça de Reunião.',
  TERRITORY_CAPACITY:'Limite de territórios atingido. Melhore o castelo e a embaixada.',
  ITEM_EMPTY:'Itens insuficientes.',
  ITEM_LIMIT:'Limite de armazenamento do item atingido.',
  ITEM_TARGET:'O item não pode ser usado neste destino.',
  MARCHES:'Recolha todas as marchas, reforços e caravanas antes de mudar a cidade.',
  COOLDOWN:'Espere 30 minutos entre duas mudanças de cidade.',
  TERRAIN:'Escolha um terreno livre: sem rio, recurso, forte ou distrito imperial.',
  OCCUPIED:'Este local já está ocupado.',
  TERRITORY:'Este local está no território de um forte inimigo.',
  NOT_ALLY:'Só funciona com aliados: entre em uma aliança ou escolha um local perto de um aliado.',
  NAME:'Esse nome não pode ser usado. Confira o tamanho e os caracteres.',
  CONTRAST:'As duas cores do brasão são parecidas demais. Escolha um tom mais claro ou mais escuro.',
  LOCKED_ITEM:'Esse item ainda não foi conquistado.',
  SOCIAL:'A descrição pública exige informar 13 anos ou mais.',
  NO_COINS:'Moedas Reais insuficientes. Nada foi gasto.',
  PRICE:'O preço mudou desde que a tela abriu. Confira e tente de novo: nada foi gasto.',
  OWNED:'Você já tem este item.',
  SHOP_LIMIT:'O limite de compras deste produto foi alcançado.',
  WALLET_ENV:'Esta carteira é de outro ambiente e não aceita esta operação.',
  CLAIMED:'Esta recompensa já foi recebida ou ainda não foi conquistada.',
  AGE:'Compras em dinheiro não são oferecidas a menores de 13 anos.',
  STORE_LIMIT:'Créditos, estoque diário ou requisito de nível insuficientes.',
}
let confirmedAt = 0
let sending = false
// O que o jogador estava vendo ao decidir. Se só a versão mudou (evento alheio), o toque continua válido.
const decisionKey = () => JSON.stringify([s.levels, s.tech, s.tier, s.branch, s.jobs.map(j => j.id), s.region.clan, s.army, s.hurt, s.traps, s.inventory, s.agenda, s.estates.treaty, s.strategy.donations, s.reward, s.dailyStep, s.base])
const newCommandId = () => typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), v => v.toString(16).padStart(2, '0')).join('')
async function sendCommand(type, payload) {
  // Um único identificador por toque; o reenvio usa o mesmo com sufixo, então nunca há um terceiro efeito.
  const id = newCommandId()
  const send = async (commandId = id) => (await gateway.enviarComando({ commandId, worldId: 'vale-01', expectedVersion: s.v, type, payload })).r
  const seen = decisionKey()
  let r = await send()
  if (r.error === 'STALE_VERSION') {
    await gateway.obterEstado()
    if (decisionKey() === seen) r = await send(id + ':2')
  }
  return r
}
async function cmd(type, payload = {}) {
  if (sending || (window.testServer && !gateway.ready)) return
  // Ataque conjunto também encerra a proteção: a regra exige a confirmação e a pergunta diz o que se perde.
  if ((type==='rallyStart'&&!same(payload.p,capital)&&!chefeEm(s,payload.p)||type==='rallyJoin'&&!(r=>r?.capital||r?.alvo)(rallyOf(town(s,payload.p)||{jobs:[]}))) && !payload.confirm && protecaoPerdas(s).length) {
    if(!await protecaoConfirmar('Participar de um ataque conjunto'))return false
    payload={...payload,confirm:true}
  }
  sending = true
  try {
    const antes=s,r = await sendCommand(type, payload)
    medirComando(type,payload,r.error)
    if (r.error) {
      if (panel && !$('#estimate')) render()
      fxRecusa()
      toast((errosTela[type]||{})[r.error] || errors[r.error] || 'Não foi possível concluir esta ação. Tente novamente.')
      return false
    }
    somOrdem(type,payload,antes)
    if ((['agenda','agendaCancelar','troca','fav','reward','pending','useItem','perfil','goal','aid','dailyItem','claimDaily','claimWeekly','claimLord','royalAppoint','capitalWithdraw','signup','admin','give','help','allianceBuy','formation','offer','send','rallyStart','rallyJoin','rallyCancel','rallyLeave','contract','wish','wishPaid','allyCreate','allyRequest','allyWithdraw','allyLeave','allyAccept','allyReject','allyInvite','allyAnswer','allyKick','allyRole','allyTransfer','allyOpen','allyDiplomacy','story','join','forge','equip','unequip','enhance','salvage','combine','vip','post'].includes(type)||type==='recall'&&$('#capitalPanel')) && panel) render()
    else if(panel||!['finish','vip','post','story','perfil'].includes(type)) closeAll()
    if (type === 'tax' || type === 'pact' || type === 'supply' || type === 'fortify')
      toast(
        {
          tax: 'Renda recebida',
          pact: 'Pacto firmado',
          supply: 'Ajuda entregue · +1 acelerador',
          fortify: 'Fortaleza melhorada',
        }[type],
      )
    if(type==='dailyItem')toast('Presente diário recebido')
    if(type==='promote')toast('Tropas promovidas')
    if(type==='agenda')toast(agendaDe(s).length?'Obra agendada':'Obra iniciada')
    if(type==='agendaCancelar')toast('Pedido retirado da agenda')
    if(type==='troca')toast('Troca concluída · '+fmt(r.changes.at(-1).d))
    if(type==='specialize')toast('Especialização adotada')
    if(type==='allianceBuy')toast('Item adicionado ao inventário')
    if(type==='give')toast('Contribuição registrada · créditos recebidos')
    if(type==='claimDaily'||type==='claimWeekly'||type==='claimLord')toast('Recompensas adicionadas ao inventário')
    if (type === 'collect' || type === 'collectUnit') {
      toast('Recolhido · ' + fmt(r.changes[0].d))
      collectVisual(r.changes[0].d);fxRecolher(r.changes[0].d);somReceber({recursos:r.changes[0].d});vibrar(15)
    }
    return true
  } catch {
    failure()
    return false
  } finally {
    sending = false
  }
}
function switchMap(k) {
  if (placementBusy) return
  if (placement) cancelPlacement()
  if(world!==k)passagem(k)
  stopCamera()
  world = k
  if(typeof closeRing==='function')closeRing()
  lastHud = ''
  closeAll()
  hud()
}
function focusCapital(){const [x,y]=project(capital),sh=imperialShield;cams[1]=[x,y+sh.cy,Math.max(.10,Math.min(1.15,(W-26)/(sh.rx*2),(H-200)/(sh.ry*2)))];switchMap(1);saveCam()}
function realmFitZoom(){return Math.max(worldZoomMin,Math.min((W-28)/(size*160),Math.max(100,H-180)/(size*80)))}
function focusRealm(){const mid=(size-1)/2;cams[1]=[...project([mid,mid]),realmFitZoom()];switchMap(1);saveCam()}
// Botões de zoom: a câmera desliza até o novo tamanho; toques seguidos somam a partir do destino, não do meio do caminho.
function zoomStep(f){
  const c=cams[world],alvo=camGlide&&camGlide.mundo===world?camGlide.to:c,k=Math.max(world?realmFitZoom():cityFitZoom(),Math.min(world?worldZoomMax:CITY_ZOOM_MAX,alvo[2]*f))
  camDesliza([alvo[0],alvo[1],k],190,true)
}

function center(p) {
  if(tile(p).k===6)return focusCapital()
  cams[1] = [...project(p), 1]
  switchMap(1)
  saveCam()
}
function saveCam() {
  localStorage.parcelCamera = JSON.stringify(cams)
  localStorage.parcelCameraRevision=String(mapRevision)
  localStorage.cityCamera=String(CITY_CAMERA)
}
function jobName(j) {
  const estado=marchState(s,j)
  if(estado)return MARCH_STATES[estado]
  return {
    build: j.demolition?'Demolição · '+names[j.i]:names[j.i],
    tech: research[j.i],
    train: units[j.i],
    heal: 'Cura dos feridos',
    trap: 'Armadilhas',
    forge: 'Forja',
  }[j.kind]
}
function duration(ms) {
  let n = Math.max(0, Math.ceil(ms / 1000))
  return n >= 86400
    ? Math.floor(n / 86400) + ' d ' + Math.floor((n / 3600) % 24) + ' h'
    : n >= 3600
      ? Math.floor(n / 3600) + ' h ' + Math.floor((n / 60) % 60) + ' min'
      : n >= 60
        ? Math.floor(n / 60) + ' min ' + (n % 60) + ' s'
        : n + ' s'
}
// Situação dos lotes, em palavras: o que falta para erguer mais uma unidade de i.
function lotMessage(i){
  const r=lotRoom(s,i),prox=nextLotLevel(lotUse(i),s.levels[0]);if(r.cabe)return ''
  if(r.livres)return 'Os lotes livres estão reservados para '+r.reserva.map(t=>names[t]).join(' e ')+', que ainda não existe'+(r.reserva.length>1?'m':'')+' na cidade.'
  return prox?'Todos os lotes produtivos liberados estão ocupados. O próximo abre no Castelo nível '+prox+'.':'Os '+lotsOpen('produtivo',MAX_LEVEL)+' lotes produtivos estão ocupados. Demolir uma construção libera o lote dela.'
}
function lotSummary(){
  const uso='produtivo',abertos=lotsOpen(uso,s.levels[0]),usados=names.filter((_,i)=>i&&i!==12&&lotUse(i)===uso&&parcelActive(s,i)&&!(s.layout?.[i]<0)).length,anexos=(s.layout||[]).filter(p=>p<0).length,prox=nextLotLevel(uso,s.levels[0])
  return 'Lotes produtivos: '+usados+' de '+Math.max(abertos,usados)+' em uso'+(prox?' · mais no Castelo '+prox:'')+(anexos?' · '+anexos+(anexos>1?' anexos':' anexo'):'')
}
// Com um lote tocado na cidade, a lista mostra só o que cabe nele.
function construction(lote=null) {
  let filter='all'
  if(!cityLot(lote))chosenLot=lote=null
  show(() => {
    const choices = listedSlots(s)
      .filter(i=>!lote||!parcelActive(s,i)&&i&&i!==12&&lotUse(i)===cityLot(lote).uso)
      .map(i => {
        const name = names[i]
        const d = plan(s, i),
          l = s.levels[i],
          job = s.jobs.find((j) => j.kind === 'build' && j.i === i),
          locked = d.req.length && !l,
          trava = castleLock(s,i),
          agendada = agendaDe(s).find((a) => a.i === i),
          cheio = !l && !job && !d.req.length && i && i!==12 && !lotRoom(s,i).cabe
        const sizeText = s.layout && s.layout[i] ? lotName(s.layout[i]) : ''
        const label = job
          ? (job.demolition?'Em demolição':'Em construção')
          : l
            ? 'Nível ' + l+(l===MAX_LEVEL?' · Máximo':agendada?' · nível '+agendada.alvo+' na agenda':'')
            : locked
              ? 'Requer ' + names[d.req[0][0]] + ' ' + d.req[0][1]
              : cheio ? 'Sem lote livre' : secs(d.sec * 1000)
        return {
          i,
          rank: job ? 0 : l ? 2 : locked || cheio ? 3 : 1,
          html:
            '<button class="constructionCard ' +
            (trava ? 'locked sealed' : locked || cheio ? 'locked' : job ? 'in-progress' : l ? 'built' : 'available') +
            '" aria-label="'+esc(name+' · '+label)+'" data-hint="'+esc(name+' · '+label)+'" onclick="buildingUI(' +
            i +
            ')">' +
            portrait(job?constructionIllustration(job):site(i, l || 1), 'catalogArt') +
            '<strong>' +
            (i === 12 && l <= 2 ? 'Muro' : name) +
            '</strong><small>' +
            sizeText +
            '</small><span class="build-state">' +
            (job?'◷':l?String(l):locked?'◆ '+d.req[0][1]:'+') +
            '</span>'+(trava?padlock()+'<span class="seal-level">Castelo '+trava+'</span>':'')+'</button>',
        }
      })
      .sort((a, b) => a.rank - b.rank || a.i - b.i)
    window.setBuildFilter=value=>{filter=value;render();animateCards()}
    const list=choices.filter(c=>filter==='all'||(CATEGORIES[filter]?BUILDING_META[typeOf(c.i)].categoria===filter:0)||(!CATEGORIES[filter]&&(filter==='ready'?c.rank===1||c.rank===0:filter==='built'?c.rank===2:c.rank===3)))
    return [
      lote?lotName(lote):'Construções',
      (lote?'<p class="parcel-details">'+(cityLot(lote).uso==='produtivo'?'Lote produtivo: recebe produção, hospital ou tenda.':'Lote principal: recebe uma estrutura única do reino.')+'</p>':'')+'<div class="catalog-head"><span title="Nível do castelo" aria-label="Nível do castelo">'+portrait('medal_city','summary-medal')+'<b>' +
        s.levels[0] +
        '</b></span><span title="Construções existentes" aria-label="Construções existentes">'+portrait('medal_build','summary-medal')+'<b>' +
        new Set(s.levels.map((l,i) => l?typeOf(i):-1).filter(t=>t>=0)).size +
        ' / '+Object.keys(BUILDING_META).length+'</b></span></div><small class="phase-line">Fase de progressão: '+phaseOf(s.levels[0]).nome+' (castelo '+phaseOf(s.levels[0]).de+'–'+phaseOf(s.levels[0]).ate+') · '+phaseOf(s.levels[0]).foco+'</small><small class="phase-line">'+lotSummary()+'</small><div class="catalog-filters">'+
        [['all','Todas'],['ready','Disponíveis'],['built','Construídas'],['locked','Bloqueadas'],...Object.entries(CATEGORIES)].map(([k,label])=>btn(label,"setBuildFilter('"+k+"')",k===filter?'active':'')).join('')+
        '</div><div class="constructionGrid">' +
        list.map((c) => c.html).join('') +
        (!list.length?'<div class="invEmpty" style="grid-column:1/-1">Nenhuma construção nesta categoria.</div>':'') +
        '</div>' +
        (s.layout
          ? '<div class="civic-shortcuts">' +
            btn(portrait('hud_wood', 'thumb') + 'Recursos', 'resources()') +
            btn(portrait('medal_bag', 'thumb') + 'Itens', 'bag()') +
            btn(portrait('medal_army', 'thumb') + 'Comandantes', 'officersUI()') +
            '</div>'
          : ''),
    ]
  })
}
function recenterTown() {
  glideTo(...townHome())
  lastHud = ''
  hud()
}
const hudCache = new WeakMap()
function setHud(el, html) {
  if (hudCache.get(el) !== html) {
    el.innerHTML = html
    hudCache.set(el, html)
  }
}
function updateJobMeters() {
  if(typeof marchaFaixa==='function')marchaFaixa()
  for (const el of document.querySelectorAll('[data-free]')) el.hidden=!freeFinish(s,s.jobs.find(m=>m.id===+el.dataset.free))
  for (const el of document.querySelectorAll('[data-free-nota]')) {const t=freeMotivo(s,s.jobs.find(m=>m.id===+el.dataset.freeNota));if(el.textContent!==t)el.textContent=t}
  for (let el of document.querySelectorAll('[data-job-meter]')) {
    const j = s.jobs.find((m) => m.id === +el.dataset.jobMeter)
    if (j) el.value = workFraction(j)
  }
  for (let el of document.querySelectorAll('[data-job-time]')) {
    const j = s.jobs.find((m) => m.id === +el.dataset.jobTime)
    if (j) el.textContent = secs((j.start>s.t?j.start:j.end)-s.t)
  }
  for (const el of document.querySelectorAll('[data-construction-phase]')) {
    const j=s.jobs.find(m=>m.id===+el.dataset.constructionPhase&&m.kind==='build')
    if(j){const label=workLabel(j);if(el.textContent!==label)el.textContent=label}
  }
  for (const el of document.querySelectorAll('[data-construction-art]')) {
    const j=s.jobs.find(m=>m.id===+el.dataset.constructionArt&&m.kind==='build')
    if(j){const id=constructionIllustration(j);if(el.dataset.artId!==id){el.src=textures.get(id).src;el.dataset.artId=id}}
  }
}
// Tempo curto para selos: 2 d, 5 h, 12 min ou 40 s.
function shortTime(ms){const n=Math.ceil(ms/1000);return n>=86400?Math.floor(n/86400)+' d':n>=3600?Math.floor(n/3600)+' h':n>=60?Math.floor(n/60)+' min':n+' s'}
function jobMeter(j) {
  return '<progress class="work-meter" data-job-meter="' + j.id + '" max="1" value="0"></progress>'
}
function compactNumber(n){
  if(n<100000)return n.toLocaleString('pt-BR')
  const v=n>=1000000?n/1000000:n/1000;return v.toLocaleString('pt-BR',{maximumFractionDigits:v<100?1:0})+(n>=1000000?' mi':' mil')
}
// Medalha de cada pesquisa, na ordem de `research`.
const RESEARCH_ART=research.map((_,k)=>'pesquisa_'+k)
function researchBenefit(i,n){
  const br=v=>v.toLocaleString('pt-BR')
  if(i>=16)return estudoTexto(i,n)
  if(i===8)return '+'+n*5+'% de recursos protegidos'
  if(i===9)return '+'+n*5+'% de capacidade de armadilhas'
  if(i>=10){const m=RULES.maestria,pct=v=>Math.round(n*v*100)+'%';return i===14?'+'+pct(m.leitosPorNivel)+' leitos':i===15?'+'+pct(m.marchaPorNivel)+' na marcha':'+'+pct(m.porNivel)+' ataque e vida'}
  if(i>=3){const [,p]=Object.values(STUDY).find(e=>e[0]===i);return '−'+Math.round(n*p*100)+'% no tempo de '+['obras','treinamento','cura','pesquisa','marcha'][i-3]}
  if(i===0)return n<=2?(1+n)+(n?' marchas simultâneas':' marcha por vez'):'3 marchas · +'+(logisticsExtra(n)*5)+'% carga · +'+(logisticsExtra(n)*3)+'% velocidade'
  return i===1?'+'+br(Math.round(economyBonus(n)*1000)/10)+'% produção':'+'+br(Math.round(doctrineBonus(n)*1000)/10)+'% ataque e defesa'
}
function progressionUI(){
  show(()=>{
    const l=lordLevel(s),xp=s.lordXP,castle=s.levels[0],floor=lordXPFor(l),goal=lordXPFor(Math.min(LORD_MAX,l+1)),next=(s.lordClaimed+1)*5,
      req=plan(s,0).req,ready=next<=l,prize=next<=LORD_MAX?lordPrize(next):null
    const fmtNum=n=>n.toLocaleString('pt-BR')
    const phases=[['Fundação',1,10],['Expansão',11,20],['Domínio',21,30],['Soberania',31,40]]
    return ['Evolução do governante',
      menuBanner(avatarDe(s),perfilNome(s),'Governante · Nível '+l+' / '+LORD_MAX+' · '+residentCount(castle).toLocaleString('pt-BR')+' habitantes')+
      '<div class="lord-progress"><div><strong>'+l+'</strong><span>'+fmtNum(xp)+' XP acumulados</span></div><progress max="'+Math.max(1,goal-floor)+'" value="'+(l===LORD_MAX?1:xp-floor)+'"></progress><small>'+(l===LORD_MAX?'Nível máximo alcançado':fmtNum(goal-xp)+' XP até o nível '+(l+1))+'</small></div>'+
      listAction('hud_wood','Planejamento econômico','Próximo investimento, recursos e previsão','economyUI()')+
      statStrip([['Castelo',castle+' / '+MAX_LEVEL],['Obras',s.jobs.filter(j=>j.kind==='build').length+' / '+buildLimit(s)],['Pesquisas',sum(s.tech)]])+
      '<h3 class="subheading">Jornada do castelo</h3><div class="progression-phases">'+phases.map(([name,a,b])=>'<div class="progression-phase '+(castle>=a&&castle<=b?'current':castle>b?'done':'')+'"><strong>'+esc(name)+'</strong><small>Nv. '+a+'–'+b+'</small><progress max="'+(b-a+1)+'" value="'+Math.max(0,Math.min(b-a+1,castle-a+1))+'"></progress></div>').join('')+'</div>'+
      (castle<MAX_LEVEL?'<h3 class="subheading">Próximo objetivo · Castelo '+(castle+1)+'</h3>'+ (req.length?req.map(([i,n])=>listAction(site(i,s.levels[i]||1),names[i]+' · Nv. '+n,'Atual: '+s.levels[i],'buildingUI('+i+')')).join(''):listAction(site(0,castle),'Evoluir o castelo','Requisitos concluídos · '+secs(plan(s,0).sec*1000),'buildingUI(0)')):'<p>Jornada do castelo concluída.</p>')+
      '<h3 class="subheading">Recompensa de experiência</h3>'+
      (prize?'<div class="invReserve"><b>Nível '+next+'</b><div class="chestContents">'+Object.entries(prize).map(([id,n])=>'<div>'+portrait('item_'+id,'chestItem')+'<small>'+esc(itemsById[id].name)+' ×'+n+'</small></div>').join('')+'</div>'+(ready?go('Receber recompensa',"cmd('claimLord')"):'<small>Disponível ao chegar ao nível '+next+'.</small>')+'</div>':'<p>Todas as recompensas de nível foram recebidas.</p>')+
      '<small>Ganhe XP concluindo construções, pesquisas, objetivos diários e eventos. O progresso do governante é permanente.</small>'+btn('Eventos e tarefas diárias','activityUI()')+btn('Construções','construction()')
    ]
  })
}
function iconControl(label,art,op,extra='',css='',caption=label){
  return '<button class="icon-control '+css+'" aria-label="'+esc(label)+'" title="'+esc(label)+'" data-hint="'+esc(label)+'" onclick="'+op+'">'+portrait(art,'medal-art')+extra+'<span class="icon-caption">'+esc(caption)+'</span></button>'
}
function hud(){
  const q=quest(s),cur=inverse(cams[1][0],cams[1][1]),ready=activityReady(s),stock=sum(s.stock.map((v,i)=>collectable(s,i)))
  const tickVigor=document.querySelector?.('.vg-rec')
  if(tickVigor){const v=vigorInfo(s);tickVigor.value=v.cheio?1:1-v.proximoMs/VIGOR.regeneraMs}
  const key=[world?vigorLivre(s):'',cacaLiberada()?vigorLivre(s)+'.'+cacaProntas(s):'',s.cityName,JSON.stringify(s.perfil||0),newcomer(s,s.t),typeof correioPendente==='function'?correioPendente():0,typeof vipPronto==='function'&&vipPronto()?[vipView(s).nivel,vipView(s).ativo,vipView(s).diarioDisponivel].join():'',Math.floor((s.t-s.start)/day),warning(),unreadMail(),s.v,world,fold,...s.jobs.map(j=>secs(Math.max(0,(j.start>s.t?j.start:j.end)-s.t))),stock].join()
  if(key===lastHud){if(world)updateRealmCoordinates();updateJobMeters();return}
  lastHud=key
  focusId=s.skip?-1:s.pioneer?guidance[q]:[1,1,0,2,-1,-1,3,3][q]
  const escudo=s.region.shield>s.t?s.region.shield-s.t:0
  setHud($('#settlement'),world?'<span class="coordinate-pair">'+cur.join(' · ')+'</span>':
    (typeof vipSelo==='function'?vipSelo():'')+'<button class="power-plate pg-'+(typeof poderGrau==='function'?poderGrau(power(s)):0)+'" aria-label="Poder '+power(s).toLocaleString('pt-BR')+'" title="Poder" data-hint="Poder '+power(s).toLocaleString('pt-BR')+'" onclick="progressionUI()">'+portrait('medal_army','settlement-medal')+'<b class="powerAmount">'+power(s).toLocaleString('pt-BR')+'</b></button>'+
    (s.perfil?.estilo?'<button class="estilo-selo" aria-label="Estilo de governo: '+esc(perfilItem('estilos',s.perfil.estilo).nome)+'" data-hint="Estilo de governo: '+esc(perfilItem('estilos',s.perfil.estilo).nome)+'" onclick="perfilUI()">'+estiloImg(s.perfil.estilo)+'<b>'+s.levels[0]+'</b></button>':'')+
    (escudo?'<button class="shield-chip" aria-label="Escudo da Paz · '+secs(escudo)+'" data-hint="Escudo da Paz · '+secs(escudo)+'" onclick="protecaoUI()">'+portrait('item_shield8','settlement-medal')+'<span>'+shortTime(escudo)+'</span></button>':newcomer(s,s.t)?'<button class="shield-chip" aria-label="Proteção de iniciante, até o castelo '+PVP.casteloMinimo+'" data-hint="Proteção de iniciante, até o castelo '+PVP.casteloMinimo+'" onclick="protecaoUI()">'+portrait('item_shield8','settlement-medal')+'</button>':''))
  const lv=lordLevel(s),piso=lordXPFor(lv),teto=lordXPFor(Math.min(LORD_MAX,lv+1)),xp=lv>=LORD_MAX?1:sat((s.lordXP-piso)/Math.max(1,teto-piso))
  document.body.classList.toggle('com-vigor',!!world||cacaLiberada())
  setHud($('header'),
    '<button class="governor-hud" aria-label="'+esc(perfilNome(s)+', '+reinoNome(s))+' · Governante nível '+lv+'" title="Perfil do governante" data-hint="'+esc(perfilNome(s)+', '+reinoNome(s))+' · Governante nível '+lv+'" onclick="perfilUI()">'+avatarHtml(avatarDe(s),'governor-avatar')+'<span class="profile-level">'+lv+'</span><span class="xp-bar"><i style="width:'+Math.round(xp*100)+'%"></i></span></button>'+vigorHud()+
    s.r.map((v,i)=>iconControl(goods[i]+' '+v.toLocaleString('pt-BR'),materials[i],'resources()','<span class="resourceAmount">'+compactNumber(v)+'</span>','resource-hud',goods[i])).join('')+
    iconControl('Ajustes','medal_settings','settings()','','hud-settings'))
  const invasions=invasionList()
  const threat=invasions.length?iconControl('Invasão a caminho','medal_army','defense()',navCount(invasions.length)+'<span class="medal-clock">'+shortTime(Math.max(0,Math.min(...invasions.map(x=>x.j.end))-s.t))+'</span>','danger threat-medal'):''
  // Só o que importa agora: filas ocupadas mostram o tempo ao lado do próprio ícone.
  const relogio=(j,art,rotulo)=>{const gratis=freeFinish(s,j),nome=rotulo||jobName(j);return '<button class="icon-control timer-medal'+(gratis?' ready':'')+'" aria-label="'+esc(nome)+'" title="'+esc(nome)+'" data-hint="'+esc(nome)+'" onclick="'+(gratis?'obraConcluir('+j.id+')':'job('+j.id+')')+'">'+portrait(gratis?'medal_acelera':art,'medal-art')+'<span class="medal-clock"'+(gratis?'>GRÁTIS':' data-job-time="'+j.id+'">'+secs((j.start>s.t?j.start:j.end)-s.t))+'</span>'+jobMeter(j)+'</button>'}
  const obras=s.jobs.filter(j=>j.kind==='build'),outras=s.jobs.filter(j=>['tech','train','heal','forge','trap'].includes(j.kind)).sort((a,b)=>freeFinish(s,b)-freeFinish(s,a)),marchas=s.jobs.filter(j=>j.p)
  setHud($('#tasks'),threat+
      (!world?(obras.length?obras.slice(0,2).map(j=>relogio(j,'medal_build')).join(''):'')+(freeBuildQueue(s)?iconControl('Construir','medal_build','construction()','<span class="medal-clock idle">Livre</span>','buildMenu'):''):'')+
      (fold?'':outras.slice(0,2).map(j=>relogio(j,j.kind==='tech'?'medal_book':j.kind==='heal'?'item_medkit':j.kind==='forge'?'item_build900':j.kind==='trap'?'medal_alliance':'item_train900')).join(''))+
      (s.jobs.length>0?iconControl('Filas de atividades','medal_queue','queueCenter()',navCount(s.jobs.length),'queue-medal'):'')+
      (marchas.length?iconControl('Marchas ativas','item_march25','marchasUI()',navCount(marchas.length),'marchas-medal'):'')+iconControl('Exército','medal_army','army()','','army-medal'))
  let right=world?
      '<button id="mini" onclick="provinciasUI()" aria-label="Províncias e coordenadas" title="Províncias e coordenadas" data-hint="Províncias e coordenadas"><i id="mini-current" style="left:'+reinoMiniNo(cur)[0]+'%;top:'+reinoMiniNo(cur)[1]*.654+'%"></i><b>'+cur.join(' · ')+'</b></button>'+
      iconControl('Buscar no reino','busca_lupa','buscaUI()','','busca-medal')+iconControl('Voltar ao meu castelo','medal_city','buscaCasa()')+(cacaLiberada()?iconControl('Pavilhão de caça','medal_caca','pavilhaoUI()',navCount(cacaProntas(s),true),'caca-medal'):'')+iconControl('Fortes e territórios','medal_target','landUI()')+iconControl('Capital Imperial','medal_crown','focusCapital()')+
      iconControl('Reino inteiro','medal_map','focusRealm()','','realm-overview')+
      '<div class="maptools realm-zoom"><button class="maptool" aria-label="Diminuir zoom" onclick="zoomStep(.8)">−</button><button class="maptool" aria-label="Aumentar zoom" onclick="zoomStep(1.25)">+</button></div>'
    :iconControl('Eventos','medal_event','activityUI()',navCount(ready,true),'eventsMenu')+
      (stock>=20?iconControl('Recolher '+stock.toLocaleString('pt-BR')+' recursos','medal_collect',"cmd('collect')",'<span class="medal-clock ok">'+compactNumber(stock)+'</span>','collect-medal'):'')+
      iconControl('Metas do reino','medal_crown','goalsUI()',(n=>n?navCount(n):'')(GOALS.filter((_,i)=>goalState(s,i).pronta).length))+
      (s.carteira?iconControl('Loja Real','moeda_real','lojaUI()',navCount(lojaAvisos(s),true),'loja-medal'):'')+
      (s.layout?'<div class="town-tools">'+iconControl('Centralizar salão do trono','medal_target','recenterTown()','','maptool')+'</div><div class="maptools town-zoom"><button class="maptool" aria-label="Diminuir zoom" onclick="zoomStep(.8)">−</button><button class="maptool" aria-label="Aumentar zoom" onclick="zoomStep(1.25)">+</button></div>':'')
  $('#region').classList.toggle('realm-tools',!!world)
  setHud($('#region'),right)
  if(world)miniAtualiza()
  const task=s.jobs.find(j=>j.kind==='build'&&j.i===focusId)
  const passo=s.story?.tutorial==='ativo'?storySituacao(s):null
  const objective=passo?passo.objetivo:task?jobName(task)+' · '+secs(task.end-s.t):s.skip||q<0?'Jornada do reino':(s.pioneer?chapters:quests)[q]
  const goalArt=Number.isInteger(focusId)&&focusId>=0?site(focusId,s.levels[focusId]||1):'medal_book'
  const prontas=jornadaProntas(s)+(s.lordClaimed<Math.min(LORD_MAX/5,Math.floor(lordLevel(s)/5))?1:0)
  setHud($('footer'),
    '<button id="mission" class="'+(prontas?'ready':'')+'" aria-label="'+esc(objective)+'" title="'+esc(objective)+'" data-hint="'+esc(objective)+'" onclick="mission()"><span class="mission-seal">'+portrait(goalArt,'objective-art')+'</span><span class="mission-text">'+(prontas?'Recompensa disponível':esc(objective))+'</span></button>'+
    '<button id="switch" class="icon-control navMedal" aria-label="'+(world?'Cidade':'Reino')+'" title="'+(world?'Cidade':'Reino')+'" data-hint="'+(world?'Cidade':'Reino')+'" onclick="switchMap(1-world)">'+portrait(world?'medal_city':'medal_map','medal-art')+'<span class="nav-label">'+(world?'Cidade':'Reino')+'</span></button>'+
    [['Missões','medal_book','missionList()',navCount(prontas,true)],['Itens','medal_bag','bag()',navCount(inventoryCount(),true)],['Correio','medal_mail','mail()',navCount(unreadMail())],['Aliança','medal_alliance','alliance()','']]
      .map(([n,art,op,extra])=>'<button class="icon-control navMedal'+(n==='Correio'&&typeof correioPendente==='function'&&correioPendente()?' com-presente':'')+'" aria-label="'+n+(n==='Correio'&&typeof correioPendente==='function'&&correioPendente()?' · presente a coletar':'')+'" title="'+n+'" data-hint="'+n+'" onclick="'+op+'">'+portrait(art,'medal-art')+extra+(n==='Correio'&&typeof correioPendente==='function'&&correioPendente()?'<i class="co-marca"></i>':'')+'<span class="nav-label">'+n+'</span></button>').join(''))
  updateJobMeters()
}
function cost(d) {
  const costs=d.cost.map((v,i)=>v?'<div class="cost-item '+(v>s.r[i]?'insufficient':'')+'">'+portrait(materials[i],'')+'<span>'+esc(goods[i])+'<b>'+v.toLocaleString('pt-BR')+'</b><span>Em posse: '+s.r[i].toLocaleString('pt-BR')+'</span></span></div>':'').join('')
  return '<div class="cost-panel"><div class="cost-top"><span>Recursos necessários</span><b>◷ '+secs(d.sec*1000)+'</b></div><div class="cost-list">'+(costs||'<small>Sem custo</small>')+'</div></div>'
}
async function confirmOrder(type,id){
  const j=s.jobs.find(x=>x.id===id);if(!j)return toast('Atividade concluída.')
  const [titulo,texto,ok]=j.demolition?['Cancelar a desmontagem?','O edifício mantém o nível atual.','Cancelar desmontagem']:type==='recall'?j.kind==='hold'&&j.action==='gather'?['Voltar agora?','As tropas retornam com a carga já coletada.','Voltar']:['Recolher a expedição?','As tropas dão meia-volta antes de chegar ao destino.','Recolher']:['Cancelar a atividade?','Você recupera 80% dos recursos gastos.','Cancelar atividade']
  if(await perguntar({titulo,texto,ok,perigo:type!=='recall'}))return cmd(type,{i:id})
}
// Painel das metas de longo prazo.
function goalsUI(){show(()=>['Metas do reino',GOALS.map((g,i)=>{const m=goalState(s,i)
  if(m.alvo===undefined)return '<div class="goal"><b>'+g.nome+'</b><small>Todas as etapas concluídas</small></div>'
  return '<div class="goal"><b>'+g.nome+' · etapa '+(m.n+1)+'</b><small>'+g.texto+': '+Math.min(m.valor,m.alvo)+' / '+m.alvo+'</small><progress max="'+m.alvo+'" value="'+Math.min(m.valor,m.alvo)+'"></progress><small>Prêmio: '+fmt(m.recursos)+' · '+m.qtd+'× '+itemsById[m.item].name+'</small>'+(m.pronta?go('Receber',"cmd('goal',{i:"+i+"})"):'')+'</div>'
}).join('')])}
function job(id) {
  // Marcha tem painel próprio (marcha-ui.js); esta ficha é das filas da cidade.
  if(typeof marchaUI==='function'&&s.jobs.some(m=>m.id===id&&m.p))return marchaUI(id)
  show(() => {
    let j = s.jobs.find((m) => m.id === id)
    if (!j) return ['Concluído', btn('Voltar', 'prev()')]
    const art=j.kind==='build'?constructionIllustration(j):j.kind==='tech'?site(8,s.levels[8]||1):j.kind==='train'?soldiers[j.i]:j.kind==='trap'?'medal_army':j.kind==='heal'?'item_medkit':'item_march25'
    return [
      jobName(j),
      '<div class="job-hero">'+(j.kind==='build'?'<img draggable="false" alt="" class="job-art" data-construction-art="'+id+'" data-art-id="'+art+'" src="'+textures.get(art).src+'">':portrait(art,'job-art'))+'<div>'+(j.kind==='build'?'<small data-construction-phase="'+id+'">'+workLabel(j)+'</small>':'')+'<small>' +(j.start>s.t?'Aguardando partida':'Tempo restante')+'</small><b class="job-clock" data-job-time="'+id+'">'+secs(j.end-s.t)+'</b><small>'+new Date(j.end).toLocaleDateString('pt-BR')+' · '+clock(j.end)+'</small></div></div>'+
      (j.start>s.t&&!j.alvo?'<p>Partida às '+clock(j.start)+' · '+lord(j.partner,s)+'</p>':'')+
        jobMeter(j) +
        (RULES.gratis.filas[j.kind]?gratisPainel(j):'') +
        (j.p
          ? '<p>' +
            j.q +
            ' · ' +
            fmt(j.a, units) +
            '</p>' +
            btn('Ver destino ' + j.p, 'center([' + j.p + '])') +
            (j.kind==='hold'&&j.action==='gather'?coletaMedidor(j)+btn('Chamar de volta com o que já colheu', "confirmOrder('recall',"+id+")"):'') +
            (j.kind === 'out' ? btn('Chamar de volta', "confirmOrder('recall'," + id + ')') : '') + (itemJobs(s,itemsById.march25).some(x=>x.id===id)?btn('Acelerar marcha','bag('+id+')'):'')
          : (s.region.clan >= 0 && !j.helped
              ? btn('Pedir ajuda da aliança', "cmd('help',{i:" + id + '})')
              : '') +
            btn(portrait('item_speed300','')+'Usar aceleradores', 'bag('+id+')','usa-item') + btn('Localizar na cidade','filaLocalizar('+id+')') +
            btn(
              j.demolition?'Cancelar demolição':'Cancelar · recuperar ' + fmt(j.cost.map((v) => Math.floor(v * ECONOMY.refundRate))),
              "confirmOrder('cancel'," + id + ')',
            )),
    ]
  })
}
function demolishUI(i){
  const reason=demolitionBlock(s,i)
  if(reason){toast(reason);return}
  const d=demolitionPlan(s,i)
  show(()=>['Demolir '+names[i],
    visual(demoArt(i,1),d.target?'Reduzir para o nível '+d.target:'Remover a construção','Desmontagem · '+secs(d.sec*1000))+
    '<p>Esta ação ocupa uma fila de obra. Não devolve recursos; a reconstrução de níveis já alcançados não dá experiência nem recompensas repetidas.</p>'+
    '<p>'+(d.target?'O nível será reduzido somente ao concluir a desmontagem.':'O lote ficará livre depois da retirada do entulho.')+'</p>'+
    go('Confirmar demolição',"cmd('demolish',{i:"+i+",n:"+(d.target+1)+",confirm:true})")+btn('Voltar','prev()')])
}
// Cadeado medieval de ferro e bronze, desenhado em vetor.
function padlock(){return '<svg class="padlock" viewBox="0 0 48 56" aria-hidden="true"><path class="arco" d="M13 27V17a11 11 0 0 1 22 0v10" fill="none" stroke="#8d918c" stroke-width="6"/><rect x="5" y="24" width="38" height="29" rx="7" fill="#9a7436" stroke="#2c210f" stroke-width="3"/><path d="M5 32h38M5 45h38" stroke="#5d4520" stroke-width="3"/><circle cx="24" cy="36" r="4.5" fill="#1d160b"/><path d="M22 38h4l2 9h-8z" fill="#1d160b"/></svg>'}
function lockedUI(i){show(()=>[names[i],'<div class="unlock-info">'+portrait(site(i,1),'catalogArt')+padlock()+'<p>'+UNLOCKS[i].funcao+'</p><b>Libera no Castelo nível '+UNLOCKS[i].nivel+'</b><small>Seu castelo está no nível '+s.levels[0]+'.</small></div>'+btn('Evoluir castelo','buildingUI(0)','go')+btn('Construções','construction()')])}
// Hospital: cura em andamento, ou os lotes possíveis com custo e tempo. O lote que cabe no limite grátis do VIP aparece à parte.
function hospitalCura(){
  const j=s.jobs.find(j=>j.kind==='heal'),total=sum(s.hurt)
  if(j)return '<div class="job-hero cura"><div><small>Curandeiros tratam '+sum(j.a)+' feridos</small><b class="job-clock" data-job-time="'+j.id+'">'+secs(j.end-s.t)+'</b></div></div>'+gratisPainel(j)+btn('Ver a cura','job('+j.id+')')
  if(!total)return '<small>Nenhum ferido à espera de cura.</small>'
  const n=healMax(s);if(!n)return '<small>Faltam recursos para tratar os feridos.</small>'+btn('Obter recursos','resources()')
  const lim=vipAtivo(s)?vipGratis(s)*RULES.gratis.filas.heal.fator:0;let g=0;if(lim&&healPlan(n,s).sec>lim){let a=0,b=n;while(a<b){const m=Math.ceil((a+b)/2);if(healPlan(m,s).sec<=lim)a=m;else b=m-1}g=a}
  const linha=(q,rotulo)=>{const p=healPlan(q,s);return rotulo+' · '+(p.cost.some(Boolean)?fmt(p.cost)+' · ':'')+secs(p.sec*1000).replace(/ min 0 s$/,' min')}
  return go(linha(n,'Curar '+n),"cmd('heal',{n:"+n+'})')+(g?btn(linha(g,'Curar '+g+', que já cabe no GRÁTIS'),"cmd('heal',{n:"+g+'})'):'')+(n<total?'<small>Os recursos cobrem '+n+' de '+total+' feridos.</small>'+btn('Obter recursos','resources()'):'')
}
function buildingUI(i) {
  if(castleLock(s,i))return lockedUI(i)
  show(() => {
    let d = plan(s, i),
      l = s.levels[i],
      u = schools.indexOf(i),
      a = [1, 5, 6, 7].indexOf(typeOf(i)),
      j = s.jobs.find(m=>m.kind==='build'&&(m.i===i||!freeBuildQueue(s))),
      extra = ''
    if (a >= 0 && l)
      extra = unitCollect(i)
    if (u >= 0 && l) {
      let t = s.jobs.find((m) => m.q === 'train' + u)
      extra =
        '<b>' +
        units[u] +
        ' · ' +
        s.army[u] +
        ' disponíveis</b>' +
        (t
          ? btn('Treinamento em curso', 'job(' + t.id + ')')
          : trainingControls(u,s.pioneer&&u===0&&s.trained===0&&!(typeof storyGuiding==='function'&&storyGuiding())?30:10))
    }
    if (typeOf(i) === 3)
      extra =
        '<p>' +
        sum(s.hurt) +
        ' feridos · ' +
        fmtNumero(beds(s)) +
        ' leitos</p>' +
        (l?hospitalCura():'')
    if (!i)
      extra = '<small>' + shieldText(s) + '</small>'
    if (i === 14)
      extra =
        '<small>Tratados de paz · 30 min por nível. Territórios: '+s.estates.lands.length+' / '+territoryLimit(s)+'</small>' +
        (l ? btn('Diplomacia e pedidos', 'diplomacyUI()') : '')
    if (i === 15)
      extra =
        '<p>Tempo de reunião · ' +
        rallyDelay(s) +
        ' s</p><small>Cada nível reduz a espera em 2 s, até o mínimo de 3 s.</small>' +
        '<p>Capacidade do exército · '+armyCapacity(s).toLocaleString('pt-BR')+' tropas</p>'+btn('Localizar fortalezas', 'landUI()')
    if (i === 12)
      extra =
        '<p>Integridade · ' +
        hpWall(s) +
        ' / ' +
        100 * l +
        ' · Defesa +' +
        wallBonus(s) +
        '</p>' +
        (s.region.breach ? go('Reparar · ' + fmt(repairCost(s)), "cmd('repair')") : '') +
        btn('Ver defesa', 'defense()')
    if (i === 13)
      extra =
        beaconPanel(l)
    if (i === 4) extra = btn('Ver estoque do reino', 'resources()')
    if (CIVIC_TYPES.includes(typeOf(i)) && l) extra = structurePanel(typeOf(i))
    if (i === 8 && l)
      extra = academiaCartao()
    if (s.pioneer && !l && [1, 5].includes(i))
      extra +=
        '<small>Primeira produção disponível ao concluir a obra. A produção continua com o jogo fechado.</small>'
    if(i===12&&l)extra+=trapCard()
    if(i===0){const next=nextCityUnlock(l),pct=Math.round(cityUnlockedLots(l)/cityUnlockedLots(40)*100);extra+='<div class="district-progress"><b>Recinto da fortaleza · '+pct+'%</b><progress max="'+(UNLOCK_LEVELS.length-1)+'" value="'+cityDistrict(l)+'"></progress><small>'+cityUnlockedLots(l).toLocaleString('pt-BR')+' de '+CITY_LOTS.length+' lotes · '+(next?'Próximos no Castelo nível '+next:'Todos os lotes liberados')+'</small>'+btn('Ver todo o recinto','closeAll();focusTownOverview()')+'</div>'}
    if (i === 0) extra += '<p>Fase: '+castleRank(l)+' · Limite '+MAX_LEVEL+' · '+buildLimit(s)+(buildLimit(s)>1?' filas':' fila')+' de obra'+'</p>'+btn('Evolução do governante','progressionUI()')+btn('Ver construções', 'construction()')
    if (!i&&l && l < MAX_LEVEL) extra += casteloPrevia(l)
    else if (l && l < MAX_LEVEL && site(i,l+1)!==site(i,l))
      extra += '<div class="next-building">'+portrait(site(i,l+1),'')+'<div><b>Próxima arquitetura</b><small>Nível '+(l+1)+' · '+architectureName(i,l+1)+'</small></div></div>'
    return [
      (i===0?'Salão do trono':names[i]) + (l ? ' · Nível ' + l : ''),
      visual(
        site(i, l || 1),
        l ? 'Nível ' + l : 'Lote disponível',
        architectureName(i,l) + (l === MAX_LEVEL ? ' · Nível máximo' : l ? (r=>(/\D/.test(r)?' · Níveis ':' · Nível ')+r)(architectureRange(i,l)) : ' · Construção de nível 1'),
      ) +
        (i===0 ? '' : extra) +
        buildingStats(i) +
        (s.jobs.some(j=>j.kind==='build'&&j.i===i&&j.demolition)?btn('Demolição em curso','job('+s.jobs.find(j=>j.kind==='build'&&j.i===i).id+')'):l === MAX_LEVEL
          ? 'Nível máximo'
          : '<b>' +
            (l ? 'Nível ' + l + ' → ' + (l + 1) : 'Nova construção') +
            '</b>' +
            cost(d) +
            (s.pioneer && d.cost.some((v, k) => v > s.r[k])
              ? (s.stock.some((v) => v >= 3600000) ? btn('Recolher produção', "cmd('collect')") : '') +
                (s.reward < (quest(s) < 0 ? chapters.length : quest(s))
                  ? btn('Receber recompensa de missão', "cmd('reward')")
                  : '')
              : '') +
            requisitosDe(i, d) +
            (!l && i && i!==12 && !d.req.length && lotMessage(i)
              ? '<p class="parcel-details">' + lotMessage(i) + '</p>' + btn('Ver alternativas','semLote('+i+')')
              : j
              ? btn('Obra em curso · ' + jobName(j), 'job(' + j.id + ')') + agendaCartao(i)
              : d.req.length
                ? ''
                : go(
                    l ? 'Melhorar' : 'Construir',
                    'buildAction(' + i + ')',
                  ) + (!l && s.layout && i && i!==12 && !storyGuiding() ? btn('Escolher outro local','startPlacement(' + i + ')') : ''))) +
        '<hr>' + (i===0 ? extra : '') +
        // Ações menos frequentes ficam por último, longe do botão de melhorar.
        (s.layout
          ? '<p class="parcel-details">' + (parcelActive(s,i)?lotName(s.layout[i])+(s.layout[i]<0?' · produz normalmente; mova para um lote livre quando quiser':''):i&&i!==12?lotSummary():'') +'</p>'
          : '') +
        (s.layout && i!==0 && i!==12 && l && !s.jobs.some((j) => j.kind === 'build' && j.i === i)
          ? btn('Mover construção', 'startPlacement(' + i + ',true)')
          : '') +
        (l&&i>0&&s.levels[0]>=3&&!s.jobs.some(j=>j.kind==='build'&&j.i===i)?
          (!demolitionBlock(s,i)?btn('Demolir um nível','demolishUI('+i+')','danger'): '<small>'+esc(demolitionBlock(s,i))+'</small>'):''),
    ]
  })
}
// Painel contextual: atributos atuais, próximo nível e origem do dado.
function buildingStats(i){
  const t=typeOf(i),l=s.levels[i],max=l>=MAX_LEVEL,nx=max?l:l+1,n=v=>Math.floor(v).toLocaleString('pt-BR')
  const bonus=1+modifierSum(s,'producao',{k:PRODUCES[t]}),rows=[]
  const add=(nome,f)=>rows.push([nome,l?f(l):'—',max?'—':f(nx)])
  if(PRODUCES[t]!==undefined){add('Produção por hora',x=>n(unitRate(t,x)*bonus));add('Acumula até',x=>n(unitRate(t,x)*bonus*hoursStored(s)))}
  if(t===3)add('Leitos',x=>n(HOSPITAL_BEDS*x*(1+estudo(s,'leitos')+RULES.maestria.leitosPorNivel*(s.tech[14]||0))))
  if(t===TENDA){add('Volume extra por treino',x=>n(TENT_VOLUME.v[x]));add('Velocidade de treino',x=>'+'+TENT_SPEED.v[x]+'%')}
  if(t===4)add('Protegido por recurso',x=>n(protectedAt(x)))
  if(t===15)add('Tropas por marcha',x=>{const levels=s.levels.slice();levels[i]=x;return n(marchSize({...s,levels}))})
  if(t===14){add('Ajudas por obra',x=>n(embassyHelp(x).times));add('Tempo por ajuda',x=>embassyHelp(x).sec+' s')}
  if(t===12)add('Integridade',x=>n(100*x*(1+estudo(s,'muralha'))))
  if(buildingPower(i,nx))add('Poder',x=>n(buildingPower(i,x)))
  const d=max?null:levelCost(t,nx),units=UNIT_UNLOCKS[t]
  return (rows.length?'<table class="stat-table" style="width:100%;text-align:left"><tr><th></th><th>Atual</th><th>Próximo</th></tr>'+rows.map(r=>'<tr><td>'+r[0]+'</td><td>'+r[1]+'</td><td>'+r[2]+'</td></tr>').join('')+'</table>':'')+
    (units?'<small>Unidades: '+unitCount(s,t)+' de '+unitLimit(s,t)+' liberadas (máximo '+units.length+').'+(unitLimit(s,t)<units.length?' Próxima no castelo '+units[unitLimit(s,t)]+'.':'')+'</small><br>':'')+
    (d?'<small>Custo '+(d.confirmed?'com base em fonte':'estimado')+', ajustado ao ritmo de Coroas.</small>':'')
}
function economyUI(){
  show(()=>{
    const rec=nextInvestment(s),c=rec?.d.cost||zero(),f=funding(s,c),num=n=>n.toLocaleString('pt-BR'),time=h=>Number.isFinite(h)?secs(Math.ceil(h*3600000)):'—'
    const j=rec&&s.jobs.find(x=>x.kind==='build'&&x.i===rec.i)
    const status=!rec?'Castelo no nível máximo':j?'Obra em andamento':f.missing.every(x=>!x)?'Recursos suficientes':f.eta===0?'Custo coberto por estoque / reserva':Number.isFinite(f.eta)?'Previsão de recursos: '+time(f.eta):'É necessário ampliar produção ou armazenamento'
    return ['Planejamento econômico',menuBanner('hud_wood','Economia do reino','Planeje a expansão sem gastar automaticamente')+
      (rec?'<div class="economy-plan">'+listAction(site(rec.i,s.levels[rec.i]||1),names[rec.i]+' · Nível '+(s.levels[rec.i]+1),status,j?'job('+j.id+')':'buildingUI('+rec.i+')')+
      (!j?'<small>Recursos necessários · previsão sem saques, bônus futuros ou novos gastos.</small>'+goods.map((name,i)=>'<div class="economy-row">'+portrait(materials[i],'')+'<span><b>'+esc(name)+'</b><small>'+num(s.r[i])+' / '+num(c[i])+'</small><progress max="'+Math.max(1,c[i])+'" value="'+Math.min(c[i],s.r[i])+'"></progress></span><span><b>'+(f.missing[i]?'Faltam '+num(f.missing[i]):'Pronto')+'</b><small>'+(f.remaining[i]?'Após estoque: '+num(f.remaining[i]):f.missing[i]?'Coberto por estoque':'')+'</small></span></div>').join(''):'')+'</div>':'<p>Castelo concluído. Aperfeiçoe suas construções, tropas e pesquisas.</p>')+
      (s.stock.some((_,i)=>collectable(s,i)>0)?go('Recolher produção',"cmd('collect')"):'')+(s.pending.some(v=>v>0)?btn('Resgatar reserva',"cmd('pending')"):'')+
      (activeModifiers(s).length?'<h3 class="subheading">Bônus ativos</h3>'+activeModifiers(s).map(m=>'<div class="bonus-row"><span><b>'+m.alvo+'</b><small>'+m.nome+'</small></span><b>'+(m.pct>0?'+':'')+m.pct.toLocaleString('pt-BR')+'%</b></div>').join(''):'')+
      '<h3 class="subheading">Produção e capacidade</h3>'+(upkeepPerHour(s)?'<p>Consumo das tropas · '+num(upkeepPerHour(s))+' de comida/h · saldo '+num(Math.floor(rate(s,1)-upkeepPerHour(s)))+'/h</p>':'')+goods.map((name,i)=>'<div class="economy-row">'+portrait(materials[i],'')+'<span><b>'+esc(name)+'</b><small>+'+num(rate(s,i))+'/h · '+num(rate(s,i)*24)+'/dia</small></span><span><b>'+num(Math.floor(s.stock[i]/3600000))+' / '+num(produceCap(s,i))+'</b><small>'+(rate(s,i)>0?(stockFullHours(s,i)>0?'Cheio em '+time(stockFullHours(s,i)):'Produção cheia'):'Sem produção')+'</small></span></div>').join('')+
      '<small>A previsão considera a coleta do estoque e da reserva. Recolha antes de a produção atingir o limite.</small>'+btn('Armazém','buildingUI(4)')+btn('Eventos e tarefas diárias','activityUI()')]
  })
}
function resources() {
  show(() => [
    'Armazém',
    menuBanner(site(4,s.levels[4]||1),'Estoque do reino','Protegido de saques: '+reserve(s).toLocaleString('pt-BR')+' por recurso')+
    listAction('hud_wood','Planejamento econômico','Investimento, previsão e produção','economyUI()')+
    goods.map((v,k)=>'<div class="resource-card"><div class="resource-head">'+portrait(materials[k])+'<div class="resource-text"><small>'+v+'</small><b>'+s.r[k].toLocaleString('pt-BR')+'</b></div></div><progress max="'+Math.max(1,produceCap(s,k))+'" value="'+Math.min(produceCap(s,k),Math.floor(s.stock[k]/3600000))+'"></progress><small>+'+rate(s,k)+'/h · '+'<span data-stock="'+k+'">'+Math.floor(s.stock[k]/3600000)+'</span> produzidos</small><small>Protegido '+Math.min(s.r[k],reserve(s)).toLocaleString('pt-BR')+' · Exposto a saques '+Math.max(0,s.r[k]-reserve(s)).toLocaleString('pt-BR')+'</small>'+collectButton(k)+'</div>').join('')+
    '<button id="collectAll" class="go" onclick="cmd(\'collect\')" '+(s.stock.some((v,i)=>collectable(s,i)>0)?'':'disabled')+'>Recolher tudo</button>'+btn('Melhorar armazém','buildingUI(4)')
  ])
}
function trapCard(){
  const cap=trapCapacity(s),job=s.jobs.find(j=>j.kind==='trap'),room=cap-s.traps,n=Math.min(50,room),d=trapPlan(s,Math.max(1,n)),afford=d.cost.every((v,i)=>s.r[i]>=v)
  return '<div class="troop-info"><b>Armadilhas · '+s.traps+' / '+cap+'</b><small>Cada uma remove '+TRAP_DAMAGE+' de vida dos invasores antes do combate e é consumida.</small>'+
    (job?btn('Armadilhas em preparo · '+job.n,'job('+job.id+')'):room>0?'<small>Custo de '+n+': '+fmt(d.cost)+'</small><button class="go" data-trap="'+n+'" onclick="cmd(\'trap\',{n:'+n+'})" '+(afford?'':'disabled')+'>Preparar '+n+' armadilhas</button>':'<small>Capacidade cheia. Melhore o muro para ampliar.</small>')+'</div>'
}
// Retrato da tropa: a especialização escolhida manda; sem ela, o uniforme melhora nos degraus 4, 7 e 10.
const TROPA_RAMOS=[['','tropa_guardas','tropa_espadachins'],['','tropa_arqueiros_longos','tropa_besteiros'],['','tropa_choque','tropa_arqueiros_cavalo']]
const TROPA_DEGRAUS=[1,4,7,10]
const tropaFarda=(k,tier)=>{const n=TROPA_DEGRAUS.filter(d=>tier>=d).length;return soldiers[k]+(n>1?'_'+n:'')}
const tropaArte=k=>TROPA_RAMOS[k]?.[branchOf(s,k)]||tropaFarda(k,s.tier?.[k]||1)
const tropaFardas=k=>'<div class="tp-fardas">'+TROPA_DEGRAUS.map((d,i)=>{const t=s.tier[k],atual=t>=d&&t<(TROPA_DEGRAUS[i+1]||99);return '<span class="'+(atual?'atual':t>=d?'feita':'')+'">'+portrait(tropaFarda(k,d),'')+'<small>'+(atual?'Hoje':'Degrau '+d)+'</small></span>'}).join('')+'</div>'
function branchCard(k){
  if(!BRANCHES[k])return ''
  if((s.levels[schools[k]]||0)<BRANCH_LEVEL)return '<small>Especializações: requer '+names[schools[k]]+' '+BRANCH_LEVEL+'</small>'
  const pct=(v)=>(v>1?'+':'')+Math.round((v-1)*100)+'%'
  return [1,2].filter(b=>b!==branchOf(s,k)).map(b=>{const d=branchPlan(s,k,b),x=BRANCHES[k][b],afford=d.cost.every((v,i)=>s.r[i]>=v)
    return '<div class="tp-ramo">'+portrait(TROPA_RAMOS[k][b],'')+'<small><b>'+x.nome+'</b><br>Ataque '+pct(x.m[0])+' · Defesa '+pct(x.m[1])+' · Vida '+pct(x.m[2])+' · '+(d.block?esc(d.block):'Custo '+fmt(d.cost))+'</small></div>'+(d.block?'':'<button class="go" data-branch="'+k+'-'+b+'" onclick="cmd(\'specialize\',{i:'+k+',n:'+b+'})" '+(afford?'':'disabled')+'>Adotar '+x.nome+'</button>')}).join('')
}
function troopCard(m){
  const k=m.u,d=promotionPlan(s,k),[atk,def,hp]=unitStats(s,k),afford=d.cost.every((v,i)=>s.r[i]>=v)
  return listAction(tropaArte(k),units[k]+' · degrau '+m.tier+(branchOf(s,k)?' · '+BRANCHES[k][branchOf(s,k)].nome:''),m.home+' disponíveis · '+(s.levels[schools[k]]?'Treinamento':'Construção necessária'),'buildingUI('+schools[k]+')')+
    '<div class="troop-info">'+tropaFardas(k)+'<small>Ataque '+atk+' · Defesa '+def+' · Vida '+hp+'</small><small>Na cidade '+m.home+' · Em marcha '+m.away+' · Feridos '+m.hurt+' · Em treino '+m.queued+' · Mortos '+m.dead+'</small>'+
    (d.block?'<small>Degrau '+d.next+': '+esc(d.block)+'</small>':'<small>Custo da promoção: '+fmt(d.cost)+'</small><button class="go" data-promote="'+k+'" onclick="cmd(\'promote\',{i:'+k+',n:'+d.tier+'})" '+(afford?'':'disabled')+'>Promover para o degrau '+d.next+'</button>')+branchCard(k)+'</div>'
}
function army() {
  show(() => [
    'Tropas de defesa',
    menuBanner('infantaria','Exército do reino',shieldText(s))+
    statStrip([['Na cidade',sum(s.army)],['Em marcha',sum(s.jobs.filter(j=>j.p).flatMap(j=>j.a))],['Feridos',sum(s.hurt)]])+
    '<div class="economy-plan"><b>Capacidade militar · '+armyCommitted(s).toLocaleString('pt-BR')+' / '+armyCapacity(s).toLocaleString('pt-BR')+'</b><progress max="'+armyCapacity(s)+'" value="'+Math.min(armyCapacity(s),armyCommitted(s))+'"></progress><small>'+(armyCommitted(s)>armyCapacity(s)?'Tropas existentes preservadas; amplie a capacidade para recrutar.':armySpace(s).toLocaleString('pt-BR')+' vagas · inclui tropas em marcha, feridos e treinamento.')+'</small></div>'+
    listAction('item_march25','Marchas ativas',s.jobs.filter(j=>j.p).length+' de '+marchLimit(s)+' em uso','marchasUI()')+
    listAction('hero_lia','Formações e campanhas','Prepare a defesa e encontre desafios','strategyUI()')+
    listAction('hero_lia','Comandantes e equipamentos','Talentos, experiência e armas','officersUI()')+
    listAction('item_shield8','Defesa',shieldText(s),'defense()')+
    '<h3 class="subheading">Tropas</h3>'+
    militaryLedger(s).map(troopCard).join('')+
    '<p><small>Mortos em combate: '+sum(s.dead)+'</small></p>'+
    go('Hospital · '+sum(s.hurt)+' feridos','buildingUI(3)')+
    btn('Academia','buildingUI(8)')+btn('Classificação do reino','ranks()')
  ])
}
function mission(force = false) {
  let q = quest(s)
  const passo=s.story?.tutorial==='ativo'?storySituacao(s):null
  if(passo)return irPara(passo.alvo)
  if ((s.skip && !force) || q < 0 || !force&&jornadaProntas(s)) return missionList()
  if (s.pioneer) return irPara(jornadaDestino(s,q).ir)
  let i = [1, 1, 0, 2, -1, -1, 3, 3][q],
    j = s.jobs.find(
      (m) =>
        (m.kind === 'build' && m.i === i && [0, 2, 6].includes(q)) ||
        (q === 3 && m.q === 'train0') ||
        ([4, 5].includes(q) && m.p && same(m.p, first)) ||
        (q === 7 && m.kind === 'heal'),
    )
  if (j) return job(j.id)
  if (q === 4) {
    overview(first)
    return target(first)
  }
  if (q === 8) return center(home)
  if (i >= 0) buildingUI(i)
  else mail()
}
const searchMap=()=>provinciasUI()
function locate() {
  let p = [$('#x').valueAsNumber, $('#y').valueAsNumber]
  if (p.every((v) => Number.isInteger(v) && v >= 0 && v < size)) center(p)
  else toast('Use coordenadas de 0 a '+(size-1))
}
// Mudança de cidade para o terreno tocado: só aparecem os itens que o jogador tem e que servem aqui.
function teleportButtons(p,k,name){
  if(k!==7||name!=='Terreno livre')return ''
  const meus=itemCatalog.filter(d=>d.kind==='teleport'&&d.mode!=='aleatorio'&&itemCount(s,d.id)>0)
  if(!meus.length)return ''
  return meus.map(d=>{
    const motivo=teleportBlock(s,d.mode)||cityBlock(s,s,p,d.mode)
    return motivo?'<small>'+esc(d.name)+': '+esc(motivo==='NOT_ALLY'?'só perto de um aliado ou de um forte da aliança.':errors[motivo]||motivo)+'</small>':go(d.name+' · mudar para cá',"moveCity('"+d.id+"',["+p+"])")
  }).join('')
}
async function moveCity(item,p){
  if(!await perguntar({titulo:'Mudar a cidade para '+p.join(', ')+'?',texto:'O item será consumido.',ok:'Mudar para cá'}))return
  if(await cmd('useItem',{item,n:1,p})){closeAll();center(s.base);toast('Cidade transferida')}
}
function target(p) {
  if (same(p, s.base)) return switchMap(0)
  if (town(s,p)) return cityTarget(p)
  if (monstroEm(s,p)) return cacaAlvoUI(p)
  let { k, name, l } = ([-1,8].includes(tile(p).k)?realmTile(p):tile(p)),
    mode = k < 4 ? 'gather' : k < 6 ? 'attack' : 'scout'
  if (k === 5) return fortInfo(p)
  if (k === 6) return capitalUI()
  const marco=k===7&&marcoEm(...p);if(marco)return marcoUI(marco)
  if(k===7&&roadAt(...project(p),5))name='Estrada'
  selected = p
  show(() => [
    name + ' · ' + l,
    (k < 5
      ? portrait(worldArt(k,l), 'loot')
      : '') +
      '<b>' +
      p.join(' , ') +
      ' · ' +
      route(p).len.toFixed(1).replace('.',',') +
      ' unidades de distância · ' +
      (k === 4 ? 'Inimigos' : k < 4 && pontoOcupado(s, p) ? 'Ocupado' : 'Neutro') +
      '</b><p>' +
      marchSeconds(s,s,p,[1,0,0,0]) +
      ' s com infantaria</p>' +
      '<small>'+regionInfo(p).nome+(k===4||k===5?(ruinAt(p,s.t)?' · ruínas de hoje: '+materialName(siteReward(p,true).id)+' em dobro (castelo '+RULES.mapa.ruinaCastelo+'+, até '+RULES.mapa.ruinasPorDia+' ruínas por dia)':' · vitória rende '+materialName(siteReward(p,false).id)+' (até '+RULES.mapa.quedasPorDia+' por dia)'):'')+(k<4&&territoryBonus(s,s,p)>1?' · coleta +'+Math.round(RULES.mapa.bonusColeta*100)+'% por território aliado':'')+'</small>'+
      (k===4?postoPrevia(p,k):'')+
      (k >= 0 && k < 4 ? coletaPonto(p) : s.used[p] > s.t
        ? 'Indisponível até ' + clock(s.used[p])
        : (mode !== 'scout'
            ? go(mode === 'attack' ? 'Preparar ataque' : 'Preparar coleta', "dispatchUI('" + mode + "',[" + p + "])")
            : '') +
          (mode === 'attack' && !same(p, first) && s.region.clan >= 0 && s.levels[0] >= 2
            ? btn('Ataque conjunto', "dispatchUI('rally',[" + p + "])")
            : '') +
          btn('Explorar', "dispatchUI('scout',[" + p + "])")) +
      teleportButtons(p,k,name) +
      btn(
        s.fav.some((a) => same(a, p)) ? 'Remover favorito' : 'Salvar favorito',
        "cmd('fav',{p:[" + p + "]})",
      ),
  ])
}
// Acampamento e fortaleza: o que a luta pede antes de escolher a tropa.
function postoPrevia(p,k){
  const pede=postoRecomendado(s,s,p,k)*10,tenho=Math.min(sum(s.army),marchSize(s))*10
  return '<div class="cc-poder"><div><small>Poder recomendado</small><b>'+pede.toLocaleString('pt-BR')+'</b></div><div><small>Sua melhor marcha</small><b class="'+(tenho>=pede?'ok':'falta')+'">'+tenho.toLocaleString('pt-BR')+'</b></div></div>'+(tenho?'<p class="ma-nota">Risco com a sua tropa: '+cacaSelo(buscaRisco(s,s,p,k,buscaTropa(s)))+'</p>':'')
}
let mailPage=0, seenReports=new Set(), seenCampaign=''
function reportKey(m){return [m.id,m.t,m.title,m.kind].join('|')}
function readReportSet(){
  const campaign=(window.testServer?(s.cityName||'realm'):(s.pioneer?'pioneer':'classic'))+'-'+s.start
  if(campaign===seenCampaign)return
  seenCampaign=campaign
  try{const old=JSON.parse(localStorage['coroasRead_'+campaign]||'[]');seenReports=new Set(Array.isArray(old)?old.filter(x=>typeof x==='string'):[])}catch{seenReports=new Set()}
}
function markReport(m){
  readReportSet();seenReports.add(reportKey(m))
  const retained=s.mail.map(reportKey).filter(k=>seenReports.has(k))
  seenReports=new Set(retained)
  try{localStorage['coroasRead_'+seenCampaign]=JSON.stringify(retained)}catch{}
  hud()
}
let relatorioAberto=null
function detail(i) {
  let m = s.mail[i]
  if(!m)return toast('Relatório indisponível')
  markReport(m)
  relatorioAberto=m
  show(() => {const [titulo,html]=combatInfo(m);return [titulo,html+coletaDeNovo(m)+(postPronto()?btn('Apagar relatório','relatorioApagar(relatorioAberto)','destructive'):'')]})
}
function swapCampaign() {
  localStorage.classic = localStorage.classic === '1' ? '0' : '1'
  localStorage.removeItem('parcelCamera')
  location.reload()
}
// Interruptor dos Ajustes: rótulo, explicação curta e estado; o leitor de tela anuncia ligado ou desligado.
const chave=(rotulo,nota,ligado,acao)=>'<button type="button" class="chave" role="switch" aria-checked="'+!!ligado+'" onclick="'+esc(acao)+'"><span>'+rotulo+(nota?'<small>'+nota+'</small>':'')+'</span><i></i></button>'
// Resposta tátil curta; só com a opção ligada e em aparelho que tem motor.
// Resposta tátil: ligada de início nos aparelhos que a oferecem; desliga em Configurações.
localStorage.vib??='1'
const vibrar=p=>{if(+localStorage.vib)navigator.vibrate?.(p)}
function settings() {
  if (window.testServer)
    return show(() => [
      'Reino de teste',
      crest(-1, s.cityName, 'Conexão local · ' + s.base) +
        '<p>Partida mantida pelo servidor. O progresso offline permanece separado.</p>' +
        btn('Centralizar cidade', 'center(home)') + (gateway.adminAllowed()?btn('Moderação do chat e denúncias','moderacaoUI()'):'') + (gateway.ownerEligible?btn(gateway.adminAllowed()?'Painel administrativo':'Acesso do proprietário','ownerAccess()'):'') +
        btn('Voltar', 'closeAll()'),
    ])
  show(() => [
    'Ajustes',
    menuBanner(avatarDe(s),reinoNome(s),'Coroas de Ferro · v'+GAME_BUILD+' · Modo offline')+
    (DEV_TOOLS.habilitado?listAction('item_royal','Área do desenvolvedor','Ferramentas de teste · acesso direto offline','ownerAccess()'):'')+
    '<div class="settings-group"><h3>Áudio</h3>'+
    somAjustes()+'</div><div class="settings-group"><h3>Imagem e experiência</h3>'+
    chave('Legendas dos ícones','Nomes sob as medalhas e as construções',localStorage.iconLabels==='1','toggleIconLabels()')+
    chave('Movimento reduzido','Limita a cidade a 30 quadros por segundo',low,'low=!low;localStorage.low=+low;syncMenuMotion();syncFx();render()')+
    chave('Efeitos visuais reduzidos','Sem partículas nem itens voando',localStorage.fxr==='1',"localStorage.fxr=+(localStorage.fxr!=='1');syncFx();render()")+
    '<div class="row"><label>Qualidade gráfica</label><select aria-label="Qualidade gráfica" onchange="setGraphicMode(this.value)">'+[['auto','Automática'],['ultra','Ultra'],['high','Alto'],['medium','Equilibrado'],['eco','Econômico']].map(([k,v])=>'<option value="'+k+'" '+(graphicMode===k?'selected':'')+'>'+v+'</option>').join('')+'</select></div><small class="nota-ajuste">Automática mede o aparelho e ajusta sozinha. Ultra amplia detalhes e população. Alto prioriza movimento. Equilibrado reduz fumaça e partículas. Econômico poupa bateria.</small>'+
    chave('Ciclo de luz','Manhã, tarde e noite sobre a cidade',cinematicLight,'cinematicLight=!cinematicLight;localStorage.light=+cinematicLight;sceneBirth=performance.now();render()')+
    chave('Clima animado','Chuva e folhas ao vento',weatherEnabled,'weatherEnabled=!weatherEnabled;localStorage.weather=+weatherEnabled;render()')+
    chave('Vibração','Resposta ao concluir, receber e confirmar',+localStorage.vib,'localStorage.vib=+!Number(localStorage.vib);vibrar(20);render()')+vozAjuste()+'</div>'+
    (typeof storySettings==='function'?storySettings():'')+
    '<div class="settings-group"><h3>Partida</h3>'+
    btn(localStorage.classic==='1'?'Voltar ao Vale de Madeira':'Abrir campanha anterior','swapCampaign()')+
    btn('Restaurar câmera','cams=defaultCamera();saveCam();closeAll()')+
    btn('Exportar partida','backup()')+
    btn('Importar partida',"document.querySelector('#file').click()")+
    btn('Recuperar cópia anterior',"restore('backup')")+
    btn('Medições locais','metricasUI()')+btn('Reiniciar partida',"restore(localStorage.classic==='1'?newWorld(Date.now()):pioneerWorld(Date.now()))",'destructive')+'</div>'
  ])
}
async function backup() {
  try {
    const latest=await gateway.obterEstado(),body=JSON.stringify(latest)
    if(window.Android)return Android.save(body)
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([body],{type:'application/json'}))
    a.download=latest.pioneer?'Valedouro-Madeira.json':'Valedouro-Classico.json'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),2000)
  }catch{toast('Não foi possível exportar a partida.')}
}
async function restore(data) {
  try {
    if(data!=='backup'){
      check(data&&typeof data==='object')
      scrubText(data)
      let good=false
      try{good=valid(migrate(data))}catch{}
      if(!good){
        const fixed=repairSave(data)
        check(fixed)
        if(!await perguntar({titulo:'Importar a versão reparada?',texto:'A cópia tem dados inválidos. O restante do progresso é mantido.',ok:'Importar'}))return
        data=fixed.world
      }
    }
    const currentClassic=localStorage.classic==='1'
    const classic=data==='backup'?currentClassic:!data.pioneer
    const campaign=classic?'Clássica':'Vale de Madeira'
    if(!await perguntar({titulo:'Substituir o progresso da campanha '+campaign+'?',texto:'A outra campanha é preservada.',ok:'Substituir',perigo:true}))return
    const target=classic===currentClassic?gateway:new LocalGateway(classic)
    await target.run(null,data)
    localStorage.classic=classic?'1':'0'
    localStorage.removeItem('parcelCamera')
    location.reload()
  }catch{toast('Cópia inválida ou indisponível')}
}
$('#file').onchange=async(e)=>{
  const file=e.target.files[0]
  e.target.value=''
  if(!file)return
  try{
    if(file.size>32*1024*1024)throw Error('SIZE')
    await restore(JSON.parse(await file.text()))
  }catch{toast('Arquivo inválido')}
}
function failure() {
  if (window.testServer) return gateway.off()
  show(() => [
    'Falha ao salvar',
    '<p>O armazenamento não respondeu ou os dados estão inválidos.</p>' +
      btn('Tentar novamente', 'location.reload()') +
      btn('Recuperar cópia anterior', "restore('backup')") +
      btn('Importar cópia', "document.querySelector('#file').click()"),
  ])
}
let realmCoordKey='',realmCoordPending=false
function updateRealmCoordinates(){
  if(!world)return
  const p=inverse(cams[1][0],cams[1][1]),key=p.join(',')
  if(realmCoordKey===key&&document.querySelector('#mini-current'))return
  realmCoordKey=key
  const a=document.querySelector('#settlement'),b=document.querySelector('#mini-current'),c=document.querySelector('#mini b')
  const placa=a?.querySelector('.coordinate-pair');if(placa)placa.textContent=p.join(' · ')
  if(b){const [x,y]=reinoMiniNo(p);b.style.left=x+'%';b.style.top=y*.654+'%'}
  if(c)c.textContent=p.join(' · ')
  provinciaTravessia(p)
}
function queueRealmCoordinates(){
  if(realmCoordPending)return
  realmCoordPending=true
  requestAnimationFrame(()=>{realmCoordPending=false;updateRealmCoordinates()})
}
function zoom(x, y, f, dx = 0, dy = 0) {
  if(!s||![x,y,f,dx,dy].every(Number.isFinite)||f<=0)return
  cancelLot()
  let c = cams[world],
    old = scaleNow()
  c[2] = Math.max(world ? realmFitZoom() : cityFitZoom(), Math.min(world ? worldZoomMax : CITY_ZOOM_MAX, c[2] * f))
  let k = scaleNow()
  c[0] += (x - W / 2) * (1 / old - 1 / k) - dx / old
  c[1] += (y - H / 2) * (1 / old - 1 / k) - dy / old
  if (world) {
    camLimita(c)
  } else {
    clampTownCamera()
  }
  if(world){queueRealmCoordinates();if(typeof acordaQuadro==='function')acordaQuadro()}
}
cv.onwheel = (e) => {
  e.preventDefault()
  stopCamera()
  zoom(e.x, e.y, Math.exp(-e.deltaY * 0.001))
  saveCam()
}
// Toque longo num lote: destaca e informa o que falta para liberá-lo.
const LOT_HOLD=450
let lotTimer=0,lotHeld=false
function cancelLot(){clearTimeout(lotTimer);lotTimer=0}
function startLotHold(e){
  cancelLot();lotHeld=false
  if(world||placement||points.size!==1)return
  const x=e.x,y=e.y
  lotTimer=setTimeout(()=>{
    if(world||placement||panel||drag||points.size!==1||!s)return
    const [wx,wy]=worldPoint(x,y),predio=predioNoPonto(wx,wy)
    if(predio!==null){lotHeld=true;arrastoIniciar(predio,e);return}
    const id=lotAt(wx,wy);if(!id)return
    lotPick={id,at:performance.now()};lotHeld=true
  },LOT_HOLD)
}
cv.oncontextmenu=(e)=>e.preventDefault()
// Um toque que o sistema não encerra ficaria "preso" e faria todo toque seguinte parecer uma pinça.
cv.onlostpointercapture=(e)=>{clearTimeout(lotTimer);points.delete(e.pointerId);if(placement?.arrasto?.id===e.pointerId)arrastoSoltar(true)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelLot();arrastoSoltar(true);points.clear()}})
let dragTrail=[],pinched=false // depois de uma pinça, o dedo restante não arrasta o prédio em posicionamento
addEventListener('keydown',e=>{if(e.key==='Escape'){cancelLot();lotPick=null}})
cv.onpointerdown = (e) => {
  if(!s)return
  cv.setPointerCapture(e.pointerId)
  stopCamera();dragTrail=[[e.timeStamp,e.x,e.y]]
  points.set(e.pointerId, e)
  drag = points.size > 1
  pinched = drag
  down = e
  // No posicionamento, pegar o próprio prédio arrasta; tocar fora dele continua movendo a câmera. Dois dedos: zoom.
  if(placement&&!world){if(drag)arrastoSoltar(true);else if(!placement.arrasto)arrastoPegar(e)}
  startLotHold(e)
}
cv.onpointermove = (e) => {
  let a = points.get(e.pointerId)
  if (!a || !s) return
  let b = [...points.values()].find((p) => p !== a)
  if (Math.hypot(e.x - down.x, e.y - down.y) > 6) drag = true
  if (drag) cancelLot()
  if(placement?.arrasto&&!b){if(drag)arrastoMover(e);points.set(e.pointerId,e);return}
  if (drag) {
    if (b)
      zoom(
        (e.x + b.x) / 2,
        (e.y + b.y) / 2,
        Math.hypot(e.x - b.x, e.y - b.y) / Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
        (e.x - a.x) / 2,
        (e.y - a.y) / 2,
      )
    else {zoom(e.x, e.y, 1, e.x - a.x, e.y - a.y);dragTrail.push([e.timeStamp,e.x,e.y]);if(dragTrail.length>6)dragTrail.shift()}
    if (b) dragTrail=[]
  }
  points.set(e.pointerId, e)
}
cv.onpointercancel = (e) => {
  cancelLot()
  arrastoSoltar(true)
  points.clear()
  drag = true
}
cv.onpointerup = (e) => {
  clearTimeout(lotTimer)
  points.delete(e.pointerId)
  if(placement?.arrasto?.id===e.pointerId)arrastoSoltar()
  if(points.size===1)down=[...points.values()][0]
  // Inércia: só depois de um arraste rápido com um dedo, sem pinça.
  if(!world&&!placement&&drag&&!pinched&&!low&&!points.size&&dragTrail.length>2){
    const p=dragTrail[0],q=dragTrail.at(-1),dt=q[0]-p[0]
    if(dt>0&&e.timeStamp-q[0]<60){const vx=(q[1]-p[1])/dt,vy=(q[2]-p[2])/dt,v=Math.hypot(vx,vy),m=v>1.8?1.8/v:1;if(v>.15)camInertia={vx:vx*m,vy:vy*m,at:performance.now()}}
  }
  saveCam()
}
cv.onclick = (e) => {
  if (lotHeld) { lotHeld=false; return }
  if (placement && !drag) return updatePlacement(e.x, e.y)
  if (drag || !s || placement || !Number.isFinite(z) || z<=0) return
  if(world&&marchaToque(e.x,e.y))return
  if(buscaFoco)buscaFecha()
  let open = pickSprite(e.x, e.y)
  if (open) { cancelLot(); lotPick=null; return open() }
  closeRing()
  if (world) {
    let p = inverse(cams[1][0] + (e.x - W / 2) / z, cams[1][1] + (e.y - H / 2) / z)
    if (p.every((v) => v >= 0 && v < size)) target(p)
  } else lotPick=null
}
gateway.assinarEventos((next) => {
  if (s && !panel && next.mail[0]&&(!s.mail[0]||next.mail[0].id!==s.mail[0].id||next.mail[0].title!==s.mail[0].title||next.mail[0].t!==s.mail[0].t)) {
    const m=next.mail[0],avisa=()=>toast(m.title + ' · Consulte o correio')
    // Quem está olhando a luta vê o desfecho nela; o aviso espera o último golpe.
    if(m.alvo&&m.battle&&cacaVista(m))setTimeout(avisa,CACA.combateMs-1200)
    else avisa()
    somCarta(next.mail[0])
    vibrar(90)
  }
  // Ameaças: marchas contra a cidade e contra os pontos onde há tropa colhendo.
  const ameacas=w=>[...invasionList(w),...ataquesAosPontos(w)],incoming=ameacas(next),previousThreats=s?new Set(ameacas(s).map(x=>x.key)):new Set(),nova=incoming.find(x=>!previousThreats.has(x.key))
  if(nova){
    tocar('alerta');toast(nova.ponto?'Farol: ataque a caminho do seu ponto de coleta':'Farol: marcha hostil detectada · Verifique a vigilância')
    vibrar([120,100,120])
  }
  let updated = s && (next.v !== s.v || incoming.map(x=>x.key).join('|')!==ameacas(s).map(x=>x.key).join('|') || (panel&&$('#capitalPanel')&&(next.cup.start!==s.cup.start||next.cup.owner!==s.cup.owner||next.cup.events.length!==s.cup.events.length||next.cup.events.at(-1)?.t!==s.cup.events.at(-1)?.t||next.cup.entries.length!==s.cup.entries.length||next.cup.done!==s.cup.done||next.court.holders.some((v,i)=>v!==s.court.holders[i]))))
  newVisualEvent(s, next)
  confirmedAt = performance.now()
  const previous=s
  s = next
  marchaRegistra(previous,next)
  hud()
  if(typeof drawRing==='function')drawRing()
  pulseResourceChanges(previous,next)
  fxMudanca(previous,next)
  if (placement && updated) refreshPlacement()
  if(typeof storyTick==='function')storyTick()
  updateJobMeters()
  if (updated && panel && !$('#estimate') && !$('#x') && !$('#adminForm') && !$('#ownerKey') && !$('#itemQty') && !$('#trainQty') && !$('[data-rascunho]') && !sending) renderSuave()
  liveMenu()
})
gateway.onRecover=()=>toast('Um dado inválido foi corrigido. A cópia original foi guardada.')
// A próxima consulta cai no instante em que uma marcha chega: a luta começa do começo e a chegada não atrasa.
function proximaConsulta(){
  if(!s)return 800
  const agora=s.t+Math.max(0,performance.now()-confirmedAt);let ms=800
  for(const j of s.jobs)if(j.p){const falta=j.end-agora+20;if(falta>0&&falta<ms)ms=falta}
  return Math.max(60,ms)
}
async function poll() {
  try {
    // Durante o arraste a consulta espera: ler e validar a partida roubaria quadros do gesto.
    const agora=performance.now(),ocupado=!window.testServer&&!world&&(points.size>0||agora-camMovedAt<260)&&agora-confirmedAt<2500
    if (!document.hidden&&!ocupado) await gateway.obterEstado()
    setTimeout(poll, window.testServer ? 950 : ocupado ? 160 : proximaConsulta())
  } catch {
    if (window.testServer) setTimeout(poll, 1200)
    else failure()
  }
}
poll()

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
      .map((v, k) => (v ? v + ' ' + labels[k].toLowerCase() : ''))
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
function audioVolume(key,fallback){const n=Number(localStorage[key]??fallback);return Number.isFinite(n)?Math.max(0,Math.min(1,n)):fallback}
function sound(seq) {
  if (!ac || !audioVolume('fx',.6)) return
  seq.forEach((f, i) => {
    let o = ac.createOscillator(),
      a = ac.createGain(),
      t = ac.currentTime + i * 0.095
    o.type = 'triangle'
    o.frequency.value = f
    a.gain.setValueAtTime(Math.max(.001,.15 * audioVolume('fx',.6)), t)
    a.gain.exponentialRampToValueAtTime(0.001, t + 0.32)
    o.connect(a).connect(ac.destination)
    o.start(t)
    o.stop(t + 0.34)
  })
}
document.addEventListener('pointerdown', () => {
  if (ac) {if(ac.state==='suspended')ac.resume().catch(()=>{});return}
  try{ac=new AudioContext()}catch{return}
  let k = 0
  setInterval(() => {
    if (!audioVolume('music',0) || document.hidden) return
    let a = ac.createGain(),
      o = ac.createOscillator()
    o.frequency.value = [147, 220, 294, 349, 330, 220, 196, 165][k++ % 8]
    o.connect(a).connect(ac.destination)
    a.gain.value = Math.max(.001,.055*audioVolume('music',0))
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
  aside.oninput=null
  shade.hidden=false
  modalState(true)
  render()
  aside.scrollTop=0
  animateMenu(wasOpen)
  aside.focus({preventScroll:true})
}
function render() {
  if (!panel) return
  let [title, html] = panel()
  const [tone,emblem]=menuTheme(title,html)
  aside.dataset.tone=tone
  const land=textures.get('Vale')
  if(land)aside.style.setProperty('--landscape','url("'+land.src+'")')
  aside.innerHTML =
    '<h2>' +
    (stack.length ? '<button class="back-control" aria-label="Voltar" onclick="prev()">‹</button>' : '') +
    (emblem&&textures.has(emblem)?'<span class="menu-emblem" aria-hidden="true">'+portrait(emblem,'')+'</span>':'') +
    '<span class="menu-heading"><span id="menuTitle" class="menu-title">' +
    esc(title) +
    '</span></span><button aria-label="Fechar" onclick="closeAll()">×</button></h2>' +
    html
  decorateVisualMenus()
  if($('#estimate')&&window.refreshMarch)window.refreshMarch()
  for(const b of aside.querySelectorAll('.catalog-filters button,.invTabs .invTab'))b.setAttribute('aria-pressed',String(b.classList.contains('active')))
}
function prev() {
  if (!stack.length) return closeAll()
  show(stack.pop(), false)
}
function closeAll() {
  shade.hidden=true
  modalState(false)
  panel=null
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
const errors = {
  REUSED_ID: 'Este pedido já foi processado. Atualize a tela e tente novamente.',
  SAVE: 'Não foi possível validar ou salvar a partida. Nenhuma alteração foi confirmada.',
  EXPIRED: 'O pedido expirou ou já foi encerrado.',
  TREATY: 'Pacto ativo ou invasão em andamento.',
  CUP: 'A disputa está indisponível ou a marcha chegaria tarde demais.',
  IMPERIAL_SHIELD:'Campo protetor imperial: somente expedições autorizadas para a capital durante a guerra do trono.',
  PROTECTED: 'Destino protegido.',
  NO_ALLY: 'Nenhum aliado disponível no momento.',
  SHIELD: 'Confirme a perda do Escudo da Paz.',
  STALE_VERSION: 'A cidade mudou. Confira e tente novamente.',
  QUEUE_BUSY: 'Fila ocupada. Aguarde ou use um acelerador.',
  INSUFFICIENT_RESOURCES: 'Recursos insuficientes. Use a reserva do inventário.',
  EMPTY: 'Nada para recolher ou armazém cheio.',
  PARCEL: 'Área ocupada ou fora do terreno disponível.',
  REQUIREMENT: 'Complete os requisitos.',
  DEMOLITION_CONFIRM:'Confirme a demolição.',
  DEMOLITION_BLOCKED:'A demolição não é permitida agora. Confira os requisitos.',
  INVALID: 'Ação indisponível.',
  FORBIDDEN:'Acesso administrativo bloqueado.',
  ROYAL:'Nomeação indisponível: confirme o cargo, a elegibilidade e a fase do torneio.',
  ARMY_CAPACITY:'Limite total de tropas atingido. Melhore o castelo, edifícios militares ou a Praça de Reunião.',
  TERRITORY_CAPACITY:'Limite de territórios atingido. Melhore o castelo e a embaixada.',
  ITEM_EMPTY:'Itens insuficientes.',
  ITEM_LIMIT:'Limite de armazenamento do item atingido.',
  ITEM_TARGET:'O item não pode ser usado neste destino.',
  STORE_LIMIT:'Créditos, estoque diário ou requisito de nível insuficientes.',
}
let confirmedAt = 0
let sending = false
async function cmd(type, payload = {}) {
  if (sending || (window.testServer && !gateway.ready)) return
  sending = true
  try {
    let { r } = await gateway.enviarComando({
      commandId: typeof crypto.randomUUID==='function'?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join(''),
      worldId: 'vale-01',
      expectedVersion: s.v,
      type,
      payload,
    })
    if (r.error) {
      if (panel && !$('#estimate')) render()
      toast(errors[r.error] || 'Não foi possível concluir esta ação. Tente novamente.')
      return false
    }
    sound(
      { collect: [440, 660, 880], march: [110, 82, 110, 82], build: [99, 160], boost: [400, 800] }[
        type
      ] || [320, 490],
    )
    if ((['fav','reward','pending','useItem','dailyItem','claimDaily','claimWeekly','claimLord','royalAppoint','capitalWithdraw','signup','admin','give','help','allianceBuy','formation'].includes(type)||type==='recall'&&$('#capitalPanel')) && panel) render()
    else closeAll()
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
    if(type==='allianceBuy')toast('Item adicionado ao inventário')
    if(type==='give')toast('Contribuição registrada · créditos recebidos')
    if(type==='claimDaily'||type==='claimWeekly'||type==='claimLord')toast('Recompensas adicionadas ao inventário')
    if (type === 'collect') {
      toast('Recolhido · ' + fmt(r.changes[0].d))
      collectVisual(r.changes[0].d)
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
  world = k
  lastHud = ''
  closeAll()
  hud()
}
function focusCapital(){const [x,y]=project(capital),sh=imperialShield;cams[1]=[x,y+sh.cy,Math.max(.10,Math.min(1.15,(W-26)/(sh.rx*2),(H-200)/(sh.ry*2)))];switchMap(1);saveCam()}
function realmFitZoom(){return Math.max(worldZoomMin,Math.min((W-28)/(size*160),Math.max(100,H-180)/(size*80)))}
function focusRealm(){const mid=(size-1)/2;cams[1]=[...project([mid,mid]),realmFitZoom()];switchMap(1);saveCam()}
function zoomStep(f){
  if(!world&&!low){
    const c=cams[0],targetZ=Math.max(townMinZoom(),Math.min(4.5,c[2]*f))
    animateTownCamera(c[0],c[1],targetZ,190)
    return
  }
  zoom(W/2,H/2,f);saveCam()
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
}
function jobName(j) {
  if (j.kind === 'hold') return j.action==='gather'?'Coletando recursos':j.action==='assist'?'Reforço em posição':'Domínio da capital'
  if (j.start > s.t) return 'Reunião'
  return {
    build: j.demolition?'Demolição · '+names[j.i]:names[j.i],
    tech: research[j.i],
    train: units[j.i],
    heal: 'Tratamento',
    out: 'Marcha',
    back: 'Retorno',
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
function construction() {
  let filter='all'
  show(() => {
    const choices = names
      .map((name, i) => {
        const d = plan(s, i),
          l = s.levels[i],
          job = s.jobs.find((j) => j.kind === 'build' && j.i === i),
          locked = d.req.length && !l
        const sizeText = s.layout ? parcelName(i) + ' · ' + parcelSizes[i] + '×' + parcelSizes[i] : ''
        const label = job
          ? (job.demolition?'Em demolição':'Em construção')
          : l
            ? 'Nível ' + l+(l===MAX_LEVEL?' · Máximo':'')
            : locked
              ? 'Requer ' + names[d.req[0][0]] + ' ' + d.req[0][1]
              : secs(d.sec * 1000)
        return {
          i,
          rank: job ? 0 : l ? 2 : locked ? 3 : 1,
          html:
            '<button class="constructionCard ' +
            (locked ? 'locked' : job ? 'in-progress' : l ? 'built' : 'available') +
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
            '</span></button>',
        }
      })
      .sort((a, b) => a.rank - b.rank || a.i - b.i)
    window.setBuildFilter=value=>{filter=value;render();animateCards()}
    const list=choices.filter(c=>filter==='all'||(filter==='ready'?c.rank===1||c.rank===0:filter==='built'?c.rank===2:c.rank===3))
    return [
      'Construções',
      '<div class="catalog-head"><span title="Nível do castelo" aria-label="Nível do castelo">'+portrait('medal_city','summary-medal')+'<b>' +
        s.levels[0] +
        '</b></span><span title="Construções existentes" aria-label="Construções existentes">'+portrait('medal_build','summary-medal')+'<b>' +
        sum(s.levels.map((l) => +!!l)) +
        ' / 16</b></span></div><div class="catalog-filters">'+
        [['all','Todas'],['ready','Disponíveis'],['built','Construídas'],['locked','Bloqueadas']].map(([k,label])=>btn(label,"setBuildFilter('"+k+"')",k===filter?'active':'')).join('')+
        '</div><div class="constructionGrid">' +
        list.map((c) => c.html).join('') +
        (!list.length?'<div class="invEmpty" style="grid-column:1/-1">Nenhuma construção nesta categoria.</div>':'') +
        '</div>' +
        (s.layout
          ? '<div class="civic-shortcuts">' +
            btn(portrait('mercado', 'thumb') + 'Recursos', 'resources()') +
            btn(portrait('taverna', 'thumb') + 'Itens', 'bag()') +
            btn(portrait('ferraria', 'thumb') + 'Comandantes', 'officersUI()') +
            '</div>'
          : ''),
    ]
  })
}
function toggleGrid() {
  showGrid = !showGrid
  cacheKey = ''
  lastHud = ''
  hud()
}
function focusTownOverview(){
  const fb=fortressBounds(),targetZ=townMinZoom()
  animateTownCamera(fb.cx,fb.cy-35,targetZ,300)
  lastHud='';hud()
}
function recenterTown() {
  const [x, y] = buildingPosition(s, 0)
  animateTownCamera(x, y + 45, 1, 260)
  lastHud=''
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
function jobMeter(j) {
  return '<progress class="work-meter" data-job-meter="' + j.id + '" max="1" value="0"></progress>'
}
function compactNumber(n){
  if(n<100000)return n.toLocaleString('pt-BR')
  return (n>=1000000?n/1000000:n/1000).toLocaleString('pt-BR',{maximumFractionDigits:1})+(n>=1000000?' mi':' mil')
}
function researchBenefit(i,n){
  if(i===0)return n<=2?(1+n)+' marchas simultâneas':'3 marchas · +'+(logisticsExtra(n)*5)+'% carga · +'+(logisticsExtra(n)*3)+'% velocidade'
  return i===1?'+'+Math.round(economyBonus(n)*1000)/10+'% produção':'+'+Math.round(doctrineBonus(n)*1000)/10+'% ataque e defesa'
}
function progressionUI(){
  show(()=>{
    const l=lordLevel(s),xp=s.lordXP,castle=s.levels[0],floor=lordXPFor(l),goal=lordXPFor(Math.min(LORD_MAX,l+1)),next=(s.lordClaimed+1)*5,
      req=plan(s,0).req,ready=next<=l,prize=next<=LORD_MAX?lordPrize(next):null
    const fmtNum=n=>n.toLocaleString('pt-BR')
    const phases=[['Fundação',1,10],['Expansão',11,20],['Domínio',21,30],['Soberania',31,40]]
    return ['Evolução do governante',
      menuBanner('hero_governor',s.cityName||'Valedouro','Governante · Nível '+l+' / '+LORD_MAX+' · '+residentCount(castle).toLocaleString('pt-BR')+' habitantes')+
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
  const key=[s.cityName,Math.floor((s.t-s.start)/day),warning(),unreadMail(),s.v,world,fold,showGrid,world?!!realmMiniImage:false,...s.jobs.map(j=>secs(Math.max(0,(j.start>s.t?j.start:j.end)-s.t))),stock].join()
  if(key===lastHud){if(world)updateRealmCoordinates();updateJobMeters();return}
  lastHud=key
  focusId=s.skip?-1:s.pioneer?guidance[q]:[1,1,0,2,-1,-1,3,3][q]
  setHud($('#settlement'),world?'<span class="coordinate-pair">'+cur.join(' · ')+'</span>':portrait('medal_city','settlement-medal')+'<b>'+s.levels[0]+'</b><span class="icon-caption">'+esc(s.cityName||'Valedouro')+'</span>')
  setHud($('header'),
    iconControl('Poder '+power(s)+' · Governante nível '+lordLevel(s),'hero_governor','progressionUI()','<span class="profile-level">'+lordLevel(s)+'</span><span class="resourceAmount">'+compactNumber(power(s))+'</span>','governor-hud','Poder')+
    s.r.map((v,i)=>iconControl(goods[i]+' '+v,materials[i],'resources()','<span class="resourceAmount">'+compactNumber(v)+'</span>','resource-hud',goods[i])).join('')+
    iconControl('Ajustes','medal_settings','settings()','','hud-settings'))
  const invasions=invasionList()
  const threat=invasions.length?iconControl('Invasão a caminho','medal_army','defense()',navCount(invasions.length),'danger threat-medal'):''
  setHud($('#tasks'),threat+
      (!world?iconControl('Construir','medal_build','construction()','','buildMenu'): '')+
      iconControl('Filas de atividades','medal_queue','queueCenter()',navCount(s.jobs.length),'queue-medal')+
      iconControl('Eventos','medal_event','activityUI()',navCount(ready,true),'eventsMenu')+
      (fold?'':s.jobs.slice(0,2).map(j=>{
        const label=jobName(j),art=j.kind==='build'?site(j.i,s.levels[j.i]||1):j.kind==='tech'?'academia':j.kind==='train'?soldiers[j.i]:j.kind==='heal'?'item_medkit':'medal_army'
        return '<button class="jobCard" aria-label="'+esc(label)+'" title="'+esc(label)+'" data-hint="'+esc(label)+'" onclick="job('+j.id+')">'+portrait(art,'job-medal')+'<span class="job-timer">'+secs((j.start>s.t?j.start:j.end)-s.t)+'</span>'+jobMeter(j)+'<span class="icon-caption">'+esc(label)+'</span></button>'
      }).join('')))
  let right=world?
      '<button id="mini" onclick="searchMap()" aria-label="Buscar coordenadas" title="Buscar coordenadas" data-hint="Buscar coordenadas"><i class="mini-capital" style="left:'+(capital[0]/(size-1)*100)+'%;top:'+(capital[1]/(size-1)*75)+'%"></i><i class="mini-home" style="left:'+(home[0]/(size-1)*100)+'%;top:'+(home[1]/(size-1)*75)+'%"></i><i id="mini-current" style="left:'+cur[0]/(size-1)*100+'%;top:'+cur[1]/(size-1)*75+'%"></i><b>'+cur.join(' · ')+'</b></button>'+
      iconControl('Centralizar na minha cidade','medal_city','center(home)')+iconControl('Fortes e territórios','medal_target','landUI()')+iconControl('Capital Imperial','medal_crown','focusCapital()')+
      '<div class="maptools realm-zoom"><button class="maptool" aria-label="Diminuir zoom" onclick="zoomStep(.8)">−</button><button class="maptool" aria-label="Aumentar zoom" onclick="zoomStep(1.25)">+</button></div>'+
      iconControl('Reino inteiro','medal_map','focusRealm()','','realm-overview')
    :(stock?iconControl('Recolher '+stock+' recursos','medal_collect',"cmd('collect')",navCount(stock,true),'collect-medal'):'')+
      (s.layout?iconControl('Exibir lotes','medal_grid','toggleGrid()',showGrid?'<span class="state-dot">✓</span>':'','maptool')+iconControl('Centralizar salão do trono','medal_target','recenterTown()','','maptool')+iconControl('Visão da fortaleza','medal_map','focusTownOverview()','','maptool')+'<div class="maptools town-zoom"><button class="maptool" aria-label="Diminuir zoom" onclick="zoomStep(.8)">−</button><button class="maptool" aria-label="Aumentar zoom" onclick="zoomStep(1.25)">+</button></div>':'')
  $('#region').classList.toggle('realm-tools',!!world)
  setHud($('#region'),right)
  const task=s.jobs.find(j=>j.kind==='build'&&j.i===focusId)
  const objective=task?jobName(task)+' · '+secs(task.end-s.t):s.skip||q<0?'Missões':(s.pioneer?chapters:quests)[q]
  const goalArt=Number.isInteger(focusId)&&focusId>=0?site(focusId,s.levels[focusId]||1):'medal_book'
  setHud($('footer'),
    '<button id="mission" aria-label="'+esc(objective)+'" title="'+esc(objective)+'" data-hint="'+esc(objective)+'" onclick="mission()">'+portrait(goalArt,'objective-art')+'<span class="objective-signal"></span><span class="icon-caption">'+esc(objective)+'</span>'+(task?'<b>'+secs(task.end-s.t)+'</b>':'')+'</button>'+
    iconControl('Missões','medal_book','missionList()',navCount(s.reward<(q<0?(s.pioneer?chapters:quests).length:q)||s.lordClaimed<Math.floor(lordLevel(s)/5)?1:0,true),'book')+
    iconControl('Correio','medal_mail','mail()',navCount(unreadMail()),'navMedal')+
    iconControl('Exército','medal_army','army()','','navMedal')+
    '<button id="switch" class="icon-control navMedal" aria-label="'+(world?'Cidade':'Reino')+'" title="'+(world?'Cidade':'Reino')+'" data-hint="'+(world?'Cidade':'Reino')+'" onclick="switchMap(1-world)">'+portrait(world?'medal_city':'medal_map','medal-art')+'<span class="icon-caption">'+(world?'Cidade':'Reino')+'</span></button>'+
    iconControl('Itens','medal_bag','bag()',navCount(inventoryCount(),true),'navMedal')+
    iconControl('Aliança','medal_alliance','alliance()','','navMedal'))
  updateJobMeters()
}
function cost(d) {
  const costs=d.cost.map((v,i)=>v?'<div class="cost-item '+(v>s.r[i]?'insufficient':'')+'">'+portrait(materials[i],'')+'<span>'+esc(goods[i])+'<b>'+v.toLocaleString('pt-BR')+'</b><span>Em posse: '+s.r[i].toLocaleString('pt-BR')+'</span></span></div>':'').join('')
  return '<div class="cost-panel"><div class="cost-top"><span>Recursos necessários</span><b>◷ '+secs(d.sec*1000)+'</b></div><div class="cost-list">'+(costs||'<small>Sem custo</small>')+'</div></div>'
}
function confirmOrder(type,id){
  const j=s.jobs.find(x=>x.id===id);if(!j)return toast('Atividade concluída.')
  if(confirm(j.demolition?'Cancelar a desmontagem? O edifício manterá seu nível atual.':type==='recall'?(j.kind==='hold'&&j.action==='gather'?'Retornar agora com a carga já coletada?':'Recolher a expedição antes de chegar ao destino?'):'Cancelar a atividade? Você recuperará 80% dos recursos.'))return cmd(type,{i:id})
}
function job(id) {
  show(() => {
    let j = s.jobs.find((m) => m.id === id)
    if (!j) return ['Concluído', btn('Voltar', 'prev()')]
    const art=j.kind==='build'?constructionIllustration(j):j.kind==='tech'?'academia':j.kind==='train'?soldiers[j.i]:j.kind==='heal'?'item_medkit':'item_march25'
    return [
      jobName(j),
      '<div class="job-hero">'+(j.kind==='build'?'<img draggable="false" alt="" class="job-art" data-construction-art="'+id+'" data-art-id="'+art+'" src="'+textures.get(art).src+'">':portrait(art,'job-art'))+'<div>'+(j.kind==='build'?'<small data-construction-phase="'+id+'">'+workLabel(j)+'</small>':'')+'<small>' +(j.start>s.t?'Aguardando partida':'Tempo restante')+'</small><b class="job-clock" data-job-time="'+id+'">'+secs(j.end-s.t)+'</b><small>'+new Date(j.end).toLocaleDateString('pt-BR')+' · '+clock(j.end)+'</small></div></div>'+
      (j.start>s.t?'<p>Partida às '+clock(j.start)+' · '+lord(j.partner)+'</p>':'')+
        jobMeter(j) +
        (j.p
          ? '<p>' +
            j.q +
            ' · ' +
            fmt(j.a, units) +
            '</p>' +
            btn('Ver destino ' + j.p, 'center([' + j.p + '])') +
            (j.kind==='hold'&&j.action==='gather'?'<div class="strategy-panel"><small data-gather="'+id+'">Coletado até agora: '+fmt(gatheredSoFar(j,s.t))+'</small><small>Carga prevista: '+fmt(j.loot)+'</small></div>'+btn('Recolher carga parcial e voltar', "confirmOrder('recall',"+id+")"):'') +
            (j.kind === 'out' ? btn('Chamar de volta', "confirmOrder('recall'," + id + ')') : '') + (itemJobs(s,itemsById.march25).some(x=>x.id===id)?btn('Acelerar marcha','bag('+id+')'):'')
          : (s.region.clan >= 0 && !j.helped
              ? btn('Pedir ajuda da aliança', "cmd('help',{i:" + id + '})')
              : '') +
            go('Usar aceleradores', 'bag('+id+')') +
            btn(
              j.demolition?'Cancelar demolição':'Cancelar · recuperar ' + fmt(j.cost.map((v) => Math.floor(v * 0.8))),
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
    visual('demo_'+constructionKeys[i]+'_1',d.target?'Reduzir para o nível '+d.target:'Remover a construção','Desmontagem · '+secs(d.sec*1000))+
    '<p>Esta ação ocupa uma fila de obra. Não devolve recursos; a reconstrução de níveis já alcançados não dá experiência nem recompensas repetidas.</p>'+
    '<p>'+(d.target?'O nível será reduzido somente ao concluir a desmontagem.':'O lote ficará livre depois da retirada do entulho.')+'</p>'+
    go('Confirmar demolição',"cmd('demolish',{i:"+i+",n:"+(d.target+1)+",confirm:true})")+btn('Voltar','prev()')])
}
function buildingUI(i) {
  show(() => {
    let d = plan(s, i),
      l = s.levels[i],
      u = schools.indexOf(i),
      a = [1, 5, 6, 7].indexOf(i),
      j = s.jobs.find(m=>m.kind==='build'&&(m.i===i||!freeBuildQueue(s))),
      extra = ''
    if (a >= 0 && l)
      extra =
        '<p>' +
        goods[a] +
        ' · ' +
        rate(s, a) +
        '/h</p>' +
        collectButton(a)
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
          : trainingControls(u,s.pioneer&&u===0&&s.trained===0?30:10))
    }
    if (i === 3)
      extra =
        '<p>' +
        sum(s.hurt) +
        ' feridos · ' +
        beds(s) +
        ' leitos</p>' +
        (l && sum(s.hurt)
          ? (healMax(s)>0?go('Curar '+healMax(s)+' · '+fmt(healPlan(healMax(s)).cost), "cmd('heal',{n:"+healMax(s)+'})'):'<small>Comida insuficiente para tratar feridos.</small>')+(healMax(s)<sum(s.hurt)?btn('Obter recursos','resources()'):'')
          : '')
    if (!i)
      extra = '<p>Comando · ' + 40 * l + ' soldados por marcha</p><small>' + shieldText(s) + '</small>'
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
    if (i === 4) extra = '<p>Proteção contra saques · '+reserve(s).toLocaleString('pt-BR')+' por recurso</p>'+btn('Estoque · ' + cap(s) + ' por recurso', 'resources()')
    if (i === 8 && l)
      extra = research
        .map((v, k) =>
          btn(
            v + ' · Nv. ' + s.tech[k] + ' — ' + researchBenefit(k,s.tech[k]),
            'study(' + k + ')',
          ),
        )
        .join('')
    if (s.pioneer && !l && [1, 5, 6].includes(i))
      extra +=
        '<small>Primeira produção disponível ao concluir a obra. A produção continua com o jogo fechado.</small>'
    if(i===0){const next=nextCityUnlock(l),pct=Math.round(cityUnlockedLots(l)/cityUnlockedLots(40)*100);extra+='<div class="district-progress"><b>Recinto da fortaleza · '+pct+'%</b><progress max="15" value="'+cityDistrict(l)+'"></progress><small>'+cityUnlockedLots(l).toLocaleString('pt-BR')+' lotes internos · '+(next?'Próxima expansão: Castelo nível '+next:'Todo o território liberado')+'</small>'+btn('Ver todo o recinto','closeAll();focusTownOverview()')+'</div>'}
    if (i === 0) extra += '<p>Fase: '+castleRank(l)+' · Limite '+MAX_LEVEL+' · '+buildLimit(s)+' filas de obra'+'</p>'+btn('Evolução do governante','progressionUI()')+btn('Ver construções', 'construction()')
    if (l && l < MAX_LEVEL && site(i,l+1)!==site(i,l))
      extra += '<div class="next-building">'+portrait(site(i,l+1),'')+'<div><b>Próxima arquitetura</b><small>Nível '+(l+1)+' · '+architectureName(i,l+1)+'</small></div></div>'
    return [
      (i===0?'Salão do trono':names[i]) + (l ? ' · Nível ' + l : ''),
      visual(
        site(i, l || 1),
        l ? 'Nível ' + l : 'Lote disponível',
        architectureName(i,l) + (l === MAX_LEVEL ? ' · Nível máximo' : l ? ' · Níveis ' + architectureRange(i,l) : ' · Construção de nível 1'),
      ) +
        (s.layout
          ? '<p class="parcel-details">' +
            parcelName(i) +
            ' · ' +
            parcelSizes[i] +
            ' × ' +
            parcelSizes[i] +
            ' lotes</p>'
          : '') +
        (s.layout && i!==0 && i!==12 && l && !s.jobs.some((j) => j.kind === 'build' && j.i === i)
          ? btn('↔ Mover construção', 'startPlacement(' + i + ',true)')
          : '') +
        (l&&i>0&&s.levels[0]>=3&&!s.jobs.some(j=>j.kind==='build'&&j.i===i)?
          (!demolitionBlock(s,i)?btn('Demolir um nível','demolishUI('+i+')','danger'): '<small>'+esc(demolitionBlock(s,i))+'</small>'):'')+
        extra +
        (extra ? '<hr>' : '') +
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
            d.req
              .map(([b, n]) => btn('Requer ' + names[b] + ' ' + n + ' ›', 'buildingUI(' + b + ')'))
              .join('') +
            (j
              ? btn('Obra em curso · ' + jobName(j), 'job(' + j.id + ')')
              : d.req.length
                ? ''
                : go(
                    l ? 'Melhorar' : s.layout ? 'Escolher local' : 'Construir',
                    'buildAction(' + i + ')',
                  ))),
    ]
  })
}
function study(i) {
  show(() => {
    const rank=s.tech[i],limit=researchLimit(s,i),j=s.jobs.find(j=>j.kind==='tech')
    const benefit=n=>researchBenefit(i,n)
    return [research[i],menuBanner('item_research900',research[i],'Pesquisa · Nível '+rank)+
      statStrip([['Bônus atual',benefit(rank)],['Próximo nível',rank<limit?benefit(rank+1):'—']])+
      (rank>=limit?(rank===MAX_LEVEL||i===0&&rank===researchLimit({levels:Array(names.length).fill(MAX_LEVEL)},0)?'<p>Nível máximo alcançado.</p>':listAction(site(8,s.levels[8]||1),'Melhore a academia','Desbloqueie mais pesquisas','buildingUI(8)')):cost(techPlan(s,i))+
      (techPlan(s,i).storage>s.levels[4]?listAction(site(4,s.levels[4]||1),'Melhore o armazém','Nível '+techPlan(s,i).storage+' necessário','buildingUI(4)'):'')+
      (j?btn('Pesquisa em andamento · '+jobName(j),'job('+j.id+')'):(techPlan(s,i).storage>s.levels[4]?'':go('Iniciar pesquisa',"cmd('tech',{i:"+i+'})'))))]
  })
}
function economyUI(){
  show(()=>{
    const rec=nextInvestment(s),c=rec?.d.cost||zero(),f=funding(s,c),num=n=>n.toLocaleString('pt-BR'),time=h=>Number.isFinite(h)?secs(Math.ceil(h*3600000)):'—'
    const j=rec&&s.jobs.find(x=>x.kind==='build'&&x.i===rec.i)
    const status=!rec?'Castelo no nível máximo':j?'Obra em andamento':f.missing.every(x=>!x)?'Recursos suficientes':f.eta===0?'Custo coberto por estoque / reserva':Number.isFinite(f.eta)?'Previsão de recursos: '+time(f.eta):'É necessário ampliar produção ou armazenamento'
    return ['Planejamento econômico',menuBanner('hud_wood','Economia do reino','Planeje a expansão sem gastar automaticamente')+
      (rec?'<div class="economy-plan">'+listAction(site(rec.i,s.levels[rec.i]||1),names[rec.i]+' · Nível '+(s.levels[rec.i]+1),status,j?'job('+j.id+')':'buildingUI('+rec.i+')')+
      (!j?'<small>Recursos necessários · previsão sem saques, bônus futuros ou novos gastos.</small>'+goods.map((name,i)=>'<div class="economy-row">'+portrait(materials[i],'')+'<span><b>'+esc(name)+'</b><small>'+num(s.r[i])+' / '+num(c[i])+'</small><progress max="'+Math.max(1,c[i])+'" value="'+Math.min(c[i],s.r[i])+'"></progress></span><span><b>'+(f.missing[i]?'Faltam '+num(f.missing[i]):'Pronto')+'</b><small>'+(f.remaining[i]?'Após estoque: '+num(f.remaining[i]):f.missing[i]?'Coberto por estoque':'')+'</small></span></div>').join(''):'')+'</div>':'<p>Castelo concluído. Aperfeiçoe suas construções, tropas e pesquisas.</p>')+
      (s.stock.some((_,i)=>collectable(s,i)>0)?go('Recolher produção',"cmd('collect')"):'')+(s.pending.some((v,i)=>v>0&&s.r[i]<cap(s))?btn('Resgatar reserva',"cmd('pending')"):'')+
      '<h3 class="subheading">Produção e capacidade</h3>'+goods.map((name,i)=>'<div class="economy-row">'+portrait(materials[i],'')+'<span><b>'+esc(name)+'</b><small>+'+num(rate(s,i))+'/h · '+num(rate(s,i)*24)+'/dia</small></span><span><b>'+num(Math.floor(s.stock[i]/3600000))+' / '+num(cap(s))+'</b><small>'+(rate(s,i)>0?(stockFullHours(s,i)>0?'Cheio em '+time(stockFullHours(s,i)):'Produção cheia'):'Sem produção')+'</small></span></div>').join('')+
      '<small>A previsão considera a coleta do estoque e da reserva. Recolha antes de a produção atingir o limite.</small>'+btn('Armazém','buildingUI(4)')+btn('Eventos e tarefas diárias','activityUI()')]
  })
}
function resources() {
  show(() => [
    'Armazém',
    menuBanner(site(4,s.levels[4]||1),'Estoque do reino',cap(s).toLocaleString('pt-BR')+' de capacidade por recurso')+
    listAction('hud_wood','Planejamento econômico','Investimento, previsão e produção','economyUI()')+
    goods.map((v,k)=>'<div class="resource-card"><div class="resource-head">'+portrait(materials[k])+'<div class="resource-text"><small>'+v+'</small><b>'+s.r[k].toLocaleString('pt-BR')+' / '+cap(s).toLocaleString('pt-BR')+'</b></div></div><progress max="'+Math.max(1,cap(s))+'" value="'+Math.min(cap(s),s.r[k])+'"></progress><small>+'+rate(s,k)+'/h · '+'<span data-stock="'+k+'">'+Math.floor(s.stock[k]/3600000)+'</span> produzidos</small>'+collectButton(k)+'</div>').join('')+
    '<button id="collectAll" class="go" onclick="cmd(\'collect\')" '+(s.stock.some((v,i)=>collectable(s,i)>0)?'':'disabled')+'>Recolher tudo</button>'+btn('Melhorar armazém','buildingUI(4)')
  ])
}
function army() {
  show(() => [
    'Tropas de defesa',
    menuBanner('infantaria','Exército do reino',shieldText(s))+
    statStrip([['Na cidade',sum(s.army)],['Em marcha',sum(s.jobs.filter(j=>j.p).flatMap(j=>j.a))],['Feridos',sum(s.hurt)]])+
    '<div class="economy-plan"><b>Capacidade militar · '+armyCommitted(s).toLocaleString('pt-BR')+' / '+armyCapacity(s).toLocaleString('pt-BR')+'</b><progress max="'+armyCapacity(s)+'" value="'+Math.min(armyCapacity(s),armyCommitted(s))+'"></progress><small>'+(armyCommitted(s)>armyCapacity(s)?'Tropas existentes preservadas; amplie a capacidade para recrutar.':armySpace(s).toLocaleString('pt-BR')+' vagas · inclui tropas em marcha, feridos e treinamento.')+'</small></div>'+
    listAction('hero_lia','Formações e campanhas','Prepare a defesa e encontre desafios','strategyUI()')+
    listAction('hero_lia','Comandantes e equipamentos','Talentos, experiência e armas','officersUI()')+
    listAction('item_shield8','Defesa',shieldText(s),'defense()')+
    '<h3 class="subheading">Tropas</h3>'+
    units.map((u,k)=>listAction(soldiers[k],u,s.army[k]+' disponíveis · '+(s.levels[schools[k]]?'Treinamento':'Construção necessária'),'buildingUI('+schools[k]+')')).join('')+
    '<p><small>Mortos em combate: '+sum(s.dead)+'</small></p>'+
    go('Hospital · '+sum(s.hurt)+' feridos','buildingUI(3)')+
    btn('Academia','buildingUI(8)')+btn('Classificação do reino','ranks()')
  ])
}
function missionList() {
  show(() => [
    'Missões',
    listAction('hero_governor','Evolução do governante','Nível '+lordLevel(s)+' de '+LORD_MAX,'progressionUI()')+
    listAction('item_royal','Eventos e tarefas diárias',activityReady(s)?activityReady(s)+' recompensas disponíveis':'Ganhe recompensas ao jogar','activityUI()')+
    menuBanner('item_royal','Jornada do reino',(quest(s)<0?(s.pioneer?chapters:quests).length:quest(s))+' / '+(s.pioneer?chapters:quests).length+' objetivos concluídos')+
    '<progress max="'+(s.pioneer?chapters:quests).length+'" value="'+(quest(s)<0?(s.pioneer?chapters:quests).length:quest(s))+'"></progress>'+
    (s.pioneer && s.reward < (quest(s) < 0 ? chapters.length : quest(s))
      ? go('Receber recompensa · '+fmt(missionReward(s,true))+' e acelerador', "cmd('reward')")
      : '') +
      (s.pioneer ? chapters : quests)
        .map(
          (v, i) =>
            '<div class="mission-card '+(i===quest(s)?'current':quest(s)<0||i<quest(s)?'done':'')+'"><span class="mission-dot">'+(quest(s)<0||i<quest(s)?'✓':i+1)+'</span><span>'+esc(v)+'</span></div>',
        )
        .join('') +
      (!s.pioneer && s.reward < (quest(s) < 0 ? 9 : quest(s))
        ? go('Resgatar recursos e acelerador', "cmd('reward')")
        : '') +
      (quest(s) < 0 ? '' : btn('Ir ao objetivo', 'mission(true)')) +
      (!s.skip ? btn('Pular orientação', "cmd('skip')") : ''),
  ])
}
function mission(force = false) {
  let q = quest(s)
  if ((s.skip && !force) || q < 0) return missionList()
  if (s.pioneer) {
    const i = guidance[q],
      pending = s.jobs.find(
        (j) =>
          (j.kind === 'build' && j.i === i) ||
          (q === 7 && j.q === 'train0') ||
          ([9, 10].includes(q) && j.p && same(j.p, first)),
      )
    if (pending) return job(pending.id)
    if (q === 9) {
      overview(first)
      return target(first)
    }
    if (q === 10) return mail()
    return buildingUI(i)
  }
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
function searchMap() {
  show(() => [
    'Mapa do reino',
    '<p>Reino de '+size+' × '+size+' · Coordenadas de 0 a '+(size-1)+'</p>' +
      row(
        '<input type=number id=x min=0 max='+ (size-1)+' value='+home[0]+'>',
        '<input type=number id=y min=0 max='+ (size-1)+' value='+home[1]+'>',
        go('Ir', 'locate()'),
      ) +
      btn('Ver reino inteiro','focusRealm()')+btn('Localizar Capital Imperial','focusCapital()')+btn('Classificação do reino', 'ranks()') +
      btn(s.cityName || 'Valedouro', 'center(home)') +
      btn('Disputa da capital', 'capitalUI()') +
      btn('Primeiro acampamento', 'center(first)') +
      s.fav.map((p) => btn(tile(p).name + ' · ' + p, 'center([' + p + '])')).join(''),
  ])
}
function locate() {
  let p = [$('#x').valueAsNumber, $('#y').valueAsNumber]
  if (p.every((v) => Number.isInteger(v) && v >= 0 && v < size)) center(p)
  else toast('Use coordenadas de 0 a '+(size-1))
}
function target(p) {
  if (same(p, s.base)) return switchMap(0)
  if (town(s,p)) return cityTarget(p)
  let { k, name, l } = ([-1,8].includes(tile(p).k)?realmTile(p):tile(p)),
    mode = k < 4 ? 'gather' : k < 6 ? 'attack' : 'scout'
  if (k === 5) return fortInfo(p)
  if (k === 6) return capitalUI()
  if (name === 'Rio') return toast('Use a ponte mais próxima para atravessar.')
  if(k===7&&name!=='Ponte'&&roadAt(...project(p),5))name='Estrada'
  selected = p
  show(() => [
    name + ' · ' + l,
    (k < 5
      ? portrait(worldArt(k,l), 'loot')
      : '') +
      '<b>' +
      p.join(' , ') +
      ' · ' +
      route(p).len.toFixed(1) +
      ' unidades de distância · ' +
      (k === 4 ? 'Inimigos' : 'Neutro') +
      '</b><p>' +
      marchSeconds(s,s,p,[1,0,0,0]) +
      ' s com infantaria</p>' +
      (s.used[p] > s.t
        ? 'Indisponível até ' + clock(s.used[p])
        : (mode !== 'scout'
            ? go(mode === 'attack' ? 'Preparar ataque' : 'Preparar coleta', "dispatchUI('" + mode + "',[" + p + "])")
            : '') +
          (mode === 'attack' && !same(p, first) && s.region.clan >= 0 && s.levels[0] >= 2
            ? btn('Ataque conjunto', "dispatchUI('rally',[" + p + "])")
            : '') +
          btn('Explorar', "dispatchUI('scout',[" + p + "])")) +
      btn(
        s.fav.some((a) => same(a, p)) ? 'Remover favorito' : 'Salvar favorito',
        "cmd('fav',{p:[" + p + "]})",
      ),
  ])
}
let mailPage=0, seenReports=new Set(), seenCampaign=''
function reportKey(m){return [m.id,m.t,m.title,m.kind].join('|')}
function readReportSet(){
  const campaign=(window.testServer?(s.cityName||'realm'):(s.pioneer?'pioneer':'classic'))+'-'+s.start
  if(campaign===seenCampaign)return
  seenCampaign=campaign
  try{const old=JSON.parse(localStorage['coroasRead_'+campaign]||'[]');seenReports=new Set(Array.isArray(old)?old.filter(x=>typeof x==='string'):[])}catch{seenReports=new Set()}
}
function unreadMail(){readReportSet();return s.mail.filter(m=>!seenReports.has(reportKey(m))).length}
function markReport(m){
  readReportSet();seenReports.add(reportKey(m))
  const retained=s.mail.map(reportKey).filter(k=>seenReports.has(k))
  seenReports=new Set(retained)
  try{localStorage['coroasRead_'+seenCampaign]=JSON.stringify(retained)}catch{}
  hud()
}
function mail() {
  mailPage=0
  show(() => [
    'Correio',
    '<div class="mail-summary"><span class="mail-icon">'+icon(5)+'</span><div><b>'+s.mail.length+' relatórios</b><small>'+unreadMail()+' não lidos</small></div></div>'+
    (s.estates.notices.length ? btn('Fronteiras · ' + s.estates.notices.length, 'newsUI()') : '') +
      (s.mail.slice(mailPage*20,mailPage*20+20)
        .map((m, j) =>
          btn(
            icon(5)+'<span class="list-text"><span class="list-title">'+(!seenReports.has(reportKey(m))?'<span class="mail-unread" aria-label="Não lido"></span>':'')+esc(m.title)+'</span><small>'+clock(m.t)+' · '+esc(m.p)+' · '+esc(m.q)+'</small></span><span class="list-chevron">›</span>',
            'detail(' + (mailPage*20+j) + ')','menu-list',
          ),
        )
        .join('') || '<div class="invEmpty"><b>Correio vazio</b><p>Os relatórios aparecerão aqui após a primeira marcha.</p></div>') + (s.mail.length>20?row(btn('Anterior','mailPage=Math.max(0,mailPage-1);render()'),'<span>Página '+(mailPage+1)+' / '+Math.ceil(s.mail.length/20)+'</span>',btn('Próxima','mailPage=Math.min(Math.ceil(s.mail.length/20)-1,mailPage+1);render()')):''),
  ])
}
function detail(i) {
  let m = s.mail[i]
  if(!m)return toast('Relatório indisponível')
  markReport(m)
  show(() => combatInfo(m))
}
function swapCampaign() {
  localStorage.classic = localStorage.classic === '1' ? '0' : '1'
  localStorage.removeItem('parcelCamera')
  location.reload()
}
function settings() {
  if (window.testServer)
    return show(() => [
      'Reino de teste',
      crest(-1, s.cityName, 'Conexão local · ' + s.base) +
        '<p>Partida mantida pelo servidor. O progresso offline permanece separado.</p>' +
        btn('Centralizar cidade', 'center(home)') + (gateway.ownerEligible?btn(gateway.adminAllowed()?'Painel administrativo':'Acesso do proprietário','ownerAccess()'):'') +
        btn('Voltar', 'closeAll()'),
    ])
  show(() => [
    'Ajustes',
    menuBanner('hero_governor',s.cityName||'Valedouro','Coroas de Ferro · v0.32.1 · Modo offline')+
    listAction('item_royal','Área do desenvolvedor','Ferramentas de teste · acesso direto offline','ownerAccess()')+
    '<div class="settings-group"><h3>Áudio e experiência</h3>'+
    ['fx','music'].map((k,i)=>row('<label>'+ (i?'Música':'Efeitos')+'</label>','<input aria-label="'+(i?'Música':'Efeitos')+'" type="range" min="0" max="1" step=".05" value="'+audioVolume(k,i?0:.6)+'" oninput="localStorage.'+k+'=this.value">')).join('')+
    btn('Legendas dos ícones · '+(localStorage.iconLabels==='1'?'Visíveis':'Ocultas'),'toggleIconLabels()')+
    btn('Movimento reduzido e 30 FPS · '+(low?'Sim':'Não'),'low=!low;localStorage.low=+low;syncMenuMotion();render()')+
    '<div class="row"><label>Qualidade gráfica</label><select aria-label="Qualidade gráfica" onchange="setGraphicMode(this.value)">'+[['auto','Automática'],['high','Alta'],['eco','Economia']].map(([k,v])=>'<option value="'+k+'" '+(graphicMode===k?'selected':'')+'>'+v+'</option>').join('')+'</select></div>'+
    btn('Ciclo de luz · '+(cinematicLight?'Ativado':'Desativado'),'cinematicLight=!cinematicLight;localStorage.light=+cinematicLight;sceneBirth=performance.now();render()')+
    btn('Clima animado · '+(weatherEnabled?'Ativado':'Desativado'),'weatherEnabled=!weatherEnabled;localStorage.weather=+weatherEnabled;render()')+
    btn('Vibração · '+(+localStorage.vib?'Sim':'Não'),'localStorage.vib=+!Number(localStorage.vib);render()')+'</div>'+
    '<div class="settings-group"><h3>Partida</h3>'+
    btn(localStorage.classic==='1'?'Voltar ao Vale de Madeira':'Abrir campanha anterior','swapCampaign()')+
    btn('Restaurar câmera','cams=defaultCamera();saveCam();closeAll()')+
    btn('Exportar partida','backup()')+
    btn('Importar partida',"document.querySelector('#file').click()")+
    btn('Recuperar cópia anterior',"restore('backup')")+
    btn('Reiniciar partida',"restore(localStorage.classic==='1'?newWorld(Date.now()):pioneerWorld(Date.now()))",'destructive')+'</div>'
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
    if(data!=='backup')check(data&&valid(migrate(data)))
    const currentClassic=localStorage.classic==='1'
    const classic=data==='backup'?currentClassic:!data.pioneer
    const campaign=classic?'Clássica':'Vale de Madeira'
    if(!confirm('Substituir o progresso da campanha '+campaign+'? A outra campanha será preservada.'))return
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
  if(a)a.textContent=p.join(' · ')
  if(b){b.style.left=p[0]/(size-1)*100+'%';b.style.top=p[1]/(size-1)*75+'%'}
  if(c)c.textContent=p.join(' · ')
}
function queueRealmCoordinates(){
  if(realmCoordPending)return
  realmCoordPending=true
  requestAnimationFrame(()=>{realmCoordPending=false;updateRealmCoordinates()})
}
function zoom(x, y, f, dx = 0, dy = 0) {
  if(!s||![x,y,f,dx,dy].every(Number.isFinite)||f<=0)return
  if(!world)camAnim=null
  let c = cams[world],
    old = scaleNow()
  c[2] = Math.max(world ? realmFitZoom() : townMinZoom(), Math.min(world ? worldZoomMax : 4.5, c[2] * f))
  let k = scaleNow()
  c[0] += (x - W / 2) * (1 / old - 1 / k) - dx / old
  c[1] += (y - H / 2) * (1 / old - 1 / k) - dy / old
  if (world) {
    ;[c[0],c[1]]=c[2]<=realmFitZoom()+1e-8?project([(size-1)/2,(size-1)/2]):clampRealmPoint(c[0],c[1])
  } else {
    clampTownCamera()
  }
  if(world)queueRealmCoordinates()
}
cv.onwheel = (e) => {
  e.preventDefault()
  zoom(e.x, e.y, Math.exp(-e.deltaY * 0.001))
  saveCam()
}
cv.onpointerdown = (e) => {
  if(!s)return
  cv.setPointerCapture(e.pointerId)
  points.set(e.pointerId, e)
  drag = points.size > 1
  down = e
  if (placement && !placementPan && points.size === 1) updatePlacement(e.x, e.y)
}
cv.onpointermove = (e) => {
  let a = points.get(e.pointerId)
  if (!a || !s) return
  let b = [...points.values()].find((p) => p !== a)
  if (placement && !placementPan && !b) {
    if (!drag || points.size === 1) updatePlacement(e.x, e.y)
    points.set(e.pointerId, e)
    return
  }
  if (Math.hypot(e.x - down.x, e.y - down.y) > 6) drag = true
  if (drag) {
    if (b) {
      const prevDist=Math.hypot(a.x-b.x,a.y-b.y),nextDist=Math.hypot(e.x-b.x,e.y-b.y)
      const factor=prevDist>=12&&nextDist>=12?Math.max(.75,Math.min(1.35,nextDist/prevDist)):1
      zoom(
        (e.x + b.x) / 2,
        (e.y + b.y) / 2,
        factor,
        (e.x - a.x) / 2,
        (e.y - a.y) / 2,
      )
    } else zoom(e.x, e.y, 1, e.x - a.x, e.y - a.y)
  }
  points.set(e.pointerId, e)
}
cv.onpointercancel = (e) => {
  points.clear()
  drag = true
}
cv.onpointerup = (e) => {
  points.delete(e.pointerId)
  if(points.size===1)down=[...points.values()][0]
  saveCam()
}
cv.onclick = (e) => {
  if (drag || !s || placement || !Number.isFinite(z) || z<=0) return
  let open = pickSprite(e.x, e.y)
  if (open) return open()
  if (world) {
    let p = inverse(cams[1][0] + (e.x - W / 2) / z, cams[1][1] + (e.y - H / 2) / z)
    if (p.every((v) => v >= 0 && v < size)) target(p)
  } else if(s.layout){const [u,v]=parcelInverse(cams[0][0]+(e.x-W/2)/z,cams[0][1]+(e.y-H/2)/z).map(Math.floor);const req=requiredCityLevel(u,v);if(req&&req>s.levels[0])toast('Território fechado · libere no Castelo nível '+req)}
}
gateway.assinarEventos((next) => {
  if (s && !panel && next.mail[0]&&(!s.mail[0]||next.mail[0].id!==s.mail[0].id||next.mail[0].title!==s.mail[0].title||next.mail[0].t!==s.mail[0].t)) {
    toast(next.mail[0].title + ' · Consulte o correio')
    sound(next.mail[0].kind === 'back' ? [330, 440, 660] : [220, 110])
    if (+localStorage.vib) navigator.vibrate?.(90)
  }
  const incoming=invasionList(next),previousThreats=s?new Set(invasionList(s).map(x=>x.key)):new Set()
  if(incoming.some(x=>!previousThreats.has(x.key))){
    sound([240,120,240,120]);toast('Farol: marcha hostil detectada · Verifique a vigilância')
    if(+localStorage.vib)navigator.vibrate?.([120,100,120])
  }
  let updated = s && (next.v !== s.v || incoming.map(x=>x.key).join('|')!==invasionList(s).map(x=>x.key).join('|') || (panel&&$('#capitalPanel')&&(next.cup.start!==s.cup.start||next.cup.owner!==s.cup.owner||next.cup.events.length!==s.cup.events.length||next.cup.events.at(-1)?.t!==s.cup.events.at(-1)?.t||next.cup.entries.length!==s.cup.entries.length||next.cup.done!==s.cup.done||next.court.holders.some((v,i)=>v!==s.court.holders[i]))))
  if(s&&cityDistrict(next.levels[0])>cityDistrict(s.levels[0]))toast('Novo distrito interno liberado! A névoa recuou.')
  newVisualEvent(s, next)
  confirmedAt = performance.now()
  const previous=s
  s = next
  hud()
  pulseResourceChanges(previous,next)
  if (placement && updated) refreshPlacement()
  updateJobMeters()
  if (updated && panel && !$('#estimate') && !$('#x') && !$('#adminForm') && !$('#ownerKey') && !$('#itemQty') && !$('#trainQty') && !sending) render()
  liveMenu()
})
async function poll() {
  try {
    if (!document.hidden) await gateway.obterEstado()
    setTimeout(poll, window.testServer ? 950 : 550)
  } catch {
    if (window.testServer) setTimeout(poll, 1200)
    else failure()
  }
}
poll()

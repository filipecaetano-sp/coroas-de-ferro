// Componentes comuns da interface. As chaves de tela independem do texto exibido.
const motionOn = () => !low && !matchMedia('(prefers-reduced-motion: reduce)').matches
function syncMenuMotion(){document.body.classList.toggle('reduced-motion',!motionOn())}
// A pilha mantém a função de cada tela e, com ela, a apresentação ao voltar.
const telasReino=new Map()
function grupoTela(arte,ajuda,telas){
  for(const nome of telas.split(' '))telasReino.set(nome,{arte,ajuda})
}
grupoTela('medal_city','construcoes','construction buildingUI planoCasteloUI casteloEvolucoes lockedUI annexesUI semLote demolishUI')
grupoTela('hud_wood','economia','resources economyUI')
grupoTela('medal_crown','identidade','socialPerfilUI compararUI contatosUI privacidadeUI fotoUI brasaoUI identidadeUI idadeUI estiloUI aparenciaUI')
grupoTela('medal_settings','seguranca','settings ownerAccess openAdmin creditosUI metricasUI contaExcluir')
grupoTela('item_supplies','inventario','bag itemDetails')
grupoTela('medal_army','tropas','army defense officersUI patioUI')
grupoTela('medal_army','combate','strategyUI campaignFinder detail')
grupoTela('medal_army','marchas','marchaToque marchaAcelerarUI marchaEstandarteUI marchaUI marchasUI dispatchUI')
grupoTela('medal_map','busca','buscaUI provinciasUI regiaoUI marcoUI landUI fortInfo newsUI cityTarget target')
grupoTela('medal_book','pesquisa','academiaUI academiaBonusUI study')
grupoTela('medal_alliance','aliancas','alliance allianceStoreUI diplomacyUI')
grupoTela('moeda_real','loja','cofresUI lojaUI lojaCategoria lojaProduto lojaPacoteUI lojaLivroUI guardaRoupaUI guardaRoupaVer')
grupoTela('medal_event','eventos','activityUI queueCenter')
grupoTela('medal_crown','vip','vipTela')
grupoTela('medal_vigiar','cacadas','pavilhaoUI cacaAlvoUI cacaTropasUI')
grupoTela('medal_vigiar','vigor','vigorUI')
grupoTela('medal_book','missoes','missionList goalsUI progressionUI aldricUI')
grupoTela('medal_mail',null,'mail correioAbrir')
grupoTela('medal_book',null,'livroUI ajudaUI')
grupoTela('medal_city','protecao','protecaoUI')
grupoTela('medal_map','territorio','capitalUI')
grupoTela('medal_crown',null,'ranks')
grupoTela('medal_city','aceleracao','job')
const telasBreves=new Set('itemDetails job mail marchasUI demolishUI lockedUI semLote socorroUI failure ownerAccess avisosUI ajudaUI marchaToque marchaAcelerarUI marchaEstandarteUI marchaUI target cityTarget fortInfo marcoUI contaExcluir'.split(' '))
function cabecalhoTela(titulo,tela,contexto){
  const {arte,ajuda}=contexto||telasReino.get(tela)||{}
  const voltar=stack.length?'<button class="back-control" aria-label="Voltar" onclick="prev()">‹</button>':''
  const emblema=!voltar&&contexto?.cenario==='castelo'?glifoReal('torre'):!voltar&&arte&&textures.has(arte)?'<span class="menu-emblem" aria-hidden="true">'+portrait(arte,'')+'</span>':''
  const dica=ajuda?'<button class="aj-link" aria-label="Ajuda sobre esta tela" onclick="ajudaUI(\''+ajuda+'\')">?</button>':''
  return '<h2>'+(tela==='buildingUI'?faixaRecursos():'')+voltar+emblema+'<span class="menu-heading"><span id="menuTitle" class="menu-title">'+
    esc(titulo).replace(/ · (Nível \d+)$/,'<i class="menu-sep"> · </i><em class="menu-nivel">$1</em>')+
    '</span></span>'+dica+'<button aria-label="Fechar" onclick="closeAll()">×</button></h2>'
}
function menuBanner(id,title,description) {
  return '<div class="menu-banner">'+(typeof id==='object'?avatarHtml(id,'banner-avatar'):portrait(id,'banner-art'))+'<div><strong>'+esc(title)+'</strong><small>'+esc(description)+'</small></div></div>'
}
function listAction(id,title,detail,action,css=''){
  const art=navArt(action,id)
  return '<button class="menu-list visual-action '+css+'" aria-label="'+esc(title+(detail?' · '+detail:''))+'" title="'+esc(title)+'" data-hint="'+esc(title+(detail?' · '+detail:''))+'" onclick="'+action+'">'+(art?portrait(art,'list-art'):'')+'<span class="list-text"><span class="list-title">'+esc(title)+'</span>'+(detail?'<small>'+esc(detail)+'</small>':'')+'</span><span class="list-chevron" aria-hidden="true">›</span></button>'
}
function statStrip(values){
  return '<div class="stat-strip">'+values.map(([label,value])=>'<div><small>'+esc(label)+'</small><b>'+esc(value)+'</b></div>').join('')+'</div>'
}
function navCount(n,gold=false) {
  return n>0?'<span class="nav-count'+(gold?' gold':'')+'">'+(n>99?'99+':n)+'</span>':''
}
// Transições só em navegação explícita. Um render periódico não inicia movimento.
const curvaMenu='cubic-bezier(.18,.78,.22,1)'
let entradaMenu=null
function animateCards(){
  if(fxReduzido())return
  const cards=aside.querySelectorAll('.constructionCard,.itemCard,.menu-list,.estoque-linha,.officer-card,.activity-task,.activity-prize,.royal-role,.formation-option,.alliance-offer,.campaign-target')
  for(let i=0;i<Math.min(6,cards.length);i++){
    cards[i].animate([{opacity:.35,translate:'0 10px'},{opacity:1,translate:'0 0'}],
      {duration:220,delay:16*i,easing:curvaMenu,fill:'backwards'})
  }
}
function animateMenu(fromOpen,voltando){
  entradaMenu?.cancel()
  if(fxReduzido())return
  const inicio=fromOpen?(voltando?'-22px 0':'24px 0'):'0 26px'
  entradaMenu=aside.animate([
    {opacity:.45,translate:inicio,scale:fromOpen?'1':'.982'},
    {opacity:1,translate:'0 0',scale:'1'}
  ],{duration:fromOpen?235:295,easing:curvaMenu})
  const titulo=aside.querySelector('.menu-heading')
  titulo?.animate([{opacity:.4,translate:fromOpen?(voltando?'-12px 0':'12px 0'):'0 8px'},{opacity:1,translate:'0 0'}],
    {duration:255,delay:32,easing:curvaMenu,fill:'backwards'})
  const selo=aside.querySelector('.menu-emblem')
  selo?.animate([{scale:'.78',rotate:'-7deg'},{scale:'1.045',rotate:'1deg',offset:.7},{scale:'1',rotate:'0deg'}],
    {duration:350,easing:'ease-out'})
}
// Confirmed HUD state changes receive one short pulse, not a constant glow.
function pulseResourceChanges(previous,next){
  if(!motionOn()||!previous||!next)return
  const vals=[document.querySelector('#settlement .powerAmount'),...document.querySelectorAll('header .resourceAmount')]
  ;[power(next)-power(previous),...next.r.map((n,i)=>n-previous.r[i])].forEach((d,i)=>{
    if(d>0&&vals[i])contaAte(vals[i],i?previous.r[i-1]:power(previous),i?next.r[i-1]:power(next),i?compactNumber:v=>v.toLocaleString('pt-BR'))
    if(d>0&&vals[i])vals[i].animate([{color:'#9cfac7',transform:'scale(1.10)'},{color:'#fff2d2',transform:'scale(1)'}],{duration:550,easing:'ease-out'})
  })
}
// Navigation glyphs have semantic equivalents, kept as accessible names and
// long-press labels. Detailed transactional controls keep readable text.
const navMedals={progressionUI:'medal_crown',activityUI:'medal_event',missionList:'medal_book',construction:'medal_build',resources:'medal_collect',economyUI:'medal_collect',army:'medal_army',strategyUI:'medal_target',officersUI:'hero_lia',defense:'medal_alliance',bag:'medal_bag',mail:'medal_mail',alliance:'medal_alliance',landUI:'medal_target',capitalUI:'medal_crown',ranks:'medal_event',searchMap:'medal_search',ownerAccess:'medal_settings',settings:'medal_settings'}
function navArt(action,fallback){const cmd=action.split('(')[0];return navMedals[cmd]||fallback}
function toggleIconLabels(){localStorage.iconLabels=localStorage.iconLabels==='1'?'0':'1';document.body.classList.toggle('show-icon-labels',localStorage.iconLabels==='1');cityKey='';realmViewKey='';realmBlockerKey='';render()}
function decorateVisualMenus(){
  // Convert browsing-only list entries to a pictorial grid. Do not iconize
  // confirm/cancel, network forms, settings sliders or financial quantities.
  const tabs=[...aside.querySelectorAll('.catalog-filters button,.invTabs .invTab')]
  const buildTab=['medal_grid','medal_build','medal_city','medal_queue','hud_wood','medal_army','medal_target','medal_crown']
  const bagTab=['medal_grid','medal_collect','medal_queue','medal_alliance','hero_lia','medal_army','medal_bag']
  for(const b of tabs){
    const label=b.textContent.trim(),group=b.parentElement,idx=[...group.children].indexOf(b),id=(b.classList.contains('invTab')?bagTab:group.classList.contains('activity-tabs')?['medal_book','medal_event']:buildTab)[idx]
    if(!id||!textures.has(id))continue
    b.setAttribute('aria-label',label);b.title=label;b.dataset.hint=label;b.classList.add('pictorial-tab')
    b.innerHTML=portrait(id,'tab-medal')+'<span class="icon-caption">'+esc(label)+'</span>'
  }
  for(const b of aside.querySelectorAll('.itemCard')){
    const label=b.querySelector('.itemName')?.textContent||'Item'
    b.setAttribute('aria-label',label+' '+(b.querySelector('.itemQty')?.textContent||''));b.title=label;b.dataset.hint=label
  }
}
document.body.classList.toggle('show-icon-labels',localStorage.iconLabels==='1')
function orientaPainel(){
  for(const b of aside.querySelectorAll('.itemCard,.lj-item,.lj-obter button')){
    const id=b.getAttribute('onclick')?.match(/(?:itemDetails|lojaProduto)\('([^']+)'/)?.[1]
    if(id)b.dataset.info=id
  }
}
let hintTimer,hintConsumed=false,hintOrigin
function cancelIconHint(){clearTimeout(hintTimer);hintTimer=0}
function fichaInfo(el){
  const id=el.dataset.info,p=LOJA_POR_ID[id],d=itemsById[p?.item||id]
  const nome=d?.name||(p?lojaNome(p):el.dataset.hint||el.getAttribute('aria-label')||el.title||el.innerText)
  if(!nome)return
  const dlg=document.createElement('dialog')
  dlg.className='info-real'
  const img=el.querySelector('img')
  if(img)dlg.append(img.cloneNode())
  const linha=(tag,t)=>{const e=document.createElement(tag);e.textContent=t;dlg.append(e)}
  linha('h3',nome)
  if(d){
    linha('small',itemRarities[d.rarity]+' · Em posse: '+itemCount(s,d.id))
    linha('p',d.description)
    const venda=LOJA_PRODUTOS.some(a=>a.item===d.id)
    linha('p',(venda?'Loja Real':dailyItems.includes(d.id)?'Presente diário':'Consulte as recompensas')+' · Abra o item no inventário para ver as opções.')
    const limite=itemAvailability(s,d,itemJobs(s,d)[0]?.id)
    if(!limite.max&&limite.reason)linha('small',limite.reason)
  }else if(p)linha('p',p.descricao||'Consulte a prévia e os requisitos na Loja Real.')
  if(p){const c=lojaCabe(s,p);linha('p',lojaMoedas(lojaPreco(s,p).preco)+' · '+(c.max?'Disponível: '+c.max:c.motivo))}
  const fechar=document.createElement('button')
  fechar.textContent='Fechar';fechar.onclick=()=>dlg.close();dlg.append(fechar)
  dlg.onclose=()=>dlg.remove()
  document.body.append(dlg);dlg.showModal()
}
const dicaAlvo=e=>e.target.closest?.('[data-info],[data-hint],aside button,aside [title],#cartaoMapa button,.gear-slot')
document.addEventListener('pointerdown',e=>{
  cancelIconHint();hintConsumed=false
  const el=dicaAlvo(e)
  if(!el||!e.isPrimary||e.button||e.pointerType==='mouse'||el.closest('dialog'))return
  hintOrigin=[e.clientX,e.clientY]
  hintTimer=setTimeout(()=>{if(el.isConnected){hintConsumed=true;fichaInfo(el)}},540)
},{passive:true,capture:true})
document.addEventListener('pointermove',e=>{if(hintTimer&&hintOrigin&&Math.hypot(e.clientX-hintOrigin[0],e.clientY-hintOrigin[1])>9)cancelIconHint()},{passive:true,capture:true})
for(const type of ['pointerup','pointercancel','scroll'])document.addEventListener(type,cancelIconHint,{passive:true,capture:true})
document.addEventListener('click',e=>{if(hintConsumed){e.preventDefault();e.stopImmediatePropagation()}hintConsumed=false},true)
document.addEventListener('keydown',e=>{
  if(e.key!=='F1'&&!(e.altKey&&e.key==='i'))return
  const el=dicaAlvo(e)
  if(el&&!document.querySelector('dialog[open]')){e.preventDefault();fichaInfo(el)}
})

// A chave da tela escolhe a paisagem. Prédios repetidos herdam a do tipo.
const vistaPredio=['castelo','serraria','quartel','hospital','armazem','fazenda','pedreira','mina','academia','arqueiros','estabulo','cerco','muralha','farol','embaixada','estrategia','tenda']
Object.assign(vistaPredio,{[MERCADO]:'mercado',[SALAO]:'salao',[FERRARIA]:'forja',[TAVERNA]:'taverna',[POCO]:'poco'})
const vistasMenu={
  construcoes:'castelo',economia:'armazem',identidade:'trono',seguranca:'conselho',
  inventario:'tesouro',tropas:'quartel',combate:'estrategia',marchas:'marchas',busca:'estrategia',
  pesquisa:'academia',aliancas:'embaixada',loja:'tesouro',eventos:'marchas',vip:'trono',
  cacadas:'muralha',missoes:'correio',territorio:'estrategia',protecao:'muralha',aceleracao:'forja'
}
function ambienteMenu(tela,contexto){
  const vista=contexto?.cenario||({cofresUI:'trono',mail:'correio',correioAbrir:'correio',progressionUI:'trono',ranks:'trono',livroUI:'academia',legadoUI:'trono'})[tela]||vistasMenu[telasReino.get(tela)?.ajuda]||'conselho'
  aside.classList.toggle('gestao',tela==='buildingUI'&&vista!=='castelo'&&!panel.aba)
  if(aside.dataset.cenario!==vista)aside.dataset.cenario=vista
}
function abasReais(rotulos,indice,acao){
  return '<div class="abas-reais">'+rotulos.map((nome,i)=>'<button aria-pressed="'+(indice===i)+'" onclick="'+acao+'('+i+')">'+nome+'</button>').join('')+'</div>'
}
function mudaAbaReal(i){
  panel.aba=i
  render()
  const corpo=aside.querySelector(':scope > .pd')
  if(corpo)corpo.scrollTop=0
  else aside.scrollTop=0
}
function glifoReal(nome){
  return '<i class="glifo-real glifo-'+nome+'" aria-hidden="true"></i>'
}
function navegacaoReal(hud=false){
  return [['Cidade','cidade','switchMap(0)'],['Exército','exercito','army()'],['Aliança','alianca','alliance()'],['Mapa','mapa','switchMap(1)']].map(([nome,icone,acao],i)=>
    '<button class="destino-real" '+(hud&&i===(world?0:3)?'id="switch" ':'')+'aria-label="'+nome+'" onclick="'+acao+'">'+glifoReal(icone)+'<span>'+nome+'</span></button>').join('')
}

function faixaRecursos(){
  return '<div class="faixa-real"><button aria-label="Governante" onclick="perfilUI()">'+avatarHtml(avatarDe(s),'mini-real')+'<b>'+lordLevel(s)+'</b></button>'+
    s.r.map((n,i)=>'<button onclick="resources()" aria-label="'+goods[i]+' '+n.toLocaleString('pt-BR')+'">'+portrait(materials[i],'')+compactNumber(n)+'</button>').join('')+'</div>'
}

// Presentation helpers shared by the existing domain-driven panels.
// Every art ID points at an original, locally bundled sprite.
const motionOn = () => !low && !matchMedia('(prefers-reduced-motion: reduce)').matches
function syncMenuMotion(){document.body.classList.toggle('reduced-motion',!motionOn())}
function menuTheme(title,html) {
  // Cada construção leva o próprio desenho no cabeçalho.
  const base=title.split(' · ')[0],obra=base==='Salão do trono'?0:names.indexOf(base)
  if(obra>=0&&!html.includes('class="constructionGrid"'))return [obra===0?'gold':'nature',site(obra,s.levels[obra]||1)]
  if (html.includes('class="constructionGrid"') || html.includes('class="parcel-details"')) return ['gold','medal_city']
  if (/class="lj-/.test(html)||/^(Loja Real|Extrato da carteira|Guarda-roupa)$/.test(title)) return ['gold','moeda_real']
  if (/Inventário|Acesso do proprietário|Administração|Área do desenvolvedor/.test(title)) return [title==='Inventário'?'arcane':'gold',title==='Inventário'?'item_supplies':'item_royal']
  if (html.includes('class="itemDetail ')) return ['arcane','item_supplies']
  if (/Capital Imperial/.test(title)) return ['gold','imperial_capital']
  if (/Comandantes|Formações e campanhas|Acampamentos do reino/.test(title)) return ['military','hero_lia']
  if (/Tropas de defesa|Guarnição|Defesa|Expedição|Invas|Combate|Batalha|Vitória|Derrota|Ataque/.test(title)) return ['military','medal_army']
  if (/Aliança|Loja da aliança/.test(title)) return ['nature',crestArt(s.region.clan)]
  if (/Embaixada|Territórios|Capital|Classificação|Fronteiras|Mapa/.test(title)) return ['nature','medal_map']
  if (/Armazém|Recursos|Planejamento econômico/.test(title)) return ['nature','hud_wood']
  if (/Jornada|Eventos/.test(title)) return ['gold','medal_event']
  if (/Perfil do governante/.test(title)) return ['gold','medal_crown']   // o retrato, com foto e moldura, já é a primeira coisa da ficha
  if (/Marchas ativas|Acelerar marcha|Reforçar ataque|Marcha concluída|O que você quer ver/.test(title)) return ['military','medal_army']
  if (/Busca/.test(title)) return ['gold','medal_vigiar']
  if (/Foto do perfil/.test(title)) return ['gold','moldura_ouro']
  if (/Nome, rosto|Reino de teste|Ajustes|Evolução do governante|Faixa de idade/.test(title)) return ['gold',governorArt(s)]
  if (/Brasão|Aparência do perfil|Estilo de governo/.test(title)) return ['gold','moldura_ouro']
  if (/Proteção/.test(title)) return ['nature','item_shield8']
  if (/ajuda|Livro do reinado/i.test(title)) return ['gold','medal_book']
  return ['blue',null]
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
function animateCards(){
  if(!motionOn())return
  const cards=aside.querySelectorAll('.constructionCard,.itemCard,.menu-list,.resource-card,.officer-card,.activity-task,.activity-prize,.royal-role,.formation-option,.alliance-offer,.campaign-target')
  Array.from(cards).slice(0,9).forEach((card,i)=>card.animate([
    {opacity:.25,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}
  ],{duration:190,delay:i*18,easing:'ease-out',fill:'backwards'}))
}
let menuFundo=0
function animateMenu(fromOpen) {
  if(!motionOn())return
  for(const a of aside.getAnimations())a.cancel()
  // Keep animation composited, run only on deliberate navigation, not polling.
  // A folha se levanta do chão; dentro dela, avançar vem da direita e voltar vem da esquerda.
  const lado=stack.length<menuFundo?-1:1;menuFundo=stack.length
  aside.animate(fromOpen?[{opacity:.4,transform:'perspective(900px) translateX('+lado*26+'px) rotateY('+lado*-3+'deg)'},{opacity:1,transform:'none'}]:[{opacity:.2,transform:'perspective(900px) translateY(46px) rotateX(-9deg) scale(.97)'},{opacity:1,transform:'none'}],{duration:fromOpen?190:290,easing:'cubic-bezier(.2,.85,.25,1)'})
  animateCards()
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
function toggleIconLabels(){localStorage.iconLabels=localStorage.iconLabels==='1'?'0':'1';document.body.classList.toggle('show-icon-labels',localStorage.iconLabels==='1');cacheKey='';realmViewKey='';realmBlockerKey='';render()}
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
  // A run of illustrated navigation entries becomes a grouped visual grid;
  // leave isolated entries with descriptive context, not cryptic unlabeled art.
  const children=[...aside.children];let run=[]
  function flush(){
    if(run.length>=2){
      const grid=document.createElement('div');grid.className='visual-menu-grid';aside.insertBefore(grid,run[0]);for(const b of run)grid.appendChild(b)
    }
    run=[]
  }
  for(const el of children){if(el.matches('button.visual-action')&&el.querySelector('.list-art'))run.push(el);else flush()}flush()
}
document.body.classList.toggle('show-icon-labels',localStorage.iconLabels==='1')
// Dicas reutilizáveis. Fora do canvas para não disputar o gesto de mover construções.
function orientaPainel(titulo){
  if(aside.querySelector('.aj-grade,.aj-fala'))return
  const regras=[[/marcha|recuar/i,'marchas'],[/vigor/i,'vigor'],[/inventário|mochila/i,'inventario'],[/cura|hospital/i,'hospital'],[/loja|pacote/i,'loja'],[/trein|quartel|exército/i,'tropas'],[/caça|criatura/i,'cacadas'],[/armazém|mercado|silo/i,'economia'],[/constru|castelo/i,'construcoes'],[/pesquisa|academia/i,'pesquisa'],[/combate|batalha/i,'combate'],[/vip/i,'vip'],[/aliança/i,'aliancas'],[/evento/i,'eventos'],[/perfil/i,'identidade'],[/missões/i,'missoes'],[/busca/i,'busca'],[/ajustes|configura/i,'seguranca']]
  const tema=regras.find(([r])=>r.test(titulo))?.[1]
  const h=aside.querySelector('h2')
  if(h&&tema)h.lastElementChild.insertAdjacentHTML('beforebegin','<button class="aj-link" aria-label="Ajuda sobre esta tela" onclick="ajudaUI(\''+tema+'\')">?</button>')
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

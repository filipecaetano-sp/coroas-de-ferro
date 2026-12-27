let inventoryCategory='Todos', inventoryOwned=true, inventoryJob=null,inventorySelection=null
// Categorias da mochila; VIP só aparece quando há item dessa categoria no catálogo.
const itemGrupos={Recursos:['Recursos'],Vigor:['Vigor'],Aceleradores:['Aceleradores'],'Proteção':['Proteção'],VIP:['VIP'],Militar:['Recrutamento','Comandantes','Equipamentos'],Especiais:['Materiais','Troféus','Baús','Bônus','Teletransporte']}
const itemNoGrupo=(d,c)=>c==='Todos'||(itemGrupos[c]||[c]).includes(d.category)
const itemCategories=['Todos',...Object.keys(itemGrupos).filter(c=>c!=='VIP'||itemCatalog.some(d=>d.category==='VIP'))]
const itemRarities={common:'Comum',uncommon:'Incomum',rare:'Raro',epic:'Épico',legendary:'Lendário'}
function inventoryCount(){return itemCatalog.reduce((sum,d)=>sum+itemCount(s,d.id),0)}
function inventoryIcon(item,cls='itemArt'){return portrait('item_'+(item.art||item.id),cls)}
function bag(jobId=null) {
  inventoryCategory=jobId===null?'Todos':'Aceleradores'
  inventoryOwned=true
  inventoryJob=jobId
  show(inventoryPanel)
}
function setInventoryTab(category) {inventoryCategory=category;inventoryJob=null;render();animateCards()}
function inventoryPanel(){
  let all=itemCatalog.filter(d=>itemNoGrupo(d,inventoryCategory)&&(!inventoryOwned||itemCount(s,d.id)>0)
    &&(inventoryJob===null||itemJobs(s,d).some(j=>j.id===inventoryJob)&&['speed','march'].includes(d.kind)))
  const tabs=itemCategories.map(c=>btn(c,"setInventoryTab('"+c+"')",c===inventoryCategory?'invTab active':'invTab')).join('')
  const cards=all.map(d=>btn(
    '<span class="itemQty">×'+itemCount(s,d.id)+'</span>'+inventoryIcon(d)+'<span class="itemName">'+esc(d.name)+'</span><small>'+esc(itemRarities[d.rarity||'common'])+'</small>',
    "itemDetails('"+d.id+"',"+(inventoryJob===null?'null':inventoryJob)+")","itemCard "+(d.rarity||'common')+(itemCount(s,d.id)?'':' unavailable'))).join('')
  return ['Inventário',
    '<div class="invSummary"><div>'+portrait('item_supplies','invChest')+'<span><b>'+inventoryCount().toLocaleString('pt-BR')+'</b><small> itens no inventário</small></span></div><div>'+btn(inventoryOwned?'Mostrar catálogo':'Somente os meus itens',"inventoryOwned=!inventoryOwned;render();animateCards()",'invToggle')+'</div></div>'+
    '<div class="invTabs">'+tabs+'</div>'+
    (inventoryJob!==null?'<p class="invHint">Aceleradores compatíveis com a fila selecionada.</p>'+btn('Ver todos os itens',"inventoryJob=null;inventoryCategory='Todos';render()"):'')+
    '<div class="itemGrid">'+cards+'</div>'+
    (inventoryJob===null?'':atalhosLoja(itemCatalog.filter(d=>['speed','march'].includes(d.kind)&&itemJobs(s,d).some(j=>j.id===inventoryJob)),'Fila'))+
    (!all.length?'<div class="invEmpty"><b>Nenhum item nesta categoria</b><p>Receba recompensas de missões e expedições ou veja o catálogo.</p>'+btn('Ver catálogo','inventoryOwned=false;inventoryJob=null;render()')+'</div>':'')+
    '<div class="invReserve">'+inventoryIcon(itemsById[dailyItems[s.dailyStep%dailyItems.length]],"ic-res")+'<b>Presente diário</b><small>'+esc(itemsById[dailyItems[s.dailyStep%dailyItems.length]].name)+'</small>'+
    (s.dailyNext<=s.t?go('Receber item do dia',"cmd('dailyItem')"):'<small>Disponível em <span data-clock="'+s.dailyNext+'">'+secs(s.dailyNext-s.t)+'</span></small>')+'</div>'+
    '<div class="invReserve">'+portrait("item_supplies","ic-res")+'<b>Reserva de recursos</b>'+
    (sum(s.pending)?'<p>'+fmt(s.pending)+'</p>'+btn('Resgatar carga',"cmd('pending')"):'<small>Nenhuma carga pendente.</small>')+'</div>'+
    '<div class="invReserve">'+portrait("medal_alliance","ic-res")+'<b>Ajuda do reino · 6 h</b>'+
    (sum(aidPlan(s))||aidTroops(s)?'<small>'+fmt(aidPlan(s))+(aidTroops(s)?' · '+aidTroops(s)+' soldados de infantaria':'')+'</small>':'')+
    (s.aid>s.t?'<small>Disponível em <span data-clock="'+s.aid+'">'+secs(s.aid-s.t)+'</span></small>':sum(aidPlan(s))||aidTroops(s)?go('Pedir ajuda',"cmd('aid')"):'<small>Estoque suficiente</small>')+'</div>'
  ]
}
function itemTargetOptions(d,prefer){
  if(['speed','march'].includes(d.kind)) {
    let jobs=itemJobs(s,d)
    if(prefer!==null)jobs=jobs.sort((a,b)=>(b.id===prefer)-(a.id===prefer))
    return jobs.map(j=>[j.id,jobName(j)+' · '+secs(j.end-s.t)])
  }
  if(d.kind==='xp')return officers.map((n,i)=>[i,n+' · '+s.region.xp[i]+' XP'])
  return []
}
function itemUseLimit(d,i){return itemAvailability(s,d,i).max}
function itemDetails(id,prefer=null){
  const d=itemsById[id];if(!d)return
  inventorySelection={id,target:prefer}
  show(()=>{
    const options=itemTargetOptions(d,prefer),needsTarget=['speed','march','xp'].includes(d.kind),selected=options.find(q=>q[0]===inventorySelection?.target)?.[0]??options[0]?.[0],max=itemUseLimit(d,selected)
    const hint=d.kind==='resource'?'O que exceder a capacidade do armazém vai para a reserva.':
      d.kind==='shield'?'Uma invasão iniciada por você remove a proteção. A duração é somada à proteção atual, até o limite de 72 horas.':
      d.kind==='recruit'?'É necessário o edifício militar correspondente e vagas na capacidade total do exército.':
      d.kind==='gear'?'A peça vai para o arsenal. Equipe-a na tela da Ferraria.':
      d.kind==='teleport'?(d.mode==='aleatorio'?'O destino é sorteado. Marchas recolhidas; 30 minutos entre mudanças.':d.mode==='alianca'?'Sem escolher no mapa, a cidade vai para perto do líder.':'Toque em um terreno livre no mapa para escolher o destino.'):
      d.kind==='buff'?((s.buffs?.[d.buff]||0)>s.t?'Ativo por mais '+secs(Math.ceil((s.buffs[d.buff]-s.t)/1000)*1000)+'.':'Vale assim que for usado e continua contando com o jogo fechado.'):''
    return [d.name,
      '<div class="itemDetail '+(d.rarity||'common')+'">'+inventoryIcon(d,'itemDetailArt')+'<span>'+itemRarities[d.rarity||'common']+'</span><b>Em posse: '+itemCount(s,id)+'</b></div>'+
      '<p class="itemDescription">'+esc(d.description)+'</p>'+
      (hint?'<small>'+esc(hint)+'</small>':'')+
      (d.kind==='chest'?'<div class="chestContents">'+Object.entries(d.contents).map(([k,n])=>'<div>'+inventoryIcon(itemsById[k],'chestItem')+'<small>'+esc(itemsById[k].name)+' ×'+n+'</small></div>').join('')+'</div>':'')+
      (needsTarget?'<label class="invLabel" for="itemTarget">Destino</label><select id="itemTarget" onchange="refreshItemQty(\''+id+'\')">'+options.map(([k,n])=>'<option value="'+k+'"'+(k===selected?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select>':'')+
      (max>0?'<label class="invLabel" for="itemQty">Quantidade</label><div class="invQtyRow"><button aria-label="Diminuir quantidade" onclick="stepItem(-1)">−</button><input type="number" id="itemQty" data-item="'+id+'" min="1" max="'+max+'" value="1" inputmode="numeric" step="1" oninput="validateItemQty()"><button aria-label="Aumentar quantidade" onclick="stepItem(1)">+</button><button onclick="maxItem()">Máx.</button></div>'+
        (d.kind==='teleport'&&['alvo','inicial'].includes(d.mode)?go('Escolher no mapa',"closeAll();toast('Toque em um terreno livre para mudar a cidade')"):
        go(d.kind==='chest'?'Abrir baú':d.kind==='gear'?'Guardar no arsenal':d.kind==='teleport'?'Mudar a cidade':'Usar item',"useSelectedItem('"+id+"')")):
        (d.kind==='vigor'?'<button disabled>Beber</button>':'')+'<p class="invHint">'+(itemAvailability(s,d,selected).reason)+'</p>')+
      (!itemCount(s,id)&&typeof atalhosLoja==='function'?atalhosLoja([d],'Inventário'):'')+btn('Voltar ao inventário','prev()')
    ]
  })
}
function validateItemQty(){
  const input=$('#itemQty'),use=aside.querySelector('.go')
  if(!input||!use)return
  const n=Number(input.value),max=Number(input.max)
  use.disabled=!(Number.isSafeInteger(n)&&n>=1&&n<=max)
  input.setAttribute('aria-invalid',String(use.disabled))
}
function refreshItemQty(id){
  const input=$('#itemQty'),d=itemsById[id],target=Number($('#itemTarget')?.value)
  if(!d)return
  inventorySelection={id,target}
  if(!input){render();return}
  const max=itemUseLimit(d,target)
  if(!max){render();return}
  input.max=max
  if(max>0)input.value=Math.max(1,Math.min(max,Math.floor(Number(input.value)||1)));else input.value=0
  validateItemQty()
}
function stepItem(n){
  const i=$('#itemQty');if(!i)return
  i.value=Math.max(1,Math.min(Number(i.max),Math.floor(Number(i.value)||1)+n))
  validateItemQty()
}
function maxItem(){const i=$('#itemQty');if(i){i.value=i.max;validateItemQty()}}
async function useSelectedItem(id){
  const d=itemsById[id],i=$('#itemTarget')?Number($('#itemTarget').value):undefined,n=Number($('#itemQty')?.value||0)
  if(!Number.isSafeInteger(n)||n<1||n>itemUseLimit(d,i))return toast('Quantidade ou destino inválido: confira o limite')
  if(d.kind==='vigor')return vigorBeber(id,n)
  // Itens raros, proteção e mudança de cidade pedem confirmação.
  if((['shield','teleport'].includes(d.kind)||['epic','legendary'].includes(d.rarity))&&!await perguntar({titulo:'Usar '+d.name+'?',texto:(n>1?n+' unidades serão consumidas. ':'')+d.description,ok:'Usar'}))return
  const origem=aside.querySelector('.itemDetailArt'),ponto=origem?fxCentro(origem):null
  if(await cmd('useItem',{item:id,i,n})){
    if(ponto){fxParticulas(ponto[0],ponto[1],26);if(d.kind==='resource')fxVoar(Array(Math.min(5,n+2)).fill(materials[d.target]),[...document.querySelectorAll('header .resource-hud')][d.target],ponto)}
    toast(d.name+' · '+(d.kind==='chest'?'aberto':'utilizado'))
    // Keep a useful inventory view after consumption.
    if(!itemCount(s,id)&&panel)prev()
  }
}

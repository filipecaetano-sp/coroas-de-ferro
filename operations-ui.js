// Live operations panel; all commands still pass through the domain/gateway.
function jobArt(j){
  return j.kind==='build'?(j.demolition?constructionIllustration(j):site(j.i,s.levels[j.i]||1)):j.kind==='tech'?site(8,s.levels[8]||1):j.kind==='train'?soldiers[j.i]:j.kind==='heal'?'item_medkit':j.kind==='trap'?'medal_army':j.kind==='forge'?site(FERRARIA,s.levels[FERRARIA]||1):j.action==='rally'||j.action==='wrally'?'medal_army':j.action==='send'?'march_supply':'item_march25'
}
function queueCenter(){
  show(()=>['Central de atividades',
    menuBanner('item_build900','Atividades do reino',s.jobs.length+' atividades em andamento')+
    statStrip([['Obras',s.jobs.filter(j=>j.kind==='build').length+' / '+buildLimit(s)],['Treino',s.jobs.filter(j=>j.kind==='train').length],['Marchas',s.jobs.filter(j=>j.p).length]])+
    (s.jobs.length?s.jobs.slice().sort((a,b)=>a.end-b.end).map(j=>btn(
      portrait(j.p?marchaArte(j):jobArt(j),'queue-art')+'<span class="queue-info"><b>'+esc(jobName(j))+'</b><small data-job-time="'+j.id+'">'+secs(j.end-s.t)+'</small>'+jobMeter(j)+'</span><span class="list-chevron">›</span>',
      'job('+j.id+')','queue-entry')).join(''):'<div class="invEmpty"><b>Nenhuma atividade em andamento</b><p>Construa, pesquise ou envie uma expedição para começar.</p></div>')+
    agendaLista()+
    go('Construções','construction()')+btn('Exército','army()')
  ],true,'queueCenter')
}
// ---------- agenda de obras: melhorias pagas que começam sozinhas quando uma fila termina ----------
function agendaLista(){
  const lim=agendaLimite(s),ag=agendaDe(s);if(!lim&&!ag.length)return ''
  return '<h3 class="subheading">Agenda de obras · '+ag.length+' de '+lim+'</h3>'+
    (ag.length?ag.map(a=>'<div class="agenda-item">'+portrait(site(a.i,a.alvo),'queue-art')+'<span><b>'+esc(names[a.i])+' · nível '+a.alvo+'</b><small>Já pago · começa quando um pedreiro ficar livre</small></span>'+btn('Retirar','agendaRetirar('+a.id+')')+'</div>').join(''):
      '<p class="nota">Com as filas ocupadas, abra uma construção e agende a próxima melhoria. Ela começa sozinha, mesmo com o jogo fechado.</p>')
}
// No painel da construção, quando não dá para começar agora: o que agendar, quanto custa e por que não, se for o caso.
function agendaCartao(i){
  if(!agendaLimite(s))return ''
  const lim=agendaLimite(s),ag=agendaDe(s),p=agendaPlano(s,i),marcada=ag.filter(a=>a.i===i).map(a=>a.alvo)
  const motivo={AGENDA_CHEIA:'Agenda cheia: '+ag.length+' de '+lim+'. Espere uma obra terminar ou retire um pedido.',INSUFFICIENT_RESOURCES:'Faltam recursos para pagar esta obra agora.',
    REQUIREMENT:p.alvo>MAX_LEVEL?'Nível máximo já previsto.':p.req.length?'Antes: '+names[p.req[0][0]]+' '+p.req[0][1]+'.':'Conclua a construção antes de agendar melhorias.'}[p.erro]
  return '<div class="agenda-cartao">'+(marcada.length?'<small>Na agenda: nível '+marcada.join(' e ')+'.</small>':'')+
    (motivo?'<small>Agenda: '+esc(motivo.charAt(0).toLowerCase()+motivo.slice(1))+'</small>'+(p.erro==='AGENDA_CHEIA'?btn('Ver agenda','queueCenter()'):''):
      (p.alvo>s.levels[i]+1?cost(p):'')+'<small>Pago agora; começa sozinha quando um pedreiro ficar livre.</small>'+go('Agendar nível '+p.alvo,"cmd('agenda',{i:"+i+'})'))+'</div>'
}
function agendaRetirar(id){
  const a=agendaDe(s).find(x=>x.id===id);if(!a)return
  return pedirCmd('Retirar da agenda?',names[a.i]+', nível '+a.alvo+'. Voltam '+Math.round(ECONOMY.refundRate*100)+'% dos recursos: '+fmt(a.cost.map(v=>Math.floor(v*ECONOMY.refundRate)))+'.','Retirar','agendaCancelar',{i:id})
}
function trainMax(u){
  const one=train(s,u,1).cost
  return Math.max(0,Math.min(armySpace(s),trainingLimit(s,u),...one.map((v,k)=>v?Math.floor(s.r[k]/v):trainingLimit(s,u))))
}
function trainingControls(u,quantity){
  const limit=trainingLimit(s,u),n=Math.max(1,Math.min(limit,quantity))
  return '<div class="training-box" data-unit="'+u+'"><small>Até '+limit.toLocaleString('pt-BR')+' por vez · '+armySpace(s).toLocaleString('pt-BR')+' vagas no exército</small>'+
    '<div class="training-controls"><button aria-label="Diminuir" onclick="trainQuantity(Number(document.querySelector(\'#trainQty\').value)-1)">−</button><input id="trainQty" aria-label="Quantidade de soldados" type="number" min="1" max="'+limit+'" value="'+n+'" oninput="trainQuantity(this.value,true)" inputmode="numeric"><button aria-label="Aumentar" onclick="trainQuantity(Number(document.querySelector(\'#trainQty\').value)+1)">+</button><button onclick="trainQuantity(Math.max(1,trainMax('+u+')))">Máx.</button></div>'+
    '<input id="trainSlider" aria-label="Quantidade de soldados" type="range" min="1" max="'+limit+'" value="'+n+'" oninput="trainQuantity(this.value)"><div id="trainCost">'+cost(train(s,u,n))+'</div>'+
    '<button class="go" id="trainSubmit" onclick="trainSelected('+u+')" '+(n>trainMax(u)?'disabled':'')+'><i class="glifo-real glifo-exercito" aria-hidden="true"></i><span>Treinar '+n+' soldados</span></button></div>'
}
function trainQuantity(value,editing=false){
  const box=$('.training-box'),input=$('#trainQty')
  if(!box||!input)return
  let n=Number(value),u=Number(box.dataset.unit),ok=Number.isInteger(n)&&n>=1&&n<=trainingLimit(s,u)
  if(!editing){n=Math.max(1,Math.min(trainingLimit(s,u),Math.floor(n)||1));input.value=n;ok=true}
  if(ok){
    $('#trainSlider').value=n
    const data=cost(train(s,u,n)),target=$('#trainCost')
    if(target.innerHTML!==data)target.innerHTML=data
  }
  const button=$('#trainSubmit')
  button.disabled=!ok||n>trainMax(u)||s.jobs.some(j=>j.q==='train'+u)
  const rotulo=$('#trainSubmit span')||button
  rotulo.textContent=ok?'Treinar '+n+' soldados':'Quantidade inválida'
}
function trainSelected(u){
  const n=Number($('#trainQty')?.value)
  if(!Number.isInteger(n)||n<1||n>trainMax(u))return toast('Quantidade, recursos ou capacidade militar insuficientes.')
  return cmd('train',{i:u,n})
}
function collectButton(i){
  return '<button class="resource-collect" data-collect="'+i+'" onclick="cmd(\'collect\',{i:'+i+'})" '+(collectable(s,i)?'':'disabled')+'>Recolher · '+collectable(s,i)+'</button>'
}
const heldText=i=>Math.floor(s.held[i]/3600000).toLocaleString('pt-BR')+' / '+Math.floor(unitCap(s,i)/3600000).toLocaleString('pt-BR')
function unitCollect(i){
  const v=collectableUnit(s,i),top=Math.floor(unitCap(s,i)/3600000)
  return '<div class="pd-barra"><div class="pd-linha"><span>Pronto para recolher</span><b data-held="'+i+'">'+heldText(i)+'</b></div><progress data-held-bar="'+i+'" max="'+Math.max(1,top)+'" value="'+Math.floor(s.held[i]/3600000)+'"></progress></div><button class="go resource-collect" data-unit="'+i+'" onclick="cmd(\'collectUnit\',{i:'+i+'})" '+(v?'':'disabled')+'>Recolher · '+v.toLocaleString('pt-BR')+'</button>'
}
function liveMenu(){
  if(!panel)return
  coletaAtualizar()
  for(const e of aside.querySelectorAll('[data-stock]'))e.textContent=Math.floor(s.stock[Number(e.dataset.stock)]/3600000)
  for(const e of aside.querySelectorAll('[data-producao]'))e.value=Math.min(e.max,Math.floor(s.stock[Number(e.dataset.producao)]/3600000))
  for(const e of aside.querySelectorAll('[data-collect]')){
    const n=collectable(s,Number(e.dataset.collect))
    e.disabled=n===0;e.textContent='Recolher · '+n
  }
  for(const e of aside.querySelectorAll('button.resource-collect[data-unit]')){const i=Number(e.dataset.unit),n=collectableUnit(s,i);e.disabled=n===0;e.textContent='Recolher · '+n.toLocaleString('pt-BR')}
  for(const e of aside.querySelectorAll('[data-held]'))e.textContent=heldText(Number(e.dataset.held))
  for(const e of aside.querySelectorAll('[data-held-bar]'))e.value=Math.floor(s.held[Number(e.dataset.heldBar)]/3600000)
  const all=$('#collectAll')
  if(all)all.disabled=!s.stock.some((v,i)=>collectable(s,i)>0)
  for(const e of aside.querySelectorAll('[data-clock]')){
    const end=Number(e.dataset.clock)
    if(end<=s.t){render();return}
    e.textContent=secs(end-s.t)
  }
  if($('[data-cup-time]'))$('[data-cup-time]').textContent=duration(cupScore(s,0))
  const board=$('[data-cup-board]')
  if(board){const html=cupBoard();if(board._last!==html){board.innerHTML=html;board._last=html}}
  if($('#trainQty'))trainQuantity($('#trainQty').value,true)
  if($('#itemQty'))refreshItemQty($('#itemQty').dataset.item)
}

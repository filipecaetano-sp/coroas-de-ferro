// Telas do Mercado, Salão de Guerra, Taverna e Poço dos Desejos. Só leem o estado e enviam comandos.
Object.assign(errors,{NOT_ALLY:'O destino precisa ser da sua aliança.',NEW_ALLY:'Membros novos na aliança só transferem depois de 24 horas.',
  MARKET_LIMIT:'Acima da capacidade da caravana ou do limite de hoje.',NO_RALLY:'Não há reunião de guerra ativa.',RALLY_FULL:'A reunião não comporta mais tropas.',
  TOO_FAR:'Sua tropa não chegaria antes da partida.',INVALID_TARGET:'Alvo inválido para ataque conjunto.',ITEM_LIMIT:'O inventário está cheio para este item.'})
const cityName=b=>b===s?'Sua cidade':b.ia?.nome||(rivals[seatOf(b)]||lordOf(b))
const materialName=id=>itemsById[id]?.name||id
const rewardText=r=>Object.entries(r).map(([id,n])=>n+'× '+materialName(id)).join(' · ')
function structurePanel(t){
  if(t===MERCADO)return marketPanel()
  if(t===SALAO)return hallPanel()
  if(t===TAVERNA)return tavernPanel()
  if(t===POCO)return wellPanel()
  return forgePanel()
}
// Troca com os mercadores: a escolha fica guardada enquanto a tela se atualiza.
let trocaEscolha=null
function trocaEscolher(muda){
  trocaEscolha={...trocaEscolha,...muda}
  if(trocaEscolha.de===trocaEscolha.para)trocaEscolha.para=[0,1,2,3].filter(k=>k!==trocaEscolha.de).sort((a,b)=>s.r[a]-s.r[b])[0]
  render()
}
function taxaMercadoTexto(taxa){
  return (Math.round(taxa*ESCALA_MERCADO)*100/ESCALA_MERCADO).toLocaleString('pt-BR',{maximumFractionDigits:1})
}
function trocaTexto(){
  const {de,para,n}=trocaEscolha,p=trocaPlano(s,de,para,n)
  return 'Entrega <b>'+numero(n)+'</b> '+goods[de].toLowerCase()+' · recebe <b>'+numero(p.recebe)+'</b> '+goods[para].toLowerCase()
}
function trocaQuantia(v){
  const max=trocaPlano(s,trocaEscolha.de,trocaEscolha.para,1).maximo
  trocaEscolha.n=Math.max(0,Math.min(max,Math.floor(Number(v)||0)))
  $('#trocaResumo').innerHTML=trocaTexto();$('#trocaEnviar').disabled=trocaPlano(s,trocaEscolha.de,trocaEscolha.para,trocaEscolha.n).recebe<1
}
function trocaPainel(){
  const ordem=[0,1,2,3].sort((a,b)=>s.r[b]*RULES.mercado.troca.valor[b]-s.r[a]*RULES.mercado.troca.valor[a])
  if(!trocaEscolha)trocaEscolha={de:ordem[0],para:ordem[3],n:0}
  const {de,para}=trocaEscolha,i=trocaPlano(s,de,para,1),passo=Math.max(1,Math.floor(i.maximo/100))
  trocaEscolha.n=Math.min(trocaEscolha.n,i.maximo)
  const fila=(rotulo,atual,campo)=>'<b>'+rotulo+'</b><div class="troca-fila">'+goods.map((g,k)=>'<button type="button" class="troca-op'+(k===atual?' on':'')+'" aria-pressed="'+(k===atual)+'" onclick="trocaEscolher({'+campo+':'+k+(campo==='de'?',n:0':'')+'})">'+portrait(materials[k],'')+'<span>'+g+'<small>'+compactNumber(s.r[k])+'</small></span></button>').join('')+'</div>'
  return '<div class="strategy-panel troca"><b>Trocar com os mercadores</b><small>Taxa '+taxaMercadoTexto(i.taxa)+'% · cabem hoje '+compactNumber(i.restante)+' de '+compactNumber(i.limite)+' · 1 pedra vale '+RULES.mercado.troca.valor[2]+', 1 ferro vale '+RULES.mercado.troca.valor[3]+'</small>'+
    fila('Entregar',de,'de')+fila('Receber',para,'para')+
    (i.maximo<1?'<small>'+(i.restante<1?'O limite de hoje acabou. Volta em '+secs((gameDay(s.t)+1)*day-s.t)+'.':'Não há '+goods[de].toLowerCase()+' para trocar.')+'</small>':
      '<input id="trocaN" type="range" aria-label="Quantidade a entregar" min="0" max="'+i.maximo+'" step="'+passo+'" value="'+trocaEscolha.n+'" oninput="trocaQuantia(this.value)"><p id="trocaResumo">'+trocaTexto()+'</p><button type="button" class="go" id="trocaEnviar" '+(trocaPlano(s,de,para,trocaEscolha.n).recebe<1?'disabled':'')+' onclick="trocaEnviar()">Trocar</button>')+'</div>'
}
async function trocaEnviar(){
  const {de,para,n}=trocaEscolha
  if(await cmd('troca',{i:de,para,n})){trocaEscolha.n=0;if(panel)render()}
}
function marketPanel(){
  const i=marketInfo(s),allies=s.bots.filter(b=>allied(s,b))
  let body='<div class="strategy-panel"><small>Até <b>'+i.capacidade.toLocaleString('pt-BR')+'</b> recursos · taxa '+taxaMercadoTexto(i.taxa)+'% · restam hoje '+i.restante.toLocaleString('pt-BR')+'</small>'
  if(s.levels[0]<RULES.mercado.casteloRemetente)body+='<small>Envios a partir do castelo '+RULES.mercado.casteloRemetente+'.</small>'
  else if(!allies.length)body+='<small>Entre em uma aliança para enviar recursos.</small>'
  else body+='<label>Destino<select id="tradeTo">'+allies.map(b=>'<option value="'+b.base.join(',')+'">'+esc(cityName(b))+' · castelo '+b.levels[0]+'</option>').join('')+'</select></label>'+
    goods.map((g,k)=>'<label>'+g+' <small>('+s.r[k].toLocaleString('pt-BR')+')</small><input id="trade'+k+'" type="number" inputmode="numeric" min="0" max="'+s.r[k]+'" value="0"></label>').join('')+
    go('Enviar caravana','sendTrade()')
  const log=(s.region.trade||[]).slice(-6).reverse()
  return trocaPainel()+pdDobra('caravana','Caravana para aliados',body+'</div>'+log.map(x=>pdLinha(x.dir==='out'?'Enviado':'Recebido',fmt(x.v))).join(''))
}
function sendTrade(){
  const p=$('#tradeTo').value.split(',').map(Number),a=[0,1,2,3].map(k=>Math.max(0,Math.floor(+$('#trade'+k).value||0)))
  cmd('send',{p,a})
}
// Escolha de tropas por fração do exército, respeitando o limite de uma marcha.
const rallyTroops=fraction=>botMarchArmy(s,fraction)
function hallPanel(){
  if(s.region.clan<0)return '<p>Entre em uma aliança para organizar ataques conjuntos.</p>'
  const mine=rallyOf(s),joined=s.jobs.find(j=>j.action==='rally'&&j.kind==='hold'&&j.host)
  let body='<div class="strategy-panel"><small>Capacidade da sua reunião: <b>'+rallyCapacity(s).toLocaleString('pt-BR')+'</b> tropas · até '+RULES.salao.participantes+' participantes</small>'
  if(mine){
    const m=rallyMembers(s,s,mine.rally),total=sum(mine.a)+m.reduce((n,x)=>n+sum(x.j.a),0)
    body+='<b>Reunião contra '+esc(cityName(town(s,mine.p)))+'</b><small>Parte em <span data-clock="'+mine.end+'">'+secs(Math.max(0,mine.end-s.t))+'</span> · '+total.toLocaleString('pt-BR')+' tropas</small>'+
      m.map(x=>'<small>'+esc(cityName(x.b))+' · '+sum(x.j.a).toLocaleString('pt-BR')+' tropas</small>').join('')+btn('Cancelar reunião',"cmd('rallyCancel')",'danger')
  }else if(joined)body+='<b>Você participa de uma reunião aliada</b><small>Sua tropa volta em caso de cancelamento.</small>'+btn('Retirar minha tropa',"cmd('rallyLeave')",'danger')
  else{
    const hosts=s.bots.filter(b=>allied(s,b)&&rallyOf(b))
    body+=hosts.map(b=>'<small>'+esc(cityName(b))+' convoca contra '+esc(cityName(town(s,rallyOf(b).p)))+'</small>'+go('Enviar metade do exército',"cmd('rallyJoin',{p:["+b.base+"],a:["+rallyTroops(.5)+"]})")).join('')
    const targets=s.bots.filter(b=>noMapa(b)&&!allied(s,b)&&safeUntil(b)<=s.t&&!newcomer(b,s.t)&&!pact(s,b,s.t)).sort((a,b)=>distance(a.base,s.base)-distance(b.base,s.base)).slice(0,6)
    body+=!sum(s.army)?'<small>Treine tropas para convocar.</small>':!targets.length?'<small>Nenhum alvo vulnerável agora.</small>':
      '<label>Alvo<select id="rallyTarget">'+targets.map(b=>'<option value="'+b.base.join(',')+'">'+esc(cityName(b))+' · castelo '+b.levels[0]+'</option>').join('')+'</select></label>'+
      '<label>Preparo<select id="rallyPrep">'+RULES.salao.preparoMin.map(n=>'<option value="'+n+'">'+n+' minutos</option>').join('')+'</select></label>'+
      '<label>Sua tropa<select id="rallyPart"><option value="1">Marcha completa</option><option value=".5">Metade do exército</option><option value=".25">Um quarto</option></select></label>'+
      go('Convocar ataque conjunto','callRally()')
  }
  return body+'</div>'
}
function callRally(){
  cmd('rallyStart',{p:$('#rallyTarget').value.split(',').map(Number),n:+$('#rallyPrep').value,a:rallyTroops(+$('#rallyPart').value),formation:s.strategy.formation})
}
function tavernPanel(){
  const list=contracts(s)
  return '<div class="strategy-panel"><small>Contratos de hoje · renovam à meia-noite (UTC).</small>'+list.map(c=>
    '<div class="resource-card"><b>'+esc(c.texto)+'</b><progress max="'+c.goal+'" value="'+c.progress+'"></progress><small>'+c.progress.toLocaleString('pt-BR')+' / '+c.goal.toLocaleString('pt-BR')+'</small>'+premioFita({itens:c.reward})+
    (c.claimed?'<small>✓ Recompensa recebida</small>':c.progress>=c.goal?go('Receber',"cmd('contract',{i:"+c.i+"})"):'')+'</div>').join('')+'</div>'
}
function wellPanel(){
  const w=wellInfo(s)
  return '<div class="strategy-panel"><b>Desejos grátis · '+w.restamGratis+' de '+w.gratis+'</b><small>Cada desejo entrega meia hora de produção (às vezes em dobro).</small>'+
    (w.restamGratis?'<div class="pd-dupla">'+goods.map((g,k)=>pdBotao('+'+wishYield(s,k).toLocaleString('pt-BR'),"cmd('wish',{i:"+k+'})',materials[k])).join('')+'</div>':'<small>Voltam amanhã.</small>')+
    '</div><div class="strategy-panel"><b>Oferendas · '+w.restamPagos+' restantes</b><small>Recebe um material de forja. Chances I–V: '+w.chances.map(c=>c+'%').join(' · ')+'. 8% de chance de aceleração de 1 h.</small>'+
    (w.restamPagos?cost({cost:w.custo},false)+go('Fazer oferenda',"cmd('wishPaid')"):'<small>Limite de hoje atingido.</small>')+
    '<small>Materiais: '+[1,2,3,4,5].map(n=>materialName('mat'+n)+' '+itemCount(s,'mat'+n)).join(' · ')+'</small></div>'
}
Object.assign(errors,{ARMORY_FULL:'Arsenal cheio. Desmanche uma peça.',GEAR_LOCKED:'Aguarde o retorno das tropas para mexer no equipamento.',
  LORD_LEVEL:'Nível de governante insuficiente.',NO_MATERIAL:'Materiais insuficientes. Use o Poço dos Desejos e a Taverna.'})
let forgeChoice={i:0,line:0,rarity:0,tier:0}
function setForge(k,v){forgeChoice={...forgeChoice,[k]:+v};render()}
const pct=v=>(Math.round(v*1000)/10).toLocaleString('pt-BR')+'%'
// A peça mostra a especialização: militar, defensiva, economia ou coleta. Espaço vazio usa a linha escolhida na forja.
function gearArt(slot,line=forgeChoice.line){return 'gear_'+(GEAR_LINES[line]||GEAR_LINES[0]).id+'_'+slot}
function gearCard(x){
  const worn=s.gear.worn[x.slot]===x.id,max=x.plus>=RULES.equipamento.aprimoramentoMax,c=max?null:enhanceCost(s,x),atual=gearItem(s,s.gear.worn[x.slot]||-1)
  const compara=!worn&&atual?'<div class="compare"><span><small>Em uso</small><b>+'+pct(gearValue(atual))+'</b><small>'+esc(GEAR_LINES[atual.line].efeito)+'</small></span><i>→</i><span class="'+(gearValue(x)>gearValue(atual)?'up':'down')+'"><small>Esta peça</small><b>+'+pct(gearValue(x))+'</b><small>'+esc(GEAR_LINES[x.line].efeito)+'</small></span></div>':''
  return '<div class="resource-card gear-card"><div class="gear-head"><span class="gear-slot r'+x.rarity+'">'+portrait(gearArt(x.slot,x.line),'')+(x.plus?'<em>+'+x.plus+'</em>':'')+'</span><div><b>'+esc(gearName(x))+'</b><small>+'+pct(gearValue(x))+' de '+GEAR_LINES[x.line].efeito+(worn?' · equipada':'')+'</small><small>Governante nível '+RULES.equipamento.nivelSenhor[x.tier]+'</small></div></div>'+compara+
    (c?'<div class="recipe">'+recipeCost(c)+'</div><small>Aprimoramento +'+(x.plus+1)+' · Ferraria '+c.forja+'</small>'+btn('Aprimorar',"cmd('enhance',{n:"+x.id+'})'):'<small>Aprimoramento máximo.</small>')+
    (worn?btn('Retirar',"cmd('unequip',{i:"+x.slot+'})'):go('Equipar',"cmd('equip',{n:"+x.id+'})')+btn('Desmanchar (+'+RULES.equipamento.desmanche+' materiais)',"pedirCmd('Desmanchar esta peça?','Ela vira materiais e não volta.','Desmanchar','salvage',{n:"+x.id+'})','danger'))+'</div>'
}
// Ingredientes ilustrados: o que falta aparece em vermelho.
function recipeCost(c){
  return c.cost.map((v,k)=>v?'<span class="'+(v>s.r[k]?'falta':'')+'">'+portrait(materials[k],'')+compactNumber(v)+'</span>':'').join('')+
    (c.mats?'<span class="'+(itemCount(s,c.mats.id)<c.mats.n?'falta':'')+'" title="'+esc(materialName(c.mats.id))+'">'+portrait('item_'+c.mats.id,'')+itemCount(s,c.mats.id)+'/'+c.mats.n+'</span>':'')
}
function forgePanel(){
  const e=RULES.equipamento,f=forgeChoice,level=s.levels[FERRARIA],job=s.jobs.find(j=>j.kind==='forge')
  const pick=(k,label,list)=>'<label>'+label+'<select onchange="setForge(\''+k+'\',this.value)">'+list.map((v,n)=>'<option value="'+n+'"'+(f[k]===n?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>'
  const c=forgeCost(s,f.rarity,f.tier),need=Math.max(e.forjaPorRaridade[f.rarity],e.forjaPorTier[f.tier]),lord=e.nivelSenhor[f.tier]
  const block=level<need?'Exige Ferraria nível '+need+'.':lordLevel(s)<lord?'Exige governante nível '+lord+'.':itemCount(s,c.mats.id)<c.mats.n?'Faltam materiais.':c.cost.some((v,k)=>v>s.r[k])?'Recursos insuficientes.':''
  const usada=n=>gearItem(s,s.gear?.worn[n]||-1)
  const slot=n=>{const x=usada(n);return '<button class="gear-slot '+(x?'r'+x.rarity:'empty')+(f.i===n?' sel':'')+'" aria-label="'+esc(GEAR_SLOTS[n]+(x?' · '+gearName(x):' · vazio'))+'" onclick="setForge(\'i\','+n+')">'+portrait(gearArt(n,x?.line),'')+(x?.plus?'<em>+'+x.plus+'</em>':'')+'</button>'}
  const nova={slot:f.i,line:f.line,rarity:f.rarity,tier:f.tier,plus:0},atual=usada(f.i),bonus=GEAR_LINES.map((l,n)=>[l.nome,l.efeito,gearBonus(s,n)])
  const guardadas=(s.gear?.items||[]).filter(x=>x.slot===f.i).sort((a,b)=>(s.gear.worn.includes(b.id)-s.gear.worn.includes(a.id))||b.rarity-a.rarity||b.plus-a.plus)
  return '<div class="forge-stage"><div class="forge-col">'+[0,1,2].map(slot).join('')+'</div><div class="forge-hero">'+portrait(governorArt(s),'')+'<span class="forge-fire"></span>'+[0,1,2,3,4].map(k=>'<i class="forge-spark" style="left:'+(38+k*6)+'%;--dx:'+(-26+k*13)+'px;animation-delay:'+(-k*.43)+'s"></i>').join('')+'</div><div class="forge-col">'+[3,4,5].map(slot).join('')+'</div></div>'+
    '<div class="stat-strip forge-stats">'+bonus.map(([n,ef,v])=>'<div><small>'+esc(n)+' · '+esc(ef)+'</small><b>+'+pct(v)+'</b></div>').join('')+'</div><small>3 ou 6 peças da mesma especialização somam um bônus de conjunto.</small>'+
    '<div class="strategy-panel"><b>Forjar · '+esc(GEAR_SLOTS[f.i])+'</b>'+(job?'':'<div class="forge-peca">'+portrait(gearArt(f.i,f.line),'')+'</div>')+(job?'<div class="recipe"><span>'+portrait(gearArt(job.i??f.i,job.line),'')+'Peça na forja · <span data-job-time="'+job.id+'">'+secs(job.end-s.t)+'</span></span></div>'+jobMeter(job)+btn('Ver fila','job('+job.id+')'):
      '<div class="rar-row" role="group" aria-label="Raridade">'+GEAR_RARITY.map((n,k)=>'<button class="rar-chip r'+k+(f.rarity===k?' active':'')+'" aria-pressed="'+(f.rarity===k)+'" aria-label="'+esc(n)+'" onclick="setForge(\'rarity\','+k+')">'+portrait('item_mat'+(k+1),'')+'</button>').join('')+'</div>'+
      '<div class="row">'+pick('line','Especialização',GEAR_LINES.map(l=>l.nome))+pick('tier','Patente',e.nivelSenhor.map(n=>'Governante '+n))+'</div>'+
      '<div class="compare"><span><small>Em uso</small><b>'+(atual?'+'+pct(gearValue(atual)):'—')+'</b><small>'+(atual?esc(GEAR_LINES[atual.line].efeito):'Espaço vazio')+'</small></span><i>→</i><span class="'+(!atual||gearValue(nova)>gearValue(atual)?'up':'down')+'"><small>'+esc(GEAR_RARITY[f.rarity])+'</small><b>+'+pct(gearValue(nova))+'</b><small>'+esc(GEAR_LINES[f.line].efeito)+'</small></span></div>'+
      '<div class="recipe">'+recipeCost(c)+'<span>◷ '+secs(c.sec*1000)+'</span></div>'+(block?'<small>'+block+'</small>':go('Forjar peça',"cmd('forge',forgeChoice)")))+'</div>'+
    pdDobra('materiais','Materiais de forja','<div class="rar-row">'+[1,2,3,4,5].map(n=>'<span class="rar-chip r'+(n-1)+'" title="'+esc(materialName('mat'+n))+'">'+portrait('item_mat'+n,'')+'<em>'+itemCount(s,'mat'+n)+'</em></span>').join('')+'</div>'+
      [1,2,3,4].map(n=>itemCount(s,'mat'+n)>=e.fundir&&level>=e.forjaPorRaridade[n]?btn('Fundir '+e.fundir+' em 1 '+materialName('mat'+(n+1)),"cmd('combine',{item:'mat"+n+"'})"):'').join(''))+
    '<h3 class="subheading">Arsenal · '+esc(GEAR_SLOTS[f.i])+' ('+(s.gear?.items.length||0)+' / '+e.maximo+' no total)</h3>'+(guardadas.length?guardadas.map(gearCard).join(''):'<p>Nenhuma peça deste tipo no arsenal.</p>')
}

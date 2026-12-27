// Requisitos de obra: o que falta, em que pé está e o próximo passo para cumprir. Vale para qualquer construção; no castelo há
// também o plano dos próximos níveis. A tabela é a do motor (RULES.castelo.requisitos, em rules.ts): a tela só lê.
const REQ_PLANO=6
// Melhor unidade do tipo pedido e o que ela precisa agora.
function requisitoPasso(tipo,nivel){
  const lista=slotsOf(tipo),i=lista.reduce((a,b)=>s.levels[b]>s.levels[a]?b:a,lista[0]),l=s.levels[i],obra=s.jobs.find(j=>j.kind==='build'&&!j.demolition&&typeOf(j.i)===tipo&&s.levels[j.i]>=l)
  if(l>=nivel)return {i,l,ok:true,texto:'Cumprido'}
  if(obra)return {i:obra.i,l,texto:'Em obra, termina em '+secs(obra.end-s.t)}
  const trava=castleLock(s,i);if(trava)return {i,l,texto:'Libera no castelo '+trava}
  const d=plan(s,i),falta=d.cost.map((v,k)=>v>s.r[k]?goods[k].toLowerCase():'').filter(Boolean)
  if(d.req.length)return {i,l,texto:'Antes: '+d.req.map(([b,n])=>names[b]+' '+n).join(', ')}
  if(!l&&i!==12&&!lotRoom(s,i).cabe)return {i,l,texto:lotMessage(i)||'Sem lote livre agora'}
  if(falta.length)return {i,l,texto:'Junte '+falta.join(' e ')}
  return {i,l,pronto:true,texto:l?'Pode melhorar agora':'Pode construir agora'}
}
function requisitoLinha([tipo,nivel]){
  const p=requisitoPasso(tipo,nivel)
  return '<button type="button" class="rq-linha'+(p.ok?' ok':p.pronto?' pronto':'')+'" onclick="buildingUI('+p.i+')">'+portrait(site(p.i,Math.max(1,p.l)),'')+'<span><b>'+esc(names[tipo])+'</b><small>'+esc(p.texto)+'</small></span><em>'+p.l+'<i>/</i>'+nivel+'</em></button>'
}
const requisitosLista=req=>'<div class="rq-lista">'+req.map(requisitoLinha).join('')+'</div>'
// No castelo mostra a lista inteira, com o que já foi cumprido; nas outras, só o que falta.
function requisitosDe(i,d){
  if(i!==0)return d.req.length?'<h3 class="subheading">Falta para esta obra</h3>'+requisitosLista(d.req):''
  const l=s.levels[0],req=castleNeeds(l+1),feitos=req.filter(([t,n])=>bestLevel(s,t)>=n).length
  return '<h3 class="subheading">Requisitos do nível '+(l+1)+' · '+feitos+' de '+req.length+'</h3>'+requisitosLista(req)+btn('Ver o plano dos próximos níveis','planoCasteloUI()')
}
function planoCasteloNivel(n){
  const req=castleNeeds(n),d=levelCost(0,n),lotes=CITY_LOTS.filter(x=>x.nivel===n).length,vistos=new Set(names.map((_,i)=>i).filter(i=>UNLOCKS[i].nivel<n).map(typeOf)),novas=names.map((_,i)=>i).filter(i=>UNLOCKS[i].nivel===n&&!vistos.has(typeOf(i))&&vistos.add(typeOf(i)))
  const etapa=ETAPAS_CIDADE.find((e,k)=>k&&ETAPAS_CIDADE[k-1].ate+1===n)
  const ganhos=[lotes&&lotes+(lotes>1?' lotes':' lote'),...novas.map(i=>names[i]),...marcosCastelo(n),etapa&&etapa.nome].filter(Boolean)
  return '<div class="rq-nivel"><div class="rq-topo"><b>Nível '+n+'</b><small>'+secs(royalTime(s,'build',d.sec)*1000)+'</small></div><div class="rq-chips">'+req.map(([t,k])=>'<span class="'+(bestLevel(s,t)>=k?'ok':'')+'">'+esc(names[t])+' '+k+'</span>').join('')+'</div>'+
    '<small class="rq-custo">'+d.cost.map((v,k)=>v?compactNumber(v)+' '+goods[k].toLowerCase():'').filter(Boolean).join(' · ')+'</small>'+(ganhos.length?'<small class="rq-ganho">Libera: '+esc(ganhos.join(', '))+'</small>':'')+'</div>'
}
function planoCasteloUI(todos=false){
  show(()=>{
    const l=s.levels[0],fim=todos?MAX_LEVEL:Math.min(MAX_LEVEL,l+REQ_PLANO)
    return ['Plano do castelo','<p class="nota">Cada nível pede construções diferentes. A muralha acompanha os níveis pares; as outras se revezam. O que você já conquistou nunca é perdido.</p>'+Array.from({length:Math.max(0,fim-l)},(_,k)=>planoCasteloNivel(l+1+k)).join('')+
      (fim<MAX_LEVEL?btn('Ver até o nível '+MAX_LEVEL,'planoCasteloUI(true)'):'')]
  },!todos)
}

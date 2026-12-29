// Menu contextual das construções: nome, nível, estado e ações ao redor do prédio tocado.
let ring=null
const ringEl=document.createElement('div');ringEl.id='ring';ringEl.hidden=true;document.body.appendChild(ringEl)
function closeRing(){if(!ring)return;ring=null;ringEl.hidden=true;ringEl.innerHTML=''}
function ringActions(i){
  const t=typeOf(i),l=s.levels[i],j=s.jobs.find(m=>m.kind==='build'&&m.i===i),d=l<MAX_LEVEL?plan(s,i):null,out=[]
  const ag=agendaLimite(s)&&l?agendaPlano(s,i):null,painel='buildingUI('+i+')',k=[1,5,6,7].indexOf(t),u=schools.indexOf(i)
  if(j){
    if(freeFinish(s,j))out.push(['Concluir','medal_acelera','obraConcluir('+j.id+')','ok','Grátis'])
    out.push(['Acelerar','item_speed300','job('+j.id+')','',shortTime(j.end-s.t)])
    if(ag&&!ag.erro&&!j.demolition)out.push(['Agendar','medal_agenda',painel,'','Nível '+ag.alvo])
  }
  else if(d&&!freeBuildQueue(s)&&ag&&!ag.erro)out.push(['Agendar','medal_agenda',painel,'ok','Nível '+ag.alvo])
  else if(d)out.push(['Melhorar','medal_build',painel,d.req.length||d.cost.some((v,n)=>v>s.r[n])||!freeBuildQueue(s)?'dim':'ok',d.req.length?names[d.req[0][0]]+' '+d.req[0][1]:d.cost.some((v,n)=>v>s.r[n])?'Sem recursos':!freeBuildQueue(s)?'Fila ocupada':shortTime(d.sec*1000)])
  if(k>=0&&l){const n=collectableUnit(s,i);out.push(['Recolher','medal_collect',n>0?"cmd('collectUnit',{i:"+i+'})':painel,n>0?'ok':'dim',n>0?compactNumber(n):espacoLocal(s,k)?'Vazio':'Cheio'])}
  if(u>=0&&l){const m=s.jobs.find(x=>x.q==='train'+u);out.push(['Treinar',soldiers[u],m?'job('+m.id+')':painel,'',m?shortTime(m.end-s.t):compactNumber(s.army[u])])}
  if(t===8&&l){const m=s.jobs.find(x=>x.kind==='tech');out.push(['Pesquisar','medal_book',m?'job('+m.id+')':painel,'',m?shortTime(m.end-s.t):''])}
  if(t===3&&l&&sum(s.hurt))out.push(['Curar','item_medkit',painel,'ok',compactNumber(sum(s.hurt))])
  if(i===0){if(l===MAX_LEVEL)out.push(['Legado','medal_city','legadoUI()','ok','']);out.push(['Governante','medal_crown','progressionUI()','','']);out.push(['Construir','medal_grid','construction()','',''])}
  if(i===14&&l)out.push(['Diplomacia','medal_alliance','diplomacyUI()','',''])
  if(i===15&&l)out.push(['Exército','medal_army','army()','',''])
  if(i===12&&l)out.push(['Defesa','medal_defesa','defense()','',''])
  if(i===13&&l)out.push(['Vigiar','medal_vigiar','defense()','',''])
  if(t===MERCADO&&l)out.push(['Trocar','medal_troca',painel,'',''])
  if(t===SALAO&&l)out.push(['Reunir','medal_reunir',painel,'',''])
  if(t===FERRARIA&&l)out.push(['Forjar','item_build900',painel,'',''])
  if(t===TAVERNA&&l)out.push(['Contratos','medal_contratos',painel,'',''])
  if(t===POCO&&l)out.push(['Desejar','medal_desejo',painel,'',''])
  if(annexesOf(s,i).length)out.push(['Anexos','medal_anexos','annexesUI('+i+')','',''])
  out.push(['Detalhes','medal_search',painel,'',''])
  if(s.layout&&i!==0&&i!==12&&l&&!j)out.push(['Mover','medal_mover','startPlacement('+i+',true)','',''])
  return out.slice(0,5)
}
// Construções que dividem o mesmo lote (saves com mais obras do que lotes): todas continuam ativas.
function annexesUI(i){show(()=>['Lote compartilhado','<p class="parcel-details">'+lotName(s.layout[i])+' · todas produzem normalmente.</p>'+[i,...annexesOf(s,i)].map(k=>listAction(site(k,s.levels[k]||1),names[k],'Nível '+s.levels[k]+(k===i?' · dona do lote':' · anexo'),'buildingUI('+k+')')).join('')],true,'annexesUI')}
function selectBuilding(i){
  if(world||placement||panel)return buildingUI(i)
  if(castleLock(s,i)||!parcelActive(s,i))return buildingUI(i)
  if(ring&&ring.i===i){closeRing();return buildingUI(i)}
  ring={i,at:performance.now()};focusRing=i;drawRing(true)
  const [x,y]=buildingSpot(s,i),[sx,sy]=screen(x,y)
  // Traz para dentro da área livre quando está perto da borda ou atrás do HUD.
  if(sx<110||sx>W-110||sy<230||sy>H-250)glideTo(x,y+Math.min(60,40/z))
  tocar('pagina')
}
let focusRing=-1
function drawRing(novo=false){
  if(!ring)return
  const i=ring.i
  if(world||placement||!parcelActive(s,i))return closeRing()
  const acoes=ringActions(i),j=s.jobs.find(m=>m.kind==='build'&&m.i===i),l=s.levels[i]
  const html='<div class="ring-name"><b>'+esc(i===0?'Salão do trono':names[i])+'</b><small>'+(j?esc(workLabel(j)):'Nível '+l+(l>=MAX_LEVEL?' · Máximo':''))+'</small></div><div class="ring-row">'+
    acoes.map(([n,art,op,cls,extra],k)=>'<button class="ring-act '+cls+'" style="--k:'+k+';--n:'+acoes.length+'" aria-label="'+esc(n+(extra?' · '+extra:''))+'" onclick="const f=()=>{'+esc(op)+'};closeRing();f()"><span class="ring-disc">'+portrait(art,'medal-art')+'</span><b>'+esc(n)+'</b>'+(extra?'<small>'+esc(extra)+'</small>':'')+'</button>').join('')+'</div>'
  if(ring.html!==html){ring.html=html;ringEl.innerHTML=html}
  ringEl.hidden=false
  if(novo&&motionOn())ringEl.animate([{opacity:0,scale:.86},{opacity:1,scale:1}],{duration:150,easing:'cubic-bezier(.2,.8,.3,1.2)'})
  placeRing()
}
function placeRing(){
  if(!ring)return
  if(world||panel||placement||!z)return closeRing()
  const [x,y]=buildingSpot(s,ring.i),[sx,sy]=screen(x,y),w=ringEl.offsetWidth,h=ringEl.offsetHeight
  if(sx<-60||sx>W+60||sy<20||sy>H+40)return closeRing()
  ringEl.style.transform='translate('+Math.round(Math.max(6,Math.min(W-w-6,sx-w/2)))+'px,'+Math.round(Math.max(112,Math.min(H-h-140,sy+10*Math.min(1,z))))+'px)'
}

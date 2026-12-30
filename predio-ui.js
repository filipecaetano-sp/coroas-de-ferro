// Menus das construções. Uma só planta para todas: topo com a arte e os números de hoje e do próximo nível, a função do prédio no
// meio, o que é raro numa dobra, e a melhoria sempre à vista na barra de baixo. Só lê o estado e envia comandos.
// Dobras abertas continuam abertas quando a tela se redesenha sozinha.
const pdAbertas=new Set()
function pdDobra(id,titulo,corpo,aberta=false){
  if(!corpo)return ''
  return '<details class="pd-dobra" data-pd="'+id+'"'+(pdAbertas.has(id)!==aberta?' open':'')+' ontoggle="pdGuarda(this,'+aberta+')"><summary>'+titulo+'</summary><div>'+corpo+'</div></details>'
}
function pdGuarda(e,aberta){if(e.open!==aberta)pdAbertas.add(e.dataset.pd);else pdAbertas.delete(e.dataset.pd)}
const pdBotao=(titulo,acao,arte='',css='')=>'<button type="button" class="peca pd-botao '+css+'" onclick="'+acao+'">'+(arte?portrait(arte,''):'')+'<span>'+titulo+'</span></button>'
const pdLinha=(nome,valor)=>'<div class="pd-linha"><span>'+nome+'</span><b>'+valor+'</b></div>'
const pdBarra=(nome,atual,max,cls='')=>'<div class="pd-barra '+cls+'"><div class="pd-linha"><span>'+nome+'</span><b>'+numero(atual)+' / '+numero(max)+'</b></div><progress max="'+Math.max(1,max)+'" value="'+Math.min(max,atual)+'"></progress></div>'
// Custo numa linha: ícone, quantidade e, se não houver bastante, quanto falta. O tempo fecha a linha.
const custoTempo=d=>'<span class="custo-tempo" aria-label="Tempo">'+glifoReal('tempo')+'<b>'+secs(d.sec*1000).replace(/ (min|s) 0 \w+$/,' $1')+'</b></span>'
function cost(d,tempo=true){
  const l=d.cost.map((v,i)=>{
    if(!v)return ''
    const falta=Math.max(0,v-Math.floor(s.r[i])),nome=esc(goods[i])
    return '<span class="custo-item'+(falta?' insufficient':'')+'" data-custo="'+v+'" title="'+nome+'" aria-label="'+nome+': '+v.toLocaleString('pt-BR')+(falta?', faltam '+falta.toLocaleString('pt-BR'):'')+'">'+portrait(materials[i],'')+'<b>'+compactNumber(v)+'</b>'+(falta?'<small>−'+compactNumber(falta)+'</small>':'')+'</span>'
  }).join('')
  return l||tempo?'<div class="custo n'+(d.cost.filter(Boolean).length+(tempo?1:0))+'">'+l+(tempo?custoTempo(d):'')+'</div>':''
}
// Fila em andamento: o que é, quanto falta, barra e os dois atalhos que importam.
function pdFila(j,titulo){
  return '<div class="pd-fila"><div class="pd-linha"><span>'+esc(titulo||jobName(j))+'</span><b class="job-clock" data-job-time="'+j.id+'">'+secs(j.end-s.t)+'</b></div>'+jobMeter(j)+(RULES.gratis.filas[j.kind]?gratisPainel(j):'')+
    '<div class="pd-dupla">'+pdBotao('Acelerar','bag('+j.id+')','item_speed300')+pdBotao('Detalhes','job('+j.id+')')+'</div></div>'
}
// ---------- topo ----------
function buildingStats(i){
  const t=typeOf(i),l=s.levels[i],max=l>=MAX_LEVEL,nx=max?l:l+1,n=v=>Math.floor(v).toLocaleString('pt-BR')
  const bonus=1+modifierSum(s,'producao',{k:PRODUCES[t]}),rows=[]
  const add=(nome,f)=>rows.push([nome,l?f(l):'',max?'':f(nx)])
  if(PRODUCES[t]!==undefined){add('Produção por hora',x=>n(unitRate(t,x)*bonus));add('Acumula até',x=>n(unitRate(t,x)*bonus*hoursStored(s)))
    if(!max){
      const delta=(unitRate(t,nx)-unitRate(t,l))*bonus,obra=plan(s,i)
      if(delta>0){
        const retorno=equivalente(obra.cost)/(delta*SAFRA.pesos[PRODUCES[t]])
        rows.push(['Ganho em 24 h','', '+'+n(delta*24)],['Retorno após a obra¹','',Math.ceil(retorno)+' h'])
      }
    }
  }
  if(t===0)add('Lotes da cidade',x=>n(cityUnlockedLots(x)))
  if(t===3)add('Leitos',x=>n(HOSPITAL_BEDS*x*(1+estudo(s,'leitos')+RULES.maestria.leitosPorNivel*(s.tech[14]||0))))
  if(t===TENDA){add('Volume por treino',x=>'+'+n(TENT_VOLUME.v[x]));add('Velocidade de treino',x=>'+'+TENT_SPEED.v[x]+'%')}
  if(t===4)add('Protegido por recurso',x=>n(protectedAt(x)))
  if(t===15)add('Tropas por marcha',x=>{const levels=s.levels.slice();levels[i]=x;return n(marchSize({...s,levels}))})
  if(t===14){add('Ajudas por obra',x=>n(embassyHelp(x).times));add('Tempo por ajuda',x=>embassyHelp(x).sec+' s')}
  if(t===12)add('Integridade',x=>n(100*x*(1+estudo(s,'muralha'))))
  if(buildingPower(i,nx))add('Poder',x=>n(buildingPower(i,x)))
  return rows.length?'<div class="pd-nums">'+rows.map(([nome,hoje,depois])=>'<div class="pd-linha"><span>'+nome+'</span><b>'+(hoje||'')+(hoje&&depois&&hoje!==depois?'<i aria-label="passa para">→</i>':'')+(depois&&hoje!==depois?'<em>'+depois+'</em>':'')+'</b></div>').join('')+'</div>'+(rows.some(r=>r[0].endsWith('¹'))?'<small class="pd-nota">¹ Estimativa em produção contínua, ponderada pela raridade. Sem consumo ou perdas por lotação.</small>':''):''
}
function pdTopo(i){
  const l=s.levels[i],t=typeOf(i),units=UNIT_UNLOCKS[t],faixa=l&&l<MAX_LEVEL?architectureRange(i,l):'',nome=architectureName(i,l)
  const nota=[units&&l?unitCount(s,t)+' de '+unitLimit(s,t)+' na cidade'+(unitLimit(s,t)<units.length?', mais uma no castelo '+units[unitLimit(s,t)]:''):'',l===MAX_LEVEL?'Nível máximo':''].filter(Boolean)
  return '<section class="pd-topo"><div class="pd-arte">'+portrait(site(i,l||1),'')+'</div><div class="pd-info"><strong>'+esc(l?nome:'Nova construção')+'</strong><small title="'+esc(faixa?'Aparência dos níveis '+faixa:'')+'">'+esc((UNLOCKS[i]?.funcao)||'')+'</small>'+buildingStats(i)+(nota.length?'<small class="pd-nota">'+esc(nota.join(' · '))+'</small>':'')+'</div></section>'
}
// ---------- função de cada prédio ----------
function pdFuncao(i){
  const l=s.levels[i],t=typeOf(i),u=schools.indexOf(i)
  if(!i)return '<small class="pd-nota">'+shieldText(s)+'</small>'+(l>=28?legadoAtalho():'')
  if(!l)return s.pioneer&&[1,5].includes(i)?'<small class="pd-nota">A produção começa ao fim da obra e segue com o jogo fechado.</small>':''
  if([1,5,6,7].includes(t))return unitCollect(i)
  if(u>=0){
    const j=s.jobs.find(m=>m.q==='train'+u)
    return '<div class="pd-tropa">'+portrait(tropaArte(u),'')+'<span><b>'+esc(units[u])+'</b><small>'+numero(s.army[u])+' prontas · degrau '+(s.tier?.[u]||1)+'</small></span>'+pdBotao('Tropas','army()')+'</div>'+
      (j?pdFila(j,'Treinando '+numero(sum(j.a||[j.n||0]))):trainingControls(u,s.pioneer&&u===0&&s.trained===0&&!(typeof storyGuiding==='function'&&storyGuiding())?30:10))
  }
  if(t===3)return pdBarra('Feridos',sum(s.hurt),beds(s))+hospitalCura()
  if(t===4)return go('Ver estoque do reino','resources()')
  if(t===8)return academiaCartao()
  if(t===12)return pdBarra('Muralha',hpWall(s),100*l,s.region.breach?'ferida':'')+pdLinha('Bônus de defesa','+'+wallBonus(s))+
    (s.region.breach?cost({cost:repairCost(s)},false)+go('Reparar a muralha',"cmd('repair')"):'')+pdBotao('Ver defesa','defense()','medal_alliance')+trapCard()
  if(t===13)return beaconPanel(l)
  if(t===14)return pdLinha('Territórios',s.estates.lands.length+' / '+territoryLimit(s))+pdLinha('Tratado de paz','30 min por nível')+go('Diplomacia e pedidos','diplomacyUI()')
  if(t===15)return pdLinha('Tempo de reunião',secs(rallyDelay(s)*1000))+pdLinha('Capacidade do exército',numero(armyCapacity(s))+' tropas')+go('Localizar fortalezas','landUI()')
  if(CIVIC_TYPES.includes(t))return structurePanel(t)
  return ''
}
// Castelo: o que falta em linhas com atalho; o que já foi cumprido só como etiqueta.
function pdRequisitos(i,d){
  if(i)return d.req.length?requisitosLista(d.req):''
  if(s.levels[0]>=MAX_LEVEL)return ''
  const req=castleNeeds(s.levels[0]+1),falta=req.filter(([t,n])=>bestLevel(s,t)<n),ok=req.filter(([t,n])=>bestLevel(s,t)>=n)
  return '<div class="pd-titulo"><b>Requisitos do nível '+(s.levels[0]+1)+'</b><small>'+ok.length+' de '+req.length+'</small></div>'+(falta.length?requisitosLista(falta):'')+
    (ok.length?'<div class="rq-chips">'+ok.map(([t,n])=>'<span class="ok">'+esc(names[t])+' '+n+'</span>').join('')+'</div>':'')
}
function pdCastelo(l){
  return pdDobra('recinto','Recinto e obras','<div class="pd-barra"><div class="pd-linha"><span>Lotes abertos</span><b>'+cityUnlockedLots(l)+' / '+CITY_LOTS.length+'</b></div><progress max="'+(UNLOCK_LEVELS.length-1)+'" value="'+cityDistrict(l)+'"></progress></div>'+
      REGIOES.map(r=>pdLinha(r.nome,regiaoAberta(r.id,l)?'Aberta':'Castelo '+r.castelo)).join('')+pdLinha('Pedreiros',buildLimit(s))+pdLinha('Fase',castleRank(l)))+
    '<div class="pd-dupla">'+pdBotao('Construções','construction()','medal_build')+pdBotao('Governante','progressionUI()','medal_crown')+pdBotao('Plano do castelo','planoCasteloUI()','medal_book')+pdBotao('Ver a cidade','vistaDaCidade()','medal_city')+'</div>'
}
// ---------- dobra do que é raro: mover, demolir, próxima arquitetura ----------
function pdMais(i){
  const l=s.levels[i],obra=s.jobs.some(j=>j.kind==='build'&&j.i===i);if(!l||!i)return ''
  const trava=demolitionBlock(s,i),proxima=l<MAX_LEVEL&&site(i,l+1)!==site(i,l)
  const mover=s.layout&&i!==12&&!obra?pdBotao('Mover construção','startPlacement('+i+',true)','medal_city'):'',demolir=s.levels[0]>=3&&!obra&&i!==12?(trava?'':pdBotao('Demolir um nível','demolishUI('+i+')','','danger')):''
  return pdDobra('mais','Mais opções',
    (proxima?'<div class="pd-proxima">'+portrait(site(i,l+1),'')+'<span><small>Próxima arquitetura</small><b>'+esc(architectureName(i,l+1))+'</b></span></div>':'')+
    (s.layout?pdLinha('Lugar',(parcelActive(s,i)?lotName(s.layout[i]):'')+(s.layout[i]<0?' · mova para um lote livre quando quiser':'')):'')+
    (mover||demolir?'<div class="pd-dupla">'+mover+demolir+'</div>':'')+(trava&&s.levels[0]>=3&&!obra&&i!==12?'<small class="pd-nota">Para demolir: '+esc(trava.charAt(0).toLowerCase()+trava.slice(1))+'</small>':''))
}
// ---------- barra da melhoria: sempre visível ----------
function pdObra(i){
  const l=s.levels[i],d=plan(s,i),minha=s.jobs.find(j=>j.kind==='build'&&j.i===i),outra=!minha&&!freeBuildQueue(s)&&s.jobs.filter(j=>j.kind==='build').sort((a,b)=>a.end-b.end)[0]
  const barra=corpo=>'<div class="pd-obra">'+corpo+'</div>'
  if(minha)return barra(pdFila(minha,minha.demolition?'Demolição em curso':l?'Obra do nível '+(l+1):'Em construção'))
  if(l===MAX_LEVEL)return ''
  const titulo='<div class="pd-linha pd-passo"><b>'+(l?'Nível '+l+' <i>→</i> '+(l+1):'Construir')+'</b>'+custoTempo(d)+'</div>'+cost(d,false),falta=d.cost.some((v,k)=>v>s.r[k])
  if(d.req.length){
    const p=requisitoPasso(...d.req[0])
    return barra(titulo+go('Ir para '+names[d.req[0][0]]+' · nível '+d.req[0][1],'buildingUI('+p.i+')'))
  }
  if(!l&&i&&i!==12&&lotMessage(i))return barra(titulo+'<small class="pd-nota">'+lotMessage(i)+'</small>'+go('Ver alternativas','semLote('+i+')'))
  // Nível já pago na agenda: o preço dele sai da barra; fica só o do próximo pedido, que o cartão traz.
  const pago=agendaDe(s).some(a=>a.i===i&&a.alvo===l+1),passo=pago?'<div class="pd-linha pd-passo"><b>Nível '+l+' <i>→</i> '+(l+1)+'</b><small>na agenda</small></div>':titulo
  if(outra)return barra(passo+'<div class="pd-linha pd-ocupado"><span>Pedreiros ocupados: '+esc(jobName(outra))+'</span><b data-job-time="'+outra.id+'">'+secs(outra.end-s.t)+'</b></div>'+pdOcupado(l?agendaCartao(i):'',pdBotao('Ver a obra','job('+outra.id+')')))
  // Faltou recurso: o caminho para consegui-lo vem no lugar do botão que não funcionaria.
  const colher=falta&&s.stock.some(v=>v>=3600000),premio=falta&&s.pioneer&&s.reward<(quest(s)<0?chapters.length:quest(s))
  return barra(titulo+(colher||premio?'<div class="pd-dupla">'+(colher?pdBotao('Recolher produção',"cmd('collect')",'medal_collect'):'')+(premio?pdBotao('Receber missão',"cmd('reward')",'medal_book'):'')+'</div>':'')+
    '<div class="pd-acao">'+(falta?'<button type="button" class="go" disabled>'+glifoReal('martelo')+(l?'Melhorar':'Construir')+'</button>'+pdBotao('Obter recursos','resources()','hud_wood'):go(glifoReal('martelo')+(l?'Melhorar':'Construir'),'buildAction('+i+')'))+
    (!l&&!falta&&s.layout&&i&&i!==12&&!storyGuiding()?pdBotao('Escolher local','startPlacement('+i+')'):'')+'</div>')
}
// Fila cheia: agendar e ver a obra lado a lado; sem agenda possível, um botão só.
const pdOcupado=(agenda,ver)=>'<div class="pd-ocupa'+(agenda.includes('<button')?' duas':'')+'">'+agenda+ver+'</div>'
// Obra em curso aqui: a barra fica com acelerar e concluir; agendar o nível seguinte é assunto do corpo do menu.
function pdDepois(i){
  const j=s.jobs.find(j=>j.kind==='build'&&j.i===i),a=j&&!j.demolition?agendaCartao(i):''
  return a?'<section class="pd-depois"><div class="pd-titulo"><b>Depois desta obra</b></div>'+a+'</section>':''
}
function contextoPredio(i){
  const ajuda=({2:'tropas',3:'hospital',8:'pesquisa',9:'tropas',10:'tropas',11:'tropas',14:'aliancas',15:'marchas'})[i]
    ||([1,4,5,6,7].includes(i)?'economia':'construcoes')
  return {arte:site(i,s.levels[i]||1),ajuda,cenario:vistaPredio[typeOf(i)]||'castelo'}
}
function buildingUI(i){
  if(castleLock(s,i))return lockedUI(i)
  show(()=>{
    const l=s.levels[i],d=plan(s,i),req=l<MAX_LEVEL?pdRequisitos(i,d):'',f=pdFuncao(i)
    const obra=pdObra(i),aba=panel.aba??(i===0&&obra?1:0)
    const previa=!i&&l&&l<MAX_LEVEL?pdDobra('previa','Como fica no nível '+(l+1),casteloPrevia(l)):''
    const geral=aba&&obra?'':pdTopo(i)+(f?'<section class="pd-funcao">'+f+'</section>':'')+
      (i?pdMais(i):pdCastelo(l))+(!l&&i&&i!==12?'<small class="pd-nota">'+lotSummary()+'</small>':'')
    const melhoria=(req?'<section class="pd-req">'+(i?'<div class="pd-titulo"><b>Falta para esta obra</b></div>':'')+req+'</section>':'')+pdDepois(i)
    const resumo=geral?'':'<div class="resumo-obra"><strong>'+(l?'Melhorar para o nível '+(l+1):'Construir '+esc(names[i]))+'</strong><small>'+esc(UNLOCKS[i]?.funcao||'')+'</small>'+buildingStats(i)+'</div>'
    return [names[i]+(l?' · Nível '+l:''),
      (obra?abasReais(['Visão geral','Melhorias'],aba,'mudaAbaReal'):'')+
      '<div class="pd">'+(resumo||geral)+melhoria+previa+'</div>'+obra+
      '<nav class="nav-real">'+navegacaoReal()+'</nav>',contextoPredio(i)]
  },true,'buildingUI')
}
// Hospital: cura em andamento, ou os lotes possíveis com custo e tempo. O lote que cabe no limite grátis do VIP aparece à parte.
function hospitalCura(){
  const j=s.jobs.find(j=>j.kind==='heal'),total=sum(s.hurt)
  if(j)return pdFila(j,'Tratando '+sum(j.a)+' feridos')
  if(!total)return '<small class="pd-nota">Nenhum ferido à espera de cura.</small>'
  const n=healMax(s);if(!n)return cost(healPlan(1,s))+pdBotao('Obter recursos','resources()','hud_wood')
  const lim=vipAtivo(s)?vipGratis(s)*RULES.gratis.filas.heal.fator:0;let g=0;if(lim&&healPlan(n,s).sec>lim){let a=0,b=n;while(a<b){const m=Math.ceil((a+b)/2);if(healPlan(m,s).sec<=lim)a=m;else b=m-1}g=a}
  return cost(healPlan(n,s))+go('Curar '+n+(n<total?' de '+total:''),"cmd('heal',{n:"+n+'})')+(g?pdBotao('Curar '+g+' no tempo grátis',"cmd('heal',{n:"+g+'})','item_medkit'):'')+(n<total?pdBotao('Obter recursos','resources()','hud_wood'):'')
}

// Câmara do Legado. Uma decisão por vez, inclusive quando todas as seis etapas estiverem prontas.
function legadoUI(){
  show(()=>{
    const m=RULES.legado,l=s.legado,ativo=l?.ate>s.t,feitas=sum(l?.obras||zero()),max=m.projetos.length*m.etapas
    const cab=feitas===max?'Patrimônio imperial':feitas>=12?'Domínio real':feitas>=6?'Sede ducal':'Obras da Coroa'
    return ['Legado do reino',
      '<div class="lg-capa">'+portrait(castle(40),'')+'<div><strong>'+cab+'</strong><small>'+feitas+' de '+max+' etapas concluídas</small><progress max="'+max+'" value="'+feitas+'"></progress></div></div>'+
      (ativo?'<div class="lg-ativo"><b>'+m.projetos[l.i].nome+'</b><span data-clock="'+l.ate+'">'+secs(l.ate-s.t)+'</span></div>':'')+
      '<p class="lg-texto">'+(s.levels[0]<m.castelo?'Ao alcançar o castelo 40, escolha':'Escolha')+' uma obra por sete dias. O benefício vale para novas ordens. Cada investimento completa uma etapa. Depois da sexta, você pode renovar o serviço pelo mesmo custo.</p>'+
      m.projetos.map((p,i)=>{
        const a=legadoPlano(s,i),vigente=ativo&&l.i===i,cheio=a.etapa===m.etapas
        return '<section class="lg-obra'+(vigente?' vigente':'')+'"><div class="lg-nome">'+portrait(['medal_troca','item_medkit','medal_book'][i],'')+'<div><b>'+p.nome+'</b><small>'+p.efeito+' '+(i?'−':'+')+Math.round(m.desconto*100)+'%</small></div></div>'+
          '<div class="lg-etapas" aria-label="'+a.etapa+' de '+m.etapas+' etapas">'+Array.from({length:m.etapas},(_,j)=>'<i class="'+(j<a.etapa?'pronta':'')+'"></i>').join('')+'</div>'+(vigente?'<small>Investimento já pago</small>':cost({cost:a.custo},false))+
          (a.disponivel?go(cheio?'Renovar por sete dias':'Financiar etapa '+(1+a.etapa),'legadoEscolher('+i+')'):ativo?'<small>'+(vigente?'Em serviço':'Aguarde o fim da obra atual')+'</small>':s.levels[0]<m.castelo?'<small>Castelo 40 necessário</small>':btn('Ver recursos em falta','resources()'))+'</section>'
      }).join('')]
  },true,'legadoUI')
}
async function legadoEscolher(i){
  const p=RULES.legado.projetos[i]
  if(await perguntar({titulo:p.nome,texto:'Investir '+fmt(p.custo)+' por sete dias? A escolha vale até o fim do prazo e não se renova sozinha.',ok:'Financiar'})){
    if(await cmd('legado',{i})){tocar('obra');toast('A obra está a serviço do reino.')}
  }
}

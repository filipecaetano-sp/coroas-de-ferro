function activityUI(){
  let tab='daily'
  window.eventTab=value=>{if(value==='daily'||value==='weekly'){tab=value;render();animateCards()}}
  show(()=>{
    const a=s.activity,weekly=tab==='weekly',event=weeklyEvent(s),score=weekly?a.weekly:dailyScore(s),
      steps=weekly?event.goals:dailyMilestones,flags=weekly?a.weekClaim:a.dayClaim,prizes=steps.map((_,i)=>activityPrize(s,weekly,i)),
      end=weekly?((a.week+1)*7-3)*day:(a.day+1)*day
    const bar=(current,target)=>'<progress value="'+Math.min(current,target)+'" max="'+target+'"></progress>'
    const number=n=>n.toLocaleString('pt-BR')
    const caca=cacaLiberada()?(v=>listAction('medal_trombeta',v.ativa?'Invasão orc em curso':'Pavilhão de caça',v.ativa?'Termina em '+secs(v.fim-s.t):cacaProntas(s)?cacaProntas(s)+' recompensas prontas':'Contratos, chefes e bestiário',"pavilhaoUI('"+(v.ativa?'invasao':'contratos')+"')"))(invasaoInfo(s.t)):''
    return ['Eventos',
      caca+
      '<div class="catalog-filters activity-tabs">'+btn('Tarefas diárias',"eventTab('daily')",weekly?'':'active')+btn('Evento semanal',"eventTab('weekly')",weekly?'active':'')+'</div>'+
      '<div class="activity-hero'+(weekly?' cena':'')+'">'+portrait(weekly?event.art:'hud_event','activity-hero-art')+'<div><small>'+(weekly?'Evento da semana':'Atividades do dia')+'</small><strong>'+esc(weekly?event.title:'Jornada diária')+'</strong><small>Renova em <b data-clock="'+end+'">'+secs(end-s.t)+'</b></small></div></div>'+
      '<div class="activity-progress"><b>'+number(score)+' / '+number(steps[2])+(weekly?'':' pontos')+'</b>'+bar(score,steps[2])+'<small>'+esc(weekly?event.detail:'Objetivos ajustados ao castelo no início do período. Conclua atividades e resgate as recompensas.')+'</small></div>'+
      '<h3 class="subheading">Recompensas</h3>'+
      '<div class="activity-prizes">'+steps.map((goal,i)=>{
        const ready=score>=goal&&!flags[i],claimed=flags[i]
        return '<div class="activity-prize '+(ready?'ready':claimed?'claimed':'')+'"><b>'+number(goal)+(weekly?'':' pontos')+'</b>'+
          '<div class="activity-items">'+Object.entries(prizes[i]).map(([id,n])=>'<span>'+portrait('item_'+id,'activity-icon')+'<small>'+esc(itemsById[id].name)+' ×'+n+'</small></span>').join('')+(i===2&&s.vip?'<span>'+portrait('medal_crown','activity-icon')+'<small>+'+VIP.fontes[weekly?'semana':'dia'].pontos+' pontos VIP · VIP ativo por +'+VIP.fontes[weekly?'semana':'dia'].horas+' h</small></span>':'')+'</div>'+
          (claimed?'<span class="activity-status">✓ Recebido</span>':ready?go('Receber',"cmd('"+(weekly?'claimWeekly':'claimDaily')+"',{i:"+i+'})'):'<span class="activity-status">Bloqueado</span>')+'</div>'
      }).join('')+'</div>'+
      (weekly?'': '<h3 class="subheading">Objetivos</h3>'+dailyTasks.map(([title,_,points,art],i)=>{
        const goal=dailyGoal(s,i)
        const done=a.daily[i]>=goal
        return '<div class="activity-task '+(done?'done':'')+'">'+portrait(art,'activity-icon')+'<div><b>'+esc(title)+'</b><small>'+number(a.daily[i])+' / '+number(goal)+'</small>'+bar(a.daily[i],goal)+'</div><strong>'+(done?'✓':'+'+points)+'</strong></div>'
      }).join(''))
    ]
  })
}

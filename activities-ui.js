// Trilha de recompensas: três marcos num fio só. O ícone traz a quantidade; o resto se lê ao tocar.
function trilhaPremios(etapas,pontos,comando){
  const proximo=etapas.find(e=>!e.recebido&&!e.pronto),n=etapas.length
  // O fio anda por trechos: cada marco fica no meio da sua coluna, seja qual for a distância entre os pontos.
  let fio=0,antes=0;for(const e of etapas){const parte=Math.max(0,Math.min(1,(pontos-antes)/(e.goal-antes)));fio+=parte*(e.i?1:.5);antes=e.goal}
  return '<div class="trilha"><div class="tr-fio" role="progressbar" aria-valuemin="0" aria-valuemax="'+etapas[n-1].goal+'" aria-valuenow="'+Math.min(pontos,etapas[n-1].goal)+'"><i style="width:'+Math.min(100,(pontos>=etapas[n-1].goal?n:fio)/n*100).toFixed(1)+'%"></i></div>'+etapas.map(e=>{
    const estado=e.recebido?'recebido':e.pronto?'pronto':e===proximo?'proximo':'trancado'
    return '<div class="tr-etapa '+estado+'"><span class="tr-selo">'+(e.recebido?'✓':e.goal.toLocaleString('pt-BR'))+'</span><div class="tr-itens">'+premioLista(e.premio).map(p=>
      '<button type="button" class="peca tr-item" aria-label="'+esc(p.nome)+' ×'+p.n+'" data-nota="'+esc(p.nome+(p.art==='medal_crown'?' · +'+p.n+', com VIP ativo por mais '+e.vipHoras+' h':' ×'+p.n+' · '+p.desc))+'" onclick="trilhaNota(this)">'+portrait(p.art,'')+'<b>'+premioSelo(p)+'</b></button>').join('')+'</div>'+
      (e.pronto?go('Receber',"cmd('"+comando+"',{i:"+e.i+'})'):'<span class="tr-estado">'+(e.recebido?'Recebido':e===proximo?'Faltam '+(e.goal-pontos).toLocaleString('pt-BR'):'Bloqueado')+'</span>')+'</div>'
  }).join('')+'</div><p class="tr-nota" aria-live="polite">Toque num prêmio para ver o que é.</p>'
}
// O que o selo do ícone diz: recurso mostra o total, acelerador o tempo, o resto a quantidade.
function premioSelo(p){
  const d=itemsById[p.id]
  return p.art==='medal_crown'?'+'+p.n:d?.kind==='resource'?compactNumber(d.amount*p.n):d?.kind==='speed'&&p.n===1?(d.amount>=3600?d.amount/3600+' h':d.amount/60+' min'):'×'+compactNumber(p.n)
}
function trilhaNota(e){const p=aside.querySelector('.tr-nota');if(p)p.textContent=e.dataset.nota}
// Presente do dia: saiu do inventário e mora com o resto do que se recebe por dia.
function presenteDia(){
  const d=itemsById[dailyItems[s.dailyStep%dailyItems.length]]
  return '<div class="presente-dia">'+portrait('item_'+(d.art||d.id),'')+'<span><b>Presente diário</b><small>'+esc(d.name)+'</small></span>'+(s.dailyNext<=s.t?go('Receber',"cmd('dailyItem')"):'<small>em <b data-clock="'+s.dailyNext+'">'+secs(s.dailyNext-s.t)+'</b></small>')+'</div>'
}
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
      '<div class="ev-topo">'+portrait(weekly?event.art:'evento_colheita','')+'<div><strong>'+esc(weekly?event.title:'Jornada diária')+'</strong><small>Renova em <b data-clock="'+end+'">'+secs(end-s.t)+'</b></small></div></div>'+
      '<div class="ev-pontos"><span>'+esc(weekly?event.detail:'Cumpra objetivos para juntar pontos.')+'</span><b>'+number(score)+(weekly?'':' pts')+'</b></div>'+
      trilhaPremios(steps.map((goal,i)=>({goal,i,premio:{itens:prizes[i],vip:i===2&&s.vip?VIP.fontes[weekly?'semana':'dia'].pontos:0},vipHoras:VIP.fontes[weekly?'semana':'dia'].horas,recebido:flags[i],pronto:score>=goal&&!flags[i]})),score,weekly?'claimWeekly':'claimDaily')+
      (weekly?'':presenteDia())+
      (weekly?'': '<h3 class="subheading">Objetivos</h3>'+dailyTasks.map(([title,_,points,art],i)=>{
        const goal=dailyGoal(s,i)
        const done=a.daily[i]>=goal
        return '<div class="activity-task '+(done?'done':'')+'">'+portrait(art,'activity-icon')+'<div><b>'+esc(title)+'</b><small>'+number(a.daily[i])+' / '+number(goal)+'</small>'+bar(a.daily[i],goal)+'</div><strong>'+(done?'✓':'+'+points)+'</strong></div>'
      }).join(''))
    ]
  },true,'activityUI')
}

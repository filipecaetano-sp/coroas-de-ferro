// Gestão da aliança: fundar, procurar, membros e cargos, pedidos, convites, diplomacia e histórico.
// Só lê o estado e envia comandos; as permissões são conferidas pelo motor.
Object.assign(errors,{NAME_TAKEN:'Já existe uma aliança com este nome ou sigla.'})
const allyIndexName=k=>k===0?'Sua cidade':rulerName(s,k)
const allyPower=id=>members(s,id).reduce((n,k)=>n+power(memberCity(s,k)),0)
const ALLY_ROLE_NAMES=['Membro','Oficial','Líder']
function allianceList(){
  const me=0,c=s.region.clan,mine=allianceOf(s,c)
  return '<b>Alianças do reino</b>'+allianceRanking(s,power).map((r,pos)=>{
    const a=s.alliances.list[r.id]
    let action=''
    if(r.id===c){}
    else if(a.invites.includes(me))action=row(btn('Aceitar convite',"cmd('allyAnswer',{n:"+r.id+",accept:1})"),btn('Recusar',"cmd('allyAnswer',{n:"+r.id+",accept:0})"))
    else if(a.requests.includes(me))action=btn('Cancelar pedido',"cmd('allyWithdraw',{n:"+r.id+'})')
    else if(s.region.joined>s.t)action='<small>Troca liberada às '+clock(s.region.joined)+'</small>'
    else action=btn(a.open?(c<0?'Entrar':'Trocar para esta'):'Pedir para entrar',"cmd('allyRequest',{n:"+r.id+'})')
    if(mine&&r.id!==c&&allyRole(mine,me)>0){
      const stance=mine.diplomacy[r.id]||0
      const enviada=a.pactOffers?.includes(c),recebida=mine.pactOffers?.includes(r.id)
      action+=row(...[0,1,2].filter(k=>k!==stance&&!(k===1&&enviada)).map(k=>btn(k===1?(recebida?'Aceitar pacto':'Propor pacto'):ALLY_STANCES[k],"cmd('allyDiplomacy',{n:"+r.id+',stance:'+k+'})')))
      if(enviada)action+='<small>Pacto proposto; aguardando resposta.</small>'
    }
    return crest(r.id,(pos+1)+'º · '+r.name+' ['+r.tag+']',r.members+' membros · '+r.power.toLocaleString('pt-BR')+' de poder · '+(a.open?'aberta':'por pedido')+
      (mine?.diplomacy[r.id]?' · '+ALLY_STANCES[mine.diplomacy[r.id]]:''))+action
  }).join('')
}
function allianceRoster(){
  const a=allianceOf(s,s.region.clan);if(!a)return ''
  const role=allyRole(a,0)
  let html='<hr><b>Membros · '+members(s,a.id).length+'/'+RULES.alianca.maxMembros+'</b>'
  html+=members(s,a.id).sort((x,y)=>allyRole(a,y)-allyRole(a,x)||power(memberCity(s,y))-power(memberCity(s,x))).map(k=>{
    let actions=[]
    if(k&&role===2)actions.push(btn(a.officers.includes(k)?'Rebaixar':'Tornar oficial',"cmd('allyRole',{i:"+k+'})'),btn('Passar liderança',"cmd('allyTransfer',{i:"+k+'})'))
    if(k&&role>allyRole(a,k))actions.push(btn('Remover',"cmd('allyKick',{i:"+k+'})'))
    return '<div class="strategy-panel com-brasao">'+avatarHtml(avatarDe(memberCity(s,k)),'governor-thumb')+brasaoImg(brasaoDe(s,memberCity(s,k)),'rank-brasao',72,true)+'<b>'+esc(allyIndexName(k))+'</b><small>'+ALLY_ROLE_NAMES[allyRole(a,k)]+' · castelo '+memberCity(s,k).levels[0]+' · '+power(memberCity(s,k)).toLocaleString('pt-BR')+' de poder</small>'+(actions.length?row(...actions):'')+'</div>'
  }).join('')
  if(role>0){
    if(a.requests.length)html+='<b>Pedidos de entrada</b>'+a.requests.map(k=>'<div class="strategy-panel"><b>'+esc(allyIndexName(k))+'</b><small>Castelo '+memberCity(s,k).levels[0]+'</small>'+row(btn('Aceitar',"cmd('allyAccept',{i:"+k+'})'),btn('Recusar',"cmd('allyReject',{i:"+k+'})'))+'</div>').join('')
    const fora=[...s.bots.keys()].map(i=>i+1).filter(k=>noMapa(memberCity(s,k))&&memberCity(s,k).region.clan!==a.id&&!a.invites.includes(k))
    if(fora.length)html+='<div class="strategy-panel"><label>Convidar governante<select id="allyGuest">'+fora.map(k=>'<option value="'+k+'">'+esc(allyIndexName(k))+' · '+esc(allianceName(s,memberCity(s,k).region.clan))+'</option>').join('')+'</select></label>'+go('Enviar convite',"cmd('allyInvite',{i:+$('#allyGuest').value})")+'</div>'
  }
  html+=row(...(role===2?[btn(a.open?'Entrada só por pedido':'Abrir a entrada',"cmd('allyOpen')")]:[]),btn('Sair da aliança',"pedirCmd('Sair da aliança?','Uma nova entrada só é liberada depois de uma hora.','Sair','allyLeave')"))
  if(a.history.length)html+='<b>Histórico</b>'+a.history.slice(0,12).map(h=>'<small>'+clock(h.t)+' · '+esc(h.text)+'</small>').join('<br>')
  return html
}
function allianceFound(){
  if(s.region.clan>=0)return ''
  const block=createBlock(s,s)
  return '<div class="strategy-panel"><b>Fundar uma aliança</b>'+(block?'<small>'+esc(block)+'</small>':
    '<label>Nome<input id="allyName" maxlength="24" placeholder="3 a 24 letras"></label><label>Sigla<input id="allyTag" maxlength="4" placeholder="2 a 4 letras"></label>'+
    '<small>Custa '+fmt(payable(s,RULES.alianca.custo))+'.</small>'+go('Fundar','foundAlliance()'))+'</div>'
}
function foundAlliance(){cmd('allyCreate',{name:$('#allyName').value.trim(),tag:$('#allyTag').value.trim().toUpperCase()})}

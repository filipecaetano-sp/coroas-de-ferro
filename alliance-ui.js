// Gestão da aliança: fundar, procurar, membros e cargos, pedidos, convites, diplomacia e histórico.
// Só lê o estado e envia comandos; as permissões são conferidas pelo motor.
Object.assign(errors,{NAME_TAKEN:'Já existe uma aliança com este nome ou sigla.'})
const allyIndexName=k=>k===0?'Sua cidade':rulerName(s,k)
const allyPower=id=>members(s,id).reduce((n,k)=>n+power(memberCity(s,k)),0)
const ALLY_ROLE_NAMES=['Membro','Oficial','Líder']
function allianceList(filtro=null){
  const me=0,c=s.region.clan,mine=allianceOf(s,c)
  const lista=allianceRanking(s,power).filter(r=>!filtro||filtro(r,s.alliances.list[r.id]))
  if(!lista.length)return '<small>Nenhuma aliança encontrada.</small>'
  const sugestao=lista.find(r=>s.alliances.list[r.id].open&&r.members<RULES.alianca.maxMembros)
  return '<h3>Alianças do reino</h3>'+lista.map((r,pos)=>{
    const a=s.alliances.list[r.id]
    let action=''
    if(r.id===c){}
    else if(a.invites.includes(me))action=row(btn('Aceitar convite',"pedirCmd('Aceitar convite?','Troca após 1 h. Se já pertence a uma aliança, perderá o cargo e os bônus. Sem membros, ela será dissolvida com o tesouro.','Aceitar','allyAnswer',{n:"+r.id+",accept:1})"),btn('Recusar',"cmd('allyAnswer',{n:"+r.id+",accept:0})"))
    else if(a.requests.includes(me))action=btn('Cancelar pedido',"cmd('allyWithdraw',{n:"+r.id+'})')
    else if(a.convite||r.members>=RULES.alianca.maxMembros)action='<small>'+(a.convite?'Somente convidados':'Sem vagas')+'</small>'
    else if(s.region.joined>s.t)action='<small>Troca liberada às '+clock(s.region.joined)+'</small>'
    else if(c>=0&&!a.open)action=btn('Pedir para entrar',"pedirCmd('Pedir para entrar?','A aprovação troca sua aliança, remove o cargo e os bônus e inicia espera de 1 h. Sem membros, a antiga aliança será dissolvida com o tesouro.','Pedir','allyRequest',{n:"+r.id+'})')
    else if(c>=0&&a.open)action=btn('Trocar para esta',"pedirCmd('Trocar de aliança?','Você perde o cargo e os bônus atuais. Se for o último membro, a aliança será dissolvida.','Trocar','allyRequest',{n:"+r.id+'})')
    else action=btn(a.open?(c<0?'Entrar':'Trocar para esta'):'Pedir para entrar',"cmd('allyRequest',{n:"+r.id+'})')
    if(mine&&r.id!==c&&cargoPode(mine,me,3)){
      const stance=mine.diplomacy[r.id]||0
      const enviada=a.pactOffers?.includes(c),recebida=mine.pactOffers?.includes(r.id)
      action+=row(...[0,1,2].filter(k=>k!==stance&&!(k===1&&enviada)).map(k=>btn(k===1?(recebida?'Aceitar pacto':'Propor pacto'):ALLY_STANCES[k],"pedirCmd('Confirmar diplomacia?',"+JSON.stringify(['Encerra a relação e cancela propostas. Ataques voltam a ser possíveis.',recebida?'Impede ataques entre as alianças. Marchas em curso seguem as regras de combate.':'O pacto valerá apenas com o aceite da outra aliança.','Cancela o pacto e permite cercos às torres dos dois lados.'][k]).replaceAll('"',"'")+",'Confirmar','allyDiplomacy',{n:"+r.id+',stance:'+k+'})')))
      if(recebida)action+=btn('Recusar pacto',"cmd('allyDiplomacy',{n:"+r.id+",stance:"+stance+"})")
      if(enviada)action+='<small>Pacto proposto; aguardando resposta.</small>'
    }
    return crest(r.id,(pos+1)+'º · '+r.name+' ['+r.tag+']',r.members+' membros · '+r.power.toLocaleString('pt-BR')+' de poder · '+conselhoCfg.acessos[acessoCasa(a)]+' · '+conselhoCfg.idiomas[a.idioma||0]+(sugestao===r&&c<0?' · Recomendada':'')+
      (mine?.diplomacy[r.id]?' · '+ALLY_STANCES[mine.diplomacy[r.id]]:''))+(a.lema?'<p>'+esc(a.lema)+'</p>':'')+action
  }).join('')
}
function allianceRoster(){
  const a=allianceOf(s,s.region.clan);if(!a)return ''
  const role=allyRole(a,0)
  let html='<hr><b>Membros · '+members(s,a.id).length+'/'+RULES.alianca.maxMembros+'</b>'
  html+=members(s,a.id).sort((x,y)=>allyRole(a,y)-allyRole(a,x)||power(memberCity(s,y))-power(memberCity(s,x))).map(k=>{
    let actions=[]
    if(k&&role===2)actions.push(btn(a.officers.includes(k)?'Rebaixar':'Tornar oficial',"cmd('allyRole',{i:"+k+'})'),(!a.officers.includes(k)&&a.officers.length>=RULES.alianca.maxOficiais?'<small>Libere uma vaga de oficial para transferir.</small>':btn('Passar liderança',"pedirCmd('Transferir o comando?','Você se tornará oficial.','Transferir','allyTransfer',{i:"+k+'})')))
    if(k&&role>allyRole(a,k)&&cargoPode(a,0,2))actions.push(btn('Remover',"pedirCmd('Remover membro?','O membro perde o cargo e os bônus.','Remover','allyKick',{i:"+k+'})'))
    return '<div class="strategy-panel com-brasao">'+avatarHtml(avatarDe(memberCity(s,k)),'governor-thumb')+brasaoImg(brasaoDe(s,memberCity(s,k)),'rank-brasao',72,true)+'<b>'+esc(allyIndexName(k))+'</b><small>'+ALLY_ROLE_NAMES[allyRole(a,k)]+' · castelo '+memberCity(s,k).levels[0]+' · '+power(memberCity(s,k)).toLocaleString('pt-BR')+' de poder</small><small>'+(memberCity(s,k).publico?.atividade?PF_ATIVIDADE[memberCity(s,k).publico.atividade]+' · ':'')+metaCasa(s,a,memberCity(s,k),1).pessoal+' ações na semana · '+casaFilas(memberCity(s,k)).length+' filas'+(memberCity(s,k).region.ultimaAjuda?' · contribuição há '+secs(s.t-memberCity(s,k).region.ultimaAjuda):'')+'</small>'+(actions.length?row(...actions):'')+'</div>'
  }).join('')
  if(role>0){
    if(a.requests.length&&cargoPode(a,0,1))html+='<b>Pedidos de entrada</b>'+a.requests.map(k=>'<div class="strategy-panel"><b>'+esc(allyIndexName(k))+'</b><small>Castelo '+memberCity(s,k).levels[0]+'</small>'+row(btn('Aceitar',"cmd('allyAccept',{i:"+k+'})'),btn('Recusar',"cmd('allyReject',{i:"+k+'})'))+'</div>').join('')
    const fora=[...s.bots.keys()].map(i=>i+1).filter(k=>noMapa(memberCity(s,k))&&memberCity(s,k).region.clan!==a.id&&!a.invites.includes(k))
    if(fora.length&&cargoPode(a,0,0))html+='<div class="strategy-panel"><label>Convidar governante<select id="allyGuest">'+fora.map(k=>'<option value="'+k+'">'+esc(allyIndexName(k))+' · '+esc(allianceName(s,memberCity(s,k).region.clan))+'</option>').join('')+'</select></label>'+go('Enviar convite',"cmd('allyInvite',{i:+$('#allyGuest').value})")+'</div>'
  }
  html+=row(...(role===2?[btn(a.open?'Entrada só por pedido':'Abrir a entrada',"cmd('allyOpen')")]:[]),btn('Sair da aliança',"pedirCmd('Sair da aliança?','Troca após 1 h. O primeiro oficial ou membro assume. Sem membros, a aliança perde o tesouro, estudos e torres. Seus créditos ficam.','Sair','allyLeave')"))
  if(a.history.length)html+='<b>Histórico</b>'+a.history.slice(0,12).map(h=>'<small>'+clock(h.t)+' · '+esc(h.text)+'</small>').join('<br>')
  return html
}
function allianceFound(){
  if(s.region.clan>=0)return ''
  const block=createBlock(s,s)
  return '<div class="strategy-panel" data-rascunho><b>Fundar uma aliança</b><small>Evolua o Castelo até o nível '+RULES.alianca.criarCastelo+' e construa a Embaixada no menu Construções.</small>'+(block?'<small>'+esc(block)+'</small>':
    '<label>Nome<input id="allyName" maxlength="24" placeholder="3 a 24 letras"></label><label>Sigla<input id="allyTag" maxlength="4" placeholder="2 a 4 letras"></label>'+
    casaCampos(null)+'<small>Custa '+fmt(payable(s,RULES.alianca.custo))+'.</small>'+go('Fundar','foundAlliance()'))+'</div>'
}
function foundAlliance(){pedirCmd('Fundar aliança?',fmt(payable(s,RULES.alianca.custo))+' · aguarde 1 h para trocar.','Fundar','allyCreate',casaDados(),false)}

// Conselho do reino. Cada painel relê o estado, inclusive após troca de cargo.
const minhaCasa=()=>allianceOf(s,s.region.clan)
const casaSaldo=a=>'<div class="casa-saldo">'+materials.map((m,k)=>'<span>'+portrait(m,'')+(a.fundo?.[k]||0).toLocaleString('pt-BR')+'</span>').join('')+'</div>'
const casaTela=(titulo,conteudo)=>show(()=>[titulo,minhaCasa()?conteudo(minhaCasa()):btn('Voltar à aliança','alliance()')],true,'alliance')
const casaOp=(op,p={})=>cmd(op==='ajudar'?'allyAid':'allyCouncil',{cla:s.region.clan,op,...p})
const casaBotao=(nome,op,p={},aviso='',perigo=false)=>{
  const d={cla:s.region.clan,op,...p},t=op==='ajudar'?'allyAid':'allyCouncil'
  const codigo=aviso?'pedirCmd('+[nome,aviso,'Confirmar',t,d,perigo].map(x=>JSON.stringify(x)).join(',')+')':'cmd('+JSON.stringify(t)+','+JSON.stringify(d)+')'
  return btn(nome,esc(codigo))
}
function casaSelect(id,titulo,l,i=0,todos=false){
  return '<label>'+titulo+'<select id="cs-'+id+'">'+(todos?'<option value="-1">Todos</option>':'')+l.map((x,k)=>'<option value="'+k+'"'+(i===k?' selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>'
}
function casaCampos(a){
  const c=conselhoCfg
  return '<div class="casa-campos" data-rascunho>'+(a?'<label>Nome<input id="allyName" maxlength="24" value="'+esc(a.name)+'"></label><label>Sigla<input id="allyTag" maxlength="4" value="'+esc(a.tag)+'"></label>':'')+casaSelect('idioma','Idioma',c.idiomas,a?.idioma)+casaSelect('acesso','Entrada',c.acessos,a?acessoCasa(a):0)+
    casaSelect('emblema','Emblema',['Coroa','Exército','Aliança','Cidade'],a?.emblema)+casaSelect('cor','Cor',['Coral','Ouro','Jade','Gelo','Lilás','Rosa','Prata'],a?c.cores.indexOf(corDaCasa(a)):0)+
    '<label class="cs-largo">Descrição<input id="cs-lema" maxlength="120" value="'+esc(a?.lema||'')+'"></label></div>'
}
function casaDados(){
  const d={name:$('#allyName').value.trim(),tag:$('#allyTag').value.trim().toUpperCase(),lema:$('#cs-lema').value.trim()}
  for(const k of ['idioma','acesso','emblema','cor'])d[k]=Number($('#cs-'+k).value)
  return d
}
function compraCasa(i){
  const d=allianceStore[i]
  if(d&&storeAvailability(s,i))pedirCmd('Trocar créditos?',itemsById[d.id].name+' ×1 · '+d.price+' créditos. O item vai ao inventário.','Comprar','allianceBuy',{i,n:1},false)
}
function casaAdministrar(){
  casaTela('Governo',a=>'<section class="casa">'+(cargoPode(a,0,6)?(a.editarEm>s.t?'<small>Alterações disponíveis em '+secs(a.editarEm-s.t)+'</small>':
    casaCampos(a)+go('Salvar identidade',"pedirCmd('Salvar identidade?','Grátis. Nova edição em 24 h. Só convite cancela pedidos em aberto.','Salvar','allyCouncil',{cla:s.region.clan,op:'editar',...casaDados()},false)")):'')+
    '<h3>Direitos dos oficiais</h3><small>Pesquisa e torres permitem gastar o tesouro nas respectivas ordens. A liderança mantém todos os direitos. Apenas o líder nomeia oficiais ou transfere o comando.</small>'+
    conselhoCfg.funcoes.map((f,i)=>{
      const sim=a.direitos?.[i]??(i<6)
      return '<div class="cs-linha"><b>'+f+'</b>'+(a.leader===0?casaBotao(sim?'Delegado':'Só líder','direito',{i,permitir:!sim},(sim?'Reservar ao líder':'Delegar aos oficiais')+' · '+f):'<small>'+(sim?'Delegado':'Só líder')+'</small>')+'</div>'
    }).join('')+'<h3>Registro do conselho</h3>'+a.history.map(h=>'<p><small>'+clock(h.t)+'</small> '+esc(h.text)+'</p>').join('')+'</section>')
}
function casaPesquisar(){
  casaTela('Pesquisas da aliança',a=>{
    const c=conselhoCfg,curso=a.estudo,ativo=curso?.fim>s.t
    return '<section class="casa">'+casaSaldo(a)+'<small>Uma pesquisa por vez. Benefícios valem durante a filiação. Filas iniciadas conservam seus prazos.</small>'+
      c.estudos.map((nome,i)=>{
        const l=nivelCasa(a,i,s.t),pai=c.pais[i],custo=c.estudoCusto.map(v=>v*(l+1)),fim=l>=c.niveis,bloq=pai>=0&&nivelCasa(a,pai,s.t)<=l
        return '<article><div class="cs-linha"><strong>'+nome+'</strong><b>'+l+' / '+c.niveis+'</b></div><small>Por nível · '+(i<3?'−':'+')+(i===4?1:i===5?c.ajuda:c.taxa+'%')+' '+c.efeitos[i]+'</small>'+
          (fim?'<b>Nível máximo</b>':ativo&&curso.i===i?'<progress max="'+(curso.fim-curso.inicio)+'" value="'+(s.t-curso.inicio)+'"></progress>Restam '+secs(curso.fim-s.t)+
            '<small>Apoio · '+((curso.ajudas||[]).map(k=>esc(allyIndexName(k))).join(', ')||'Nenhum ainda')+'</small>'+
            ((curso.ajudas||[]).includes(0)||(curso.ajudas||[]).length>=c.apoios?'':casaBotao('Apoiar · −'+secs(c.estudoAjuda),'apoiar',{inicio:curso.inicio})):
          '<small>'+fmt(custo)+' · '+secs(c.estudoMs*(l+1))+'</small>'+(bloq?'Requer '+c.estudos[pai]+' '+(l+1):ativo?'Fila ocupada':!cargoPode(a,0,4)?'Aguarda o conselho':custo.some((v,j)=>v>(a.fundo?.[j]||0))?'Faltam doações':casaBotao('Pesquisar','estudo',{i},nome+' '+(l+1)+' · '+fmt(custo))))+'</article>'
      }).join('')+btn('Doar ao tesouro','casaTesouro()')+'</section>'
  })
}
function casaTesouro(){
  casaTela('Tesouro e missões',a=>{
    const c=conselhoCfg,resto=c.doacoes-s.strategy.donations
    return '<section class="casa"><h3>Reserva coletiva</h3>'+casaSaldo(a)+'<small>Uso exclusivo em pesquisas, torres e reparos. Sem retiradas pessoais.</small><h3>Seu armazém</h3>'+casaSaldo({fundo:s.r})+
      (s.region.gift>s.t?'Nova doação em '+secs(s.region.gift-s.t):!resto?'Limite diário atingido':Array.from({length:Math.min(resto,c.lotes)},(_,j)=>{
        const n=j+1,custo=donationCost(s).map(x=>x*n),info=fmt(custo)+' · +'+n*Math.round(donationMerit(s)*(1+.1*allyRank(s)))+' créditos'
        return '<article><small>'+info+'</small>'+casaBotao('Doar '+n+(n>1?' cotas':' cota'),'doar',{n},info+'. Espera de 15 min. Até seis cotas por dia.')+'</article>'
      }).join(''))+'<h3>Objetivos coletivos</h3><small>Doe cotas ou ajude um aliado. Participe antes de resgatar. Uma recompensa por período, mesmo após troca.</small>'+
      ['Dia','Semana'].map((nome,i)=>{
        const {meta,pessoal,recebeu}=metaCasa(s,a,s,i),fim=i?((meta.id+1)*7-3)*day:(meta.id+1)*day
        return '<article><b>'+nome+' · '+meta.n+' / '+meta.alvo+'</b><progress max="'+meta.alvo+'" value="'+meta.n+'"></progress><small>Você · '+pessoal+' ações · '+secs(fim-s.t)+' restantes</small>'+
          (recebeu?'Recebido':pessoal&&meta.n>=meta.alvo?casaBotao('Receber '+c.premio[i]+' créditos','meta',{i}):'Prêmio · '+c.premio[i]+' créditos')+'</article>'
      }).join('')+(socialTransporte.modo==='servidor'?'<h3>Conselho no chat</h3><small>Responda a outro aliado hoje com uma mensagem original de pelo menos 16 letras e sete letras diferentes. Uma vez ao dia.</small>'+(s.region.diaChat===periodDay(s.t)?'Recebido':casaBotao('Validar resposta · +2 créditos','chat')):'<small>Prêmio de conversa disponível no reino online.</small>')+'</section>'
  })
}
function casaFilas(b){
  return b.region.filas||b.jobs.filter(j=>['build','tech','train','heal'].includes(j.kind)&&!j.helped&&j.end>s.t)
}
function casaAjudas(a){
  const tipos={build:'Obra',train:'Treino',tech:'Estudo',heal:'Tratamento'}
  return members(s,a.id).filter(k=>k).map(i=>casaFilas(memberCity(s,i)).map(j=>'<div class="cs-linha"><span>'+esc(allyIndexName(i))+'<small>'+tipos[j.kind]+' · '+secs(j.end-s.t)+'</small></span>'+casaBotao('Ajudar','ajudar',{i,fila:j.id})+'</div>').join('')).join('')
}
function casaPainelAjuda(a){return casaAjudas(a)||'<p>Todos os pedidos foram atendidos.</p>'}
function casaCentral(a){
  const aj=members(s,a.id).some(i=>i&&casaFilas(memberCity(s,i)).length),c=conselhoCfg,e=a.estudo
  return '<section class="casa"><div class="cs-sigla" style="color:'+corDaCasa(a)+'">['+esc(a.tag)+'] · '+c.idiomas[a.idioma||0]+' · '+c.acessos[acessoCasa(a)]+'</div>'+
    (a.lema?'<p>'+esc(a.lema)+'</p>':'')+casaSaldo(a)+
    (aj?listAction('medal_alliance','Ajudas pendentes','Ver filas dos membros',"casaTela('Ajudas',casaPainelAjuda)"):'')+
    listAction('hud_wood','Tesouro e missões',s.strategy.merit+' créditos · '+s.strategy.donations+' / '+c.doacoes+' cotas','casaTesouro()')+
    listAction('medal_book','Pesquisas',e?c.estudos[e.i]+(e.fim>s.t?' · '+secs(e.fim-s.t):' · concluída'):'Escolha uma das seis disciplinas','casaPesquisar()')+
    listAction('medal_city','Torres de dominação',(a.torres||[]).length+' / '+(1+nivelCasa(a,4,s.t))+' postos · ver mapa','casaTerritorio()')+
    listAction('item_royal','Loja da aliança','Provisões e aceleradores','allianceStoreUI()')+
    '<div class="cs-dupla">'+btn('Membros · '+members(s,a.id).length,"casaTela('Membros',allianceRoster)")+btn('Governo','casaAdministrar()')+
    btn('Chat',"chatAbrir('alianca')")+btn('Reuniões','marchasUI()')+btn('Procurar alianças','casaBusca()')+btn('Diplomacia','casaPactos()')+'</div>'+
    casaBotao(s.region.tinta?'Usar nome marfim':'Usar cor da aliança','cor',{usar:!s.region.tinta})+
    btn(localStorage.casaSilencio==='1'?'Ativar avisos':'Silenciar avisos',"localStorage.casaSilencio=localStorage.casaSilencio==='1'?'0':'1';render()")+
    btn('Territórios pessoais','landUI()')+'<h3>Ajuda entre membros</h3><small>+2 créditos nas dez primeiras ajudas do dia. Apenas uma ajuda por tarefa.</small>'+(aj?casaAjudas(a):'<small>Nenhuma fila aguardando ajuda.</small>')+
    (a.history[0]?'<h3>Último aviso</h3><p>'+esc(a.history[0].text)+'</p>':'')+'</section>'
}
function casaPactos(){
  casaTela('Diplomacia',a=>'<p>Pactos protegem contra ataques. Cada aliança mantém seu território e os próprios bônus. Guerra libera o cerco de torres.</p>'+btn('Embaixada e pedidos','diplomacyUI()')+
    (!cargoPode(a,0,3)?'<small>Decisões reservadas ao líder e aos oficiais autorizados.</small>':'')+allianceList(r=>r.id!==a.id))
}
function casaBusca(){
  show(()=>['Alianças do reino','<div class="casa-campos" data-rascunho><label class="cs-largo">Nome ou sigla<input id="cs-q" type="search" maxlength="24"></label>'+
    casaSelect('idioma','Idioma',conselhoCfg.idiomas,-1,true)+casaSelect('acesso','Entrada',conselhoCfg.acessos,-1,true)+
    '<label>Poder mínimo<input type="number" min="0" id="cs-poder"></label><label>Membros mínimos<input type="number" min="0" id="cs-membros"></label></div>'+
    go('Filtrar','casaFiltrar()')+'<div id="cs-lista">'+allianceList()+'</div>'],true,'alliance')
}
function casaFiltrar(){
  const v=k=>$('#cs-'+k).value
  $('#cs-lista').innerHTML=allianceList((r,a)=>(r.name+' '+r.tag).toLowerCase().includes(v('q').trim().toLowerCase())&&r.power>=+v('poder')&&r.members>=+v('membros')&&(+v('idioma')<0||+v('idioma')===(a.idioma||0))&&(+v('acesso')<0||+v('acesso')===acessoCasa(a)))
}
function casaTerritorio(){
  casaTela('Torres de dominação',a=>{
    const c=conselhoCfg
    return '<section class="casa">'+casaSaldo(a)+'<h3>Domínio · '+(2*c.raio+1)+' × '+(2*c.raio+1)+' casas</h3><p>+'+c.defesa+'% de defesa para cidades da aliança no quadrado após a conclusão. O bônus termina ao sair ou perder a torre.</p>'+
      (cargoPode(a,0,5)?'<small>Primeiro posto a até 4 casas de um membro. Expanda encostando as áreas. Procure terreno livre no mapa ou indique o centro.</small><div class="casa-campos" data-rascunho>'+
        [0,1].map(i=>'<label>'+['X','Y'][i]+'<input type="number" id="cs-p'+i+'" value="'+s.base[i]+'" min="0" max="'+(size-1)+'"></label>').join('')+'</div>'+
        go('Ver prévia',"casaPosto([+$('#cs-p0').value,+$('#cs-p1').value])")+btn('Sugerir terreno','casaSugere()'):'')+
      '<h3>Postos do reino</h3>'+ (torresCasa(s).map(({a:d,o})=>listAction('medal_city','['+d.tag+'] · '+o.p.join(' , '),o.fim>s.t?'Obra · '+secs(o.fim-s.t):o.vida+' / '+c.vida+' de resistência','casaPosto(['+o.p+'])')).join('')||'<small>Nenhuma torre erguida.</small>')+'</section>'
  })
}
function casaSugere(){
  const a=minhaCasa(),r=conselhoCfg.raio,base=a.torres?.length?a.torres.map(o=>o.p):[s.base]
  const d=a.torres?.length?2*r+1:r
  for(const b of base)for(let x=-d;x<=d;x++)for(let y=-d;y<=d;y++){
    if(d>r&&Math.max(Math.abs(x),Math.abs(y))!==d)continue
    const p=[b[0]+x,b[1]+y]
    if(!planoTorre(s,a,p))return casaPosto(p)
  }
  toast('Confira Domínio, a conclusão das obras e o terreno disponível.')
}
function casaPosto(p){
  if(!inRealm(p))return toast('Posição fora do reino.')
  show(()=>{
    const c=conselhoCfg,a=minhaCasa(),posto=torreEm(s,p),o=posto?.o,d=posto?.a||a,r=c.raio
    if(!d)return ['Território','Posto indisponível.']
    const bloqueio=o?'':planoTorre(s,a,p),pode=cargoPode(a,0,5),lado=2*r+1
    const grade=Array.from({length:lado*lado},(_,i)=>{
      const x=[p[0]+i%lado-r,p[1]+Math.floor(i/lado)-r],b=town(s,x)
      return '<i class="'+(b?b.region.clan===d.id?'cs-aliado':'cs-outro':'')+'">'+(same(x,p)?glifoReal('torre'):b?'◆':'')+'</i>'
    }).join('')
    let acao=''
    if(!o)acao=bloqueio?'<p>'+esc(bloqueio)+'</p>':pode?casaBotao('Iniciar construção','obra',{p},'Centro '+p+' · '+fmt(c.torreCusto)+' do tesouro · '+secs(c.torreMs)):'Apenas o conselho pode construir.'
    else if(d===a){
      if(o.fim>s.t&&!o.ajudas.includes(0))acao=casaBotao('Ajudar · −'+secs(c.obraAjuda),'erguer',{p})
      if(o.fim<=s.t)acao+=(o.vigiaEm>s.t?'<small>Nova vigília em '+secs(o.vigiaEm-s.t)+'</small>':casaBotao('Montar vigília','vigiar',{p},'Gaste '+fmt(c.reparo)+' da sua cidade. Bloqueia o primeiro ataque em 1 h. Nova vigília após 6 h.'))
      if(o.vida<c.vida&&pode)acao+=casaBotao('Reparar +1','reparar',{p},'Gastar '+fmt(c.reparo)+' do tesouro.')
    }else if(a){
      acao='<p>'+ALLY_STANCES[a.diplomacy[d.id]||0]+' · cerco exige guerra, '+c.soldados+' soldados em casa, distância até '+c.alcance+' casas e nenhuma proteção de escudo ou paz. Um golpe por hora.</p>'+
        (a.diplomacy[d.id]===2&&pode&&o.fim<=s.t?((s.region.cercoCasa||0)>s.t?'Novo ataque em '+secs(s.region.cercoCasa-s.t):casaBotao('Atacar torre','cercar',{p,alvo:d.id},'Gastar '+fmt(c.ataque)+' da cidade para retirar 1 ponto de resistência. Ao chegar a zero, a torre cai.',true)):'')
    }
    return [o?'Torre de dominação':'Prévia do domínio','<section class="casa" style="--bandeira:'+corDaCasa(d)+'"><strong class="cs-sigla">['+esc(d.tag)+'] · '+p.join(' , ')+'</strong><div class="cs-grade">'+grade+'</div>'+
      '<small>9 × 9 · ◆ Cidade · +'+c.defesa+'% de defesa aos membros dentro da área ativa</small><p>'+(o?o.fim>s.t?'Em obra · '+secs(o.fim-s.t):'Ativa · '+o.vida+' / '+c.vida+' de resistência':fmt(c.torreCusto)+' · '+secs(c.torreMs))+'</p>'+(o?.vigia>s.t?'<p>Vigília · bloqueia o próximo golpe por '+secs(o.vigia-s.t)+'</p>':'')+acao+btn('Localizar no mapa','marchaVer(['+p+'])')+'</section>']
  },true,'alliance')
}
function casaNome(a){
  if(!a)return ''
  const b=a.eu?s:a.pos>0?memberCity(s,a.pos):null
  const casa=b?b.region.tinta&&allianceOf(s,b.region.clan):a.tinta&&Object.values(s.alliances?.list||{}).find(x=>x.tag===a.sigla)
  return casa?' style="color:'+corDaCasa(casa)+'"':''
}
let avisoCasa,proximoAviso=0
function casaNotifica(){
  const t=performance.now()
  if(t<proximoAviso)return
  proximoAviso=t+1800
  const a=minhaCasa(),h=a?.history[0]
  const atual={id:a?.id,evento:h?.t+' '+h?.text,pronta:a?.estudo?.fim<=s.t,
    postos:a?.torres?.filter(o=>o.fim<=s.t).length||0,
    convite:Object.values(s.alliances?.list||{}).filter(x=>x.invites.includes(0)).length,
    ajuda:a?members(s,a.id).filter(i=>i&&casaFilas(memberCity(s,i)).length).length:0,
    metas:a?[0,1].filter(i=>{const {meta,pessoal,recebeu}=metaCasa(s,a,s,i);return pessoal&&!recebeu&&meta.n>=meta.alvo}).length:0}
  const antes=avisoCasa;avisoCasa=atual
  if(!antes||localStorage.casaSilencio==='1'||document.querySelector('#chatGaveta textarea:focus'))return
  if(atual.convite>antes.convite)return toast('Você recebeu um convite de aliança.')
  if(!a||a.id!==antes.id)return
  if(atual.pronta&&!antes.pronta)return toast(conselhoCfg.estudos[a.estudo.i]+' concluída.')
  if(atual.postos>antes.postos)return toast('Torre de dominação pronta.')
  if(atual.ajuda>antes.ajuda)return toast('Aliados aguardam ajuda.')
  if(atual.metas>antes.metas)return toast('Prêmio disponível no tesouro da aliança.')
  if(h&&atual.evento!==antes.evento&&!panel)toast(h.text)
}

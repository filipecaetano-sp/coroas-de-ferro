// Identidade do governante: cartão, perfil, editor de brasão, aparência, estilo e perfil público dos outros reinos.
// Regras, catálogo e validação vêm de perfil.ts; aqui só se mostra, escolhe e pede.
// Pergunta no estilo do jogo. Devolve uma promessa: true quando confirma.
let perguntaAberta=null
function perguntar({titulo,texto='',itens=[],ok='Confirmar',cancelar='Voltar',perigo=false}){
  perguntaAberta?.fechar(false)
  return new Promise(res=>{
    const el=document.createElement('div');el.className='sobretela pergunta';el.setAttribute('role','alertdialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',titulo)
    el.innerHTML='<div class="quadro"><h2>'+esc(titulo)+'</h2>'+(texto?'<p>'+esc(texto)+'</p>':'')+(itens.length?'<ul>'+itens.map(i=>'<li>'+esc(i)+'</li>').join('')+'</ul>':'')+
      '<div class="acoes"><button type="button" data-nao>'+esc(cancelar)+'</button><button type="button" class="'+(perigo?'perigo':'go')+'" data-sim>'+esc(ok)+'</button></div></div>'
    const foco=document.activeElement,fechar=v=>{if(!el.isConnected)return;el.remove();perguntaAberta=null;foco?.isConnected&&foco.focus?.({preventScroll:true});res(v)}
    el.querySelector('[data-nao]').onclick=()=>fechar(false);el.querySelector('[data-sim]').onclick=()=>fechar(true)
    el.onclick=e=>{if(e.target===el)fechar(false)}
    document.body.appendChild(el);perguntaAberta={fechar};el.querySelector('[data-nao]').focus({preventScroll:true})
  })
}

// Botão que só envia o comando depois do sim.
async function pedirCmd(titulo,texto,ok,tipo,p={},perigo=true){if(await perguntar({titulo,texto,ok,perigo}))return cmd(tipo,p)}

// ---------- cartão de identidade (o mesmo em perfil, registro, cidade alheia e cerimônia) ----------
function perfilCores(b){return '--c1:'+corHex(b.cor1)+';--c2:'+corHex(b.cor2)}
function perfilCartao(p,arte,extra=''){
  return '<section class="pf-cartao'+(fundoUrl(p.visual)?' com-fundo':'')+'" style="'+perfilCores(p.brasao)+fundoEstilo(p.visual)+'">'+estandarteVivoHtml(p.brasao,p.visual?.estandarte,'pf-pano')+avatarHtml({c:p.codigo,foto:p.foto,retrato:arte,moldura:p.moldura},'pf-retrato')+
    '<div class="pf-nomes">'+tituloHtml(p.titulo,p.visual,'small','pf-titulo')+'<h3'+casaNome(p.alianca)+'>'+esc(p.nome)+'</h3><span>'+esc(p.reino)+'</span>'+extra+'</div>'+brasaoImg(p.brasao,'pf-brasao')+'</section>'
}
function perfilEstiloLinha(id,acao=''){
  const e=perfilItem('estilos',id)
  return '<div class="pf-estilo">'+(e?estiloImg(id,'pf-emblema')+'<div><small>Estilo de governo</small><b>'+esc(e.nome)+'</b><span>'+esc(e.lema)+'</span></div>':'<div><small>Estilo de governo</small><b>Nenhum escolhido</b><span>Opcional. Muda só o emblema e as sugestões.</span></div>')+acao+'</div>'
}
function perfilDestaques(ids,vazio=''){
  const l=ids.map(id=>perfilItem('conquistas',id)).filter(Boolean)
  return l.length?'<div class="pf-destaques">'+l.map(c=>'<figure>'+portrait(c.arte,'')+'<figcaption>'+esc(c.nome)+'</figcaption></figure>').join('')+'</div>':vazio
}
// ---------- página de identidade e prestígio ----------
// Uma tela só para o próprio perfil, o de outra pessoa e o de um personagem do jogo. Tudo o que aparece de um
// governador vem de perfilPublico (no servidor, por ele); o próprio dono vê os seus itens completos.
function socialPerfilUI(alvo){
  const tela={alvo,ficha:socialTransporte.perfilAgora(alvo),erro:'',v:s.v}
  tela.painel=()=>perfilPainel(tela)
  show(tela.painel,true,'socialPerfilUI')
  if(!tela.ficha)pfCarregar(tela)
}
async function pfCarregar(tela){
  tela.v=s.v;tela.carregando=true
  try{
    const r=await socialTransporte.perfil(tela.alvo)
    if(r.error)tela.erro=socialErros[r.error]||'Perfil indisponível.';else{tela.ficha=r;tela.erro='';if(r.relacao==='eu')minhaFotoGuarda(r.perfil)}
  }catch{tela.erro=socialErros.OFFLINE}
  tela.carregando=false
  if(panel===tela.painel||panel&&$('.pf-foto-tela'))render()
}
function perfilUI(){socialPerfilUI({c:'eu'})}
// Outro reino. Pessoa de outra conta abre a ficha do servidor; personagem do jogo tem ficha simples.
function governanteUI(b){socialPerfilUI({i:governors(s).indexOf(b)})}

const pfNumero=(art,valor,rotulo,extra='')=>'<div>'+(art?portrait(art,''):extra)+'<b>'+valor+'</b><small>'+rotulo+'</small></div>'
const pfOculto='<p class="pf-vazio">Oculto por escolha do governante.</p>'
const pfSecao=(titulo,corpo,nota='')=>'<h3 class="subheading">'+titulo+(nota?' <small>'+nota+'</small>':'')+'</h3>'+corpo
const PF_ATIVIDADE={online:'Conectado agora',hoje:'Ativo nas últimas 24 horas',ausente:'Ausente'}
const PF_RELACAO={amigo:'Seu amigo',enviado:'Pedido de amizade enviado',recebido:'Pediu a sua amizade'}
function pfMilitar(m){
  return m?'<div class="pf-numeros">'+[['Vitórias',m.vitorias],['Derrotas',m.derrotas],['Caçadas',m.cacadas],['Chefes',m.chefes]].map(([n,v])=>'<div><b>'+compactNumber(v)+'</b><small>'+n+'</small></div>').join('')+'</div><p class="pf-vazio">Derrotas contam os relatórios recentes.</p>':pfOculto
}
function pfTrofeus(l){
  if(!l)return pfOculto
  if(!l.length)return '<p class="pf-vazio">Nenhum troféu de caçada ainda.</p>'
  return '<div class="pf-grade">'+l.map(x=>{const e=cacaEspecie(x.e);return '<figure>'+portrait(e.arte&&textures.has(e.arte)?e.arte:'medal_caca','')+'<figcaption>'+esc(e.nome)+'<small>'+x.n+'×</small></figcaption></figure>'}).join('')+'</div>'
}
// Contadores e recordes que o motor guarda; nada aqui é estimado.
function pfNumeros(n){
  if(!n)return pfOculto
  const total=Math.max(1,n.militar+n.tecnologico+n.cidade),parte=(nome,v,cls)=>'<li class="'+cls+'"><span>'+nome+'</span><b>'+compactNumber(v)+'</b></li>'
  return '<div class="pf-poder"><div>'+[['militar',n.militar],['saber',n.tecnologico],['cidade',n.cidade]].map(([c,v])=>'<i class="'+c+'" style="width:'+(v/total*100).toFixed(1)+'%"></i>').join('')+'</div><ul>'+parte('Militar',n.militar,'militar')+parte('Tecnológico',n.tecnologico,'saber')+parte('Cidade',n.cidade,'cidade')+'</ul></div>'+
    '<div class="pf-numeros tres">'+[['Pesquisas',n.pesquisas],['Obras',n.obras],['Treinados',n.treinados],['Curados',n.curados],['Defesas vencidas',n.defesas],['Recursos trazidos',n.coletado]].map(([k,v])=>'<div><b>'+compactNumber(v)+'</b><small>'+k+'</small></div>').join('')+'</div>'+
    (n.recordes.length?'<dl class="pf-linhas">'+n.recordes.map(r=>'<div><dt>'+esc(r.texto)+'</dt><dd>'+esc(r.valor)+'</dd></div>').join('')+'</dl>':'')
}
// História curta: cada marco com a data em que aconteceu. Marco de antes da anotação aparece sem data inventada.
function pfMarcos(l){
  if(!l)return pfOculto
  const v=l.map(m=>[perfilItem('conquistas',m.id),m.t]).filter(x=>x[0])
  return v.length?'<ol class="pf-marcos">'+v.map(([c,t])=>'<li>'+portrait(c.arte,'')+'<span><b>'+esc(c.nome)+'</b><small>'+(t?new Date(t).toLocaleDateString('pt-BR'):'Antes de o reino anotar datas')+'</small></span></li>').join('')+'</ol>':'<p class="pf-vazio">Nenhum marco alcançado ainda.</p>'
}
const pfCompartilhar=()=>chatCompartilhar({cartao:{nome:'seu perfil',ref:{tipo:'perfil'}}})
function pfConquistas(ids){
  if(!ids)return pfOculto
  if(!ids.length)return '<p class="pf-vazio">Nenhuma conquista ainda.</p>'
  return '<div class="pf-grade">'+ids.map(id=>perfilItem('conquistas',id)).filter(Boolean).map(c=>'<figure>'+portrait(c.arte,'')+'<figcaption>'+esc(c.nome)+'</figcaption></figure>').join('')+'</div>'
}
function pfAcoes(tela){
  const f=tela.ficha,p=f.perfil,b=f.pos>0?governors(s)[f.pos]:null,a=allianceOf(s,s.region.clan)
  const botao=(rotulo,acao,css='',extra='')=>'<button type="button" class="'+css+'" data-pf="'+acao+'" '+extra+'>'+rotulo+'</button>'
  const visitar=b?botao('Visitar castelo','visitar'):''
  if(!f.conta)return visitar?'<div class="pf-acoes">'+visitar+'</div>':''
  const amizade=f.bloqueado?'':f.relacao==='amigo'?botao('Desfazer amizade','desfazer'):f.relacao==='enviado'?botao('Cancelar pedido','recusar'):f.relacao==='recebido'?botao('Aceitar amizade','aceitar','go')+botao('Recusar','recusar'):botao('Adicionar amigo','pedir')
  const convidar=b&&a&&allyRole(a,0)>0&&b.region.clan!==a.id&&!a.invites.includes(f.pos)?botao('Convidar para a aliança','convidar'):''
  return '<div class="pf-acoes">'+botao((f.curtiu?'Curtido':'Curtir')+' · '+p.curtidas,f.curtiu?'descurtir':'curtir','pf-curtir'+(f.curtiu?' ativa':''),'aria-pressed="'+!!f.curtiu+'"')+
    (f.podeMensagem?botao('Mensagem','mensagem'):'')+amizade+visitar+botao('Comparar','comparar')+convidar+
    botao(f.bloqueado?'Desbloquear':'Bloquear',f.bloqueado?'desbloquear':'bloquear')+botao('Denunciar','denunciar')+'</div>'
}
function perfilPainel(tela){
  // Sem conexão a ficha é lida na hora; com servidor, a própria é pedida de novo quando a partida muda.
  if(socialTransporte.modo==='local')tela.ficha=socialTransporte.perfilAgora(tela.alvo)
  else if(tela.ficha?.relacao==='eu'&&tela.v!==s.v&&!tela.carregando)pfCarregar(tela)
  const f=tela.ficha,eu=tela.alvo.c==='eu'||f?.relacao==='eu',titulo=eu?'Perfil do governante':'Governante'
  if(!f||!f.perfil)return [titulo,'<p class="pf-vazio" data-social>'+esc(tela.erro||'Buscando o perfil…')+'</p>']
  pfAberta=tela
  const p={...f.perfil},b=f.pos>=0?governors(s)[f.pos]:null,local=socialTransporte.modo==='local'
  if(eu&&s.perfil&&!s.perfil.registrado)p.nome='Governante sem nome'
  const arte=p.retrato||governorArt(b||s),origem=!p.humano?'Personagem do jogo':local?'Perfil local · só neste aparelho':gateway.online?gateway.reino.nome:'Conta de teste'
  let h=perfilCartao(p,arte,'<small class="pf-local">'+(p.codigo?'<b class="pf-codigo">'+p.codigo+'</b> · ':'')+origem+'</small>'+
    (p.presenca?'<small class="pf-atividade '+p.presenca+'">'+PF_ATIVIDADE[p.presenca]+'</small>':'')+(!eu&&PF_RELACAO[f.relacao]?'<small class="pf-titulo">'+PF_RELACAO[f.relacao]+'</small>':''))
  if(!p.humano){
    return [titulo,'<div data-social>'+h+pfAcoes(tela)+'<div class="pf-dados tres">'+pfNumero(site(0,p.castelo),p.castelo,'Castelo')+pfNumero('medal_crown',p.nivel,'Governante')+pfNumero('medal_army',compactNumber(power(b)),'Poder')+'</div>'+
      (p.estilo?perfilEstiloLinha(p.estilo):'')+'<p class="pf-vazio">Reino conduzido pelo jogo: não tem conta, VIP nem história de jogador.</p></div>'+btn('Voltar','prev()')]
  }
  if(eu&&s.perfil&&!s.perfil.registrado)h+=go('Escolher nome e rosto','identidadeUI()')
  if(!eu)h+=pfAcoes(tela)
  else h+='<div class="pf-acoes">'+(local?'':'<button type="button" data-pf="contatos">Contatos</button>')+'<button type="button" data-pf="foto">Foto</button><button type="button" data-pf="privacidade">Privacidade</button>'+(local?'':'<button type="button" data-pf="compartilhar">Compartilhar</button>')+'</div>'+
    (local?'<p class="pf-vazio">Curtidas, amizades e mensagens aparecem quando houver outros jogadores conectados.</p>':'')
  // Prestígio social em destaque: não dá vantagem de jogo.
  h+='<div class="pf-social"><div>'+portrait('medal_alliance','')+'<b>'+p.curtidas.toLocaleString('pt-BR')+'</b><small>'+(p.curtidas===1?'Curtida':'Curtidas')+'</small></div><div>'+portrait('medal_event','')+'<b>'+compactNumber(p.influencia)+'</b><small>Influência</small></div><div>'+portrait('conquista_vitoria','')+'<b>'+(p.conquistas?p.conquistas.length:'—')+'</b><small>Conquistas</small></div></div>'
  h+=pfSecao('Vitrine',p.conquistas?perfilDestaques(p.destaques,'<p class="pf-vazio">'+(eu?'Escolha até '+PERFIL_LIMITES.destaques+' conquistas para mostrar aqui.':'Nenhuma conquista em destaque.')+'</p>'):pfOculto)+(eu&&s.perfil&&p.conquistas?.length?btn(p.destaques.length?'Mudar a vitrine':'Montar a vitrine','aparenciaUI()'):'')
  const bloco=(acao,conteudo)=>eu?'<button type="button" class="peca" onclick="'+acao+'">'+conteudo+'</button>':'<div>'+conteudo+'</div>'
  h+='<div class="pf-dados tres">'+bloco('buildingUI(0)',portrait(site(0,p.castelo),'')+'<b>'+p.castelo+'</b><small>Castelo</small>')+bloco('progressionUI()',portrait('medal_crown','')+'<b>'+p.nivel+'</b><small>Governante</small>')+bloco('army()',portrait('medal_army','')+'<b>'+compactNumber(p.poder)+'</b><small>Poder</small>')+
    bloco('academiaUI()',portrait('medal_book','')+'<b>'+(p.especializacao?esc(p.especializacao.nome):'—')+'</b><small>Especialização</small>')+bloco('vipTela()',(vipPronto()?vipEmblema(p.vip,'vip-hud'):'')+'<b>'+p.vip+'</b><small>VIP</small>')+bloco('ranks()',portrait('medal_target','')+'<b>'+p.posicao+'º</b><small>No reino</small>')+'</div>'
  const linha=(n,v)=>'<div><dt>'+n+'</dt><dd>'+v+'</dd></div>'
  h+='<dl class="pf-linhas">'+linha('Aliança',p.alianca?esc(p.alianca.nome)+(p.alianca.sigla?' ['+esc(p.alianca.sigla)+']':''):'Sem aliança')+
    linha('Província',p.provincia?esc(p.provincia):'Oculta')+linha('Reino',esc(p.reino))+
    linha('Ingresso',p.ingresso?new Date(p.ingresso).toLocaleDateString('pt-BR'):'Oculto')+'</dl>'
  if(s.perfil||!eu){
    if(eu)h+=perfilEstiloLinha(p.estilo,btn(p.estilo?'Trocar':'Escolher','estiloUI()'))
    else if(p.estilo)h+=perfilEstiloLinha(p.estilo)
  }
  if(p.descricao)h+='<blockquote class="pf-descricao">'+esc(p.descricao)+'</blockquote>'
  h+=pfSecao('Estatísticas e recordes',pfNumeros(p.numeros))+
    pfSecao('Campo de batalha',pfMilitar(p.militar))+
    pfSecao('Troféus de caçada',pfTrofeus(p.trofeus))+
    pfSecao('Conquistas',pfConquistas(p.conquistas),p.conquistas?p.conquistas.length+' de '+PERFIL.conquistas.length:'')+
    pfSecao('Marcos do reinado',pfMarcos(p.marcos))+
    pfSecao('Eventos',p.eventos?'<div class="pf-numeros dois"><div><b>'+p.eventos.participacoes+'</b><small>Disputas da capital</small></div><div><b>'+p.eventos.coroas+'</b><small>Coroas vencidas</small></div></div>':pfOculto)
  if(eu){
    // Conta do servidor de teste sem perfil próprio: só consulta.
    h+='<div class="visual-menu-grid pf-atalhos">'+(s.perfil?listAction('hero_governor','Nome, rosto e reino','Trocar quando quiser','identidadeUI()')+
      listAction('estandarte_cauda_aro','Brasão e estandarte',perfilItem('simbolos',p.brasao.simbolo).nome+', '+perfilItem('cores',p.brasao.cor1).nome.toLowerCase()+' e '+perfilItem('cores',p.brasao.cor2).nome.toLowerCase(),'brasaoUI()')+
      listAction('moldura_ouro','Moldura, título e vitrine','Aparência do perfil','aparenciaUI()'):'')+
      (s.carteira?cofreFaixa()+listAction('moeda_real','Guarda-roupa','Molduras, títulos, marchas e aparências da cidade','guardaRoupaUI()'):'')+
      listAction('medal_crown','Evolução do governante','Nível, experiência e prêmios','progressionUI()')+
      (s.story?listAction('medal_book','Livro do reinado','Capítulos e história','livroUI()'):'')+
      listAction('medal_search','Central de ajuda','Consulte quando precisar','ajudaUI()')+'</div>'
  }else h+=btn('Voltar','prev()')
  return [titulo,'<div data-social>'+h+'</div>']
}
let pfAberta=null
async function pfAgir(tela,op){
  const f=tela.ficha,c=f.perfil.codigo,nome=f.perfil.nome
  if(op==='visitar'){const b=governors(s)[f.pos];closeAll();center(b.base);return cityTarget(b.base.slice())}
  if(op==='mensagem'){closeAll();return chatAbrir('privado','privado:'+c,{c,nome})}
  if(op==='convidar'){if(await cmd('allyInvite',{i:f.pos}))toast('Convite enviado');return}
  if(op==='comparar')return compararUI(c)
  if(op==='denunciar')return denunciarUI(c,nome)
  if(op==='contatos')return contatosUI()
  if(op==='foto')return fotoUI()
  if(op==='privacidade')return privacidadeUI()
  if(op==='compartilhar')return pfCompartilhar()
  if(op==='bloquear'&&!await perguntar({titulo:'Bloquear '+nome+'?',texto:'Vocês deixam de trocar mensagens, curtidas e pedidos, e a amizade é desfeita. Você pode desbloquear em Contatos.',ok:'Bloquear',perigo:true}))return
  if(op==='desfazer'&&!await perguntar({titulo:'Desfazer a amizade?',texto:'Vocês deixam de ver o que é só para amigos.',ok:'Desfazer',perigo:true}))return
  const r=await socialTransporte.acao(op,c)
  if(r.error)return toast(socialErro(r))
  tela.ficha=r;tocar('toque');if(panel===tela.painel)renderSuave();chatAgendar()
}
aside.addEventListener('click',e=>{const b=e.target.closest('[data-pf]');if(b&&pfAberta&&panel===pfAberta.painel)pfAgir(pfAberta,b.dataset.pf)})
async function socialBloquear(c,nome){
  if(!await perguntar({titulo:'Bloquear '+nome+'?',texto:'As mensagens dessa conta somem para você e ela não pode mais falar com você.',ok:'Bloquear',perigo:true}))return false
  const r=await socialTransporte.acao('bloquear',c)
  if(r.error){toast(socialErro(r));return false}
  toast(nome+' foi bloqueado');return true
}

// ---------- comparação de estatísticas públicas ----------
function compararUI(c){
  const tela={}
  tela.painel=()=>{
    if(!tela.a)return ['Comparar governantes','<p class="pf-vazio" data-social>'+esc(tela.erro||'Buscando…')+'</p>']
    const a=tela.a.perfil,b=tela.b.perfil
    const linhas=[['Castelo',p=>p.castelo],['Governante',p=>p.nivel],['Poder',p=>p.poder],['Poder militar',p=>p.numeros?.militar],['Poder tecnológico',p=>p.numeros?.tecnologico],['Pesquisas',p=>p.numeros?.pesquisas],['Influência',p=>p.influencia],['Curtidas',p=>p.curtidas],['VIP',p=>p.vip],['Posição',p=>p.posicao,true],
      ['Vitórias',p=>p.militar?.vitorias],['Derrotas',p=>p.militar?.derrotas,true],['Caçadas',p=>p.militar?.cacadas],['Chefes',p=>p.militar?.chefes],['Conquistas',p=>p.conquistas?.length],['Coroas',p=>p.eventos?.coroas],['Defesas vencidas',p=>p.numeros?.defesas],['Recursos trazidos',p=>p.numeros?.coletado]]
    const celula=(v,outro,menor)=>v===undefined?'<td class="oculto">oculto</td>':'<td'+(outro!==undefined&&v!==outro&&(menor?v<outro:v>outro)?' class="melhor"':'')+'>'+v.toLocaleString('pt-BR')+'</td>'
    const cabeca=p=>'<th scope="col">'+avatarHtml({c:p.codigo,foto:p.foto,retrato:p.retrato,moldura:p.moldura},'pf-mini')+'<span>'+esc(p.nome)+'</span></th>'
    return ['Comparar governantes','<div data-social><table class="pf-compara"><thead><tr>'+cabeca(a)+'<td></td>'+cabeca(b)+'</tr></thead><tbody>'+
      linhas.map(([n,f,menor])=>'<tr>'+celula(f(a),f(b),menor)+'<th scope="row">'+n+'</th>'+celula(f(b),f(a),menor)+'</tr>').join('')+'</tbody></table><p class="pf-vazio">Só estatísticas públicas. Tropas, recursos e defesas nunca aparecem.</p></div>'+btn('Voltar','prev()')]
  }
  show(tela.painel,true,'compararUI')
  Promise.all([socialTransporte.perfil({c:'eu'}),socialTransporte.perfil({c})]).then(([a,b])=>{if(a.error||b.error)tela.erro=socialErro(a.error?a:b);else Object.assign(tela,{a,b});if(panel===tela.painel)renderSuave()},()=>{tela.erro=socialErros.OFFLINE;if(panel===tela.painel)renderSuave()})
}

// ---------- contatos ----------
function contatosUI(){
  if(socialTransporte.modo==='local')return toast('Sem outros jogadores conectados.')
  const tela={}
  const carregar=async()=>{try{const r=await socialTransporte.contatos();if(r.error)tela.erro=socialErro(r);else tela.d=r}catch{tela.erro=socialErros.OFFLINE}if(panel===tela.painel)renderSuave()}
  tela.painel=()=>{
    const d=tela.d
    if(!d)return ['Contatos','<p class="pf-vazio" data-social>'+esc(tela.erro||'Buscando…')+'</p>']
    const linha=(c,...botoes)=>'<div class="pf-contato">'+avatarHtml(c,'pf-mini')+'<button type="button" class="pf-contato-nome" onclick="socialPerfilUI({c:\''+c.c+'\'})"><b>'+esc(c.nome)+'</b><small>'+c.c+(c.sigla?' · ['+esc(c.sigla)+']':'')+'</small></button>'+botoes.join('')+'</div>'
    const agir=(rotulo,op,c,css='')=>'<button type="button" class="'+css+'" data-contato="'+op+'" data-c="'+c.c+'">'+rotulo+'</button>'
    const bloco=(titulo,l,f,vazio='')=>l.length||vazio?pfSecao(titulo,l.length?l.map(f).join(''):'<p class="pf-vazio">'+vazio+'</p>',l.length?String(l.length):''):''
    return ['Contatos','<div data-social>'+bloco('Pedidos recebidos',d.recebidos,c=>linha(c,agir('Aceitar','aceitar',c,'go'),agir('Recusar','recusar',c)))+
      bloco('Amigos',d.amigos,c=>linha(c,agir('Mensagem','mensagem',c)),'Nenhum amigo ainda.')+
      bloco('Pedidos enviados',d.enviados,c=>linha(c,agir('Cancelar','recusar',c)))+
      bloco('Bloqueados',d.bloqueados,c=>linha(c,agir('Desbloquear','desbloquear',c)))+
      bloco('Governadores do reino',d.pessoas,c=>linha(c))+'</div>'+btn('Voltar','prev()')]
  }
  contatosTela={tela,carregar}
  show(tela.painel,true,'contatosUI');carregar()
}
let contatosTela=null
aside.addEventListener('click',async e=>{
  const b=e.target.closest('[data-contato]')
  if(!b||panel!==contatosTela?.tela.painel)return
  if(b.dataset.contato==='mensagem'){
    const c=b.dataset.c,nome=contatosTela.tela.d.amigos.find(x=>x.c===c)?.nome
    closeAll();return chatAbrir('privado','privado:'+c,{c,nome})
  }
  const r=await socialTransporte.acao(b.dataset.contato,b.dataset.c)
  if(r.error)toast(socialErro(r));else tocar('toque')
  contatosTela.carregar()
})

// ---------- denúncia ----------
let denuncia=null
function denunciarUI(c,nome,msg){
  denuncia={c,nome,msg,motivo:msg?'mensagem':'nome',texto:''}
  show(()=>['Denunciar','<div data-rascunho class="id-form"><p>Denúncia sobre <b>'+esc(denuncia.nome)+'</b>. Ela vai para a administração do reino; a pessoa não é avisada.</p>'+
    '<div class="pf-motivos" role="radiogroup" aria-label="Motivo">'+Object.entries(DENUNCIA_MOTIVOS).map(([k,n])=>'<button type="button" role="radio" aria-checked="'+(denuncia.motivo===k)+'" class="peca'+(denuncia.motivo===k?' ativa':'')+'" onclick="denuncia.motivo=\''+k+'\';render()">'+n+'</button>').join('')+'</div>'+
    '<label class="campo" for="dnTexto"><span>Detalhe (opcional)</span><textarea id="dnTexto" rows="2" maxlength="'+RULES.social.denuncia.texto+'" oninput="denuncia.texto=this.value">'+esc(denuncia.texto)+'</textarea></label></div>'+
    go('Enviar denúncia','denunciarEnviar()')+btn('Voltar','prev()')],true,'denunciarUI')
}
async function denunciarEnviar(){
  const d=denuncia,r=await socialTransporte.acao('denunciar',d.c,{motivo:d.motivo,texto:d.texto,...(d.msg?{msg:d.msg}:{})})
  if(r.error)return toast(socialErro(r))
  toast('Denúncia enviada à administração');prev()
}

// ---------- privacidade ----------
function privacidadeUI(){
  if(!s.perfil)return toast('Esta conta ainda não tem perfil.')
  show(()=>['Privacidade do perfil','<div class="pf-privacidade"><p>Nascimento, faixa de idade, tropas, recursos e defesas nunca são publicados.</p>'+
    PRIVACIDADE.map(x=>'<label><span>'+x.nome+'</span><select data-priv="'+x.id+'">'+privacidadeNiveis(x).map(n=>'<option value="'+n+'"'+(privacidadeDe(s.perfil,x.id)===n?' selected':'')+'>'+PRIVACIDADE_NIVEIS[n]+'</option>').join('')+'</select></label>').join('')+
    (perfilSocial(s.perfil)?'':'<p class="pf-vazio">Biografia, foto e chat ficam para quem informar 13 anos ou mais.</p>'+btn('Informar faixa de idade','idadeUI()'))+'</div>'+btn('Voltar','prev()')],true,'privacidadeUI')
}
aside.addEventListener('change',e=>{const x=e.target.closest('[data-priv]');if(x)cmd('perfil',{op:'privacidade',campo:x.dataset.priv,valor:x.value})})

// ---------- moderação (administração local) ----------
function moderacaoUI(){
  const tela={}
  tela.carregar=async()=>{try{const r=await socialTransporte.moderacao();if(r.error)tela.erro=socialErro(r);else tela.d=r}catch{tela.erro=socialErros.OFFLINE}if(panel===tela.painel)renderSuave()}
  tela.painel=()=>{
    const d=tela.d
    if(!d)return ['Moderação do chat','<p class="pf-vazio" data-social>'+esc(tela.erro||'Buscando…')+'</p>']
    const b=(rotulo,dados,css='')=>'<button type="button" class="'+css+'" data-mod="'+esc(JSON.stringify(dados))+'">'+rotulo+'</button>'
    const abertas=d.denuncias.filter(x=>!x.resolvida)
    return ['Moderação do chat','<div data-social>'+pfSecao('Denúncias abertas',abertas.length?abertas.map(x=>'<div class="strategy-panel"><b>'+esc(x.motivo)+'</b><small>'+esc(x.de.nome)+' sobre '+esc(x.alvo.nome)+' ('+x.alvo.c+') · '+chatHora(x.t)+'</small>'+
      (x.texto?'<small>'+esc(x.texto)+'</small>':'')+(x.msg?'<blockquote class="pf-descricao">'+esc(x.msg.texto||'(cartão)')+'</blockquote>':'')+'<div class="pf-acoes">'+
      (x.msg?b('Apagar mensagem',{op:'apagar',chave:x.msg.chave,id:x.msg.id}):'')+b('Calar 24 h',{op:'silenciar',c:x.alvo.c,horas:24})+b('Ocultar foto',{op:'ocultarFoto',c:x.alvo.c})+b('Resolver',{op:'resolver',id:x.id},'go')+'</div></div>').join(''):'<p class="pf-vazio">Fila vazia.</p>',abertas.length?String(abertas.length):'')+
      (d.silenciados.length?pfSecao('Contas silenciadas',d.silenciados.map(x=>'<div class="pf-contato"><span><b>'+esc(x.nome)+'</b><small>até '+chatHora(x.ate)+'</small></span>'+b('Liberar',{op:'liberar',c:x.c})+'</div>').join('')):'')+
      (d.fotosOcultas.length?pfSecao('Fotos ocultas',d.fotosOcultas.map(x=>'<div class="pf-contato"><span><b>'+esc(x.nome)+'</b><small>'+x.c+'</small></span>'+b('Mostrar',{op:'mostrarFoto',c:x.c})+'</div>').join('')):'')+'</div>'+btn('Voltar','prev()')]
  }
  modTela=tela;show(tela.painel,true,'moderacaoUI');tela.carregar()
}
let modTela=null
aside.addEventListener('click',async e=>{
  const b=e.target.closest('[data-mod]')
  if(!b||panel!==modTela?.painel)return
  const r=await socialTransporte.moderar(JSON.parse(b.dataset.mod))
  toast(r.error?socialErro(r):'Feito')
  modTela.carregar()
})

// ---------- foto própria ----------
function fotoUI(){
  if(!s.perfil)return toast('Esta conta ainda não tem perfil.')
  show(()=>{
    const liberado=perfilSocial(s.perfil),usando=!!s.perfil.social?.foto,v=socialTransporte.modo==='local'?Number(localStorage['fotoV_'+s.start]||0):pfAberta?.ficha?.perfil?.foto
    return ['Foto do perfil','<div class="pf-foto-tela" data-social>'+avatarHtml({c:pfAberta?.ficha?.perfil?.codigo,foto:usando?v:0,retrato:governorArt(s),moldura:s.perfil.moldura},'pf-retrato')+
      (liberado?'<p>A imagem é recortada por você, reduzida para '+RULES.social.foto.lado+' × '+RULES.social.foto.lado+' e regravada sem os dados do arquivo, como lugar, data e aparelho.</p>'+go('Escolher imagem','fotoEscolher()')+(usando?btn('Voltar ao retrato pintado','fotoRetirar()'):''):
        '<p>A foto própria fica para quem informar 13 anos ou mais.</p>'+go('Informar faixa de idade','idadeUI()'))+'</div>'+btn('Voltar','prev()')]
  },true,'fotoUI')
}
function fotoEscolher(){
  const input=document.createElement('input')
  input.type='file';input.accept='image/jpeg,image/png,image/webp';input.hidden=true
  input.onchange=async()=>{const arquivo=input.files[0];input.remove();if(arquivo)fotoAbrir(arquivo)}
  input.oncancel=()=>input.remove()
  document.body.appendChild(input);input.click()
}
// Só fotografia de verdade, pelo conteúdo: SVG e o resto não entram.
async function fotoAbrir(arquivo){
  const c=new Uint8Array(await arquivo.slice(0,12).arrayBuffer()),txt=String.fromCharCode(...c)
  const valido=c[0]===0xff&&c[1]===0xd8||txt.startsWith('\x89PNG')||txt.startsWith('RIFF')&&txt.slice(8)==='WEBP'
  if(!valido||arquivo.size>25e6)return toast('Escolha uma fotografia JPEG, PNG ou WebP.')
  let img
  try{img=await createImageBitmap(arquivo)}catch{return toast('Não consegui abrir essa imagem.')}
  if(img.width<64||img.height<64){img.close();return toast('Imagem pequena demais.')}
  fotoRecorte(img)
}
// Recorte com o dedo: arrastar move, pinça ou barra aproxima. O quadrado nunca fica com borda vazia.
function fotoRecorte(img){
  const el=document.createElement('div');el.className='sobretela pf-recorte';el.setAttribute('role','dialog');el.setAttribute('aria-label','Recortar a foto')
  el.innerHTML='<div class="quadro"><h2>Enquadre o rosto</h2><canvas width="512" height="512" aria-label="Área do recorte: arraste para mover"></canvas><input type="range" min="1" max="4" step="0.01" value="1" aria-label="Aproximação"><small>Arraste para mover. Use a pinça ou a barra para aproximar.</small><div class="acoes"><button type="button" data-nao>Cancelar</button><button type="button" class="go" data-sim>Usar esta foto</button></div></div>'
  document.body.appendChild(el)
  const tela=el.querySelector('canvas'),g=tela.getContext('2d'),barra=el.querySelector('input'),base=512/Math.min(img.width,img.height),dedos=new Map()
  let z=1,x=(512-img.width*base)/2,y=(512-img.height*base)/2,distancia=0
  const desenhar=()=>{
    const k=base*z;x=Math.min(0,Math.max(512-img.width*k,x));y=Math.min(0,Math.max(512-img.height*k,y))
    g.clearRect(0,0,512,512);g.drawImage(img,x,y,img.width*k,img.height*k)
  }
  const aproximar=(novo,cx=256,cy=256)=>{const antes=z;z=Math.min(4,Math.max(1,novo));x=cx-(cx-x)*z/antes;y=cy-(cy-y)*z/antes;barra.value=z;desenhar()}
  const ponto=e=>{const r=tela.getBoundingClientRect();return [(e.clientX-r.left)*512/r.width,(e.clientY-r.top)*512/r.height]}
  tela.onpointerdown=e=>{try{tela.setPointerCapture(e.pointerId)}catch{}dedos.set(e.pointerId,ponto(e));distancia=0}
  tela.onpointerup=tela.onpointercancel=e=>{dedos.delete(e.pointerId);distancia=0}
  tela.onpointermove=e=>{
    const antes=dedos.get(e.pointerId);if(!antes)return
    const agora=ponto(e);dedos.set(e.pointerId,agora)
    if(dedos.size===1){x+=agora[0]-antes[0];y+=agora[1]-antes[1];return desenhar()}
    const [a,b]=[...dedos.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1])
    if(distancia)aproximar(z*d/distancia,(a[0]+b[0])/2,(a[1]+b[1])/2)
    distancia=d
  }
  tela.onwheel=e=>{e.preventDefault();aproximar(z*(e.deltaY<0?1.08:.93),...ponto(e))}
  barra.oninput=()=>aproximar(Number(barra.value))
  const fechar=()=>{el.remove();img.close()}
  el.querySelector('[data-nao]').onclick=fechar
  el.querySelector('[data-sim]').onclick=async e=>{
    e.target.disabled=true
    try{await fotoSalvar(await fotoCodificar(tela));fechar()}
    catch{toast(socialErros.FOTO);e.target.disabled=false}
  }
  desenhar()
}
// Redimensiona e regrava; baixa a qualidade até caber. O mesmo limpador do servidor confere o resultado.
async function fotoCodificar(origem){
  const {lado,bytes}=RULES.social.foto,c=document.createElement('canvas');c.width=c.height=lado
  const g=c.getContext('2d');g.imageSmoothingQuality='high';g.fillStyle='#1c140c';g.fillRect(0,0,lado,lado);g.drawImage(origem,0,0,lado,lado)
  for(let q=.9;q>.2;q-=.1){
    const blob=await new Promise(ok=>c.toBlob(ok,'image/jpeg',q))
    if(blob&&blob.size<=bytes)return fotoLimpar(new Uint8Array(await blob.arrayBuffer())).bytes
  }
  throw Error('FOTO')
}
async function fotoSalvar(bytes){
  let r
  try{r=await socialTransporte.fotoEnviar(bytes,'image/jpeg')}catch{return toast(socialErros.OFFLINE)}
  if(r.error)return toast(socialErro(r))
  if(socialTransporte.modo==='servidor'){minhaFoto.v=r.oculta?0:r.v;minhaFoto.pedida=!!minhaFoto.c}
  if(!s.perfil.social?.foto&&!await cmd('perfil',{op:'editar',foto:true}))return
  toast(r.oculta?'Foto guardada, mas oculta pela administração':'Foto do perfil atualizada')
  fotoRecarregar()
}
async function fotoRetirar(){
  if(!await cmd('perfil',{op:'editar',foto:false}))return
  try{await socialTransporte.fotoRemover()}catch{}
  minhaFoto.v=0
  toast('Voltou ao retrato pintado');fotoRecarregar()
}
function fotoRecarregar(){
  fotosUrl.clear();avatarMudou()
  if(socialTransporte.modo==='servidor'&&pfAberta)pfCarregar(pfAberta)
  socialRedesenhar()
}

// ---------- editor de brasão ----------
const BRASAO_ABAS=[['simbolo','Símbolo'],['cor1','Campo'],['cor2','Metal'],['forma','Escudo'],['divisao','Partição'],['ornamento','Ornamento'],['estandarte','Estandarte']]
// fn: nome da função global chamada com (campo, id); aba: função chamada com o campo da aba.
function brasaoEditor(b,aba,fn,fnAba){
  const grupo=BRASAO_CAMPOS[aba],itens=perfilCatalogo(s,grupo),leitura=brasaoLeitura(b)
  const amostra=x=>grupo==='cores'?'<i class="br-cor" style="background:'+x.hex+'"></i>':grupo==='simbolos'?portrait('simbolo_'+x.id,''):grupo==='estandartes'?'<img alt="" draggable="false" src="'+heraldicaUrl('e',{...b,estandarte:x.id},96)+'">':'<img alt="" draggable="false" src="'+heraldicaUrl('b',{...b,[aba]:x.id},96)+'">'
  return '<div class="br-previa" style="'+perfilCores(b)+'">'+brasaoImg(b,'br-escudo',220)+estandarteImg(b,'br-pano')+'<figure>'+brasaoImg(b,'br-mini',72,true)+'<figcaption>No mapa</figcaption></figure></div>'+
    '<p class="br-leitura'+(leitura.boa?'':' ruim')+'" role="status">'+(leitura.boa?'Boa leitura de longe':'Cores parecidas demais: o símbolo some de longe. Escolha um tom mais claro ou mais escuro.')+'</p>'+
    '<div class="br-abas" role="tablist">'+BRASAO_ABAS.map(([k,n])=>'<button type="button" role="tab" aria-selected="'+(k===aba)+'" class="peca'+(k===aba?' ativa':'')+'" onclick="'+fnAba+'(\''+k+'\')">'+n+'</button>').join('')+'</div>'+
    '<div class="br-grade">'+itens.map(x=>'<button type="button" class="peca br-op'+(b[aba]===x.id?' ativa':'')+(x.liberado?'':' trancada')+'" aria-pressed="'+(b[aba]===x.id)+'" onclick="'+(x.liberado?fn+"('"+aba+"','"+x.id+"')":"toast('"+esc(x.requisito)+"')")+'">'+amostra(x)+'<span>'+esc(x.nome)+'</span>'+(x.liberado?'':'<small>'+esc(x.requisito)+'</small>')+'</button>').join('')+'</div>'
}
let rascunho=null
function brasaoUI(){rascunho={aba:'simbolo',brasao:{...s.perfil.brasao}};show(()=>['Brasão e estandarte','<div data-rascunho>'+brasaoEditor(rascunho.brasao,rascunho.aba,'brasaoCampo','brasaoAba')+'</div>'+go('Hastear este brasão','brasaoSalvar()')+btn('Restaurar brasão inicial',"perfilPadrao('brasao')")],true,'brasaoUI')}
function brasaoAba(k){rascunho.aba=k;render()}
function brasaoCampo(campo,id){rascunho.brasao[campo]=id;tocar('toque');render()}
async function perfilSalvar(campos,aviso){
  if(!await cmd('perfil',{op:'editar',...campos}))return false
  toast(aviso);return true
}
async function brasaoSalvar(){
  if(!brasaoLeitura(rascunho.brasao).boa)return toast(errors.CONTRAST)
  if(await perfilSalvar({brasao:rascunho.brasao},'Novo brasão hasteado nas torres'))prev()
}
async function perfilPadrao(grupo){
  if(!await perguntar({titulo:'Restaurar o padrão?',texto:grupo==='brasao'?'O brasão volta à coroa dourada em campo vermelho. Você pode refazê-lo quando quiser.':'Brasão, moldura, título, estilo e destaques voltam ao início. Nome, rosto e progresso não mudam.',ok:'Restaurar'}))return
  if(await cmd('perfil',{op:'padrao',grupo})){toast('Aparência restaurada');if(rascunho?.brasao)rascunho.brasao={...s.perfil.brasao};if(panel)render()}
}

// ---------- nome, rosto e reino ----------
function rostosHtml(personagem,retrato,fn){
  return '<div class="rg-rostos" role="listbox" aria-label="Rosto">'+PERFIL.retratos.filter(r=>r.personagem===personagem).map(r=>'<button type="button" role="option" aria-selected="'+(r.id===retrato)+'" class="peca'+(r.id===retrato?' ativa':'')+'" aria-label="'+esc(r.nome)+'" onclick="'+fn+"('"+r.id+"')\">"+portrait(r.arte,'')+'</button>').join('')+'</div>'
}
// Ordem única da escolha de personagem: Governador à esquerda, Governadora à direita.
const GOVERNANTES=[['m','Governador'],['f','Governadora']]
const escolhaHtml=(rotulo,opcoes,atual,fn)=>'<div class="escolha" role="radiogroup" aria-label="'+esc(rotulo)+'">'+opcoes.map(([id,n])=>'<button type="button" role="radio" aria-checked="'+(id===atual)+'" class="peca'+(id===atual?' ativa':'')+'" onclick="'+fn+"('"+id+"')\">"+n+'</button>').join('')+'</div>'
const campoNome=(id,rotulo,valor,campo,fn)=>'<label class="campo" for="'+id+'"><span>'+rotulo+'</span><input id="'+id+'" data-campo="'+campo+'" type="text" maxlength="'+(PERFIL_LIMITES[campo][1]+4)+'" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" value="'+esc(valor)+'" oninput="'+fn+'(this)" aria-describedby="'+id+'Erro"><small id="'+id+'Erro" class="erro" role="status"></small></label>'
const nomeErro=(valor,campo)=>{const m=nomeRecusado(valor,campo);return m?m==='curto'?'Use pelo menos '+PERFIL_LIMITES[campo][0]+' letras.':NOME_MOTIVO[m]:''}
function campoConferir(input){
  const campo=input.dataset.campo,erro=nomeErro(input.value,campo),alvo=input.parentElement.querySelector('.erro')
  input.classList.toggle('invalido',!!erro&&!!input.value);if(alvo)alvo.textContent=input.value?erro:'';return !erro
}
function identidadeUI(){
  const p=s.perfil
  rascunho={nome:p.nome,reino:s.cityName||'Valedouro',personagem:p.personagem,retrato:p.retrato,descricao:p.descricao}
  show(()=>{
    const r=rascunho,social=perfilSocial(p)
    return ['Nome, rosto e reino','<div data-rascunho class="id-form"><div class="id-topo">'+retratoMoldura(perfilItem('retratos',r.retrato).arte,p.moldura,'pf-retrato')+'<div>'+escolhaHtml('Personagem',GOVERNANTES,r.personagem,'identidadePersonagem')+
      '<small class="nota">'+(r.personagem==='f'?'Sir Aldric a chamará de minha senhora.':'Sir Aldric o chamará de meu senhor.')+'</small></div></div>'+
      rostosHtml(r.personagem,r.retrato,'identidadeRosto')+
      campoNome('idNome','Nome do governante',r.nome,'nome','identidadeTexto')+campoNome('idReino','Nome do reino',r.reino,'reino','identidadeTexto')+
      (social?'<label class="campo" for="idDescricao"><span>Descrição pública (opcional)</span><textarea id="idDescricao" data-campo="descricao" rows="2" maxlength="'+PERFIL_LIMITES.descricao+'" oninput="rascunho.descricao=this.value">'+esc(r.descricao)+'</textarea><small class="nota">Até '+PERFIL_LIMITES.descricao+' letras. Não coloque contatos nem dados pessoais.</small></label>':
        '<p class="nota">A descrição pública fica disponível para quem informar 13 anos ou mais.</p>')+
      '</div>'+go('Salvar','identidadeSalvar()')+btn('Faixa de idade','idadeUI()')]
  },true,'identidadeUI')
}
function identidadeTexto(input){rascunho[input.dataset.campo]=input.value;campoConferir(input)}
function identidadePersonagem(v){rascunho.personagem=v;rascunho.retrato=PERFIL.retratos.find(r=>r.personagem===v).id;render()}
function identidadeRosto(id){rascunho.retrato=id;tocar('toque');render()}
async function identidadeSalvar(){
  const r=rascunho,ruim=[...aside.querySelectorAll('input[data-campo]')].find(i=>!campoConferir(i))
  if(ruim){const c=ruim.dataset.campo;ruim.focus();ruim.parentElement.querySelector('.erro').textContent=nomeErro(ruim.value,c);return}
  if(perfilSocial(s.perfil)&&descricaoRecusada(r.descricao))return toast('A descrição não pode ter contatos, links ou palavras ofensivas.')
  const d={nome:r.nome,reino:r.reino,personagem:r.personagem,retrato:r.retrato};if(perfilSocial(s.perfil))d.descricao=r.descricao
  if(await perfilSalvar(d,'Identidade atualizada'))prev()
}

// ---------- idade: só a faixa é guardada ----------
const hojeData=()=>{const d=new Date();return {dia:d.getDate(),mes:d.getMonth()+1,ano:d.getFullYear()}}
const IDADE_TEXTO='Opcional. A data não é gravada nem enviada: o jogo guarda só a faixa de idade, '+(gateway.online?'na sua ficha do reino':'neste aparelho')+', para liberar ou não textos públicos.'
function idadeCampos(d,fn){return '<div class="idade"><label><span>Dia</span><input inputmode="numeric" maxlength="2" placeholder="DD" data-idade="dia" value="'+esc(d.dia)+'" oninput="'+fn+'(this)"></label><label><span>Mês</span><input inputmode="numeric" maxlength="2" placeholder="MM" data-idade="mes" value="'+esc(d.mes)+'" oninput="'+fn+'(this)"></label><label><span>Ano</span><input inputmode="numeric" maxlength="4" placeholder="AAAA" data-idade="ano" value="'+esc(d.ano)+'" oninput="'+fn+'(this)"></label></div>'}
const idadeMensagem=d=>{const r=idadeFaixa(d.dia,d.mes,d.ano,hojeData());return r.erro==='futura'?'Essa data ainda não chegou.':r.erro?'Confira a data: dia, mês e ano com quatro algarismos.':''}
const idadeCompleta=d=>d.dia!==''&&d.mes!==''&&d.ano.length===4
function idadeUI(){
  rascunho={idade:{dia:'',mes:'',ano:''}}
  show(()=>['Faixa de idade','<div data-rascunho class="id-form"><p>'+IDADE_TEXTO+'</p>'+idadeCampos(rascunho.idade,'idadeTexto')+'<small class="erro" id="idadeErro" role="status"></small></div>'+go('Salvar faixa','idadeSalvar()')+btn('Prefiro não informar','idadeSalvar(true)')],true,'idadeUI')
}
function idadeTexto(input){input.value=input.value.replace(/\D/g,'');rascunho.idade[input.dataset.idade]=input.value;const d=rascunho.idade;$('#idadeErro').textContent=idadeCompleta(d)?idadeMensagem(d):''}
async function idadeSalvar(nenhuma=false){
  const d=nenhuma?{dia:'',mes:'',ano:''}:rascunho.idade,r=idadeFaixa(d.dia,d.mes,d.ano,hojeData())
  if(r.erro||!nenhuma&&!idadeCompleta(d)){$('#idadeErro').textContent=idadeMensagem(d)||'Preencha dia, mês e ano.';return}
  if(await perfilSalvar({faixa:r.faixa},gateway.online?'Faixa de idade guardada':'Faixa de idade guardada neste aparelho'))prev()
}

// ---------- estilo de governo ----------
function estiloUI(){
  show(()=>['Estilo de governo','<p>O estilo mostra como você gosta de reinar. Muda o emblema e as sugestões da jornada; não dá bônus, não fecha caminhos e pode ser trocado quando quiser.</p><div class="es-lista">'+
    PERFIL.estilos.map(e=>'<button type="button" class="peca es-cartao'+(s.perfil.estilo===e.id?' ativa':'')+'" aria-pressed="'+(s.perfil.estilo===e.id)+'" onclick="estiloEscolher(\''+e.id+'\')">'+estiloImg(e.id)+'<span><b>'+esc(e.nome)+'</b><em>'+esc(e.lema)+'</em><small>'+esc(e.texto)+'</small></span></button>').join('')+'</div>'+
    (s.perfil.estilo?btn('Ficar sem estilo',"estiloEscolher('')"):'')],true,'estiloUI')
}
async function estiloEscolher(id){if(s.perfil.estilo===id&&id)return prev();if(await perfilSalvar({estilo:id},id?'Estilo: '+perfilItem('estilos',id).nome:'Estilo removido'))prev()}

// ---------- moldura, título e destaques ----------
const aparenciaOpcao=(ativa,x,conteudo,acao,nome=x.nome)=>'<button type="button" class="peca br-op'+(ativa?' ativa':'')+(x.liberado?'':' trancada')+'" aria-pressed="'+ativa+'" onclick="'+(x.liberado?acao:"toast('"+esc(x.requisito)+"')")+'">'+conteudo+'<span>'+esc(nome)+'</span>'+(x.liberado?'':'<small>'+esc(x.requisito)+'</small>')+'</button>'
function aparenciaUI(){
  show(()=>{
    const p=s.perfil
    return ['Aparência do perfil','<h3 class="subheading">Moldura</h3><div class="br-grade">'+perfilCatalogo(s,'molduras').filter(x=>x.liberado||!LOJA_POR_ID['molduras:'+x.id]).map(x=>aparenciaOpcao(p.moldura===x.id,x,avatarHtml({...avatarDe(s),moldura:x.id}),"perfilSalvar({moldura:'"+x.id+"'},'Moldura trocada')")).join('')+'</div>'+(s.carteira?btn('Mais aparências no guarda-roupa','guardaRoupaUI()'):'')+
      '<h3 class="subheading">Título honorífico</h3><div class="ti-lista">'+perfilCatalogo(s,'titulos').map(x=>aparenciaOpcao(p.titulo===x.id,x,x.arte?portrait(x.arte,''):'<i></i>',"perfilSalvar({titulo:'"+x.id+"'},'Título trocado')",tratar(s,x.nome))).join('')+'</div>'+
      '<h3 class="subheading">Conquistas em destaque <small>'+p.destaques.length+' de '+PERFIL_LIMITES.destaques+'</small></h3><div class="br-grade">'+perfilCatalogo(s,'conquistas').map(x=>aparenciaOpcao(p.destaques.includes(x.id),x,portrait(x.arte,''),"destaqueAlternar('"+x.id+"')")).join('')+'</div>'+
      btn('Restaurar aparência inicial',"perfilPadrao('aparencia')")]
  },true,'aparenciaUI')
}
function destaqueAlternar(id){
  const l=s.perfil.destaques,tem=l.includes(id)
  if(!tem&&l.length>=PERFIL_LIMITES.destaques)return toast('Já há '+PERFIL_LIMITES.destaques+' conquistas em destaque. Retire uma antes.')
  return perfilSalvar({destaques:tem?l.filter(x=>x!==id):[...l,id]},tem?'Conquista retirada do destaque':'Conquista em destaque')
}

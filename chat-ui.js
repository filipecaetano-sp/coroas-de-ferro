// Chat do reino e transporte social. A tela fala só com `socialTransporte`, que tem duas implementações: o servidor
// local de teste e o aparelho sem conexão (só sistema e personagens do jogo). Um servidor on-line entraria no lugar da
// primeira sem mudar as telas. Regras e limites: social.ts.
const socialErros={
  IDADE:'Chat e foto ficam disponíveis para quem informar 13 anos ou mais.',SILENCIADO:'A administração silenciou sua conta por um tempo.',
  BLOQUEADO:'Não é possível falar com este governante.',PRIVACIDADE:'Este governante não aceita isso de você.',
  RAPIDO:'Espere um instante antes de enviar outra.',MUITAS:'Muitas mensagens em um minuto. Aguarde um pouco.',REPETIDA:'Você já disse isso há pouco.',
  LONGA:'Mensagem longa demais.',VAZIA:'Escreva a mensagem.',IMPROPRIA:'Essa mensagem tem palavras ofensivas.',CARTAO:'Não há o que compartilhar aqui.',
  OFFLINE:'Sem conexão com o reino. Tente de novo.',LIMITE:'Limite atingido.',SEM_PEDIDO:'Esse pedido não existe mais.',FOTO:'A imagem não foi aceita.',
  CANAL:'Você não tem mais acesso a este canal.',REUSED_ID:'Esse envio já tinha sido usado.',
  AGUARDE:'Muitos pedidos seguidos. Espere um instante e tente de novo.',ACORDANDO:'O reino está voltando. Tente de novo em instantes.',DESCONHECIDO:'Este governante não está mais no reino.',
}
const socialErro=r=>socialErros[r?.error]||'Não foi possível concluir. Tente novamente.'

// ---------- foto própria no aparelho: banco separado da partida ----------
let fotoBd=null
function fotoBanco(modo,fn){
  fotoBd??=new Promise((ok,no)=>{const r=indexedDB.open('CoroasSocial',1);r.onupgradeneeded=()=>r.result.createObjectStore('foto');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})
  return fotoBd.then(db=>new Promise((ok,no)=>{const t=db.transaction('foto',modo),r=fn(t.objectStore('foto'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)}))
}

// ---------- transporte: servidor ----------
const socialServidor={
  modo:'servidor',
  resumo:()=>gateway.pedir('/chat/resumo'),
  ler:(canal,desde)=>gateway.pedir('/chat/ler?canal='+encodeURIComponent(canal)+'&desde='+desde),
  enviar:(canal,m)=>gateway.pedir('/chat/enviar',{corpo:{canal,...m}}),
  lido:(canal,id)=>gateway.pedir('/chat/lido',{corpo:{canal,id}}),
  silenciar:(canal,v)=>gateway.pedir('/chat/silenciar',{corpo:{canal,v}}),
  perfilAgora:()=>null,
  perfil:alvo=>gateway.pedir('/social/perfil?'+('i' in alvo?'i='+alvo.i:'c='+encodeURIComponent(alvo.c))),
  acao:(op,c,extra={})=>gateway.pedir('/social/acao',{corpo:{op,c,...extra}}),
  contatos:()=>gateway.pedir('/social/eu'),
  moderacao:()=>gateway.pedir('/admin/social'),
  moderar:d=>gateway.pedir('/admin/social',{corpo:d}),
  moderador:()=>gateway.moderador?gateway.moderador():gateway.adminAllowed(),
  fotoEnviar:(bytes,tipo)=>gateway.pedir('/foto',{cru:bytes,tipo}),
  fotoRemover:()=>gateway.pedir('/foto',{metodo:'DELETE'}),
  fotoBuscar:(codigo,v)=>gateway.pedir('/foto/'+codigo+'?v='+v,{binario:true}),
}

// ---------- transporte: sem conexão ----------
const socialLocal={
  modo:'local',
  // Histórico do que o reino disse, guardado neste aparelho (fora da partida).
  historico(){
    let h=null
    try{h=JSON.parse(localStorage.chatLocal||'null')}catch{}
    return h&&h.campanha===s.start?h:{campanha:s.start,itens:[],vistas:[],lido:{},mudo:{},prox:1}
  },
  guardar(h){try{localStorage.chatLocal=JSON.stringify(h)}catch{}},
  atualizar(){
    const h=this.historico(),novas=falasDoReino(s).filter(f=>!h.vistas.includes(f.chave))
    for(const f of novas.sort((a,b)=>(a.t??s.t)-(b.t??s.t))){h.itens.push({...f,id:h.prox++,t:f.t??s.t});h.vistas.push(f.chave)}
    if(novas.length){h.itens=h.itens.slice(-80);h.vistas=h.vistas.slice(-400);this.guardar(h)}
    return h
  },
  autor(x){
    if(x.tipo==='sistema')return {nome:'Sistema',sistema:true}
    const b=governors(s)[x.i]
    if(!b)return {nome:'Personagem do jogo',sistema:true}
    const p=perfilPublico(s,b)
    return {nome:p.nome,retrato:governorArt(b),moldura:'bronze',personagem:true,pos:x.i,sigla:b.region.clan>=0?allianceOf(s,b.region.clan)?.tag||'':''}
  },
  montar(x){return {id:x.id,t:x.t,texto:x.texto,autor:this.autor(x),resposta:null,cartao:null}},
  canais:()=>['global','local',...(s.region.clan>=0?['alianca']:[])],
  async resumo(){
    const h=this.atualizar()
    return {canais:this.canais().map(canal=>{
      const l=h.itens.filter(x=>x.canal===canal)
      return {canal,chave:canal,ultima:l.length?this.montar(l.at(-1)):null,naoLidas:l.filter(x=>x.id>(h.lido[canal]||0)).length,silenciado:!!h.mudo[canal]}
    }),naoPode:'LOCAL'}
  },
  async ler(canal,desde){
    const h=this.atualizar(),l=h.itens.filter(x=>x.canal===canal&&x.id>desde)
    return {canal,chave:canal,msgs:l.map(x=>this.montar(x)),removidas:[],cursor:l.at(-1)?.id??desde,mais:false,lido:h.lido[canal]||0,silenciado:!!h.mudo[canal],naoPode:'LOCAL'}
  },
  async enviar(){return {error:'OFFLINE'}},
  async lido(canal,id){const h=this.historico();if(id>(h.lido[canal]||0)){h.lido[canal]=id;this.guardar(h)}},
  async silenciar(canal,v){const h=this.historico();if(v)h.mudo[canal]=true;else delete h.mudo[canal];this.guardar(h)},
  fotoChave:()=>'minha_'+s.start,
  // Sem outras pessoas: só o próprio perfil e os personagens do jogo. Curtidas e amizades não são simuladas.
  perfilAgora(alvo){
    const todos=governors(s),b=alvo.c!==undefined?s:todos[alvo.i]
    if(!b)return null
    const eu=b===s
    return {perfil:eu?perfilPublico(s,s,{relacao:'eu',fotoV:Number(localStorage['fotoV_'+s.start]||0)}):perfilPublico(s,b),pos:todos.indexOf(b),conta:false,local:true,relacao:eu?'eu':'outro'}
  },
  async perfil(alvo){return this.perfilAgora(alvo)},
  moderador:()=>false,
  async fotoEnviar(bytes,tipo){
    await fotoBanco('readwrite',o=>o.put(new Blob([bytes],{type:tipo}),this.fotoChave()))
    const v=Number(localStorage['fotoV_'+s.start]||0)+1;localStorage['fotoV_'+s.start]=v
    return {v}
  },
  async fotoRemover(){await fotoBanco('readwrite',o=>o.delete(this.fotoChave()));return {}},
  fotoBuscar(){return fotoBanco('readonly',o=>o.get(this.fotoChave()))},
}
const socialTransporte=window.testServer?socialServidor:socialLocal

// ---------- retrato: foto própria, quando houver e puder ser vista, ou o pintado ----------
const fotosUrl=new Map()
function fotoUrl(c,v){
  if(!v)return ''
  const k=c+':'+v
  if(fotosUrl.has(k))return fotosUrl.get(k)
  fotosUrl.set(k,'')
  socialTransporte.fotoBuscar(c,v).then(b=>{if(b){fotosUrl.set(k,URL.createObjectURL(b));socialRedesenhar()}}).catch(()=>fotosUrl.delete(k))
  return ''
}
// `a` é um perfil público ou um cartão: {retrato, moldura, foto, codigo|c}. É a única montagem de retrato do jogo: cabeçalho da cidade
// e do mapa, perfil, chat, amigos, classificações e relatórios passam por aqui (governador do reino: avatarHtml(avatarDe(b))).
function avatarHtml(a,cls=''){return retratoMoldura(a.retrato,a.moldura,cls,fotoUrl(a.c||a.codigo,a.foto))}
// Minha foto: sem conexão a versão fica no aparelho; no servidor ela vem com a própria ficha e é guardada aqui.
const minhaFoto={c:'',v:0,pedida:false}
function minhaFotoVersao(){
  if(!s?.perfil?.social?.foto||!perfilSocial(s.perfil))return 0
  if(socialTransporte.modo==='local')return Number(localStorage['fotoV_'+s.start]||0)
  if(!minhaFoto.pedida){minhaFoto.pedida=true;socialTransporte.perfil({c:'eu'}).then(r=>minhaFotoGuarda(r?.perfil),()=>{minhaFoto.pedida=false})}
  return minhaFoto.v
}
function minhaFotoGuarda(p){if(!p||minhaFoto.v===(p.foto||0)&&minhaFoto.c===p.codigo)return;minhaFoto.pedida=true;minhaFoto.c=p.codigo;minhaFoto.v=p.foto||0;avatarMudou()}
// O retrato de um governador do reino, com a foto e a moldura que ele mostra (a privacidade já veio aplicada pelo servidor).
function avatarDe(b){
  if(Array.isArray(b))b=town(s,b)||b
  if(b===s)return {c:minhaFoto.c||'eu',foto:minhaFotoVersao(),retrato:governorArt(s),moldura:s.perfil?.moldura||'ferro'}
  const p=b?.publico
  return p?{c:p.codigo,foto:p.foto||0,retrato:p.retrato||governorArt(b),moldura:p.moldura||'ferro'}:{foto:0,retrato:governorArt(b),moldura:'bronze'}
}
// Trocou foto ou moldura, ou a imagem acabou de chegar: o cabeçalho se refaz na hora, sem esperar o próximo estado.
function avatarMudou(){lastHud='';if(s)hud()}
function socialRedesenhar(){chat.assinatura='';chatDesenhar();avatarMudou();if(panel&&$('[data-social]'))render()}

// ---------- estado e montagem da tela ----------
const CHAT_ABAS=[['global','Global'],['local','Local'],['alianca','Aliança'],['privado','Privado']]
const chat={aberto:false,aba:'global',par:null,canais:{},resumo:null,resposta:null,cartao:null,menu:null,anexando:false,pendente:null,iniciado:false,assinatura:'',ocupado:false,denovo:false,feito:-1e9,
  recolhido:localStorage.chatRecolhido==='1'}
const chatBarra=document.createElement('div')
chatBarra.id='chatBarra';chatBarra.hidden=true
chatBarra.innerHTML='<button type="button" class="cb-linha" data-a="abrir">'+portrait('medal_chat','cb-arte')+'<b class="cb-rotulo">Chat</b><span class="cb-texto"></span><span class="cb-conta" hidden></span></button><button type="button" class="cb-recolher" data-a="recolher"></button>'
const chatGaveta=document.createElement('section')
chatGaveta.id='chatGaveta';chatGaveta.hidden=true;chatGaveta.setAttribute('role','dialog');chatGaveta.setAttribute('aria-label','Chat do reino')
chatGaveta.innerHTML='<div class="cg-topo"><strong>Chat</strong><div class="cg-abas" role="tablist"></div><button type="button" class="cg-fechar" data-a="fechar" aria-label="Fechar chat">×</button></div><div class="cg-sub"></div><p class="cg-aviso"></p><div class="cg-lista" role="log" aria-live="polite"></div>'+
  '<div class="cg-pe"><div class="cg-anexo"></div><form class="cg-compor"><button type="button" class="cg-anexar" data-a="anexar" aria-label="Anexar coordenada, relatório ou convite">+</button><textarea rows="1" maxlength="'+RULES.social.chat.max+'" aria-label="Mensagem" placeholder="Escreva sua mensagem"></textarea><button type="submit" class="cg-enviar" aria-label="Enviar">Enviar</button></form><div class="cg-fechado"></div></div>'
document.body.append(chatBarra,chatGaveta)
const cg=q=>chatGaveta.querySelector(q)
const chatCanal=()=>chat.aba==='privado'?chat.par:chat.aba
const chatEstado=c=>chat.canais[c]??={msgs:[],cursor:0,chave:'',naoPode:null,silenciado:false,erro:''}
const chatHora=t=>{const d=new Date(t),hoje=new Date();return (d.toDateString()===hoje.toDateString()?'':d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})+' ')+d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}
const chatRotulo=c=>c?.startsWith('privado:')?'Privado':CHAT_ABAS.find(x=>x[0]===c)?.[1]||c

// ---------- atualização ----------
async function chatLer(canal){
  const e=chatEstado(canal)
  for(let voltas=0;voltas<6;voltas++){
    const r=await socialTransporte.ler(canal,e.cursor)
    if(r.error){e.erro=r.error;if(r.error==='CANAL')Object.assign(e,{msgs:[],cursor:0,lido:0,chave:''});return}
    e.erro=''
    // Mudou de aliança ou de província: é outro canal com o mesmo nome. Recomeça.
    if(e.chave&&r.chave!==e.chave){Object.assign(e,{msgs:[],cursor:0,lido:0,chave:r.chave});continue}
    e.chave=r.chave;e.cursor=r.cursor;e.naoPode=r.naoPode;e.silenciado=r.silenciado
    const fora=new Set(r.removidas),tem=new Set(e.msgs.map(m=>m.id))
    e.msgs=[...e.msgs,...r.msgs.filter(m=>!tem.has(m.id))].filter(m=>!fora.has(m.id)).slice(-RULES.social.chat.historico)
    // Foto, moldura ou retrato trocados depois valem também para as mensagens já carregadas.
    for(const m of e.msgs){
      const a=r.autores?.[m.autor.c]
      if(a)[m.autor.foto,m.autor.moldura,m.autor.retrato]=a
      // O texto apagado pela moderação também some das citações já carregadas.
      if(m.resposta&&fora.has(m.resposta.id))m.resposta={id:m.resposta.id,nome:'',texto:'Mensagem indisponível'}
    }
    if(!r.mais)break
  }
}
async function chatAtualizar(){
  if(!chat.iniciado)return
  if(chat.ocupado){chat.denovo=true;return}
  chat.ocupado=true
  try{
    // Sem aliança não há canal para pedir: a tela já explica.
    const canal=chat.aberto&&!(chat.aba==='alianca'&&s.region.clan<0)?chatCanal():null
    if(canal){
      await chatLer(canal)
      const e=chatEstado(canal)
      if(e.cursor&&e.cursor!==e.lido&&!document.hidden&&!(await socialTransporte.lido(canal,e.cursor))?.error)e.lido=e.cursor
    }
    const r=await socialTransporte.resumo()
    if(!r.error){chat.resumo=r;chat.feito=performance.now()}
  }catch{ /* sem conexão: tenta na próxima volta */ }
  finally{chat.ocupado=false}
  chatDesenhar()
  if(chat.denovo){chat.denovo=false;chatAtualizar()}
}
let chatEspera=0
const chatAgendar=()=>{clearTimeout(chatEspera);chatEspera=setTimeout(chatAtualizar,120)}

// ---------- desenho ----------
function chatTextoHtml(texto){
  return trechosChat(texto).map(x=>x.p?'<button type="button" class="cg-coord" data-a="ir" data-x="'+x.p[0]+'" data-y="'+x.p[1]+'">'+esc(x.t)+'</button>':esc(x.t)).join('')
}
function chatCartaoHtml(c,autor){
  if(!c)return ''
  if(c.tipo==='perfil')return '<button type="button" class="cg-cartao perfil" data-a="perfilCartao" data-c="'+esc(c.c)+'">'+avatarHtml(autor?.c===c.c?autor:{c:c.c,retrato:c.retrato,moldura:c.moldura},'pf-mini')+
    '<span><b>'+esc(c.nome)+'</b><small>'+(c.titulo?tituloHtml(c.titulo,c.visual,'span')+' · ':'')+'Castelo '+Number(c.castelo)+' · '+compactNumber(Number(c.poder))+' de poder</small><small>Ver perfil</small></span></button>'
  const reuniao=c.tipo==='reuniao'
  return '<button type="button" class="cg-cartao" data-a="'+(reuniao?'reuniao':'ir')+'" data-x="'+Number(c.p[0])+'" data-y="'+Number(c.p[1])+'">'+portrait(reuniao?'medal_alliance':'medal_mail','')+
    '<span><b>'+(reuniao?'Ataque conjunto':esc(c.titulo))+'</b><small>'+(reuniao?'Alvo em ('+c.p.join(', ')+') · abrir a reunião':'Relatório · ('+c.p.join(', ')+') · '+chatHora(c.t))+'</small></span></button>'
}
function chatMensagemHtml(m){
  const a=m.autor,classes='cg-msg'+(a.eu?' meu':'')+(a.sistema?' sistema':'')+(a.personagem?' personagem':'')
  const rosto=a.sistema?'<span class="cg-rosto sistema" aria-hidden="true">'+portrait('medal_book','')+'</span>':
    '<button type="button" class="cg-rosto" data-a="perfil" data-id="'+m.id+'" aria-label="Perfil de '+esc(a.nome)+'">'+avatarHtml(a,'cg-retrato')+'</button>'
  const acoes=[]
  if(chat.menu===m.id){
    if(socialTransporte.modo==='servidor'){
      acoes.push(['responder','Responder'])
      if(!a.eu)acoes.push(['perfil','Ver perfil'],['denunciar','Denunciar'],['bloquear','Bloquear'])
      if(socialTransporte.moderador()){acoes.push(['apagar','Apagar']);if(!a.eu)acoes.push(['calar1','Calar 1 h'],['calar24','Calar 24 h'])}
    }else if(a.personagem)acoes.push(['perfil','Ver perfil'])
  }
  return '<article class="'+classes+'" data-msg="'+m.id+'">'+rosto+'<div class="cg-corpo"><div class="cg-nome"><b'+casaNome(a)+'>'+esc(a.nome)+'</b>'+(a.sigla?'<em>['+esc(a.sigla)+']</em>':'')+tituloHtml(a.titulo,a.visual)+
    (a.personagem?'<i class="cg-selo">Personagem do jogo</i>':'')+'<time>'+chatHora(m.t)+'</time></div>'+
    (m.resposta?'<blockquote>'+(m.resposta.nome?'<b>'+esc(m.resposta.nome)+'</b> ':'')+esc(m.resposta.texto)+'</blockquote>':'')+
    (m.texto?'<p>'+chatTextoHtml(m.texto)+'</p>':'')+chatCartaoHtml(m.cartao,m.autor)+
    (acoes.length?'<div class="cg-acoes">'+acoes.map(([k,n])=>'<button type="button" data-a="'+k+'" data-id="'+m.id+'">'+n+'</button>').join('')+'</div>':'')+
    '</div>'+((socialTransporte.modo==='servidor'||a.personagem)?'<button type="button" class="cg-opcoes" data-a="menu" data-id="'+m.id+'" aria-expanded="'+(chat.menu===m.id)+'" aria-label="Opções da mensagem de '+esc(a.nome)+'"><i></i></button>':'')+'</article>'
}
const chatConta=c=>c>99?'99+':String(c)
function chatNaoLidas(aba){
  return (chat.resumo?.canais||[]).filter(c=>(aba==='privado'?c.canal.startsWith('privado:'):c.canal===aba)&&!c.silenciado).reduce((n,c)=>n+c.naoLidas,0)
}
function chatVisivel(){return chat.iniciado&&!!s&&!(socialTransporte.modo==='local'&&s.story?.tutorial==='ativo')}
function chatDesenharBarra(){
  const ver=chatVisivel()
  chatBarra.hidden=!ver
  chatBarra.classList.toggle('recolhida',chat.recolhido)
  document.body.classList.toggle('com-chat',ver&&!chat.recolhido)
  document.body.classList.toggle('chat-curto',ver&&chat.recolhido)
  if(!ver)return
  const canais=(chat.resumo?.canais||[]).filter(c=>c.ultima&&!c.silenciado).sort((a,b)=>b.ultima.t-a.ultima.t),u=canais[0]
  const total=CHAT_ABAS.reduce((n,[id])=>n+chatNaoLidas(id),0)
  const texto=chat.recolhido?'':u?'<i>'+esc(chatRotulo(u.canal))+'</i> <b>'+esc(u.ultima.autor.nome)+':</b> '+esc(u.ultima.texto||(u.ultima.cartao?.tipo==='reuniao'?'Convite para ataque conjunto':'Relatório compartilhado')):'Abrir o chat do reino'
  const alvo=chatBarra.querySelector('.cb-texto'),conta=chatBarra.querySelector('.cb-conta'),recolher=chatBarra.querySelector('.cb-recolher')
  if(alvo.innerHTML!==texto)alvo.innerHTML=texto
  conta.hidden=!total;conta.textContent=chatConta(total)
  chatBarra.querySelector('.cb-linha').setAttribute('aria-label','Abrir o chat'+(total?' · '+total+' não lidas':''))
  recolher.setAttribute('aria-label',chat.recolhido?'Mostrar a linha do chat':'Recolher a linha do chat')
  recolher.hidden=chat.recolhido
}
function chatAvisoTexto(canal){
  if(socialTransporte.modo==='local')return 'Sem conexão com outros jogadores: aqui falam o sistema e personagens do jogo.'
  if(chat.aba==='global')return 'Todos os governadores do reino.'
  if(chat.aba==='local')return 'Quem tem castelo em '+PROVINCIAS[provinciaDe(s.base)].nome+'.'
  if(chat.aba==='alianca')return s.region.clan>=0?'Só membros de '+allianceName(s,s.region.clan)+'.':''
  return canal?'Só vocês dois leem esta conversa.':''
}
function chatListaVazia(canal){
  if(chat.aba==='privado'&&!canal){
    if(socialTransporte.modo==='local')return '<div class="cg-vazio"><b>Sem outros jogadores conectados</b><span>Conversas privadas existem entre contas do mesmo reino.</span></div>'
    const l=(chat.resumo?.canais||[]).filter(c=>c.canal.startsWith('privado:')&&c.com)
    return (l.length?l.map(c=>'<button type="button" class="cg-conversa" data-a="conversa" data-c="'+esc(c.com.c)+'">'+avatarHtml(c.com,'cg-retrato')+'<span><b>'+esc(c.com.nome)+'</b><small>'+esc(c.ultima?.texto||'')+'</small></span>'+(c.naoLidas?'<i class="cg-conta">'+chatConta(c.naoLidas)+'</i>':'')+'</button>').join(''):'<div class="cg-vazio"><b>Nenhuma conversa</b><span>Abra o perfil de um governador e toque em Mensagem.</span></div>')+
      '<button type="button" class="cg-largo" data-a="contatos">Amigos e governadores</button>'
  }
  if(chat.aba==='alianca'&&s.region.clan<0)return '<div class="cg-vazio"><b>Sem aliança</b><span>Entre em uma para conversar aqui.</span><button type="button" class="cg-largo" data-a="aliancas">Ver alianças</button></div>'
  const e=chatEstado(canal)
  if(e.erro)return '<div class="cg-vazio"><b>'+esc(socialErros[e.erro]||socialErros.OFFLINE)+'</b></div>'
  return '<div class="cg-vazio"><b>Silêncio por aqui</b><span>'+(socialTransporte.modo==='local'?'Quando algo acontecer no reino, aparece aqui.':'Seja o primeiro a falar.')+'</span></div>'
}
// Preserva os nós e as imagens de mensagens intactas quando chega uma fala,
// muda uma foto ou a moderação remove uma mensagem do histórico.
function chatListaAtualizar(lista,canal,e,moderador){
  if(!e?.msgs.length||e.erro||(chat.aba==='alianca'&&s.region.clan<0)){
    lista.innerHTML=chatListaVazia(canal)
    return
  }
  const anteriores=new Map([...lista.children].map(el=>[el.dataset.msg,el]))
  const linhas=e.msgs.map(m=>{
    const a=m.autor, foto=fotosUrl.get((a.c||a.codigo)+':'+a.foto)
    const chave=JSON.stringify([canal,m,chat.menu===m.id,moderador,foto])
    const el=anteriores.get(String(m.id))
    if(el&&el.chaveChat===chave){anteriores.delete(String(m.id));return el}
    const modelo=document.createElement('template')
    modelo.innerHTML=chatMensagemHtml(m)
    const nova=modelo.content.firstElementChild
    nova.chaveChat=chave
    return nova
  })
  for(const el of anteriores.values())el.remove()
  for(let i=0;i<linhas.length;i++){
    const atual=lista.children[i]
    if(atual!==linhas[i])lista.insertBefore(linhas[i],atual||null)
  }
}
function chatDesenhar(){
  chatDesenharBarra()
  if(!chat.aberto)return
  const canal=chatCanal(),e=canal?chatEstado(canal):null,servidor=socialTransporte.modo==='servidor'
  const abas=CHAT_ABAS.map(([id,n])=>{const c=chatNaoLidas(id);return '<button type="button" role="tab" data-a="aba" data-c="'+id+'" aria-selected="'+(chat.aba===id)+'"'+(chat.aba===id?' class="ativa"':'')+'>'+n+(c?'<i class="cg-conta">'+chatConta(c)+'</i>':'')+'</button>'}).join('')
  if(cg('.cg-abas').innerHTML!==abas)cg('.cg-abas').innerHTML=abas
  const par=chat.aba==='privado'&&canal?(chat.resumo?.canais.find(c=>c.canal===canal)?.com||chat.parDados):null
  const sub=(par?'<button type="button" data-a="voltar" aria-label="Voltar às conversas">‹ Conversas</button><b>'+esc(par.nome)+'</b>':'')+
    (canal&&!(chat.aba==='alianca'&&s.region.clan<0)?'<button type="button" class="cg-mudo" data-a="mudo" aria-pressed="'+!!e.silenciado+'">'+(e.silenciado?'Avisos desligados':'Avisos ligados')+'</button>':'')+
    (servidor&&socialTransporte.moderador()?'<button type="button" data-a="moderacao">Moderação</button>':'')
  if(cg('.cg-sub').innerHTML!==sub)cg('.cg-sub').innerHTML=sub
  const aviso=chatAvisoTexto(canal);cg('.cg-aviso').textContent=aviso;cg('.cg-aviso').hidden=!aviso
  // A lista só é refeita quando muda, para não roubar o toque nem a rolagem.
  const assinatura=JSON.stringify([chat.aba,canal,chat.menu,e?.erro,e?.msgs.map(m=>[m.id,m.autor.nome,m.autor.sigla,casaNome(m.autor),m.autor.foto,m.autor.moldura,m.autor.retrato,m.resposta?.texto]),!canal&&chat.resumo?.canais,s.region.clan,servidor&&socialTransporte.moderador()])
  const lista=cg('.cg-lista')
  if(assinatura!==chat.assinatura){
    const fim=lista.scrollHeight-lista.scrollTop-lista.clientHeight<60||!chat.assinatura
    chatListaAtualizar(lista,canal,e,servidor&&socialTransporte.moderador())
    chat.assinatura=assinatura
    if(fim)lista.scrollTop=lista.scrollHeight
  }
  chatDesenharCompor(canal,e)
}
function chatDesenharCompor(canal,e){
  const form=cg('.cg-compor'),fechado=cg('.cg-fechado')
  let motivo=''
  if(!canal||chat.aba==='alianca'&&s.region.clan<0)motivo='nada'
  else if(socialTransporte.modo==='local')motivo='<span>Não há outros jogadores conectados. Nada é enviado.</span>'
  else if(e.naoPode==='IDADE')motivo='<span>'+socialErros.IDADE+'</span>'+(s.perfil?'<button type="button" data-a="idade">Informar faixa de idade</button>':'')
  else if(e.naoPode)motivo='<span>'+esc(socialErros[e.naoPode]||socialErros.OFFLINE)+'</span>'
  form.hidden=!!motivo
  fechado.hidden=!motivo||motivo==='nada'
  if(motivo&&motivo!=='nada'&&fechado.innerHTML!==motivo)fechado.innerHTML=motivo
  let anexo=''
  if(!motivo){
    if(chat.resposta)anexo+='<div class="cg-fita"><span>Respondendo <b>'+esc(chat.resposta.nome)+'</b>: '+esc(chat.resposta.texto.slice(0,60))+'</span><button type="button" data-a="semResposta" aria-label="Cancelar resposta">×</button></div>'
    if(chat.cartao)anexo+='<div class="cg-fita"><span>Anexo: <b>'+esc(chat.cartao.nome)+'</b></span><button type="button" data-a="semCartao" aria-label="Retirar anexo">×</button></div>'
    if(chat.anexando){
      const relatos=s.mail.filter(m=>Array.isArray(m.p)&&m.title).slice(0,5)
      anexo+='<div class="cg-anexos"><button type="button" data-a="minhaCidade">Minha cidade ('+s.base.join(', ')+')</button>'+
        '<button type="button" data-a="anexoPerfil">Meu perfil</button>'+(chat.aba==='alianca'&&rallyOf(s)?'<button type="button" data-a="anexoReuniao">Convite para o ataque conjunto</button>':'')+
        relatos.map((m,i)=>'<button type="button" data-a="anexoRelatorio" data-id="'+i+'">Relatório: '+esc(m.title)+' · ('+m.p.join(', ')+')</button>').join('')+'</div>'
    }
  }
  if(cg('.cg-anexo').innerHTML!==anexo)cg('.cg-anexo').innerHTML=anexo
}

// ---------- ações ----------
function chatAbrir(aba,par,dados){
  if(!chatVisivel())return
  closeAll();if(typeof closeRing==='function')closeRing()
  if(aba){chat.aba=aba;chat.par=par||null;chat.parDados=dados||null}
  chat.aberto=true;chat.assinatura='';chat.menu=null;chat.anexando=false
  chatGaveta.hidden=false;document.body.classList.add('chat-aberto')
  tocar('abrir');chatDesenhar();chatAtualizar()
}
// Abre o chat com algo pronto para enviar. Numa aba sem conversa aberta não há onde escrever: vai para o canal do reino.
function chatCompartilhar({texto='',cartao=null}){
  if(!chatVisivel())return toast('O chat aparece quando houver outros jogadores conectados.')
  const cabe=chat.aba==='privado'?chat.par:chat.aba==='alianca'?s.region.clan>=0:true
  closeAll();if(cabe)chatAbrir();else chatAbrir('global')
  if(cartao){chat.cartao=cartao;chatDesenhar()}
  const a=cg('textarea');if(texto&&a){a.value=texto;a.dispatchEvent(new Event('input',{bubbles:true}));a.focus()}
}
function chatFechar(){
  if(!chat.aberto)return
  chat.aberto=false;chatGaveta.hidden=true;document.body.classList.remove('chat-aberto')
  cg('textarea').blur();tocar('fechar');chatDesenhar()
}
function chatTrocar(aba,par){chat.aba=aba;chat.par=par||null;chat.menu=chat.resposta=null;if(chat.cartao?.ref?.tipo!=='perfil')chat.cartao=null;chat.anexando=false;chat.assinatura='';chatDesenhar();chatAtualizar()}
// Coordenada ou cartão: fecha a gaveta e leva o mapa até lá.
function chatIr(x,y){const p=[x,y];if(!inRealm(p))return;chatFechar();closeAll();center(p)}
function chatReuniao(x,y){
  chatFechar()
  if(s.levels[SALAO]>0)return buildingUI(SALAO)
  toast('Construa o Salão de Guerra para entrar na reunião.');center([x,y])
}
async function chatEnviar(){
  const area=cg('textarea'),texto=area.value.trim(),canal=chatCanal()
  if(!canal||!texto&&!chat.cartao)return
  const pedido={texto,resposta:chat.resposta?.id??null,cartao:chat.cartao?.ref??null},assinatura=JSON.stringify([canal,pedido])
  // O mesmo envio repetido depois de uma queda usa o mesmo identificador: o servidor não duplica.
  if(chat.pendente?.assinatura!==assinatura)chat.pendente={assinatura,cid:newCommandId()}
  if(chat.enviando)return
  chat.enviando=true
  try{
    const r=await socialTransporte.enviar(canal,{...pedido,cid:chat.pendente.cid})
    if(r.error){if(r.error!=='OFFLINE')chat.pendente=null;toast(socialErro(r))}
    else{area.value='';chat.resposta=chat.cartao=chat.pendente=null;chat.anexando=false;tocar('confirma');cg('.cg-lista').scrollTop=1e6;chat.assinatura=''}
  }catch{toast(socialErros.OFFLINE)}
  finally{chat.enviando=false}
  chatAtualizar()
}
const chatAcoes={
  abrir:()=>chatAbrir(),
  fechar:chatFechar,
  recolher:()=>{chat.recolhido=true;localStorage.chatRecolhido='1';chatDesenharBarra()},
  aba:b=>chatTrocar(b.dataset.c),
  voltar:()=>chatTrocar('privado'),
  conversa:b=>chatTrocar('privado','privado:'+b.dataset.c),
  contatos:()=>{chatFechar();contatosUI()},
  aliancas:()=>{chatFechar();alliance()},
  idade:()=>{chatFechar();idadeUI()},
  moderacao:()=>{chatFechar();moderacaoUI()},
  mudo:async()=>{const c=chatCanal(),e=chatEstado(c);e.silenciado=!e.silenciado;await socialTransporte.silenciar(c,e.silenciado);chatAtualizar()},
  ir:b=>chatIr(+b.dataset.x,+b.dataset.y),
  reuniao:b=>chatReuniao(+b.dataset.x,+b.dataset.y),
  menu:(b,m)=>{chat.menu=chat.menu===m.id?null:m.id;chatDesenhar()},
  perfil:(b,m)=>{chatFechar();socialPerfilUI(m.autor.c?{c:m.autor.c}:{i:m.autor.pos})},
  responder:(b,m)=>{chat.resposta={id:m.id,nome:m.autor.nome,texto:m.texto||'Anexo'};chat.menu=null;chatDesenhar();cg('textarea').focus()},
  denunciar:(b,m)=>{const canal=chatCanal();chatFechar();denunciarUI(m.autor.c,m.autor.nome,{canal,id:m.id})},
  bloquear:async(b,m)=>{if(await socialBloquear(m.autor.c,m.autor.nome)){chat.canais={};chat.menu=null;chat.assinatura='';chatAtualizar()}},
  apagar:(b,m)=>chatModerar({op:'apagar',chave:chatEstado(chatCanal()).chave,id:m.id},'Mensagem apagada'),
  calar1:(b,m)=>chatModerar({op:'silenciar',c:m.autor.c,horas:1},'Conta silenciada por 1 hora'),
  calar24:(b,m)=>chatModerar({op:'silenciar',c:m.autor.c,horas:24},'Conta silenciada por 24 horas'),
  anexar:()=>{chat.anexando=!chat.anexando;chatDesenhar()},
  minhaCidade:()=>{const a=cg('textarea');a.value=(a.value+' ('+s.base.join(', ')+')').trim().slice(0,RULES.social.chat.max);chat.anexando=false;chatDesenhar()},
  anexoPerfil:()=>{chat.cartao={nome:'seu perfil',ref:{tipo:'perfil'}};chat.anexando=false;chatDesenhar()},
  perfilCartao:b=>{chatFechar();socialPerfilUI({c:b.dataset.c})},
  anexoReuniao:()=>{chat.cartao={nome:'convite de ataque conjunto',ref:{tipo:'reuniao'}};chat.anexando=false;chatDesenhar()},
  anexoRelatorio:b=>{const m=s.mail.filter(m=>Array.isArray(m.p)&&m.title).slice(0,5)[+b.dataset.id];if(m){chat.cartao={nome:'relatório '+m.title,ref:{tipo:'relatorio',id:m.id,t:m.t,titulo:m.title}};chat.anexando=false;chatDesenhar()}},
  semResposta:()=>{chat.resposta=null;chatDesenhar()},
  semCartao:()=>{chat.cartao=null;chatDesenhar()},
}
async function chatModerar(d,aviso){
  const r=await socialTransporte.moderar(d)
  if(r.error)return toast(socialErro(r))
  toast(aviso);chat.menu=null;chat.assinatura='';chatAtualizar()
}
function chatClique(e){
  const b=e.target.closest('[data-a]')
  if(!b)return
  const m=b.dataset.id!==undefined&&chatCanal()?chatEstado(chatCanal()).msgs.find(x=>x.id===+b.dataset.id):null
  chatAcoes[b.dataset.a]?.(b,m)
}
chatBarra.addEventListener('click',e=>{
  if(chat.recolhido&&e.target.closest('.cb-linha')){chat.recolhido=false;localStorage.chatRecolhido='0';chatDesenharBarra();return}
  chatClique(e)
})
chatGaveta.addEventListener('click',chatClique)
cg('.cg-compor').addEventListener('submit',e=>{e.preventDefault();chatEnviar()})
// Aguarda o recolhimento do teclado. Um novo foco cancela a retomada pendente.
let chatRetomar=0
cg('textarea').addEventListener('focus',()=>{
  clearTimeout(chatRetomar)
  if(matchMedia('(pointer: coarse)').matches||window.Android)cenaTeclado(true)
})
cg('textarea').addEventListener('blur',()=>{
  clearTimeout(chatRetomar)
  if(cenaDigitando)chatRetomar=setTimeout(()=>cenaTeclado(false),250)
})
cg('textarea').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();chatEnviar()}})
// Voltar do Android e Esc fecham a gaveta antes de qualquer outra coisa.
const chatVoltarAntes=window.backGame
window.backGame=()=>{if(chat.aberto&&!panel){chatFechar();return true}return chatVoltarAntes()}
// A linha fica logo acima da barra inferior, qualquer que seja a altura dela.
const chatMedir=()=>{const r=document.querySelector('footer').getBoundingClientRect();if(r.height)document.documentElement.style.setProperty('--rodape',Math.round(innerHeight-r.top)+'px')}
new ResizeObserver(chatMedir).observe(document.querySelector('footer'))
addEventListener('resize',chatMedir)
gateway.assinarEventos(()=>{
  if(!chat.iniciado){chat.iniciado=true;chatMedir();setTimeout(chatAtualizar,0);return}
  if(chatBarra.hidden===chatVisivel()){chatDesenhar();chatAtualizar()}
})
if(socialTransporte.modo==='servidor')gateway.aoSocial=chatAgendar
// Com a conexão viva o servidor avisa cada novidade: perguntar de tempo em tempo é só garantia. Sem ela, volta a perguntar sempre.
setInterval(()=>{if(!document.hidden&&!window.introAtiva&&!(gateway.avisado?.()&&performance.now()-chat.feito<60000))chatAtualizar()},socialTransporte.modo==='servidor'?4000:6000)

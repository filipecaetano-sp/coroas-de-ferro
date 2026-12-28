// Entrada do jogo: conta do reino online, escolha entre o reino e a campanha deste aparelho, avisos de conexão e painel da conta.
// Regras de sessão e rede ficam em online.js. O login do Google abre sempre no navegador do sistema, nunca dentro do jogo.
const entradaErros={
  SEM_REDE:'Sem resposta. Confira a internet e tente de novo.',SEM_REINO:'O reino online ainda não foi aberto. A campanha deste aparelho continua disponível.',
  SEM_SESSAO:'Sua sessão terminou. Entre de novo para voltar à sua cidade.',BANIDA:'Esta conta está suspensa.',ATUALIZE:'Há uma versão nova do jogo. Atualize para entrar no reino.',
  REINO_CHEIO:'O reino está cheio. Tente mais tarde.',CONTA:'Confirme seu e-mail antes de entrar no reino.',AGUARDE:'Muitos pedidos seguidos. Espere um instante.',
  invalid_credentials:'E-mail ou senha não conferem.',email_not_confirmed:'Falta confirmar o e-mail. Digite o código que enviamos.',weak_password:'Senha fraca. Use 12 caracteres ou mais, com letras e números.',
  user_already_exists:'Já existe uma conta com este e-mail. Entre ou recupere a senha.',email_exists:'Já existe uma conta com este e-mail. Entre ou recupere a senha.',
  over_email_send_rate_limit:'O envio de e-mails atingiu o limite. Espere uma hora ou entre com o Google.',over_request_rate_limit:'Muitas tentativas. Espere alguns minutos.',
  email_address_not_authorized:'O cadastro por e-mail ainda não está liberado. Entre com o Google.',email_address_invalid:'Este e-mail não é aceito.',validation_failed:'Confira o e-mail e a senha.',
  otp_expired:'Código errado ou vencido. Peça outro.',same_password:'A senha nova precisa ser diferente da anterior.',signup_disabled:'O cadastro está fechado no momento.',
  provider_disabled:'Esta forma de entrar está desligada no momento.',email_provider_disabled:'O cadastro por e-mail está desligado. Entre com o Google.',user_banned:'Esta conta está suspensa.',
  access_denied:'Você cancelou a entrada.',pedido_vencido:'O pedido de entrada venceu. Comece de novo.',flow_state_expired:'O pedido de entrada venceu. Comece de novo.',flow_state_not_found:'O pedido de entrada venceu. Comece de novo.',
  bad_code_verifier:'Este pedido foi feito em outro aparelho. Comece de novo neste.',retorno:'O endereço de retorno não é válido. Comece de novo.',ENTRE_DE_NOVO:'Por segurança, saia, entre de novo e repita a exclusão em até dez minutos.',
}
const entradaErro=e=>entradaErros[e?.codigo]||'Não foi possível concluir. Tente novamente.'
const entradaG='<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M47 24.6c0-1.6-.2-3.1-.4-4.6H24v9h12.9c-.6 3-2.2 5.5-4.8 7.2l7.7 6c4.5-4.2 7.2-10.3 7.2-17.6z"/><path fill="#FBBC05" d="M10.5 28.6A14.5 14.5 0 0 1 9.8 24c0-1.6.3-3.1.8-4.6l-8-6.2A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-8 6.2C6.5 42.6 14.6 48 24 48z"/></svg>'
let entrada=null
// Enquanto a pessoa escolhe por onde entrar, a partida não abre.
let entradaSolta
const entradaPronta=new Promise(r=>{entradaSolta=r})

function entradaAbrir(tela,aviso=''){
  if(!entrada){
    const el=document.createElement('div');el.id='entrada';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Entrada do reino')
    el.innerHTML='<div class="en-fundo"></div><div class="en-marca"><div class="brasao" aria-hidden="true"></div><strong>Coroas de Ferro</strong><em>A coroa fragmentada</em></div><section class="en-quadro"></section>'
    document.body.append(el);entrada={el,email:'',ocupada:false}
    el.addEventListener('submit',e=>{e.preventDefault();const f=entrada.envia;f&&entradaFazer(()=>f(new FormData(e.target)))})
    el.addEventListener('click',e=>{const b=e.target.closest('[data-en]');if(b&&!entrada.ocupada)entradaAcoes[b.dataset.en]?.(b)})
  }
  tela()
  if(aviso)entradaAviso(aviso)
}
function entradaFechar(){entrada?.el.remove();entrada=null}
function entradaTela(titulo,html,envia=null){
  entrada.envia=envia
  entrada.el.querySelector('.en-quadro').innerHTML='<h1 tabindex="-1">'+esc(titulo)+'</h1><p class="en-aviso" role="alert" hidden></p>'+html
  entrada.el.querySelector('h1').focus({preventScroll:true})
}
function entradaAviso(texto,bom=false){const p=entrada?.el.querySelector('.en-aviso');if(!p)return;p.textContent=texto;p.hidden=!texto;p.classList.toggle('bom',bom)}
// Uma ação por vez: toque repetido não manda dois pedidos.
async function entradaFazer(f){
  if(!entrada||entrada.ocupada)return
  entrada.ocupada=true;entrada.el.classList.add('ocupada');entradaAviso('')
  try{await f()}catch(e){if(!e.codigo)console.error('Entrada',e);if(entrada)entradaAviso(entradaErro(e))}
  finally{if(entrada){entrada.ocupada=false;entrada.el.classList.remove('ocupada')}}
}
const entradaCampo=(nome,rotulo,atributos)=>'<label class="en-campo"><span>'+rotulo+'</span><input name="'+nome+'" '+atributos+'></label>'
const entradaEmail=()=>entradaCampo('email','E-mail','type="email" inputmode="email" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="254" required value="'+esc(entrada.email)+'"')
const entradaSenha=(nome,rotulo,nova)=>entradaCampo(nome,rotulo,'type="password" autocomplete="'+(nova?'new-password" minlength="12"':'current-password"')+' maxlength="72" required')
const entradaVoltar='<button type="button" class="en-fio" data-en="inicio">Voltar</button>'

function entradaInicio(){
  entradaTela('Entrar no reino',
    '<p>Um mundo só, com governantes de verdade, que continua enquanto você descansa.</p>'+
    '<button type="button" class="en-google" data-en="google">'+entradaG+'<span>Continuar com o Google</span></button>'+
    '<button type="button" class="en-ouro" data-en="email">Entrar com e-mail</button>'+
    '<button type="button" class="en-fio" data-en="criar">Criar conta com e-mail</button>'+
    '<div class="en-ou"><span>ou</span></div>'+
    '<button type="button" class="en-ferro" data-en="campanha"><b>Campanha neste aparelho</b><small>Sem internet. O progresso é separado e não passa para o reino.</small></button>')
}
function entradaPorEmail(){
  entradaTela('Entrar com e-mail','<form>'+entradaEmail()+entradaSenha('senha','Senha',false)+'<button class="en-ouro">Entrar</button></form><div class="en-linha"><button type="button" class="en-fio" data-en="esqueci">Esqueci a senha</button>'+entradaVoltar+'</div>',async d=>{
    entrada.email=String(d.get('email')).trim()
    try{await onlineSessao.entrar(entrada.email,d.get('senha'))}
    catch(e){if(e.codigo==='email_not_confirmed'){entradaCodigo('signup');entradaAviso(entradaErro(e));return}throw e}
    await entradaReinos()
  })
}
function entradaCriar(){
  entradaTela('Criar conta','<form>'+entradaEmail()+entradaSenha('senha','Senha (12 caracteres ou mais)',true)+entradaSenha('outra','Repita a senha',true)+'<button class="en-ouro">Criar conta</button></form>'+entradaVoltar,async d=>{
    entrada.email=String(d.get('email')).trim()
    const senha=String(d.get('senha'))
    if(senha!==d.get('outra'))return entradaAviso('As duas senhas são diferentes.')
    if(senha.length<12)throw onlineErro('weak_password')
    if(await onlineSessao.criar(entrada.email,senha))await entradaReinos()
    else entradaCodigo('signup')
  })
}
// O código funciona em qualquer aparelho; o endereço do e-mail só no que pediu.
function entradaCodigo(tipo){
  entradaTela(tipo==='signup'?'Confirme seu e-mail':'Recuperar a senha','<p>Se o endereço <b>'+esc(entrada.email)+'</b> puder receber, enviamos um código de 8 números. Ele vale por dez minutos. Veja também a caixa de spam.</p><form>'+
    entradaCampo('codigo','Código','inputmode="numeric" autocomplete="one-time-code" pattern="[0-9 ]{6,12}" maxlength="12" required')+'<button class="en-ouro">Confirmar</button></form><div class="en-linha"><button type="button" class="en-fio" data-en="reenviar">Enviar de novo</button>'+entradaVoltar+'</div>',async d=>{
    await onlineSessao.codigo(tipo,entrada.email,d.get('codigo'))
    if(tipo==='recovery')entradaNovaSenha()
    else await entradaReinos()
  })
  entrada.codigo=tipo;entrada.enviadoEm=Date.now()
}
function entradaEsqueci(){
  entradaTela('Recuperar a senha','<p>Enviaremos um código para o e-mail da sua conta.</p><form>'+entradaEmail()+'<button class="en-ouro">Enviar código</button></form>'+entradaVoltar,async d=>{
    entrada.email=String(d.get('email')).trim();await onlineSessao.recuperar(entrada.email);entradaCodigo('recovery')
  })
}
function entradaNovaSenha(){
  entradaTela('Nova senha','<form>'+entradaSenha('senha','Senha nova (12 caracteres ou mais)',true)+entradaSenha('outra','Repita a senha',true)+'<button class="en-ouro">Guardar senha</button></form>',async d=>{
    if(d.get('senha')!==d.get('outra'))return entradaAviso('As duas senhas são diferentes.')
    await onlineSessao.novaSenha(String(d.get('senha')));await entradaReinos()
  })
}
// Com um reino aberto só, a pessoa entra direto.
async function entradaReinos(){
  entradaTela('Procurando o reino','<p>Consultando os registros da coroa.</p>')
  let lista
  try{lista=await onlineSessao.reinos();if(!lista.length)throw onlineErro('SEM_REINO')}
  catch(e){
    entradaTela('Reino indisponível','<button type="button" class="en-ouro" data-en="reinos">Tentar de novo</button><button type="button" class="en-ferro" data-en="campanha"><b>Campanha neste aparelho</b><small>Sem internet. O progresso é separado e não passa para o reino.</small></button><button type="button" class="en-fio" data-en="sair">Sair da conta</button>')
    return entradaAviso(entradaErro(e))
  }
  entrada.reinos=lista
  if(lista.length===1&&lista[0].estado==='aberto'&&!lista[0].teste)return entradaIr(lista[0])
  entradaTela('Escolha o reino',lista.map((r,i)=>'<button type="button" class="en-ferro" data-en="ir" data-i="'+i+'" '+(r.estado==='aberto'?'':'disabled')+'><b>'+esc(r.nome)+'</b><small>'+(r.estado!=='aberto'?'Fechado no momento':r.teste?'Reino de ensaio: o progresso pode ser apagado':'Temporada oficial')+'</small></button>').join('')+
    '<button type="button" class="en-ferro" data-en="campanha"><b>Campanha neste aparelho</b><small>Progresso separado, sem internet.</small></button><button type="button" class="en-fio" data-en="sair">Sair da conta</button>')
}
function entradaIr(r){
  if(r.versao>ONLINE.versao)return entradaAviso(entradaErros.ATUALIZE)
  try{localStorage.coroasReino=JSON.stringify({id:r.id,nome:r.nome,url:r.url,teste:r.teste})}catch{}
  onlineModo.gravar('online');location.reload()
}
// Vai ao Google pelo navegador do sistema. A volta chega em entradaRetorno().
async function entradaGoogle(){
  const url=await onlineSessao.google(),p=onlinePonte()
  if(!p){location.assign(url);return}
  if(!p.abrirEntrada(url))return entradaAviso('Nenhum navegador encontrado neste aparelho.')
  entradaTela('Continue no navegador','<p>Escolha sua conta do Google na janela que se abriu. O jogo volta sozinho quando terminar.</p><button type="button" class="en-ouro" data-en="google">Abrir de novo</button>'+entradaVoltar)
}
const entradaAcoes={
  inicio:entradaInicio,email:entradaPorEmail,criar:entradaCriar,esqueci:entradaEsqueci,google:()=>entradaFazer(entradaGoogle),reinos:()=>entradaFazer(entradaReinos),
  ir:b=>entradaIr(entrada.reinos[+b.dataset.i]),
  sair:()=>entradaFazer(async()=>{await onlineSessao.sair();entradaInicio()}),
  reenviar:()=>entradaFazer(async()=>{
    const falta=60-Math.floor((Date.now()-entrada.enviadoEm)/1000)
    if(falta>0)return entradaAviso('Espere '+falta+' segundos para pedir outro código.')
    await (entrada.codigo==='signup'?onlineSessao.reenviar:onlineSessao.recuperar)(entrada.email);entrada.enviadoEm=Date.now();entradaAviso('Código enviado.',true)
  }),
  campanha(){onlineModo.gravar('campanha');if(onlineAtivo)return location.reload();entradaFechar();entradaSolta()},
  tentar(){gateway.tentarAgora();entradaFechar()},
  recarregar:()=>location.reload(),
}
// O Android avisa que o navegador voltou; o endereço fica com ele até ser pedido, uma única vez.
async function entradaRetorno(){
  const p=onlinePonte(),endereco=p?p.retornoEntrada():/[?&#](code|error|error_code)=/.test(location.search+location.hash)?location.href:''
  if(!endereco)return false
  if(!p)history.replaceState(null,'',location.pathname+(new URLSearchParams(location.search).has('entrada')?'?entrada':''))
  entradaAbrir(()=>entradaTela('Abrindo os portões','<p>Conferindo sua conta.</p>'))
  await entradaFazer(async()=>{
    let tipo
    try{tipo=await onlineSessao.retorno(endereco)}catch(e){onlineSessao.atual()?await entradaReinos():entradaInicio();throw e}
    if(tipo==='recuperar')entradaNovaSenha();else await entradaReinos()
  })
  return true
}

// ---------- conexão durante o jogo ----------
function entradaSituacao(codigo,e){
  if(codigo==='ligado')return entradaFechar()
  if(entrada?.situacao===codigo)return
  if(codigo==='SEM_SESSAO')return entradaAbrir(()=>{entradaInicio();entrada.situacao=codigo},entradaErros.SEM_SESSAO)
  entradaAbrir(()=>{
    entradaTela({BANIDA:'Conta suspensa',ATUALIZE:'Versão antiga',REINO_CHEIO:'Reino cheio',CONTA:'Conta por confirmar',ACORDANDO:'O reino está despertando'}[codigo]||'Sem contato com o reino',
      (codigo==='ACORDANDO'?'<p>Sem jogadores, o reino descansa. Ele volta em cerca de um minuto, com obras e marchas em dia. O jogo entra sozinho.</p>':codigo==='SEM_REDE'?'<p>Sua cidade continua no servidor. O jogo tenta de novo sozinho.</p>':codigo==='BANIDA'&&e?.ate?'<p>Até '+esc(new Date(e.ate).toLocaleString('pt-BR'))+'.</p>':'')+
      '<button type="button" class="en-ouro" data-en="recarregar">Tentar agora</button><button type="button" class="en-ferro" data-en="campanha"><b>Campanha neste aparelho</b><small>Progresso separado, sem internet.</small></button><button type="button" class="en-fio" data-en="sair">Sair da conta</button>')
    entrada.situacao=codigo
  },codigo==='SEM_REDE'||codigo==='ACORDANDO'?'':entradaErros[codigo])
}

// ---------- conta, nos Ajustes ----------
function contaAjustes(){
  const c=gateway.sessao.atual()||{}
  return '<div class="settings-group"><h3>Conta</h3><p class="nota-ajuste">'+esc(c.email||'')+' · '+(c.via==='google'?'Google':'e-mail e senha')+'<br>'+esc(gateway.reino.nome)+(gateway.reino.teste?' · reino de ensaio':'')+'</p>'+
    (gateway.adminAllowed()?btn('Moderação do chat e denúncias','moderacaoUI()'):'')+btn('Restaurar câmera','cams=defaultCamera();saveCam();closeAll()')+
    btn('Ir para a campanha deste aparelho','contaCampanha()')+btn('Sair da conta','contaSair()')+btn('Excluir a conta','contaExcluir()','destructive')+'</div>'
}
async function contaCampanha(){if(await perguntar({titulo:'Abrir a campanha deste aparelho?',texto:'Sua cidade continua no reino e sua conta segue conectada.',ok:'Abrir'}))entradaAcoes.campanha()}
async function contaSair(){
  if(!await perguntar({titulo:'Sair da conta?',texto:'Sua cidade continua no reino. Entre de novo para voltar a ela, neste ou em outro aparelho.',ok:'Sair'}))return
  await gateway.sair();onlineModo.gravar('');location.reload()
}
function contaExcluir(){
  show(()=>['Excluir a conta','<p><b>Não há como desfazer.</b> Sua cidade, tropas, itens, mensagens, foto e identidade de acesso são apagados do servidor. A campanha deste aparelho não é tocada.</p>'+
    '<label class="en-campo"><span>Para confirmar, escreva EXCLUIR</span><input id="contaPalavra" data-rascunho autocomplete="off" autocapitalize="characters" maxlength="10"></label>'+btn('Excluir para sempre','contaExcluirJa(this)','destructive')+btn('Voltar','prev()')])
}
async function contaExcluirJa(botao){
  const palavra=document.querySelector('#contaPalavra').value.trim().toUpperCase()
  if(palavra!=='EXCLUIR')return toast('Escreva EXCLUIR para confirmar.')
  botao.disabled=true
  try{await gateway.excluir(palavra);onlineModo.gravar('');location.reload()}
  catch(e){botao.disabled=false;toast(entradaErro(e))}
}

// ---------- começo ----------
entradaPronta.then(poll)
if(!onlineDisponivel)entradaSolta()
else{
  if(gateway.online)gateway.aoSituacao=entradaSituacao
  // Um retorno do navegador tem prioridade; sem ele, quem já escolheu entra direto no que escolheu.
  entradaRetorno().then(veio=>{
    if(veio)return
    if(onlineAtivo||onlineModo.ler()==='campanha')return entradaSolta()
    entradaAbrir(()=>onlineSessao.atual()?entradaFazer(entradaReinos):entradaInicio())
  })
}

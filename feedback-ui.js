// Relatos ao desenvolvimento, convite de Sir Aldric, contador de pessoas no reino, avisos e advertências. Só existe no reino online.
// O que aparece é decidido pelo servidor (AJUSTES); aqui se mostra, se guarda o rascunho e se envia.
const reino={bits:0,avisos:[],meu:null,pedindo:false,conviteEm:0}
const reinoLigado=id=>!!gateway.online&&ajusteLigado(reino.bits,id)
const reinoChave=nome=>nome+contaMarca
const guardado=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage[reinoChave(k)]||'null');if(v===null)delete localStorage[reinoChave(k)];else localStorage[reinoChave(k)]=JSON.stringify(v);return true}catch{return v===undefined?null:false}}

// ---------- indicadores da tela principal ----------
// Verde com o número certo; cinza com um traço quando não há como saber. Zero e desconhecido nunca se parecem.
function hudPessoas(){
  if(!reinoLigado('presenca'))return ''
  const n=gateway.pessoas();if(n===null)return ''
  const nome=n===undefined?'Pessoas no reino: sem informação agora':n===1?'1 pessoa no reino agora':n.toLocaleString('pt-BR')+' pessoas no reino agora'
  return '<button type="button" class="hud-pessoas'+(n===undefined?' sem':'')+'" aria-label="'+nome+'" data-hint="'+nome+'" onclick="toast(\''+nome+'\')"><i aria-hidden="true"></i><b>'+(n===undefined?'—':n.toLocaleString('pt-BR'))+'</b></button>'
}
const hudFeedback=()=>reinoLigado('feedback')?iconControl('Feedback','medal_relato','feedbackUI()',navCount(reino.meu?.respostas||0,true),'feedback-medal'):''
const hudReinoChave=()=>gateway.online?reino.bits+'.'+gateway.pessoas()+'.'+(reino.meu?.respostas||0):''
function reinoRecebe(d){
  if(d.central)Object.assign(reino,{bits:d.central.ajustes,avisos:d.central.avisos||[]})
  if(d.meu||d.central&&!reino.meu)reinoBuscar(d.meu?0:1500+Math.random()*2000)
  if(s&&!cenaParada){hud();avisoFaixa()}
  if('online' in d)centralPessoas()
}
// O que é só desta conta: respostas por ler, convite, pesquisa e advertências. Uma consulta por entrada e uma a cada novidade.
function reinoBuscar(espera=0){
  if(reino.pedindo)return
  reino.pedindo=true
  setTimeout(async()=>{
    const d=await gateway.pedir('/central?so='+encodeURIComponent(aparelhoSistema));reino.pedindo=false
    if(d.error)return
    Object.assign(reino,{bits:d.ajustes,avisos:d.avisos||[],meu:d.meu})
    if(s){hud();avisoFaixa()}
    if(d.meu?.advertencias?.length)advertenciaMostrar(d.meu.advertencias[0])
  },espera)
}

// ---------- recado em folha ----------
function recado({titulo,corpo,ok,outro='',rotulo=titulo,css=''}){
  return new Promise(res=>{
    const el=document.createElement('div');el.className='sobretela recado '+css;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',rotulo)
    el.innerHTML='<div class="quadro"><h2>'+esc(titulo)+'</h2><div class="rolagem">'+corpo+'</div><button type="button" class="go" data-sim>'+esc(ok)+'</button>'+(outro?'<button type="button" class="rc-nao" data-nao>'+esc(outro)+'</button>':'')+'</div>'
    const fecha=v=>{if(!el.isConnected)return;el.remove();res(v)}
    el.aoVoltar=()=>fecha(false);el.querySelector('[data-sim]').onclick=()=>fecha(true);const n=el.querySelector('[data-nao]');if(n)n.onclick=()=>fecha(false)
    document.body.appendChild(el);el.querySelector('[data-sim]').focus({preventScroll:true})
  })
}
const reinoLivre=()=>!!s&&!panel&&!document.hidden&&!window.introAtiva&&!placement&&!sending&&!document.querySelector('.sobretela,#loading,#registro,#entrada,#expansao,#cartaoMapa:not([hidden])')
async function advertenciaMostrar(a){
  if(reino.advertindo)return
  reino.advertindo=true
  while(!reinoLivre())await new Promise(r=>setTimeout(r,1500))
  await recado({titulo:'Advertência da administração',corpo:'<p>'+esc(a.motivo)+'</p><small>'+dataHora(a.em)+' · Seu reino e seus recursos não foram alterados.</small>',ok:'Entendi'})
  const r=await gateway.pedir('/advertencia',{corpo:{id:a.id}});reino.advertindo=false
  if(!r.error)reinoBuscar()
}

// ---------- convite ----------
// Uma única vez por conta: o servidor guarda que já foi feito, então trocar de aparelho não repete.
function conviteTick(){
  if(!reinoLigado('convite')||!reinoLigado('feedback')||!reino.meu||reino.meu.convidado||s?.story?.tutorial!=='concluido'||!s.story.premio||!reinoLivre()){reino.conviteEm=0;return}
  if(!reino.conviteEm){reino.conviteEm=performance.now();return}
  if(performance.now()-reino.conviteEm<12000)return
  reino.meu.convidado=true;convidar()
}
async function convidar(){
  const r=await gateway.pedir('/convite',{corpo:{}})
  if(r.error){if(reino.meu)reino.meu.convidado=r.error!=='OFFLINE';return}
  if(!r.primeira||!reinoLivre())return
  const quer=await recado({titulo:'Um pedido de Sir Aldric',rotulo:'Convite para colaborar',corpo:'<div class="aj-fala">'+aldricImg('satisfeita')+'<div><b>'+esc(STORY.conselheiro.nome)+'</b><p>'+esc(tratar(s,'{nome}, o reino já anda com as próprias pernas, mas ainda está sendo construído.'))+' Se algo falhar, incomodar ou puder ser melhor, conte. Cada relato é lido por quem faz o jogo.</p></div></div><small>A medalha da pena, na coluna da esquerda, fica à disposição na cidade e no mapa.</small>',ok:'Contar o que achei',outro:'Agora não'})
  if(quer)feedbackUI()
}

// ---------- avisos ----------
const avisosMeus=()=>reinoLigado('avisos')?reino.avisos.filter(a=>a.ate>Date.now()&&(!a.versao||ONLINE.versao<a.versao)):[]
const avisosLidos=()=>guardado('coroasAvisos')||[]
const avisosFechados=new Set()
// Uma faixa por vez, só com a cidade ou o mapa à vista. Fechada, não volta; atualização obrigatória volta na próxima abertura.
function avisoFaixa(){
  const a=avisosMeus().find(a=>!avisosFechados.has(a.id)&&!avisosLidos().includes(a.id)),el=document.querySelector('#avisoReino')
  if(!a||window.introAtiva){el?.remove();return}
  if(el?.dataset.id===String(a.id))return
  el?.remove()
  const n=document.createElement('div');n.id='avisoReino';n.dataset.id=a.id;n.setAttribute('role','status');n.className='av-'+a.tipo
  n.innerHTML='<button type="button" class="av-ler" onclick="avisosUI('+a.id+')">'+portrait('medal_trombeta','')+'<span><small>'+esc(AVISO_TIPOS[a.tipo]||'Aviso')+'</small><b>'+esc(a.titulo)+'</b></span></button><button type="button" class="av-fecha" aria-label="Dispensar aviso" onclick="avisoFecha('+a.id+')">×</button>'
  document.body.appendChild(n)
}
function avisoFecha(id){
  avisosFechados.add(id)
  if(reino.avisos.find(a=>a.id===id)?.tipo!=='atualizacao')guardado('coroasAvisos',[id,...avisosLidos()].slice(0,60))
  avisoFaixa()
}
function avisosUI(id){
  for(const a of avisosMeus())if(id===undefined||a.id===id)avisoFecha(a.id)
  show(()=>['Avisos do reino',avisosMeus().length?avisosMeus().map(a=>'<article class="av-carta'+(a.id===id?' ativa':'')+'"><small>'+esc(AVISO_TIPOS[a.tipo]||'Aviso')+' · '+dataHora(a.em)+'</small><h3>'+esc(a.titulo)+'</h3><p>'+esc(a.texto).replace(/\n/g,'<br>')+'</p></article>').join(''):'<p class="pf-vazio">Nenhum aviso em vigor.</p>'],true,'avisosUI')
}

// ---------- relato ----------
const relatoErros={INDISPONIVEL:'O envio de relatos ainda não está disponível neste reino.',DESLIGADO:'O envio de relatos foi encerrado pela administração.',AGUARDE:'Espere alguns segundos antes de enviar outro relato.',LIMITE_HORA:'Você já enviou vários relatos nesta hora. O rascunho ficou guardado.',LIMITE_DIA:'O limite de relatos de hoje foi alcançado. O rascunho ficou guardado.',TEXTO:'Escreva pelo menos algumas palavras.',OFFLINE:'Sem conexão. O rascunho ficou guardado neste aparelho.'}
const relatoErro=r=>relatoErros[r.error]||'Não foi possível enviar agora. O rascunho ficou guardado.'
let relato=null
const relatoNovo=()=>({cid:newCommandId(),categoria:'',texto:'',estrelas:0,tela:'',imagem:'',tentou:false})
let relatoEspera=0
// Guarda também a imagem; se ela não couber no aparelho, guarda o resto.
function relatoGuarda(ja){
  clearTimeout(relatoEspera)
  const f=()=>{const r=relato;if(!r)return;if(!r.texto&&!r.imagem&&!r.categoria)guardado('coroasRelato',null);else if(!guardado('coroasRelato',r))guardado('coroasRelato',{...r,imagem:''})}
  if(ja)f();else relatoEspera=setTimeout(f,400)
}
// Mudou depois de uma tentativa sem resposta: vira outro envio, para o servidor não devolver o protocolo do texto antigo.
function relatoMuda(k,v){relato[k]=v;if(relato.tentou){relato.cid=newCommandId();relato.tentou=false}relatoGuarda()}
let relatoAba='novo',relatoLista=null,relatoFeito=null
function feedbackUI(aba='novo'){
  if(!relato){relato={...relatoNovo(),...guardado('coroasRelato')}}
  const tela=telaAgora();if(!relato.texto||!relato.tela)relato.tela=tela
  relatoAba=aba;relatoFeito=null
  show(feedbackPainel,true,'feedbackUI');if(aba==='meus')relatosBuscar()
}
function feedbackIr(aba){relatoAba=aba;relatoFeito=null;render();if(aba==='meus')relatosBuscar()}
const estrelas=(n,acao,rotulo)=>'<div class="fb-estrelas" role="radiogroup" aria-label="'+rotulo+'">'+[1,2,3,4,5].map(k=>'<button type="button" class="peca" role="radio" aria-checked="'+(k===n)+'" aria-label="'+k+(k>1?' estrelas':' estrela')+'" onclick="'+acao+'('+k+')"><svg viewBox="0 0 24 24" class="'+(k<=n?'cheia':'')+'" aria-hidden="true"><path d="M12 2.2l2.9 6.2 6.8.8-5 4.6 1.3 6.7-6-3.4-6 3.4 1.3-6.7-5-4.6 6.8-.8z"/></svg></button>').join('')+'</div>'
function feedbackPainel(){
  const novas=reino.meu?.respostas||0,r=relato
  const abas='<div class="co-abas" role="tablist">'+[['novo','Relatar',0],['meus','Meus relatos',novas]].map(([k,n,c])=>'<button type="button" role="tab" aria-selected="'+(k===relatoAba)+'" class="'+(k===relatoAba?'ativa':'')+'" onclick="feedbackIr(\''+k+'\')">'+n+(c?'<i>'+c+'</i>':'')+'</button>').join('')+'</div>'
  if(relatoAba==='meus')return ['Feedback',abas+relatosHtml()]
  if(relatoFeito)return ['Feedback',abas+'<div class="fb-feito">'+portrait('medal_relato','')+'<h3>'+(relatoFeito.repetido?'Este relato já tinha chegado':'Relato entregue')+'</h3><p>Protocolo</p><b class="fb-protocolo">'+esc(relatoFeito.protocolo)+'</b><p>'+(relatoFeito.semImagem?'O texto chegou, mas a imagem não pôde ser enviada. ':'')+'Acompanhe a situação e a resposta em Meus relatos.</p></div>'+go('Ver meus relatos',"feedbackIr('meus')")+btn('Enviar outro',"feedbackIr('novo')")]
  return ['Feedback','<div data-rascunho class="id-form fb-form">'+abas+(reinoLigado('pesquisa')&&reino.meu&&!reino.meu.avaliou?'<section class="fb-pesquisa"><b>Como está sendo jogar esta versão?</b>'+estrelas(0,'pesquisaEnviar','Nota desta versão')+'</section>':'')+
    '<h3 class="subheading">Sobre o que é?</h3><div class="fb-categorias" role="radiogroup" aria-label="Categoria">'+RELATO.categorias.map(c=>'<button type="button" role="radio" aria-checked="'+(r.categoria===c.id)+'" class="peca'+(r.categoria===c.id?' ativa':'')+'" onclick="relatoCategoria(\''+c.id+'\')">'+portrait(c.arte,'')+'<span>'+c.nome+'</span></button>').join('')+'</div>'+
    '<label class="campo" for="fbTexto"><span>O que aconteceu, ou o que poderia ser melhor?</span><textarea id="fbTexto" rows="5" maxlength="'+RELATO.texto.max+'" placeholder="Se for um erro: o que você fez, o que esperava e o que aconteceu." oninput="relatoMuda(\'texto\',this.value);relatoConta(this)">'+esc(r.texto)+'</textarea><small id="fbConta" class="fb-conta">'+r.texto.length+' / '+RELATO.texto.max+'</small></label>'+
    '<div class="fb-linha"><span>Avaliação (opcional)</span>'+estrelas(r.estrelas,'relatoEstrela','Avaliação de 1 a 5')+'</div>'+
    '<div class="fb-linha fb-imagem"><span>Imagem (opcional)</span>'+(r.imagem?'<img alt="Imagem anexada" src="data:image/jpeg;base64,'+r.imagem+'"><button type="button" class="peca" onclick="relatoSemImagem()">Retirar</button>':'<button type="button" class="peca" onclick="relatoCena()">Usar a cena atual</button><button type="button" class="peca" onclick="relatoArquivo()">Escolher captura</button>')+'</div>'+
    '<small class="fb-nota">Vão junto: versão '+GAME_BUILD+', reino, nível do castelo, tela ('+esc(r.tela)+'), '+esc(aparelhoSistema)+', horário e estado da conexão. Não escreva senhas nem dados pessoais.</small>'+
    '<button type="button" class="go" id="fbEnviar" onclick="relatoEnviar()"'+(relatoIndo?' disabled':'')+'>'+(relatoIndo?'Enviando…':'Enviar relato')+'</button></div>']
}
const relatoConta=t=>{$('#fbConta').textContent=t.value.length+' / '+RELATO.texto.max}
function relatoCategoria(id){relatoMuda('categoria',id);tocar('toque');render()}
function relatoEstrela(n){relatoMuda('estrelas',relato.estrelas===n?0:n);tocar('toque');render()}
function relatoSemImagem(){relatoMuda('imagem','');render()}
async function pesquisaEnviar(nota){
  const r=await gateway.pedir('/pesquisa',{corpo:{nota}});if(r.error)return toast(relatoErros[r.error]?relatoErro(r):'Não foi possível registrar a nota agora.')
  if(reino.meu)reino.meu.avaliou=true
  toast('Nota registrada. Obrigado!');if(panel===feedbackPainel)render()
}
// Reduz e regrava até caber no limite do servidor. O mesmo limpador confere o resultado e tira os dados do arquivo.
async function relatoReduz(fonte,w,h){
  const c=document.createElement('canvas'),g=c.getContext('2d')
  for(const lado of [RELATO.imagem.lado,1000,760,560]){
    const k=Math.min(1,lado/Math.max(w,h));c.width=Math.max(16,Math.round(w*k));c.height=Math.max(16,Math.round(h*k));g.imageSmoothingQuality='high';g.drawImage(fonte,0,0,c.width,c.height)
    for(const q of [.8,.62,.45]){
      const b=await new Promise(ok=>c.toBlob(ok,'image/jpeg',q))
      if(b&&b.size<=RELATO.imagem.bytes){const l=fotoLimpar(new Uint8Array(await b.arrayBuffer()),RELATO.imagem).bytes;let t='';for(let i=0;i<l.length;i+=8192)t+=String.fromCharCode(...l.subarray(i,i+8192));return btoa(t)}
    }
  }
  throw Error('IMAGEM')
}
// Só o desenho da cidade ou do mapa, sem painel, conversa nem nomes da interface.
async function relatoCena(){
  try{
    const cena=$('#scene'),r=cena.getBoundingClientRect(),k=Math.min(2,dpr),c=document.createElement('canvas'),g=c.getContext('2d');c.width=Math.round(r.width*k);c.height=Math.round(r.height*k);g.fillStyle='#14100a';g.fillRect(0,0,c.width,c.height)
    for(const e of [$('#world-layer'),$('#city-layer'),cena]){const q=e.getBoundingClientRect();if(e.width&&q.width&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden')g.drawImage(e,(q.left-r.left)*k,(q.top-r.top)*k,q.width*k,q.height*k)}
    relatoMuda('imagem',await relatoReduz(c,c.width,c.height));render()
  }
  catch{toast('Não consegui capturar a cena. Escolha uma captura do aparelho.')}
}
function relatoArquivo(){
  const input=document.createElement('input');input.type='file';input.accept='image/jpeg,image/png,image/webp';input.hidden=true
  input.oncancel=()=>input.remove()
  input.onchange=async()=>{
    const a=input.files[0];input.remove();if(!a)return
    let img;try{if(a.size>25e6||!/^image\/(jpeg|png|webp)$/.test(a.type))throw 0;img=await createImageBitmap(a);relatoMuda('imagem',await relatoReduz(img,img.width,img.height));if(panel===feedbackPainel)render()}
    catch{toast('Escolha uma imagem JPEG, PNG ou WebP de até 25 MB.')}finally{img?.close()}
  }
  document.body.appendChild(input);input.click()
}
let relatoIndo=false
async function relatoEnviar(){
  const r=relato;if(relatoIndo)return
  if(!r.categoria)return toast('Escolha uma categoria.')
  if(r.texto.trim().length<RELATO.texto.min)return toast(relatoErros.TEXTO)
  relatoIndo=true;r.tentou=true;relatoGuarda(true);const b=$('#fbEnviar');if(b){b.disabled=true;b.textContent='Enviando…'}
  let x,semImagem=false
  try{
    x=await gateway.pedir('/relatos',{corpo:{cid:r.cid,categoria:r.categoria,texto:r.texto,estrelas:r.estrelas||null,tela:r.tela,sistema:aparelhoSistema,conexao:!gateway.ready||gateway.instavel?'instável':gateway.avisado()?'ligada':'sem tempo real'},espera:15000})
    if(!x.error&&r.imagem){
      const bytes=Uint8Array.from(atob(r.imagem),c=>c.charCodeAt(0));semImagem=true
      for(let n=0;n<3&&semImagem;n++){const i=await gateway.pedir('/relatos/imagem?protocolo='+x.protocolo,{cru:bytes,tipo:'image/jpeg',espera:20000});if(!i.error)semImagem=false;else if(i.error!=='OFFLINE')break;else await new Promise(ok=>setTimeout(ok,1200))}
    }
  }finally{relatoIndo=false}
  if(x.error){toast(relatoErro(x));if(panel===feedbackPainel)render();return}
  relato=relatoNovo();relato.tela=r.tela;guardado('coroasRelato',null);relatoFeito={protocolo:x.protocolo,repetido:x.repetido,semImagem};relatoLista=null;tocar('receber')
  if(panel===feedbackPainel){render();aside.scrollTop=0}else toast('Relato entregue · protocolo '+x.protocolo)
}
// ---------- histórico ----------
async function relatosBuscar(mais){
  const antes=mais&&relatoLista?.relatos.at(-1)?.id,d=await gateway.pedir('/relatos'+(antes?'?antes='+antes:''))
  if(d.error)relatoLista={...(relatoLista||{relatos:[]}),erro:d.error==='OFFLINE'?'Sem conexão. Tente de novo em instantes.':relatoErro(d)}
  else relatoLista={relatos:mais&&relatoLista?[...relatoLista.relatos,...d.relatos]:d.relatos,mais:d.mais}
  if(panel===feedbackPainel&&relatoAba==='meus')render()
  if(!d.error&&reino.meu?.respostas){const r=await gateway.pedir('/relatos/lidas',{corpo:{}});if(!r.error){reino.meu.respostas=0;hud()}}
}
function relatosHtml(){
  const l=relatoLista
  if(!l)return '<p class="pf-vazio">Buscando seus relatos…</p>'
  return (l.erro?'<p class="pf-vazio">'+esc(l.erro)+'</p>'+btn('Tentar de novo','relatosBuscar()'):'')+(l.relatos.length?l.relatos.map(r=>'<article class="fb-relato"><header><b>'+esc(r.protocolo)+'</b><span class="fb-estado e-'+r.estado+'">'+esc(RELATO.estados[r.estado]||r.estado)+'</span></header><small>'+esc(RELATO.categorias.find(c=>c.id===r.categoria)?.nome||'')+' · '+dataHora(r.em)+(r.estrelas?' · '+r.estrelas+' de 5':'')+(r.imagem?' · com imagem':'')+'</small><p>'+esc(r.texto).replace(/\n/g,'<br>')+'</p>'+(r.resposta?'<blockquote><small>Resposta da administração · '+dataHora(r.respondidoEm)+(r.nova?' · nova':'')+'</small>'+esc(r.resposta).replace(/\n/g,'<br>')+'</blockquote>':'')+'</article>').join('')+(l.mais?btn('Mostrar mais antigos','relatosBuscar(true)'):''):l.erro?'':'<p class="pf-vazio">Você ainda não enviou relatos.</p>')
}

if(gateway.online){
  gateway.aoCentral=reinoRecebe
  setInterval(()=>{if(s&&!cenaParada){conviteTick();avisoFaixa()}},3000)
  gateway.assinarEventos(()=>{diagnosticoAbertura();if(!reino.meu&&!reino.pedindo&&!reino.buscou){reino.buscou=true;reinoBuscar(2500)}})
}

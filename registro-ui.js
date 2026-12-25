// Primeira abertura: três telas curtas (governante, reino, detalhes) antes da entrada na cidade.
// Nada é obrigatório além do nome; o resto já vem escolhido e pode mudar depois no perfil.
const REGISTRO_ETAPAS=['Governante','Reino','Detalhes']
let registro=null
const registroPreciso=()=>!!s?.perfil&&!s.perfil.registrado&&s.perfil.convite&&s.story?.tutorial==='ativo'&&!storyJogou(s)
function registroAbrir(){
  if(registro||!s?.perfil||s.perfil.registrado)return
  closeAll();if(typeof closeRing==='function')closeRing();if(world)switchMap(0)
  window.introAtiva=true;document.body.classList.add('cinema')
  const el=document.createElement('div');el.id='registro';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Criação do governante')
  const arte=introArte('loading_2')||introArte('loading_1')
  el.innerHTML='<div class="rg-fundo"'+(arte?' style="background-image:url(&quot;'+arte+'&quot;)"':'')+'></div><div class="rg-corpo"></div>'
  document.body.appendChild(el)
  registro={el,etapa:0,aba:'simbolo',tentou:false,enviando:false,dados:{personagem:'f',tratamento:'f',tratamentoTocado:false,retrato:'alda',nome:'',reino:'Valedouro',brasao:{...BRASAO_PADRAO},estilo:'',idade:{dia:'',mes:'',ano:''}}}
  registroMedida();visualViewport?.addEventListener('resize',registroMedida)
  medirMarco('registro_inicio');registroDesenhar(true)
}
// Com o teclado aberto, a tela encolhe e o campo continua à vista.
function registroMedida(){if(registro)registro.el.style.height=visualViewport?Math.round(visualViewport.height)+'px':''}
function registroDesenhar(nova=false){
  const {el,etapa,dados:d}=registro,corpo=el.querySelector('.rg-corpo'),rolagem=corpo.querySelector('.rg-folha')?.scrollTop||0
  const passos='<ol class="rg-passos" aria-label="Etapa '+(etapa+1)+' de 3">'+REGISTRO_ETAPAS.map((n,i)=>'<li class="'+(i<etapa?'feita':i===etapa?'atual':'')+'"><i></i>'+n+'</li>').join('')+'</ol>'
  const arte=perfilItem('retratos',d.retrato).arte,nome=nomeLimpo(d.nome)||(d.tratamento==='f'?'Governadora':'Governador'),reino=nomeLimpo(d.reino)||'Seu reino'
  const previa='<div class="rg-previa" style="'+perfilCores(d.brasao)+'">'+estandarteImg(d.brasao,'rg-pano')+retratoMoldura(arte,'ferro','rg-retrato')+brasaoImg(d.brasao,'rg-brasao')+'<div class="rg-placa"><b>'+esc(nome)+'</b><small>'+esc(reino)+'</small></div></div>'
  let folha=''
  if(etapa===0)folha='<h2>Quem reergue esta casa?</h2>'+escolhaHtml('Personagem',[['f','Governadora'],['m','Governador']],d.personagem,'registroPersonagem')+rostosHtml(d.personagem,d.retrato,'registroRosto')+
    campoNome('rgNome','Nome do governante',d.nome,'nome','registroTexto')+
    '<div class="rg-linha"><span>Sir Aldric chama você de</span>'+escolhaHtml('Tratamento',[['f','Minha senhora'],['m','Meu senhor']],d.tratamento,'registroTratamento')+'</div>'
  if(etapa===1)folha='<h2>Que nome leva o seu reino?</h2>'+campoNome('rgReino','Nome do reino',d.reino,'reino','registroTexto')+brasaoEditor(d.brasao,registro.aba,'registroBrasao','registroAba')
  if(etapa===2)folha='<h2>Como prefere reinar?</h2><p class="nota">Opcional. O estilo muda o emblema e as sugestões; não dá vantagem e pode ser trocado depois.</p><div class="rg-estilos">'+PERFIL.estilos.map(e=>'<button type="button" class="'+(d.estilo===e.id?'ativa':'')+'" aria-pressed="'+(d.estilo===e.id)+'" onclick="registroEstilo(\''+e.id+'\')">'+estiloImg(e.id)+'<b>'+esc(e.nome)+'</b></button>').join('')+'</div>'+
    '<p class="rg-lema" aria-live="polite">'+(d.estilo?esc(perfilItem('estilos',d.estilo).lema):'')+'</p>'+
    '<h3>Data de nascimento</h3><p class="nota">'+IDADE_TEXTO+'</p>'+idadeCampos(d.idade,'registroIdade')+'<small class="erro" id="rgIdadeErro" role="status"></small>'
  corpo.innerHTML=passos+previa+'<div class="rg-folha">'+folha+'</div><div class="rg-acoes">'+(etapa?'<button type="button" onclick="registroVoltar()">Voltar</button>':'')+'<button type="button" class="go" onclick="registroAvancar()">'+(etapa===2?'Começar o reinado':'Continuar')+'</button></div><p class="rg-local">Perfil local, guardado só neste aparelho. Não é uma conta online.</p>'
  corpo.dataset.etapa=etapa
  corpo.querySelector('.rg-folha').scrollTop=nova?0:rolagem
  if(registro.tentou)for(const i of corpo.querySelectorAll('input[data-campo]')){campoConferir(i);if(!i.value)i.parentElement.querySelector('.erro').textContent=nomeErro('',i.dataset.campo)}
  if(nova&&motionOn())corpo.querySelector('.rg-folha').animate([{opacity:0,transform:'translateX(18px)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'})
}
function registroPersonagem(v){const d=registro.dados;d.personagem=v;d.retrato=PERFIL.retratos.find(r=>r.personagem===v).id;if(!d.tratamentoTocado)d.tratamento=v;sound([392]);registroDesenhar()}
function registroTratamento(v){registro.dados.tratamento=v;registro.dados.tratamentoTocado=true;registroDesenhar()}
function registroRosto(id){registro.dados.retrato=id;sound([420]);registroDesenhar()}
function registroBrasao(campo,id){registro.dados.brasao[campo]=id;sound([420]);registroDesenhar()}
function registroAba(k){registro.aba=k;registroDesenhar()}
function registroEstilo(id){const d=registro.dados;d.estilo=d.estilo===id?'':id;sound([420]);registroDesenhar()}
function registroTexto(input){
  const d=registro.dados,k=input.dataset.campo;d[k]=input.value;campoConferir(input)
  const placa=registro.el.querySelector(k==='nome'?'.rg-placa b':'.rg-placa small');if(placa)placa.textContent=nomeLimpo(input.value)||(k==='nome'?(d.tratamento==='f'?'Governadora':'Governador'):'Seu reino')
}
function registroIdade(input){input.value=input.value.replace(/\D/g,'');const d=registro.dados.idade;d[input.dataset.idade]=input.value;registro.el.querySelector('#rgIdadeErro').textContent=idadeCompleta(d)?idadeMensagem(d):''}
function registroVoltar(){if(!registro||!registro.etapa)return;registro.etapa--;registro.tentou=false;registroDesenhar(true)}
async function registroAvancar(){
  const r=registro,d=r.dados;if(r.enviando)return
  const campo=['nome','reino'][r.etapa]
  if(campo&&nomeRecusado(d[campo],campo)){
    r.tentou=true;medir('nome_recusado',{campo,motivo:nomeRecusado(d[campo],campo)})
    const i=r.el.querySelector('input[data-campo]');campoConferir(i);i.classList.add('invalido');i.parentElement.querySelector('.erro').textContent=nomeErro(i.value,campo);i.scrollIntoView({block:'center'});i.focus();return
  }
  if(r.etapa===1&&!brasaoLeitura(d.brasao).boa)return toast(errors.CONTRAST)
  if(r.etapa<2){r.etapa++;r.tentou=false;sound([392,523]);return registroDesenhar(true)}
  const v=d.idade,vazia=!v.dia&&!v.mes&&!v.ano,idade=idadeFaixa(v.dia,v.mes,v.ano,hojeData())
  if(!vazia&&(!idadeCompleta(v)||idade.erro)){const e=r.el.querySelector('#rgIdadeErro');e.textContent=idadeMensagem(v)||'Preencha dia, mês e ano, ou deixe tudo em branco.';e.scrollIntoView({block:'center'});medir('data_recusada',{motivo:idade.erro||'incompleta'});return}
  r.enviando=true
  // Daqui em diante só a faixa existe: a data some junto com esta tela.
  const pedido={op:'registrar',nome:d.nome,reino:d.reino,personagem:d.personagem,tratamento:d.tratamento,retrato:d.retrato,brasao:d.brasao,faixa:idade.faixa,...(d.estilo?{estilo:d.estilo}:{})}
  const feito=await cmd('perfil',pedido);if(registro)registro.enviando=false
  if(feito){medirMarco('registro_fim');registroFechar()}
}
function registroFechar(){
  if(!registro)return
  const {el}=registro;registro=null;visualViewport?.removeEventListener('resize',registroMedida)
  el.classList.add('saindo');setTimeout(()=>el.remove(),500);introCinema()
}

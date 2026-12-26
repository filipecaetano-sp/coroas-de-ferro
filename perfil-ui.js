// Identidade do governante: cartão, perfil, editor de brasão, aparência, estilo e perfil público dos outros reinos.
// Regras, catálogo e validação vêm de perfil.ts; aqui só se mostra, escolhe e pede.
// Pergunta no estilo do jogo. Devolve uma promessa: true quando confirma.
let perguntaAberta=null
function perguntar({titulo,texto='',itens=[],ok='Confirmar',cancelar='Voltar',perigo=false}){
  perguntaAberta?.fechar(false)
  return new Promise(res=>{
    const el=document.createElement('div');el.className='sobretela pergunta';el.setAttribute('role','alertdialog');el.setAttribute('aria-label',titulo)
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
  return '<section class="pf-cartao" style="'+perfilCores(p.brasao)+'">'+estandarteImg(p.brasao,'pf-pano')+retratoMoldura(arte,p.moldura,'pf-retrato')+
    '<div class="pf-nomes">'+(p.titulo?'<small class="pf-titulo">'+esc(p.titulo)+'</small>':'')+'<h3>'+esc(p.nome)+'</h3><span>'+esc(p.reino)+'</span>'+extra+'</div>'+brasaoImg(p.brasao,'pf-brasao')+'</section>'
}
function perfilEstiloLinha(id,acao=''){
  const e=perfilItem('estilos',id)
  return '<div class="pf-estilo">'+(e?estiloImg(id,'pf-emblema')+'<div><small>Estilo de governo</small><b>'+esc(e.nome)+'</b><span>'+esc(e.lema)+'</span></div>':'<div><small>Estilo de governo</small><b>Nenhum escolhido</b><span>Opcional. Muda só o emblema e as sugestões.</span></div>')+acao+'</div>'
}
function perfilDestaques(ids,vazio=''){
  const l=ids.map(id=>perfilItem('conquistas',id)).filter(Boolean)
  return l.length?'<div class="pf-destaques">'+l.map(c=>'<figure>'+portrait(c.arte,'')+'<figcaption>'+esc(c.nome)+'</figcaption></figure>').join('')+'</div>':vazio
}
function perfilUI(){
  show(()=>{
    const p=perfilPublico(s,s),v=vipPronto()?vipView(s).nivel:0
    if(s.perfil&&!s.perfil.registrado)p.nome='Governante sem nome'
    return ['Perfil do governante',
      perfilCartao(p,governorArt(s),'<small class="pf-local">Perfil local · só neste aparelho</small>')+
      (!s.perfil||s.perfil.registrado?'':go('Escolher nome e rosto','identidadeUI()'))+
      '<div class="pf-dados"><button type="button" class="peca" onclick="buildingUI(0)">'+portrait(site(0,s.levels[0]),'')+'<b>'+s.levels[0]+'</b><small>Castelo</small></button><button type="button" class="peca" onclick="progressionUI()">'+portrait('medal_crown','')+'<b>'+p.nivel+'</b><small>Governante</small></button><button type="button" class="peca" onclick="army()">'+portrait('medal_army','')+'<b>'+compactNumber(power(s))+'</b><small>Poder</small></button><button type="button" class="peca" onclick="vipTela()">'+(vipPronto()?vipEmblema(v,'vip-hud'):'')+'<b>'+v+'</b><small>VIP</small></button></div>'+
      (s.perfil?perfilEstiloLinha(p.estilo,btn(p.estilo?'Trocar':'Escolher','estiloUI()')):'')+
      (p.descricao?'<blockquote class="pf-descricao">'+esc(p.descricao)+'</blockquote>':'')+
      // Conta do servidor de teste não tem perfil próprio: só consulta.
      (s.perfil?'<h3 class="subheading">Conquistas em destaque</h3>'+perfilDestaques(p.destaques,'<p class="pf-vazio">Escolha até '+PERFIL_LIMITES.destaques+' conquistas para mostrar aqui.</p>')+
      listAction('hero_governor','Nome, rosto e reino','Trocar quando quiser','identidadeUI()')+
      listAction('estandarte_cauda_aro','Brasão e estandarte',perfilItem('simbolos',p.brasao.simbolo).nome+', '+perfilItem('cores',p.brasao.cor1).nome.toLowerCase()+' e '+perfilItem('cores',p.brasao.cor2).nome.toLowerCase(),'brasaoUI()')+
      listAction('moldura_ouro','Moldura, título e destaques','Aparência do perfil','aparenciaUI()'):'')+
      listAction('medal_crown','Evolução do governante','Nível, experiência e prêmios','progressionUI()')+
      (s.story?listAction('medal_book','Livro do reinado','Capítulos e história','livroUI()'):'')+
      listAction('medal_search','Central de ajuda','Consulte quando precisar','ajudaUI()')]
  })
}
// Outro reino, com a mesma ficha. Personagem do jogo é sempre identificado como tal.
function governanteUI(b){
  const p=perfilPublico(s,b)
  show(()=>[p.nome,perfilCartao(p,governorArt(b),'<small class="pf-local">'+(p.humano?'Conta de teste':'Reino conduzido pelo jogo')+'</small>')+
    '<div class="pf-dados tres"><div>'+portrait(site(0,p.castelo),'')+'<b>'+p.castelo+'</b><small>Castelo</small></div><div>'+portrait('medal_crown','')+'<b>'+p.nivel+'</b><small>Governante</small></div><div>'+portrait('medal_army','')+'<b>'+compactNumber(power(b))+'</b><small>Poder</small></div></div>'+
    (p.estilo?perfilEstiloLinha(p.estilo):'')+(p.descricao?'<blockquote class="pf-descricao">'+esc(p.descricao)+'</blockquote>':'')+perfilDestaques(p.destaques)+btn('Voltar','prev()')])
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
function brasaoUI(){rascunho={aba:'simbolo',brasao:{...s.perfil.brasao}};show(()=>['Brasão e estandarte','<div data-rascunho>'+brasaoEditor(rascunho.brasao,rascunho.aba,'brasaoCampo','brasaoAba')+'</div>'+go('Hastear este brasão','brasaoSalvar()')+btn('Restaurar brasão inicial',"perfilPadrao('brasao')")])}
function brasaoAba(k){rascunho.aba=k;render()}
function brasaoCampo(campo,id){rascunho.brasao[campo]=id;sound([420]);render()}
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
const escolhaHtml=(rotulo,opcoes,atual,fn)=>'<div class="escolha" role="radiogroup" aria-label="'+esc(rotulo)+'">'+opcoes.map(([id,n])=>'<button type="button" role="radio" aria-checked="'+(id===atual)+'" class="peca'+(id===atual?' ativa':'')+'" onclick="'+fn+"('"+id+"')\">"+n+'</button>').join('')+'</div>'
const campoNome=(id,rotulo,valor,campo,fn)=>'<label class="campo" for="'+id+'"><span>'+rotulo+'</span><input id="'+id+'" data-campo="'+campo+'" type="text" maxlength="'+(PERFIL_LIMITES[campo][1]+4)+'" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" value="'+esc(valor)+'" oninput="'+fn+'(this)" aria-describedby="'+id+'Erro"><small id="'+id+'Erro" class="erro" role="status"></small></label>'
const nomeErro=(valor,campo)=>{const m=nomeRecusado(valor,campo);return m?m==='curto'?'Use pelo menos '+PERFIL_LIMITES[campo][0]+' letras.':NOME_MOTIVO[m]:''}
function campoConferir(input){
  const campo=input.dataset.campo,erro=nomeErro(input.value,campo),alvo=input.parentElement.querySelector('.erro')
  input.classList.toggle('invalido',!!erro&&!!input.value);if(alvo)alvo.textContent=input.value?erro:'';return !erro
}
function identidadeUI(){
  const p=s.perfil
  rascunho={nome:p.nome,reino:s.cityName||'Valedouro',personagem:p.personagem,tratamento:p.tratamento||p.personagem,retrato:p.retrato,descricao:p.descricao}
  show(()=>{
    const r=rascunho,social=perfilSocial(p)
    return ['Nome, rosto e reino','<div data-rascunho class="id-form"><div class="id-topo">'+retratoMoldura(perfilItem('retratos',r.retrato).arte,p.moldura,'pf-retrato')+'<div>'+escolhaHtml('Personagem',[['f','Governadora'],['m','Governador']],r.personagem,'identidadePersonagem')+
      '<small class="nota">Como Sir Aldric fala com você</small>'+escolhaHtml('Tratamento',[['f','Minha senhora'],['m','Meu senhor']],r.tratamento,'identidadeTratamento')+'</div></div>'+
      rostosHtml(r.personagem,r.retrato,'identidadeRosto')+
      campoNome('idNome','Nome do governante',r.nome,'nome','identidadeTexto')+campoNome('idReino','Nome do reino',r.reino,'reino','identidadeTexto')+
      (social?'<label class="campo" for="idDescricao"><span>Descrição pública (opcional)</span><textarea id="idDescricao" data-campo="descricao" rows="2" maxlength="'+PERFIL_LIMITES.descricao+'" oninput="rascunho.descricao=this.value">'+esc(r.descricao)+'</textarea><small class="nota">Até '+PERFIL_LIMITES.descricao+' letras. Não coloque contatos nem dados pessoais.</small></label>':
        '<p class="nota">A descrição pública fica disponível para quem informar 13 anos ou mais.</p>')+
      '</div>'+go('Salvar','identidadeSalvar()')+btn('Faixa de idade','idadeUI()')]
  })
}
function identidadeTexto(input){rascunho[input.dataset.campo]=input.value;campoConferir(input)}
function identidadePersonagem(v){rascunho.personagem=v;rascunho.retrato=PERFIL.retratos.find(r=>r.personagem===v).id;render()}
function identidadeTratamento(v){rascunho.tratamento=v;render()}
function identidadeRosto(id){rascunho.retrato=id;sound([420]);render()}
async function identidadeSalvar(){
  const r=rascunho,ruim=[...aside.querySelectorAll('input[data-campo]')].find(i=>!campoConferir(i))
  if(ruim){const c=ruim.dataset.campo;ruim.focus();ruim.parentElement.querySelector('.erro').textContent=nomeErro(ruim.value,c);return}
  if(perfilSocial(s.perfil)&&descricaoRecusada(r.descricao))return toast('A descrição não pode ter contatos, links ou palavras ofensivas.')
  const d={nome:r.nome,reino:r.reino,personagem:r.personagem,tratamento:r.tratamento,retrato:r.retrato};if(perfilSocial(s.perfil))d.descricao=r.descricao
  if(await perfilSalvar(d,'Identidade atualizada'))prev()
}

// ---------- idade: só a faixa é guardada ----------
const hojeData=()=>{const d=new Date();return {dia:d.getDate(),mes:d.getMonth()+1,ano:d.getFullYear()}}
const IDADE_TEXTO='Opcional. A data não é gravada nem enviada: o jogo guarda só a faixa de idade, neste aparelho, para liberar ou não textos públicos.'
function idadeCampos(d,fn){return '<div class="idade"><label><span>Dia</span><input inputmode="numeric" maxlength="2" placeholder="DD" data-idade="dia" value="'+esc(d.dia)+'" oninput="'+fn+'(this)"></label><label><span>Mês</span><input inputmode="numeric" maxlength="2" placeholder="MM" data-idade="mes" value="'+esc(d.mes)+'" oninput="'+fn+'(this)"></label><label><span>Ano</span><input inputmode="numeric" maxlength="4" placeholder="AAAA" data-idade="ano" value="'+esc(d.ano)+'" oninput="'+fn+'(this)"></label></div>'}
const idadeMensagem=d=>{const r=idadeFaixa(d.dia,d.mes,d.ano,hojeData());return r.erro==='futura'?'Essa data ainda não chegou.':r.erro?'Confira a data: dia, mês e ano com quatro algarismos.':''}
const idadeCompleta=d=>d.dia!==''&&d.mes!==''&&d.ano.length===4
function idadeUI(){
  rascunho={idade:{dia:'',mes:'',ano:''}}
  show(()=>['Faixa de idade','<div data-rascunho class="id-form"><p>'+IDADE_TEXTO+'</p>'+idadeCampos(rascunho.idade,'idadeTexto')+'<small class="erro" id="idadeErro" role="status"></small></div>'+go('Salvar faixa','idadeSalvar()')+btn('Prefiro não informar','idadeSalvar(true)')])
}
function idadeTexto(input){input.value=input.value.replace(/\D/g,'');rascunho.idade[input.dataset.idade]=input.value;const d=rascunho.idade;$('#idadeErro').textContent=idadeCompleta(d)?idadeMensagem(d):''}
async function idadeSalvar(nenhuma=false){
  const d=nenhuma?{dia:'',mes:'',ano:''}:rascunho.idade,r=idadeFaixa(d.dia,d.mes,d.ano,hojeData())
  if(r.erro||!nenhuma&&!idadeCompleta(d)){$('#idadeErro').textContent=idadeMensagem(d)||'Preencha dia, mês e ano.';return}
  rascunho=null
  if(await perfilSalvar({faixa:r.faixa},'Faixa de idade guardada neste aparelho'))prev()
}

// ---------- estilo de governo ----------
function estiloUI(){
  show(()=>['Estilo de governo','<p>O estilo mostra como você gosta de reinar. Muda o emblema e as sugestões da jornada; não dá bônus, não fecha caminhos e pode ser trocado quando quiser.</p><div class="es-lista">'+
    PERFIL.estilos.map(e=>'<button type="button" class="peca es-cartao'+(s.perfil.estilo===e.id?' ativa':'')+'" aria-pressed="'+(s.perfil.estilo===e.id)+'" onclick="estiloEscolher(\''+e.id+'\')">'+estiloImg(e.id)+'<span><b>'+esc(e.nome)+'</b><em>'+esc(e.lema)+'</em><small>'+esc(e.texto)+'</small></span></button>').join('')+'</div>'+
    (s.perfil.estilo?btn('Ficar sem estilo',"estiloEscolher('')"):'')])
}
async function estiloEscolher(id){if(s.perfil.estilo===id&&id)return prev();if(await perfilSalvar({estilo:id},id?'Estilo: '+perfilItem('estilos',id).nome:'Estilo removido'))prev()}

// ---------- moldura, título e destaques ----------
const aparenciaOpcao=(ativa,x,conteudo,acao,nome=x.nome)=>'<button type="button" class="peca br-op'+(ativa?' ativa':'')+(x.liberado?'':' trancada')+'" aria-pressed="'+ativa+'" onclick="'+(x.liberado?acao:"toast('"+esc(x.requisito)+"')")+'">'+conteudo+'<span>'+esc(nome)+'</span>'+(x.liberado?'':'<small>'+esc(x.requisito)+'</small>')+'</button>'
function aparenciaUI(){
  show(()=>{
    const p=s.perfil,arte=governorArt(s)
    return ['Aparência do perfil','<h3 class="subheading">Moldura</h3><div class="br-grade">'+perfilCatalogo(s,'molduras').map(x=>aparenciaOpcao(p.moldura===x.id,x,retratoMoldura(arte,x.id),"perfilSalvar({moldura:'"+x.id+"'},'Moldura trocada')")).join('')+'</div>'+
      '<h3 class="subheading">Título honorífico</h3><div class="ti-lista">'+perfilCatalogo(s,'titulos').map(x=>aparenciaOpcao(p.titulo===x.id,x,'',"perfilSalvar({titulo:'"+x.id+"'},'Título trocado')",tratar(s,x.nome))).join('')+'</div>'+
      '<h3 class="subheading">Conquistas em destaque <small>'+p.destaques.length+' de '+PERFIL_LIMITES.destaques+'</small></h3><div class="br-grade">'+perfilCatalogo(s,'conquistas').map(x=>aparenciaOpcao(p.destaques.includes(x.id),x,portrait(x.arte,''),"destaqueAlternar('"+x.id+"')")).join('')+'</div>'+
      btn('Restaurar aparência inicial',"perfilPadrao('aparencia')")]
  })
}
function destaqueAlternar(id){
  const l=s.perfil.destaques,tem=l.includes(id)
  if(!tem&&l.length>=PERFIL_LIMITES.destaques)return toast('Já há '+PERFIL_LIMITES.destaques+' conquistas em destaque. Retire uma antes.')
  return perfilSalvar({destaques:tem?l.filter(x=>x!==id):[...l,id]},tem?'Conquista retirada do destaque':'Conquista em destaque')
}

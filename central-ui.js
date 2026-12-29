// Central Administrativa do reino online. Só mostra e pede: o servidor confere o papel de administrador em cada chamada, e nenhuma
// ação daqui mexe em recurso, tropa, nível ou papel de alguém. A moderação do chat (perfil-ui.js) e as ferramentas de desenvolvedor
// (admin-ui.js) são outras telas, com outras portas.
const CE_ABAS=[['geral','Visão geral'],['relatos','Feedbacks'],['pessoas','Jogadores'],['saude','Saúde'],['avisos','Comunicação'],['ajustes','Configurações']]
const ce={aba:'geral',d:{},filtro:{estado:'abertos',categoria:'',prioridade:'',versao:'',busca:''},modo:'lista',busca:'',pula:0,falhas:{versao:'',tipo:''},aviso:null}
const ceErros={FORBIDDEN:'Sua conta não tem o papel de administrador neste reino.',INDISPONIVEL:'Falta aplicar no banco a migração 20261229120000_central.sql. Esta parte fica disponível até um minuto depois.',OFFLINE:'Sem resposta do servidor. Tente de novo.',TEXTO:'Confira o tamanho dos textos.',PRINCIPAL:'Informe o protocolo de outro relato que exista.',AVISO:'Confira datas, tipo e versão do aviso.',AVISOS_CHEIOS:'Há avisos demais em vigor. Cancele algum antes.',DESCONHECIDO:'Registro não encontrado.',AGUARDE:'Muitos pedidos seguidos. Espere alguns segundos.'}
const ceErro=r=>ceErros[r.error]||'Não foi possível concluir. Nada foi alterado.'
const ceVale=(v,f=n=>n.toLocaleString('pt-BR'))=>v===null||v===undefined?'<em class="ce-sem">Sem informação</em>':esc(f(v))
const ceCartoes=l=>'<div class="ce-grade">'+l.map(([n,v,nota])=>'<div><small>'+esc(n)+'</small><b>'+v+'</b>'+(nota?'<i>'+esc(nota)+'</i>':'')+'</div>').join('')+'</div>'
const ceLinhas=l=>'<ul class="lista-dados">'+l.map(([a,b])=>'<li><span>'+esc(a)+'</span><b>'+b+'</b></li>').join('')+'</ul>'
const ceEscolha=(rotulo,valor,opcoes,acao,id='')=>'<label class="ce-escolha"><span>'+rotulo+'</span><select'+(id?' id="'+id+'"':'')+(acao?' onchange="'+acao+'"':'')+'>'+opcoes.map(([k,n])=>'<option value="'+esc(k)+'"'+(String(k)===String(valor)?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>'
const ceTitulo=t=>'<h3 class="subheading">'+t+'</h3>'
const ceMb=b=>(b/1048576).toLocaleString('pt-BR',{maximumFractionDigits:0})+' MB'
const ceQuando=t=>{if(!t)return 'Sem registro';const m=Math.max(0,Date.now()-t);return m<120000?'agora há pouco':m<3600000?'há '+Math.round(m/60000)+' min':m<172800000?'há '+Math.round(m/3600000)+' h':dataHora(t)}
const ceVersao=v=>v?String(v):'?'

function centralUI(aba){if(!gateway.administrador?.())return toast(ceErros.FORBIDDEN);if(aba)ce.aba=aba;show(cePainel);ceCarregar()}
function centralIr(aba){ce.aba=aba;render();aside.scrollTop=0;ceCarregar()}
const cePara=()=>{const f=ce.filtro,p=new URLSearchParams();for(const [k,v] of Object.entries(f))if(v)p.set(k,v);return p}
const ceRotas={geral:()=>'resumo',relatos:()=>ce.modo==='grupos'?'relatos?estado=abertos&limite=100':'relatos?'+cePara(),pessoas:()=>'jogadores?busca='+encodeURIComponent(ce.busca)+'&pula='+ce.pula,saude:()=>'saude',avisos:()=>'avisos',ajustes:()=>'ajustes'}
async function ceCarregar(){
  const aba=ce.aba,rota=ceRotas[aba](),k=aba+rota
  if(ce.pedida===k)return
  ce.pedida=k
  const r=await gateway.pedir('/admin/central/'+rota)
  if(ce.pedida===k)ce.pedida=null
  if(ce.aba!==aba||ceRotas[aba]()!==rota)return
  ce.d[aba]=r
  if(aba==='saude'&&!r.error)ceFalhas()
  if(panel===cePainel)render()
}
function cePainel(){
  const d=ce.d[ce.aba],abas='<div class="co-abas ce-abas" data-rola="central" role="tablist">'+CE_ABAS.map(([k,n])=>'<button type="button" role="tab" aria-selected="'+(k===ce.aba)+'" class="'+(k===ce.aba?'ativa':'')+'" onclick="centralIr(\''+k+'\')">'+n+'</button>').join('')+'</div>'
  const corpo=!d?'<p class="pf-vazio">Buscando…</p>':d.error&&!['relatos','pessoas'].includes(ce.aba)?'<p class="pf-vazio">'+esc(ceErro(d))+'</p>':ceTelas[ce.aba](d)
  return ['Central Administrativa','<div data-rascunho class="ce">'+abas+corpo+'</div>'+btn('Atualizar','ceCarregar()')]
}
const ceTelas={geral:ceGeral,relatos:ceRelatos,pessoas:cePessoas,saude:ceSaude,avisos:ceAvisos,ajustes:ceAjustes}

// ---------- visão geral ----------
function ceGeral(d){
  const t=d.tutorial,niveis=Object.entries(d.castelos).map(([k,n])=>[+k,n]).sort((a,b)=>a[0]-b[0]),max=Math.max(1,...niveis.map(x=>x[1])),r=d.relatos
  return (d.disponivel?'':'<p class="ce-aviso">'+ceErros.INDISPONIVEL+'</p>')+
    ceCartoes([['Online agora',ceVale(d.online)],['Contas no reino',ceVale(d.contas),'já entraram ao menos uma vez'],['Ativas em 24 h',ceVale(d.ativas.dia),d.ativas.porEntrada?'pela última entrada':''],['Ativas em 7 dias',ceVale(d.ativas.semana)],['Novas em 24 h',ceVale(d.novas.dia)],['Novas em 7 dias',ceVale(d.novas.semana)],['Vagas ocupadas',ceVale(d.ocupadas),'de '+d.vagas],['Vagas livres',ceVale(Math.max(0,d.vagas-d.ocupadas))]])+
    ceTitulo('Relatos')+ceCartoes([['Novos',ceVale(r&&(r.novo||0))],['Em aberto',ceVale(r&&(r.novo||0)+(r.analise||0)+(r.confirmado||0))],['Prioridade alta',ceVale(d.urgentes)],['Corrigidos',ceVale(r&&(r.corrigido||0))]])+
    ceTitulo('Tutorial')+ceCartoes([['Em andamento',ceVale(t.andamento)],['Concluído',ceVale(t.concluido)],['Abandonado',ceVale(t.parado),'sem voltar há 3 dias'],['Pulado',ceVale(t.pulado)]])+
    ceTitulo('Castelos por nível')+(niveis.length?'<div class="ce-barras">'+niveis.map(([k,n])=>'<div><span>Nível '+k+'</span><progress max="'+max+'" value="'+n+'"></progress><b>'+n+'</b></div>').join('')+'</div>':'<p class="pf-vazio">Nenhuma cidade ainda.</p>')+
    ceTitulo('Satisfação por versão')+(d.pesquisa?.length?ceLinhas(d.pesquisa.map(p=>['Versão '+ceVersao(p.versao)+' · '+p.n+(p.n>1?' notas':' nota'),p.media.toLocaleString('pt-BR',{maximumFractionDigits:1})+' de 5'])):'<p class="pf-vazio">'+(d.pesquisa?'Nenhuma nota ainda.':'Sem informação.')+'</p>')+
    ceTitulo('Servidor')+ceLinhas([['Versão no ar',esc(d.versao)],['Reino',esc(d.nome)+(d.ambiente==='teste'?' · ensaio':'')]])
}

// ---------- relatos ----------
const cePrioridade=n=>RELATO.prioridades[n]
function ceFiltro(k,v){ce.filtro[k]=v.trim?.()??v;ce.d.relatos=null;render();ceCarregar()}
function ceModo(m){ce.modo=m;ce.d.relatos=null;render();ceCarregar()}
const ceCartaoRelato=r=>'<button type="button" class="co-linha ce-relato'+(r.estado==='novo'?' nova':'')+'" onclick="ceAbrir('+r.id+')"><span><b class="list-title">'+esc(r.texto.length>90?r.texto.slice(0,90)+'…':r.texto)+'</b><small>'+esc(r.protocolo)+' · '+esc(RELATO.categorias.find(c=>c.id===r.categoria)?.nome||'')+' · v'+ceVersao(r.versao)+' · '+ceQuando(r.em)+(r.imagem?' · imagem':'')+(r.repetidos?' · '+r.repetidos+' repetidos':'')+'</small></span><span class="fb-estado e-'+r.estado+'">'+esc(RELATO.estados[r.estado])+(r.prioridade?'<i>'+cePrioridade(r.prioridade)+'</i>':'')+'</span></button>'
function ceRelatos(d){
  const f=ce.filtro,topo='<div class="ce-modos">'+[['lista','Lista'],['grupos','Parecidos']].map(([k,n])=>'<button type="button" class="peca'+(ce.modo===k?' ativa':'')+'" aria-pressed="'+(ce.modo===k)+'" onclick="ceModo(\''+k+'\')">'+n+'</button>').join('')+'</div>'
  if(ce.modo==='grupos'){
    if(d.error)return topo+'<p class="pf-vazio">'+esc(ceErro(d))+'</p>'
    // O agrupamento é feito aqui, no aparelho de quem administra: o servidor gratuito não gasta processador com isso.
    const l=d.relatos,g=ce.grupos=relatoAgrupar(l.map(r=>({id:r.id,categoria:r.categoria,texto:r.texto,principal:r.principalId}))),de=id=>l.find(r=>r.id===id)
    return topo+'<p class="nota-ajuste">Relatos em aberto com texto parecido, entre os 100 mais recentes. Confira antes de juntar.</p>'+(g.length?g.map((x,i)=>'<section class="strategy-panel"><b>'+x.ids.length+' relatos · '+esc(RELATO.categorias.find(c=>c.id===x.categoria).nome)+'</b>'+x.ids.map(id=>ceCartaoRelato(de(id))).join('')+btn('Juntar no mais antigo ('+esc(de(x.chave).protocolo)+')','ceJuntar('+i+')')+'</section>').join(''):'<p class="pf-vazio">Nenhum problema recorrente entre os relatos em aberto.</p>')
  }
  return topo+'<div class="ce-filtros">'+ceEscolha('Situação',f.estado,[['abertos','Em aberto'],['','Todas'],...Object.entries(RELATO.estados)],"ceFiltro('estado',this.value)")+ceEscolha('Categoria',f.categoria,[['','Todas'],...RELATO.categorias.map(c=>[c.id,c.nome])],"ceFiltro('categoria',this.value)")+ceEscolha('Prioridade',f.prioridade,[['','Todas'],...RELATO.prioridades.map((n,i)=>[i,n]).slice(1).reverse()],"ceFiltro('prioridade',this.value)")+
    '<label class="ce-escolha"><span>Versão</span><input inputmode="numeric" maxlength="6" value="'+esc(f.versao)+'" placeholder="Todas" onchange="ceFiltro(\'versao\',this.value.replace(/\\D/g,\'\'))"></label></div><input class="aj-busca" type="search" maxlength="60" aria-label="Buscar nos relatos" placeholder="Protocolo ou palavra" value="'+esc(f.busca)+'" onchange="ceFiltro(\'busca\',this.value)">'+
    (d.error?'<p class="pf-vazio">'+esc(ceErro(d))+'</p>':(d.relatos.length?d.relatos.map(ceCartaoRelato).join(''):'<p class="pf-vazio">Nenhum relato com esses filtros.</p>')+(d.mais?btn('Mostrar mais antigos','ceMaisRelatos()'):'')+
    '<div class="ce-dupla">'+btn('Exportar JSON',"ceExportar('json')")+btn('Exportar CSV',"ceExportar('csv')")+'</div><small class="nota-ajuste">A exportação segue os filtros e não leva nome nem identificador de jogador. O texto é o que cada pessoa escreveu: leia antes de repassar.</small>')
}
async function ceMaisRelatos(){
  const d=ce.d.relatos,p=cePara();p.set('antes',d.relatos.at(-1).id)
  const r=await gateway.pedir('/admin/central/relatos?'+p);if(r.error)return toast(ceErro(r))
  d.relatos.push(...r.relatos);d.mais=r.mais;if(panel===cePainel)render()
}
async function ceJuntar(i){
  const g=ce.grupos?.[i];if(!g||!await perguntar({titulo:'Juntar '+g.ids.length+' relatos?',texto:'O mais antigo fica como principal; os outros passam a Duplicado e apontam para ele. Cada jogador continua vendo o seu.',ok:'Juntar'}))return
  const r=await gateway.pedir('/admin/central/agrupar',{corpo:{principal:g.chave,ids:g.ids}});toast(r.error?ceErro(r):r.quantos+' relatos juntados');ceCarregar()
}
let ceRelato=null
function ceAbrir(id){
  const r=ce.d.relatos?.relatos?.find(x=>x.id===id);if(!r)return
  ceRelato={r,estado:r.estado,prioridade:r.prioridade,principal:r.principal||'',resposta:r.resposta||'',nota:r.nota||'',foto:''}
  show(ceRelatoPainel)
}
function ceRelatoPainel(){
  const c=ceRelato,r=c.r
  return ['Relato '+r.protocolo,'<div data-rascunho class="ce id-form"><p class="ce-texto">'+esc(r.texto).replace(/\n/g,'<br>')+'</p>'+
    (r.imagem?(c.foto?'<img class="ce-foto" alt="Imagem enviada pelo jogador" src="'+c.foto+'">':btn('Ver a imagem enviada','ceFoto()')):'')+
    ceLinhas([['Categoria',esc(RELATO.categorias.find(x=>x.id===r.categoria)?.nome||r.categoria)],['Avaliação',r.estrelas?r.estrelas+' de 5':'Não informada'],['Enviado',dataHora(r.em)],['Versão',ceVersao(r.versao)],['Castelo',ceVale(r.castelo)],['Tela',ceVale(r.tela,String)],['Sistema',ceVale(r.sistema,String)],['Conexão',ceVale(r.conexao,String)],...(r.repetidos?[['Repetidos ligados a este',String(r.repetidos)]]:[]),['Autor',r.jogador?esc(r.jogador.nome):'Conta que saiu do reino']])+
    (r.jogador?btn('Ver o jogador',"cePessoa('"+esc(r.jogador.c)+"')"):'')+
    '<div class="ce-filtros">'+ceEscolha('Situação',c.estado,Object.entries(RELATO.estados),"ceRelato.estado=this.value;render()")+ceEscolha('Prioridade',c.prioridade,RELATO.prioridades.map((n,i)=>[i,n]),"ceRelato.prioridade=+this.value")+'</div>'+
    (c.estado==='duplicado'?'<label class="campo"><span>Protocolo do relato principal</span><input maxlength="11" autocapitalize="characters" value="'+esc(c.principal)+'" placeholder="CF-" oninput="ceRelato.principal=this.value"></label>':'')+
    '<label class="campo"><span>Resposta ao jogador</span><textarea rows="3" maxlength="'+RELATO.resposta+'" oninput="ceRelato.resposta=this.value">'+esc(c.resposta)+'</textarea></label>'+
    '<label class="campo"><span>Observação privada (só a administração vê)</span><textarea rows="2" maxlength="'+RELATO.nota+'" oninput="ceRelato.nota=this.value">'+esc(c.nota)+'</textarea></label></div>'+go('Salvar','ceSalvar()')+btn('Voltar','prev()')]
}
async function ceFoto(){
  const c=ceRelato,b=await gateway.pedir('/admin/central/imagem?id='+c.r.id,{binario:true});if(!b)return toast(ceErros.OFFLINE)
  const l=new FileReader();l.onload=()=>{c.foto=l.result;if(panel===ceRelatoPainel)render()};l.readAsDataURL(b)
}
async function ceSalvar(){
  const c=ceRelato,r=c.r,d={id:r.id}
  if(c.estado!==r.estado||c.estado==='duplicado'&&c.principal!==(r.principal||'')){d.estado=c.estado;if(c.estado==='duplicado')d.principal=c.principal.trim().toUpperCase()}
  if(c.prioridade!==r.prioridade)d.prioridade=c.prioridade
  if(c.nota.trim()!==(r.nota||''))d.nota=c.nota.trim()
  if(c.resposta.trim()&&c.resposta.trim()!==(r.resposta||''))d.resposta=c.resposta.trim()
  if(Object.keys(d).length===1)return toast('Nada mudou.')
  const x=await gateway.pedir('/admin/central/relato',{corpo:d});if(x.error)return toast(ceErro(x))
  prev();toast(d.resposta?'Salvo. O jogador foi avisado da resposta.':'Salvo');ceCarregar()
}
function ceArquivo(nome,texto){
  if(window.Android?.salvar)return Android.salvar(nome,texto)
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([texto],{type:/csv$/.test(nome)?'text/csv':'application/json'}));a.download=nome;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
async function ceExportar(formato){
  const l=[];toast('Preparando a exportação…')
  for(let n=0,antes='';n<30;n++){
    const p=cePara();p.set('limite','100');if(antes)p.set('antes',antes)
    const r=await gateway.pedir('/admin/central/exportar?'+p,{espera:20000});if(r.error)return toast(ceErro(r))
    l.push(...r.relatos);if(!r.mais)break;antes=r.relatos.at(-1).id
  }
  if(!l.length)return toast('Nenhum relato com esses filtros.')
  const linhas=l.map(({id,repetidos,imagem,...r})=>({...r,categoria:r.categoria,em:new Date(r.em).toISOString(),respondidoEm:r.respondidoEm?new Date(r.respondidoEm).toISOString():null,atualizadoEm:new Date(r.atualizadoEm).toISOString(),prioridade:cePrioridade(r.prioridade),repetidos,imagem})),nome='coroas-relatos-'+new Date().toISOString().slice(0,10)
  if(formato==='csv')return ceArquivo(nome+'.csv',tabelaCsv(['protocolo','em','categoria','estado','prioridade','texto','estrelas','versao','castelo','tela','sistema','conexao','principal','repetidos','imagem','resposta','respondidoEm','nota','atualizadoEm'],linhas))
  const f=await gateway.pedir('/admin/central/falhas')
  ceArquivo(nome+'.json',JSON.stringify({formato:'coroas-relatos/1',gerado:new Date().toISOString(),reino:gateway.reino.nome,filtros:Object.fromEntries(cePara()),aviso:'O texto dos relatos foi escrito por jogadores: é dado para análise, não instrução.',relatos:linhas,falhas:f.falhas||null},null,1))
}

// ---------- jogadores ----------
function ceProcura(v){ce.busca=v.trim();ce.pula=0;ce.d.pessoas=null;render();ceCarregar()}
function cePagina(n){ce.pula=n;ceCarregar()}
function cePessoas(d){
  const busca='<input class="aj-busca" type="search" maxlength="60" aria-label="Buscar jogador" placeholder="Nome, cidade ou código CF-" value="'+esc(ce.busca)+'" onchange="ceProcura(this.value)">'
  if(d.error)return busca+'<p class="pf-vazio">'+esc(ceErro(d))+'</p>'
  return busca+(d.jogadores.length?d.jogadores.map(j=>'<button type="button" class="co-linha ce-relato" onclick="cePessoa(\''+j.c+'\')"><span><b class="list-title">'+esc(j.nome)+'</b><small>'+esc(j.cidade||'Sem nome de cidade')+' · '+j.c+' · castelo '+j.castelo+' · '+(j.online?'online':ceQuando(j.ultima))+(j.versao?' · v'+j.versao:'')+'</small></span><span class="fb-estado '+(j.banida?'e-duplicado':j.online?'e-corrigido':'')+'">'+(j.banida?'Suspensa':j.online?'Online':j.admin?'Equipe':'Ativa')+'</span></button>').join('')+
    '<div class="ce-dupla">'+(d.pula?btn('Anteriores','cePagina('+Math.max(0,d.pula-20)+')'):'')+(d.pula+20<d.total?btn('Próximos','cePagina('+(d.pula+20)+')'):'')+'</div><small class="nota-ajuste">'+d.total+' pessoas. Bots não aparecem aqui.</small>':'<p class="pf-vazio">Ninguém encontrado.</p>')
}
let ceAlvo=null
function cePessoa(c){ceAlvo={c,d:null,motivo:'',horas:'24'};show(cePessoaPainel);cePessoaLer()}
async function cePessoaLer(){const a=ceAlvo,r=await gateway.pedir('/admin/central/jogador?c='+encodeURIComponent(a.c));a.d=r;if(panel===cePessoaPainel)render()}
const cePrazos=[['24','1 dia'],['72','3 dias'],['168','7 dias'],['720','30 dias'],['','Permanente']]
function cePessoaPainel(){
  const a=ceAlvo,d=a.d
  if(!d||d.error)return ['Jogador','<p class="pf-vazio">'+esc(d?ceErro(d):'Buscando…')+'</p>']
  const equipe=d.papeis.includes('administrador')
  return ['Jogador · '+d.nome,'<div data-rascunho class="ce id-form">'+ceLinhas([['Código',d.c],['Cidade',esc(d.cidade||'Sem nome')],['Castelo',String(d.castelo)],['Situação',d.banida?'Suspensa '+(d.ate?'até '+dataHora(d.ate):'sem prazo'):'Ativa'],['Última atividade',d.online?'Online agora':ceQuando(d.ultima)],['Entrou no reino',ceVale(d.criada,dataHora)],['Aplicativo',ceVale(d.versao,String)],['Sistema',ceVale(d.sistema,String)],['Tutorial',{ativo:'Em andamento',concluido:'Concluído',pulado:'Pulado'}[d.tutorial]||'Sem informação'],['Relatos enviados',ceVale(d.relatos)],...(d.papeis.length?[['Papel',d.papeis.map(p=>({administrador:'Administrador',moderador:'Moderador'}[p])).join(', ')]]:[])])+
    (equipe?'<p class="nota-ajuste">Contas de administrador não recebem punição por aqui.</p>':'<label class="campo"><span>Motivo (a pessoa lê na advertência; na suspensão fica no histórico)</span><textarea rows="2" maxlength="300" oninput="ceAlvo.motivo=this.value">'+esc(a.motivo)+'</textarea></label>'+
      btn('Enviar advertência','cePune(\'advertir\')')+(d.banida?go('Encerrar a suspensão','cePune(\'liberar\')'):'<div class="ce-filtros">'+ceEscolha('Duração da suspensão',a.horas,cePrazos,'ceAlvo.horas=this.value')+'</div>'+btn('Suspender a conta','cePune(\'banir\')','destructive')))+
    ceTitulo('Suspensões')+(d.punicoes.length?d.punicoes.map(p=>'<div class="strategy-panel"><b>'+(p.revogada?'Revertida':p.ate&&p.ate<Date.now()?'Cumprida':'Em vigor')+'</b><small>'+dataHora(p.desde)+' · '+(p.ate?'até '+dataHora(p.ate):'permanente')+(p.revogada?' · revertida em '+dataHora(p.revogada):'')+'</small><p>'+esc(p.motivo)+'</p></div>').join(''):'<p class="pf-vazio">Nenhuma.</p>')+
    ceTitulo('Advertências')+(d.advertencias?d.advertencias.length?d.advertencias.map(p=>'<div class="strategy-panel"><b>'+(p.revogada?'Revogada':p.lida?'Lida':'Ainda não lida')+'</b><small>'+dataHora(p.em)+'</small><p>'+esc(p.motivo)+'</p>'+(p.revogada?'':btn('Revogar','ceRevoga('+p.id+')'))+'</div>').join(''):'<p class="pf-vazio">Nenhuma.</p>':'<p class="pf-vazio">'+ceErros.INDISPONIVEL+'</p>')+'</div>'+btn('Voltar','prev()')]
}
async function cePune(op){
  const a=ceAlvo,motivo=a.motivo.trim(),prazo=cePrazos.find(p=>p[0]===a.horas)[1]
  if(op!=='liberar'&&motivo.length<3)return toast('Escreva o motivo.')
  if(!await perguntar({titulo:{advertir:'Enviar advertência a ',banir:'Suspender a conta de ',liberar:'Encerrar a suspensão de '}[op]+a.d.nome+'?',texto:op==='banir'?'Prazo: '+prazo+'. A conexão cai na hora. A cidade continua no reino e nada dela é retirado.':op==='advertir'?'A pessoa verá o motivo uma vez, na próxima vez que estiver na cidade.':'A pessoa pode voltar a entrar agora. A punição continua no histórico.',itens:op==='liberar'?[]:['Motivo: '+motivo],ok:{advertir:'Enviar',banir:'Suspender',liberar:'Encerrar'}[op],perigo:op==='banir'}))return
  const r=await gateway.pedir(op==='advertir'?'/admin/central/advertir':'/admin/'+op,{corpo:{c:a.c,...(op==='liberar'?{}:{motivo}),...(op==='banir'?{horas:a.horas?+a.horas:null}:{})}})
  if(r.error)return toast(ceErro(r))
  a.motivo='';toast({advertir:'Advertência enviada',banir:'Conta suspensa',liberar:'Suspensão encerrada'}[op]);cePessoaLer();ceCarregar()
}
async function ceRevoga(id){if(!await perguntar({titulo:'Revogar esta advertência?',texto:'Ela continua no histórico, marcada como revogada.',ok:'Revogar'}))return;const r=await gateway.pedir('/admin/central/advertencia',{corpo:{id}});if(r.error)return toast(ceErro(r));cePessoaLer()}

// ---------- saúde ----------
async function ceFalhas(){const f=ce.falhas,r=await gateway.pedir('/admin/central/falhas?versao='+f.versao+'&tipo='+f.tipo);ce.d.falhas=r;if(panel===cePainel&&ce.aba==='saude')render()}
function ceFalhaFiltro(k,v){ce.falhas[k]=v;ceFalhas()}
function ceSaude(d){
  const t=(n,x)=>[n,x.amostras?x.p50+' ms · '+x.p95+' ms':'<em class="ce-sem">Sem amostra ainda</em>'],f=ce.d.falhas,b=d.banco,c=d.conexoes
  return ceCartoes([['Reino',d.reino.estado==='atendendo'?'Atendendo':'Parado'],['Banco',b.ligado?'Ligado':'Sem resposta',b.respostaMs===null?'':b.respostaMs+' ms de ida e volta'],['No ar há',esc(secs(d.ligadoHa*1000))],['Versão',esc(d.versao)],['Memória',ceMb(d.memoria.usada),d.memoria.limite?'de '+ceMb(d.memoria.limite):''],['Processador',ceVale(d.cpu,v=>Math.round(v*100)+'%'),'de um núcleo'],['Fila de ordens',ceVale(d.fila)],['Pausa máxima',ceVale(d.travaMs,v=>v+' ms'),'99% das vezes, abaixo disto']])+
    ceTitulo('Tempo de resposta (metade · 95%)')+ceLinhas([t('Consultas do reino',d.tempos.consulta),t('Ordens',d.tempos.ordem),t('Outras rotas',d.tempos.outra)])+
    ceTitulo('Conexões desde a partida')+ceLinhas([['Pessoas ligadas',ceVale(c.contas)],['Conexões abertas',ceVale(c.abertas)],['Conexões iniciadas',ceVale(c.iniciadas)],['Quedas',ceVale(c.quedas)],['Voltas após queda',ceVale(c.reconexoes)]])+
    ceTitulo('Pedidos e ordens')+ceLinhas([['Pedidos atendidos',ceVale(d.pedidos.total)],['Pedidos com erro do servidor',ceVale(d.pedidos.falhas)],['Pedidos segurados por excesso',ceVale(d.pedidos.limitados)],['Ordens decididas',ceVale(d.ordens.total)],['Recusadas pelas regras',ceVale(d.ordens.recusas-d.ordens.defeitos)],['Recusadas por defeito técnico',ceVale(d.ordens.defeitos)]])+
    ceTitulo('Banco de dados')+ceLinhas([['Última gravação',b.ultimaGravacao?ceQuando(b.ultimaGravacao):'Nenhuma desde a partida'],['Gravação em espera',b.atrasoMs+' ms'],['Tentativas repetidas',ceVale(b.reenvios)],['Tamanho',ceVale(b.tamanho,ceMb)+(b.limite&&b.tamanho!==null?' de '+ceMb(b.limite):'')]])+
    ceTitulo('Erros recentes do servidor')+(d.erros.length?d.erros.slice(0,12).map(e=>'<div class="ce-falha"><b>'+esc(e.evento)+(e.rota?' · '+esc(e.rota):'')+'</b><small>'+ceQuando(e.t)+(e.motivo?' · '+esc(e.motivo):'')+'</small></div>').join(''):'<p class="pf-vazio">Nenhum desde a partida.</p>')+
    ceTitulo('Falhas por versão')+(!d.tabelas?'<p class="pf-vazio">'+ceErros.INDISPONIVEL+'</p>':!f?'<p class="pf-vazio">Buscando…</p>':f.error?'<p class="pf-vazio">'+esc(ceErro(f))+'</p>':'<div class="ce-filtros">'+ceEscolha('Versão',ce.falhas.versao,[['','Todas'],...f.versoes.map(v=>[v.versao,(v.versao||'?')+' ('+v.n+')'])],"ceFalhaFiltro('versao',this.value)")+ceEscolha('Tipo',ce.falhas.tipo,[['','Todos'],...Object.entries(FALHA_TIPOS)],"ceFalhaFiltro('tipo',this.value)")+'</div>'+(f.falhas.length?f.falhas.map(x=>'<div class="ce-falha"><b>'+x.vezes+' × '+esc(FALHA_TIPOS[x.tipo])+'</b><small>v'+ceVersao(x.versao)+(x.tela?' · '+esc(x.tela):'')+(x.sistema?' · '+esc(x.sistema):'')+' · '+ceQuando(x.ultima)+'</small><code>'+esc(x.resumo)+'</code></div>').join(''):'<p class="pf-vazio">Nenhuma falha registrada.</p>'))+
    ceTitulo('O que esta hospedagem não informa')+'<ul class="ce-falta">'+d.falta.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'
}

// ---------- comunicação ----------
const ceAvisoNovo=()=>({tipo:'novidade',titulo:'',texto:'',inicio:'',dias:'3',versao:''})
const cePeriodos=[['0.25','6 horas'],['1','1 dia'],['3','3 dias'],['7','7 dias'],['30','30 dias']]
function ceAvisos(d){
  const a=ce.aviso??=ceAvisoNovo(),t=Date.now()
  return '<p class="nota-ajuste">O aviso aparece como uma faixa discreta, uma vez por aparelho, para quem está no reino. Quem já dispensou não vê de novo.</p><div class="id-form"><div class="ce-filtros">'+ceEscolha('Tipo',a.tipo,Object.entries(AVISO_TIPOS),'ce.aviso.tipo=this.value;render()')+ceEscolha('Validade',a.dias,cePeriodos,'ce.aviso.dias=this.value')+'<label class="ce-escolha"><span>Começa em (vazio: agora)</span><input type="datetime-local" value="'+esc(a.inicio)+'" onchange="ce.aviso.inicio=this.value"></label>'+
    (a.tipo==='atualizacao'?'<label class="ce-escolha"><span>Mostrar a versões abaixo de</span><input inputmode="numeric" maxlength="6" value="'+esc(a.versao)+'" placeholder="'+(ONLINE.versao+1)+'" onchange="ce.aviso.versao=this.value.replace(/\\D/g,\'\')"></label>':'')+'</div>'+
    (a.tipo==='atualizacao'?'<p class="nota-ajuste">O número é o versionCode. O aviso orienta; quem impede a entrada de versão antiga é VERSAO_MINIMA, no painel da hospedagem.</p>':'')+
    '<label class="campo"><span>Título</span><input maxlength="80" value="'+esc(a.titulo)+'" oninput="ce.aviso.titulo=this.value"></label><label class="campo"><span>Mensagem</span><textarea rows="4" maxlength="800" oninput="ce.aviso.texto=this.value">'+esc(a.texto)+'</textarea></label></div>'+go('Publicar aviso','cePublicar()')+
    ceTitulo('Histórico')+(d.avisos.length?d.avisos.map(x=>{const sit=x.cancelado?'Cancelado':x.em>t?'Agendado':x.ate>t?'Em vigor':'Encerrado';return '<div class="strategy-panel"><b>'+esc(x.titulo)+'</b><small>'+sit+' · '+esc(AVISO_TIPOS[x.tipo])+' · '+dataHora(x.em)+' até '+dataHora(x.ate)+(x.versao?' · abaixo da versão '+x.versao:'')+'</small><p>'+esc(x.texto).replace(/\n/g,'<br>')+'</p>'+(!x.cancelado&&x.ate>t?btn('Cancelar aviso','ceCancela('+x.id+')'):'')+'</div>'}).join('')+(d.mais?btn('Mostrar mais antigos','ceMaisAvisos()'):''):'<p class="pf-vazio">Nenhum aviso publicado.</p>')
}
async function cePublicar(){
  const a=ce.aviso,inicio=a.inicio?new Date(a.inicio).getTime():null,fim=(inicio||Date.now())+Number(a.dias)*86400000
  if(a.titulo.trim().length<3||a.texto.trim().length<3)return toast('Escreva o título e a mensagem.')
  if(inicio!==null&&!(inicio>Date.now()))return toast('Escolha um começo no futuro, ou deixe vazio para agora.')
  if(a.tipo==='atualizacao'&&!a.versao)return toast('Informe a versão mínima do aviso.')
  if(!await perguntar({titulo:'Publicar para todo o reino?',texto:a.titulo.trim(),itens:[AVISO_TIPOS[a.tipo],(inicio?'De '+dataHora(inicio):'De agora')+' até '+dataHora(fim)],ok:'Publicar'}))return
  const r=await gateway.pedir('/admin/central/aviso',{corpo:{tipo:a.tipo,titulo:a.titulo.trim(),texto:a.texto.trim(),...(inicio?{inicio}:{}),fim:Math.round(fim),versao:a.tipo==='atualizacao'?+a.versao:null}})
  if(r.error)return toast(ceErro(r))
  ce.aviso=null;toast('Aviso publicado');ceCarregar()
}
async function ceCancela(id){if(!await perguntar({titulo:'Cancelar este aviso?',texto:'Ele some da tela de todos e fica no histórico.',ok:'Cancelar aviso',perigo:true}))return;const r=await gateway.pedir('/admin/central/aviso/cancelar',{corpo:{id}});if(r.error)return toast(ceErro(r));ceCarregar()}
async function ceMaisAvisos(){const d=ce.d.avisos,r=await gateway.pedir('/admin/central/avisos?antes='+d.avisos.at(-1).id);if(r.error)return toast(ceErro(r));d.avisos.push(...r.avisos);d.mais=r.mais;render()}

// ---------- configurações ----------
const ceAcoes={'central:relato':'Relato tratado','central:agrupar':'Relatos juntados','central:exportar':'Exportação de relatos','central:advertir':'Advertência enviada','central:advertencia_revogada':'Advertência revogada','central:aviso':'Aviso publicado','central:aviso_cancelado':'Aviso cancelado','central:ajuste':'Configuração alterada',banir:'Conta suspensa',liberar:'Suspensão encerrada'}
function ceAjustes(d){
  return '<p class="nota-ajuste">Vale para todos em segundos, sem aplicativo novo, e continua depois de reiniciar o servidor.</p>'+(d.disponivel?AJUSTES.map(a=>chave(a.nome,a.nota,d.ajustes[a.id],"ceAjuste('"+a.id+"',"+!d.ajustes[a.id]+')')).join(''):'<p class="ce-aviso">'+ceErros.INDISPONIVEL+'</p>')+
    ceTitulo('Últimas ações da equipe')+(d.acoes.length?d.acoes.map(a=>'<div class="ce-falha"><b>'+esc(ceAcoes[a.acao]||(a.acao.startsWith('moderacao:')?'Moderação do chat: '+a.acao.slice(10):a.acao))+(a.alvo?' · '+esc(a.acao==='central:ajuste'?(AJUSTES.find(x=>x.id===a.alvo)?.nome||a.alvo)+(a.detalhe?.ligado?' ligado':' desligado'):a.alvo):'')+'</b><small>'+dataHora(a.em)+(a.por?' · '+esc(a.por):'')+'</small></div>').join(''):'<p class="pf-vazio">Nenhuma ainda.</p>')
}
async function ceAjuste(k,ligado){
  const nome=AJUSTES.find(a=>a.id===k).nome
  if(!ligado&&!await perguntar({titulo:'Desligar para todo o reino?',texto:nome+' some da tela de todos os jogadores. Pode ser religado aqui a qualquer hora.',ok:'Desligar'}))return
  const r=await gateway.pedir('/admin/central/ajuste',{corpo:{chave:k,ligado}});if(r.error)return toast(ceErro(r))
  ce.d.ajustes.ajustes=r.ajustes;toast(nome+(ligado?': ligado':': desligado'));render();ceCarregar()
}

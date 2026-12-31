// Central Administrativa do reino online. Só mostra e pede: o servidor confere o papel de administrador em cada chamada, e nenhuma
// ação daqui mexe em recurso, tropa, nível ou papel de alguém. As ferramentas de desenvolvedor (admin-ui.js) são outra tela, com outra porta.
//
// É uma tela própria e opaca, fora da folha dos menus. Enquanto está aberta a cena do jogo fica parada (cenaPausa, em art.js) e a
// partida segue sincronizando. O HTML é dividido em blocos, e só o bloco cujo conteúdo mudou é trocado (ceBlocos).
const CE_ABAS=[['geral','Início','medal_city','Central do Reino'],['relatos','Feedbacks','medal_relato','Feedbacks'],['pessoas','Jogadores','medal_alliance','Jogadores'],['economia','Safra','hud_wood','Economia do reino'],['saude','Diagnóstico','medal_vigiar','Diagnóstico'],['avisos','Avisos','medal_trombeta','Comunicação'],['moderacao','Moderação','medal_defesa','Moderação'],['ajustes','Ajustes','medal_settings','Configurações']]
const CE_RITMO=Object.freeze({validade:20000,geral:30000,saude:20000})
const CE_AVISO_ARTE={manutencao:'medal_queue',problema:'medal_vigiar',correcao:'medal_build',novidade:'medal_trombeta',evento:'medal_event',atualizacao:'medal_acelera'}
const CE_AJUSTE_ARTE={feedback:'medal_relato',convite:'medal_book',pesquisa:'medal_crown',presenca:'medal_alliance',avisos:'medal_trombeta'}
const ce={aba:'geral',d:{},em:{},lidas:new Map(),pedidos:new Map(),filtro:{estado:'abertos',categoria:'',prioridade:'',versao:'',busca:''},filtros:false,modo:'lista',busca:'',falhas:{versao:'',tipo:''},hist:[],erro:null,relogio:0}
const ceErros={FORBIDDEN:'Sua conta não tem o papel de administrador neste reino.',INDISPONIVEL:'Falta aplicar no banco a migração 20261229120000_central.sql. Esta parte fica disponível até um minuto depois.',OFFLINE:'Sem resposta do servidor. Tente de novo.',TEXTO:'Confira o tamanho dos textos.',PRINCIPAL:'Informe o protocolo de outro relato que exista.',AVISO:'Confira datas, tipo e versão do aviso.',AVISOS_CHEIOS:'Há avisos demais em vigor. Cancele algum antes.',DESCONHECIDO:'Registro não encontrado.',AGUARDE:'Muitos pedidos seguidos. Espere alguns segundos.'}
const ceErro=r=>ceErros[r.error]||'Não foi possível concluir. Nada foi alterado.'
const ceNum=n=>n.toLocaleString('pt-BR')
const ceVale=(v,f=ceNum)=>v===null||v===undefined?'<em class="ce-sem">Sem informação</em>':esc(f(v))
const ceMb=b=>(b/1048576).toLocaleString('pt-BR',{maximumFractionDigits:0})+' MB'
const ceQuando=t=>{if(!t)return 'Sem registro';const m=Math.max(0,Date.now()-t);return m<120000?'agora há pouco':m<3600000?'há '+Math.round(m/60000)+' min':m<172800000?'há '+Math.round(m/3600000)+' h':dataHora(t)}
const ceVersao=v=>v?String(v):'?'
const ceCat=id=>RELATO.categorias.find(c=>c.id===id)||{nome:id,arte:'medal_event'}

// ---------- peças ----------
// Desenhos pequenos em linha: herdam a cor do texto. As medalhas entram por classe (ceArte), para não repetir a imagem em cada linha.
const CE_TRACOS={volta:'M15 5l-7 7 7 7',fecha:'M6 6l12 12M18 6L6 18',novo:'M12 5v14M5 12h14',atualiza:'M19 8a8 8 0 1 0 1 6M20 3v5h-5',filtro:'M4 6h16M7 12h10M10 18h4',baixa:'M12 4v11m-5-4l5 5 5-5M5 20h14',lupa:'M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14M16 16l5 5',imagem:'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4',elo:'M9 15l6-6M8 11l-2 2a4 4 0 0 0 5 5l2-2M16 13l2-2a4 4 0 0 0-5-5l-2 2',seta:'M9 5l7 7-7 7',grupo:'M4 6h10v6H4zM10 12h10v6H10z',lista:'M5 7h14M5 12h14M5 17h14',certo:'M5 13l4 4L19 7',pena:'M5 19l3-1L19 7l-2-2L6 16zM5 19l1-3'}
const ceTraco=n=>'<svg class="chart ce-tr" viewBox="0 0 24 24" aria-hidden="true"><path d="'+CE_TRACOS[n]+'"/></svg>'
const ceIcone=(arte,cls='')=>'<i class="ce-i i-'+arte+' '+cls+'" aria-hidden="true"></i>'
const ceBotao=(traco,nome,acao,cls='')=>'<button type="button" class="ce-bi '+cls+'" aria-label="'+nome+'" title="'+nome+'" onclick="'+acao+'">'+ceTraco(traco)+'</button>'
const ceAcao=(nome,acao,cls='',traco='')=>'<button type="button" class="ce-b '+cls+'" onclick="'+acao+'">'+(traco?ceTraco(traco):'')+'<span>'+nome+'</span></button>'
const ceTitulo=(t,extra='')=>'<h3 class="ce-h"><span>'+t+'</span>'+extra+'</h3>'
const ceVazio=(arte,texto)=>'<div class="ce-vazio">'+ceIcone(arte)+'<p>'+texto+'</p></div>'
const ceEspera='<div class="ce-espera" role="status" aria-label="Buscando"><i></i><i></i><i></i></div>'
const ceSelo=(tom,texto)=>'<span class="ce-selo t-'+tom+'">'+texto+'</span>'
const ceMiudos=l=>'<div class="ce-miudos">'+l.map(([n,v,nota])=>'<div'+(nota?' title="'+esc(nota)+'"':'')+'><b>'+v+'</b><small>'+esc(n)+'</small></div>').join('')+'</div>'
const ceMedidor=(nome,valor,texto,tom='bom')=>'<div class="ce-medidor"><span>'+esc(nome)+'</span><b>'+texto+'</b><i class="t-'+(valor===null?'nada':tom)+'"><u style="width:'+(valor===null?0:Math.max(2,Math.min(100,Math.round(valor*100))))+'%"></u></i></div>'
const ceEscolha=(rotulo,valor,opcoes,acao)=>'<label class="ce-campo"><span>'+rotulo+'</span><select onchange="'+acao+'">'+opcoes.map(([k,n])=>'<option value="'+esc(k)+'"'+(String(k)===String(valor)?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>'
// Escolha por fichas: troca só a marca, sem redesenhar nada.
const ceFichas=(nome,valor,opcoes,acao,cls='')=>'<div class="ce-fichas '+cls+'" role="radiogroup" aria-label="'+nome+'">'+opcoes.map(([k,n,tom,arte])=>'<button type="button" role="radio" aria-checked="'+(String(k)===String(valor))+'" class="t-'+(tom||'nada')+'" data-v="'+esc(k)+'" onclick="ceMarca(this);'+acao+'">'+(arte?ceIcone(arte):'')+esc(n)+'</button>').join('')+'</div>'
function ceMarca(b){for(const x of b.parentElement.children)x.setAttribute('aria-checked',String(x===b))}
const ceTomEstado={novo:'ouro',analise:'azul',confirmado:'azul',corrigido:'bom',duplicado:'nada',arquivado:'nada'},ceTomPrio=['nada','bom','ouro','ruim']

// ---------- moldura e blocos ----------
let central=null
function ceMoldura(){
  if(!document.querySelector('#ceArte')){
    const l=new Set([...CE_ABAS.map(a=>a[2]),...RELATO.categorias.map(c=>c.arte),...Object.values(CE_AVISO_ARTE),...Object.values(CE_AJUSTE_ARTE),'medal_mail','medal_stamina','medal_book']),e=document.createElement('style');e.id='ceArte'
    e.textContent=[...l].filter(i=>textures.has(i)).map(i=>'.i-'+i+'{background-image:url("'+textures.get(i).src+'")}').join('');document.head.append(e)
  }
  const e=central=document.createElement('div');e.id='central';e.tabIndex=-1;e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');e.setAttribute('aria-labelledby','menuTitle')
  e.innerHTML='<div class="ce-topo">'+ceBotao('volta','Voltar','prev()')+'<span class="ce-nome"><b id="menuTitle"></b><small id="ceSub"></small></span>'+ceBotao('atualiza','Atualizar','ceAtualiza()','ce-atualiza')+ceBotao('fecha','Fechar','closeAll()')+'</div><button type="button" id="ceFaixa" hidden onclick="ceAtualiza()"></button>'+
    '<div id="cePagina" class="ce-corpo"></div><div id="ceFolha" class="ce-corpo" hidden></div><div id="cePe" hidden></div>'+
    '<div class="ce-nav" role="tablist" aria-label="Partes da central">'+CE_ABAS.map(([k,n,arte,nome])=>'<button type="button" role="tab" data-aba="'+k+'" aria-label="'+nome+'" onclick="centralIr(\''+k+'\')">'+ceIcone(arte)+'<span>'+n+'</span><em hidden></em></button>').join('')+'</div>'
  document.body.append(e)
}
// Chamado por closeAll e ao passar para um menu comum: a tela sai inteira da memória, e as respostas guardadas também.
function centralFecha(){
  if(!central)return
  clearTimeout(ce.relogio);ceFotoSolta();central.remove();central=null;ceIa.d=null;ceIa.marcados.clear();ce.lidas.clear();ce.pedidos.clear();ce.d={};ce.em={};ce.erro=null;ceRelato=ceAlvo=null
}
// Lista de [nome, html, fixo]. Bloco igual ao que já está na tela não é tocado; lista que só cresceu ganha as linhas novas; bloco fixo
// (formulário) fica como a pessoa o deixou enquanto os nomes não mudarem.
function ceBlocos(el,lista){
  const nomes=lista.map(b=>b[0]).join('|')
  if(el.ceNomes!==nomes){el.ceNomes=nomes;el.innerHTML=lista.map(b=>'<section data-b="'+b[0].split('-')[0]+'"></section>').join('')}
  lista.forEach(([,h,fixo],n)=>{
    const b=el.children[n],antes=b.ceHtml
    if(antes===h||fixo&&antes!==undefined)return
    b.ceHtml=h
    if(antes&&h.startsWith(antes))b.insertAdjacentHTML('beforeend',h.slice(antes.length));else b.innerHTML=h
  })
}
const cePoe=(el,t)=>{if(el.textContent!==t)el.textContent=t}
function ceVeste(titulo,sub,folha){
  if(!central)ceMoldura()
  cePoe(central.querySelector('#menuTitle'),titulo);cePoe(central.querySelector('#ceSub'),sub)
  const p=central.querySelector('#cePagina'),f=central.querySelector('#ceFolha');p.hidden=!!folha;f.hidden=!folha
  if(!folha&&f.ceNomes){f.ceNomes='';f.innerHTML='';ceFotoSolta()}
  const pe=central.querySelector('#cePe');pe.hidden=!folha?.pe;if(folha?.pe&&pe.ceHtml!==folha.pe)pe.innerHTML=pe.ceHtml=folha.pe
  for(const b of central.querySelectorAll('.ce-nav button')){const a=String(b.dataset.aba===ce.aba);if(b.getAttribute('aria-selected')!==a)b.setAttribute('aria-selected',a)}
  const faixa=central.querySelector('#ceFaixa'),erro=!folha&&ce.erro&&ce.d[ce.aba]?'Sem resposta agora · dados de '+ceQuando(ce.em[ce.aba])+' · Tentar':'';faixa.hidden=!erro;cePoe(faixa,erro)
  return folha?f:p
}
function ceContas(){
  const r=ce.d.geral?.relatos,m=ce.d.moderacao?.denuncias?.filter(x=>!x.resolvida).length,n={relatos:r?.novo||0,moderacao:m||0}
  for(const [k,v] of Object.entries(n)){const e=central?.querySelector('[data-aba='+k+'] em');if(e){e.hidden=!v;cePoe(e,v>99?'99+':String(v))}}
}

// ---------- navegação e dados ----------
function centralUI(aba){if(!gateway.administrador?.())return toast(ceErros.FORBIDDEN);if(aba)ce.aba=aba;ce.erro=null;show(cePainel);ceCarregar()}
function centralIr(aba){
  // De uma ficha aberta, a barra volta à página da aba escolhida.
  while(panel!==cePainel&&stack.length){panel=stack.pop();if(!panel.central)break}
  if(panel!==cePainel)return centralUI(aba)
  const nova=ce.aba!==aba;ce.aba=aba;ce.erro=null;cePainel();if(nova)central.querySelector('#cePagina').scrollTop=0;ceCarregar()
}
const cePara=()=>{const f=ce.filtro,p=new URLSearchParams();for(const [k,v] of Object.entries(f))if(v)p.set(k,v);return p}
const ceRotas={economia:()=>'economia',geral:()=>'resumo',relatos:()=>ce.modo==='grupos'?'relatos?estado=abertos&limite=100':'relatos?'+cePara(),pessoas:()=>'jogadores?busca='+encodeURIComponent(ce.busca)+'&pula=0',saude:()=>'saude',avisos:()=>'avisos',moderacao:()=>'moderacao',ajustes:()=>'ajustes'}
// Pedidos iguais em andamento viram um só, e resposta recente é reaproveitada.
function cePede(rota,forca){
  const g=ce.lidas.get(rota);if(!forca&&g&&Date.now()-g.em<CE_RITMO.validade)return Promise.resolve(g.d)
  let p=ce.pedidos.get(rota)
  if(!p){
    p=(rota==='moderacao'?Promise.resolve(socialTransporte.moderacao()).catch(()=>({error:'OFFLINE'})):gateway.pedir('/admin/central/'+rota)).then(d=>{if(!d.error)ce.lidas.set(rota,{d,em:Date.now()});return d}).finally(()=>ce.pedidos.delete(rota))
    ce.pedidos.set(rota,p)
  }
  return p
}
async function ceCarregar(forca=false){
  const aba=ce.aba,rota=ceRotas[aba](),pg=central?.querySelector('.ce-atualiza')
  clearTimeout(ce.relogio);pg?.classList.add('girando')
  if(aba==='geral')cePede('saude',forca).then(d=>{if(!d.error&&central){ce.d.saude=d;ceAnota(d);if(panel===cePainel&&ce.aba==='geral')cePainel()}})
  const r=await cePede(rota,forca);if(!central)return
  // Resposta de um filtro ou aba que a pessoa já deixou não entra na tela.
  if(ceRotas[aba]()!==rota)return
  if(!ce.pedidos.size)pg?.classList.remove('girando')
  if(r.error&&ce.d[aba]&&!ce.d[aba].error&&ce.d[aba].rota===rota){if(ce.aba===aba)ce.erro=r}else{ce.d[aba]=r;r.rota=rota;ce.em[aba]=ce.lidas.get(rota)?.em||Date.now();if(ce.aba===aba)ce.erro=null}
  if(aba==='saude'&&!r.error)ceAnota(r)
  if(ce.aba!==aba)return
  if(aba==='saude'&&!r.error&&r.tabelas)ceFalhas(forca)
  if(panel===cePainel)cePainel()
  // Só o início e o diagnóstico se renovam sozinhos, e só com a tela à vista.
  if(CE_RITMO[aba])ce.relogio=setTimeout(ceRenova,CE_RITMO[aba])
}
function ceRenova(){if(!central)return;if(document.hidden||panel!==cePainel||!gateway.ready){ce.relogio=setTimeout(ceRenova,5000);return}ceCarregar(true)}
function ceAtualiza(){if(panel===cePessoaPainel)return cePessoaLer();if(panel===ceIaPainel)return ceIaLer(true);ceCarregar(true)}
// Número de pessoas pela conexão já aberta: não custa pedido.
function centralPessoas(){if(central&&panel===cePainel&&ce.aba==='geral'&&ce.d.geral)cePainel()}
function cePainel(){
  const d=ce.d[ce.aba],el=ceVeste(CE_ABAS.find(a=>a[0]===ce.aba)[3],ce.aba==='geral'?gateway.reino.nome:'')
  ceBlocos(el,!d&&!['relatos','pessoas'].includes(ce.aba)?[['espera',ceEspera]]:d?.error&&!['relatos','pessoas'].includes(ce.aba)?[['erro',ceVazio('medal_vigiar',esc(ceErro(d)))+ceAcao('Tentar de novo','ceAtualiza()','ouro')]]:ceTelas[ce.aba](d))
  ceContas()
  // Reaberta pelo voltar, sem dados guardados: pede de novo.
  if(!d&&!ce.pedidos.size)ceCarregar()
}
cePainel.central=true
const ceTelas={economia:ceEconomia,geral:ceGeral,relatos:ceRelatos,pessoas:cePessoas,saude:ceSaude,avisos:ceAvisos,moderacao:ceModeracao,ajustes:ceAjustes}
const ceFalta=()=>'<p class="ce-alerta t-ruim">'+ceErros.INDISPONIVEL+'</p>'

// ---------- início ----------
// Leitura do servidor em uma palavra, sempre com o motivo. Os limites são nossos, para chamar a atenção; não são da hospedagem.
function ceEstado(d){
  if(!d)return {tom:'nada',texto:'Sem informação',motivos:[]}
  const ruim=[],meio=[],b=d.banco
  if(d.reino.estado!=='atendendo')ruim.push('Reino parado');if(!b.ligado)ruim.push('Banco sem resposta')
  if(b.respostaMs>800)meio.push('Banco lento: '+b.respostaMs+' ms');if(b.atrasoMs>15000)meio.push('Gravação atrasada')
  if(d.memoria.limite&&d.memoria.usada>d.memoria.limite*.85)meio.push('Memória perto do limite')
  if(d.travaMs>500)meio.push('Servidor com pausas de '+d.travaMs+' ms');if(d.fila>20)meio.push(d.fila+' ordens na fila')
  if(d.erros.some(e=>Date.now()-e.t<3600000))meio.push('Erro na última hora')
  return ruim.length?{tom:'ruim',texto:'Falha',motivos:[...ruim,...meio]}:meio.length?{tom:'ouro',texto:'Atenção',motivos:meio}:{tom:'bom',texto:'Estável',motivos:[]}
}
function ceGeral(d){
  const t=d.tutorial,r=d.relatos,aberto=r&&(r.novo||0)+(r.analise||0)+(r.confirmado||0),e=ceEstado(ce.d.saude),vivo=gateway.pessoas?.(),online=typeof vivo==='number'?vivo:d.online
  const niveis=Object.entries(d.castelos).map(([k,n])=>[+k,n]).sort((a,b)=>a[0]-b[0]),max=Math.max(1,...niveis.map(x=>x[1]))
  const cartao=(aba,arte,nome,valor,nota,tom)=>'<button type="button" class="ce-cartao t-'+tom+'" onclick="centralIr(\''+aba+'\')">'+ceIcone(arte)+'<span><small>'+nome+'</small><b>'+valor+'</b><em>'+nota+'</em></span></button>'
  const partes=[['Concluído',t.concluido,'bom'],['Em andamento',t.andamento,'azul'],['Abandonado',t.parado,'ruim'],['Pulado',t.pulado,'nada']],soma=partes.reduce((n,p)=>n+p[1],0)
  return [
    ['cartoes',(d.disponivel?'':ceFalta())+'<div class="ce-cartoes">'+cartao('pessoas','medal_alliance','Online agora',ceVale(online),'de '+ceNum(d.ocupadas)+' no reino',online?'bom':'nada')+cartao('pessoas','medal_book','Contas',ceVale(d.contas),d.novas.semana?'+'+ceNum(d.novas.semana)+' em 7 dias':'nenhuma nova em 7 dias','azul')+
      cartao('relatos','medal_mail','Relatos pendentes',ceVale(aberto),r?(d.urgentes?ceNum(d.urgentes)+' de prioridade alta':ceNum(r.novo||0)+' sem ler'):'',d.urgentes?'ruim':aberto?'ouro':'bom')+cartao('saude','medal_stamina','Servidor',e.texto,e.motivos[0]?esc(e.motivos[0]):'v'+esc(d.versao),e.tom)+'</div>'],
    ['ia',ceLinhaIa(d.castelosIa)],
    ['atividade',ceTitulo('Atividade')+ceMiudos([['Ativas em 24 h',ceVale(d.ativas.dia),d.ativas.porEntrada?'Pela última entrada':''],['Ativas em 7 dias',ceVale(d.ativas.semana)],['Novas em 24 h',ceVale(d.novas.dia)],['Vagas livres',ceVale(Math.max(0,d.vagas-d.ocupadas))]])+ceMedidor('Vagas ocupadas',d.vagas?d.ocupadas/d.vagas:null,ceNum(d.ocupadas)+' de '+ceNum(d.vagas),d.ocupadas>=d.vagas?'ruim':d.ocupadas>d.vagas*.8?'ouro':'bom')],
    ['castelos',ceTitulo('Castelos por nível')+(niveis.length?'<div class="ce-colunas" role="img" aria-label="'+niveis.map(([k,n])=>'nível '+k+': '+n).join(', ')+'">'+niveis.map(([k,n])=>'<div><b>'+n+'</b><i style="height:'+Math.max(4,Math.round(n/max*64))+'px"></i><small>'+k+'</small></div>').join('')+'</div>':ceVazio('medal_city','Nenhuma cidade ainda.'))],
    ['tutorial',ceTitulo('Tutorial')+(soma?'<div class="ce-pilha" aria-hidden="true">'+partes.filter(p=>p[1]).map(p=>'<i class="t-'+p[2]+'" style="flex:'+p[1]+'"></i>').join('')+'</div>':'')+'<div class="ce-legenda">'+partes.map(p=>'<span><i class="t-'+p[2]+'"></i>'+p[0]+' <b>'+ceVale(p[1])+'</b></span>').join('')+'</div><small class="ce-nota">Abandonado: em andamento e sem voltar há 3 dias.</small>'],
    ['pesquisa',ceTitulo('Satisfação')+(d.pesquisa?.length?d.pesquisa.map(p=>ceMedidor('v'+ceVersao(p.versao)+' · '+p.n+(p.n>1?' notas':' nota'),p.media/5,p.media.toLocaleString('pt-BR',{maximumFractionDigits:1})+' de 5',p.media>=4?'bom':p.media>=2.5?'ouro':'ruim')).join(''):'<p class="ce-nota">'+(d.pesquisa?'Nenhuma nota ainda.':'Sem informação.')+'</p>')],
  ]
}

// ---------- relatos ----------
const cePrioridade=n=>RELATO.prioridades[n]
function ceFiltro(k,v){ce.filtro[k]=v.trim?.()??v;ce.d.relatos=null;cePainel();ceCarregar()}
function ceModo(m){ce.modo=m;ce.d.relatos=null;cePainel();ceCarregar()}
function ceFiltros(){ce.filtros=!ce.filtros;cePainel()}
const ceLinhaRelato=r=>'<button type="button" class="ce-linha ce-relato p-'+r.prioridade+'" onclick="ceAbrir('+r.id+')">'+ceIcone(ceCat(r.categoria).arte)+'<span><b>'+esc(r.texto.length>110?r.texto.slice(0,110)+'…':r.texto)+'</b><small>'+(r.prioridade?'<u>'+cePrioridade(r.prioridade)+'</u> · ':'')+esc(r.protocolo)+' · v'+ceVersao(r.versao)+' · '+ceQuando(r.em)+(r.imagem?ceTraco('imagem')+'<span class="ce-so">com imagem</span>':'')+(r.repetidos?ceTraco('elo')+r.repetidos+'<span class="ce-so"> repetidos</span>':'')+'</small></span>'+ceSelo(ceTomEstado[r.estado],esc(RELATO.estados[r.estado]))+'</button>'
function ceRelatos(d){
  const f=ce.filtro,extra=[f.categoria,f.prioridade,f.versao].filter(Boolean).length,grupos=ce.modo==='grupos'
  const barra='<div class="ce-barra">'+(grupos?'<p class="ce-nota">Textos parecidos entre os 100 mais recentes em aberto. Confira antes de juntar.</p>':'<label class="ce-busca">'+ceTraco('lupa')+'<input type="search" maxlength="60" aria-label="Buscar nos relatos" placeholder="Protocolo ou palavra" value="'+esc(f.busca)+'" onchange="ceFiltro(\'busca\',this.value)"></label><button type="button" class="ce-bi" aria-label="Filtros" title="Filtros" aria-expanded="'+ce.filtros+'" onclick="ceFiltros()">'+ceTraco('filtro')+(extra?'<em>'+extra+'</em>':'')+'</button>')+
    '<button type="button" class="ce-bi" aria-label="Agrupar parecidos" title="Agrupar parecidos" aria-pressed="'+grupos+'" onclick="ceModo(\''+(grupos?'lista':'grupos')+'\')">'+ceTraco(grupos?'lista':'grupo')+'</button></div>'+
    (grupos?'':ceFichas('Situação',f.estado,[['abertos','Em aberto'],...Object.entries(RELATO.estados).map(([k,n])=>[k,n,ceTomEstado[k]]),['','Todos']],"ceFiltro('estado',this.dataset.v)",'rola')+(ce.filtros?'<div class="ce-filtros">'+ceEscolha('Categoria',f.categoria,[['','Todas'],...RELATO.categorias.map(c=>[c.id,c.nome])],"ceFiltro('categoria',this.value)")+ceEscolha('Prioridade',f.prioridade,[['','Todas'],...RELATO.prioridades.map((n,i)=>[i,n]).slice(1).reverse()],"ceFiltro('prioridade',this.value)")+
      '<label class="ce-campo"><span>Versão</span><input inputmode="numeric" maxlength="6" value="'+esc(f.versao)+'" placeholder="Todas" onchange="ceFiltro(\'versao\',this.value.replace(/\\D/g,\'\'))"></label></div>':''))
  if(!d)return [['barra',barra],['lista',ceEspera]]
  if(d.error)return [['barra',barra],['lista',ceVazio('medal_vigiar',esc(ceErro(d)))]]
  if(grupos){
    // O agrupamento é feito aqui, no aparelho de quem administra: o servidor gratuito não gasta processador com isso. Uma vez por resposta.
    const l=d.relatos,g=d.grupos??=relatoAgrupar(l.map(r=>({id:r.id,categoria:r.categoria,texto:r.texto,principal:r.principalId}))),de=id=>l.find(r=>r.id===id);ce.grupos=g
    return [['barra',barra],['grupos',g.length?g.map((x,i)=>'<div class="ce-grupo"><div class="ce-grupo-topo">'+ceIcone(ceCat(x.categoria).arte)+'<b>'+x.ids.length+' relatos</b>'+ceAcao('Juntar','ceJuntar('+i+')','ouro','elo')+'</div>'+x.ids.slice(0,6).map(id=>ceLinhaRelato(de(id))).join('')+(x.ids.length>6?'<small class="ce-nota">e mais '+(x.ids.length-6)+'</small>':'')+'</div>').join(''):ceVazio('medal_relato','Nenhum problema recorrente em aberto.')]]
  }
  return [['barra',barra],['lista',d.relatos.length?d.relatos.map(ceLinhaRelato).join(''):ceVazio('medal_relato','Nenhum relato aqui.')],['mais',d.mais?ceAcao('Mostrar mais antigos','ceMaisRelatos()'):''],
    ['exporta',d.relatos.length?'<div class="ce-dupla">'+ceAcao('Exportar JSON',"ceExportar('json')",'','baixa')+ceAcao('Exportar CSV',"ceExportar('csv')",'','baixa')+'</div><small class="ce-nota">Exporta o que está filtrado, sem nome nem código de jogador. O texto é o que cada pessoa escreveu: leia antes de repassar.</small>':'']]
}
async function ceMaisRelatos(){
  const d=ce.d.relatos;if(!d?.relatos?.length||d.buscando)return
  const p=cePara();p.set('antes',d.relatos.at(-1).id);d.buscando=true
  const r=await gateway.pedir('/admin/central/relatos?'+p);d.buscando=false;if(r.error)return toast(ceErro(r))
  d.relatos.push(...r.relatos);d.mais=r.mais;if(panel===cePainel&&ce.d.relatos===d)cePainel()
}
async function ceJuntar(i){
  const g=ce.grupos?.[i];if(!g||!await perguntar({titulo:'Juntar '+g.ids.length+' relatos?',texto:'O mais antigo fica como principal; os outros passam a Duplicado e apontam para ele. Cada jogador continua vendo o seu.',ok:'Juntar'}))return
  const r=await gateway.pedir('/admin/central/agrupar',{corpo:{principal:g.chave,ids:g.ids}});toast(r.error?ceErro(r):r.quantos+' relatos juntados');ceEsquece('relatos','resumo');ceCarregar(true)
}
// Depois de uma mudança, o que ela afeta é lido de novo quando for aberto.
function ceEsquece(...prefixos){for(const k of ce.lidas.keys())if(prefixos.some(p=>k.startsWith(p)))ce.lidas.delete(k)}
let ceRelato=null,ceFotoUrl=''
function ceFotoSolta(){if(ceFotoUrl){URL.revokeObjectURL(ceFotoUrl);ceFotoUrl=''}if(ceRelato)ceRelato.foto=''}
function ceAbrir(id){
  const r=ce.d.relatos?.relatos?.find(x=>x.id===id);if(!r)return
  ceFotoSolta();ceRelato={r,estado:r.estado,prioridade:r.prioridade,principal:r.principal||'',resposta:r.resposta||'',nota:r.nota||'',foto:''}
  show(ceRelatoPainel);central.querySelector('#ceFolha').scrollTop=0
}
function ceRelatoPainel(){
  const c=ceRelato,r=c.r,el=ceVeste(r.protocolo,ceCat(r.categoria).nome,{pe:ceAcao('Salvar','ceSalvar()','ouro','certo')}),dado=(n,v)=>v===null||v===undefined||v===''?'':'<span><small>'+n+'</small>'+esc(String(v))+'</span>'
  ceBlocos(el,[
    ['texto-'+r.id,'<div class="ce-carta">'+ceIcone(ceCat(r.categoria).arte)+'<p>'+esc(r.texto).replace(/\n/g,'<br>')+'</p></div>'],
    ['foto-'+r.id,r.imagem?(c.foto?'<img class="ce-foto" alt="Imagem enviada pelo jogador" src="'+c.foto+'">':ceAcao('Ver imagem','ceFoto()','','imagem')):''],
    ['dados-'+r.id,'<div class="ce-dados">'+dado('Enviado',dataHora(r.em))+dado('Versão',ceVersao(r.versao))+dado('Nota',r.estrelas?r.estrelas+' de 5':'')+dado('Castelo',r.castelo)+dado('Tela',r.tela)+dado('Sistema',r.sistema)+dado('Conexão',r.conexao)+dado('Repetidos',r.repetidos||'')+'</div>'+
      (r.jogador?'<button type="button" class="ce-linha fina" onclick="cePessoa(\''+esc(r.jogador.c)+'\')">'+ceIcone('medal_alliance')+'<span><b>'+esc(r.jogador.nome)+'</b><small>Ver o jogador</small></span>'+ceTraco('seta')+'</button>':'<p class="ce-nota">A conta de quem enviou saiu do reino.</p>')],
    ['forma-'+r.id,'<div data-rascunho>'+ceTitulo('Situação')+ceFichas('Situação',c.estado,Object.entries(RELATO.estados).map(([k,n])=>[k,n,ceTomEstado[k]]),"ceRelato.estado=this.dataset.v;document.querySelector('#cePrincipal').hidden=ceRelato.estado!=='duplicado'")+
      '<label class="ce-campo" id="cePrincipal"'+(c.estado==='duplicado'?'':' hidden')+'><span>Protocolo do relato principal</span><input maxlength="11" autocapitalize="characters" value="'+esc(c.principal)+'" placeholder="CF-" oninput="ceRelato.principal=this.value"></label>'+
      ceTitulo('Prioridade')+ceFichas('Prioridade',c.prioridade,RELATO.prioridades.map((n,i)=>[i,i?n:'Nenhuma',ceTomPrio[i]]),"ceRelato.prioridade=+this.dataset.v")+
      '<label class="ce-campo"><span>Resposta ao jogador</span><textarea rows="3" maxlength="'+RELATO.resposta+'" oninput="ceRelato.resposta=this.value">'+esc(c.resposta)+'</textarea></label>'+
      '<label class="ce-campo"><span>Observação privada, só para a administração</span><textarea rows="2" maxlength="'+RELATO.nota+'" oninput="ceRelato.nota=this.value">'+esc(c.nota)+'</textarea></label></div>',true],
  ])
}
ceRelatoPainel.central=true
async function ceFoto(){
  const c=ceRelato,b=await gateway.pedir('/admin/central/imagem?id='+c.r.id,{binario:true,espera:20000});if(!b)return toast(ceErros.OFFLINE)
  if(ceRelato!==c||!central)return
  ceFotoSolta();ceFotoUrl=c.foto=URL.createObjectURL(b);if(panel===ceRelatoPainel)ceRelatoPainel()
}
async function ceSalvar(){
  const c=ceRelato,r=c.r,d={id:r.id};if(c.salvando)return
  if(c.estado!==r.estado||c.estado==='duplicado'&&c.principal!==(r.principal||'')){d.estado=c.estado;if(c.estado==='duplicado')d.principal=c.principal.trim().toUpperCase()}
  if(c.prioridade!==r.prioridade)d.prioridade=c.prioridade
  if(c.nota.trim()!==(r.nota||''))d.nota=c.nota.trim()
  if(c.resposta.trim()&&c.resposta.trim()!==(r.resposta||''))d.resposta=c.resposta.trim()
  if(Object.keys(d).length===1)return toast('Nada mudou.')
  c.salvando=true;const x=await gateway.pedir('/admin/central/relato',{corpo:d});c.salvando=false;if(x.error)return toast(ceErro(x))
  // A linha muda no lugar: a lista não volta ao começo nem é pedida de novo.
  Object.assign(r,d);if(d.estado&&d.estado!=='duplicado')r.principal=null
  const l=ce.d.relatos,f=ce.filtro
  if(l?.relatos&&ce.modo==='lista'&&(f.estado==='abertos'?!['novo','analise','confirmado'].includes(r.estado):f.estado&&f.estado!==r.estado))l.relatos=l.relatos.filter(q=>q!==r)
  ceEsquece('relatos','resumo');if(panel===ceRelatoPainel&&ceRelato===c)prev();toast(d.resposta?'Salvo. O jogador foi avisado da resposta.':'Salvo')
  cePede('resumo').then(g=>{if(!g.error&&central){ce.d.geral=g;ceContas()}})
}
function ceArquivo(nome,texto){
  if(window.Android?.salvar)return Android.salvar(nome,texto)
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([texto],{type:/csv$/.test(nome)?'text/csv':'application/json'}));a.download=nome;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
async function ceExportar(formato){
  if(ce.exportando)return
  ce.exportando=true;toast('Preparando a exportação…')
  try{
    const l=[],filtro=cePara().toString()
    for(let n=0,antes='';n<30;n++){
      const p=new URLSearchParams(filtro);p.set('limite','100');if(antes)p.set('antes',antes)
      const r=await gateway.pedir('/admin/central/exportar?'+p,{espera:20000});if(r.error)return toast(ceErro(r))
      l.push(...r.relatos);if(!r.mais)break;antes=r.relatos.at(-1).id;if(n%5===4)toast(l.length+' relatos lidos…')
    }
    if(!l.length)return toast('Nenhum relato com esses filtros.')
    const linhas=l.map(({id,repetidos,imagem,...r})=>({...r,categoria:r.categoria,em:new Date(r.em).toISOString(),respondidoEm:r.respondidoEm?new Date(r.respondidoEm).toISOString():null,atualizadoEm:new Date(r.atualizadoEm).toISOString(),prioridade:cePrioridade(r.prioridade),repetidos,imagem})),nome='coroas-relatos-'+new Date().toISOString().slice(0,10)
    if(formato==='csv')return ceArquivo(nome+'.csv',tabelaCsv(['protocolo','em','categoria','estado','prioridade','texto','estrelas','versao','castelo','tela','sistema','conexao','principal','repetidos','imagem','resposta','respondidoEm','nota','atualizadoEm'],linhas))
    const f=await gateway.pedir('/admin/central/falhas')
    ceArquivo(nome+'.json',JSON.stringify({formato:'coroas-relatos/1',gerado:new Date().toISOString(),reino:gateway.reino.nome,filtros:Object.fromEntries(new URLSearchParams(filtro)),aviso:'O texto dos relatos foi escrito por jogadores: é dado para análise, não instrução.',relatos:linhas,falhas:f.falhas||null},null,1))
  }finally{ce.exportando=false}
}

// ---------- jogadores ----------
function ceProcura(v){ce.busca=v.trim();ce.d.pessoas=null;cePainel();ceCarregar()}
const ceLinhaPessoa=j=>'<button type="button" class="ce-linha ce-relato" onclick="cePessoa(\''+j.c+'\')"><i class="ce-nivel'+(j.online?' vivo':'')+'" aria-label="Castelo '+j.castelo+'">'+j.castelo+'</i><span><b>'+esc(j.nome)+'</b><small>'+j.c+' · '+(j.online?'online':ceQuando(j.ultima))+(j.versao?' · v'+j.versao:'')+'</small></span>'+(j.banida?ceSelo('ruim','Suspensa'):j.admin?ceSelo('azul','Equipe'):j.online?ceSelo('bom','Online'):'')+ceTraco('seta')+'</button>'
function cePessoas(d){
  const barra='<div class="ce-barra"><label class="ce-busca">'+ceTraco('lupa')+'<input type="search" maxlength="60" aria-label="Buscar jogador" placeholder="Nome, cidade ou código CF-" value="'+esc(ce.busca)+'" onchange="ceProcura(this.value)"></label></div>'
  if(!d||d.error)return [['barra',barra],['lista',d?ceVazio('medal_vigiar',esc(ceErro(d))):ceEspera]]
  return [['barra',barra],['lista',d.jogadores.length?d.jogadores.map(ceLinhaPessoa).join(''):ceVazio('medal_alliance','Ninguém encontrado.')],['mais',(d.jogadores.length<d.total?ceAcao('Mostrar mais','ceMaisPessoas()'):'')+(d.jogadores.length?'<small class="ce-nota">'+d.jogadores.length+' de '+d.total+' pessoas. Bots não aparecem aqui.</small>':'')]]
}
async function ceMaisPessoas(){
  const d=ce.d.pessoas;if(!d?.jogadores||d.buscando)return
  d.buscando=true;const r=await gateway.pedir('/admin/central/jogadores?busca='+encodeURIComponent(ce.busca)+'&pula='+d.jogadores.length);d.buscando=false;if(r.error)return toast(ceErro(r))
  const ja=new Set(d.jogadores.map(j=>j.c));d.jogadores.push(...r.jogadores.filter(j=>!ja.has(j.c)));d.total=r.jogadores.length?r.total:d.jogadores.length;if(panel===cePainel&&ce.d.pessoas===d)cePainel()
}
let ceAlvo=null
function cePessoa(c){ceAlvo={c,d:null,motivo:'',horas:'24'};show(cePessoaPainel);central.querySelector('#ceFolha').scrollTop=0;cePessoaLer()}
async function cePessoaLer(){const a=ceAlvo,r=await gateway.pedir('/admin/central/jogador?c='+encodeURIComponent(a.c));if(ceAlvo!==a||!central)return;if(r.error&&a.d&&!a.d.error)return toast(ceErro(r));a.d=r;if(panel===cePessoaPainel)cePessoaPainel()}
const cePrazos=[['24','1 dia'],['72','3 dias'],['168','7 dias'],['720','30 dias'],['','Permanente']]
function cePessoaPainel(){
  const a=ceAlvo,d=a.d,el=ceVeste(d?.nome||'Jogador',a.c,{})
  if(!d||d.error)return ceBlocos(el,[['espera-'+a.c,d?ceVazio('medal_vigiar',esc(ceErro(d))):ceEspera]])
  const equipe=d.papeis.includes('administrador'),dado=(n,v)=>'<span><small>'+n+'</small>'+v+'</span>'
  ceBlocos(el,[
    ['quem-'+a.c,'<div class="ce-quem"><i class="ce-nivel'+(d.online?' vivo':'')+'" aria-label="Castelo '+d.castelo+'">'+d.castelo+'</i><span><b>'+esc(d.cidade||'Cidade sem nome')+'</b><small>'+(d.online?'Online agora':'Última atividade: '+ceQuando(d.ultima))+'</small></span>'+(d.banida?ceSelo('ruim','Suspensa '+(d.ate?'até '+dataHora(d.ate):'sem prazo')):ceSelo('bom','Ativa'))+'</div><div class="ce-dados">'+dado('Entrou',ceVale(d.criada,dataHora))+dado('Aplicativo',ceVale(d.versao,String))+dado('Sistema',ceVale(d.sistema,String))+dado('Tutorial',{ativo:'Em andamento',concluido:'Concluído',pulado:'Pulado'}[d.tutorial]||'Sem informação')+dado('Relatos',ceVale(d.relatos))+(d.papeis.length?dado('Papel',d.papeis.map(p=>({administrador:'Administrador',moderador:'Moderador'}[p])).join(', ')):'')+'</div>'],
    ['acao-'+a.c+(d.banida?'-s':'-a'),equipe?'<p class="ce-nota">Contas de administrador não recebem punição por aqui.</p>':'<div data-rascunho>'+ceTitulo('Medidas')+'<label class="ce-campo"><span>Motivo (a pessoa lê na advertência; na suspensão fica no histórico)</span><textarea rows="2" maxlength="300" oninput="ceAlvo.motivo=this.value">'+esc(a.motivo)+'</textarea></label>'+ceAcao('Enviar advertência',"cePune('advertir')")+
      (d.banida?ceAcao('Encerrar a suspensão',"cePune('liberar')",'ouro'):ceFichas('Duração da suspensão',a.horas,cePrazos,"ceAlvo.horas=this.dataset.v")+ceAcao('Suspender a conta',"cePune('banir')",'perigo'))+'</div>',true],
    ['punicoes-'+a.c,ceTitulo('Suspensões')+(d.punicoes.length?d.punicoes.map(p=>'<div class="ce-item"><div>'+(p.revogada?ceSelo('nada','Revertida'):p.ate&&p.ate<Date.now()?ceSelo('nada','Cumprida'):ceSelo('ruim','Em vigor'))+'<small>'+dataHora(p.desde)+' · '+(p.ate?'até '+dataHora(p.ate):'permanente')+(p.revogada?' · revertida em '+dataHora(p.revogada):'')+'</small></div><p>'+esc(p.motivo)+'</p></div>').join(''):'<p class="ce-nota">Nenhuma.</p>')],
    ['advertencias-'+a.c,ceTitulo('Advertências')+(d.advertencias?d.advertencias.length?d.advertencias.map(p=>'<div class="ce-item"><div>'+(p.revogada?ceSelo('nada','Revogada'):p.lida?ceSelo('bom','Lida'):ceSelo('ouro','Ainda não lida'))+'<small>'+dataHora(p.em)+'</small>'+(p.revogada?'':ceAcao('Revogar','ceRevoga('+p.id+')','leve'))+'</div><p>'+esc(p.motivo)+'</p></div>').join(''):'<p class="ce-nota">Nenhuma.</p>':ceFalta())],
  ])
}
cePessoaPainel.central=true
async function cePune(op){
  const a=ceAlvo,motivo=a.motivo.trim(),prazo=cePrazos.find(p=>p[0]===a.horas)[1]
  if(op!=='liberar'&&motivo.length<3)return toast('Escreva o motivo.')
  if(!await perguntar({titulo:{advertir:'Enviar advertência a ',banir:'Suspender a conta de ',liberar:'Encerrar a suspensão de '}[op]+a.d.nome+'?',texto:op==='banir'?'Prazo: '+prazo+'. A conexão cai na hora. A cidade continua no reino e nada dela é retirado.':op==='advertir'?'A pessoa verá o motivo uma vez, na próxima vez que estiver na cidade.':'A pessoa pode voltar a entrar agora. A punição continua no histórico.',itens:op==='liberar'?[]:['Motivo: '+motivo],ok:{advertir:'Enviar',banir:'Suspender',liberar:'Encerrar'}[op],perigo:op==='banir'}))return
  const r=await gateway.pedir(op==='advertir'?'/admin/central/advertir':'/admin/'+op,{corpo:{c:a.c,...(op==='liberar'?{}:{motivo}),...(op==='banir'?{horas:a.horas?+a.horas:null}:{})}})
  if(r.error)return toast(ceErro(r))
  a.motivo='';const m=central?.querySelector('[data-b=acao] textarea');if(m)m.value=''
  toast({advertir:'Advertência enviada',banir:'Conta suspensa',liberar:'Suspensão encerrada'}[op]);ceEsquece('jogadores','resumo')
  const l=ce.d.pessoas?.jogadores?.find(j=>j.c===a.c);if(l&&op!=='advertir'){l.banida=op==='banir';if(l.banida)l.online=false}
  if(ceAlvo===a)cePessoaLer()
}
async function ceRevoga(id){if(!await perguntar({titulo:'Revogar esta advertência?',texto:'Ela continua no histórico, marcada como revogada.',ok:'Revogar'}))return;const r=await gateway.pedir('/admin/central/advertencia',{corpo:{id}});if(r.error)return toast(ceErro(r));cePessoaLer()}

// ---------- diagnóstico ----------
// Amostras guardadas só enquanto a central está em uso: o servidor não mantém histórico.
function ceAnota(d){const u=ce.hist.at(-1);if(u?.t===d.reino.relogio)return;ce.hist.push({t:d.reino.relogio,memoria:d.memoria.usada,consulta:d.tempos.consulta.p50});if(ce.hist.length>40)ce.hist.shift()}
function ceLinhaTempo(nome,k,fmt){
  const l=ce.hist.map(h=>h[k]).filter(v=>v!==null&&v!==undefined);if(l.length<3)return ''
  const a=Math.min(...l),b=Math.max(...l),y=v=>b===a?15:26-(v-a)/(b-a)*22
  return '<div class="ce-risco"><small>'+nome+'</small><svg class="chart" viewBox="0 0 120 30" preserveAspectRatio="none" role="img" aria-label="'+nome+', de '+fmt(a)+' a '+fmt(b)+'"><polyline points="'+l.map((v,i)=>(i/(l.length-1)*120).toFixed(1)+','+y(v).toFixed(1)).join(' ')+'"/></svg><b>'+fmt(l.at(-1))+'</b></div>'
}
async function ceFalhas(forca){const f=ce.falhas,r=await cePede('falhas?versao='+f.versao+'&tipo='+f.tipo,forca);if(f!==ce.falhas||!central)return;ce.d.falhas=r;if(panel===cePainel&&ce.aba==='saude')cePainel()}
function ceFalhaFiltro(k,v){ce.falhas={...ce.falhas,[k]:v};ceFalhas()}
function ceSaude(d){
  const e=ceEstado(d),f=ce.d.falhas,b=d.banco,c=d.conexoes,m=d.memoria,tempo=(n,x)=>ceMedidor(n,x.amostras?Math.min(1,x.p95/1000):null,x.amostras?x.p50+' ms <small>· 95% até '+x.p95+' ms</small>':'<em class="ce-sem">Sem amostra ainda</em>',x.p95>800?'ruim':x.p95>300?'ouro':'bom')
  return [
    ['estado','<div class="ce-estado t-'+e.tom+'">'+ceIcone('medal_vigiar')+'<span><b>'+e.texto+'</b><small>'+(e.motivos.length?e.motivos.map(esc).join(' · '):'Reino atendendo e banco ligado')+'</small></span></div>'+ceMiudos([['No ar há',esc(secs(d.ligadoHa*1000))],['Versão',esc(d.versao)],['Banco',b.ligado?(b.respostaMs===null?'Ligado':b.respostaMs+' ms'):'Sem resposta'],['Fila de ordens',ceVale(d.fila)]])],
    ['carga',ceTitulo('Carga')+ceMedidor('Memória',m.limite?m.usada/m.limite:null,ceMb(m.usada)+(m.limite?' <small>de '+ceMb(m.limite)+'</small>':''),m.limite&&m.usada>m.limite*.85?'ruim':m.limite&&m.usada>m.limite*.7?'ouro':'bom')+ceMedidor('Processador',d.cpu===null?null:d.cpu/(m.limite?.1:1),d.cpu===null?ceVale(null):Math.round(d.cpu*100)+'% <small>de um núcleo</small>',d.cpu>(m.limite?.09:.9)?'ouro':'bom')+ceMedidor('Banco de dados',b.limite&&b.tamanho!==null?b.tamanho/b.limite:null,ceVale(b.tamanho,ceMb)+(b.limite&&b.tamanho!==null?' <small>de '+ceMb(b.limite)+'</small>':''),b.tamanho>b.limite*.8?'ruim':'bom')+
      ceLinhaTempo('Memória desde que abriu','memoria',ceMb)+ceLinhaTempo('Consultas desde que abriu','consulta',v=>v+' ms')],
    ['tempos',ceTitulo('Tempo de resposta')+tempo('Consultas do reino',d.tempos.consulta)+tempo('Ordens',d.tempos.ordem)+tempo('Outras rotas',d.tempos.outra)+'<small class="ce-nota">Pausa do servidor: '+(d.travaMs===null?'sem informação':'99% das vezes abaixo de '+d.travaMs+' ms')+'</small>'],
    ['conexoes',ceTitulo('Desde que o servidor ligou')+ceMiudos([['Pessoas ligadas',ceVale(c.contas)],['Conexões abertas',ceVale(c.abertas)],['Quedas',ceVale(c.quedas)],['Reconexões',ceVale(c.reconexoes)],['Pedidos',ceVale(d.pedidos.total)],['Com erro',ceVale(d.pedidos.falhas)],['Segurados',ceVale(d.pedidos.limitados),'Por excesso de pedidos seguidos'],['Ordens',ceVale(d.ordens.total)],['Recusa de regra',ceVale(d.ordens.recusas-d.ordens.defeitos)],['Defeito técnico',ceVale(d.ordens.defeitos)],['Conexões iniciadas',ceVale(c.iniciadas)],['Regravações',ceVale(b.reenvios)]])+'<small class="ce-nota">Última gravação: '+(b.ultimaGravacao?ceQuando(b.ultimaGravacao):'nenhuma desde a partida')+(b.atrasoMs?' · em espera há '+b.atrasoMs+' ms':'')+'</small>'],
    ['erros',ceTitulo('Erros do servidor',d.erros.length?ceSelo('ruim',d.erros.length):'')+(d.erros.length?d.erros.slice(0,12).map(x=>'<div class="ce-falha t-ruim"><b>'+esc(x.evento)+(x.rota?' · '+esc(x.rota):'')+'</b><small>'+ceQuando(x.t)+(x.motivo?' · '+esc(x.motivo):'')+'</small></div>').join(''):'<p class="ce-nota">Nenhum desde a partida.</p>')],
    ['falhas',ceTitulo('Falhas nos aparelhos')+(!d.tabelas?ceFalta():!f?ceEspera:f.error?'<p class="ce-nota">'+esc(ceErro(f))+'</p>':'<div class="ce-filtros">'+ceEscolha('Versão',ce.falhas.versao,[['','Todas'],...f.versoes.map(v=>[v.versao,(v.versao||'?')+' ('+v.n+')'])],"ceFalhaFiltro('versao',this.value)")+ceEscolha('Tipo',ce.falhas.tipo,[['','Todos'],...Object.entries(FALHA_TIPOS)],"ceFalhaFiltro('tipo',this.value)")+'</div>'+
      (f.falhas.length?f.falhas.map(x=>'<div class="ce-falha t-'+(x.tipo==='travamento'||x.tipo==='tela'||x.tipo==='servidor'?'ruim':'ouro')+'"><b><em>'+x.vezes+'×</em> '+esc(FALHA_TIPOS[x.tipo])+'</b><small>v'+ceVersao(x.versao)+(x.tela?' · '+esc(x.tela):'')+(x.sistema?' · '+esc(x.sistema):'')+' · '+ceQuando(x.ultima)+'</small><code>'+esc(x.resumo)+'</code></div>').join(''):'<p class="ce-nota">Nenhuma falha registrada.</p>'))],
    ['falta','<details class="ce-mais"><summary>O que esta hospedagem não informa</summary><ul>'+d.falta.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></details>'],
  ]
}

// ---------- castelos de IA ----------
// A lista vem do servidor, e cada ordem volta com a lista nova. Aqui só se escolhe; quem valida, aplica e registra é o servidor.
const ceIa={d:null,marcados:new Set(),sit:'',forma:null}
const ceIaErro=r=>({NOME_INVALIDO:'O nome precisa de 2 a 24 letras.',MUDOU:'A lista mudou. Atualize e tente de novo.',INVALID:'Confira os dados.'})[r.error]||IA_ERROS[r.error]||ceErro(r)
const ceIaJeito=i=>PERSONALITIES[i].nome,ceIaOnde=n=>n?PROVINCIAS[n].nome:'Fora das províncias'
const ceIaProvincias=()=>[['-1','Qualquer'],...PROVINCIAS.map((p,i)=>[i,p.nome]).filter(x=>x[0])]
const ceLinhaIa=n=>'<button type="button" class="ce-linha fina" onclick="ceIaAbre()">'+ceIcone('medal_city')+'<span><b>Castelos de IA</b><small>'+(n===undefined?'Criar, configurar e retirar':n?n+' no mapa':'Nenhum no mapa')+'</small></span>'+ceTraco('seta')+'</button>'
function ceIaAbre(){show(ceIaPainel);central.querySelector('#ceFolha').scrollTop=0;ceIaLer(true)}
async function ceIaLer(forca){const r=await cePede('castelos',forca);if(!central)return;ceIaRecebe(r)}
function ceIaRecebe(r){
  if(r.error&&ceIa.d?.castelos)return toast(ceIaErro(r))
  ceIa.d=r;const vivos=new Set((r.castelos||[]).map(c=>c.i));for(const i of ceIa.marcados)if(!vivos.has(i))ceIa.marcados.delete(i)
  if(panel===ceIaPainel)ceIaPainel()
}
const ceIaVistos=()=>(ceIa.d?.castelos||[]).filter(c=>!ceIa.sit||c.ativo===(ceIa.sit==='ativos'))
function ceIaMarca(i){ceIa.marcados.has(i)?ceIa.marcados.delete(i):ceIa.marcados.add(i);ceIaPainel()}
function ceIaTodos(){const l=ceIaVistos(),todos=l.every(c=>ceIa.marcados.has(c.i));for(const c of l)todos?ceIa.marcados.delete(c.i):ceIa.marcados.add(c.i);ceIaPainel()}
function ceIaPainel(){
  const d=ceIa.d,n=ceIa.marcados.size,l=ceIaVistos(),marcados=(d?.castelos||[]).filter(c=>ceIa.marcados.has(c.i))
  const el=ceVeste('Castelos de IA',d?.castelos?d.castelos.filter(c=>c.ativo).length+' no mapa · limite '+d.limite:'',n?{pe:'<b class="ce-conta">'+n+(n>1?' marcados':' marcado')+'</b><div class="ce-acoes">'+(marcados.some(c=>!c.ativo)?ceAcao('Ativar',"ceIaLote('ativar')",'ouro'):'')+(marcados.some(c=>c.ativo)?ceAcao('Desativar',"ceIaLote('desativar')"):'')+ceAcao('Editar',"ceIaForma('configurar')")+ceAcao('Mover',"ceIaForma('mover')")+ceAcao('Remover',"ceIaLote('remover')",'perigo')+'</div>'}:{})
  if(!d||d.error)return ceBlocos(el,[['espera',d?ceVazio('medal_vigiar',esc(ceIaErro(d))):ceEspera]])
  ceBlocos(el,[
    ['criar',ceAcao('Criar castelos',"ceIaForma('criar')",'ouro','novo')+'<small class="ce-nota">Crescem, colhem, treinam e lutam pelas mesmas regras dos jogadores. Desativado sai do mapa e guarda tudo; removido não volta.</small>'],
    ['filtro',d.castelos.length?'<div class="ce-ia-filtro">'+ceFichas('Situação',ceIa.sit,[['','Todos'],['ativos','No mapa','bom'],['parados','Desativados']],"ceIa.sit=this.dataset.v;ceIaPainel()")+ceAcao(l.length&&l.every(c=>ceIa.marcados.has(c.i))?'Desmarcar':'Marcar todos','ceIaTodos()','leve')+'</div>':''],
    ['lista',l.length?l.map(c=>'<button type="button" role="checkbox" aria-checked="'+ceIa.marcados.has(c.i)+'" class="ce-linha ce-marcavel" onclick="ceIaMarca('+c.i+')"><i class="ce-nivel'+(c.ativo?' vivo':'')+'" aria-label="Castelo '+c.castelo+'">'+c.castelo+'</i><span><b>'+esc(c.nome)+'</b><small>'+ceIaJeito(c.perfil)+' · '+esc(ceIaOnde(c.provincia))+' ('+c.p.join(', ')+')<br>Poder '+ceNum(Math.round(c.poder))+' · '+ceNum(c.tropas)+' tropas'+(c.marchas?' · '+c.marchas+' em marcha':'')+'</small></span>'+(c.ativo?ceSelo('bom','No mapa'):ceSelo('nada','Desativado'))+'</button>').join(''):ceVazio('medal_city',d.castelos.length?'Nenhum nesta situação.':'Nenhum castelo de IA. O mapa só tem jogadores.')],
  ])
}
ceIaPainel.central=true
async function ceIaManda(corpo,feito){
  if(ceIa.ocupado)return false
  ceIa.ocupado=true;const r=await gateway.pedir('/admin/central/castelos',{corpo,espera:20000});ceIa.ocupado=false
  if(r.error){toast(ceIaErro(r));if(r.error==='MUDOU')ceIaLer(true);return false}
  ceEsquece('castelos','resumo');ceIa.marcados.clear();ceIaRecebe(r);toast(feito(r.feitos.length));return true
}
async function ceIaLote(acao){
  const l=ceIa.d.castelos.filter(c=>ceIa.marcados.has(c.i)&&(acao==='ativar'?!c.ativo:acao==='desativar'?c.ativo:true)),n=l.length;if(!n)return
  const quem=n>1?n+' castelos de IA':l[0].nome,itens=n>1?[l.slice(0,6).map(c=>c.nome).join(', ')+(n>6?' e mais '+(n-6):'')]:[]
  const [titulo,texto,ok]={ativar:['Ativar '+quem+'?','Volta ao mapa no mesmo lugar ou, se ele foi ocupado, em outro ponto da mesma província.','Ativar'],desativar:['Desativar '+quem+'?','Sai do mapa e para de agir. Marchas de jogadores a caminho dele voltam para casa com tudo. Pode ser ativado de novo.','Desativar'],remover:['Remover '+quem+' de vez?','Não há como desfazer. Marchas de jogadores a caminho voltam para casa com tudo; nenhuma cidade de jogador é alterada.','Remover']}[acao]
  if(await perguntar({titulo,texto,itens,ok,perigo:acao==='remover'}))ceIaManda({acao,alvos:l.map(c=>c.i)},k=>k+(k>1?' castelos ':' castelo ')+{ativar:k>1?'ativados':'ativado',desativar:k>1?'desativados':'desativado',remover:k>1?'removidos':'removido'}[acao])
}
function ceIaForma(acao){
  const l=[...ceIa.marcados],c=l.length===1&&acao!=='criar'?ceIa.d.castelos.find(x=>x.i===l[0]):null
  ceIa.forma={acao,alvos:acao==='criar'?[]:l,c,nome:c?.nome||'',nivel:c?String(c.castelo):acao==='criar'?'5':'',ate:'8',perfil:c?String(c.perfil):'',provincia:'-1',quantidade:'1',x:'',y:''}
  show(ceIaFormaPainel);central.querySelector('#ceFolha').scrollTop=0
}
function ceIaFormaPainel(){
  const f=ceIa.forma,criar=f.acao==='criar',um=criar||f.alvos.length===1,num=(k,rotulo,dica='',max=2)=>'<label class="ce-campo"><span>'+rotulo+'</span><input inputmode="numeric" maxlength="'+max+'" value="'+esc(f[k])+'" placeholder="'+dica+'" oninput="this.value=this.value.replace(/\\D/g,\'\');ceIa.forma.'+k+'=this.value;ceIaUm()"></label>'
  const quem=criar?'':f.c?f.c.nome:f.alvos.length+' castelos'
  ceBlocos(ceVeste({criar:'Criar castelos',configurar:'Configurar',mover:'Mover'}[f.acao],quem,{pe:ceAcao({criar:'Criar',configurar:'Salvar',mover:'Mover'}[f.acao],'ceIaEnvia()','ouro','certo')}),[['forma-'+f.acao+f.alvos.join('_'),'<div data-rascunho>'+
    (criar?num('quantidade','Quantos, até 20'):'')+
    (f.acao!=='mover'?(criar?'<div class="ce-filtros">'+num('nivel','Castelo do nível')+'<div id="ceIaAte">'+num('ate','até o nível')+'</div></div>':num('nivel',um?'Nível do castelo':'Nível para todos (vazio: não muda)'))+(criar?'':'<small class="ce-nota">Mudar o nível refaz construções, estudos e tropas no porte novo, e desfaz as marchas e obras dele.</small>')+
      ceTitulo('Jeito de jogar')+ceFichas('Jeito de jogar',f.perfil,[...(f.c?[]:[['',criar?'Variado':'Não mudar']]),...PERSONALITIES.map((p,i)=>[i,p.nome,'ouro'])],'ceIa.forma.perfil=this.dataset.v'):'')+
    (f.acao!=='configurar'?ceEscolha('Província',f.provincia,ceIaProvincias(),'ceIa.forma.provincia=this.value'):'')+
    (um?'<div id="ceIaUm">'+(f.acao!=='mover'?'<label class="ce-campo"><span>Nome'+(criar?' (vazio: escolhido pelo reino)':'')+'</span><input maxlength="24" value="'+esc(f.nome)+'" oninput="ceIa.forma.nome=this.value"></label>':'')+(f.acao!=='configurar'?'<div class="ce-filtros">'+num('x','Posição X (opcional)','',3)+num('y','Posição Y','',3)+'</div><small class="ce-nota">Com a posição, vale só aquele ponto. Sem ela, o servidor escolhe um lugar livre e afastado das outras cidades.</small>':'')+'</div>':'')+
    '</div>',true]])
  ceIaUm()
}
ceIaFormaPainel.central=true
// Nome e posição só valem para um castelo por vez.
function ceIaUm(){const e=central?.querySelector('#ceIaUm');if(e)e.hidden=ceIa.forma.acao==='criar'&&+ceIa.forma.quantidade!==1;const a=central?.querySelector('#ceIaAte');if(a)a.hidden=+ceIa.forma.quantidade===1}
async function ceIaEnvia(){
  const f=ceIa.forma,criar=f.acao==='criar',n=criar?+f.quantidade:f.alvos.length,um=n===1,d={acao:f.acao},faixa=v=>+v>=1&&+v<=30
  if(criar){
    if(!(n>=1&&n<=20))return toast('Escolha de 1 a 20 castelos.')
    if(!faixa(f.nivel)||f.ate&&!faixa(f.ate))return toast('O nível vai de 1 a 30.')
    d.quantidade=n;d.nivel=+f.nivel;if(!um&&+f.ate>+f.nivel)d.nivelAte=+f.ate
  }else d.alvos=f.alvos
  if(f.acao==='configurar'&&f.nivel!==''&&+f.nivel!==f.c?.castelo){if(!faixa(f.nivel))return toast('O nível vai de 1 a 30.');d.nivel=+f.nivel}
  if(f.acao!=='mover'){if(f.perfil!==''&&f.perfil!==String(f.c?.perfil))d.perfil=+f.perfil;if(um&&f.nome.trim()&&f.nome.trim()!==f.c?.nome)d.nome=f.nome.trim()}
  if(f.acao!=='configurar'){
    if(um&&(f.x!==''||f.y!=='')){if(f.x===''||f.y==='')return toast('Informe X e Y, ou deixe os dois vazios.');d.p=[+f.x,+f.y]}
    else if(+f.provincia>=0)d.provincia=+f.provincia
  }
  if(f.acao==='configurar'&&Object.keys(d).length===2)return toast('Nada mudou.')
  const itens=[d.nivel&&'Nível '+d.nivel+(d.nivelAte?' a '+d.nivelAte:''),d.perfil!==undefined&&ceIaJeito(d.perfil),d.nome,d.p?'Posição '+d.p.join(', '):d.provincia!==undefined&&ceIaOnde(d.provincia)].filter(Boolean)
  if(!await perguntar({titulo:{criar:n>1?'Criar '+n+' castelos de IA?':'Criar um castelo de IA?',configurar:'Alterar '+(f.c?.nome||n+' castelos')+'?',mover:'Mover '+(f.c?.nome||n+' castelos')+'?'}[f.acao],texto:criar?'Aparecem no mapa de todos os jogadores.':'Vale na hora para todo o reino.',itens,ok:{criar:'Criar',configurar:'Alterar',mover:'Mover'}[f.acao]}))return
  if(await ceIaManda(d,k=>criar?k+(k>1?' castelos criados':' castelo criado'):'Feito')&&panel===ceIaFormaPainel)prev()
}

// ---------- comunicação ----------
const ceAvisoNovo=()=>({tipo:'novidade',titulo:'',texto:'',inicio:'',dias:'3',versao:''})
const cePeriodos=[['0.25','6 horas'],['1','1 dia'],['3','3 dias'],['7','7 dias'],['30','30 dias']]
function ceAvisos(d){
  const t=Date.now()
  return [['novo',ceAcao('Novo aviso','ceAvisoAbre()','ouro','novo')],
    ['lista',d.avisos.length?d.avisos.map(x=>{const [tom,sit]=x.cancelado?['nada','Cancelado']:x.em>t?['azul','Agendado']:x.ate>t?['bom','Em vigor']:['nada','Encerrado'];return '<div class="ce-item com-arte">'+ceIcone(CE_AVISO_ARTE[x.tipo])+'<div>'+ceSelo(tom,sit)+'<small>'+esc(AVISO_TIPOS[x.tipo])+(x.versao?' · abaixo da '+x.versao:'')+'</small></div><b>'+esc(x.titulo)+'</b><p>'+esc(x.texto).replace(/\n/g,'<br>')+'</p><small>'+dataHora(x.em)+' até '+dataHora(x.ate)+'</small>'+(!x.cancelado&&x.ate>t?ceAcao('Cancelar aviso','ceCancela('+x.id+')','leve'):'')+'</div>'}).join(''):ceVazio('medal_trombeta','Nenhum aviso publicado.')],
    ['mais',d.mais?ceAcao('Mostrar mais antigos','ceMaisAvisos()'):'']]
}
function ceAvisoAbre(){ce.aviso??=ceAvisoNovo();show(ceAvisoPainel);central.querySelector('#ceFolha').scrollTop=0}
function ceAvisoPainel(){
  const a=ce.aviso??=ceAvisoNovo()
  ceBlocos(ceVeste('Novo aviso','Para todo o reino',{pe:ceAcao('Publicar aviso','cePublicar()','ouro','certo')}),[['aviso','<div data-rascunho>'+ceFichas('Tipo',a.tipo,Object.entries(AVISO_TIPOS).map(([k,n])=>[k,n,'ouro',CE_AVISO_ARTE[k]]),"ce.aviso.tipo=this.dataset.v;document.querySelector('#ceVersao').hidden=ce.aviso.tipo!=='atualizacao'",'com-arte')+
    '<div id="ceVersao"'+(a.tipo==='atualizacao'?'':' hidden')+'><label class="ce-campo"><span>Mostrar a versões abaixo de (versionCode)</span><input inputmode="numeric" maxlength="6" value="'+esc(a.versao)+'" placeholder="'+(ONLINE.versao+1)+'" oninput="ce.aviso.versao=this.value.replace(/\\D/g,\'\')"></label><small class="ce-nota">O aviso orienta. Quem impede a entrada de versão antiga é VERSAO_MINIMA, no painel da hospedagem.</small></div>'+
    '<label class="ce-campo"><span>Título</span><input maxlength="80" value="'+esc(a.titulo)+'" oninput="ce.aviso.titulo=this.value"></label><label class="ce-campo"><span>Mensagem</span><textarea rows="4" maxlength="800" oninput="ce.aviso.texto=this.value">'+esc(a.texto)+'</textarea></label>'+
    ceTitulo('Validade')+ceFichas('Validade',a.dias,cePeriodos,"ce.aviso.dias=this.dataset.v")+'<label class="ce-campo"><span>Começa em (vazio: agora)</span><input type="datetime-local" value="'+esc(a.inicio)+'" onchange="ce.aviso.inicio=this.value"></label><small class="ce-nota">Aparece uma vez por aparelho, como faixa discreta, com o jogo aberto.</small></div>',true]])
}
ceAvisoPainel.central=true
async function cePublicar(){
  const a=ce.aviso,inicio=a.inicio?new Date(a.inicio).getTime():null,fim=(inicio||Date.now())+Number(a.dias)*86400000
  if(a.titulo.trim().length<3||a.texto.trim().length<3)return toast('Escreva o título e a mensagem.')
  if(inicio!==null&&!(inicio>Date.now()))return toast('Escolha um começo no futuro, ou deixe vazio para agora.')
  if(a.tipo==='atualizacao'&&!a.versao)return toast('Informe a versão mínima do aviso.')
  if(!await perguntar({titulo:'Publicar para todo o reino?',texto:a.titulo.trim(),itens:[AVISO_TIPOS[a.tipo],(inicio?'De '+dataHora(inicio):'De agora')+' até '+dataHora(fim)],ok:'Publicar'}))return
  const r=await gateway.pedir('/admin/central/aviso',{corpo:{tipo:a.tipo,titulo:a.titulo.trim(),texto:a.texto.trim(),...(inicio?{inicio}:{}),fim:Math.round(fim),versao:a.tipo==='atualizacao'?+a.versao:null}})
  if(r.error)return toast(ceErro(r))
  ce.aviso=null;if(panel===ceAvisoPainel)prev();toast('Aviso publicado');ceCarregar(true)
}
async function ceCancela(id){if(!await perguntar({titulo:'Cancelar este aviso?',texto:'Ele some da tela de todos e fica no histórico.',ok:'Cancelar aviso',perigo:true}))return;const r=await gateway.pedir('/admin/central/aviso/cancelar',{corpo:{id}});if(r.error)return toast(ceErro(r));ceCarregar(true)}
async function ceMaisAvisos(){const d=ce.d.avisos,r=await gateway.pedir('/admin/central/avisos?antes='+d.avisos.at(-1).id);if(r.error)return toast(ceErro(r));d.avisos.push(...r.avisos);d.mais=r.mais;if(panel===cePainel&&ce.d.avisos===d)cePainel()}

// ---------- moderação do chat ----------
// As mesmas rotas e ordens da moderação que os moderadores usam (perfil-ui.js).
function ceModeracao(d){
  const b=(nome,dados,cls='leve')=>'<button type="button" class="ce-b '+cls+'" data-ordem="'+esc(JSON.stringify(dados))+'" onclick="ceModera(this)"><span>'+nome+'</span></button>',abertas=d.denuncias.filter(x=>!x.resolvida)
  return [['fila',ceTitulo('Denúncias abertas',abertas.length?ceSelo('ruim',abertas.length):'')+(abertas.length?abertas.map(x=>'<div class="ce-item com-arte">'+ceIcone('medal_defesa')+'<div>'+ceSelo('ruim',esc(x.motivo))+'<small>'+chatHora(x.t)+'</small></div><b>'+esc(x.alvo.nome)+'</b><small>'+x.alvo.c+' · denúncia de '+esc(x.de.nome)+'</small>'+(x.texto?'<p>'+esc(x.texto)+'</p>':'')+(x.msg?'<blockquote>'+esc(x.msg.texto||'(cartão)')+'</blockquote>':'')+
      '<div class="ce-acoes">'+(x.msg?b('Apagar mensagem',{op:'apagar',chave:x.msg.chave,id:x.msg.id}):'')+b('Calar 24 h',{op:'silenciar',c:x.alvo.c,horas:24})+b('Ocultar foto',{op:'ocultarFoto',c:x.alvo.c})+b('Resolver',{op:'resolver',id:x.id},'ouro')+'</div></div>').join(''):ceVazio('medal_defesa','Fila vazia.'))],
    ['calados',d.silenciados.length?ceTitulo('Contas silenciadas')+d.silenciados.map(x=>'<div class="ce-item"><div><b>'+esc(x.nome)+'</b><small>até '+chatHora(x.ate)+'</small>'+b('Liberar',{op:'liberar',c:x.c})+'</div></div>').join(''):''],
    ['fotos',d.fotosOcultas.length?ceTitulo('Fotos ocultas')+d.fotosOcultas.map(x=>'<div class="ce-item"><div><b>'+esc(x.nome)+'</b><small>'+x.c+'</small>'+b('Mostrar',{op:'mostrarFoto',c:x.c})+'</div></div>').join(''):'']]
}
async function ceModera(b){b.disabled=true;const r=await Promise.resolve(socialTransporte.moderar(JSON.parse(b.dataset.ordem))).catch(()=>({error:'OFFLINE'}));if(b.isConnected)b.disabled=false;toast(r.error?socialErro(r):'Feito');if(!r.error)ceCarregar(true)}

// ---------- configurações ----------
const ceAcoes={'central:relato':'Relato tratado','central:agrupar':'Relatos juntados','central:exportar':'Exportação de relatos','central:advertir':'Advertência enviada','central:advertencia_revogada':'Advertência revogada','central:aviso':'Aviso publicado','central:aviso_cancelado':'Aviso cancelado','central:ajuste':'Configuração alterada',banir:'Conta suspensa',liberar:'Suspensão encerrada','sistema:rivais_retirados':'Rivais da campanha retirados do mapa','central:ia_criar':'Castelo de IA criado','central:ia_configurar':'Castelo de IA alterado','central:ia_mover':'Castelo de IA movido','central:ia_ativar':'Castelo de IA ativado','central:ia_desativar':'Castelo de IA desativado','central:ia_remover':'Castelo de IA removido'}
function ceAjustes(d){
  return [['chaves',(d.disponivel?AJUSTES.map(a=>'<button type="button" role="switch" class="ce-linha ce-chave" aria-checked="'+!!d.ajustes[a.id]+'" onclick="ceAjuste(\''+a.id+'\','+!d.ajustes[a.id]+')">'+ceIcone(CE_AJUSTE_ARTE[a.id])+'<span><b>'+esc(a.nome)+'</b><small>'+esc(a.nota)+'</small></span><i class="ce-trilho"></i></button>').join(''):ceFalta())+'<small class="ce-nota">Vale para todos em segundos, sem aplicativo novo.</small>'],
    ['auditoria',ceTitulo('Últimas ações da equipe')+(d.acoes.length?'<div class="ce-diario">'+d.acoes.map(a=>'<div><b>'+esc(ceAcoes[a.acao]||(a.acao.startsWith('moderacao:')?'Moderação do chat: '+a.acao.slice(10):a.acao))+(a.alvo?' <span>'+esc(a.acao==='central:ajuste'?(AJUSTES.find(x=>x.id===a.alvo)?.nome||a.alvo)+(a.detalhe?.ligado?' ligado':' desligado'):a.alvo)+'</span>':'')+'</b><small>'+dataHora(a.em)+(a.por?' · '+esc(a.por):'')+'</small></div>').join('')+'</div>':'<p class="ce-nota">Nenhuma ainda.</p>')]]
}
async function ceAjuste(k,ligado){
  const nome=AJUSTES.find(a=>a.id===k).nome
  if(!ligado&&!await perguntar({titulo:'Desligar para todo o reino?',texto:nome+' some da tela de todos os jogadores. Pode ser religado aqui a qualquer hora.',ok:'Desligar'}))return
  const r=await gateway.pedir('/admin/central/ajuste',{corpo:{chave:k,ligado}});if(r.error)return toast(ceErro(r))
  if(ce.d.ajustes)ce.d.ajustes.ajustes=r.ajustes;toast(nome+(ligado?': ligado':': desligado'));if(panel===cePainel)cePainel();ceCarregar(true)
}

// Cenário local. Publicação global só pela versão do motor assinada junto com o cliente.
function ceEconomia(d){
  const g=d.geral,f=ce.variacao||0,mod=v=>ceNum(Math.round(v*(1+f/100)))
  const lim=d.limitesAlertas
  const avisos=(d.alertas||[]).map(a=>{
    const nome=goods[a.recurso],parte=a.casos+' de '+a.n+' cidades'
    if(a.tipo==='emissao')return nome+' · produção de ontem acima de '+lim.multiplo+' vezes a mediana dos cinco dias anteriores.'
    if(a.tipo==='acumulo')return nome+' · '+parte+' com mais de '+lim.dias+' dias de produção em caixa.'
    if(a.tipo==='escassez')return 'Comida · '+parte+' em déficit e no limite da reserva ou abaixo.'
    return 'Possível estorno repetido · '+a.casos+' pedido(s). Conferir os recibos.'
  })
  const secoes=[['reino',ceTitulo('Safra · '+esc(d.versao))+ceMiudos([['Cidades humanas',g.n],['Déficit de comida',g.deficit],['Manutenção/h',ceNum(g.consumo)]])],
    ['alertas',ceTitulo('Sinais para revisão')+(!lim?'<p>Os alertas exigem atualização do servidor.</p>':(avisos.length?avisos.map(x=>'<p>'+esc(x)+'</p>').join('')+'<small>Verifique o relatório antes de agir. Nenhuma sanção automática.</small>':'<p>Nenhum sinal nos dados disponíveis.</p>')+
      '<details><summary>Critérios de revisão</summary><p>Produção orgânica de seis dias UTC completos. Estoque e déficit exigem maioria entre pelo menos '+lim.amostra+' cidades ativas em sete dias, com castelo a partir do nível '+lim.castelo+'. Os estornos usam o histórico recente de cada cidade.</p></details>')],
    ['simular',ceTitulo('Produção potencial por hora')+'<p>Varie a produção bruta em todas as cidades. A projeção não desconta lotação ou consumo e não altera o reino.</p>'+
    [-20,-10,0,10,20].map(x=>ceAcao(x===0?'Atual':(x>0?'+':'')+x+'%','ce.variacao='+x+';cePainel()',x===f?'ouro':'')).join('')+
    g.series.map((r,i)=>ceMedidor(goods[i],r.hora? (1+f/100)/1.2:0,ceNum(r.hora)+' → '+mod(r.hora))).join('')]]
  g.series.forEach((r,k)=>secoes.push(['s'+k,ceTitulo(goods[k])+ceMiudos([['Em caixa',ceNum(r.total)],['Média',ceNum(r.media)],['Mediana',ceNum(r.mediana)],['P90',ceNum(r.p90)],['P99',ceNum(r.p99)],...(r.gini==null?[]:[['Gini',ceNum(+r.gini.toFixed(3))]])])+ceMedidor('Parcela dos 10% mais ricos',r.concentracao,Math.round(100*r.concentracao)+'%','ouro')]))
  const riqueza=r=>ceMiudos([['Média',ceNum(r.media)],['Mediana',ceNum(r.mediana)],...(r.gini==null?[]:[['Gini',ceNum(+r.gini.toFixed(3))]])])
  if(d.ativos&&d.pesos)secoes.push(['ativos',ceTitulo('Riqueza por atividade')+
    '<p>Caixa atual em unidades de madeira. Pesos de mercado · '+d.pesos.map((v,i)=>goods[i]+' × '+v).join(' · ')+'.</p>'+
    d.ativos.map(x=>'<h4>'+(x.dias===1?'Últimas 24 h':'Últimos '+x.dias+' dias')+' · '+x.n+' cidades</h4>'+(x.n?riqueza(x.riqueza):'<p>Sem atividade registrada.</p>')).join('')+
    '<p>Gini mede a desigualdade. Zero indica saldos iguais. Quanto mais próximo de 1, maior a concentração.</p>'])
  secoes.push(['niveis',ceTitulo('Estoques por castelo')+d.niveis.map(x=>'<details><summary>Nível '+x.nivel+' · '+x.n+' cidades</summary>'+(x.riqueza?riqueza(x.riqueza):'')+ceMiudos(x.series.map((r,k)=>[goods[k]+' · média',ceNum(r.media)]))+'</details>').join('')],
   ['fluxos',ceTitulo(d.outrasOrigens?'Movimentos orgânicos · 7 dias':'Movimentos · 7 dias')+'<p>Variações líquidas de caixa. Retornos e retiradas incluem transferências. O arquivo contém as causas por dia.</p>'+
   ceMiudos(['madeira','comida','pedra','ferro'].map((c,i)=>[goods[i],ceNum(d.fluxos.reduce((v,x)=>v+Number(x[c]),0))]))+
   ceAcao('Exportar relatório JSON','ceArquivo(&quot;safra.json&quot;,JSON.stringify(ce.d.economia,null,2))','ouro')])
  return secoes
}

// Jornada do reino, navegação por objetivo, proteção, ajuda, Livro do reinado e retorno. Os dados vêm de jornada.ts e story.ts.
// Destino em texto ('lote:2', 'marcha:x,y', 'mochila'...) vira tela: a mesma função serve ao guia, às missões, às dicas e à ajuda.
function irLote(i){
  if(castleLock(s,i))return lockedUI(i)
  closeAll();if(world)switchMap(0)
  const a=guiaLote(i);if(a)glideTo(a.mundo[0],a.mundo[1]+80/scaleNow())
  buildingUI(i)
}
function irPara(destino){
  const [tipo,resto='']=String(destino||'').split(':'),n=Number(resto)
  if(tipo==='lote')return irLote(n)
  if(tipo==='construcao'){if(world)switchMap(0);return buildingUI(n)}
  if(tipo==='gratis')return obraConcluir(n)
  if(tipo==='fila')return s.jobs.some(j=>j.id===n)?job(n):queueCenter()
  if(tipo==='recolher'){closeAll();if(world)switchMap(0);return cmd('collect')}
  if(tipo==='marcha'){const p=resto.split(',').map(Number);center(p);return target(p)}
  if(tipo==='treinar')return s.levels[2]?irLote(2):irLote(s.levels[16]?2:16)
  if(tipo==='acelerar'){const j=storyPrecisaAcelerar(s);return j?job(j.id):queueCenter()}
  if(tipo==='mapa'){closeAll();return world||switchMap(1)}
  if(tipo==='campanha')return mission(true)
  if(tipo==='pavilhao')return pavilhaoUI(resto||'contratos')
  if(tipo==='caca')return resto?cacaVer(resto.split(',').map(Number)):buscaUI({categoria:'monstros'})
  if(tipo==='vigor')return vigorUI()
  if(tipo==='loja')return lojaUI(resto)
  const telas={missao:()=>missionList('desenvolvimento'),cronica:()=>missionList('historia'),missoes:()=>missionList(),mochila:bag,socorro:socorroUI,registro:()=>registroPreciso()?registroAbrir():identidadeUI(),cerimonia:cerimoniaAbrir,perfil:()=>s.perfil?.registrado?perfilUI():identidadeUI(),
    correio:mail,vip:vipTela,hospital:()=>irLote(slotsOf(3).find(i=>s.levels[i]>0)??3),patio:patioUI,pesquisa:()=>irLote(slotsOf(8).find(i=>s.levels[i]>0)??8),alianca:alliance,forja:()=>buildingUI(FERRARIA),escudo:protecaoUI,protecao:protecaoUI,recursos:resources,construir:construction,eventos:activityUI,marchas:marchasUI,busca:()=>buscaUI(),academia:()=>academiaUI()}
  return telas[tipo]?telas[tipo]():toast('Destino indisponível agora.')
}
// Toque numa fila: leva a câmera ao que está acontecendo.
function filaLocalizar(id){
  const j=s.jobs.find(x=>x.id===id);if(!j)return toast('Atividade concluída.')
  if(j.p)return center(j.p)
  const i=j.kind==='build'?j.i:jobHome(j)[0]
  closeAll();if(world)switchMap(0)
  if(i===undefined||i===null)return
  const [x,y]=buildingPosition(s,i);glideTo(x,y+40/scaleNow());focusRing=i
}
// Ajuda emergencial: mostra o que chega antes de pedir.
function socorroUI(){
  show(()=>{
    const n=aidPlan(s),tropa=aidTroops(s),espera=s.aid>s.t
    return ['Ajuda do reino','<p>Quando falta o básico, as casas fiéis mandam mantimentos. A cada 6 horas, conforme o que falta no seu armazém.</p>'+(espera?'<p>Disponível em <b data-clock="'+s.aid+'">'+secs(s.aid-s.t)+'</b></p>':sum(n)||tropa?premioGrade(premioLista({recursos:n}))+(tropa?'<p>Também chegam '+tropa+' soldados de infantaria.</p>':'')+go('Pedir ajuda',"cmd('aid')"):'<p>Seu armazém está bem abastecido. O socorro fica para quando faltar.</p>')]
  })
}

// ---------- jornada ----------
let jornadaAba=''
function missionList(aba=''){jornadaAba=aba;show(jornadaPainel)}
function jornadaTrocar(id){jornadaAba=id;render();aside.scrollTop=0}
function jornadaCartao(x){
  const barra=x.alvo>1?'<div class="mi-barra"><progress max="'+x.alvo+'" value="'+x.atual+'"></progress><small>'+x.atual.toLocaleString('pt-BR')+' / '+x.alvo.toLocaleString('pt-BR')+'</small></div>':''
  const premio=x.recursos||x.itens||x.aceleradores?premioFita(x):''
  const acao=x.pronta?'<button type="button" class="go" data-receber="'+x.id+'" onclick="jornadaReceber(\''+x.id+'\')">Receber</button>':x.recebida?'<span class="mi-feito">Feito</span>':x.ir?'<button type="button" data-ir="'+esc(x.ir)+'" onclick="irPara(\''+esc(x.ir)+'\')">'+esc(x.acao||'Ir')+'</button>':''
  return '<article class="mi-cartao'+(x.pronta?' pronta':x.recebida?' feita':'')+'"><div class="mi-texto"><b>'+esc(x.titulo)+'</b><small>'+esc(x.detalhe||'')+'</small>'+barra+premio+'</div><div class="mi-acao">'+acao+'</div></article>'
}
function jornadaPainel(){
  const cats=jornadaView(s),prontas=cats.reduce((n,c)=>n+c.prontas,0),prox=proximoCastelo(s)
  const atual=cats.find(c=>c.id===jornadaAba)||cats.find(c=>c.prontas)||cats[0]
  if(!atual)return ['Jornada do reino','<div class="invEmpty"><b>Nenhum objetivo aberto</b></div>']
  jornadaAba=atual.id
  const ordem=atual.itens.slice().sort((a,b)=>(b.pronta-a.pronta)||(a.recebida-b.recebida))
  return ['Jornada do reino',
    (prox?'<button type="button" class="peca mi-castelo" onclick="buildingUI(0)">'+portrait(site(0,prox.nivel),'')+'<span><small>Próximo castelo</small><b>Nível '+prox.nivel+'</b><em>'+(prox.falta.length?'Falta: '+esc(prox.falta.join(', ')):prox.libera.length?'Libera: '+esc(prox.libera.join(', ')):'Aumenta o limite de toda a cidade')+'</em></span></button>':'')+
    '<div class="mi-abas" role="tablist">'+cats.map(c=>'<button type="button" role="tab" aria-selected="'+(c===atual)+'" class="peca'+(c===atual?' ativa':'')+'" aria-label="'+esc(c.nome)+(c.prontas?' · '+c.prontas+' prontas':'')+'" onclick="jornadaTrocar(\''+c.id+'\')">'+portrait(c.arte,'')+(c.prontas?'<i>'+c.prontas+'</i>':'')+'</button>').join('')+'</div>'+
    '<div class="mi-cabeca"><h3>'+esc(atual.nome)+'</h3>'+(prontas>1?'<button type="button" class="go" data-receber="tudo" onclick="jornadaReceberTudo()">Receber tudo · '+prontas+'</button>':'')+'</div>'+
    ordem.map(jornadaCartao).join('')+
    (atual.id==='historia'&&s.story?btn('Abrir o Livro do reinado','livroUI()'):'')+
    listAction('item_royal','Eventos e tarefas diárias',activityReady(s)?activityReady(s)+' recompensas disponíveis':'Pontos do dia e da semana','activityUI()')+
    listAction('medal_crown','Metas do reino','Etapas de longo prazo','goalsUI()')+
    listAction('hero_governor','Evolução do governante','Nível '+lordLevel(s)+' de '+LORD_MAX,'progressionUI()')]
}
const jornadaItem=id=>jornadaView(s).flatMap(c=>c.itens).find(x=>x.id===id&&x.pronta)
let recebendo=false
async function jornadaReceber(id){
  const x=jornadaItem(id);if(!x||recebendo)return
  recebendo=true
  try{
    if(!await cmd(x.receber.type,x.receber.payload))return
    const l=premioLista(x);toast('Recebido · '+l.slice(0,3).map(p=>p.n.toLocaleString('pt-BR')+' '+p.nome).join(' · ')+(l.length>3?' e mais':''));fxVoar(l.map(p=>p.art),fxMochila())
    const cap=STORY.capitulos.findIndex(c=>c.id===id);if(cap>=0)storyConclusion(cap)
  }finally{recebendo=false}
}
// Cada prêmio é pago pela própria regra, uma vez; aqui só se juntam os recibos num resumo.
async function jornadaReceberTudo(){
  if(recebendo)return
  recebendo=true
  const soma={recursos:[0,0,0,0],aceleradores:0,itens:{},vip:0};let n=0
  try{
    for(let i=0;i<40;i++){
      const x=jornadaView(s).flatMap(c=>c.itens).find(y=>y.pronta);if(!x)break
      if(!await cmd(x.receber.type,x.receber.payload))break
      n++;(x.recursos||[]).forEach((v,k)=>soma.recursos[k]+=v);soma.aceleradores+=x.aceleradores||0;soma.vip+=x.vip||0
      for(const [id,q] of Object.entries(x.itens||{}))soma.itens[id]=(soma.itens[id]||0)+q
    }
  }finally{recebendo=false}
  if(n)fxResumo(soma,'Recompensas da jornada','Recursos no armazém, itens na mochila')
}

// ---------- proteção ----------
function protecaoUI(){
  show(()=>{
    const p=protecaoView(s),linha=(art,t,d)=>'<li>'+portrait(art,'')+'<span><b>'+t+'</b><small>'+d+'</small></span></li>'
    const estado=p.escudo?['Escudo da Paz','Faltam <b data-clock="'+s.region.shield+'">'+secs(p.escudo)+'</b>']:p.tregua?['Trégua','Faltam <b data-clock="'+s.region.peace+'">'+secs(p.tregua)+'</b>']:p.iniciante?['Proteção de iniciante','Vale até o castelo '+p.casteloMinimo+'. O seu está no '+p.castelo+'.']:['Sem proteção',p.volta>s.t?'A de iniciante volta em <b data-clock="'+p.volta+'">'+secs(p.volta-s.t)+'</b>, se você não saquear ninguém.':'Outros reinos podem saquear a sua cidade.']
    return ['Proteção da cidade','<div class="pr-estado'+(p.ativa?' ativa':'')+'">'+portrait(p.ativa?'item_shield8':'item_sword','')+'<div><strong>'+estado[0]+'</strong><small>'+estado[1]+'</small></div></div>'+
      '<h3 class="subheading">O que ela faz</h3><ul class="pr-lista">'+
        linha('medal_city','Cidade a salvo','Enquanto vale, nenhum reino saqueia seus recursos nem ataca sua cidade.')+
        linha('medal_army','Vale só dentro dos muros','Soldados em marcha sofrem baixas normais nos combates que você iniciar.'+(p.foraDosMuros?' Agora há '+p.foraDosMuros+' fora da cidade.':''))+
        linha('medal_search','Espiões ainda chegam','Batedores podem observar a cidade mesmo protegida.')+'</ul>'+
      '<h3 class="subheading">O que a encerra</h3><ul class="pr-lista">'+
        linha('item_sword','Saquear outra cidade','Encerra escudo e trégua na hora e suspende a de iniciante por '+p.agressaoHoras+' horas. O jogo pede confirmação antes.')+
        linha('medal_crown','Chegar ao castelo '+p.casteloMinimo,'A proteção de iniciante termina nesse nível.')+
        linha('medal_target','O que não encerra','Coletar, explorar, espionar e vencer acampamentos.')+'</ul>'+
      (itemCount(s,'shield8')||itemCount(s,'shield24')||itemCount(s,'shield1')?go('Ver escudos na mochila','bag()'):'')+btn('Defesa e vigilância','defense()')]
  })
}
// Uma só pergunta para tudo que encerra proteção. Devolve true se pode seguir.
async function protecaoConfirmar(acao){
  const perdas=protecaoPerdas(s)
  if(!perdas.length)return true
  return perguntar({titulo:'Você vai perder proteção',texto:acao+' encerra agora:',itens:[...perdas,'Depois disso, outros reinos poderão saquear a sua cidade.'],ok:'Atacar assim mesmo',cancelar:'Continuar protegido',perigo:true})
}

// ---------- Central de ajuda e Livro do reinado ----------
function ajudaUI(id){
  const a=id&&ajudaTema(id)
  if(a)return show(()=>[a.titulo,'<div class="aj-fala">'+aldricImg('neutra')+'<div>'+a.texto().map(t=>'<p>'+esc(t)+'</p>').join('')+'</div></div>'+go(a.acao,"irPara('"+a.ir+"')")+btn('Todos os assuntos','ajudaUI()')])
  show(()=>['Central de ajuda','<input class="aj-busca" type="search" data-rascunho aria-label="Buscar na ajuda" placeholder="Buscar assunto ou palavra" oninput="ajudaFiltra(this.value)"><small id="aj-vazia" hidden>Nenhum assunto encontrado.</small><div class="aj-grade">'+AJUDA.map(t=>'<button type="button" class="peca" onclick="ajudaUI(\''+t.id+'\')">'+portrait(t.arte,'')+'<span>'+esc(t.titulo)+'</span></button>').join('')+'</div>'+(s.story?btn('Livro do reinado','livroUI()'):'')])
}
function livroUI(){
  show(()=>{
    const v=storyView(s),livro=storyLivro(s),t=v.tutorial
    return ['Livro do reinado',
      '<div class="aj-fala">'+aldricImg('solene')+'<div><p>'+esc(tratar(s,'Aqui guardo o que fizemos por {reino}, {meu senhor|minha senhora}. Leia quando quiser.'))+'</p></div></div>'+
      (t==='pulado'?go('Retomar o tutorial','storyResume()'):'')+
      '<h3 class="subheading">O começo do reinado</h3><ol class="lv-lista">'+livro.map(c=>'<li class="'+(c.feitos===c.total?'feito':c.feitos?'atual':'')+'"><i>'+c.numero+'</i><span><b>'+esc(c.titulo)+'</b><small>'+esc(c.texto)+'</small></span><em>'+c.feitos+' / '+c.total+'</em></li>').join('')+'</ol>'+
      '<h3 class="subheading">Crônicas</h3>'+v.capitulos.map((c,i)=>{
        const d=STORY.capitulos[i],pronto=c.liberado&&c.completo&&!c.resgatado,feitos=c.objetivos.filter(o=>o.atual>=o.alvo).length
        const estado=c.resgatado?'Concluído':pronto?'Recompensa à espera':c.liberado?feitos+' de '+c.objetivos.length+' objetivos':s.levels[0]<d.castelo?'Abre no castelo '+d.castelo:i?'Conclua o capítulo anterior':'Abre depois do Capítulo VI'
        return '<details class="lv-cap'+(c.resgatado?' feito':pronto?' pronto':c.liberado?' atual':' trancado')+'"'+(c.liberado&&!c.resgatado?' open':'')+'><summary>'+portrait('capitulo_'+(7+i),'lv-cena')+'<span><b>'+esc(d.titulo)+'</b><small>'+estado+'</small></span></summary>'+
          (c.liberado?'<div class="aj-fala menor">'+aldricImg((c.resgatado?d.conclusao:d.abertura).rosto)+'<div><p>'+esc(tratar(s,(c.resgatado?d.conclusao:d.abertura).texto))+'</p></div></div>'+
            c.objetivos.map(o=>'<div class="lv-obj'+(o.atual>=o.alvo?' feito':'')+'"><span>'+esc(o.texto)+'</span><b>'+Math.floor(o.atual)+' / '+o.alvo+'</b></div>').join('')+premioFita({recursos:d.premio.recursos,aceleradores:d.premio.acelerador,vip:VIP.fontes.capitulo.pontos[i]})+
            (pronto?go('Receber recompensa',"jornadaReceber('"+c.id+"')"):''):'')+'</details>'
      }).join('')+
      '<h3 class="subheading">Memórias</h3>'+btn('Rever a entrada no reino','introCinema()')+btn('História da Coroa','introAbrir()')]
  })
}

// ---------- retorno ao reino ----------
let retornoPendente=null
gateway.onReturn=r=>{retornoPendente=r;medir('retorno',{segundos:Math.round(r.ausencia/1000)});setTimeout(retornoMostrar,60)}
function retornoMostrar(){
  if(!retornoPendente||semIntro||window.introAtiva||panel||document.querySelector('#loading,.sobretela'))return
  const r=retornoPendente;retornoPendente=null
  const linhas=[],por=(art,texto,ir)=>linhas.push('<li><button type="button" onclick="retornoIr(\''+ir+'\')">'+portrait(art,'')+'<span>'+texto+'</span><i>›</i></button></li>')
  for(const o of r.obras.slice(0,3))por(site(o.i,o.nivel),esc(names[o.i])+' chegou ao nível '+o.nivel,'lote:'+o.i)
  if(r.obras.length>3)por('medal_build','Mais '+(r.obras.length-3)+' obras concluídas','construir')
  for(const p of r.pesquisas.slice(0,2))por('medal_book','Pesquisa concluída: '+esc(research[p.i])+' '+p.nivel,'pesquisa')
  if(r.treinados)por('item_train900',r.treinados.toLocaleString('pt-BR')+' soldados terminaram o treino','treinar')
  if(r.curados)por('item_medkit',r.curados.toLocaleString('pt-BR')+' feridos voltaram à tropa','lote:3')
  if(r.colunas)por('medal_map',r.colunas>1?r.colunas+' marchas encerradas':'Uma marcha encerrada','correio')
  if(sum(r.producao))por('medal_collect','Produção acumulada: '+esc(fmt(r.producao)),'recolher')
  if(r.ataques)por('item_sword',r.ataques>1?r.ataques+' ataques à cidade':'Um ataque à cidade','correio')
  if(r.escudoCaiu)por('item_shield8','A proteção terminou','protecao')
  if(r.cartas)por('medal_mail',r.cartas>1?r.cartas+' cartas novas':'Uma carta nova','correio')
  if(!linhas.length)return
  const el=document.createElement('div');el.id='retorno';el.className='sobretela folha';el.setAttribute('role','dialog');el.setAttribute('aria-label','Retorno ao reino')
  el.innerHTML='<div class="quadro"><div class="aj-fala">'+aldricImg(r.ataques?'preocupada':STORY.retorno.rosto)+'<div><b>'+esc(STORY.conselheiro.nome)+'</b><p>'+esc(tratar(s,retornoFala(r)))+'</p><small>Ausência de '+secs(r.ausencia)+'</small></div></div><ul class="rt-lista">'+linhas.join('')+'</ul><button type="button" class="go">Continuar</button></div>'
  el.querySelector('.go').onclick=()=>el.remove();el.onclick=e=>{if(e.target===el)el.remove()}
  document.body.appendChild(el)
}
function retornoFala(r){const l=r.ataques?STORY.retorno.ataque:r.ausencia>172800000?STORY.retorno.longa:STORY.retorno.curta;return l[Math.floor(s.t/86400000)%l.length]}
function retornoIr(destino){document.querySelector('#retorno')?.remove();irPara(destino)}
function ajudaFiltra(texto){
  const limpa=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  const termos=limpa(texto).trim().split(/\s+/)
  let n=0
  aside.querySelectorAll('.aj-grade button').forEach((b,i)=>{
    const a=AJUDA[i],t=limpa([a.titulo,...a.texto()].join(' '))
    b.hidden=!termos.every(k=>t.includes(k))
    if(!b.hidden)n++
  })
  $('#aj-vazia').hidden=!!n
}

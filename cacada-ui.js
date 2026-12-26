// Telas das caçadas: vigor, alvo, tropas, busca, pavilhão de caça, chefes e relatório. As contas são sempre do motor (cacadas.ts, vigor.ts).
const cacaLiberada=()=>typeof CACA==='object'&&s.levels[0]>=CACA.castelo
const cacaHora=ms=>{const t=new Date(ms);return t.toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'2-digit'})+' '+t.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}
const cacaPct=(v,c=0)=>(v*100).toFixed(c).replace('.',',')+'%'
const CACA_COR=['facil','media','dificil','perigo','fora']
const cacaGrauTexto=['Desconhecida','Avistada','Estudada','Conhecida','Dominada','Lendária']

// ---------- vigor ----------
function vigorHud(){
  if(!cacaLiberada())return ''
  const v=vigorInfo(s),p=Math.min(1,v.livre/v.maximo)
  return '<button type="button" class="vigor-hud'+(v.cheio?' cheio':v.livre<5?' vazio':'')+'" aria-label="Vigor '+v.livre+' de '+v.maximo+'" data-hint="Vigor '+v.livre+' / '+v.maximo+'" onclick="vigorUI()">'+portrait('medal_stamina','')+'<span class="vg-trilho"><i style="width:'+Math.round(p*100)+'%"></i><b>'+v.livre+'</b></span></button>'
}
function vigorUI(){show(vigorPainel)}
function vigorPainel(){
  const v=vigorInfo(s),pocoes=itemCatalog.filter(d=>d.kind==='vigor'),tem=pocoes.filter(d=>itemCount(s,d.id)>0)
  const barra='<div class="vg-barra'+(v.total>v.maximo?' extra':'')+'"><i style="width:'+Math.min(100,v.livre/v.maximo*100)+'%"></i>'+(v.reserva?'<em style="left:'+Math.min(100,v.livre/v.maximo*100)+'%;width:'+Math.min(100,v.reserva/v.maximo*100)+'%"></em>':'')+'<b>'+v.livre+' / '+v.maximo+'</b></div>'
  return ['Vigor',
    '<div class="vg-topo">'+portrait('medal_stamina','vg-arte')+'<div><small>Fôlego das suas tropas para as caçadas</small>'+barra+
      (v.reserva?'<small class="vg-nota">'+v.reserva+' em marcha: só é gasto se houver luta.</small>':'')+'</div></div>'+
    '<div class="stat-strip"><div><small>Próximo ponto</small><b>'+(v.cheio?'Cheio':'<span data-clock="'+(s.t+v.proximoMs)+'">'+secs(v.proximoMs)+'</span>')+'</b></div><div><small>Barra cheia</small><b>'+(v.cheio?'Agora':'<span data-clock="'+(s.t+v.cheioMs)+'">'+secs(v.cheioMs)+'</span>')+'</b></div><div><small>Poções hoje</small><b>'+v.bebido+' / '+v.porDia+'</b></div></div>'+
    '<h3 class="subheading">Recuperar agora</h3>'+
    (tem.length?tem.map(d=>{const n=itemCount(s,d.id),cabe=Math.min(n,Math.floor(v.cabe/d.amount));return '<div class="mi-cartao">'+portrait('item_'+(d.art||d.id),'vg-item')+'<div class="mi-texto"><b>'+esc(d.name)+'</b><small>+'+d.amount+' de vigor · você tem '+n+'</small></div><div class="mi-acao">'+(cabe?'<button type="button" class="go" onclick="vigorBeber(\''+d.id+'\',1)">Beber</button>'+(cabe>1?'<button type="button" onclick="vigorBeber(\''+d.id+'\','+cabe+')">Beber '+cabe+'</button>':''):'<span class="mi-feito">'+(v.bebido+d.amount>v.porDia?'Limite do dia':'Não cabe')+'</span>')+'</div></div>'}).join(''):'<p class="cc-vazio">Nenhuma poção na mochila. Elas vêm das fontes abaixo.</p>')+
    '<h3 class="subheading">De onde vem o vigor</h3>'+
    '<ul class="vg-fontes"><li>Um ponto a cada '+VIGOR.regeneraMs/60000+' minutos, mesmo com o jogo fechado. De vazio a cheio em '+secs(VIGOR.maximo*VIGOR.regeneraMs)+'.</li><li>Contratos do dia e desafio da semana.</li><li>Metas da invasão orc.</li><li>Primeira vitória contra cada criatura.</li><li>Troca de presas no pavilhão.</li></ul>'+
    '<small>O tempo repõe até '+VIGOR.maximo+'; poções podem levar a barra a '+VIGOR.teto+'. Coleta, ataques e defesa nunca gastam vigor.</small>'+
    go('Pavilhão de caça','pavilhaoUI()')+btn('Procurar criaturas','cacaBuscaUI()')]
}
async function vigorBeber(id,n){if(await cmd('useItem',{item:id,n})){toast('Vigor restaurado · +'+itemsById[id].amount*n);tocar('pocao')}}

// ---------- alvo ----------
let cacaAlvoP=null,cacaPlano=null
function cacaAlvoUI(p){
  const m=monstroEm(s,p);if(!m){realmViewKey='';return toast('A criatura já não está aqui.')}
  if(!cacaLiberada()){return show(()=>[cacaNome(m.e)+' · nível '+m.n,menuBanner(cacaArte(m.e),cacaNome(m.e),'Nível '+m.n)+'<p>'+esc(cacaFicha(m.e).lema)+'</p><div class="alert">As caçadas começam no castelo '+CACA.castelo+'. Por ora, deixe-a em paz.</div>'+go('Ver o castelo','irPara("construcao:0")')])}
  cacaAlvoP=p.slice();selected=p.slice()
  show(cacaAlvoPainel)
}
const cacaCusto=m=>'<span class="cc-custo'+(vigorLivre(s)<cacaEspecie(m.e).vigor?' falta':'')+'">'+portrait('medal_stamina','')+cacaEspecie(m.e).vigor+'</span>'
const cacaSelo=d=>'<span class="cc-dif '+CACA_COR[d]+'">'+CACA_DIFICULDADE[d]+'</span>'
function cacaVidaBarra(v,chefe){return '<div class="cc-vida'+(chefe?' chefe':'')+'"><i style="width:'+Math.max(0,v.vida/Math.max(1,v.total)*100)+'%"></i><b>'+fmtNumero(v.vida)+' / '+fmtNumero(v.total)+'</b></div>'}
function cacaMotivo(m){
  const f=cacaEspecie(m.e),b=cacaBloqueio(s,m)
  if(b==='CASTELO')return 'Exige castelo '+f.castelo+'.'
  if(b==='NIVEL')return 'Nível alto demais: seu castelo '+s.levels[0]+' alcança até o nível '+(s.levels[0]+CACA.nivelAcima)+'.'
  if(!sum(s.army))return 'Não há tropa pronta na cidade.'
  if(s.jobs.filter(j=>j.p).length>=marchLimit(s))return 'Todas as marchas estão ocupadas.'
  if(!cacaComandante(s))return 'Nenhum comandante disponível.'
  if(vigorLivre(s)<f.vigor)return 'Faltam '+(f.vigor-vigorLivre(s))+' de vigor.'
  return ''
}
function cacaAlvoPainel(){
  const p=cacaAlvoP,m=monstroEm(s,p)
  if(!m)return ['Rastro perdido','<div class="invEmpty"><b>A criatura não está mais aqui</b><p>Foi vencida ou mudou de lugar.</p></div>'+go('Procurar outra','cacaBuscaUI()')]
  const f=cacaEspecie(m.e),ficha=cacaFicha(m.e),v=cacaVida(s,m),grau=cacaGrau(s,m.e),motivo=cacaMotivo(m),plano=cacaEscala(s,s,m),premio=cacaPremio(s,m),d=distance(p,s.base)
  const itens={...premio.itens},primeira=premio.primeira,frente=cacaFrente(s,m),chefe=f.encontro?chefeDe(s,m.id):null
  const semBloqueio=!cacaBloqueio(s,m)
  const cabeca='<div class="cc-topo'+(chefe?' chefe':'')+'">'+portrait(cacaArte(m.e),'cc-arte')+'<div><small>'+esc(BESTIARIO.faccoes[f.faccao]?.nome||'')+'</small><strong>Nível '+m.n+'</strong>'+cacaVidaBarra(v,!!chefe)+'<em>'+esc(ficha.lema)+'</em></div></div>'
  const fases=chefe?'<div class="cc-fases">'+f.fases.map((x,i)=>'<div class="'+(i===frente.fase?'atual':i<frente.fase?'passou':'')+'"><b>'+esc(x.nome)+'</b><small>'+(i===frente.fase?esc(x.texto):i<frente.fase?'Vencida':'Abaixo de '+cacaPct(x.ate)+' da vida')+'</small></div>').join('')+'</div>':''
  const info='<div class="stat-strip"><div><small>Distância</small><b>'+d.toFixed(0)+' casas</b></div><div><small>Ida</small><b>'+secs(1000*marchSeconds(s,s,p,plano?.a||[1,0,0,0]))+'</b></div><div><small>'+(chefe?'Vai embora em':'Muda de lugar em')+'</small><b><span data-clock="'+m.fim+'">'+secs(m.fim-s.t)+'</span></b></div></div>'
  const tropa='<p class="cc-guarda">'+frente.guarda.map((n,i)=>n?'<span>'+portrait(soldiers[i],'')+compactNumber(n)+'</span>':'').join('')+'<small>'+(chefe?'frente que recebe cada assalto':esc(ficha.tropa))+(frente.muro?' · muralha +'+frente.muro:'')+(frente.ataque?' · ataque +'+cacaPct(frente.ataque):'')+'</small></p>'
  const previa=plano&&semBloqueio?'<div class="cc-previa">'+cacaSelo(plano.dificuldade)+'<small>'+(plano.r.win?(chefe?'Vence esta frente':'Vitória prevista'):chefe?'Fere '+cacaPct(plano.parte)+' da frente antes de recuar':'Derrota prevista com a tropa atual')+' · '+sum(plano.a)+' soldados, baixas de '+cacaPct(plano.perdas)+'</small></div>':''
  const saber='<small class="cc-saber">Saber de caçador: '+cacaGrauTexto[grau]+(grau?' · ataque +'+cacaPct(grau*CACA.saber.ataque)+' contra esta espécie':'')+(s.caca?.abates?.[m.e]?' · '+s.caca.abates[m.e]+' vitórias':'')+'</small>'
  return [cacaNome(m.e),cabeca+fases+previa+tropa+info+
    '<h3 class="subheading">'+(chefe?'Por assalto, conforme o dano':'Recompensas da vitória')+(premio.farta?' <em class="cc-farta">Fartura do dia · recursos '+CACA.fartura.fator+'×</em>':'')+'</h3>'+premioGrade(premioLista({recursos:premio.recursos,itens:chefe?{}:itens}))+
    (chefe?'<small>Troféus, materiais e itens saem da partilha final, no correio, na medida do dano de cada um. O último golpe não vale mais que os outros.</small>':'')+
    (primeira?'<div class="cc-primeira"><b>Primeira vitória</b>'+itensGrade(primeira)+'</div>':'')+saber+
    (motivo?'<div class="alert">'+motivo+'</div>'+(motivo.startsWith('Faltam')?btn('Recuperar vigor','vigorUI()'):motivo.startsWith('Não há')?btn('Treinar tropas','army()'):''):
      '<div class="cc-acoes"><button type="button" class="go" data-cacar onclick="cacaIr()">'+(chefe?'Assaltar':'Caçar')+cacaCusto(m)+'</button><button type="button" onclick="cacaTropasUI()">Escolher tropas</button></div>')+
    (chefe?chefePlacar(chefe)+(motivo&&!semBloqueio?'':chefeConjuntoBotao(m)):'')+
    btn('Bestiário','pavilhaoUI("bestiario","'+m.e+'")')+btn(s.fav.some(a=>same(a,p))?'Remover favorito':'Salvar favorito',"cmd('fav',{p:["+p+']})')]
}
async function cacaEnviar(m,a,formation,officer){
  if(await cmd('march',{p:m.p.slice(),a:a.slice(),action:'cacar',formation,alvo:m.id,...(officer?{officer}:{})})){
    closeAll();if(!world)switchMap(1)
    toast('Tropa a caminho · '+cacaNome(m.e)+' nível '+m.n)
    return true
  }
  return false
}
function cacaIr(){
  const m=monstroEm(s,cacaAlvoP),e=m&&cacaEscala(s,s,m);if(!m||!e)return render()
  const vai=()=>cacaEnviar(m,e.a,e.formation)
  if(e.r.win||cacaEspecie(m.e).encontro)return vai()
  return perguntar({titulo:'Enviar mesmo assim?',texto:'A tropa que você tem agora não vence este bando. Ele continuará ferido no lugar, mas as baixas serão de '+cacaPct(e.perdas)+'.',ok:'Enviar',perigo:true}).then(ok=>ok&&vai())
}
function chefePlacar(c){
  const l=chefeRank(c),nome=i=>i===0?reinoNome(s):(governors(s)[i]?.cityName||lordOf(governors(s)[i])),eu=l.findIndex(x=>x[0]===0)
  return '<h3 class="subheading">Dano ao chefe</h3>'+(l.length?'<ol class="cc-placar">'+l.slice(0,8).map(([i,n],k)=>'<li class="'+(i===0?'eu':'')+'"><i>'+(k+1)+'</i><span>'+esc(nome(i))+'</span><b>'+compactNumber(n)+' · '+cacaPct(n/c.total,1)+'</b></li>').join('')+'</ol>':'<p class="cc-vazio">Ninguém o feriu ainda.</p>')+(eu<0?'<small>Cause pelo menos '+cacaPct(CACA.chefe.danoMinimo)+' da vida para entrar na partilha.</small>':'')
}
function chefeConjuntoBotao(m){
  if(!s.levels[SALAO])return '<small>Com o Salão de Guerra, sua aliança pode atacar em conjunto: +'+cacaPct(CACA.chefe.conjunto)+' de ataque.</small>'
  if(s.region.clan<0)return '<small>Entre em uma aliança para convocar um ataque conjunto.</small>'
  return btn('Convocar ataque conjunto','chefeConvocar()')
}
async function chefeConvocar(){
  const m=monstroEm(s,cacaAlvoP),e=m&&cacaEscala(s,s,m);if(!e)return
  const n=RULES.salao.preparoMin[0]
  if(await perguntar({titulo:'Convocar a aliança?',texto:sum(e.a)+' soldados esperam '+n+' minutos pelos aliados e partem juntos, com +'+cacaPct(CACA.chefe.conjunto)+' de ataque. O vigor só é gasto no combate.',ok:'Convocar'})&&await cmd('rallyStart',{p:m.p.slice(),n,a:e.a,formation:e.formation}))toast('Ataque conjunto convocado')
}

// ---------- escolha de tropas ----------
function cacaTropasUI(){
  const m=monstroEm(s,cacaAlvoP);if(!m)return render()
  const e=cacaEscala(s,s,m),livres=officers.filter(o=>!s.jobs.some(j=>j.q===o))
  cacaPlano={id:m.id,a:e?e.a.slice():zero(),formation:e?.formation||0,officer:livres[0]}
  show(cacaTropasPainel)
}
function cacaTropasPainel(){
  const m=monstroEm(s,cacaAlvoP),pl=cacaPlano
  if(!m||m.id!==pl.id)return ['Rastro perdido','<div class="invEmpty"><b>A criatura não está mais aqui</b></div>'+btn('Voltar','prev()')]
  const livres=officers.filter(o=>!s.jobs.some(j=>j.q===o));if(!livres.includes(pl.officer))pl.officer=livres[0]
  return ['Tropas · '+cacaNome(m.e)+' '+m.n,
    '<div class="expedition-head">'+portrait(officerArt[officers.indexOf(pl.officer)]||officerArt[0],'march-commander')+'<div><b>'+esc(pl.officer||'Sem comandante')+'</b><small>Comandante da caçada</small></div></div>'+
    '<div class="row"><label for="ccCom">Comandante</label><select id="ccCom" onchange="cacaPlano.officer=this.value;render()">'+livres.map(o=>'<option '+(o===pl.officer?'selected':'')+'>'+o+'</option>').join('')+'</select></div>'+
    '<div class="row"><label for="ccFor">Formação</label><select id="ccFor" onchange="cacaPlano.formation=+this.value;cacaEstima()">'+formations.map((f,i)=>'<option value="'+i+'" '+(i===pl.formation?'selected':'')+'>'+f.name+'</option>').join('')+'</select></div>'+
    '<div class="march-presets">'+btn('Automática','cacaPreset(0)')+btn('Máximo','cacaPreset(1)')+btn('Limpar','cacaPreset(2)')+'</div>'+
    units.map((u,i)=>s.army[i]?'<div class="cc-tropa">'+portrait(soldiers[i],'')+'<label for="ccT'+i+'"><b>'+u+'</b><small>'+fmtNumero(s.army[i])+' prontos</small></label><input id="ccT'+i+'" type="number" inputmode="numeric" min="0" max="'+s.army[i]+'" value="'+pl.a[i]+'" data-cc="'+i+'" oninput="cacaMuda(this)"></div>':'').join('')+
    '<div id="ccEstima">'+cacaEstimativa(m)+'</div>'+
    '<button type="button" class="go" data-cacar onclick="cacaMandar()">Enviar'+cacaCusto(m)+'</button>']
}
function cacaEstimativa(m){
  const pl=cacaPlano,n=sum(pl.a),teto=marchSize(s)
  if(!n)return '<p class="cc-vazio">Escolha ao menos um soldado.</p>'
  if(n>teto)return '<div class="alert">A marcha comporta '+fmtNumero(teto)+' soldados.</div>'
  const e=cacaPrevia(s,s,m,pl.a,pl.formation,pl.officer),ativa=activeFormation(pl.a,pl.formation),chefe=!!cacaEspecie(m.e).encontro
  return '<div class="cc-previa">'+cacaSelo(e.dificuldade)+'<small>'+fmtNumero(n)+' / '+fmtNumero(teto)+' soldados · baixas de '+cacaPct(e.perdas)+' ('+fmtNumero(n-sum(e.r.left))+(e.mortos?', das quais '+fmtNumero(e.mortos)+' mortos'+(freeBeds(s)<n-sum(e.r.left)?' por falta de leito':''):' feridos, todos com leito')+')</small></div>'+
    '<small>'+(chefe?'Dano previsto: '+fmtNumero(e.dano)+' ('+cacaPct(e.dano/chefeDe(s,m.id).total,1)+' da vida)':e.r.win?'Vitória em '+e.r.rounds+(e.r.rounds===1?' rodada':' rodadas'):'Derrota: '+cacaPct(e.parte)+' do bando cai')+' · '+(ativa===pl.formation?formations[ativa].name:'formação sem os requisitos')+' · ida '+secs(1000*marchSeconds(s,s,m.p,pl.a))+' · carga '+fmtNumero(cargo(s,{q:pl.officer,a:pl.a}))+'</small>'
}
function cacaEstima(){const m=monstroEm(s,cacaAlvoP),el=$('#ccEstima');if(el&&m)el.innerHTML=cacaEstimativa(m)}
function cacaMuda(el){const i=+el.dataset.cc,n=Math.max(0,Math.min(s.army[i],Math.floor(Number(el.value)||0)));cacaPlano.a[i]=n;cacaEstima()}
function cacaPreset(k){
  const m=monstroEm(s,cacaAlvoP);if(!m)return render()
  if(k===0){const e=cacaEscala(s,s,m,cacaPlano.officer);if(e){cacaPlano.a=e.a.slice();cacaPlano.formation=e.formation}}
  else if(k===1){let r=marchSize(s);const t=sum(s.army),a=s.army.map(n=>t<=r?n:Math.floor(n/t*r));let sobra=Math.min(r,t)-sum(a);cacaPlano.a=a.map((n,i)=>{const x=Math.min(sobra,s.army[i]-n);sobra-=x;return n+x})}
  else cacaPlano.a=zero()
  render()
}
function cacaMandar(){const m=monstroEm(s,cacaAlvoP),pl=cacaPlano;if(!m)return render();if(!sum(pl.a))return toast('Escolha ao menos um soldado.');cacaEnviar(m,pl.a,pl.formation,pl.officer)}

// ---------- busca ----------
let cacaFiltro={especie:'',faixa:0,dificuldade:-1,ordem:'distancia'}
const cacaFaixas=()=>{const c=s.levels[0];return [['Qualquer nível',1,MAX_LEVEL],['Até '+Math.max(4,c-3),1,Math.max(4,c-3)],['Perto do castelo',Math.max(1,c-3),c+1],['Acima do castelo',c+1,MAX_LEVEL]]}
function cacaBuscaUI(){show(cacaBuscaPainel)}
function cacaFiltra(k,v){cacaFiltro[k]=v;render()}
function cacaBuscaPainel(){
  if(!cacaLiberada())return ['Procurar criaturas','<div class="alert">As caçadas começam no castelo '+CACA.castelo+'.</div>']
  const x=cacaFiltro,fx=cacaFaixas(),[,de,ate]=fx[x.faixa]||fx[0],inv=invasaoInfo(s.t),l=cacaBusca(s,s,{especie:x.especie,de,ate,dificuldade:x.dificuldade,ordem:x.ordem,limite:12}),chefes=(s.cacadas?.chefes||[])
  const escolha=(rotulo,k,op,v)=>'<label>'+rotulo+'<select onchange="cacaFiltra(\''+k+'\','+(k==='ordem'?'this.value':'+this.value')+')">'+op.map(([n,i])=>'<option value="'+i+'"'+(i===v?' selected':'')+'>'+n+'</option>').join('')+'</select></label>'
  const lista=CACA_COMUNS.concat(inv.ativa?CACA_COVIS:[]).filter(e=>cacaEspecie(e).castelo<=s.levels[0]+4)
  return ['Procurar criaturas',
    '<div class="cc-especies">'+[['','Todas','medal_caca']].concat(lista.map(e=>[e,cacaNome(e),cacaArte(e)])).map(([e,n,a])=>'<button type="button" class="'+(x.especie===e?'active':'')+'" aria-pressed="'+(x.especie===e)+'" onclick="cacaFiltra(\'especie\',\''+e+'\')">'+portrait(a,'')+'<span>'+esc(n)+'</span></button>').join('')+'</div>'+
    '<div class="cc-filtros">'+escolha('Nível','faixa',fx.map(([n],i)=>[n,i]),x.faixa)+escolha('Risco','dificuldade',[['Qualquer',-1],...CACA_DIFICULDADE.slice(0,4).map((n,i)=>[n,i])],x.dificuldade)+escolha('Ordem','ordem',[['Mais perto','distancia'],['Maior nível','nivel'],['Mais fácil','dificuldade']],x.ordem)+'</div>'+
    (x.especie?'':chefes.map(c=>cacaLinha({...chefeAlvo(c),d:distance(c.p,s.base)},true)).join(''))+
    (l.map(m=>cacaLinha(m)).join('')||'<div class="invEmpty"><b>Nada com esse filtro</b><p>Mude a espécie, o nível ou o risco.</p></div>')]
}
function cacaLinha(m,chefe=false){
  const v=cacaVida(s,m),b=cacaBloqueio(s,m)
  return '<button type="button" class="cc-linha'+(chefe?' chefe':'')+(b?' trancada':'')+'" onclick="cacaVer(['+m.p+'])">'+portrait(cacaArte(m.e),'')+'<span><b>'+esc(cacaNome(m.e))+' · nível '+m.n+'</b><small>'+Math.round(m.d)+' casas · '+(b==='CASTELO'?'castelo '+cacaEspecie(m.e).castelo:b==='NIVEL'?'nível alto demais':v.vida<v.total?cacaPct(v.vida/v.total)+' de vida':'intacta')+'</small></span>'+(m.dificuldade!==undefined?cacaSelo(m.dificuldade):'')+cacaCusto(m)+'</button>'
}
function cacaVer(p){center(p);cacaAlvoUI(p)}

// ---------- pavilhão de caça ----------
// As primeiras vitórias do dia rendem mais: quem joga pouco não perde por trocar uma coleta por uma caçada.
function pavFartura(){
  const n=Math.min(CACA.fartura.vitorias,cacaDe(s).dia.vitorias),t=CACA.fartura.vitorias
  return '<p class="cc-fartura"><b>Fartura do dia</b> '+(n<t?(t-n===1?'A próxima ':'As próximas '+(t-n)+' ')+(t-n===1?'vitória contra criatura ou covil traz':'vitórias contra criaturas ou covis trazem')+' recursos '+CACA.fartura.fator+'×.':'Já aproveitada hoje. Volta amanhã.')+'</p>'
}
let pavAba='contratos',pavEspecie=''
const PAV_ABAS=[['contratos','Contratos','medal_contratos'],['bestiario','Bestiário','medal_caca'],['invasao','Invasão','medal_trombeta'],['chefes','Chefes','conquista_vitoria'],['troca','Troca','medal_troca']]
function pavilhaoUI(aba='',especie=''){if(aba)pavAba=aba;pavEspecie=especie;show(pavilhaoPainel)}
function pavilhaoTrocar(id){pavAba=id;pavEspecie='';render();aside.scrollTop=0}
const pavProntas=k=>{const f=cacaFechos(s);return k==='contratos'?[...cacaContratos(s),...cacaSemana(s),f.dia,f.semana].filter(x=>x.pronto).length:k==='invasao'?cacaInvasao(s).filter(x=>x.pronto).length:0}
function pavilhaoPainel(){
  if(!cacaLiberada())return ['Pavilhão de caça',menuBanner('medal_caca','Pavilhão de caça','Abre no castelo '+CACA.castelo)+'<p>As criaturas dos ermos ainda são problema dos vizinhos. Fortaleça o castelo antes de procurá-las.</p>'+go('Ver o castelo','irPara("construcao:0")')]
  const abas='<div class="mi-abas" role="tablist">'+PAV_ABAS.map(([k,n,a])=>{const c=pavProntas(k);return '<button type="button" role="tab" aria-selected="'+(k===pavAba)+'" class="peca'+(k===pavAba?' ativa':'')+'" aria-label="'+n+(c?' · '+c+' prontas':'')+'" onclick="pavilhaoTrocar(\''+k+'\')">'+portrait(a,'')+(c?'<i>'+c+'</i>':'')+'</button>'}).join('')+'</div>'
  const corpo={contratos:pavContratos,bestiario:pavBestiario,invasao:pavInvasao,chefes:pavChefes,troca:pavTroca}[pavAba]()
  return ['Pavilhão de caça',abas+corpo]
}
const pavCartao=(lista,x,titulo,detalhe='')=>{
  const barra=x.meta>1?'<div class="mi-barra"><progress max="'+x.meta+'" value="'+x.atual+'"></progress><small>'+x.atual+' / '+x.meta+'</small></div>':''
  return '<article class="mi-cartao'+(x.pronto?' pronta':x.pago?' feita':'')+'"><div class="mi-texto"><b>'+esc(titulo)+'</b>'+(detalhe?'<small>'+esc(detalhe)+'</small>':'')+barra+premioFita({itens:x.premio})+'</div><div class="mi-acao">'+(x.pronto?'<button type="button" class="go" data-caca-receber="'+lista+x.i+'" onclick="cacaReceber(\''+lista+'\','+x.i+')">Receber</button>':x.pago?'<span class="mi-feito">Feito</span>':'')+'</div></article>'
}
async function cacaReceber(op,i){
  const x=i===3&&op!=='invasao'?cacaFechos(s)[op==='contrato'?'dia':'semana']:(op==='contrato'?cacaContratos(s):op==='semana'?cacaSemana(s):cacaInvasao(s))[i],premio=x&&{...x.premio}
  if(premio&&await cmd('caca',{op,i})){const l=premioLista({itens:premio});toast('Recebido · '+l.map(p=>p.n+' '+p.nome).join(' · '));fxVoar(l.map(p=>p.art),fxMochila())}
}
async function cacaReceberTudo(){
  const f=cacaFechos(s),soma={},antes=structuredClone(s.inventory)
  if(!await cmd('caca',{op:'tudo'}))return
  for(const [k,n] of Object.entries(s.inventory))if(n>(antes[k]||0))soma[k]=n-(antes[k]||0)
  fxResumo({itens:soma},'Recompensas da caçada')
}
function pavContratos(){
  const f=cacaFechos(s),n=cacaProntas(s),v=vigorInfo(s),fimDia=(periodDay(s.t)+1)*day,fimSem=((periodWeek(s.t)+1)*7-3)*day
  return '<button type="button" class="peca mi-castelo" onclick="vigorUI()">'+portrait('medal_stamina','')+'<span><small>Vigor</small><b>'+v.livre+' / '+v.maximo+'</b><em>'+(v.cheio?'Barra cheia: bom momento para caçar':'Cheio em '+secs(v.cheioMs))+'</em></span></button>'+
    '<div class="mi-cabeca"><h3>Contratos do dia</h3>'+(n>1?'<button type="button" class="go" onclick="cacaReceberTudo()">Receber tudo · '+n+'</button>':'<small>Renova em <span data-clock="'+fimDia+'">'+secs(fimDia-s.t)+'</span></small>')+'</div>'+
    cacaContratos(s).map(x=>pavCartao('contrato',x,x.texto)).join('')+pavFartura()+pavCartao('contrato',{...f.dia,meta:1},'Os três contratos','Fecha o dia do caçador')+
    '<div class="mi-cabeca"><h3>Desafio da semana</h3><small>Renova em <span data-clock="'+fimSem+'">'+secs(fimSem-s.t)+'</span></small></div>'+
    cacaSemana(s).map(x=>pavCartao('semana',x,x.texto)).join('')+pavCartao('semana',{...f.semana,meta:1},'Semana completa','Os três desafios e pontos VIP')+
    go('Procurar criaturas','cacaBuscaUI()')+pavHistorico()
}
function pavHistorico(){
  const h=s.caca?.hist||[];if(!h.length)return ''
  return '<h3 class="subheading">Últimas caçadas</h3><ul class="cc-hist">'+h.slice(0,10).map(x=>'<li>'+portrait(cacaArte(x.e),'')+'<span><b>'+esc(cacaNome(x.e))+' · '+x.n+'</b><small>'+dataHora(x.t)+'</small></span><em class="'+(x.v||x.d?'ok':'ruim')+'">'+(x.d?'Dano '+compactNumber(x.d):x.v?'Vitória':'Derrota')+'<small>'+(x.b?fmtNumero(x.b)+' baixas':'sem baixas')+'</small></em></li>').join('')+'</ul>'
}
function pavBestiario(){
  const l=CACA_IDS
  if(pavEspecie&&cacaEspecie(pavEspecie)){
    const e=pavEspecie,f=cacaEspecie(e),x=cacaFicha(e),g=cacaGrau(s,e),n=s.caca?.abates?.[e]||0,prox=CACA.saber.graus[g],ref=Math.min(f.niveis[1],Math.max(f.niveis[0],s.levels[0])),tropa=cacaTropa(e,ref)
    const origem=BESTIARIO.faccoes[f.faccao]
    return '<div class="cc-topo'+(f.encontro?' chefe':'')+'">'+portrait(cacaArte(e),'cc-arte')+'<div><small>'+esc(origem.nome)+' · castelo '+f.castelo+'</small><strong>'+esc(x.nome)+'</strong><em>'+esc(x.lema)+'</em><small>'+cacaGrauTexto[g]+' · '+n+(n===1?' vitória':' vitórias')+(s.caca?.melhor?.[e]?' · maior nível '+s.caca.melhor[e]:'')+'</small></div></div>'+
      (prox?'<div class="mi-barra"><progress max="'+prox+'" value="'+Math.min(prox,n)+'"></progress><small>'+n+' / '+prox+'</small></div>':'')+
      '<div class="cc-lore">'+(x.saber||[]).map((t,i)=>g>i?'<p>'+esc(t)+'</p>':'<p class="oculto">Informação liberada com '+CACA.saber.graus[i]+(CACA.saber.graus[i]===1?' vitória':' vitórias')+'.</p>').join('')+'</div>'+
      '<p><b>Origem.</b> '+esc(origem.origem)+'</p>'+
      '<div class="stat-strip"><div><small>Níveis</small><b>'+f.niveis.join(' a ')+'</b></div><div><small>Vigor</small><b>'+f.vigor+'</b></div><div><small>Ataque extra</small><b>+'+cacaPct(g*CACA.saber.ataque)+'</b></div></div>'+
      '<p class="cc-guarda">'+(g>=1?tropa.map((q,i)=>q?'<span>'+portrait(soldiers[i],'')+compactNumber(q)+'</span>':'').join('')+'<small>tropa típica no nível '+ref+'</small>':'<small>Vença uma vez para conhecer a tropa.</small>')+'</p>'+
      (f.encontro?'<div class="cc-fases">'+f.fases.map(q=>'<div class="'+(g>=1?'atual':'')+'"><b>'+esc(q.nome)+'</b><small>'+(g>=1?esc(q.texto):'Desconhecida')+'</small></div>').join('')+'</div>':'')+
      '<small>Troféu: '+esc(itemsById[f.trofeu].name)+'. A primeira vitória rende um prêmio único'+(s.caca?.primeiras?.[e]!==undefined?', já recebido.':'.')+'</small>'+
      (f.encontro||f.covil?'':go('Procurar '+esc(x.plural||x.nome),"cacaFiltro.especie='"+e+"';cacaBuscaUI()"))+btn('Voltar ao bestiário',"pavilhaoTrocar('bestiario')")
  }
  const vistos=l.filter(e=>s.caca?.abates?.[e]).length
  return '<div class="mi-cabeca"><h3>Bestiário</h3><small>'+vistos+' de '+l.length+' vencidas</small></div><div class="cc-grade">'+l.map(e=>{const f=cacaEspecie(e),n=s.caca?.abates?.[e]||0,ok=s.levels[0]>=f.castelo;return '<button type="button" class="peca'+(n?'':' nova')+(ok?'':' trancada')+'" onclick="pavilhaoUI(\'bestiario\',\''+e+'\')">'+portrait(cacaArte(e),'')+'<b>'+esc(cacaNome(e))+'</b><small>'+(ok?n?cacaGrauTexto[cacaGrau(s,e)]+' · '+n:'Nunca vencida':'Castelo '+f.castelo)+'</small></button>'}).join('')+'</div><small>Cada grau de saber soma '+cacaPct(CACA.saber.ataque)+' de ataque contra a espécie: com '+CACA.saber.graus.join(', ')+' vitórias.</small>'
}
function pavInvasao(){
  const v=invasaoInfo(s.t),w=cacaDe(s).semana
  return '<div class="pv-cena">'+portrait('evento_bandeiras','')+'<div><strong>Invasão orc</strong><small>'+(v.ativa?'Termina em <span data-clock="'+v.fim+'">'+secs(v.fim-s.t)+'</span>':'Começa '+cacaHora(v.proxima))+'</small></div></div>'+
    '<p>'+(v.ativa?'Covis brotaram à volta das cidades. Derrube-os antes que virem fortalezas.':'Toda semana, de sexta a domingo (horário universal), os clãs erguem covis perto das cidades. Descanse a tropa e guarde vigor.')+'</p>'+
    '<div class="cc-grade tres">'+CACA_COVIS.map(e=>'<button type="button" class="peca" onclick="pavilhaoUI(\'bestiario\',\''+e+'\')">'+portrait(cacaArte(e),'')+'<b>'+esc(cacaNome(e))+'</b><small>vale '+(e==='fortaleza'?3:e==='acampamento'?2:1)+(e==='posto'||e==='toca'?' ponto':' pontos')+'</small></button>').join('')+'</div>'+
    '<div class="mi-cabeca"><h3>Metas da invasão</h3><small>'+w.covis+' pontos</small></div>'+cacaInvasao(s).map(x=>pavCartao('invasao',x,x.meta+' pontos de covil')).join('')+
    (v.ativa?go('Procurar covis',"cacaFiltro.especie='posto';cacaBuscaUI()"):'')
}
function pavChefes(){
  const vivos=s.cacadas?.chefes||[],hist=s.cacadas?.historico||[],nome=i=>i===0?reinoNome(s):(governors(s)[i]?.cityName||lordOf(governors(s)[i]))
  return '<div class="mi-cabeca"><h3>Chefes do reino</h3></div>'+CACA_CHEFES.map(e=>{
    const f=cacaEspecie(e),c=vivos.find(x=>x.e===e),prox=chefeInicio(e,chefeCiclo(e,s.t)+1),meu=c?(c.dano[0]||0)/c.total:0
    return '<article class="pv-chefe'+(c?' vivo':'')+'">'+portrait(cacaArte(e),'')+'<div><b>'+esc(cacaNome(e))+(c?' · nível '+c.n:'')+'</b>'+(c?cacaVidaBarra({vida:c.vida,total:c.total},true)+'<small>'+esc(f.fases[chefeFase(c)].nome)+' · vai embora em <span data-clock="'+c.vai+'">'+secs(c.vai-s.t)+'</span></small><small>Sua parte: '+cacaPct(meu,1)+'</small>'+go('Ver no mapa','cacaVer(['+c.p+'])'):'<small>'+(s.levels[0]<f.castelo?'Exige castelo '+f.castelo+'. ':'')+'Próximo avistamento: '+cacaHora(prox)+'</small>')+'</div></article>'}).join('')+
    '<p class="cc-vazio">As feridas ficam abertas entre um assalto e outro. Outros reinos também atacam, e cada um recebe na medida do dano que causou.</p>'+
    (hist.length?'<h3 class="subheading">Encontros passados</h3>'+hist.map(c=>{const l=chefeRank(c),eu=l.findIndex(x=>x[0]===0);return '<details class="pv-hist"><summary>'+portrait(cacaArte(c.e),'')+'<span><b>'+esc(cacaNome(c.e))+' · '+c.n+'</b><small>'+(c.venceu?'Vencido':'Foi embora')+' · '+dataHora(c.t)+(eu>=0?' · você: '+(eu+1)+'º':'')+'</small></span></summary><ol class="cc-placar">'+l.slice(0,8).map(([i,n],k)=>'<li class="'+(i===0?'eu':'')+'"><i>'+(k+1)+'</i><span>'+esc(nome(i))+'</span><b>'+cacaPct(n/c.total,1)+'</b></li>').join('')+'</ol></details>'}).join(''):'')
}
function pavTroca(){
  return '<div class="mi-cabeca"><h3>Troca de troféus</h3></div><div class="cc-trofeus">'+CACA_TROFEUS.map(k=>'<span title="'+esc(itemsById[k].name)+'">'+portrait('item_'+(itemsById[k].art||k),'')+'<b>'+fmtNumero(itemCount(s,k))+'</b><small>'+esc(itemsById[k].name)+'</small></span>').join('')+'</div>'+
    cacaLoja(s).map(x=>{const d=itemsById[x.id],pode=x.restam&&!x.falta.length;return '<article class="mi-cartao">'+portrait('item_'+(d.art||d.id),'vg-item')+'<div class="mi-texto"><b>'+esc(d.name)+'</b><small>'+esc(d.description)+'</small><div class="premio-fita">'+Object.entries(x.custo).map(([k,n])=>'<span class="'+(x.falta.includes(k)?'falta':'')+'" title="'+esc(itemsById[k].name)+'">'+portrait('item_'+(itemsById[k].art||k),'')+'<b>'+n+'</b></span>').join('')+'</div></div><div class="mi-acao">'+(pode?'<button type="button" class="go" data-troca="'+x.id+'" onclick="cacaTrocar(\''+x.id+'\')">Trocar</button>':'<span class="mi-feito">'+(x.restam?'Faltam troféus':'Esgotado')+'</span>')+'<small>'+x.restam+' de '+x.semana+' na semana</small></div></article>'}).join('')+
    '<small>Troféus só servem aqui. Os limites renovam na segunda-feira.</small>'
}
async function cacaTrocar(id){if(await cmd('caca',{op:'troca',id})){toast('Recebido · '+itemsById[id].name);fxVoar(['item_'+(itemsById[id].art||id)],fxMochila())}}

// ---------- relatório ----------
function cacaRelatorio(m){
  const f=cacaEspecie(m.alvo.e),b=m.battle,nome=cacaNome(m.alvo.e),chefe=!!f.encontro
  if(!b)return [m.title,menuBanner(cacaArte(m.alvo.e),nome+' · '+m.alvo.n,'Rastro perdido')+'<p>A criatura já não estava no local quando a tropa chegou. Ninguém lutou, ninguém se feriu e o vigor reservado voltou.</p><small>Coordenadas · '+m.p+' · '+clock(m.t)+'</small>'+go('Procurar outra','cacaBuscaUI()')]
  const baixas=sum(m.original)-sum(m.a),cai=sum(m.guard)-sum(b.enemy)
  return [m.title,'<div class="rl-partes"><div>'+brasaoImg(brasaoDe(s,s),'',96,true)+'<b>'+esc(reinoNome(s))+'</b><small>'+esc(m.q)+'</small></div><i>×</i><div>'+portrait(cacaArte(m.alvo.e),'')+'<b>'+esc(nome)+'</b><small>Nível '+m.alvo.n+(chefe&&m.fase>=0?' · '+esc(f.fases[m.fase].nome):'')+'</small></div></div>'+
    '<div class="cc-resultado '+(b.win?'ok':'ruim')+'"><b>'+(chefe?fmtNumero(m.dano)+' de dano':b.win?(f.covil?'Covil destruído':'Vitória'):'Derrota')+'</b><small>'+clock(m.t)+' · '+b.rounds+(b.rounds===1?' rodada':' rodadas')+' · vigor gasto: '+(m.gasto||0)+'</small></div>'+
    (m.primeira?'<div class="cc-primeira"><b>Primeira vitória contra '+esc(nome)+'</b></div>':'')+
    '<div class="stat-strip"><div><small>Baixas</small><b>'+fmtNumero(baixas)+' · '+cacaPct(baixas/Math.max(1,sum(m.original)))+'</b></div><div><small>Feridos</small><b>'+fmtNumero(sum(m.wounds))+'</b></div><div><small>Mortos</small><b>'+fmtNumero(sum(m.loss))+'</b></div></div>'+
    '<p>Enviados · '+fmt(m.original,units)+'<br>'+(chefe?'Frente do chefe':'Bando')+' · '+fmt(m.guard,units)+'<br>Abatidos · '+fmtNumero(cai)+'</p>'+
    '<div class="strategy-panel"><small>Ataque +'+cacaPct(b.bonus,1)+(b.wall?' · muralha dele +'+b.wall:'')+' · '+formations[b.formation||0].name+' contra '+formations[b.defenderFormation||0].name.toLowerCase()+'</small></div>'+
    (b.log?.length?'<details class="battle-log"><summary>Rodada a rodada</summary>'+b.log.map((r,n)=>'<small>Rodada '+(n+1)+': sua tropa '+Number(r[0])+' · inimigos '+Number(r[1])+'</small>').join('')+'</details>':'')+
    (sum(m.loot||zero())||Object.keys(m.premio||{}).length?'<h3 class="subheading">Trazido na volta</h3>'+premioGrade(premioLista({recursos:m.loot,itens:m.premio||{}})):'')+
    (chefe?'<p>Troféus e itens chegam pelo correio quando o encontro terminar.</p>':b.win?'':'<p>O bando ficou ferido no lugar. Outra investida logo em seguida encontra menos gente.</p>')+
    (sum(m.wounds)?go('Hospital','buildingUI(3)'):'')+btn(chefe?'Ver o chefe':'Ver local','center(['+m.p+'])')+btn('Procurar outra criatura','cacaBuscaUI()')]
}

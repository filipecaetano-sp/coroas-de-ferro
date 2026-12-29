// Central de busca do reino. Quem procura é busca.ts (só lê e só mostra o que o mapa já mostra a todos);
// aqui ficam os filtros, a lista, o destaque no mapa e os atalhos. Nada neste arquivo envia tropa sozinho.
let buscaF=null,buscaRes={total:0,lista:[]},buscaAba='alvos',buscaFoco=null,buscaMais=false,buscaCache=null
const buscaMemoria=()=>'coroasBusca_'+(contaMarca?'reino'+contaMarca:window.testServer?s.cityName||'reino':s.pioneer?'pioneer':'classic')
function buscaFiltros(){
  if(!buscaF){let g=null;try{g=JSON.parse(localStorage[buscaMemoria()]||'null')}catch{};buscaF=buscaFiltro(g||{categoria:cacaLiberada()?'monstros':'madeira'});buscaF.limite=12;buscaF.nome=''}
  return buscaF
}
function buscaGuarda(){try{localStorage[buscaMemoria()]=JSON.stringify(buscaF)}catch{}}
const buscaCriatura=c=>['monstros','covis','chefes'].includes(c),buscaLuta=c=>buscaCriatura(c)||c==='acampamentos'||c==='fortes'
const buscaEspecies=c=>CACA_IDS.filter(e=>{const f=cacaEspecie(e);return c==='chefes'?f.encontro:c==='covis'?f.covil:!f.encontro&&!f.covil})
const buscaArte=x=>x.alvo?cacaArte(x.e):x.cat==='castelos'?castle(x.n):x.k!==undefined?worldArt(x.k,x.n):x.marco&&textures.has(x.marco.arte)?x.marco.arte:'busca_marcos'
function buscaUI(filtro){
  buscaFiltros();if(filtro){buscaF=buscaFiltro({...buscaF,especie:'',nome:'',limite:12,...filtro});buscaAba='alvos';buscaGuarda()}
  buscaCache=null;show(buscaPainel,true,'buscaUI')
}
// Consulta de verdade só quando muda o filtro ou a partida, ou depois de alguns segundos: redesenhar a tela não refaz a busca.
function buscaConsulta(){
  const f=buscaFiltros(),chave=JSON.stringify(f)+'|'+s.v+'|'+Math.floor(s.t/5000)
  if(buscaCache?.chave!==chave)buscaCache={chave,r:buscaReino(s,s,f)}
  return buscaRes=buscaCache.r
}
function buscaMuda(k,v){
  const f=buscaFiltros();f.limite=12
  if(k==='categoria'){f.especie='';f.nome='';if(!buscaLuta(v)){f.dificuldade=-1;if(f.ordem==='dificuldade')f.ordem='proximidade'}if(!buscaRecomenda(v))f.recomendado=false}
  f[k]=v;buscaF=buscaFiltro(f);buscaGuarda();render()
}
const buscaRecomenda=c=>buscaLuta(c)||buscaCat(c).k!==undefined
const buscaTrocaGrupo=id=>{const g=BUSCA_GRUPOS.find(g=>g.id===id);if(!g.cats.includes(buscaFiltros().categoria))buscaMuda('categoria',g.cats[0])}
function buscaPagina(){const f=buscaFiltros();f.limite=Math.min(60,f.limite+12);buscaLista()}
// Só a lista é trocada: o campo de nome e o dedo no controle de nível continuam onde estão.
function buscaLista(){const e=aside.querySelector('.bs-resultado');if(e)e.innerHTML=buscaResultado()}
let buscaEspera=0
function buscaNome(v){const f=buscaFiltros();f.nome=[...v].slice(0,24).join('');f.limite=12;clearTimeout(buscaEspera);buscaEspera=setTimeout(buscaLista,160)}
// Faixa de nível: os dois polegares nunca se cruzam; enquanto arrasta só o número anda, a busca sai ao soltar.
function buscaFaixa(k,v,solta){
  const f=buscaFiltros(),n=Math.max(1,Math.min(MAX_LEVEL,Math.floor(+v)||1))
  f[k]=k==='de'?Math.min(n,f.ate):Math.max(n,f.de);f.limite=12
  const e=aside.querySelector('.bs-nivel');if(e){for(const q of ['de','ate']){e.querySelector('[data-num='+q+']').textContent=f[q];const i=e.querySelector('input[data-k='+q+']');if(+i.value!==f[q])i.value=f[q]}e.style.setProperty('--a',buscaPonto(f.de));e.style.setProperty('--b',buscaPonto(f.ate));buscaPassos(e)}
  if(solta){buscaGuarda();buscaLista()}
}
const buscaPonto=n=>((n-1)/(MAX_LEVEL-1)).toFixed(4)
function buscaPassos(e){const f=buscaFiltros();for(const b of e.querySelectorAll('[data-passo]')){const [k,d]=b.dataset.passo.split(','),n=f[k]+ +d;b.disabled=n<1||n>MAX_LEVEL||(k==='de'?n>f.ate:n<f.de)}}
const buscaPasso=(k,d)=>buscaFaixa(k,buscaFiltros()[k]+d,true)
function buscaNiveis(f){
  const botao=(k,d,rotulo,trava)=>'<button type="button" data-passo="'+k+','+d+'" aria-label="'+rotulo+(d<0?': menos um':': mais um')+'"'+(trava?' disabled':'')+' onclick="buscaPasso(\''+k+'\','+d+')">'+(d<0?'−':'+')+'</button>'
  const lado=(k,rotulo)=>'<div class="bs-passo">'+botao(k,-1,rotulo,k==='de'?f.de<=1:f.ate<=f.de)+'<span><small>'+rotulo.split(' ')[1].replace('m','M')+'</small><b data-num="'+k+'">'+f[k]+'</b></span>'+botao(k,1,rotulo,k==='de'?f.de>=f.ate:f.ate>=MAX_LEVEL)+'</div>'
  const pol=(k,rotulo)=>'<input type="range" data-k="'+k+'" min="1" max="'+MAX_LEVEL+'" value="'+f[k]+'" aria-label="'+rotulo+'" oninput="buscaFaixa(\''+k+'\',this.value)" onchange="buscaFaixa(\''+k+'\',this.value,true)">'
  return '<div class="bs-nivel" style="--a:'+buscaPonto(f.de)+';--b:'+buscaPonto(f.ate)+'">'+lado('de','Nível mínimo')+lado('ate','Nível máximo')+'<div class="bs-trilho">'+pol('de','Nível mínimo')+pol('ate','Nível máximo')+'</div></div>'
}
// Quantos filtros avançados estão fora do padrão: aparece no botão para ninguém esquecer um filtro ligado.
const buscaAvancados=f=>(f.especie?1:0)+(f.dificuldade>=0?1:0)+(f.provincia>=0?1:0)+(f.raio?1:0)+(f.livres?0:1)+(f.ordem!=='proximidade'?1:0)
function buscaLimpa(){const f=buscaFiltros();buscaF=buscaFiltro({categoria:f.categoria,recomendado:f.recomendado,de:f.de,ate:f.ate});buscaGuarda();render()}
function buscaMaisFiltros(f){
  const luta=buscaLuta(f.categoria)
  const escolha=(rotulo,k,op,v)=>'<label>'+rotulo+'<select onchange="buscaMuda(\''+k+'\','+(k==='ordem'?'this.value':'+this.value')+')">'+op.map(([i,n])=>'<option value="'+i+'"'+(i===v?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>'
  return '<div class="bs-mais" id="bsMais">'+(buscaCriatura(f.categoria)&&buscaEspecies(f.categoria).length>1?'<div class="bs-especies" role="group" aria-label="Espécie">'+[''].concat(buscaEspecies(f.categoria)).map(e=>'<button type="button" class="'+(f.especie===e?'ativa':'')+'" aria-pressed="'+(f.especie===e)+'" onclick="buscaMuda(\'especie\',\''+e+'\')">'+portrait(e?cacaArte(e):'busca_monstros','')+'<small>'+(e?esc(cacaNome(e)):'Todas')+'</small></button>').join('')+'</div>':'')+
    '<div class="bs-filtros">'+(luta?escolha('Dificuldade','dificuldade',[[-1,'Qualquer'],...BUSCA_PERIGO.slice(0,4).map((n,i)=>[i,n])],f.dificuldade):'')+
      escolha('Província','provincia',[[-1,'Todas'],...PROVINCIAS.map((p,i)=>[i,p.nome])],f.provincia)+escolha('Distância','raio',[[0,'Qualquer'],[15,'Até 15 casas'],[30,'Até 30 casas'],[60,'Até 60 casas'],[120,'Até 120 casas']],f.raio)+
      escolha('Ordenar por','ordem',BUSCA_ORDENS.filter(o=>(luta||o[0]!=='dificuldade')&&(buscaRecomenda(f.categoria)||o[0]!=='recomendacao')),f.ordem)+'</div>'+
    '<div class="bs-pe"><button type="button" class="bs-chave'+(f.livres?' ativa':'')+'" aria-pressed="'+f.livres+'" onclick="buscaMuda(\'livres\','+!f.livres+')"><i></i>Só disponíveis</button>'+(buscaAvancados(f)?'<button type="button" class="bs-limpa" onclick="buscaLimpa()">Limpar filtros</button>':'')+'</div></div>'
}
function buscaPainel(){
  const f=buscaFiltros(),abas='<div class="bs-abas" role="tablist">'+[['alvos','Alvos'],['lugares','Lugares e favoritos']].map(([k,n])=>'<button type="button" role="tab" aria-selected="'+(k===buscaAba)+'" class="'+(k===buscaAba?'ativa':'')+'" onclick="buscaAba=\''+k+'\';render()">'+n+'</button>').join('')+'</div>'
  if(buscaAba==='lugares')return ['Busca do reino','<div class="bs-tela">'+abas+buscaLugares()+'</div>']
  const grupo=buscaGrupo(f.categoria),n=buscaAvancados(f)
  return ['Busca do reino','<div class="bs-tela">'+abas+
    '<div class="bs-cats" role="group" aria-label="O que procurar">'+BUSCA_GRUPOS.map(g=>'<button type="button" class="'+(g===grupo?'ativa':'')+'" aria-pressed="'+(g===grupo)+'" onclick="buscaTrocaGrupo(\''+g.id+'\')">'+portrait(g.arte,'')+'<small>'+g.nome+'</small></button>').join('')+'</div>'+
    (grupo.cats.length>1?'<div class="bs-sub" style="--n:'+grupo.cats.length+'" role="group" aria-label="'+grupo.nome+'">'+grupo.cats.map(buscaCat).map(c=>'<button type="button" class="'+(c.id===f.categoria?'ativa':'')+'" aria-pressed="'+(c.id===f.categoria)+'" onclick="buscaMuda(\'categoria\',\''+c.id+'\')">'+(c.k!==undefined?portrait(c.arte,''):'')+'<span>'+c.nome+'</span></button>').join('')+'</div>':'')+
    (f.categoria==='castelos'?'<input class="bs-nome" type="search" maxlength="24" placeholder="Nome do governante ou da cidade" aria-label="Nome do governante ou da cidade" value="'+esc(f.nome)+'" oninput="buscaNome(this.value)">':'')+
    (f.categoria!=='marcos'?buscaNiveis(f):'')+
    '<div class="bs-barra">'+(buscaRecomenda(f.categoria)?'<button type="button" class="bs-chave'+(f.recomendado?' ativa':'')+'" aria-pressed="'+f.recomendado+'" onclick="buscaMuda(\'recomendado\','+!f.recomendado+')"><i></i>Recomendados</button>':'<span></span>')+
      '<button type="button" class="bs-abre'+(buscaMais?' aberta':'')+'" aria-expanded="'+buscaMais+'" aria-controls="bsMais" onclick="buscaMais=!buscaMais;render()">Filtros'+(n?' <b>'+n+'</b>':'')+'<em aria-hidden="true"></em></button></div>'+
    (buscaMais?buscaMaisFiltros(f):'')+
    (buscaCriatura(f.categoria)&&!cacaLiberada()?'<div class="alert">As caçadas começam no castelo '+CACA.castelo+'. Você já pode localizar as criaturas.</div>':'')+
    '<div class="bs-resultado">'+buscaResultado()+'</div></div>']
}
function buscaResultado(){
  const f=buscaFiltros(),r=buscaConsulta(),so=f.ordem!=='proximidade'||f.recomendado||f.dificuldade>=0
  if(!r.lista.length)return '<div class="invEmpty"><b>Nada com estes filtros</b><p>'+(f.nome?'Nenhum governante com esse nome.':(f.recomendado?'Seu exército ainda não recomenda nada aqui. ':'')+'Mude o nível ou limpe os filtros.')+'</p></div>'
  return '<small class="bs-conta">'+(f.categoria==='marcos'?'Toque para ver no mapa':so?'Os melhores de '+Math.min(60,r.total)+' avaliados por perto':'Mais perto primeiro')+'</small><div class="bs-lista">'+r.lista.map(buscaLinha).join('')+'</div>'+
    (r.lista.length===f.limite&&f.limite<60?'<button type="button" class="bs-pagina" onclick="buscaPagina()">Mostrar mais</button>':'')
}
const buscaEstoque=x=>x.estoque!==undefined?fmtNumero(x.estoque)+' restantes':''
const buscaCasas=d=>{const n=Math.round(d);return n+(n===1?' casa':' casas')}
const buscaTom=x=>x.livre&&x.dificuldade!==undefined?['facil','media','dificil','perigo','perigo'][x.dificuldade]:''
const buscaRisca=x=>x.livre&&x.dificuldade!==undefined?'<span class="bs-risco '+buscaTom(x)+'"><i aria-hidden="true">'+[0,1,2,3].map(i=>'<u'+(i<=x.dificuldade?' class="on"':'')+'></u>').join('')+'</i>'+BUSCA_PERIGO[x.dificuldade]+'</span>':''
const buscaSituacao=x=>x.cat==='castelos'?[x.cidade.senhor!==x.nome?x.cidade.senhor:'',x.motivo||'Aberto a visitas'].filter(Boolean).join(' · '):x.cat==='marcos'?PROVINCIAS[x.marco.provincia].nome:x.livre?(buscaEstoque(x)||'Disponível'):x.motivo||'Indisponível'
// O cartão inteiro localiza. Caçar, coletar, favoritar e compartilhar ficam no cartão do alvo, já com o mapa à vista.
function buscaLinha(x,i){
  return '<button type="button" class="bs-item '+buscaTom(x)+(x.livre?'':' fora')+'" onclick="buscaLocaliza('+i+')" aria-label="Localizar '+esc(x.nome+(x.n?' nível '+x.n:''))+'">'+portrait(buscaArte(x),'')+
    '<span class="bs-texto"><b><span>'+esc(x.nome)+'</span>'+(x.n?'<em>'+(x.cat==='castelos'?'castelo ':'nv. ')+x.n+'</em>':'')+'</b><small>'+buscaCasas(x.d)+' · '+secs(x.seg*1000)+' de marcha</small><small class="bs-estado">'+buscaRisca(x)+'<span class="'+(x.livre?'livre':'')+'">'+esc(buscaSituacao(x))+'</span></small></span>'+
    (x.melhor?'<span class="bs-melhor">Melhor agora</span>':'')+'<span class="bs-seta" aria-hidden="true"></span></button>'
}
// Alvo vencido, ocupado ou esgotado sai da lista sozinho. Só confere o que está à vista e só redesenha se algo mudou.
setInterval(()=>{
  if(document.hidden||panel!==buscaPainel||buscaAba!=='alvos'||!buscaRes.lista.length||dedoNoPainel)return
  if(buscaRes.lista.every(x=>x.cat==='marcos'||buscaVale(s,s,x)===(x.valia??(x.valia=buscaVale(s,s,x)))&&x.livre===buscaAinda(x)))return
  buscaCache=null;buscaLista()
},2500)
const buscaAinda=x=>x.alvo?!cacaBloqueio(s,x.alvo):x.k!==undefined&&x.k<4?nodeStock(s,x.p,s.t)>0&&!pontoOcupado(s,x.p):x.k!==undefined?(s.used?.[String(x.p)]||0)<=s.t&&!(x.k===5&&(protectedFort(s,s,x.p)||owner(s,x.p)===s)):true
const buscaAcao=x=>x.alvo?(x.alvo&&cacaEspecie(x.e).encontro?'Assaltar':'Caçar'):x.k!==undefined&&x.k<4?'Coletar':x.k!==undefined?'Atacar':x.cat==='castelos'?'Visitar':'Conhecer'
// A ação abre a preparação de sempre, onde o jogador escolhe a tropa e confirma.
function buscaAbre(x){
  if(!buscaVale(s,s,x)&&x.cat!=='castelos')return buscaSumiu(x)
  if(x.alvo)return cacaAlvoUI(x.p)
  return target(x.p)
}
async function buscaSumiu(x){
  const y=buscaParecido(s,s,x);if(!y)return toast('O alvo já não está aqui e não há outro parecido por perto.')
  if(await perguntar({titulo:'O alvo já não está aqui',texto:'O mais parecido é '+y.nome+' nível '+y.n+' em '+y.p.join(', ')+', a '+buscaCasas(y.d)+'.',ok:'Localizar'}))buscaMostra(y)
}
// ---------- localizar no mapa ----------
function buscaLocaliza(i){const x=buscaRes.lista[i];if(x)buscaMostra(x,i)}
function buscaMostra(x,i=-1){
  marchaSel=marchaRumo=marchaFim=null;camSegue=null;closeAll();if(!world)switchMap(1)
  buscaFoco={x,i,t:performance.now()};const [a,b]=project(x.p);camDesliza([a,b,Math.max(.72,Math.min(1.05,cams[1][2]))],520);tocar('toque');marchaFaixa()
}
function buscaPassa(d){
  const l=buscaRes.lista;if(!l.length)return
  // Pula o que sumiu desde a busca, sem dar mais de uma volta.
  for(let n=1,i=buscaFoco?.i??-1;n<=l.length;n++){i=(i+d+l.length)%l.length;if(buscaVale(s,s,l[i]))return buscaMostra(l[i],i)}
  buscaSumiu(l[0])
}
function buscaFecha(){buscaFoco=null;acordaQuadro();marchaFaixa()}
function buscaCasa(){buscaFoco=null;marchaSel=null;camSegue=null;if(!world)switchMap(1);const [x,y]=project(s.base);camDesliza([x,y,Math.max(.72,Math.min(1.05,cams[1][2]))],520);marchaFaixa()}
function buscaCompartilha(x=buscaFoco?.x){
  if(!x)return
  const texto=x.nome+(x.n?' nível '+x.n:'')+' em ('+x.p.join(', ')+')';buscaFoco=null;marchaFaixa();chatCompartilhar({texto})
}
// Cartão do alvo localizado, no mesmo lugar do cartão de marcha.
function buscaCartao(){
  if(!buscaFoco)return false
  const {x,i}=buscaFoco,vale=buscaVale(s,s,x),fav=s.fav.some(p=>same(p,x.p)),n=buscaRes.lista.length,varios=i>=0&&n>1
  cartaoMapa('<div class="ma-topo">'+portrait(buscaArte(x),'')+'<div><b>'+esc(x.nome)+(x.n?' · nível '+x.n:'')+'</b><small>'+x.p.join(', ')+' · '+buscaCasas(x.d)+' · '+secs(x.seg*1000)+(varios?' · '+(i+1)+' de '+n:'')+'</small></div><button type="button" class="ma-x" aria-label="Fechar" onclick="buscaFecha()">×</button></div>'+
    '<p class="ma-nota">'+(vale?x.livre?[buscaRisca(x),esc(buscaEstoque(x))].filter(Boolean).join(' ')||PROVINCIAS[provinciaDe(x.p)].nome:esc(x.motivo||'Indisponível'):'O alvo já não está aqui.')+'</p>'+
    '<div class="ma-ordens bs-ordens">'+(varios?'<button type="button" class="seta" aria-label="Alvo anterior" onclick="buscaPassa(-1)">‹</button>':'')+(vale?go(buscaAcao(x),'buscaAbre(buscaFoco.x)'):go('Procurar parecido','buscaSumiu(buscaFoco.x)'))+(varios?'<button type="button" class="seta" aria-label="Próximo alvo" onclick="buscaPassa(1)">›</button>':'')+'</div>'+
    '<div class="ma-extras">'+btn('Voltar à lista','buscaUI()')+btn(fav?'Tirar favorito':'Favoritar',"cmd('fav',{p:["+x.p+']}).then(()=>marchaFaixa())')+btn('Compartilhar','buscaCompartilha()')+btn('Meu castelo','buscaCasa()')+'</div>','ma-busca','busca'+[x.p,i,vale,fav].join('|'))
  return true
}
// Anel que marca o alvo localizado, na camada viva do mapa: cai sobre o ponto e fica pulsando de leve.
function buscaDestaque(){
  if(!buscaFoco)return
  const [x,y]=project(buscaFoco.x.p),t=Math.min(1,(performance.now()-buscaFoco.t)/520),k=Math.max(1,.45/z),abre=low?1:1+(1-t)*(1-t)*2.2,p=low?1:1+.05*Math.sin(time/260)
  g.save();g.globalAlpha=.35+.6*t
  g.strokeStyle='#2a1c0c';g.lineWidth=9*k;g.beginPath();g.ellipse(x,y+10,84*k*abre*p,42*k*abre*p,0,0,7);g.stroke()
  g.strokeStyle='#ffd873';g.lineWidth=4.2*k;g.beginPath();g.ellipse(x,y+10,84*k*abre*p,42*k*abre*p,0,0,7);g.stroke()
  g.setLineDash([22*k,18*k]);g.lineDashOffset=low?0:-time/40;g.lineWidth=2.4*k;g.globalAlpha*=.7;g.beginPath();g.ellipse(x,y+10,104*k*abre,52*k*abre,0,0,7);g.stroke();g.restore()
}
// ---------- lugares, coordenadas e favoritos ----------
function buscaLugares(){
  return '<div class="bs-coord"><input type="number" inputmode="numeric" id="x" min="0" max="'+(size-1)+'" value="'+s.base[0]+'" aria-label="Coordenada X"><input type="number" inputmode="numeric" id="y" min="0" max="'+(size-1)+'" value="'+s.base[1]+'" aria-label="Coordenada Y">'+go('Ir','locate()')+'</div><small>Reino de '+size+' × '+size+' casas · coordenadas de 0 a '+(size-1)+'</small>'+
    '<div class="bs-atalhos">'+btn('Meu castelo','closeAll();buscaCasa()')+btn('Capital Imperial','focusCapital()')+btn('Províncias','provinciasUI()')+btn('Marcos do reino',"buscaUI({categoria:'marcos'})")+(same(s.base,home)?btn('Primeiro acampamento','marchaVer(first)'):'')+btn('Classificação','ranks()')+'</div>'+
    '<h3 class="subheading">Coordenadas favoritas</h3>'+(s.fav.map(p=>'<div class="ma-feita">'+portrait(monstroEm(s,p)?cacaArte(monstroEm(s,p).e):tile(p).k>=0&&tile(p).k<6?worldArt(tile(p).k,tile(p).l):'medal_map','')+'<span><b>'+esc(marchaLugar(p))+'</b><small>'+p.join(', ')+' · '+Math.round(distance(p,s.base))+' casas</small></span>'+btn('Ver','buscaFavorito(['+p+'])')+btn('Tirar',"cmd('fav',{p:["+p+']})')+'</div>').join('')||'<div class="invEmpty"><b>Nenhum lugar guardado</b><p>Toque em Favoritar ao localizar um alvo para voltar a ele depois.</p></div>')
}
function buscaFavorito(p){
  const m=monstroEm(s,p),t=tile(p),b=town(s,p),x={cat:m?(cacaEspecie(m.e).encontro?'chefes':cacaEspecie(m.e).covil?'covis':'monstros'):b?'castelos':t.k>=0&&t.k<4?BUSCA_CATEGORIAS.find(c=>c.k===t.k).id:t.k===5?'fortes':t.k===4?'acampamentos':'marcos',p,n:m?m.n:b?b.levels[0]:t.k>=0&&t.k<6?t.l:0,d:distance(p,s.base),nome:marchaLugar(p),livre:true,motivo:'',seg:marchSeconds(s,s,p,[1,0,0,0])}
  if(m)Object.assign(x,{id:m.id,e:m.e,alvo:m,nome:cacaNome(m.e)});else if(!b&&t.k>=0&&t.k<6)Object.assign(x,{k:t.k,...(t.k<4?{estoque:nodeStock(s,p,s.t)}:{})});else if(!b)x.marco=marcoEm(...p)||{nome:x.nome,p,provincia:provinciaDe(p),arte:''}
  buscaMostra(x)
}

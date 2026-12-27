// Central de busca do reino. Quem procura é busca.ts (só lê e só mostra o que o mapa já mostra a todos);
// aqui ficam os filtros, a lista, o destaque no mapa e os atalhos. Nada neste arquivo envia tropa sozinho.
let buscaF=null,buscaRes={total:0,lista:[]},buscaAba='alvos',buscaFoco=null,buscaExato=null
const buscaMemoria=()=>'coroasBusca_'+(window.testServer?s.cityName||'reino':s.pioneer?'pioneer':'classic')
function buscaFiltros(){
  if(!buscaF){let g=null;try{g=JSON.parse(localStorage[buscaMemoria()]||'null')}catch{};buscaF=buscaFiltro(g||{categoria:cacaLiberada()?'monstros':'madeira'});buscaExato=buscaF.de===buscaF.ate}
  return buscaF
}
function buscaGuarda(){try{localStorage[buscaMemoria()]=JSON.stringify(buscaF)}catch{}}
const buscaCriatura=c=>['monstros','covis','chefes'].includes(c)
const buscaEspecies=c=>CACA_IDS.filter(e=>{const f=cacaEspecie(e);return c==='chefes'?f.encontro:c==='covis'?f.covil:!f.encontro&&!f.covil})
const buscaArte=x=>x.alvo?cacaArte(x.e):x.cat==='castelos'?castle(x.n):x.k!==undefined?worldArt(x.k,x.n):x.marco&&textures.has(x.marco.arte)?x.marco.arte:'medal_map'
function buscaUI(filtro){
  buscaFiltros();if(filtro){buscaF=buscaFiltro({...buscaF,especie:'',...filtro});buscaExato=buscaF.de===buscaF.ate&&buscaF.ate<MAX_LEVEL;buscaAba='alvos';buscaGuarda()}
  show(buscaPainel)
}
function buscaMuda(k,v){
  const f=buscaFiltros()
  if(k==='categoria'){f.especie='';if(buscaCriatura(v)!==buscaCriatura(f.categoria)&&!buscaCriatura(v))f.dificuldade=['acampamentos','fortes'].includes(v)?f.dificuldade:-1}
  f[k]=v;buscaF=buscaFiltro(f);buscaGuarda();buscaRender()
}
const buscaRender=()=>render()
function buscaNivel(d){const f=buscaFiltros(),n=Math.max(1,Math.min(MAX_LEVEL,(buscaExato?f.de:Math.min(MAX_LEVEL,s.levels[0]))+d));buscaExato=true;f.de=f.ate=n;buscaGuarda();buscaRender()}
function buscaModo(m){const f=buscaFiltros(),c=s.levels[0];buscaExato=m===1;if(m===0){f.de=1;f.ate=MAX_LEVEL}else if(m===1)f.de=f.ate=Math.max(1,Math.min(MAX_LEVEL,c));else if(f.de===f.ate||f.de===1&&f.ate===MAX_LEVEL){f.de=Math.max(1,c-3);f.ate=Math.min(MAX_LEVEL,c+3)}buscaGuarda();buscaRender()}
function buscaLimite(k,v){const f=buscaFiltros(),n=Math.max(1,Math.min(MAX_LEVEL,Math.floor(+v)||1));f[k]=n;if(f.de>f.ate)k==='de'?f.ate=n:f.de=n;buscaExato=false;buscaGuarda();buscaRender()}
function buscaPainel(){
  const f=buscaFiltros(),abas='<div class="bs-abas" role="tablist">'+[['alvos','Alvos','medal_vigiar'],['lugares','Lugares e favoritos','medal_map']].map(([k,n,a])=>'<button type="button" role="tab" aria-selected="'+(k===buscaAba)+'" class="'+(k===buscaAba?'ativa':'')+'" onclick="buscaAba=\''+k+'\';render()">'+portrait(a,'')+'<b>'+n+'</b></button>').join('')+'</div>'
  if(buscaAba==='lugares')return ['Busca do reino','<div class="bs-tela">'+abas+buscaLugares()+'</div>']
  buscaRes=buscaReino(s,s,f)
  const modo=buscaExato?1:f.de===1&&f.ate===MAX_LEVEL?0:2,nivel=f.categoria!=='marcos',luta=buscaCriatura(f.categoria)||['acampamentos','fortes'].includes(f.categoria)
  const escolha=(rotulo,k,op,v)=>'<label>'+rotulo+'<select onchange="buscaMuda(\''+k+'\','+(k==='ordem'?'this.value':'+this.value')+')">'+op.map(([i,n])=>'<option value="'+i+'"'+(i===v?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>'
  const bloqueada=buscaCriatura(f.categoria)&&!cacaLiberada()
  return ['Busca do reino','<div class="bs-tela">'+abas+
    '<div class="bs-cats" data-rola="categorias">'+BUSCA_CATEGORIAS.map(c=>'<button type="button" class="'+(c.id===f.categoria?'ativa':'')+'" aria-pressed="'+(c.id===f.categoria)+'" onclick="buscaMuda(\'categoria\',\''+c.id+'\')">'+portrait(c.arte,'')+'<small>'+c.nome+'</small></button>').join('')+'</div>'+
    (buscaCriatura(f.categoria)?'<div class="bs-especies" data-rola="especies" aria-label="Espécie">'+[['','Todas as espécies']].concat(buscaEspecies(f.categoria).map(e=>[e,cacaNome(e)])).map(([e,n])=>'<button type="button" class="'+(f.especie===e?'ativa':'')+'" aria-pressed="'+(f.especie===e)+'" onclick="buscaMuda(\'especie\',\''+e+'\')">'+(e?portrait(cacaArte(e),''):'')+'<span>'+esc(n)+'</span></button>').join('')+'</div>':'')+
    (nivel?'<div class="bs-nivel"><div class="bs-modo" role="group" aria-label="Nível">'+['Todos','Exato','Faixa'].map((n,i)=>'<button type="button" class="'+(i===modo?'ativa':'')+'" aria-pressed="'+(i===modo)+'" onclick="buscaModo('+i+')">'+n+'</button>').join('')+'</div>'+
      (modo===1?'<div class="bs-passo"><button type="button" aria-label="Nível abaixo" onclick="buscaNivel(-1)">−</button><b>'+(f.categoria==='castelos'?'Castelo ':'Nível ')+f.de+'</b><button type="button" aria-label="Nível acima" onclick="buscaNivel(1)">+</button></div>':
       modo===2?'<div class="bs-faixa"><input type="number" inputmode="numeric" min="1" max="'+MAX_LEVEL+'" value="'+f.de+'" aria-label="Do nível" onchange="buscaLimite(\'de\',this.value)"><span>até</span><input type="number" inputmode="numeric" min="1" max="'+MAX_LEVEL+'" value="'+f.ate+'" aria-label="Até o nível" onchange="buscaLimite(\'ate\',this.value)"></div>':'<small>Do nível 1 ao '+MAX_LEVEL+'</small>')+'</div>':'')+
    '<div class="bs-filtros">'+(luta?escolha('Dificuldade','dificuldade',[[-1,'Qualquer'],...CACA_DIFICULDADE.slice(0,4).map((n,i)=>[i,n])],f.dificuldade):'')+
      escolha('Província','provincia',[[-1,'Todas'],...PROVINCIAS.map((p,i)=>[i,p.nome])],f.provincia)+escolha('Distância','raio',[[0,'Qualquer'],[15,'Até 15 casas'],[30,'Até 30 casas'],[60,'Até 60 casas'],[120,'Até 120 casas']],f.raio)+escolha('Ordem','ordem',BUSCA_ORDENS.filter(o=>luta||o[0]!=='dificuldade'),f.ordem)+'</div>'+
    '<div class="bs-chaves"><button type="button" class="'+(f.livres?'ativa':'')+'" aria-pressed="'+f.livres+'" onclick="buscaMuda(\'livres\','+!f.livres+')">Só disponíveis</button>'+(luta||BUSCA_CATEGORIAS.find(c=>c.id===f.categoria).k!==undefined?'<button type="button" class="'+(f.recomendado?'ativa':'')+'" aria-pressed="'+f.recomendado+'" onclick="buscaMuda(\'recomendado\','+!f.recomendado+')">Recomendado para meu exército</button>':'')+'</div>'+
    (bloqueada?'<div class="alert">As caçadas começam no castelo '+CACA.castelo+'. Você já pode localizar as criaturas.</div>':'')+
    '<div class="bs-lista">'+(buscaRes.lista.map(buscaLinha).join('')||'<div class="invEmpty"><b>Nada com estes filtros</b><p>'+(f.recomendado?'Seu exército ainda não recomenda nada aqui. ':'')+'Aumente a distância, mude o nível ou mostre também os indisponíveis.</p></div>')+'</div>'+
    (buscaRes.lista.length&&buscaRes.lista.length===f.limite&&f.limite<48?btn('Mostrar mais',"buscaMuda('limite',"+(f.limite+12)+')'):'')+'</div>']
}
const buscaEstoque=x=>x.estoque!==undefined?x.estoque.toLocaleString('pt-BR')+' restantes':''
function buscaLinha(x,i){
  const dif=x.dificuldade!==undefined&&x.dificuldade<4?cacaSelo(x.dificuldade):''
  return '<article class="bs-item'+(x.livre?'':' fora')+'">'+portrait(buscaArte(x),'')+'<div><b>'+esc(x.nome)+(x.n?' <em>nv. '+x.n+'</em>':'')+'</b><small>'+x.p.join(', ')+' · '+Math.round(x.d)+' casas · '+secs(x.seg*1000)+'</small>'+
    '<small class="bs-estado">'+dif+'<span class="'+(x.livre?'livre':'')+'">'+esc(x.cat==='castelos'?x.cidade.senhor+(x.motivo?' · '+x.motivo:''):x.cat==='marcos'?PROVINCIAS[x.marco.provincia].nome:x.livre?'Disponível':x.motivo||'Indisponível')+'</span>'+(buscaEstoque(x)?'<span>'+buscaEstoque(x)+'</span>':'')+'</small></div>'+
    '<div class="bs-acoes"><button type="button" class="go" onclick="buscaLocaliza('+i+')">Localizar</button><button type="button" onclick="buscaAgir('+i+')">'+buscaAcao(x)+'</button></div></article>'
}
const buscaAcao=x=>x.alvo?(x.alvo&&cacaEspecie(x.e).encontro?'Assaltar':'Caçar'):x.k!==undefined&&x.k<4?'Coletar':x.k!==undefined?'Atacar':x.cat==='castelos'?'Visitar':'Conhecer'
// A ação abre a preparação de sempre, onde o jogador escolhe a tropa e confirma.
function buscaAbre(x){
  if(!buscaVale(s,s,x)&&x.cat!=='castelos')return buscaSumiu(x)
  if(x.alvo)return cacaAlvoUI(x.p)
  return target(x.p)
}
function buscaAgir(i){const x=buscaRes.lista[i];if(x)buscaAbre(x)}
async function buscaSumiu(x){
  const y=buscaParecido(s,s,x);if(!y)return toast('O alvo já não está aqui e não há outro parecido por perto.')
  if(await perguntar({titulo:'O alvo já não está aqui',texto:'O mais parecido é '+y.nome+' nível '+y.n+' em '+y.p.join(', ')+', a '+Math.round(y.d)+' casas.',ok:'Localizar'}))buscaMostra(y)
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
  cartaoMapa('<div class="ma-topo">'+portrait(buscaArte(x),'')+'<div><b>'+esc(x.nome)+(x.n?' · nível '+x.n:'')+'</b><small>'+x.p.join(', ')+' · '+Math.round(x.d)+' casas · '+secs(x.seg*1000)+(varios?' · '+(i+1)+' de '+n:'')+'</small></div><button type="button" class="ma-x" aria-label="Fechar" onclick="buscaFecha()">×</button></div>'+
    '<p class="ma-nota">'+(vale?esc(x.livre?[x.dificuldade!==undefined&&x.dificuldade<4?'Dificuldade: '+CACA_DIFICULDADE[x.dificuldade]:'',buscaEstoque(x)].filter(Boolean).join(' · ')||PROVINCIAS[provinciaDe(x.p)].nome:x.motivo||'Indisponível'):'O alvo já não está aqui.')+'</p>'+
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

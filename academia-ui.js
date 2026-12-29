// Academia: seis árvores de pesquisa, ficha de cada estudo e resumo dos bônus. Nomes, exigências, custos e efeitos vêm de academia.ts.
const ESTUDO_ESTADOS={bloqueada:'Bloqueada',disponivel:'Disponível',pesquisando:'Pesquisando',concluida:'Concluída',maximizada:'Maximizada'}
const ARVORE_ARTE=['pesquisa_1','pesquisa_3','pesquisa_2','pesquisa_36','pesquisa_0','pesquisa_46']
let academiaAba=0
const pesquisaAtual=()=>s.jobs.find(j=>j.kind==='tech')
// Concluída: chegou ao que a Academia de hoje permite. Maximizada: não há mais níveis.
function estudoEstado(i){
  const n=s.tech[i],j=pesquisaAtual()
  if(j?.i===i)return 'pesquisando'
  if(n>=ACADEMIA[i].maximo)return 'maximizada'
  if(n<researchLimit(s,i)&&!researchMissing(s,i).length)return 'disponivel'
  return n>0&&!researchMissing(s,i).length?'concluida':'bloqueada'
}
// Academia e castelo que o próximo nível pede.
function estudoCidade(i){
  const castelo=ACADEMIA[i].castelo||1,levels=s.levels.slice();levels[0]=Math.max(levels[0],castelo)
  let academia=1;for(;academia<MAX_LEVEL;academia++){levels[8]=academia;if(researchLimit({...s,levels},i)>s.tech[i])break}
  return {academia,castelo}
}
// Primeiro passo que falta para chegar a um estudo: desce pelos pré-requisitos até achar o que já dá para fazer.
function estudoCaminho(i){
  for(let n=0;n<20;n++){const f=researchMissing(s,i)[0];if(!f)return i;i=f[0]}
  return i
}
const estudoAntes=(i,n)=>i<16||n?researchBenefit(i,n):'Nenhum ainda'
function academiaResumo(k){const l=RESEARCH_BRANCHES[k][1];return {feitos:l.reduce((n,i)=>n+s.tech[i],0),total:l.reduce((n,i)=>n+ACADEMIA[i].maximo,0),livres:l.filter(i=>estudoEstado(i)==='disponivel').length}}
// Faixa da pesquisa em curso: o toque abre a fila, onde ficam aceleradores e ajuda da aliança.
function academiaCurso(){
  const j=pesquisaAtual()
  return j?'<button type="button" class="ac-curso peca" onclick="job('+j.id+')">'+portrait(RESEARCH_ART[j.i],'')+'<span><small>Em pesquisa · nível '+(s.tech[j.i]+1)+'</small><b>'+esc(research[j.i])+'</b>'+jobMeter(j)+'</span><b class="ac-relogio" data-job-time="'+j.id+'">'+secs(j.end-s.t)+'</b></button>':
    '<div class="ac-curso vazio">'+portrait('medal_book','')+'<span><b>Nenhuma pesquisa em andamento</b><small>Escolha um estudo disponível.</small></span></div>'
}
const AC_LINHA=122
function academiaArvore(k){
  const l=RESEARCH_BRANCHES[k][1],linhas=Math.max(...l.map(i=>ACADEMIA[i].lugar[1]))+1,x=i=>ACADEMIA[i].lugar[0]*100+50,y=i=>ACADEMIA[i].lugar[1]*AC_LINHA
  let fios=''
  for(const i of l)for(const [de,n] of ACADEMIA[i].exige||[]){
    if(ACADEMIA[de].arvore!==k)continue
    const y0=y(de)+103,y1=y(i)+4,meio=y(de)+111,feito=s.tech[de]>=n
    // Estudos na mesma linha se ligam de lado; os demais viram logo abaixo de quem é pedido e descem pela coluna de quem pede.
    const d=ACADEMIA[de].lugar[1]===ACADEMIA[i].lugar[1]?'M'+x(de)+' '+(y(de)+34)+'H'+x(i):'M'+x(de)+' '+y0+'V'+meio+'H'+x(i)+'V'+y1
    fios+='<path class="'+(feito?'feito':'')+'" d="'+d+'"/>'
  }
  return '<div class="ac-arvore" style="height:'+(linhas*AC_LINHA+4)+'px"><svg viewBox="0 0 300 '+(linhas*AC_LINHA+4)+'" preserveAspectRatio="none" aria-hidden="true">'+fios+'</svg>'+l.map(i=>{
    const e=ACADEMIA[i],est=estudoEstado(i),fora=researchMissing(s,i).filter(([n])=>ACADEMIA[n].arvore!==k),j=pesquisaAtual()
    return '<button type="button" class="ac-no '+est+'" style="left:'+(e.lugar[0]*100/3)+'%;top:'+y(i)+'px" onclick="study('+i+')" aria-label="'+esc(e.nome+' · nível '+s.tech[i]+' de '+e.maximo+' · '+ESTUDO_ESTADOS[est])+'">'+
      '<span class="ac-medalha">'+portrait(e.arte,'')+(est==='bloqueada'?padlock():'')+(fora.length?'<i class="ac-fora" title="Depende de outra árvore">›</i>':'')+'</span><em>'+(est==='pesquisando'?'<span data-job-time="'+j.id+'">'+secs(j.end-s.t)+'</span>':est==='maximizada'?'Máximo':s.tech[i]+' / '+e.maximo)+'</em><b>'+esc(e.nome)+'</b></button>'
  }).join('')+'</div>'
}
function academiaUI(aba){
  if(!s.levels[8])return buildingUI(8)
  if(aba!==undefined)academiaAba=aba
  show(()=>{
    const k=academiaAba,r=academiaResumo(k)
    return ['Pesquisas da Academia','<div class="ac-tela">'+academiaCurso()+
      '<div class="ac-abas" data-rola="arvores" role="tablist">'+ARVORES.map((a,n)=>{const q=academiaResumo(n);return '<button type="button" role="tab" aria-selected="'+(n===k)+'" class="'+(n===k?'ativa':'')+'" onclick="academiaTroca('+n+')">'+portrait(ARVORE_ARTE[n],'')+'<b>'+esc(a.nome)+'</b><small>'+q.feitos+' / '+q.total+'</small>'+(q.livres&&n!==k?'<i class="ac-livre"></i>':'')+'</button>'}).join('')+'</div>'+
      '<p class="ac-texto">'+esc(ARVORES[k].texto)+'</p>'+academiaArvore(k)+
      '<ul class="ac-legenda">'+Object.entries(ESTUDO_ESTADOS).map(([id,n])=>'<li class="'+id+'">'+n+'</li>').join('')+'</ul>'+
      btn('Bônus da Academia · '+(s.tech.filter(n=>n>0).length||'nenhum')+(s.tech.filter(n=>n>0).length===1?' estudo':s.tech.some(n=>n>0)?' estudos':''),'academiaBonusUI()')+
      '<small>Academia nível '+s.levels[8]+' · poder tecnológico '+(sum(s.tech)*70).toLocaleString('pt-BR')+'. O bônus vale assim que a pesquisa termina; ordens já em andamento mantêm o prazo com que saíram.</small></div>'+btn('Ver a construção','buildingUI(8)')]
  },true,'academiaUI')
}
function academiaTroca(k){
  academiaAba=k;render()
}
function academiaBonusUI(){
  show(()=>['Bônus da Academia',(ARVORES.map((a,k)=>{
    const l=RESEARCH_BRANCHES[k][1].filter(i=>s.tech[i]>0);if(!l.length)return ''
    return '<h3 class="subheading">'+esc(a.nome)+'</h3>'+l.map(i=>'<button type="button" class="ac-bonus peca" onclick="study('+i+')">'+portrait(ACADEMIA[i].arte,'')+'<span><b>'+esc(research[i])+' <small>nível '+s.tech[i]+'</small></b><small>'+esc(researchBenefit(i,s.tech[i]))+'</small></span></button>').join('')
  }).join('')||'<p>Nenhum estudo concluído ainda. Os bônus aparecem aqui assim que a primeira pesquisa terminar.</p>')+btn('Voltar','prev()')],true,'academiaBonusUI')
}
function study(i){
  show(()=>{
    const e=ACADEMIA[i],n=s.tech[i],est=estudoEstado(i),j=pesquisaAtual(),falta=researchMissing(s,i),{academia,castelo}=estudoCidade(i),fim=n>=e.maximo,abre=estudoAbre(i)
    const linha=(feito,art,texto,nota,acao)=>'<button type="button" class="ac-req '+(feito?'feito':'falta')+'" onclick="'+acao+'">'+portrait(art,'')+'<span><b>'+esc(texto)+'</b><small>'+esc(nota)+'</small></span><i>'+(feito?'Pronto':'Ir')+'</i></button>'
    const requisitos=[...(e.exige||[]).map(([k,q])=>linha(s.tech[k]>=q,ACADEMIA[k].arte,research[k]+' · nível '+q,'Você tem nível '+s.tech[k]+' · '+ARVORES[ACADEMIA[k].arvore].nome,'study('+k+')')),
      ...(fim?[]:[linha(s.levels[8]>=academia,site(8,s.levels[8]||1),'Academia nível '+academia,'Atual: '+s.levels[8],'buildingUI(8)')]),
      ...(castelo>1?[linha(s.levels[0]>=castelo,site(0,s.levels[0]),'Castelo nível '+castelo,'Atual: '+s.levels[0],'buildingUI(0)')]:[])]
    const passo=estudoCaminho(i),pronto=est==='disponivel'
    let acao=''
    if(fim)acao='<p class="ac-aviso">Nível máximo alcançado.</p>'
    else if(j?.i===i)acao=academiaCurso()
    else if(falta.length)acao=go('Ir para o que falta · '+research[passo],'study('+passo+')')
    else if(s.levels[0]<castelo)acao=btn('Ver o castelo','buildingUI(0)')
    else if(s.levels[8]<academia)acao=btn('Melhorar a Academia','buildingUI(8)')
    else if(j)acao=btn('A Academia já estuda '+research[j.i],'job('+j.id+')')
    else acao=go('Iniciar pesquisa',"cmd('tech',{i:"+i+'})')
    return [e.nome,'<div class="ac-ficha '+est+'"><span class="ac-medalha">'+portrait(e.arte,'')+(est==='bloqueada'?padlock():'')+'</span><div><small>'+esc(ARVORES[e.arvore].nome)+' · '+ESTUDO_ESTADOS[est]+'</small><b>Nível '+n+' <em>de '+e.maximo+'</em></b><progress max="'+e.maximo+'" value="'+n+'"></progress><span>'+esc(e.texto)+'</span></div></div>'+
      '<div class="ac-efeito"><div><small>Agora</small><b>'+esc(estudoAntes(i,n))+'</b></div>'+(fim?'':'<i></i><div class="depois"><small>Nível '+(n+1)+'</small><b>'+esc(researchBenefit(i,n+1))+'</b></div>')+'</div>'+
      (requisitos.length?'<h3 class="subheading">Requisitos</h3>'+requisitos.join(''):'')+
      (fim?'':cost(techPlan(s,i)))+acao+
      (abre.length?'<h3 class="subheading">Abre caminho para</h3><div class="ac-abre">'+abre.map(k=>'<button type="button" class="'+estudoEstado(k)+'" onclick="study('+k+')">'+portrait(ACADEMIA[k].arte,'')+'<small>'+esc(research[k])+'</small></button>').join('')+'</div>':'')+
      btn('Voltar','prev()')]
  },true,'study')
}
// Entrada pela construção: o que está em curso e o avanço de cada árvore.
function academiaCartao(){
  return academiaCurso()+go('Abrir a árvore de pesquisas','academiaUI()')+'<div class="ac-ramos">'+ARVORES.map((a,k)=>{const r=academiaResumo(k);return '<button type="button" class="peca" onclick="academiaUI('+k+')">'+portrait(ARVORE_ARTE[k],'')+'<b>'+esc(a.nome)+'</b><progress max="'+r.total+'" value="'+r.feitos+'"></progress><small>'+(r.livres?r.livres+(r.livres===1?' disponível':' disponíveis'):r.feitos+' / '+r.total)+'</small></button>'}).join('')+'</div>'
}

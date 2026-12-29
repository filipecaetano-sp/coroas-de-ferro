// Marchas pelo toque: escolher a tropa no mapa, painel compacto, ordens, câmera que acompanha e repetição de missões.
// As regras (o que cada marcha aceita, quanto a aceleração corta, de onde a retirada parte) são de marcha.ts; aqui só se mostra e se pede.
const MISSAO_NOME={gather:'Coleta',attack:'Ataque',raid:'Ataque a reino',scout:'Exploração',assist:'Reforço',send:'Caravana',rally:'Ataque conjunto',wrally:'Ataque conjunto',capital:'Disputa da capital',cacar:'Caçada'}
let marchaSel=null,marchaRumo=null,marchaFim=null,marchaChave=''
const marchaAgora=()=>s.t+Math.max(0,(typeof performance==='object'?performance.now():0)-confirmedAt)
const marchaDono=k=>k<0?s:s.bots[k],marchaCasa=b=>b===s?-1:s.bots.indexOf(b)
const marchaAchada=x=>{const b=x&&marchaDono(x.dono),j=b?.jobs.find(j=>j.id===x.id&&j.p);return j?{b,j}:null}
const marchaEscolhida=(b,j)=>!!marchaSel&&marchaSel.id===j.id&&marchaDono(marchaSel.dono)===b
const marchaMissao=j=>MISSAO_NOME[j.alvo?'cacar':j.action]||'Marcha'
const marchaArte=j=>j.alvo?cacaArte(j.alvo.e):j.action==='gather'?materials[tile(j.p).k]||'medal_collect':{scout:'medal_vigiar',send:'march_supply',assist:'medal_alliance',capital:'medal_crown'}[j.action]||'medal_army'
function marchaLugar(p){
  if(same(p,s.base))return 'Sua cidade'
  const b=town(s,p);if(b)return b.cityName||lordOf(b)
  if(same(p,capital))return 'Capital Imperial'
  const t=tile(p);return t.k>=0&&t.k<6?t.name:'Campo aberto'
}
const marchaAlvoNome=j=>j.alvo?cacaNome(j.alvo.e)+' · nível '+j.alvo.n:marchaLugar(j.p)
const marchaPor=(p,rotulo,nome)=>'<button type="button" class="ma-lugar" onclick="marchaVer(['+p.map(Math.round)+'])"><small>'+rotulo+'</small><b>'+esc(nome||marchaLugar(p.map(Math.round)))+'</b><em>'+p.map(Math.round).join(', ')+'</em></button>'
function marchaCarga(j){
  const maximo=cargo(s,j),atual=j.kind==='hold'&&j.action==='gather'?coletaEstado(s,j).colhido+(j.saque||0):sum(j.loot||zero())*(j.kind==='back'||j.action==='send'?1:0)+(j.kind==='out'?j.saque||0:0)
  return {atual,maximo:Math.max(maximo,atual)}
}
// Bônus que valem para esta marcha agora, com a origem de cada um.
function marchaBonus(j){
  const l=[],luta=['attack','raid','rally','wrally','capital','cacar','assist'].includes(j.alvo?'cacar':j.action),pct=n=>(Math.round(n*1000)/10).toLocaleString('pt-BR')+'%'
  if(luta)for(const m of activeModifiers(s))if(m.alvo==='Ataque')l.push([m.nome,(m.pct>0?'+':'')+m.pct.toLocaleString('pt-BR')+'% ataque'])
  if(j.alvo&&estudo(s,'criatura'))l.push([research[48],'+'+pct(estudo(s,'criatura'))+' contra criaturas'])
  if(j.action==='gather'&&estudo(s,'coleta'))l.push([research[22],'+'+pct(estudo(s,'coleta'))+' de velocidade de coleta'])
  if(estudo(s,'carga'))l.push([research[42],'+'+pct(estudo(s,'carga'))+' de carga'])
  if(s.tech[7])l.push([research[7],researchBenefit(7,s.tech[7])])
  return l
}
// Risco do combate com a tropa que está na estrada, pela mesma conta da batalha.
function marchaRisco(j){
  if(j.kind==='back')return ['Sem combate','A tropa está voltando.']
  if(j.alvo){const m=monstroEm(s,j.p);if(!m||m.id!==j.alvo.id)return ['Alvo perdido','A criatura já não está no local.'];const e=cacaPrevia(s,s,m,j.a,j.formation||0,j.q);return [CACA_DIFICULDADE[e.dificuldade],(e.r.win?'Vitória prevista':'Derrota prevista')+' · baixas de '+cacaPct(e.perdas)]}
  if(j.action==='gather')return ['Sem combate','Enquanto colhe, a tropa pode ser atacada no ponto.']
  if(j.action==='scout')return ['Baixo','O batedor observa e volta.']
  if(j.action==='attack'&&!town(s,j.p)&&[4,5].includes(tile(j.p).k))return [CACA_DIFICULDADE[buscaRisco(s,s,j.p,tile(j.p).k,j.a)],'Estimado com a tropa desta marcha.']
  return ['Desconhecido','Espione o alvo para conhecer a defesa.']
}
// ---------- toque no mapa ----------
// Quem está sob o dedo, da mais próxima para a mais distante. Marcha em combate fica com a cena da luta.
function marchasSob(x,y){
  if(!world||typeof marchasDoQuadro==='undefined')return []
  const alcance=z<.13?20:Math.max(30,Math.min(58,56*z))
  return marchasDoQuadro.filter(m=>!m.luta).map(m=>{const [u,v]=screen(m.x,m.y+(z<.13?0:4));return {b:m.b,j:m.j,d:Math.hypot(u-x,(v-y)*1.15)}}).filter(m=>m.d<=alcance).sort((a,b)=>a.d-b.d||(b.b===s)-(a.b===s))
}
function marchaToque(x,y){
  if(marchaRumo)return marchaRumoToque(x,y),true
  const l=marchasSob(x,y)
  if(!l.length){if(marchaSel||marchaFim)marchaFecha();return false}
  // Debaixo da tropa há um castelo, criatura ou ponto: a escolha oferece os dois.
  const embaixo=pickSprite(x,y)
  if(l.length===1&&!(embaixo&&l[0].d>14)){marchaAbre(l[0].b,l[0].j);return true}
  marchaLista={l:l.map(m=>({dono:marchaCasa(m.b),id:m.j.id})),embaixo}
  show(marchaEscolhaPainel,true,'marchaToque');return true
}
let marchaLista={l:[],embaixo:null}
function marchaEscolhaPainel(){
  return ['O que você quer ver?',marchaLista.l.map(marchaAchada).filter(Boolean).map(({b,j})=>marchaLinhaLista(b,j)).join('')+
    (marchaLista.embaixo?btn('O que está no chão','marchaEmbaixo()'):'')]
}
function marchaEmbaixo(){const f=marchaLista.embaixo;closeAll();f?.()}
function marchaLinhaLista(b,j){
  const meu=b===s,k=marchaCasa(b)
  return '<button type="button" class="ma-linha peca'+(meu?'':hostile(j.action)&&same(j.p,s.base)&&j.kind==='out'?' ameaca':' alheia')+'" onclick="marchaIr('+k+','+j.id+')">'+portrait(meu?marchaArte(j):'medal_army','')+'<span><b>'+esc(meu?marchaMissao(j)+' · '+marchaAlvoNome(j):'Marcha de '+marchaQuem(b,j))+'</b><small>'+esc(jobEstado(b,j))+(meu?' · '+sum(j.a).toLocaleString('pt-BR')+' soldados':'')+'</small></span><em data-ma-tempo="'+k+'.'+j.id+'">'+(j.kind==='hold'&&j.action!=='gather'?'—':secs(Math.max(0,j.end-s.t)))+'</em></button>'
}
const jobEstado=(b,j)=>MARCH_STATES[marchState(b===s?s:{...b,t:s.t},j)]||'Em marcha'
// ---------- cartão do mapa ----------
// Um cartão só, embaixo da tela, para a marcha escolhida e para o alvo localizado pela busca.
function cartaoMapa(html,classe,chave){
  let el=document.querySelector('#cartaoMapa')
  if(!html){if(el)el.hidden=true;document.body.classList.remove('com-cartao');marchaChave='';return}
  if(!el){el=document.createElement('section');el.id='cartaoMapa';el.setAttribute('aria-live','polite');document.body.append(el)}
  if(chave!==marchaChave||el.hidden){el.className=classe;el.innerHTML=typeof html==="function"?html():html;marchaChave=chave}
  el.hidden=false;document.body.classList.add('com-cartao')
}
function marchaAbre(b,j){
  if(typeof buscaFoco!=='undefined')buscaFoco=null
  marchaSel={dono:marchaCasa(b),id:j.id};marchaFim=null;marchaRumo=null;tocar('toque');acordaQuadro();marchaFaixa()
}
function marchaIr(k,id){const m=marchaAchada({dono:k,id});if(!m)return toast('Esta marcha já terminou.');closeAll();if(!world)switchMap(1);marchaAbre(m.b,m.j);const [x,y]=project(marchaPonto(m.b,m.j,marchaAgora()));camDesliza([x,y,Math.max(.62,cams[1][2])],420)}
function marchaFecha(){marchaSel=marchaRumo=marchaFim=null;camSegue=null;acordaQuadro();marchaFaixa()}
function marchaVistaPonto(x){const m=marchaAchada(x);return m&&marchaPonto(m.b,m.j,Math.min(m.j.end,Math.max(m.j.start,s.t+Math.max(0,time-confirmedAt))))}
function marchaSeguir(){
  if(!marchaSel)return
  if(camSegue){camSegue=null;return marchaFaixa()}
  const p=marchaVistaPonto(marchaSel);if(!p)return
  const [x,y]=project(p),alvo={...marchaSel};camDesliza([x,y,Math.max(.62,Math.min(1.1,cams[1][2]))],320);setTimeout(()=>{if(marchaSel&&marchaSel.id===alvo.id&&!points.size&&world){camSegue=alvo;acordaQuadro();marchaFaixa()}},340)
}
function marchaVer(p){camSegue=null;const [x,y]=project(p);if(!world)switchMap(1);closeAll();camDesliza([x,y,Math.max(.5,cams[1][2])],420);marchaFaixa()}
// O que se sabe de uma marcha alheia: só o que o mapa mostra a todos, o que um aliado informa e o que a Torre de vigia identifica.
const marchaContra=(b,j)=>b!==s&&hostile(j.action)&&j.kind==='out'&&!allied(s,b)&&(same(j.p,s.base)||s.jobs.some(m=>m.kind==='hold'&&m.action==='gather'&&same(m.p,j.p)))
function marchaQuem(b,j){const d=marchaContra(b,j)&&(j.beaconIntel||beaconIntel(s,b,j));return d?d.name||'um reino não identificado':b.cityName||lordOf(b)}
function marchaCartaoAlheia(b,j){
  const contra=marchaContra(b,j),amiga=allied(s,b),d=contra?j.beaconIntel||beaconIntel(s,b,j):null,l=[]
  if(contra){
    if(d.range)l.push(['Tropas estimadas',d.range.join('–')]);if(d.total!==undefined)l.push(['Tropas',d.total.toLocaleString('pt-BR')])
    if(d.formation)l.push(['Formação',d.formation]);if(d.commander)l.push(['Comandante',d.commander]);if(d.offense!==undefined)l.push(['Força',d.offense.toLocaleString('pt-BR')]);if(d.risk)l.push(['Risco',d.risk])
  }
  return '<div class="ma-topo">'+portrait(contra?'medal_army':amiga?'medal_alliance':'medal_vigiar','')+'<div><b>'+esc(contra?'Marcha hostil':'Marcha '+(amiga?'aliada':'de outro reino'))+'</b><small>'+esc(marchaQuem(b,j))+' · '+esc(jobEstado(b,j))+'</small></div>'+marchaX()+'</div>'+
    marchaBarra(b,j)+(l.length?'<div class="ma-dados">'+l.map(([k,v])=>'<div><small>'+k+'</small><b>'+esc(String(v))+'</b></div>').join('')+'</div>':'')+
    '<p class="ma-nota">'+(contra?'Alvo: '+(same(j.p,s.base)?'sua cidade':'sua tropa em '+j.p.join(', '))+'. A Torre de vigia de nível mais alto revela mais.':'A composição e a carga de outros reinos não são visíveis.')+'</p>'+
    '<div class="ma-ordens">'+(contra?btn('Ver defesa','defense()'):btn('Ver destino','marchaVer(['+j.p+'])'))+btn(camSegue?'Parar de seguir':'Seguir','marchaSeguir()')+'</div>'
}
const marchaX=()=>'<button type="button" class="ma-x" aria-label="Fechar" onclick="marchaFecha()">×</button>'
const marchaBarra=(b,j)=>'<div class="ma-barra"><progress max="1" value="'+marchProgress(j,s.t)+'" data-ma-barra></progress><div><b data-ma="falta"></b><span data-ma="chega"></span><span data-ma="casas"></span></div></div>'
function marchaCartao(b,j){
  if(b!==s)return marchaCartaoAlheia(b,j)
  const a=marchaAcoes(s,s,j),{de,ate}=marchaTrecho(s,j),carga=marchaCarga(j),bonus=marchaBonus(j),e=marchaEstandarte(s,j),n=sum(j.a)
  const ordem=(rotulo,art,op,porque,nota)=>'<button type="button" class="ma-ordem'+(porque?' off':'')+'" '+(porque?'aria-disabled="true" onclick="toast('+esc(JSON.stringify(porque))+')"':'onclick="'+op+'"')+' data-hint="'+esc(porque||nota)+'">'+portrait(art,'')+'<b>'+rotulo+'</b></button>'
  return '<div class="ma-topo">'+portrait(marchaArte(j),'')+'<div><b>'+esc(marchaMissao(j)+' · '+marchaAlvoNome(j))+'</b><small>'+esc(jobEstado(s,j))+(j.q?' · '+esc(j.q):'')+'</small></div>'+marchaX()+'</div>'+
    (j.kind==='hold'&&j.action!=='gather'?'':marchaBarra(s,j))+
    '<div class="ma-resumo"><button onclick="marchaVer(['+ate.map(Math.round)+'])">'+portrait('busca_lupa','')+'Destino · '+ate.map(Math.round).join(', ')+'</button><b>'+n.toLocaleString('pt-BR')+' soldados</b></div>'+
    '<details class="ma-ficha"><summary>Composição e rota</summary><div class="ma-rota">'+marchaPor(de,'Origem')+'<i></i>'+marchaPor(j.kind==='hold'?j.p:ate,'Destino',j.alvo&&j.kind==='out'?cacaNome(j.alvo.e):'')+'</div>'+
    '<div class="ma-tropas">'+j.a.map((v,i)=>v?'<span>'+portrait(soldiers[i],'')+compactNumber(v)+'</span>':'').join('')+'</div>'+
    '<div class="ma-dados"><div><small>Soldados</small><b>'+n.toLocaleString('pt-BR')+'</b></div><div><small>Poder</small><b>'+(n*10).toLocaleString('pt-BR')+'</b></div><div><small>Carga</small><b data-ma="carga">'+compactNumber(carga.atual)+' / '+compactNumber(carga.maximo)+'</b></div><div><small>Bônus</small><b>'+(bonus.length?bonus.length+(bonus.length===1?' ativo':' ativos'):'Nenhum')+'</b></div></div></details>'+
    '<div class="ma-ordens tres">'+ordem('Acelerar','item_march25','marchaAcelerarUI('+j.id+')',a.acelerar,'−25% do tempo · '+itemCount(s,'march25'))+
      ordem('Reforçar','item_buffAtk1','marchaEstandarteUI('+j.id+')',a.estandarte,e.ativo?'Ativo por '+shortTime(e.ate-s.t):'+'+Math.round(e.bonus*100)+'% por 1 h')+
      ordem('Recuar','medal_city','marchaRecuar('+j.id+')',a.recuar,'Volta de onde está')+'</div>'+
    '<div class="ma-extras">'+btn(portrait('medal_target','')+(camSegue?'Parar de seguir':'Seguir'),'marchaSeguir()',camSegue?'ligado':'')+btn(portrait('medal_map','')+'Mudar destino',a.desviar?'toast('+esc(JSON.stringify(a.desviar))+')':'marchaRumoComeca('+j.id+')',a.desviar?'off':'')+btn(portrait('medal_book','')+'Detalhes','marchaUI('+j.id+')')+btn(portrait('medal_army','')+'Marchas','marchasUI()')+'</div>'
}
// Atualiza o cartão: refaz só quando algo muda; tempo e distância são trocados no lugar.
function marchaFaixa(){
  if(typeof document==='undefined'||!s)return
  if(!world||placement)return cartaoMapa('')
  if(marchaRumo){
    const m=marchaAchada({dono:-1,id:marchaRumo.id});if(!m||marchaAcoes(s,s,m.j).desviar){marchaRumo=null;return marchaFaixa()}
    return cartaoMapa('<div class="ma-topo">'+portrait('medal_target','')+'<div><b>Escolha o novo destino</b><small>Toque num ponto de recurso, acampamento, forte ou criatura.</small></div><button type="button" class="ma-x" aria-label="Cancelar" onclick="marchaRumo=null;marchaFaixa()">×</button></div>','ma-rumo','rumo')
  }
  if(marchaSel){
    const m=marchaAchada(marchaSel)
    if(!m){
      const fim=marchaSel.dono<0&&marchaFeitas()[0];camSegue=null;marchaSel=null
      if(fim&&fim.id===marchaUltima)marchaFim=fim
      acordaQuadro();return marchaFaixa()
    }
    const {b,j}=m;marchaUltima=j.id
    cartaoMapa(()=>marchaCartao(b,j),b===s?'ma-minha':marchaContra(b,j)?'ma-ameaca':'ma-alheia',[marchaSel.dono,j.id,j.kind,j.end,j.start,j.p,s.v,!!camSegue,j.start>s.t].join('|'))
    const el=document.querySelector('#cartaoMapa'),t=marchaAgora(),falta=Math.max(0,(j.start>s.t?j.start:j.end)-t),poe=(k,v)=>{const x=el.querySelector('[data-ma="'+k+'"]');if(x&&x.textContent!==v)x.textContent=v}
    poe('falta',(j.start>s.t?'Parte em ':j.kind==='hold'?'Termina em ':j.kind==='back'?'Em casa em ':'Chega em ')+secs(falta));poe('chega','às '+horaMarcada(j.start>s.t?j.start:j.end));poe('casas',j.kind==='hold'?'':Math.ceil(marchaFalta(b,j,t))+' casas')
    if(b===s&&j.kind==='hold'){const c=marchaCarga(j);poe('carga',compactNumber(c.atual)+' / '+compactNumber(c.maximo))}
    const barra=el.querySelector('[data-ma-barra]');if(barra)barra.value=marchProgress(j,t)
    return
  }
  if(marchaFim){
    const r=marchaFim
    return cartaoMapa('<div class="ma-topo">'+portrait(marchaArte(r),'')+'<div><b>Missão concluída</b><small>'+esc(MISSAO_NOME[r.alvo?'cacar':r.action]+' · '+marchaAlvoNome(r))+' · a tropa está em casa</small></div>'+marchaX()+'</div><div class="ma-ordens">'+go('Repetir missão','marchaRepetir('+r.id+')')+btn(portrait('medal_army','')+'Marchas','marchasUI()')+'</div>','ma-fim','fim'+r.id)
  }
  if(typeof buscaCartao==='function'&&buscaCartao())return
  cartaoMapa('')
}
let marchaUltima=0
// ---------- ordens ----------
let marchaQtd=1
function marchaAcelerarUI(id){
  marchaQtd=1
  show(()=>{
    const j=s.jobs.find(x=>x.id===id),motivo=j?marchaAcoes(s,s,j).acelerar:'Esta marcha já terminou.';if(motivo)return ['Acelerar marcha','<p>'+motivo+'</p>'+btn('Voltar','prev()')]
    const n=itemCount(s,'march25'),max=Math.min(n,marchaLimite(s,j))
    marchaQtd=Math.max(1,Math.min(max,marchaQtd))
    const c=marchaAcelerada(s,j,marchaQtd),k=allianceStore.findIndex(d=>d.id==='march25'),d=allianceStore[k],pode=storeAvailability(s,k),caca=cacaLiberada()&&cacaLoja(s).find(x=>x.id==='march25')
    const quadro=(rotulo,v,nota,cls='')=>'<div class="'+cls+'"><small>'+rotulo+'</small><b>'+v+'</b><small>'+nota+'</small></div>'
    return ['Acelerar marcha','<div class="ma-item">'+portrait('item_march25','')+'<div><b>'+esc(itemsById.march25.name)+'</b><small>Reduz em 25% o tempo do caminho que falta. A tropa continua de onde está.</small></div></div>'+
      '<div class="ma-conta">'+quadro('Falta agora',secs(c.falta),'chega às '+horaMarcada(j.end))+'<i></i>'+quadro('Depois do item',secs(c.depois),'chega às '+horaMarcada(c.chega),'depois')+'</div><p class="ma-ganho">Ganho de '+secs(c.corta)+' nesta '+(j.kind==='back'?'volta':'ida')+(j.kind==='out'&&j.action!=='send'?'. O tempo da volta não muda.':'.')+'</p>'+
      (n?'<div class="ct-passo"><button aria-label="Menos" '+(marchaQtd===1?'disabled':'')+' onclick="marchaQtd--;render()">−</button><b>'+marchaQtd+' / '+n+'</b><button aria-label="Mais" '+(marchaQtd>=max?'disabled':'')+' onclick="marchaQtd++;render()">+</button></div>'+go('Usar '+marchaQtd+' · você tem '+n,'marchaAcelera('+id+')'):atalhosLoja([itemsById.march25],'Marcha')+
        (s.region.clan>=0?(pode?go('Comprar 1 na loja da aliança · '+d.price+' créditos',"marchaCompra('alianca',"+k+')'):'<p class="ma-nota">Loja da aliança: '+d.price+' créditos, até '+d.limit+' por dia. Você tem '+s.strategy.merit.toLocaleString('pt-BR')+' créditos'+(s.strategy.bought[k]>=d.limit?' e já comprou o limite de hoje':'')+'.</p>'):'')+
        (caca?(caca.restam>0&&!caca.falta.length?btn('Trocar '+Object.entries(caca.custo).map(([k,v])=>v+'× '+itemsById[k].name.toLowerCase()).join(' e '),"marchaCompra('caca')"):'<p class="ma-nota">Pavilhão de caça: '+Object.entries(caca.custo).map(([k,v])=>v+'× '+itemsById[k].name.toLowerCase()).join(' e ')+(caca.restam>0?'.':'. Limite da semana atingido.')+'</p>'):''))+btn('Voltar','prev()')]
  },true,'marchaAcelerarUI')
}
async function marchaAcelera(id){
  const antes=s.jobs.find(x=>x.id===id)?.end
  if(await cmd('useItem',{item:'march25',n:marchaQtd,i:id})){const j=s.jobs.find(x=>x.id===id);toast(j&&antes?'Marcha acelerada · '+secs(antes-j.end)+' a menos':'Marcha acelerada');marchaFaixa()}
}
async function marchaCompra(onde,k){if(await cmd(...(onde==='caca'?['caca',{op:'troca',id:'march25'}]:['allianceBuy',{i:k,n:1}])))toast('Aceleração de marcha guardada na mochila')}
function marchaEstandarteUI(id){
  show(()=>{
    const j=s.jobs.find(x=>x.id===id),motivo=j?marchaAcoes(s,s,j).estandarte:'Esta marcha já terminou.';if(motivo)return ['Reforçar','<p>'+motivo+'</p>'+btn('Voltar','prev()')]
    const e=marchaEstandarte(s,j),n=itemCount(s,'buffAtk1'),pct=Math.round(e.bonus*100),caca=cacaLiberada()&&cacaLoja(s).find(x=>x.id==='buffAtk1'),cheio=e.depois-s.t>RULES.bonus.ataque.tetoHoras*3600000
    return ['Reforçar','<div class="ma-item">'+portrait('item_buffAtk1','')+'<div><b>'+esc(itemsById.buffAtk1.name)+'</b><small>+'+pct+'% de ataque para todas as tropas do seu reino, não só para esta marcha.</small></div></div>'+
      '<div class="ma-lista"><div><span>Situação</span><b>'+(e.ativo?'Ativo até '+horaMarcada(e.ate)+' · '+secs(e.ate-s.t):'Inativo')+'</b></div><div><span>Chegada desta marcha</span><b>'+horaMarcada(j.end)+'</b></div>'+
      '<div class="'+(e.cobreAgora&&e.ativo?'ok':'falta')+'"><span>Cobre o combate hoje</span><b>'+(e.cobreAgora&&e.ativo?'Sim':'Não')+'</b></div>'+(cheio?'':'<div class="'+(e.cobreDepois?'ok':'falta')+'"><span>Com mais 1 hora</span><b>Até '+horaMarcada(e.depois)+(e.cobreDepois?' · cobre':' · não cobre')+'</b></div>')+'</div>'+
      '<p class="ma-nota">O bônus vale no momento da luta. Não altera batalhas já decididas. Usar de novo soma tempo, até '+RULES.bonus.ataque.tetoHoras+' horas; a porcentagem não aumenta.</p>'+
      (cheio?'<div class="alert">O estandarte já está perto do limite de duração.</div>':n?go('Erguer o estandarte · você tem '+n,'marchaErgue()'):atalhosLoja([itemsById.buffAtk1],'Marcha')+(caca?(caca.restam>0&&!caca.falta.length?btn('Trocar '+Object.entries(caca.custo).map(([k,v])=>v+'× '+itemsById[k].name.toLowerCase()).join(' e ')+' no Pavilhão',"cacaTrocar('buffAtk1')"):'<p class="ma-nota">Pavilhão de caça: '+Object.entries(caca.custo).map(([k,v])=>v+'× '+itemsById[k].name.toLowerCase()).join(' e ')+'.</p>'):''))+btn('Voltar','prev()')]
  },true,'marchaEstandarteUI')
}
async function marchaErgue(){if(await cmd('useItem',{item:'buffAtk1',n:1})){toast('Estandarte de Guerra erguido · ataque do reino +'+Math.round(RULES.bonus.ataque.pct*100)+'%');marchaFaixa()}}
async function marchaRecuar(id){
  const j=s.jobs.find(x=>x.id===id),motivo=j&&marchaAcoes(s,s,j).recuar;if(!j||motivo)return toast(motivo||'Esta marcha já terminou.')
  const parada=j.kind==='hold',ms=parada?j.duration:marchaRetirada(s,j).ms
  if(await perguntar({titulo:'Recuar a tropa?',texto:(parada?'Ela volta com a carga que já recolheu':'Ela dá meia-volta de onde está, com todos os soldados'+(j.saque?' e a carga':''))+'. Chega em casa em '+secs(ms)+(j.conjunta||marchaAcoes(s,s,j).conjunta?'. O ataque conjunto perde esta tropa.':'.'),ok:'Recuar'})&&await cmd('recall',{i:id})){if(world)marchaFaixa()}
}
// ---------- mudança de destino ----------
function marchaRumoComeca(id){closeAll();if(!world)switchMap(1);marchaSel={dono:-1,id};marchaRumo={id};camSegue=null;marchaFaixa()}
async function marchaRumoToque(x,y){
  const p=inverse(cams[1][0]+(x-W/2)/z,cams[1][1]+(y-H/2)/z).map(Math.round),id=marchaRumo.id,j=s.jobs.find(k=>k.id===id);if(!inRealm(p)||!j)return
  // O dedo raramente acerta a casa exata: vale o alvo mais próximo a até uma casa e meia.
  let melhor=null
  for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
    const q=[p[0]+dx,p[1]+dy];if(!inRealm(q))continue
    const m=monstroEm(s,q),k=tile(q).k,a=m&&cacaLiberada()?'cacar':k>=0&&k<4?'gather':k===4||k===5?'attack':'';if(!a||town(s,q))continue
    const [u,v]=project(q),[c,d]=screen(u,v),dist=Math.hypot(c-x,d-y);if(!melhor||dist<melhor.dist)melhor={q,a,m,dist}
  }
  if(!melhor)return toast('Aqui não há recurso, acampamento, forte ou criatura.')
  const {q,a,m}=melhor,de=marchaPonto(s,j,s.t),seg=marchSeconds(s,s,q,j.a,de),nome=m?cacaNome(m.e)+' nível '+m.n:tile(q).name+' nível '+tile(q).l
  if(await perguntar({titulo:'Mudar o destino?',texto:nome+' em '+q.join(', ')+'. A tropa segue de onde está, '+Math.ceil(distance(de,q))+' casas, e chega em '+secs(seg*1000)+'.',ok:'Mudar destino'})&&await cmd('redirect',{i:id,p:q,action:a,...(m?{alvo:m.id}:{})})){
    marchaRumo=null;const n=s.jobs.find(k=>k.kind==='out'&&same(k.p,q)&&k.parte);if(n)marchaSel={dono:-1,id:n.id};toast('Novo destino · '+nome);marchaFaixa()
  }
}
// ---------- detalhes, lista e missões repetidas ----------
function marchaUI(id){
  show(()=>{
    const j=s.jobs.find(x=>x.id===id&&x.p);if(!j)return ['Marcha concluída','<p>A tropa já está em casa.</p>'+btn('Marchas','marchasUI()')]
    const a=marchaAcoes(s,s,j),r=marchaRisco(j),bonus=marchaBonus(j),carga=marchaCarga(j),fav=s.fav.some(p=>same(p,j.p)),t=marchaTrecho(s,j)
    return [marchaMissao(j),'<div class="ma-item">'+portrait(marchaArte(j),'')+'<div><b>'+esc(marchaAlvoNome(j))+'</b><small>'+esc(jobEstado(s,j))+(j.start>s.t&&!j.alvo?' · parte às '+horaMarcada(j.start)+(j.partner?' · '+lord(j.partner,s):''):'')+'</small></div><b class="job-clock" data-job-time="'+id+'">'+secs((j.start>s.t?j.start:j.end)-s.t)+'</b></div>'+jobMeter(j)+
      '<div class="ma-lista"><div><span>Caminho</span><b>'+t.de.map(Math.round).join(', ')+' até '+(j.kind==='hold'?j.p:t.ate).map(Math.round).join(', ')+'</b></div><div><span>Falta percorrer</span><b>'+(j.kind==='hold'?'No destino':Math.ceil(marchaFalta(s,j))+' casas')+'</b></div><div><span>'+(j.kind==='back'?'Em casa':j.kind==='hold'?'Fim da estadia':'Chegada')+'</span><b>às '+horaMarcada(j.end)+'</b></div>'+(j.kind==='back'||j.action==='send'?'':'<div><span>Tempo de volta</span><b>'+secs(marchaVolta(s,j))+'</b></div>')+
      '<div><span>Comandante</span><b>'+esc(j.q||'Sem comandante')+'</b></div><div><span>Formação</span><b>'+esc(formations[j.formation||0]?.name||'Padrão')+'</b></div><div><span>Tropa</span><b>'+esc(fmt(j.a,units)||'—')+'</b></div><div><span>Poder</span><b>'+(sum(j.a)*10).toLocaleString('pt-BR')+'</b></div>'+
      '<div><span>Carga</span><b>'+carga.atual.toLocaleString('pt-BR')+' de '+carga.maximo.toLocaleString('pt-BR')+'</b></div><div><span>Risco</span><b>'+esc(r[0])+'</b></div></div><p class="ma-nota">'+esc(r[1])+'</p>'+
      (j.kind==='hold'&&j.action==='gather'?coletaMedidor(j):'')+
      (bonus.length?'<h3 class="subheading">Bônus ativos</h3>'+bonus.map(([n,v])=>'<div class="bonus-row"><span><b>'+esc(n)+'</b></span><b>'+esc(v)+'</b></div>').join(''):'')+
      (a.acelerar?'':go('Acelerar marcha','marchaAcelerarUI('+id+')'))+(a.estandarte?'':btn('Reforçar','marchaEstandarteUI('+id+')'))+(a.recuar?'':btn('Chamar de volta','marchaRecuar('+id+')'))+(a.desviar?'':btn('Mudar destino','marchaRumoComeca('+id+')'))+
      btn('Ver no mapa','marchaIr(-1,'+id+')')+btn('Ver destino '+j.p,'center(['+j.p+'])')+btn(fav?'Tirar destino dos favoritos':'Guardar destino nos favoritos',"cmd('fav',{p:["+j.p+']})')+btn('Todas as marchas','marchasUI()')]
  },true,'marchaUI')
}
function marchasUI(){
  show(()=>{
    const l=s.jobs.filter(j=>j.p).sort((a,b)=>a.end-b.end),contra=[...invasionList(),...ataquesAosPontos(s)],feitas=marchaFeitas()
    return ['Marchas ativas',statStrip([['Em uso',l.length+' / '+marchLimit(s)],['Soldados fora',sum(l.flatMap(j=>j.a))],['Na cidade',sum(s.army)]])+
      (contra.length?'<h3 class="subheading">Contra você</h3>'+contra.map(({b,j})=>marchaLinhaLista(b,j)).join('')+btn('Posto de vigilância','defense()'):'')+
      '<h3 class="subheading">Suas tropas</h3>'+(l.map(j=>marchaLinhaLista(s,j)).join('')||'<div class="invEmpty"><b>Nenhuma tropa na estrada</b><p>Escolha um alvo no mapa ou use a busca.</p></div>')+
      go('Buscar um alvo','buscaUI()')+
      (feitas.length?'<h3 class="subheading">Missões concluídas</h3>'+feitas.map(r=>'<div class="ma-feita">'+portrait(marchaArte(r),'')+'<span><b>'+esc(MISSAO_NOME[r.alvo?'cacar':r.action]+' · '+marchaAlvoNome(r))+'</b><small>'+r.p.join(', ')+' · '+dataHora(r.t)+'</small></span>'+btn('Repetir','marchaRepetir('+r.id+')')+'</div>').join('')+'<small>Repetir abre a preparação já com o alvo escolhido. A tropa só sai quando você enviar.</small>':'')]
  },true,'marchasUI')
}
// As últimas missões ficam neste aparelho: são só um atalho e não fazem parte da partida.
const marchaMemoria=()=>'coroasMissoes_'+(contaMarca?'reino'+contaMarca:window.testServer?s.cityName||'reino':s.pioneer?'pioneer':'classic')+'-'+s.start
function marchaFeitas(){try{const l=JSON.parse(localStorage[marchaMemoria()]||'[]');return Array.isArray(l)?l.filter(r=>r&&Array.isArray(r.p)&&inRealm(r.p)&&MISSAO_NOME[r.action]&&(!r.alvo||cacaEspecie(r.alvo.e))).slice(0,5):[]}catch{return []}}
function marchaRegistra(antes,depois){
  if(!antes||antes.start!==depois.start)return
  const novas=antes.jobs.filter(j=>j.p&&j.kind==='back'&&['gather','attack','scout','cacar'].includes(j.alvo?'cacar':j.action)&&!j.rally&&!depois.jobs.some(k=>k.id===j.id));if(!novas.length)return
  const l=novas.map(j=>({id:j.id,p:j.p.slice(),action:j.action,a:j.a.slice(),formation:j.formation||0,t:depois.t,...(j.alvo?{alvo:{e:j.alvo.e,n:j.alvo.n}}:{})})),chave=r=>[r.p,r.action,r.alvo?.e].join()
  const todas=[...l,...marchaFeitas().filter(r=>!l.some(x=>chave(x)===chave(r)))].slice(0,5);try{localStorage[marchaMemoria()]=JSON.stringify(todas)}catch{}
}
async function marchaRepetir(id){
  const r=marchaFeitas().find(x=>x.id===id);if(!r)return toast('Esta missão não está mais guardada.')
  const k=tile(r.p).k,m=r.alvo&&monstroEm(s,r.p),serve=r.alvo?m&&m.e===r.alvo.e:k>=0&&k<4?nodeStock(s,r.p,s.t)>0&&!pontoOcupado(s,r.p):r.action==='scout'||!(s.used[String(r.p)]>s.t)
  marchaFim=null
  const abre=(p,n)=>{closeAll();if(!world)switchMap(1);const [x,y]=project(p);camDesliza([x,y,Math.max(.62,cams[1][2])],420);marchaFaixa();if(r.alvo)cacaAlvoUI(p);else dispatchUI(r.action,p)}
  if(serve)return abre(r.p)
  const cat=r.alvo?(cacaEspecie(r.alvo.e).encontro?'chefes':cacaEspecie(r.alvo.e).covil?'covis':'monstros'):k<4?BUSCA_CATEGORIAS.find(c=>c.k===k)?.id:k===5?'fortes':'acampamentos',x=cat&&buscaParecido(s,s,{cat,e:r.alvo?.e,p:r.p,n:r.alvo?r.alvo.n:tile(r.p).l})
  if(!x)return toast('O alvo não está disponível e não há outro parecido por perto.')
  if(await perguntar({titulo:'O alvo já não está disponível',texto:'Há um parecido em '+x.p.join(', ')+': '+x.nome+' nível '+x.n+', a '+Math.round(x.d)+' casas.',ok:'Ver o parecido'}))abre(x.p)
}

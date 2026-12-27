// Orientação de Sir Aldric: cartão do passo atual, destaque e seta sobre o alvo real, dicas contextuais, capítulos e cerimônia.
// O que fazer e por quê vem pronto de storySituacao(s); aqui só se mostra onde tocar. Nada bloqueia o toque: destaque e
// seta ignoram o ponteiro e o cartão ocupa só o próprio espaço.
let guia=null,asideToques=0,ringAntes=false
for(const e of ['touchmove','wheel'])aside.addEventListener(e,()=>asideToques++,{passive:true})
const aldricImg=(rosto,cls='')=>'<img class="aldric '+cls+'" draggable="false" alt="'+esc(STORY.conselheiro.nome)+'" src="'+(textures.get('aldric_'+(STORY.conselheiro.rostos.includes(rosto)?rosto:'neutra'))?.src||'')+'">'

// Sir Aldric respira (CSS) e pisca. O piscar troca o retrato inteiro por uma versão com as pálpebras pintadas, montada uma vez por
// expressão, sem deformar o rosto e sem elemento a mais na tela. Um relógio só para todos os retratos visíveis.
const ALDRIC_PISCA={x:250,y:104,w:148,h:56},aldricFechados=new Map()
function aldricFechado(rosto){
  if(aldricFechados.has(rosto))return aldricFechados.get(rosto)
  const base=textures.get('aldric_'+rosto),olho=textures.get('aldric_pisca'),i=STORY.conselheiro.rostos.indexOf(rosto),p=ALDRIC_PISCA;if(!base?.width||!olho?.width||i<0)return null
  const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.drawImage(base,0,0,512,512);x.drawImage(olho,0,i*p.h,p.w,p.h,p.x,p.y,p.w,p.h)
  aldricFechados.set(rosto,null)
  c.toBlob(b=>{if(!b)return;const im=new Image;im.src=URL.createObjectURL(b);im.decode().then(()=>aldricFechados.set(rosto,im.src)).catch(()=>{})},'image/webp',.9)
  return null
}
function aldricPisca(){
  const calmo=document.hidden||document.body.matches('.reduced-motion,.fx-reduzido')
  setTimeout(aldricPisca,calmo?4000:2600+Math.random()*3800);if(calmo)return
  for(const im of document.querySelectorAll('img.aldric')){
    if(im.dataset.pisca||!im.getClientRects().length)continue
    const rosto=STORY.conselheiro.rostos.find(r=>textures.get('aldric_'+r)?.src===im.src),fechado=rosto&&aldricFechado(rosto);if(!fechado)continue
    const aberto=im.src,fecha=ms=>{im.src=fechado;setTimeout(()=>{if(im.src===fechado)im.src=aberto},ms)}
    im.dataset.pisca=1;fecha(130);const duas=Math.random()<.22;if(duas)setTimeout(()=>fecha(100),290);setTimeout(()=>delete im.dataset.pisca,duas?500:220)
  }
}
setTimeout(aldricPisca,3000)
// Conselhos espontâneos: todos, só os essenciais (ataque, defesa, hospital lotado) ou nenhum. Consultar Sir Aldric sempre funciona.
const conselhosAjuste=()=>'<div class="row"><label>Conselhos espontâneos<small>Balões curtos de Sir Aldric enquanto você joga</small></label><select aria-label="Conselhos espontâneos" onchange="cmd(\'story\',{op:\'dicas\',n:Number(this.value)})">'+[[2,'Todos'],[1,'Só os essenciais'],[0,'Nenhum']].map(([k,v])=>'<option value="'+k+'" '+(storyView(s).conselhos===k?'selected':'')+'>'+v+'</option>').join('')+'</select></div>'

// ---------- onde está o alvo ----------
function guiaVisivel(seletor,raiz=document){
  for(const el of raiz.querySelectorAll(seletor)){const r=el.getClientRects()[0];if(r&&r.width&&!el.disabled&&!el.hidden)return el}
  return null
}
// Retângulo de mundo da construção (ou do lote que ela vai ocupar).
function guiaLote(i){
  if(!s.layout&&i&&i!==12)return null
  let x,y,w=176,h=150,base=34
  if(i===12){[x,y]=cityGatePoint();w=190;h=170}
  else if(s.levels[i]>0||s.jobs.some(j=>j.kind==='build'&&j.i===i)){[x,y]=buildingPosition(s,i);if(!i){w=330;h=300}}
  else{const lote=suggestParcel(s,i);if(lote===null||lote===undefined)return null;[x,y]=lotCenter(lote);w=190;h=124;base=62}
  return {mundo:[x,y],x,y,w,h,base}
}
function guiaPredio(i){
  const a=guiaLote(i);if(!a||!z)return null
  const [sx,sy]=screen(a.x,a.y),w=Math.max(72,a.w*z),h=Math.max(60,a.h*z)
  return {x:sx-w/2,y:sy+a.base*z-h,w,h,forma:'predio'}
}
const guiaRet=(el,forma='botao')=>{if(!el)return null;const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,el,forma}}
const guiaProdutor=k=>[1,5,6,7].includes(k)?k:[1,5,6,7][k]
function guiaNoMenu(tipo,n,acao){
  const na=sel=>guiaVisivel(sel,aside),pr=n=>aside.querySelector('[data-obra-painel="'+n+'"]')
  const obra=i=>na('button[onclick="buildAction('+i+')"]')||na('button.go[onclick="buildingUI('+i+')"]')||na('.constructionCard[onclick="buildingUI('+i+')"]')||na('button[onclick="buildingUI('+i+')"]')
  if(tipo==='lote')return obra(n)
  if(tipo==='gratis')return pr(n)||na('[onclick*="\'finish\',{i:'+n+'}"]')||na('[onclick="obraConcluir('+n+')"]')||na('[onclick="job('+n+')"]')
  if(tipo==='recolher')return na('#collectAll')||na('[onclick*="\'collect"]')
  if(tipo==='missao')return na('[data-receber="tudo"]')||na('[data-receber="campanha"]')||na('.mi-abas button:nth-child(2)')
  if(tipo==='cronica')return na('[data-receber^="cap"]')
  if(tipo==='mochila')return na('[onclick^="useSelectedItem("]')||na('.itemCard:not(.unavailable)')
  if(tipo==='socorro')return na('[onclick="cmd(\'aid\')"]')
  if(tipo==='treinar')return na('#trainSubmit')||obra(2)
  if(tipo==='marcha')return na('button[onclick="sendMarch()"]')||na('[onclick^="dispatchUI(\''+(acao||'gather')+'\'"]')
  return null
}
// Alvo na tela, por destino. Serve ao tutorial e às dicas.
function alvoNaTela(destino,acao){
  const [tipo,resto='']=String(destino||'').split(':'),n=Number(resto),botao=(sel,forma)=>guiaRet(guiaVisivel(sel),forma)
  if(panel){const el=guiaNoMenu(tipo,n,acao);return el?guiaRet(el):['fila','cerimonia','registro'].includes(tipo)?null:guiaRet(guiaVisivel('button[aria-label="Fechar"]',aside))}
  if(placement)return botao('#confirmPlace')
  if(['missao','cronica','missoes'].includes(tipo))return botao('footer [onclick="missionList()"]','medalha')
  if(tipo==='mochila')return botao('footer [onclick="bag()"]','medalha')
  if(tipo==='correio')return botao('footer [onclick="mail()"]','medalha')
  if(tipo==='alianca')return botao('footer [onclick="alliance()"]','medalha')
  if(tipo==='perfil')return botao('.governor-hud','medalha')
  if(tipo==='vip')return botao('.vip-selo')
  if(tipo==='escudo')return botao('.shield-chip')||botao('footer [onclick="bag()"]','medalha')
  if(['socorro','registro','cerimonia'].includes(tipo))return null
  if(tipo==='mapa')return world?null:botao('#switch','medalha')
  if(tipo==='marcha'){
    if(!world)return botao('#switch','medalha')
    if(!z)return null
    const [x,y]=screen(...project(resto.split(',').map(Number)));return {x:x-40,y:y-46,w:80,h:68,forma:'predio'}
  }
  if(tipo==='busca')return botao(world?'#region .busca-medal':'#switch','medalha')
  if(tipo==='marchas')return botao('#tasks .marchas-medal','medalha')
  if(world)return botao('#switch','medalha')
  // Com o menu do prédio aberto o medalhão some: o destaque passa para "Concluir" no próprio menu.
  if(tipo==='gratis'&&ring&&s.jobs.some(j=>j.id===n&&j.i===ring.i)){const b=botao('.ring-act[aria-label^="Concluir"]','medalha');if(b)return b}
  if(tipo==='gratis')return botao('.obra-btn.pronto[data-obra="'+n+'"]','gratis')||botao('#tasks .timer-medal.ready','medalha')
  if(tipo==='fila'){const j=s.jobs.find(j=>j.id===n);return j&&!j.p?guiaPredio(j.kind==='build'?j.i:jobHome(j)[0]):null}
  if(tipo==='recolher')return botao('#region .collect-medal','medalha')||guiaPredio(guiaProdutor(n))
  if(tipo==='acelerar'){const j=storyPrecisaAcelerar(s);return j?botao('.obra-btn[data-obra="'+j.id+'"]')||botao('#tasks .timer-medal','medalha'):null}
  const i=tipo==='lote'?n:tipo==='treinar'?2:tipo==='pesquisa'?slotsOf(8).find(k=>s.levels[k]>0):tipo==='forja'?FERRARIA:undefined
  if(i===undefined)return null
  if(ring&&ring.i===i){const b=botao('.ring-act[aria-label^="'+(tipo==='treinar'?'Treinar':tipo==='pesquisa'?'Pesquisar':tipo==='forja'?'Forjar':'Melhorar')+'"]','medalha');if(b)return b}
  return guiaPredio(i)
}
function alvoFocar(destino){
  const [tipo,resto='']=String(destino||'').split(':'),n=Number(resto)
  if(tipo==='marcha'){if(world){const [x,y]=project(resto.split(',').map(Number));cams[1]=[x,y+40,1];saveCam()}return}
  if(world)return
  const j=['fila','gratis'].includes(tipo)&&s.jobs.find(j=>j.id===n),i=tipo==='lote'?n:tipo==='treinar'?2:tipo==='recolher'?guiaProdutor(n):j&&!j.p?(j.kind==='build'?j.i:jobHome(j)[0]):undefined
  if(i===undefined||i===null)return
  const a=guiaLote(i);if(!a)return
  const zoom=i?Math.max(.95,Math.min(1.2,cams[0][2])):1,k=townBaseScale()*zoom
  // O cartão ocupa a base: o alvo fica um pouco acima do meio.
  glideTo(a.mundo[0],a.mundo[1]+90/k,zoom,650)
}

// ---------- cartão ----------
const GUIA_ACAO={missao:'Abrir jornada',cronica:'Ver capítulo',mochila:'Abrir mochila',socorro:'Pedir socorro',registro:'Apresentar-se',cerimonia:'Ir ao pátio',fila:'Localizar',gratis:'Mostrar'}
function guiaMontar(){
  const el=document.createElement('div');el.id='guia'
  el.innerHTML='<div class="gd-foco" hidden><i></i><i></i><i></i><i></i></div><img class="gd-seta" hidden alt="" draggable="false" src="'+(textures.get('seta')?.src||'')+'"><section class="gd-cartao" aria-live="polite"></section>'
  document.body.appendChild(el)
  guia={el,foco:el.children[0],seta:el.children[1],cartao:el.children[2],chave:'',passo:'',alvo:'',cap:'',focar:null,livre:false,raf:0,quadro:0,rolado:'',ret:'',sit:null}
  guia.cartao.addEventListener('click',e=>{const a=e.target.closest('[data-g]')?.dataset.g;if(a)guiaAcao(a)})
  return guia
}
function guiaAcao(a){
  const q=guia?.sit;if(!q)return
  if(a==='livre'){if(guia.aperto)guia.aperto=guia.livre=false;else guia.livre=!guia.livre;guia.chave='';if(!guia.livre)alvoFocar(q.alvo);guiaDesenhar()}
  else if(a==='pular')storySkip()
  else if(a==='ajuda')ajudaUI({treinar:'tropas',marcha:'marchas',recompensa:'missoes',coletar:'recursos',registro:'identidade'}[q.tipo]||'construcoes')
  else if(a==='ver')storyVisto()
  else if(a==='ir'){
    const tipo=q.alvo.split(':')[0]
    if(['missao','cronica','mochila','registro','cerimonia'].includes(tipo))irPara(q.alvo)
    else if(tipo==='socorro')socorroUI()
    else if(tipo==='fila'){const j=s.jobs.find(j=>j.id===Number(q.alvo.split(':')[1]));if(j?.p)center(j.p);else alvoFocar(q.alvo)}
    else if(tipo==='marcha'&&!world)switchMap(1),alvoFocar(q.alvo)
    else{if(world&&tipo!=='marcha')switchMap(0);alvoFocar(q.alvo)}
  }
}
// Perguntas das telas enquanto a orientação está em curso.
function storyGuiding(){return !!guia}
function guiaRemover(){document.body.classList.remove('guiado');if(!guia)return;cancelAnimationFrame(guia.raf);guia.el.remove();guia=null}
function storyTick(){
  if(typeof STORY==='undefined'||!s||semIntro||window.introAtiva||document.querySelector('#loading'))return
  const q=s.story?.tutorial==='ativo'?storySituacao(s):null
  medirPasso(q?.passo||null,q?.estado)
  if(!q){guiaRemover();if(s.story)aldricTick(storyView(s));return}
  if(document.querySelector('#cerimonia,#registro'))return
  aldricRemover()
  if(!guia){guiaMontar();guia.raf=requestAnimationFrame(guiaQuadro)}
  const antes=guia.passo;guia.sit=q
  if(antes!==q.passo){
    if(antes){guia.livre=false;guia.feito=STORY.passos.find(p=>p.id===antes)?.objetivo||'';guia.feitoAte=performance.now()+2600;tocar('nivel')}
    if(guia.cap!==q.capitulo.id){guia.fita=guia.cap?'Capítulo '+q.capitulo.numero+' · '+q.capitulo.titulo:'';guia.cap=q.capitulo.id}
    guia.passo=q.passo;guia.rolado=''
  }
  // A câmera só anda sozinha quando o alvo muda, nunca enquanto o jogador explora.
  if(guia.alvo!==q.alvo){guia.alvo=q.alvo;guia.aperto=false;if(!guia.livre)guia.focar=q.alvo}
  guiaDesenhar()
}
// Fita curta com o capítulo novo, só com a cidade ou o mapa à vista. Não pede toque.
function guiaFita(texto){
  const el=document.createElement('div');el.className='gd-fita';el.setAttribute('role','status');el.innerHTML='<span>'+esc(texto)+'</span>'
  document.body.appendChild(el);setTimeout(()=>el.remove(),2300)
}
function guiaDesenhar(){
  if(!guia?.sit)return
  const q=guia.sit,feito=guia.feito&&performance.now()<guia.feitoAte?guia.feito:'',mini=!!panel||!!placement||guia.livre||guia.aperto,passiva=!!panel||!!placement
  const chave=[q.passo,q.estado,q.alvo,q.texto,mini,passiva,feito].join('|')
  if(chave===guia.chave)return
  guia.chave=chave
  guia.cartao.className='gd-cartao'+(mini?' mini':'')+(passiva?' passiva':'')
  if(mini){guia.cartao.innerHTML='<button type="button" class="gd-rosto" data-g="livre" aria-label="Mostrar orientação de Sir Aldric">'+aldricImg(q.rosto)+'</button><span class="gd-mini"><b>'+esc(q.objetivo)+'</b><em data-fim></em></span>';return}
  const tipo=q.alvo.split(':')[0],rotulo=GUIA_ACAO[tipo]||'Mostrar'
  guia.cartao.innerHTML='<div class="gd-rosto">'+aldricImg(q.rosto)+'</div><div class="gd-corpo"><div class="gd-topo"><span><b>'+esc(STORY.conselheiro.nome)+'</b><small>'+esc(q.capitulo.numero+' · '+q.capitulo.titulo)+'</small></span><button type="button" data-g="ajuda" aria-label="Consultar ajuda sobre este passo">?</button><button type="button" data-g="livre" aria-label="Recolher e explorar livremente">–</button></div>'+
    (feito?'<span class="gd-feito"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>'+esc(feito)+'</span>':'')+'<p>'+esc(q.texto)+'</p></div>'+
    '<div class="gd-objetivo"><span><small>Objetivo</small><b>'+esc(q.objetivo)+'</b><em data-fim></em></span>'+(q.tipo==='ver'?'<button type="button" data-g="ir">Mostrar</button><button type="button" class="go" data-g="ver">Continuar</button>':'<button type="button" class="go" data-g="ir">'+rotulo+'</button>')+'</div>'+
    '<div class="gd-pe"><span class="gd-progresso" role="progressbar" aria-label="Progresso do tutorial" aria-valuemin="0" aria-valuemax="'+q.total+'" aria-valuenow="'+q.indice+'"><i style="transform:scaleX('+(q.indice/q.total).toFixed(3)+')"></i></span><small>'+(q.indice+1)+' de '+q.total+'</small><button type="button" class="gd-pular" data-g="pular">Pular tutorial</button></div>'
}
function guiaQuadro(agora){
  if(!guia)return
  guia.raf=requestAnimationFrame(guiaQuadro)
  if(++guia.quadro&1)return
  const q=guia.sit;if(!q||!s)return
  guiaDesenhar()
  // Telas em que a orientação atrapalha: ajustes, perfil, ajuda e qualquer aviso por cima.
  const titulo=panel?aside.querySelector('#menuTitle')?.textContent||'':'',fora=!!document.querySelector('.sobretela')||panel&&/Ajustes|Perfil|Brasão|Nome, rosto|Estilo de governo|Aparência|ajuda|Livro|Faixa de idade|Medições/i.test(titulo)&&q.tipo!=='registro'
  guia.el.hidden=fora;document.body.classList.toggle('guiado',!guia.livre)
  // No mapa, o alvo é procurado de novo: a câmera abre sobre a própria cidade.
  if(guia.mundo!==world){guia.mundo=world;if(world&&q.alvo.startsWith('marcha')&&!guia.livre)guia.focar=q.alvo}
  if(guia.fita&&!panel&&!placement&&!fora){guiaFita(guia.fita);guia.fita=''}
  if(fora){guia.foco.hidden=guia.seta.hidden=true;guia.ret='';return}
  if(guia.quadro%20===0){const em=guia.cartao.querySelector('[data-fim]'),t=q.fim&&q.estado!=='pronto'?secs(Math.max(0,q.fim-s.t)):'';if(em&&em.textContent!==t)em.textContent=t}
  // Toque no castelo cumpre o passo que pede exatamente isso.
  if(q.tipo==='ver'&&ring?.i===0&&!guia.visto){guia.visto=true;storyVisto()}
  if(guia.focar&&!panel&&!placement&&sceneFrames>0){alvoFocar(guia.focar);guia.focar=null}
  const p=STORY.passos.find(p=>p.id===q.passo),a=guia.livre&&!panel&&!placement?null:alvoNaTela(q.alvo,p?.acao),espera=q.alvo.startsWith('fila')
  if(!a){guia.foco.hidden=guia.seta.hidden=true;guia.ret='';guia.cartao.classList.remove('alto','erguido');return}
  // Botão fora da parte visível da folha: rola até ele. Se a tela se redesenhar e perder a posição, tenta de novo, mas só
  // enquanto o jogador não rolar a folha por conta própria: quem está lendo não é puxado.
  if(a.el&&aside.contains(a.el)){
    const r=aside.getBoundingClientRect()
    if(guia.rolado!==guia.chave){guia.rolado=guia.chave;guia.toques=asideToques;guia.rolarEm=0}
    if((a.y+a.h>Math.min(r.bottom,H)-8||a.y<r.top+70)&&guia.toques===asideToques&&agora>guia.rolarEm){guia.rolarEm=agora+500;a.el.scrollIntoView({block:'center'});return}
  }
  const abaixo=a.y+40>H,longe=a.x+a.w<0||a.x>W||a.y+a.h<0||abaixo,m=a.forma==='predio'?0:4
  const x=Math.round(a.x-m),y=Math.round(a.y-m),w=Math.ceil((a.w+m*2)/2)*2,h=Math.ceil((a.h+m*2)/2)*2,cx=Math.max(26,Math.min(W-26,a.x+a.w/2))
  // O cartão sai do caminho quando o alvo está na parte de baixo.
  const solto=!panel&&!placement&&!guia.livre,alto=guia.cartao.offsetHeight,rodape=a.y>H-112
  const cobre=solto&&!guia.aperto&&!rodape&&a.y+a.h>H-alto-92,cabe=a.y>alto+118
  guia.cartao.classList.toggle('erguido',solto&&!guia.aperto&&rodape);guia.cartao.classList.toggle('alto',cobre&&cabe)
  // Tela baixa: sem lugar em cima nem embaixo, o cartão vira ficha para não tapar o botão do passo.
  if(cobre&&!cabe){guia.aperto=true;guiaDesenhar()}
  if(guia.aperto&&!ring&&!panel&&ringAntes){guia.aperto=false;guiaDesenhar()}
  ringAntes=!!ring
  const lado=a.forma==='predio'||a.forma==='gratis'?46:34,acima=y>lado+(guia.cartao.classList.contains('alto')?guia.cartao.offsetHeight+112:100),sy=longe?panel?(abaixo?H-lado-14:112):Math.max(130,Math.min(H-260,a.y)):acima?y-lado-4:y+h+4
  const ret=[x,y,w,h,longe,acima,espera,a.forma].join();if(ret===guia.ret)return
  guia.ret=ret
  guia.foco.hidden=longe;guia.foco.className='gd-foco '+a.forma+(espera?' espera':'');guia.foco.style.width=w+'px';guia.foco.style.height=h+'px';guia.foco.style.transform='translate('+x+'px,'+y+'px)'
  guia.seta.hidden=espera;guia.seta.style.width=guia.seta.style.height=lado+'px';guia.seta.style.setProperty('--pos','translate('+Math.round(cx-lado/2)+'px,'+Math.round(sy)+'px)')
  guia.seta.classList.toggle('sobe',longe?a.y+a.h<0:!acima)
}

// ---------- ações ----------
async function storyVisto(){const q=storySituacao(s);if(q?.tipo==='ver')await cmd('story',{op:'visto',id:q.passo})}
async function storySkip(){
  if(!await perguntar({titulo:'Pular o tutorial?',texto:'Os presentes de boas-vindas vão para o correio do mesmo jeito. Você pode retomar quando quiser em Ajustes ou no Livro do reinado.',ok:'Pular',cancelar:'Continuar aprendendo'}))return
  medir('tutorial_pulado',{passo:guia?.passo||''})
  if(await cmd('story',{op:'pular'})&&correioPendente())toast('Seus presentes de boas-vindas estão no Correio')
  storyTick()
}
async function storyResume(){closeAll();guiaRemover();await cmd('story',{op:'retomar'});storyTick()}

// ---------- conselheiro depois do tutorial ----------
// Um ícone discreto no canto e um balão curto. O balão some sozinho e o ícone guarda a última fala; tocar nele mostra de novo ou
// abre a lista do que vale agora. Quem decide o que dizer, e quando, é o motor (conselheiro.ts e as dicas de story.ts).
const ALDRIC_BALAO_MS=16000
let aldric=null,dicaAte=0
function aldricMontar(){
  const el=document.createElement('section');el.id='aldric';el.setAttribute('aria-label','Conselhos de Sir Aldric')
  el.innerHTML='<button type="button" class="al-icone" data-al="icone" aria-label="Sir Aldric: ver conselhos">'+aldricImg('neutra')+'<i hidden></i></button><div class="al-vaga" aria-live="polite"></div>'
  el.addEventListener('click',e=>{const a=e.target.closest('[data-al]')?.dataset.al;if(a)aldricAcao(a)})
  document.body.appendChild(el)
  aldric={el,icone:el.firstChild,vaga:el.lastChild,fala:null,aberta:false,ate:0,fixa:false,base:''}
}
function aldricRemover(){aldric?.el.remove();aldric=null}
const aldricLivre=()=>!panel&&!placement&&!window.introAtiva&&!semIntro&&!retornoPendente&&!document.querySelector('#loading,.sobretela,#registro')
// A dica do roteiro (uma única vez cada) tem o mesmo formato do conselho.
function aldricEscolher(v){
  const c=conselhoProximo(s);if(c?.urgente)return c
  const d=v.dica&&!world&&STORY.dicas.find(x=>x.id===v.dica)
  return d?{id:d.id,dica:true,tema:'Sugestão',rosto:d.rosto,texto:tratar(s,d.texto),alvo:d.alvo,acao:d.acao,ajuda:d.ajuda}:c
}
function aldricFalar(f,fixa=false){
  aldric.fala=f;aldric.aberta=true;aldric.fixa=fixa;aldric.ate=performance.now()+(f.urgente?26000:ALDRIC_BALAO_MS)
  const rosto=aldric.icone.querySelector('.aldric'),novo=textures.get('aldric_'+f.rosto)?.src||'';if(rosto.src!==novo){rosto.src=novo;rosto.classList.remove('muda');void rosto.offsetWidth;rosto.classList.add('muda')}
  aldric.icone.classList.toggle('alerta',!!f.urgente);aldric.icone.querySelector('i').hidden=true
  aldric.vaga.innerHTML='<div class="al-balao'+(f.urgente?' alerta':'')+'"><div><small>'+esc(f.tema)+'</small><p>'+esc(f.texto)+'</p>'+(f.acao?'<button type="button" class="al-ir" data-al="ir">'+esc(f.acao)+'</button>':'')+'</div><button type="button" class="al-x" data-al="fechar" aria-label="Fechar o conselho">×</button></div>'
}
function aldricCalar(){if(!aldric?.aberta)return;aldric.aberta=false;aldric.vaga.innerHTML='';aldric.icone.classList.remove('alerta')}
// Marca como visto quando o balão aparece: fechar, ignorar ou sair do jogo não faz a mesma fala voltar logo.
async function aldricVisto(f){
  if(f.visto)return
  f.visto=true;medir('dica',{passo:f.id})
  if(f.dica){await cmd('story',{op:'visto',id:f.id});if(f.id==='dica_identidade'&&s.perfil?.convite)await cmd('perfil',{op:'convite'})}
  else await cmd('story',{op:'conselho',id:f.id})
}
function aldricAcao(a){
  if(!aldric)return
  const f=aldric.fala
  if(a==='fechar'){aldricCalar();dicaAte=performance.now()+45000}
  else if(a==='ir'){aldricCalar();dicaAte=performance.now()+20000;irPara(f.alvo)}
  else if(a==='icone'){
    if(aldric.aberta||!f){aldricCalar();aldricUI()}
    else{tocar('pagina');aldricFalar(f,true)}
  }
}
function aldricTick(v){
  if(v.tutorial==='ativo')return aldricRemover()
  if(!aldric)aldricMontar()
  const livre=aldricLivre();aldric.el.hidden=!livre;if(!livre){if(aldric.aberta&&panel)aldricCalar();return}
  // Fica logo acima do que houver no rodapé, sem encostar nos controles da esquerda.
  const topo=Math.min(...[...document.querySelectorAll('footer,footer #mission')].map(e=>e.getBoundingClientRect()).filter(r=>r.height).map(r=>r.top)),base=Math.round(innerHeight-topo+8)+'px'
  if(isFinite(topo)&&base!==aldric.base){aldric.base=base;aldric.el.style.setProperty('--aldric-base',base)}
  const agora=performance.now()
  if(aldric.aberta){
    // O alerta deixa de valer quando a ameaça passa: o balão não fica mentindo na tela.
    if(aldric.fala.urgente&&!conselhosAgora(s).some(c=>c.id===aldric.fala.id)){aldricCalar();aldric.fala=null}
    else if(!aldric.fixa&&agora>aldric.ate){aldricCalar();aldric.icone.querySelector('i').hidden=false}
    return
  }
  if(ring||agora<dicaAte||sending||points.size||agora-camMovedAt<1500)return
  const f=aldricEscolher(v);if(!f)return
  aldricFalar(f);if(f.id==='invasao'||f.id==='chefe')tocar('berrante');else if(f.urgente)tocar('nega')
  // Orientações de mecânica nova chegam uma a uma, com folga para o jogador usar a que acabou de ler.
  dicaAte=agora+ALDRIC_BALAO_MS+(f.dica?74000:20000);aldricVisto(f)
}
// Conversa completa: o que vale agora, lembranças já ouvidas e os atalhos de ajuda.
function aldricUI(){
  show(()=>{
    const lista=conselhosAgora(s),v=storyView(s),lidas=LENDAS.filter(l=>s.story?.conselhos?.[l.id]!==undefined),fase=REINADO_FASES.find(f=>s.levels[0]>=f.de&&s.levels[0]<=f.ate)
    const ensino=ORIENTACOES.filter(o=>s.levels[0]>=o.de&&s.levels[0]<=o.ate&&(!o.se||o.se(s))).slice(0,5),recentes=(s.story?.historico||[]).filter(h=>!lidas.some(l=>l.id===h.id))
    return ['Sir Aldric','<div class="aj-fala">'+aldricImg(lista.some(c=>c.urgente)?'preocupada':'neutra')+'<div><b>'+esc(STORY.conselheiro.nome)+'</b><p>'+esc(tratar(s,lista.length?'Isto é o que eu faria agora, {meu senhor|minha senhora}.':'Nada pede pressa neste momento. O reino está em ordem.'))+'</p><small class="al-fase">Fase do reinado: '+esc(fase?.nome||'')+' · castelo '+fase?.de+' a '+fase?.ate+'</small></div></div>'+
      '<div class="al-lista">'+lista.slice(0,6).map(c=>'<div class="al-item'+(c.urgente?' alerta':'')+'"><small>'+esc(c.tema)+'</small><button type="button" onclick="irPara(\''+c.alvo+'\')">'+esc(c.acao)+'</button><p>'+esc(c.texto)+'</p></div>').join('')+'</div>'+
      (ensino.length?'<h3 class="subheading">Para esta fase</h3><div class="al-lista">'+ensino.map(o=>'<div class="al-item"><small>'+esc(o.tema)+'</small><button type="button" onclick="irPara(\''+o.alvo+'\')">'+esc(o.acao)+'</button><p>'+esc(tratar(s,o.texto))+'</p></div>').join('')+'</div>':'')+
      (recentes.length?'<h3 class="subheading">Últimos conselhos</h3><div class="al-lista al-recentes">'+recentes.map(h=>'<div class="al-item"><small>Há '+(s.t-h.t<60000?'instantes':secs(s.t-h.t))+'</small><p>'+esc(h.x)+'</p></div>').join('')+'</div>':'')+
      (lidas.length?'<h3 class="subheading">Lembranças da reconstrução</h3><div class="al-lista">'+lidas.map(l=>'<div class="al-item"><p>'+esc(tratar(s,l.texto))+'</p></div>').join('')+'</div>':'')+
      '<div class="settings-group">'+conselhosAjuste()+btn('Central de ajuda','ajudaUI()')+btn('Livro do reinado e história','livroUI()')+'</div>']
  })
}
setInterval(()=>{if(s&&!guia&&s.story&&!window.introAtiva&&!semIntro&&!document.querySelector('#loading'))aldricTick(storyView(s))},900)

// ---------- capítulos ----------
// Conclusão de capítulo: lembrança e prêmio já entregue pelo comando.
function storyConclusion(i){
  const d=STORY.capitulos[i],el=document.createElement('div');el.id='conclusao';el.className='sobretela';el.setAttribute('role','dialog');el.setAttribute('aria-label','Capítulo concluído')
  el.innerHTML='<div class="quadro"><header>'+portrait('capitulo_'+(7+i),'cap-cena')+'<small>Capítulo concluído</small><h2>'+esc(d.titulo)+'</h2></header><div class="rolagem"><div class="aj-fala">'+aldricImg(d.conclusao.rosto)+'<div><b>'+esc(STORY.conselheiro.nome)+'</b><p>'+esc(tratar(s,d.conclusao.texto))+'</p></div></div>'+premioGrade(premioLista({recursos:d.premio.recursos,aceleradores:d.premio.acelerador,vip:VIP.fontes.capitulo.pontos[i]}))+'</div><button type="button" class="go">Continuar</button></div>'
  el.querySelector('.go').onclick=()=>el.remove()
  document.body.appendChild(el);tocar('evolucao')
}
function storySettings(){
  if(typeof STORY==='undefined'||!s.story)return ''
  const v=storyView(s),t=v.tutorial
  return '<div class="settings-group"><h3>Sir Aldric</h3>'+conselhosAjuste()+btn('Central de ajuda','ajudaUI()')+btn('Livro do reinado e história','livroUI()')+
    (t==='pulado'?btn('Retomar tutorial','storyResume()'):t==='ativo'?btn('Pular tutorial','storySkip()'):'')+'</div>'
}

// ---------- cerimônia ----------
// O prêmio é pago uma única vez pelo comando, no toque que abre o baú; a animação vem depois e pode ser acelerada.
function cerimoniaAbrir(){
  if(document.querySelector('#cerimonia')||!storyView(s).premioDisponivel)return
  closeAll();guiaRemover();$('#notice').textContent='';document.querySelector('.gd-fita')?.remove()
  const p=perfilPublico(s,s),el=document.createElement('div');el.id='cerimonia';el.className='sobretela'+(fxReduzido()?' parado':'');el.setAttribute('role','dialog');el.setAttribute('aria-label','Cerimônia do novo reinado')
  el.innerHTML='<div class="quadro" style="'+perfilCores(p.brasao)+'">'+estandarteImg(p.brasao,'ce-pano esq')+estandarteImg(p.brasao,'ce-pano dir')+
    '<header>'+brasaoImg(p.brasao,'ce-brasao',240)+'<small>Um novo reinado</small><h2>'+esc(p.nome)+'</h2><p>'+esc(p.reino)+'</p></header>'+
    '<div class="rolagem"><div class="ce-bau"><i></i>'+portrait('bau_0','')+'</div><div class="ce-premios"></div><div class="aj-fala">'+aldricImg(STORY.cerimonia.rosto)+'<div><b>'+esc(STORY.conselheiro.nome)+'</b><p>'+esc(tratar(s,STORY.cerimonia.texto))+'</p></div></div></div>'+
    '<button type="button" class="go">Abrir o baú</button></div>'
  const botao=el.querySelector('.go');el.aoVoltar=()=>{if(!botao.disabled){el.remove();storyTick()}}
  botao.onclick=()=>cerimoniaPremio(el,botao)
  document.body.appendChild(el);tocar('nivel')
}
async function cerimoniaPremio(el,botao){
  if(botao.disabled)return
  botao.disabled=true
  const itens={...storyView(s).premio.itens}
  if(!await cmd('story',{op:'premio'})){botao.disabled=false;return}
  medirMarco('tutorial_fim')
  // O pacote chega por carta e é guardado já; se a mochila estiver cheia, continua à espera no correio.
  const carta=postView(s).mensagens.find(m=>m.id==='boasvindas'&&!m.resgatado),guardado=carta?await cmd('post',{op:'coletar',id:carta.id}):true
  let rapido=fxReduzido();const pausa=ms=>rapido?Promise.resolve():new Promise(r=>setTimeout(r,ms)),acelerar=()=>{rapido=true}
  el.addEventListener('click',acelerar);el.aoVoltar=acelerar;botao.onclick=null;botao.disabled=false;botao.textContent='Acelerar'
  const bau=el.querySelector('.ce-bau'),img=bau.querySelector('img');bau.classList.add('abrindo');tocar('bau')
  for(let k=1;k<=5;k++){await pausa(k===1?320:105);img.src=textures.get('bau_'+k).src}
  bau.classList.add('aberto');fxFanfarra();if(!rapido){const [x,y]=fxCentro(bau);fxParticulas(x,y,34,'brasa')}
  const caixa=el.querySelector('.ce-premios'),n=vipPronto()?vipView(s).nivel:0
  caixa.innerHTML=premioGrade(premioLista({itens}),'ce-grade')+(n?'<div class="ce-vip">'+vipEmblema(n,'vip-mini')+'<span><b>VIP '+n+' ativo</b><small>Vence em '+vipDias(vipView(s).restante)+' · conclusão grátis e presença do dia</small></span></div>':'')
  const cartoes=[...caixa.querySelectorAll('.anexo,.ce-vip')];for(const c of cartoes)c.classList.add('espera')
  for(const c of cartoes){await pausa(150);c.classList.remove('espera');if(!rapido)tocar('receber',{vol:.5})}
  el.removeEventListener('click',acelerar)
  const prox=proximoCastelo(s)
  if(prox)caixa.insertAdjacentHTML('beforeend','<p class="ce-proximo"><small>Próximo objetivo</small><b>Castelo no nível '+prox.nivel+'</b>'+(prox.libera.length?'<span>Libera: '+esc(prox.libera.join(', '))+'</span>':prox.falta.length?'<span>Falta: '+esc(prox.falta.join(', '))+'</span>':'')+'</p>')
  botao.textContent='Continuar'
  const fim=()=>{el.remove();if(guardado)fxVoar(premioLista({itens}).map(p=>p.art),fxMochila());else toast('Mochila cheia: o pacote espera no Correio');dicaAte=performance.now()+8000;storyTick()}
  botao.onclick=fim;el.aoVoltar=fim;botao.focus({preventScroll:true})
}

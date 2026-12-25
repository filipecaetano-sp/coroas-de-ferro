// Tutorial guiado e Crônicas (capítulos). O avanço vem de storyView(s); aqui só se mostra onde tocar.
// Nada bloqueia o toque: destaque e seta ignoram o ponteiro e o diálogo ocupa só o próprio cartão.
const GUIA_ICONES=['medal_city','medal_alliance','medal_army','medal_map','medal_crown']
let guia=null

function storyRetrato(quem,cls){
  const p=STORY.personagens[quem],src=(typeof NARRATIVE_ART!=='undefined'&&NARRATIVE_ART['retrato_'+quem])||textures.get(p.arte)?.src||''
  return '<img class="'+cls+'" draggable="false" alt="'+esc(p.nome)+'" src="'+src+'">'
}
function storyPremioHtml(p){
  return '<div class="premio">'+p.recursos.map((v,i)=>v?'<span>'+portrait(materials[i],'')+'<b>'+v.toLocaleString('pt-BR')+'</b><small>'+goods[i]+'</small></span>':'').join('')+
    (p.acelerador?'<span>'+portrait('medal_queue','')+'<b>'+p.acelerador+'</b><small>'+(p.acelerador>1?'Aceleradores':'Acelerador')+'</small></span>':'')+'</div>'
}

// ---------- alvo do passo ----------
function guiaVisivel(seletor,raiz=document){
  for(const el of raiz.querySelectorAll(seletor)){const r=el.getClientRects()[0];if(r&&r.width&&!el.disabled&&!el.hidden)return el}
  return null
}
// Retângulo na tela da construção (ou do lote que ela vai ocupar) na cidade.
function guiaLote(i){
  if(!s.layout&&i&&i!==12)return null
  let x,y,w=176,h=150,base=34
  if(i===12){[x,y]=cityGatePoint();w=190;h=170}
  else if(s.levels[i]>0||s.jobs.some(j=>j.kind==='build'&&j.i===i)){[x,y]=buildingPosition(s,i);if(!i){w=330;h=300}}
  else{const lote=suggestParcel(s,i);if(lote===null||lote===undefined)return null;[x,y]=lotCenter(lote);w=190;h=124;base=62}
  return {mundo:[x,y],x,y,w,h,base}
}
function guiaNaTela(i){
  const a=guiaLote(i);if(!a||!z)return null
  const [sx,sy]=screen(a.x,a.y),w=Math.max(72,a.w*z),h=Math.max(60,a.h*z)
  return {x:sx-w/2,y:sy+a.base*z-h,w,h}
}
const guiaRet=el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,el}}
function guiaNoMenu(p){
  const i=p.lote,na=sel=>guiaVisivel(sel,aside)
  const obra=()=>na('button[onclick="buildAction('+i+')"]')||na('button.go[onclick="buildingUI('+i+')"]')||na('.constructionCard[onclick="buildingUI('+i+')"]')||
    s.jobs.filter(j=>j.kind==='build'&&j.i===i).map(j=>na('[onclick="job('+j.id+')"]')||na('[onclick*="\'finish\'"]'))[0]||na('button[onclick="buildingUI('+i+')"]')
  if(p.tipo==='construir'||p.tipo==='melhorar')return obra()
  if(p.tipo==='acelerar')return na('[onclick^="useSelectedItem("]')||na('.itemCard')||na('[onclick*="\'finish\'"]')||na('[onclick^="bag("]')||na('[onclick^="job("]')||obra()
  if(p.tipo==='treinar')return na('#trainSubmit')||obra()
  if(p.tipo==='coletar')return na('#collectAll')||na('[onclick*="\'collect"]')
  if(p.tipo==='recompensa')return na('[onclick="cmd(\'reward\')"]')||na('[onclick="mission(true)"]')
  if(p.tipo==='marcha'||p.tipo==='mapa')return na('button[onclick="sendMarch()"]')||na('[onclick^="dispatchUI(\'gather\'"]')||na('[onclick^="dispatchUI(\'scout\'"]')||na('[onclick^="dispatchUI("]')
  return null
}
// Ponto de coleta da primeira marcha: o de madeira inicial ou, se um rival o ocupou, o livre mais próximo da cidade.
let guiaPontoMemo=null
function guiaPonto(){
  const livre=p=>!(s.used[String(p)]>s.t)
  if(livre(starterWood))return starterWood
  if(guiaPontoMemo&&livre(guiaPontoMemo))return guiaPontoMemo
  for(let r=1;r<=9;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){
    const p=[s.base[0]+a,s.base[1]+b]
    if(Math.max(Math.abs(a),Math.abs(b))===r&&p.every(v=>v>=0&&v<size)&&livre(p)){const t=realmTile(p);if(t.k>=0&&t.k<4&&!town(s,p))return guiaPontoMemo=p}
  }
  return starterWood
}
function guiaAlvo(p){
  if(panel){const el=guiaNoMenu(p);return el?guiaRet(el):null}
  if(placement){const b=guiaVisivel('#confirmPlace');return b?guiaRet(b):null}
  const botao=sel=>{const el=guiaVisivel(sel);return el?guiaRet(el):null}
  if(p.tipo==='mapa')return world?null:botao('#switch')
  if(p.tipo==='marcha'){
    if(!world)return botao('#switch')
    if(!z)return null
    const [x,y]=screen(...project(guiaPonto()));return {x:x-40,y:y-46,w:80,h:68}
  }
  if(p.tipo==='recompensa')return botao('footer [onclick="missionList()"]')
  if(p.alvo==='recursos'&&p.tipo==='ver'){
    const r=[...document.querySelectorAll('header .resource-hud')].map(e=>e.getBoundingClientRect());if(!r.length)return null
    return {x:r[0].x,y:r[0].y,w:r.at(-1).right-r[0].x,h:r[0].height}
  }
  if(world)return botao('#switch')
  if(typeof ring!=='undefined'&&ring&&ring.i===p.lote){
    const nome={construir:'Melhorar',melhorar:'Melhorar',acelerar:'Acelerar',coletar:'Recolher',treinar:'Treinar'}[p.tipo]
    const b=(['construir','melhorar','acelerar','treinar'].includes(p.tipo)&&(botao('.ring-act[aria-label^="Concluir"]')||botao('.ring-act[aria-label^="Acelerar"]')))||(nome&&botao('.ring-act[aria-label^="'+nome+'"]'))
    if(b)return b
  }
  if(p.tipo==='coletar')return botao('#region .collect-medal')||guiaNaTela(p.lote??5)
  if(p.tipo==='acelerar'){const j=s.jobs.find(j=>j.kind==='build'&&j.i===p.lote),b=j&&botao('#tasks .timer-medal');if(b)return b}
  return p.lote===undefined?null:guiaNaTela(p.lote)
}
function guiaFocar(p){
  if(p.tipo==='marcha'&&world){const [x,y]=project(guiaPonto());cams[1]=[x,y+40,1];return true}
  if(world||p.lote===undefined||['recompensa','mapa','marcha'].includes(p.tipo))return true
  const a=guiaLote(p.lote);if(!a)return true
  const zoom=p.lote?Math.max(.95,Math.min(1.2,cams[0][2])):1,k=townBaseScale()*zoom
  // O cartão ocupa a base: a construção fica acima do meio.
  glideTo(a.mundo[0],a.mundo[1]+90/k,zoom,650);return true
}

// ---------- cartão ----------
function guiaMontar(){
  const el=document.createElement('div');el.id='guia'
  el.innerHTML='<div class="gd-foco" hidden></div><div class="gd-seta" hidden><svg viewBox="0 0 40 48" aria-hidden="true"><path d="M13 2h14v20h11L20 46 2 22h11z"/></svg></div><section class="gd-cartao" aria-live="polite"></section>'
  document.body.appendChild(el)
  guia={el,foco:el.children[0],seta:el.children[1],cartao:el.children[2],chave:'',passo:-2,focar:null,recolhido:false,rever:-1,vistoEm:0,raf:0,quadro:0,rolado:'',ret:'',view:null}
  guia.cartao.addEventListener('click',e=>{
    const a=e.target.closest('[data-g]')?.dataset.g
    if(a==='ver')storyVisto()
    else if(a==='pular')storySkip()
    else if(a==='premio')storyFinalPrize()
    else if(a==='recolher'){guia.recolhido=!guia.recolhido;guia.chave='';guiaDesenhar()}
    else if(a==='proximo'){guia.rever++;if(guia.rever>=STORY.passos.length)guia.rever=-1;guia.chave='';storyTick()}
    else if(a==='fechar'){guia.rever=-1;guia.chave='';storyTick()}
  })
  return guia
}
// Perguntas das telas enquanto a orientação está em curso.
function storyGuiding(){return !!guia&&guia.rever<0}
function storyStayOpen(tipo){return tipo==='reward'&&storyGuiding()&&STORY.passos[guia.passo]?.tipo==='recompensa'}
function guiaRemover(){if(!guia)return;cancelAnimationFrame(guia.raf);guia.el.remove();guia=null}
function storyTick(){
  if(typeof STORY==='undefined'||!s||window.introAtiva||document.querySelector('#loading'))return
  const rever=guia&&guia.rever>=0
  if(semIntro&&!rever)return
  const v=storyView(s),ativo=v.tutorial==='ativo'&&(v.passo>=0||v.premioDisponivel)
  if(!ativo&&!rever)return guiaRemover()
  if(!guia){guiaMontar();guia.raf=requestAnimationFrame(guiaQuadro)}
  guia.view=v
  if(!rever&&v.passo!==guia.passo){
    if(guia.passo>=0){sound([392,523,659]);guia.recolhido=false}
    guia.passo=v.passo;guia.focar=v.passo>=0?STORY.passos[v.passo]:null;guia.rolado=''
  }
  guiaDesenhar()
}
function guiaDesenhar(){
  if(!guia||!guia.view)return
  const rever=guia.rever>=0,v=guia.view,final=!rever&&v.passo<0,p=final?null:STORY.passos[rever?guia.rever:v.passo]
  const mini=!rever&&!final&&(!!panel||!!placement||guia.recolhido)
  const chave=[rever,guia.rever,v.passo,mini,!!panel,p&&p.tipo==='recompensa'?s.reward:''].join()
  if(chave===guia.chave)return
  guia.chave=chave
  guia.cartao.className='gd-cartao'+(mini?' mini':'')+(panel||placement?' passiva':'')+(final?' final':'')
  if(final){
    guia.cartao.innerHTML=storyRetrato('helena','gd-rosto')+'<div class="gd-fala"><b>'+esc(STORY.personagens.helena.nome)+'</b><p>O reino está de pé, meu senhor. O povo reuniu um presente para os dias que vêm.</p></div>'+storyPremioHtml(v.premio)+'<div class="gd-acoes"><button type="button" class="go" data-g="premio">Receber presente</button></div>'
    return
  }
  const quem=STORY.personagens[p.quem]
  if(mini){guia.cartao.innerHTML='<button type="button" class="gd-selo" data-g="recolher" aria-label="Mostrar orientação">'+storyRetrato(p.quem,'gd-rosto')+'</button><span class="gd-objetivo">'+esc(p.objetivo)+'</span>';return}
  const numero=(rever?guia.rever:v.passo)+1
  guia.cartao.innerHTML='<button type="button" class="gd-selo" data-g="'+(rever?'':'recolher')+'" aria-label="Recolher orientação">'+storyRetrato(p.quem,'gd-rosto')+'</button>'+
    '<div class="gd-fala"><b>'+esc(quem.nome)+'</b><small>'+esc(quem.cargo)+' · '+numero+' de '+STORY.passos.length+'</small><p>'+esc(p.texto)+'</p></div>'+
    '<div class="gd-objetivo">'+esc(p.objetivo)+(p.tipo==='recompensa'&&p.minimo?' ('+Math.min(s.reward,p.minimo)+' de '+p.minimo+')':'')+'</div>'+
    '<div class="gd-acoes">'+(rever?'<button type="button" data-g="fechar">Fechar</button><button type="button" class="go" data-g="proximo">'+(numero===STORY.passos.length?'Concluir':'Próximo')+'</button>':
      '<button type="button" class="gd-pular" data-g="pular">Pular tutorial</button>'+(p.tipo==='ver'?'<button type="button" class="go" data-g="ver">Continuar</button>':''))+'</div>'
}
function guiaQuadro(agora){
  if(!guia)return
  guia.raf=requestAnimationFrame(guiaQuadro)
  if(++guia.quadro&1)return
  const v=guia.view;if(!v||!s)return
  guiaDesenhar()
  const rever=guia.rever>=0,p=!rever&&v.passo>=0?STORY.passos[v.passo]:null
  // Ajustes abertos: a orientação sai da frente.
  const ajustes=!!panel&&/Ajustes/.test(aside.querySelector('#menuTitle')?.textContent||'')
  guia.el.hidden=ajustes
  if(!p||ajustes){guia.foco.hidden=guia.seta.hidden=true;guia.cartao.classList.remove('alto');return}
  if(p.tipo==='mapa'&&world&&!panel&&agora-guia.vistoEm>1500){guia.vistoEm=agora;cmd('story',{op:'visto',id:p.id})}
  if(guia.focar&&!panel&&!placement&&sceneFrames>0){guiaFocar(guia.focar);guia.focar=null}
  const a=guiaAlvo(p)
  if(!a){guia.foco.hidden=guia.seta.hidden=true;guia.ret='';return}
  if(a.el&&aside.contains(a.el)&&guia.rolado!==guia.chave){
    guia.rolado=guia.chave;const q=aside.getBoundingClientRect()
    if(a.y+a.h>Math.min(q.bottom,H)-8||a.y<q.top+70)a.el.scrollIntoView({block:'center'})
  }
  const fora=a.x+a.w<0||a.x>W||a.y+a.h<0||a.y>H
  const x=Math.round(a.x-6),y=Math.round(a.y-6),w=Math.ceil((a.w+12)/8)*8,h=Math.ceil((a.h+12)/8)*8,cx=Math.max(24,Math.min(W-24,a.x+a.w/2))
  const acima=y>150,sy=fora?Math.max(120,Math.min(H-220,a.y)):acima?y-52:y+h+4,ret=[x,y,w,h,fora,panel?1:0].join()
  // O cartão sai do caminho quando o alvo está na parte de baixo.
  if(!panel&&!placement)guia.cartao.classList.toggle('alto',a.y+a.h>H-guia.cartao.offsetHeight-96)
  else guia.cartao.classList.remove('alto')
  if(ret===guia.ret)return
  guia.ret=ret
  guia.foco.hidden=fora;guia.foco.style.width=w+'px';guia.foco.style.height=h+'px';guia.foco.style.transform='translate('+x+'px,'+y+'px)'
  guia.foco.classList.toggle('menu',!!panel)
  guia.seta.hidden=false;guia.seta.style.transform='translate('+Math.round(cx-18)+'px,'+Math.round(sy)+'px)'
  guia.seta.classList.toggle('sobe',!acima&&!fora)
}

// ---------- ações ----------
async function storyVisto(){const p=STORY.passos[storyView(s).passo];if(p)await cmd('story',{op:'visto',id:p.id})}
async function storySkip(){
  if(!confirm('Pular o tutorial? Você pode retomá-lo em Ajustes.'))return
  await cmd('story',{op:'pular'});storyTick()
}
async function storyResume(){closeAll();await cmd('story',{op:'retomar'});if(guia)guia.passo=-2;storyTick()}
function storyReview(){closeAll();guiaRemover();guiaMontar().view=storyView(s);guia.rever=0;guia.raf=requestAnimationFrame(guiaQuadro);guiaDesenhar()}
function storyReplayIntro(){guiaRemover();introAbrir(true)}
async function storyFinalPrize(){if(await cmd('story',{op:'premio'})){toast('Presente do povo recebido');storyTick()}}

// ---------- crônicas ----------
function storyPending(){
  if(typeof STORY==='undefined')return false
  const v=storyView(s);return v.premioDisponivel||v.capitulos.some(c=>c.liberado&&c.completo&&!c.resgatado)
}
function storyGoTo(lote){if(lote===undefined){closeAll();switchMap(1)}else buildingUI(lote)}
function storyChronicles(){
  if(typeof STORY==='undefined')return ''
  const v=storyView(s),atual=v.capitulos.findIndex(c=>!c.resgatado),feitos=v.capitulos.filter(c=>c.resgatado).length
  return '<div class="cronicas"><h3 class="subheading">Crônicas <span>'+feitos+' de '+v.capitulos.length+'</span></h3>'+
    (v.premioDisponivel&&v.tutorial!=='ativo'?go('Receber o presente do povo','storyFinalPrize()'):'')+
    v.capitulos.map((c,i)=>{
      const d=STORY.capitulos[i],aberto=i===atual,pronto=c.liberado&&c.completo&&!c.resgatado
      const estado=c.resgatado?'Concluído':pronto?'Recompensa disponível':c.liberado?c.objetivos.filter(o=>o.atual>=o.alvo).length+' de '+c.objetivos.length+' objetivos':
        s.levels[0]<d.castelo?'Abre no Castelo nível '+d.castelo:'Conclua o capítulo anterior'
      const cab='<div class="cap-topo">'+portrait(GUIA_ICONES[i],'cap-icone')+'<span><b>'+esc(d.titulo)+'</b><small>'+estado+'</small></span></div>'
      if(c.resgatado)return '<button type="button" class="capitulo feito" onclick="storyConclusion('+i+')">'+cab+'</button>'
      if(!aberto||!c.liberado)return '<div class="capitulo'+(pronto?' pronto':' trancado')+'">'+cab+(pronto?go('Receber recompensa',"storyClaim('"+c.id+"')"):'')+'</div>'
      return '<div class="capitulo aberto'+(pronto?' pronto':'')+'">'+cab+
        '<blockquote>'+storyRetrato(d.abertura.quem,'cap-rosto')+'<p>'+esc(d.abertura.texto)+'<cite>'+esc(STORY.personagens[d.abertura.quem].nome)+'</cite></p></blockquote>'+
        c.objetivos.map(o=>'<button type="button" class="cap-obj'+(o.atual>=o.alvo?' feito':'')+'" onclick="storyGoTo('+(o.lote===undefined?'':o.lote)+')"><span>'+esc(o.texto)+'</span><b>'+Math.floor(o.atual)+' / '+o.alvo+'</b><progress max="'+o.alvo+'" value="'+o.atual+'"></progress></button>').join('')+
        storyPremioHtml(d.premio)+(pronto?go('Receber recompensa',"storyClaim('"+c.id+"')"):'')+'</div>'
    }).join('')+'</div>'
}
async function storyClaim(id){
  const i=STORY.capitulos.findIndex(c=>c.id===id)
  if(await cmd('story',{op:'capitulo',id}))storyConclusion(i)
}
// Tela de conclusão do capítulo; tocada de novo, é só lembrança (não há prêmio a repetir).
function storyConclusion(i){
  document.querySelector('#conclusao')?.remove()
  const d=STORY.capitulos[i],q=STORY.personagens[d.conclusao.quem],el=document.createElement('div');el.id='conclusao'
  el.setAttribute('role','dialog');el.setAttribute('aria-label','Capítulo concluído')
  el.innerHTML='<div class="cc-quadro">'+portrait(GUIA_ICONES[i],'cc-icone')+'<small>Capítulo concluído</small><h2>'+esc(d.titulo)+'</h2>'+storyRetrato(d.conclusao.quem,'cc-rosto')+'<p>'+esc(d.conclusao.texto)+'</p><cite>'+esc(q.nome)+' · '+esc(q.cargo)+'</cite>'+storyPremioHtml(d.premio)+'<button type="button" class="go">Continuar</button></div>'
  el.querySelector('button').onclick=()=>el.remove()
  document.body.appendChild(el);sound([294,440,587,880])
}
function storySettings(){
  if(typeof STORY==='undefined')return ''
  const t=storyView(s).tutorial
  return '<div class="settings-group"><h3>História</h3>'+btn('Rever introdução','storyReplayIntro()')+btn('Revisar tutorial (só os diálogos)','storyReview()')+
    (t==='pulado'?btn('Retomar tutorial','storyResume()'):t==='ativo'?btn('Pular tutorial','storySkip()'):'')+'</div>'
}

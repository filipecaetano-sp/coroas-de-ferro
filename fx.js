// Efeitos de tela: um único sistema de partículas, itens que voam, fanfarra e resumo de coleta.
// Só apresentação: a entrega já foi gravada pelo comando antes de qualquer animação.
const fxReduzido=()=>!motionOn()||localStorage.fxr==='1'
function syncFx(){document.body.classList.toggle('fx-reduzido',fxReduzido())}
const FX_MAX=140
let fxTela=null,fxParts=[],fxRaf=0,fxAntes=0
function fxQuadro(agora){
  const c=fxTela,g=c.getContext('2d'),dt=Math.min(.05,(agora-fxAntes)/1000||.016);fxAntes=agora
  g.clearRect(0,0,c.width,c.height)
  fxParts=fxParts.filter(p=>(p.vida-=dt)>0)
  for(const p of fxParts){
    p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.va*dt
    const brilho=Math.min(1,p.vida*2.8),angulo=Math.atan2(p.vy,p.vx)
    g.save();g.translate(p.x,p.y)
    if(!p.brasa){
      // Rastro orientado pela velocidade, sem blur ou um canvas adicional.
      const cauda=Math.min(17,(Math.abs(p.vx)+Math.abs(p.vy))*.058)*brilho
      g.rotate(angulo);g.fillStyle=p.cor;g.globalAlpha=.42*brilho
      g.beginPath();g.moveTo(-cauda,0);g.lineTo(0,-p.r*.65);g.lineTo(0,p.r*.65);g.fill()
      g.rotate(-angulo)
    }
    g.rotate(p.a);g.globalAlpha=brilho*(.8+.2*Math.cos(p.a*3));g.fillStyle=p.cor
    g.beginPath();g.moveTo(0,-p.r*1.7);g.lineTo(p.r*.65,0);g.lineTo(0,p.r*1.7);g.lineTo(-p.r*.65,0);g.fill()
    g.fillStyle='#fff6da';g.fillRect(-.65,-.65,1.3,1.3)
    g.restore()
  }
  fxRaf=fxParts.length?requestAnimationFrame(fxQuadro):0
  if(!fxRaf){c.remove();fxTela=null}
}
// Faíscas de forja que saem em leque do ponto; 'brasa' sobe devagar, para cerimônias.
function fxParticulas(x,y,n=34,tipo='faisca'){
  if(fxReduzido())return
  if(!fxTela){fxTela=document.createElement('canvas');fxTela.id='fx';fxTela.width=innerWidth;fxTela.height=innerHeight;document.body.appendChild(fxTela)}
  const cores=['#fff0be','#f2c76a','#d9933a','#ffdf8e'],brasa=tipo==='brasa'
  for(let i=0;i<n&&fxParts.length<FX_MAX;i++){
    const a=i*2.399,v=70+(i*53%130)
    fxParts.push({brasa,x:brasa?x+Math.sin(a)*innerWidth*.34:x,y:brasa?y+(i*31%60):y,vx:Math.cos(a)*(brasa?14:v),vy:brasa?-50-i*17%60:Math.sin(a)*v-80,g:brasa?-6:260,a,va:brasa?.8:2+i%5,r:(brasa?1.2:1.6)+i%3*.8,vida:brasa?1.6+i%6*.25:.8+i%5*.12,cor:cores[i%cores.length]})
  }
  if(!fxRaf){fxAntes=performance.now();fxRaf=requestAnimationFrame(fxQuadro)}
}
function fxFanfarra(){tocar('vitoria')}
const fxCentro=el=>{const r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}
function itensLista(itens){return Object.entries(itens||{}).filter(([id,n])=>n>0&&itemsById[id])}
// Prêmio de qualquer origem numa lista só: recursos, aceleradores do reino, itens e pontos VIP.
function premioLista({recursos,aceleradores,itens,vip}={}){
  return [...(recursos||[]).map((n,i)=>n>0&&{art:materials[i],n,nome:goods[i],desc:'Vai direto para o armazém.'}),
    aceleradores>0&&{art:'medal_queue',n:aceleradores,nome:aceleradores>1?'Aceleradores':'Acelerador',desc:'Acelerador do reino, usado na tela de cada atividade.'},
    ...itensLista(itens).map(([id,n])=>{const d=itemsById[id];return {art:'item_'+(d.art||d.id),n,nome:d.name,desc:d.description,raro:d.rarity,id}}),
    vip>0&&{art:'medal_crown',n:vip,nome:'Pontos VIP',desc:'Somam para o próximo nível VIP.'}].filter(Boolean)
}
// Grade única de recompensas (mochila de presentes, missões, capítulos, VIP e cerimônia). A largura mínima do cartão e a
// quebra só entre palavras impedem coluna de letras em qualquer tela; a descrição aparece ao tocar.
function premioGrade(lista,cls=''){
  return '<div class="premio-grade '+cls+'">'+lista.map(p=>'<button type="button" class="peca anexo '+(p.raro||'common')+'"'+(p.id?' data-item-id="'+p.id+'"':'')+' data-desc="'+esc(p.desc)+'" onclick="anexoInfo(this)">'+portrait(p.art,'')+'<b>×'+p.n.toLocaleString('pt-BR')+'</b><small>'+esc(p.nome)+'</small></button>').join('')+'</div><p class="anexo-info" aria-live="polite"></p>'
}
const itensGrade=itens=>premioGrade(premioLista({itens}))
// Versão de uma linha, para cartões de missão: ícone e quantidade, fora do botão.
const premioFita=premio=>'<div class="premio-fita">'+premioLista(premio).map(p=>'<span title="'+esc(p.nome)+'">'+portrait(p.art,'')+'<b>'+compactNumber(p.n)+'</b></span>').join('')+'</div>'
function anexoInfo(el){const p=el.parentElement.nextElementSibling;if(p)p.textContent=el.dataset.desc}
// Cópias dos ícones voam até o destino (mochila ou contador de recurso).
function fxVoar(artes,destino,origem){
  if(fxReduzido()||!destino||!artes.length)return
  const [ox,oy]=origem||[innerWidth/2,innerHeight*.45],[dx,dy]=fxCentro(destino)
  artes.slice(0,8).forEach((art,i)=>{
    const src=textures.get(art)?.src;if(!src)return
    const img=document.createElement('img');img.src=src;img.className='voa';img.alt='';document.body.appendChild(img)
    const x=ox-22+(i%4-1.5)*34,y=oy-22+(i>3?36:0)
    // Curva quadrática amostrada uma vez. O compositor faz o voo até o HUD.
    const tx=dx-22,ty=dy-22,lado=tx<x?1:-1
    const cx=(x+tx)/2+lado*Math.min(74,Math.abs(ty-y)*.32),cy=Math.min(y,ty)-32
    const quadros=[{transform:'translate('+x+'px,'+y+'px) scale(.46) rotate(-9deg)',opacity:0}]
    for(let j=0;j<=8;j++){
      const t=j/8,u=1-t,px=u*u*x+2*u*t*cx+t*t*tx,py=u*u*(y-24)+2*u*t*cy+t*t*ty
      quadros.push({offset:.19+.81*t,opacity:j===8?.66:1,transform:'translate('+px+'px,'+py+'px) scale('+(1.12-.69*t*t)+') rotate('+(lado*10*u)+'deg)'})
    }
    const voo=img.animate(quadros,{duration:610,delay:i*48,easing:'cubic-bezier(.25,.52,.52,1)',fill:'both'})
    voo.oncancel=()=>img.remove()
    voo.onfinish=()=>{
      img.remove()
      if(!destino.isConnected||fxReduzido())return
      if(i===Math.min(7,artes.length-1)){
        destino.animate([{scale:'1'},{scale:'1.15',offset:.35},{scale:'1'}],{duration:245,easing:'ease-out'})
        fxParticulas(dx,dy,6)
      }
    }

  })
}
const fxMochila=()=>document.querySelector('footer [onclick="bag()"]')
// Confirmação única do que foi recebido; ao fechar, os ícones voam para a mochila.
function fxResumo(premio,titulo,nota='Guardado na sua mochila'){
  const lista=premioLista(premio)
  if(!lista.length)return
  document.querySelector('#resumo')?.remove()
  const el=document.createElement('div');el.id='resumo';el.className='sobretela celebracao';el.setAttribute('aria-modal','true');el.setAttribute('role','dialog');el.setAttribute('aria-label',titulo)
  el.innerHTML='<div class="quadro"><header><h2>'+esc(titulo)+'</h2><small>'+esc(nota)+'</small></header><div class="rolagem">'+premioGrade(lista)+'</div><button type="button" class="go">Continuar</button></div>'
  el.aoVoltar=()=>{el.remove();fxVoar(lista.map(p=>p.art),fxMochila())}
  el.querySelector('.go').onclick=el.aoVoltar
  document.body.appendChild(el);el.querySelector('.go').focus({preventScroll:true});somReceber({recursos:premio.recursos,itens:premio.itens,vip:premio.vip||0,moedas:premio.aceleradores||0});revelaPremio(el)
}
// ---------- anúncios de progresso ----------
// Faixa única no alto, uma de cada vez e sem capturar toque: nada espera por ela. A mesma chave substitui o anúncio que
// ainda está na fila, e a fila guarda no máximo três.
const fxFila=[];let fxFaixa=null
function fxAnunciar(a){
  const k=fxFila.findIndex(x=>x.chave===a.chave);if(k>=0)fxFila[k]=a;else fxFila.push(a)
  while(fxFila.length>3)fxFila.shift()
  fxProximo()
}
function fxProximo(){
  if(fxFaixa||!fxFila.length)return
  // Painel aberto, diálogo, abertura ou aba oculta: o anúncio espera a vez para não cobrir o que se lê.
  if(document.hidden||window.introAtiva||panel||document.querySelector('.sobretela,#loading')){clearTimeout(fxProximo.t);fxProximo.t=setTimeout(fxProximo,700);return}
  const a=fxFila.shift(),el=document.createElement('div');el.className='anuncio'+(a.grande?' grande':'');el.setAttribute('role','status')
  el.innerHTML='<div class="an-corpo">'+(a.art?'<span class="an-selo"><i></i>'+portrait(a.art,'')+'</span>':'')+'<div><b>'+esc(a.titulo)+'</b>'+(a.nota?'<small>'+esc(a.nota)+'</small>':'')+'</div></div>'+
    (a.novas?.length?'<div class="an-novas">'+a.novas.slice(0,4).map(([art,nome])=>'<figure>'+portrait(art,'')+padlock()+'<figcaption>'+esc(nome)+'</figcaption></figure>').join('')+'</div>':'')
  if(a.tropa){const c=document.createElement('canvas');c.className='an-tropa';el.prepend(c);document.body.appendChild(el);if(!formatura(c,...a.tropa))c.remove()}
  if(a.marcha&&!fxReduzido()){const c=document.createElement('canvas');c.className='an-tropa desfile';el.prepend(c);document.body.appendChild(el);if(!desfile(c,a.marcha))c.remove()}
  document.body.appendChild(el);fxFaixa=el
  const dura=a.novas?.length||a.tropa||a.marcha?3000:2100
  if(!fxReduzido()){
    el.animate([{opacity:0,transform:'translate(-50%,-14px) scale(.94)'},{opacity:1,transform:'translate(-50%,0) scale(1)'}],{duration:320,easing:'cubic-bezier(.2,.9,.3,1.15)'})
    const s=el.querySelector('.an-selo');if(s&&a.grande){const [x,y]=fxCentro(s);fxParticulas(x,y,14)}
  }
  if(a.som)tocar(a.som);if(a.grande)vibrar(30)
  setTimeout(()=>{
    const fim=()=>{el.remove();if(fxFaixa===el)fxFaixa=null;fxProximo()}
    if(fxReduzido())return fim()
    el.animate([{opacity:1,transform:'translate(-50%,0)'},{opacity:0,transform:'translate(-50%,-10px)'}],{duration:240,easing:'ease-in',fill:'forwards'}).onfinish=fim
  },dura)
}
// Compara o estado anterior com o novo e mostra só o que o jogador conquistou. Não altera nada.
function fxMudanca(antes,depois){
  if(!antes||!depois||antes.cityName!==depois.cityName||antes.t>depois.t)return
  const guiado=typeof storyGuiding==='function'&&storyGuiding()
  if(depois.levels[0]>antes.levels[0]){
    casteloMudar(Math.max(1,antes.levels[0]),depois.levels[0])
    const n=v=>CITY_LOTS.filter(l=>l.nivel<=v).length,lotes=n(depois.levels[0])-n(antes.levels[0]),tipos=new Set(names.map((_,i)=>i).filter(i=>!castleLock(antes,i)).map(typeOf)),
      novas=names.map((_,i)=>i).filter(i=>castleLock(antes,i)&&!castleLock(depois,i)&&!tipos.has(typeOf(i))&&tipos.add(typeOf(i)))   // só tipos inéditos: a segunda serraria não é novidade
    fxAnunciar({chave:'castelo',grande:true,art:site(0,depois.levels[0]),titulo:'Castelo · Nível '+depois.levels[0],som:'evolucao',
      nota:[lotes>0&&regiaoDoNivel(depois.levels[0])?.nome,lotes>0&&lotes+(lotes>1?' lotes liberados':' lote liberado'),novas.length&&novas.length+(novas.length>1?' estruturas novas':' estrutura nova')].filter(Boolean).join(' · ')||'O reino inteiro celebra',novas:novas.map(i=>[site(i,1),names[i]])})
  }
  const a=lordLevel(antes),b=lordLevel(depois)
  if(b>a){
    const selo=document.querySelector('.governor-hud');if(selo&&!panel&&!fxReduzido()){const [x,y]=fxCentro(selo);fxParticulas(x,y+22,10);selo.animate([{filter:'brightness(1)'},{filter:'brightness(1.5)'},{filter:'brightness(1)'}],{duration:620})}
    if(!guiado)fxAnunciar({chave:'governante',art:'medal_crown',titulo:'Governante · Nível '+b,nota:'Seu nome pesa mais no reino',som:'nivel'})
  }
  // Marcha de coleta que acabou de chegar ao ponto.
  for(const j of depois.jobs)if(j.kind==='hold'&&j.action==='gather'&&antes.jobs.some(n=>n.id===j.id&&n.kind==='out')){
    const k=tile(j.p).k;somChegada(j.a,{em:project(j.p),vol:.7});somColeta(k,project(j.p),true);toast('Tropas no ponto · '+goods[k]+' por '+secs(j.end-depois.t))}
  // Quem voltou para casa: o que trouxe, quem veio ferido e, depois de batalha, a coluna cruzando o portão.
  for(const j of antes.jobs)if(j.kind==='back'&&j.end<=depois.t&&!depois.jobs.some(n=>n.id===j.id))fxChegada(j,guiado)
  // Tropas e pesquisa que terminaram sozinhas.
  for(const j of antes.jobs){
    if(j.end>depois.t||depois.jobs.some(n=>n.id===j.id))continue
    if(j.kind==='train'&&depois.army[j.i]>antes.army[j.i]){const i=schools[j.i];visualBursts.push({kind:'tropa',i,art:soldiers[j.i],value:compactNumber(depois.army[j.i]-antes.army[j.i]),t:performance.now()});const n=depois.army[j.i]-antes.army[j.i];if(guiado||fxReduzido())toast(units[j.i]+' · '+fmtNumero(n)+' em prontidão');else fxAnunciar({chave:'tropa'+j.i,titulo:units[j.i]+' em prontidão',nota:'+'+fmtNumero(n)+' na praça de armas',tropa:[j.i,n]});tocar('tropa')}
    else if(j.kind==='heal'){const n=sum(j.a||zero());if(n){if(guiado)toast('Hospital · '+fmtNumero(n)+(n>1?' soldados de pé':' soldado de pé'));else fxAnunciar({chave:'cura',art:site(3,depois.levels[3]),titulo:'Tratamento concluído',nota:'+'+fmtNumero(n)+(n>1?' soldados de volta à prontidão':' soldado de volta à prontidão')});tocar(SOM_FILA.heal)}}
    else if(j.kind==='tech'){if(guiado)toast('Pesquisa concluída');else fxAnunciar({chave:'pesquisa',grande:true,art:RESEARCH_ART[j.i],titulo:research[j.i],nota:'Pesquisa concluída · nível '+depois.tech[j.i]});tocar(SOM_FILA.tech);visualBursts.push({kind:'saber',i:jobHome(j)?.[0]??8,art:'medal_book',value:'',t:performance.now()})}
  }
}
function fxChegada(j,guiado){
  const carga=j.loot||zero(),total=sum(carga),feridos=sum(j.wounds||zero()),volta=sum(j.a||zero())
  const trouxe=carga.map((v,k)=>[v,k]).filter(([v])=>v>0).sort((a,b)=>b[0]-a[0]).slice(0,2).map(([v,k])=>'+'+compactNumber(v)+' '+goods[k].toLowerCase()).join(' · ')
  if(total>0&&!panel&&!fxReduzido())fxRecolher(carga)
  if(!j.battle||guiado){somChegada(j.a,{vol:.55});if(total>0){somReceber({recursos:carga});toast('Carroças de volta · '+trouxe)}return}
  const est=marchaEstado(j),venceu=est==='vitoria'||est==='custosa'||est==='volta'
  fxAnunciar({chave:'chegada'+j.id,som:venceu?'retorno':'derrota',marcha:j,titulo:est==='aniquilada'?'Só o cavalo voltou':est==='destrocada'?'Voltaram os que puderam':venceu?est==='vitoria'?'Tropas de volta com despojos':'Tropas de volta':'Tropas de volta, derrotadas',
    nota:[trouxe,volta?fmtNumero(volta)+' de pé':'',feridos?fmtNumero(feridos)+' no hospital':''].filter(Boolean).join(' · ')||'Ninguém mais resta na estrada'})
}
const fmtNumero=n=>n.toLocaleString('pt-BR')
// O toque usa scale independente de transform e translate. Mantém a posição do
// anel no mapa e o tremor de recusa. Um toque novo substitui o impulso anterior.
let fxTocado=null,impulsoBotao=null
function fxBotao(e){
  fxTocado=e.target.closest?.('button,[role="button"]')||null
  if(!fxTocado||fxTocado.matches(':disabled,[aria-disabled=true]')||fxReduzido()||!fxTocado.animate)return
  impulsoBotao?.cancel()
  impulsoBotao=fxTocado.animate([
    {scale:'1'}, {scale:'.958',offset:.28}, {scale:'1.007',offset:.72}, {scale:'1'}
  ],{id:'toque-real',duration:240,easing:'ease-out'})
}
document.addEventListener('pointerdown',e=>{
  if(e.isPrimary&&e.button===0)fxBotao(e)
},{passive:true,capture:true})
document.addEventListener('keydown',e=>{
  if(!e.repeat&&(e.key==='Enter'||e.key===' ')&&e.target.closest?.('button,[role="button"]'))fxBotao(e)
},true)
function fxRecusa(){
  vibrar([12,40,12]);if(fxTocado?.isConnected&&!fxReduzido())fxTocado.animate([0,-4,4,-3,2,0].map(x=>({translate:x+'px 0'})),{duration:260,easing:'ease-out'})
}
// O que foi recolhido voa até o contador do recurso.
function fxRecolher(valores){
  const alvos=document.querySelectorAll('header .resourceAmount');if(!alvos.length)return
  const origem=fxTocado?.isConnected&&!fxTocado.closest('header')?fxCentro(fxTocado):[innerWidth/2,innerHeight*.42]
  valores.forEach((n,k)=>{if(n>0&&alvos[k])fxVoar(Array(valores.filter(v=>v>0).length>2?1:2).fill(materials[k]),alvos[k],origem)})
}
syncFx()

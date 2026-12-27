// Elementos presos à cidade: estado de cada obra e redoma do escudo no castelo.
// Só posiciona com transform, no mesmo quadro em que a câmera anda (draw() chama ancorasQuadro); a cidade nunca é
// repintada por causa deles. Quem decide se a conclusão é gratuita é o motor (RULES.gratis, freeState/freeFinish).
// Treino e cura com VIP ativo usam o mesmo medalhão, sobre o quartel ou o hospital; enquanto não é grátis, não aparece nada ali.
// Estados da obra: medalhão GRÁTIS (conclui sem custo) · barra de tempo (toque acelera com item da mochila) ·
// selo verde Concluída. Obra na fila ou em demolição não ganha botão. Não existe conclusão paga no jogo.
const ancoras=document.createElement('div');ancoras.id='ancoras';document.body.appendChild(ancoras)
const obraBotoes=new Map(),obraOcupada=new Set(),obraFechando=new Map()
let redoma=null,escudoAvisado=0

async function obraConcluir(id){
  const j=s.jobs.find(m=>m.id===id)
  if(!j||obraOcupada.has(id)||obraFechando.has(id)||!freeFinish(s,j))return
  obraOcupada.add(id)
  const b=obraBotoes.get(id),ponto=b?fxCentro(b.el):[innerWidth/2,innerHeight*.45];ponto.kind=j.kind
  if(b)b.el.disabled=true
  try{
    // A fila só encerra no próximo avanço do tempo: comemora quando a obra sair dela.
    if(await cmd('finish',{i:id})){obraFechando.set(id,ponto);b?.el.classList.add('tocado');gateway.obterEstado?.()}
  }finally{obraOcupada.delete(id);if(b&&!obraFechando.has(id))b.el.disabled=false}
}
function obraConferir(){
  for(const [id,ponto] of obraFechando)if(!s.jobs.some(j=>j.id===id)){
    obraFechando.delete(id);obraGiro(ponto);fxParticulas(ponto[0],ponto[1],16);tocar(SOM_FILA[ponto.kind]||'pronta');vibrar(35);obraSelo(ponto,ponto.kind)}
}
// O medalhão gira e some no lugar em que foi tocado.
function obraGiro([x,y]){
  if(fxReduzido()||!textures.get('medal_acelera'))return
  const el=document.createElement('img');el.src=textures.get('medal_acelera').src;el.className='obra-giro';el.alt='';document.body.appendChild(el)
  const base='translate('+(x-26)+'px,'+(y-26)+'px) '
  el.animate([{transform:base+'scale(1)',opacity:1},{transform:base+'scale(1.22) rotateY(180deg)',opacity:1,offset:.45},{transform:base+'scale(.5) rotateY(360deg)',opacity:0}],{duration:560,easing:'ease-out'}).onfinish=()=>el.remove()
}
const FILA_FEITA={train:'Treino concluído',tech:'Pesquisa concluída',heal:'Feridos curados'}
function obraSelo([x,y],tipo){
  const el=document.createElement('div');el.className='obra-feita';el.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>'+(FILA_FEITA[tipo]||'Obra concluída');document.body.appendChild(el)
  const px=Math.max(78,Math.min(innerWidth-78,x))-74
  if(fxReduzido()){el.style.transform='translate('+px+'px,'+(y-60)+'px)';setTimeout(()=>el.remove(),1200);return}
  el.animate([{transform:'translate('+px+'px,'+(y-20)+'px) scale(.7)',opacity:0},{transform:'translate('+px+'px,'+(y-60)+'px) scale(1.05)',opacity:1,offset:.2},{transform:'translate('+px+'px,'+(y-74)+'px) scale(1)',opacity:1,offset:.8},{transform:'translate('+px+'px,'+(y-90)+'px) scale(1)',opacity:0}],{duration:1500,easing:'ease-out'}).onfinish=()=>el.remove()
}
// O mesmo medalhão na tela da atividade.
const gratisPainel=j=>'<div class="gratis-painel" data-free="'+j.id+'"'+(freeFinish(s,j)?'':' hidden')+'><button type="button" class="peca gratis-medalha" data-obra-painel="'+j.id+'" aria-label="Concluir grátis: '+esc(jobName(j))+'" onclick="obraConcluir('+j.id+')">'+gratisMiolo()+'</button></div>'+(freeMotivo(s,j)?'<small class="nota gratis-nota" data-free-nota="'+j.id+'">'+freeMotivo(s,j)+'</small>':'')
const gratisMiolo=()=>'<i class="halo"></i>'+portrait('medal_acelera','')+'<i class="fa a"></i><i class="fa b"></i><span>GRÁTIS</span>'
const tempoMiolo=()=>portrait('item_speed300','')+'<span class="obra-tempo"><i></i><b></b></span>'
function obraBotao(j){
  let b=obraBotoes.get(j.id)
  if(b)return b
  const el=document.createElement('button');el.type='button';el.className='obra-btn';el.dataset.lote=obraLote(j);el.dataset.obra=j.id
  el.onclick=()=>{const atual=s.jobs.find(m=>m.id===j.id);if(!atual)return;if(freeFinish(s,atual))obraConcluir(j.id);else job(j.id)}
  ancoras.appendChild(el);b={el,estado:'',pos:''};obraBotoes.set(j.id,b);return b
}
// Ponto mais alto da construção no mundo: o indicador nasce logo acima dele e não encosta no telhado.
function topoDaObra(i){const k=cityItems.find(k=>k.i===i&&k.art);if(k)return [k.x,k.y-k.h];const [x,y]=buildingPosition(s,i);return [x,y-(i===12?96:80)]}
const obraLote=j=>j.kind==='build'?j.i:jobHome(j)?.[0]
function obrasAncorar(visivel){
  // Com a barra do chat, a faixa da missão sobe: os indicadores param antes dela.
  const rodape=document.body.classList.contains('com-chat')?36:0
  const vivos=new Set(),postos=[],guiaTopo=guia&&!guia.livre&&!guia.cartao.classList.contains('alto')?guia.cartao.getBoundingClientRect().top:H-104-rodape
  if(visivel)for(const j of s.jobs){
    const lote=obraLote(j)
    if(j.kind!=='build'&&(!['train','heal'].includes(j.kind)||!freeFinish(s,j))||lote===undefined||j.demolition||j.start>s.t||j.end<=s.t||obraFechando.has(j.id)||postos.length>=6)continue
    if(ring&&ring.i===lote)continue
    const [wx,wy]=topoDaObra(lote),[sx,sy]=screen(wx,wy),[,pe]=screen(...buildingPosition(s,lote))
    if(sx<14||sx>W-14||pe<104||sy>H-110)continue
    // O medalhão ocupa 46 × 44 px à vista e responde a 58 × 56 (margem invisível em volta); a barra, 104 × 44. Quase não muda com o zoom.
    const gratis=!!freeFinish(s,j),e=gratis?Math.max(.92,Math.min(1.04,.86+z*.14)):Math.max(.9,Math.min(1,.8+z*.2)),w=(gratis?46:104)*e,h=(gratis?44:44)*e
    // Laterais livres só onde ficam as medalhas do HUD.
    let y=Math.max(100,Math.min(guiaTopo-h-8,sy-h+(gratis?-3:6)));const lado=y<330?54:6
    const x=Math.max(lado,Math.min(W-w-lado,sx-w/2))
    for(const p of postos)if(x<p[0]+p[2]&&x+w>p[0]&&y<p[1]+p[3]+4&&y+h+4>p[1])y=p[1]-h-6<100?p[1]+p[3]+6:p[1]-h-6
    if(y>H-h-90-rodape)continue
    postos.push([x,y,w,h]);vivos.add(j.id)
    const b=obraBotao(j),estado=gratis?'G':secs(j.end-s.t),pos='translate('+(Math.round(x*dpr)/dpr).toFixed(2)+'px,'+(Math.round(y*dpr)/dpr).toFixed(2)+'px) scale('+e.toFixed(2)+')'
    if(b.estado!==estado){
      if(!b.estado||gratis!==(b.estado==='G')){
        b.el.classList.toggle('pronto',gratis);b.el.classList.toggle('gratis-medalha',gratis);b.el.classList.remove('tocado')
        b.el.innerHTML=gratis?gratisMiolo():tempoMiolo()
      }
      if(!gratis){const t=b.el.lastChild;t.lastChild.textContent=estado;t.firstChild.style.transform='scaleX('+workFraction(j).toFixed(3)+')'}
      b.el.setAttribute('aria-label',(gratis?'Concluir grátis: ':'Acelerar com item: ')+jobName(j));b.estado=estado
    }
    if(b.pos!==pos){b.pos=pos;b.el.style.setProperty('--pos',pos)}
  }
  for(const [id,b] of obraBotoes)if(!vivos.has(id)){b.el.remove();obraBotoes.delete(id)}
}
// Redoma pintada uma vez, em baixa resolução: no quadro só muda a transformação.
function redomaArte(){
  const c=document.createElement('canvas');c.width=228;c.height=198;c.className='redoma-cupula';const g=c.getContext('2d');g.scale(.6,.6)
  const forma=()=>{g.beginPath();g.ellipse(190,196,172,176,0,Math.PI,0);g.ellipse(190,196,172,88,0,0,Math.PI);g.closePath()}
  forma();const v=g.createRadialGradient(150,120,30,190,190,190);v.addColorStop(0,'rgba(255,244,205,.02)');v.addColorStop(.62,'rgba(240,214,140,.05)');v.addColorStop(.9,'rgba(246,222,150,.16)');v.addColorStop(1,'rgba(255,240,196,.34)');g.fillStyle=v;g.fill()
  g.lineWidth=2.4;const l=g.createLinearGradient(40,30,330,300);l.addColorStop(0,'rgba(255,246,214,.85)');l.addColorStop(.45,'rgba(236,204,122,.35)');l.addColorStop(1,'rgba(236,204,122,.12)');g.strokeStyle=l;g.stroke()
  g.lineWidth=9;g.lineCap='round';g.strokeStyle='rgba(255,250,226,.20)';g.beginPath();g.ellipse(190,196,146,150,0,Math.PI*1.12,Math.PI*1.36);g.stroke()
  return c
}
function escudoAncorar(visivel){
  const resta=s.region.shield-s.t
  if(resta<=0||!visivel){if(redoma){redoma.remove();redoma=null}return}
  if(!redoma){
    redoma=document.createElement('div');redoma.className='redoma'
    redoma.innerHTML='<button type="button" class="redoma-selo" aria-label="Escudo da Paz"><i></i><span></span></button>';redoma.prepend(redomaArte())
    redoma.querySelector('button').onclick=protecaoUI;ancoras.appendChild(redoma);redoma.dataset.pos=''
  }
  const [wx,wy]=buildingPosition(s,0),[sx,sy]=screen(wx,wy),m=castleSkin(s.levels[0]),k=z*Math.max(1,m.largura*1.12/344,artHeight(m.id,m.largura)*1.06/220),fim=resta<600000,obra=s.jobs.some(j=>obraBotoes.has(j.id)&&!j.i)
  const pos=sx.toFixed(1)+','+sy.toFixed(1)+','+k.toFixed(3)+','+obra
  if(redoma.dataset.pos!==pos){
    redoma.dataset.pos=pos
    // O selo pousa no alto da redoma, fora da fachada do castelo; a contagem completa segue no painel superior.
    redoma.firstChild.style.transform='translate('+(sx-190).toFixed(1)+'px,'+(sy+90*k-330).toFixed(1)+'px) scale('+k.toFixed(3)+')'
    const selo=redoma.lastChild,y=Math.min(sy-222*k-22,screen(...topoDaObra(0))[1]-36)
    selo.style.transform='translate('+(sx-44).toFixed(1)+'px,'+y.toFixed(1)+'px)';selo.hidden=obra||y<96||y>H-170||sx<60||sx>W-60
  }
  const t=shortTime(resta),r=redoma.lastChild.lastChild
  if(r.textContent!==t)r.textContent=t
  redoma.classList.toggle('fim',fim)
  if(fim&&escudoAvisado!==s.region.shield){escudoAvisado=s.region.shield;toast('Seu Escudo da Paz termina em poucos minutos');tocar('nega')}
}
// Chamado por draw() depois de fixar a câmera do quadro. Parado, o estado é conferido poucas vezes por segundo.
let ancoraCam='',ancoraEm=0,ancoraVisivel=null
function ancorasQuadro(t){
  if(typeof s==='undefined'||!s)return
  const cam=world+'/'+cams[0]+'/'+z,visivel=!world&&!panel&&!placement&&!window.introAtiva&&sceneFrames>0&&!!z&&!document.querySelector('#loading,.sobretela')
  if(cam===ancoraCam&&visivel===ancoraVisivel&&t-ancoraEm<120)return
  ancoraCam=cam;ancoraVisivel=visivel;ancoraEm=t
  obraConferir();obrasAncorar(visivel);escudoAncorar(visivel)
}

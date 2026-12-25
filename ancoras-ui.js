// Elementos presos à cidade: estado de cada obra e redoma do escudo no castelo.
// Só posiciona com transform; a cidade nunca é repintada por causa deles.
// Estados da obra: medalhão dourado GRÁTIS (conclui sem custo) · placa azul Acelerar (gasta item da mochila) ·
// selo verde Concluída. Obra na fila ou em demolição não ganha botão. Não existe conclusão paga no jogo.
const ancoras=document.createElement('div');ancoras.id='ancoras';document.body.appendChild(ancoras)
const obraBotoes=new Map(),obraOcupada=new Set(),obraFechando=new Map()
let ancoraQuadro=0,redoma=null,escudoAvisado=0

async function obraConcluir(id){
  const j=s.jobs.find(m=>m.id===id)
  if(!j||obraOcupada.has(id)||obraFechando.has(id)||!freeFinish(s,j))return
  obraOcupada.add(id)
  const b=obraBotoes.get(id),ponto=b?fxCentro(b.el):[innerWidth/2,innerHeight*.45]
  if(b)b.el.disabled=true
  try{
    // A fila só encerra no próximo avanço do tempo: comemora quando a obra sair dela.
    if(await cmd('finish',{i:id}))obraFechando.set(id,ponto)
  }finally{obraOcupada.delete(id);if(b&&!obraFechando.has(id))b.el.disabled=false}
}
function obraConferir(){
  for(const [id,ponto] of obraFechando)if(!s.jobs.some(j=>j.id===id)){
    obraFechando.delete(id);obraGiro(ponto);fxParticulas(ponto[0],ponto[1],34);sound([392,523,784,1047]);if(+localStorage.vib)navigator.vibrate?.(35);obraSelo(ponto)}
}
// O medalhão gira e some no lugar em que foi tocado.
function obraGiro([x,y]){
  if(fxReduzido()||!textures.get('gratis'))return
  const el=document.createElement('img');el.src=textures.get('gratis').src;el.className='obra-giro';el.alt='';document.body.appendChild(el)
  const base='translate('+(x-42)+'px,'+(y-42)+'px) '
  el.animate([{transform:base+'scale(1)',opacity:1},{transform:base+'scale(1.22) rotateY(180deg)',opacity:1,offset:.45},{transform:base+'scale(.5) rotateY(360deg)',opacity:0}],{duration:560,easing:'ease-out'}).onfinish=()=>el.remove()
}
function obraSelo([x,y]){
  const el=document.createElement('div');el.className='obra-feita';el.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>Obra concluída';document.body.appendChild(el)
  const px=Math.max(78,Math.min(innerWidth-78,x))-74
  if(fxReduzido()){el.style.transform='translate('+px+'px,'+(y-60)+'px)';setTimeout(()=>el.remove(),1200);return}
  el.animate([{transform:'translate('+px+'px,'+(y-20)+'px) scale(.7)',opacity:0},{transform:'translate('+px+'px,'+(y-60)+'px) scale(1.05)',opacity:1,offset:.2},{transform:'translate('+px+'px,'+(y-74)+'px) scale(1)',opacity:1,offset:.8},{transform:'translate('+px+'px,'+(y-90)+'px) scale(1)',opacity:0}],{duration:1500,easing:'ease-out'}).onfinish=()=>el.remove()
}
// O mesmo medalhão na tela da atividade.
const gratisPainel=j=>'<div class="gratis-painel" data-free="'+j.id+'"'+(freeFinish(s,j)?'':' hidden')+'><button type="button" class="peca gratis-medalha" data-obra-painel="'+j.id+'" aria-label="Concluir grátis: '+esc(jobName(j))+'" onclick="obraConcluir('+j.id+')">'+gratisMiolo()+'</button><small>Conclusão sem custo e sem gastar itens</small></div>'
const gratisMiolo=()=>portrait('gratis','')+'<i class="brilho"></i><span>GRÁTIS</span><i class="fa a"></i><i class="fa b"></i><i class="fa c"></i>'
function obraBotao(j){
  let b=obraBotoes.get(j.id)
  if(b)return b
  const el=document.createElement('button');el.type='button';el.className='obra-btn';el.dataset.lote=j.i;el.dataset.obra=j.id
  el.onclick=()=>{const atual=s.jobs.find(m=>m.id===j.id);if(!atual)return;if(freeFinish(s,atual))obraConcluir(j.id);else job(j.id)}
  ancoras.appendChild(el);b={el,estado:'',pos:''};obraBotoes.set(j.id,b);return b
}
function obrasAncorar(visivel){
  const vivos=new Set(),postos=[],guiaTopo=guia&&!guia.livre&&!guia.cartao.classList.contains('alto')?guia.cartao.getBoundingClientRect().top:H-118
  if(visivel)for(const j of s.jobs){
    if(j.kind!=='build'||j.demolition||j.start>s.t||j.end<=s.t||obraFechando.has(j.id)||postos.length>=6)continue
    if(ring&&ring.i===j.i)continue
    const [wx,wy]=buildingPosition(s,j.i),[sx,sy]=screen(wx,wy)
    if(sx<20||sx>W-20||sy<96||sy>H-120)continue
    const gratis=!!freeFinish(s,j),w=gratis?84:112,h=gratis?84:44
    // Sobre a obra, sem cobrir HUD, medalhas laterais, cartão da orientação nem outra obra.
    let x=Math.round(Math.max(58,Math.min(W-w-58,sx-w/2))),y=Math.round(Math.max(104,Math.min(guiaTopo-h-10,sy+(gratis?-h*.62:(j.i?26:70)*z))))
    for(const p of postos)if(Math.abs(p[0]-x)<Math.max(w,p[2])&&y<p[1]+p[3]+6&&y+h+6>p[1])y=p[1]+p[3]+8
    if(y>H-h-96)continue
    postos.push([x,y,w,h]);vivos.add(j.id)
    const b=obraBotao(j),estado=gratis?'G':secs(j.end-s.t),pos='translate('+x+'px,'+y+'px)'
    if(b.estado!==estado){
      if(!b.estado||gratis!==(b.estado==='G')){
        b.el.classList.toggle('pronto',gratis);b.el.classList.toggle('gratis-medalha',gratis)
        b.el.innerHTML=gratis?gratisMiolo():portrait('item_speed300','')+'<span><small></small><b>Acelerar</b></span>'
      }
      if(!gratis)b.el.querySelector('small').textContent=estado
      b.el.setAttribute('aria-label',(gratis?'Concluir grátis: ':'Acelerar com item: ')+jobName(j));b.estado=estado
    }
    if(b.pos!==pos){b.pos=pos;b.el.style.setProperty('--pos',pos)}
  }
  for(const [id,b] of obraBotoes)if(!vivos.has(id)){b.el.remove();obraBotoes.delete(id)}
}
function escudoAncorar(visivel){
  const resta=s.region.shield-s.t
  if(resta<=0||!visivel){if(redoma){redoma.remove();redoma=null}return}
  if(!redoma){
    redoma=document.createElement('div');redoma.className='redoma'
    redoma.innerHTML='<div class="redoma-cupula"></div><button type="button" class="redoma-selo" aria-label="Escudo da Paz"><i></i><span></span></button>'
    redoma.querySelector('button').onclick=protecaoUI;ancoras.appendChild(redoma);redoma.dataset.pos=''
  }
  const [wx,wy]=buildingPosition(s,0),[sx,sy]=screen(wx,wy),k=z,fim=resta<600000,obra=[...obraBotoes.keys()].some(id=>s.jobs.some(j=>j.id===id&&!j.i))
  const pos=sx.toFixed(0)+','+sy.toFixed(0)+','+k.toFixed(3)+','+obra
  if(redoma.dataset.pos!==pos){
    redoma.dataset.pos=pos
    redoma.firstChild.style.transform='translate('+Math.round(sx-190)+'px,'+Math.round(sy+90*k-330)+'px) scale('+k.toFixed(3)+')'
    const selo=redoma.lastChild,y=sy-190*k
    selo.style.transform='translate('+Math.round(sx-44)+'px,'+Math.round(y)+'px)';selo.hidden=obra||y<112||y>H-170||sx<50||sx>W-50
  }
  const t=shortTime(resta),r=redoma.lastChild.lastChild
  if(r.textContent!==t)r.textContent=t
  redoma.classList.toggle('fim',fim)
  if(fim&&escudoAvisado!==s.region.shield){escudoAvisado=s.region.shield;toast('Seu Escudo da Paz termina em poucos minutos');sound([330,262])}
}
function ancorasQuadro(){
  requestAnimationFrame(ancorasQuadro)
  if(++ancoraQuadro&1)return
  if(typeof s==='undefined'||!s)return
  const visivel=!world&&!panel&&!placement&&!window.introAtiva&&sceneFrames>0&&!!z&&!document.querySelector('#loading,.sobretela')
  obraConferir();obrasAncorar(visivel);escudoAncorar(visivel)
}
requestAnimationFrame(ancorasQuadro)

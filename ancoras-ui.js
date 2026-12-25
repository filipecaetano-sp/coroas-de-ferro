// Elementos presos à cidade: botão GRÁTIS / Acelerar sob cada obra e redoma do escudo no castelo.
// Só posiciona com transform; a cidade nunca é repintada por causa deles.
const ancoras=document.createElement('div');ancoras.id='ancoras';document.body.appendChild(ancoras)
const obraBotoes=new Map(),obraOcupada=new Set(),obraFechando=new Map()
let ancoraQuadro=0,redoma=null,escudoAvisado=0

async function obraConcluir(id){
  if(obraOcupada.has(id))return
  obraOcupada.add(id)
  const b=obraBotoes.get(id),ponto=b?fxCentro(b.el):null
  if(b)b.el.disabled=true
  try{
    // A fila só encerra no próximo avanço do tempo: comemora quando a obra sair dela.
    if(await cmd('finish',{i:id})&&ponto)obraFechando.set(id,ponto)
  }finally{obraOcupada.delete(id);if(b)b.el.disabled=false}
}
function obraConferir(){
  for(const [id,ponto] of obraFechando)if(!s.jobs.some(j=>j.id===id)){
    obraFechando.delete(id);fxParticulas(ponto[0],ponto[1]-30,42);sound([392,523,784,1047]);obraSelo(ponto)}
}
function obraSelo([x,y]){
  const el=document.createElement('div');el.className='obra-feita';el.textContent='Obra concluída';document.body.appendChild(el)
  const px=Math.max(70,Math.min(innerWidth-70,x))-64
  if(fxReduzido()){el.style.transform='translate('+px+'px,'+(y-60)+'px)';setTimeout(()=>el.remove(),1200);return}
  el.animate([{transform:'translate('+px+'px,'+(y-20)+'px) scale(.7)',opacity:0},{transform:'translate('+px+'px,'+(y-60)+'px) scale(1.05)',opacity:1,offset:.2},{transform:'translate('+px+'px,'+(y-74)+'px) scale(1)',opacity:1,offset:.8},{transform:'translate('+px+'px,'+(y-90)+'px) scale(1)',opacity:0}],{duration:1500,easing:'ease-out'}).onfinish=()=>el.remove()
}
function obraBotao(j){
  let b=obraBotoes.get(j.id)
  if(b)return b
  const el=document.createElement('button');el.type='button';el.className='obra-btn';el.dataset.lote=j.i;el.dataset.obra=j.id
  el.onclick=()=>{const atual=s.jobs.find(m=>m.id===j.id);if(!atual)return;if(freeFinish(s,atual))obraConcluir(j.id);else job(j.id)}
  ancoras.appendChild(el);b={el,estado:'',pos:''};obraBotoes.set(j.id,b);return b
}
function obrasAncorar(visivel){
  const vivos=new Set(),postos=[]
  if(visivel)for(const j of s.jobs){
    if(j.kind!=='build'||j.demolition||j.start>s.t||j.end<=s.t||obraFechando.has(j.id)||postos.length>=6)continue
    if(typeof ring!=='undefined'&&ring&&ring.i===j.i)continue
    const [wx,wy]=buildingPosition(s,j.i),[sx,sy]=screen(wx,wy)
    if(sx<20||sx>W-20||sy<110||sy>H-150)continue
    const gratis=!!freeFinish(s,j),w=gratis?96:108
    let x=Math.round(Math.max(62,Math.min(W-w-62,sx-w/2))),y=Math.round(Math.min(H-176,sy+(j.i?26:70)*z))
    // Várias obras juntas: a seguinte desce em vez de cobrir a anterior.
    for(const p of postos)if(Math.abs(p[0]-x)<92&&Math.abs(p[1]-y)<46)y=p[1]+46
    if(y>H-150)continue
    postos.push([x,y]);vivos.add(j.id)
    const b=obraBotao(j),estado=gratis?'G':secs(j.end-s.t),pos='translate('+x+'px,'+y+'px)'
    if(b.estado!==estado){
      if(!b.estado||gratis!==(b.estado==='G')){
        b.el.classList.toggle('pronto',gratis)
        b.el.innerHTML=gratis?'<span>GRÁTIS</span><i></i>':'<small></small><span>Acelerar</span>'
      }
      if(!gratis)b.el.firstChild.textContent=estado
      b.el.setAttribute('aria-label',(gratis?'Concluir grátis: ':'Acelerar: ')+jobName(j));b.estado=estado
    }
    if(b.pos!==pos){b.pos=pos;b.el.style.transform=pos}
  }
  for(const [id,b] of obraBotoes)if(!vivos.has(id)){b.el.remove();obraBotoes.delete(id)}
}
function escudoInfo(){
  const resta=s.region.shield-s.t
  if(resta<=0)return
  toast('Escudo da Paz · '+secs(resta)+' · invasores não alcançam sua cidade; atacar outro governante encerra a proteção.')
}
function escudoAncorar(visivel){
  const resta=s.region.shield-s.t
  if(resta<=0||!visivel){if(redoma){redoma.remove();redoma=null}return}
  if(!redoma){
    redoma=document.createElement('div');redoma.className='redoma'
    redoma.innerHTML='<div class="redoma-cupula"></div><button type="button" class="redoma-selo" aria-label="Escudo da Paz"><i></i><span></span></button>'
    redoma.querySelector('button').onclick=escudoInfo;ancoras.appendChild(redoma);redoma.dataset.pos=''
  }
  const [wx,wy]=buildingPosition(s,0),[sx,sy]=screen(wx,wy),k=z,fim=resta<600000
  const pos=sx.toFixed(0)+','+sy.toFixed(0)+','+k.toFixed(3)
  if(redoma.dataset.pos!==pos){
    redoma.dataset.pos=pos
    redoma.firstChild.style.transform='translate('+Math.round(sx-190)+'px,'+Math.round(sy+90*k-330)+'px) scale('+k.toFixed(3)+')'
    const selo=redoma.lastChild,y=sy-190*k
    selo.style.transform='translate('+Math.round(sx-44)+'px,'+Math.round(y)+'px)';selo.hidden=y<112||y>H-170||sx<50||sx>W-50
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

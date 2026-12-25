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
    g.globalAlpha=Math.min(1,p.vida*2);g.fillStyle=p.cor;g.save();g.translate(p.x,p.y);g.rotate(p.a)
    g.beginPath();g.moveTo(0,-p.r*2);g.lineTo(p.r*.7,0);g.lineTo(0,p.r*2);g.lineTo(-p.r*.7,0);g.fill()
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
    fxParts.push({x:brasa?x+Math.sin(a)*innerWidth*.34:x,y:brasa?y+(i*31%60):y,vx:Math.cos(a)*(brasa?14:v),vy:brasa?-50-i*17%60:Math.sin(a)*v-80,g:brasa?-6:260,a,va:brasa?.8:2+i%5,r:(brasa?1.2:1.6)+i%3*.8,vida:brasa?1.6+i%6*.25:.8+i%5*.12,cor:cores[i%cores.length]})
  }
  if(!fxRaf){fxAntes=performance.now();fxRaf=requestAnimationFrame(fxQuadro)}
}
function fxFanfarra(){sound([392,392,523,659,784,659,784,1047])}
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
    img.animate([{transform:'translate('+x+'px,'+y+'px) scale(.6)',opacity:0},{transform:'translate('+x+'px,'+(y-30)+'px) scale(1.15)',opacity:1,offset:.25},{transform:'translate('+(dx-22)+'px,'+(dy-22)+'px) scale(.45)',opacity:.9}],{duration:720,delay:i*70,easing:'cubic-bezier(.45,.05,.55,1)',fill:'both'}).onfinish=()=>{
      img.remove();destino.animate([{transform:'scale(1)'},{transform:'scale(1.18)'},{transform:'scale(1)'}],{duration:220})}
  })
}
const fxMochila=()=>document.querySelector('footer [onclick="bag()"]')
// Confirmação única do que foi recebido; ao fechar, os ícones voam para a mochila.
function fxResumo(premio,titulo,nota='Guardado na sua mochila'){
  const lista=premioLista(premio)
  if(!lista.length)return
  document.querySelector('#resumo')?.remove()
  const el=document.createElement('div');el.id='resumo';el.className='sobretela';el.setAttribute('role','dialog');el.setAttribute('aria-label',titulo)
  el.innerHTML='<div class="quadro"><header><h2>'+esc(titulo)+'</h2><small>'+esc(nota)+'</small></header><div class="rolagem">'+premioGrade(lista)+'</div><button type="button" class="go">Continuar</button></div>'
  el.aoVoltar=()=>{el.remove();fxVoar(lista.map(p=>p.art),fxMochila())}
  el.querySelector('.go').onclick=el.aoVoltar
  document.body.appendChild(el);el.querySelector('.go').focus({preventScroll:true});sound([523,659,880])
}
syncFx()

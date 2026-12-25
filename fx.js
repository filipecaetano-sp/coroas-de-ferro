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
    if(p.confete){g.scale(1,Math.abs(Math.cos(p.a*2))*.8+.2);g.beginPath();g.moveTo(-p.r,-p.r*1.6);g.lineTo(p.r,-p.r*1.6);g.lineTo(p.r,p.r*1.6);g.lineTo(0,p.r*.8);g.lineTo(-p.r,p.r*1.6);g.fill()}
    else{g.beginPath();g.moveTo(0,-p.r*2);g.lineTo(p.r*.7,0);g.lineTo(0,p.r*2);g.lineTo(-p.r*.7,0);g.fill()}
    g.restore()
  }
  fxRaf=fxParts.length?requestAnimationFrame(fxQuadro):0
  if(!fxRaf){c.remove();fxTela=null}
}
// tipo: 'faisca' sai em leque do ponto; 'confete' cai do alto.
function fxParticulas(x,y,n=34,tipo='faisca'){
  if(fxReduzido())return
  if(!fxTela){fxTela=document.createElement('canvas');fxTela.id='fx';fxTela.width=innerWidth;fxTela.height=innerHeight;document.body.appendChild(fxTela)}
  const cores=tipo==='confete'?['#f3d49a','#b8862f','#8e2f2f','#2f5b4a','#d9c9a0']:['#fff0be','#f2c76a','#d9933a','#ffdf8e']
  for(let i=0;i<n&&fxParts.length<FX_MAX;i++){
    const a=i*2.399,v=70+(i*53%130),conf=tipo==='confete'
    fxParts.push({confete:conf,x:conf?(i*97%101)/101*innerWidth:x,y:conf?-20-(i*31%160):y,vx:conf?Math.sin(a)*30:Math.cos(a)*v,vy:conf?60+i*17%90:Math.sin(a)*v-80,g:conf?40:260,a,va:2+i%5,r:conf?4+i%3:1.6+i%3*.8,vida:conf?3+i%4*.3:.8+i%5*.12,cor:cores[i%cores.length]})
  }
  if(!fxRaf){fxAntes=performance.now();fxRaf=requestAnimationFrame(fxQuadro)}
}
function fxFanfarra(){sound([392,392,523,659,784,659,784,1047])}
const fxCentro=el=>{const r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}
function itensLista(itens){return Object.entries(itens||{}).filter(([id,n])=>n>0&&itemsById[id])}
// Grade de anexos; a descrição aparece ao tocar no item.
function itensGrade(itens){
  return '<div class="anexos">'+itensLista(itens).map(([id,n])=>{const d=itemsById[id];return '<button type="button" class="anexo '+(d.rarity||'common')+'" data-item-id="'+id+'" onclick="anexoInfo(this)">'+portrait('item_'+(d.art||d.id),'')+'<b>×'+n.toLocaleString('pt-BR')+'</b><small>'+esc(d.name)+'</small></button>'}).join('')+'</div><p class="anexo-info" aria-live="polite"></p>'
}
function anexoInfo(el){const p=el.parentElement.nextElementSibling;if(p)p.textContent=itemsById[el.dataset.itemId].description}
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
function fxResumo(itens,titulo){
  const lista=itensLista(itens)
  if(!lista.length)return
  document.querySelector('#resumo')?.remove()
  const el=document.createElement('div');el.id='resumo';el.className='sobretela';el.setAttribute('role','dialog');el.setAttribute('aria-label',titulo)
  el.innerHTML='<div class="quadro"><h2>'+esc(titulo)+'</h2><small>Guardado na sua mochila</small>'+itensGrade(itens)+'<button type="button" class="go">Continuar</button></div>'
  el.querySelector('.go').onclick=()=>{el.remove();fxVoar(lista.map(([id])=>'item_'+(itemsById[id].art||id)),fxMochila())}
  document.body.appendChild(el);sound([523,659,880])
}
syncFx()

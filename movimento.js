// Movimento da interface: painel com profundidade, contagem, revelação de prêmio, tropas em formação e passagem entre a cidade e o
// reino. Tudo é curto, não prende o toque e some com os efeitos reduzidos; o estado do jogo já mudou antes de qualquer cena.
let painelSaida=null,folhaSaida=null
function abrePainel(){folhaSaida?.cancel();folhaSaida=null;painelSaida?.cancel();painelSaida=null;shade.classList.remove('saindo');shade.hidden=false}
function fechaPainel(){
  if(shade.hidden)return
  if(typeof motionOn!=='function'||fxReduzido()||!panel){shade.hidden=true;return}
  shade.classList.add('saindo')
  const a=painelSaida=shade.animate([{opacity:1},{opacity:0}],{duration:140,easing:'ease-in'})
  entradaMenu?.cancel()
  folhaSaida=aside.animate([{translate:'0 0',scale:'1'},{translate:'0 20px',scale:'.99'}],{duration:140,easing:'ease-in'})
  const fim=()=>{if(painelSaida!==a)return;painelSaida=null;shade.classList.remove('saindo');shade.hidden=true}
  a.onfinish=fim;setTimeout(fim,320)
}
// Número que sobe até o valor novo. Se a barra for refeita no meio, o texto novo já é o certo.
function contaAte(el,de,para,escreve,ms=620){
  if(fxReduzido()||!el||!(para>de)||para-de<Math.max(8,para*.004))return
  const t0=performance.now(),passo=t=>{
    if(!el.isConnected)return
    const f=Math.min(1,(t-t0)/ms),q=1-(1-f)**3;el.textContent=escreve(Math.round(de+(para-de)*q));if(f<1)requestAnimationFrame(passo)
  }
  el.textContent=escreve(Math.round(de));requestAnimationFrame(passo)
}
// ---------- passagem entre a cidade e o reino ----------
// Nuvens que se fecham por um instante e abrem no outro mundo: cobrem a troca de cenário sem segurar o toque.
let passagemEl=null,nuvemArte=null
// Nuvem de verdade: bolhas de luz em cima, sombra embaixo, borda irregular. Montada uma vez, em tela pequena.
function nuvemFaz(){
  if(nuvemArte)return nuvemArte
  const c=document.createElement('canvas'),x=c.getContext('2d'),W_=c.width=320,H_=c.height=200,bola=(px,py,r,cor,a)=>{const d=x.createRadialGradient(px,py-r*.25,0,px,py,r);d.addColorStop(0,'rgba('+cor+','+a+')');d.addColorStop(.55,'rgba('+cor+','+a*.62+')');d.addColorStop(1,'rgba('+cor+',0)');x.fillStyle=d;x.fillRect(px-r,py-r,r*2,r*2)}
  let h=7;const sorte=()=>(h=h*16807%2147483647)/2147483647
  for(let k=0;k<3;k++)for(let i=0;i<34;i++){
    const u=sorte()*2-1,v=(sorte()*2-1)*(1-u*u)**.5,r=(18+sorte()*30)*(1-.35*Math.abs(u))
    bola(W_/2+u*W_*.36,H_*.53+v*H_*.26+(k-1)*-9,r,['150,146,140','226,220,206','255,252,243'][k],[.34,.42,.4][k])
  }
  return nuvemArte='url('+c.toDataURL()+')'
}
function passagem(k){
  if(fxReduzido()||window.introAtiva||document.hidden||document.querySelector('#loading,#registro'))return
  passagemEl?.remove()
  const el=passagemEl=document.createElement('div');el.id='passagem';el.setAttribute('aria-hidden','true');el.innerHTML='<i></i>'.repeat(9)
  document.body.appendChild(el)
  const arte=nuvemFaz(),base=[[-34,-34],[34,-30],[-42,-4],[42,2],[-30,30],[32,34],[0,-14],[-6,12],[4,46]]
  const anima=[...el.children].map((n,i)=>{
    const [x,y]=base[i],s=k?1:-1,v=i%2?-1:1;n.style.backgroundImage=arte
    // Três planos de nuvens. O primeiro plano cruza mais depressa, em sentido
    // inverso na volta. Só opacidade e transformações sobre a textura em cache.
    const plano=i%3,zoom=k?1.08:1.24
    const quadro=(t,opacity)=>{
      const u=x*(.5+1.8*t)+(x===0?70*v*t:0)+s*v*5*Math.sin(t*Math.PI)
      const h=y*(.48+1.32*t)-s*t*(6+plano*5)
      const escala=zoom+t*(k?.36:.65)
      return {transform:'translate('+u+'vw,'+h+'vh) rotate('+(s*v*t*7)+'deg) scale('+v*escala+','+escala+')',opacity}
    }
    return n.animate([quadro(0,1),{...quadro(.34,.91),offset:.34},quadro(1,0)],
      {duration:670-plano*92,delay:plano*12,easing:'cubic-bezier(.32,.04,.26,1)',fill:'both'})
  })
  // A primeira pintura do outro mundo pode levar um instante: a cortina espera por ela, no máximo meio segundo.
  for(const a of anima)a.pause()
  let foi=false;const abre=()=>{if(foi||!el.isConnected)return;foi=true;for(const a of anima)a.play();setTimeout(()=>{el.remove();if(passagemEl===el)passagemEl=null},720)}
  requestAnimationFrame(()=>requestAnimationFrame(abre));setTimeout(abre,500)
}
// ---------- tropas em formação ----------
// Quem termina o treino entra marchando, alinha e fica em prontidão. Usa as mesmas folhas 3D do mapa.
function formatura(c,u,n){
  const folha=['infantaria','arqueiro','cavalaria','catapulta'][u];if(typeof tropaPinta!=='function'||!tropaDados(folha,'andar'))return false
  const k=Math.min(2.2,devicePixelRatio||1),W_=250,H_=92,x=c.getContext('2d'),q=u===3?2:u===2?4:Math.min(9,3+Math.round(Math.log10(1+n)*2)),t0=performance.now(),cor=tropaCor(s);c.width=W_*k;c.height=H_*k
  const gente=Array.from({length:q},(_,i)=>({x:34+(i+.5)*(W_-68)/q,y:72-(i%2)*11,i}))
  const quadro=agora=>{
    if(!c.isConnected)return
    const t=agora-t0,antes=g,antesZ=z;g=x;z=1;x.setTransform(k,0,0,k,0,0);x.clearRect(0,0,W_,H_)
    for(const p of [...gente].sort((a,b)=>a.y-b.y)){
      const f=Math.min(1,Math.max(0,(t-p.i*70)/760)),px=p.x-(1-f)*(150+p.i*6),anda=f<1
      tropaSombra(px,p.y+1,u===3?34:u===2?26:15)
      if(!tropaPinta(folha,anda||!tropaDados(folha,'parado')?'andar':'parado',anda?0:1,anda?t+p.i*90:tropaDados(folha,'parado')?t+p.i*340:0,px,p.y,u>1?1.0:1.25,cor)&&t>900){g=antes;z=antesZ;return c.remove()}
    }
    g=antes;z=antesZ;requestAnimationFrame(quadro)
  }
  requestAnimationFrame(quadro);return true
}
// Coluna que chega: as mesmas figuras da marcha no mapa cruzam o aviso, com carga, maca e estandarte.
function desfile(c,j){
  if(typeof marchaFiguras!=='function')return false
  const m=marchaFiguras(j),l=m.l.filter(f=>tropaDados(f.folha,f.acao||TROPA_ACOES[f.folha]||'andar')).sort((a,b)=>a.lat-b.lat);if(!l.length)return false
  const k=Math.min(2.2,devicePixelRatio||1),W_=250,H_=92,x=c.getContext('2d'),t0=performance.now(),cor=tropaCor(s);c.width=W_*k;c.height=H_*k
  const quadro=agora=>{
    if(!c.isConnected)return
    const t=agora-t0,antes=g,antesZ=z,frente=70+t*.085;g=x;z=1;x.setTransform(k,0,0,k,0,0);x.clearRect(0,0,W_,H_)
    for(const f of l){
      const X=frente-f.lon*1.15,Y=68+f.lat*.45,acao=f.acao||TROPA_ACOES[f.folha]||'andar',grande=f.folha.startsWith('carroca')||f.folha==='catapulta';if(X<-70||X>W_+70)continue
      tropaSombra(X,Y+1,grande?34:f.folha.startsWith('caval')?26:15);tropaPinta(f.folha,acao,0,t*1.1+f.lon*31,X,Y,1.2,cor)
    }
    g=antes;z=antesZ;requestAnimationFrame(quadro)
  }
  requestAnimationFrame(quadro);return true
}
// Prêmio revelado peça por peça: quanto mais raro, maior a luz e mais longa a espera. Tocar mostra tudo.
function revelaPremio(caixa){
  if(fxReduzido()||!caixa)return
  const l=[...caixa.querySelectorAll('.premio-grade .peca')].slice(0,14),peso={rare:1,epic:2,legendary:3};let t=90
  for(const p of l){
    const r=Object.keys(peso).find(k=>p.classList.contains(k)),n=peso[r]||0
    p.animate([{opacity:0,transform:'perspective(500px) rotateY(92deg) scale(.7)'},{opacity:1,transform:'perspective(500px) rotateY(-10deg) scale('+(1.05+n*.04)+')',offset:.65},{opacity:1,transform:'none'}],{duration:330+n*90,delay:t,easing:'cubic-bezier(.2,.8,.3,1)',fill:'backwards'})
    if(n>1&&!caixa.dataset.pulou)setTimeout(()=>{if(p.isConnected&&!caixa.dataset.pulou){const [x,y]=fxCentro(p);fxParticulas(x,y,8+n*6)}},t+240)
    t+=70+n*70
  }
  caixa.addEventListener('pointerdown',()=>{caixa.dataset.pulou=1;for(const p of l)for(const a of p.getAnimations())if(a instanceof Animation&&!(a instanceof CSSAnimation))a.finish()},{once:true,passive:true})
}

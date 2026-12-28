// Balões da cidade: escolhe quem fala entre os moradores à vista, escreve e apresenta uma cena por vez. Os textos são de vozes.js.
// Custo: a lista de quem está à vista só é montada um quadro a cada meio segundo; o balão é pintado uma vez e depois só carimbado.
// Nada disto roda no mapa do reino, com painel aberto, durante uma obra sendo posicionada, ou com a cidade afastada.
const VOZ_RITMO={normal:{pausa:[5200,12500],pensa:.42},poucas:{pausa:[19000,42000],pensa:.5}},VOZ_ZOOM=.46,VOZ_PERTO=74,VOZ_LONGE=128
const vozModo=()=>['normal','poucas','nao'].includes(localStorage.vozes)?localStorage.vozes:'normal'
const vozes={gente:new Map(),coleta:false,proxima:0,olhada:0,cena:null,solo:null,mem:vozMemoria(),ctx:null,ctxEm:0,calados:new Map(),baloes:new Map(),stats:{cenas:0,pensamentos:0,quadros:0,ms:0,gente:0}}
// Chamado por quem desenha cada morador. Fora da coleta só interessa quem está falando: sai em uma comparação.
function vozAlguem(chave,perfil,x,y,{sexo='m',parado=false,grupo='',alto=30}={}){
  if(vozes.coleta){if(vozes.gente.size<90&&!nevoaEm(x,y))vozes.gente.set(chave,{chave,perfil,x,y,sexo,parado,grupo,alto});return}
  const c=vozes.cena,p=vozes.solo
  if(c)for(const q of c.gente)if(q.chave===chave){q.x=x;q.y=y;q.vista=time}
  if(p&&p.gente[0].chave===chave){const q=p.gente[0];q.x=x;q.y=y;q.vista=time}
}
const vozSemente=chave=>{let n=7;for(let i=0;i<chave.length;i++)n=Math.imul(n,31)+chave.charCodeAt(i)|0;return Math.abs(n)%1e6}
function vozPodeFalar(){
  if(world||placement||panel||document.hidden||z<VOZ_ZOOM||low&&fxReduzido()&&vozModo()!=='normal'||window.introAtiva||typeof guia!=='undefined'&&guia)return false
  return vozModo()!=='nao'&&!document.querySelector('.pergunta,.sobretela')
}
function vozCala(){vozes.cena=vozes.solo=null}
function vozMuda(m){localStorage.vozes=m;vozCala();vozes.proxima=0;render()}
// Área livre para balões: abaixo da barra de recursos e acima do rodapé, medida uma vez por segundo.
// Os botões fixos da tela também contam: um balão nunca fica debaixo deles.
const VOZ_FIXOS='#tasks button,#region button,.vigor-hud,#mission,.al-icone,.vip-selo,.power-plate,.shield-chip,.cb-recolher'
let vozArea=null,vozAreaEm=-1e9,vozFixos=[]
function vozLimites(t){
  if(!vozArea||t-vozAreaEm>1000){vozAreaEm=t;const a=document.querySelector('header')?.getBoundingClientRect(),b=document.querySelector('footer')?.getBoundingClientRect();vozFixos=[...document.querySelectorAll(VOZ_FIXOS)].map(e=>e.getBoundingClientRect()).filter(r=>r.width>4&&r.height>4&&r.width<W*.8);vozArea=[6,(a?.bottom||70)+6,W-6,(b?.height?b.top:H)-6]}
  return vozArea
}
// ---------- desenho do balão ----------
// Fala: pergaminho com ponta. Pensamento: nuvem clara, letra inclinada e três bolhas. Feito uma vez por texto.
function vozBalao(texto,tipo){
  const k=tipo+texto;let b=vozes.baloes.get(k);if(b){vozes.baloes.delete(k);vozes.baloes.set(k,b);return b}
  const pensa=tipo==='pensa',c=document.createElement('canvas'),x=c.getContext('2d'),fonte=(pensa?'italic 500 ':'600 ')+'12.5px "Coroas Texto",Arial,sans-serif',teto=Math.min(176,W*.46);x.font=fonte
  const linhas=[];let l='';for(const p of texto.split(' ')){const n=l?l+' '+p:p;if(l&&x.measureText(n).width>teto){linhas.push(l);l=p}else l=n}linhas.push(l)
  const w=Math.ceil(Math.max(...linhas.map(t=>x.measureText(t).width)))+(pensa?24:20),h=linhas.length*15+(pensa?15:12),m=5
  c.width=Math.ceil((w+m*2)*dpr);c.height=Math.ceil((h+m*2)*dpr);x.setTransform(dpr,0,0,dpr,m*dpr,m*dpr);x.font=fonte;x.textBaseline='middle';x.textAlign='center'
  const forma=(d)=>{x.beginPath();if(pensa){
      // Nuvem: lóbulos iguais ao longo da borda.
      const passo=13,nx=Math.max(3,Math.round((w-10)/passo)),ny=Math.max(2,Math.round((h-10)/passo));const p=[]
      for(let i=0;i<nx;i++)p.push([5+(w-10)*i/nx,5]);for(let i=0;i<ny;i++)p.push([w-5,5+(h-10)*i/ny]);for(let i=0;i<nx;i++)p.push([w-5-(w-10)*i/nx,h-5]);for(let i=0;i<ny;i++)p.push([5,h-5-(h-10)*i/ny])
      for(const [a,q] of p){x.moveTo(a+7+d,q);x.arc(a,q,7+d,0,7)}x.rect(5,5,w-10,h-10)
    }else x.roundRect(-d,-d,w+d*2,h+d*2,6+d)}
  x.fillStyle=pensa?'rgba(43,34,22,.55)':'rgba(34,24,12,.92)';forma(1.4);x.fill()
  if(pensa)x.fillStyle='rgba(250,246,232,.93)';else{const g_=x.createLinearGradient(0,0,0,h);g_.addColorStop(0,'#f7e8c3');g_.addColorStop(1,'#e6cf9c');x.fillStyle=g_}forma(0);x.fill()
  if(!pensa){x.strokeStyle='rgba(140,100,44,.55)';x.lineWidth=1;x.beginPath();x.roundRect(2.5,2.5,w-5,h-5,4);x.stroke()}
  x.fillStyle=pensa?'#4a4033':'#33220f';linhas.forEach((t,i)=>x.fillText(t,w/2,(h-linhas.length*15)/2+i*15+8))
  b={c,w,h,m,pensa};vozes.baloes.set(k,b);if(vozes.baloes.size>8)vozes.baloes.delete(vozes.baloes.keys().next().value);return b
}
// Lugar na tela: acima da cabeça, dentro da área livre. Devolve null se a pessoa saiu da vista.
function vozLugar(b,q,t){
  const [x0,y0,x1,y1]=vozLimites(t),px=(q.x-cams[0][0])*z+W/2,py=(q.y-q.alto-cams[0][1])*z+H/2
  if(px<x0+4||px>x1-4||py<y0+18||py>y1)return null
  const y=py-b.h-12,bate=x=>vozFixos.find(r=>x<r.right+4&&x+b.w>r.left-4&&y<r.bottom+4&&py>r.top-4)
  if(y<y0)return null
  let x=Math.max(x0,Math.min(x1-b.w,px-b.w/2));const r=bate(x)
  // Desvia para o lado livre. Se a ponta deixar de alcançar quem fala, ou houver outro botão no caminho, a pessoa não fala agora.
  if(r){x=r.left+r.right<W?r.right+6:r.left-b.w-6;if(x<x0||x+b.w>x1||px<x-14||px>x+b.w+14||bate(x))return null}
  return {x,y,px,py}
}
function vozPinta(b,l,alfa,sobe){
  const y=l.y+sobe;g.save();g.globalAlpha=alfa
  if(b.pensa)for(const [d,r] of [[2.5,2],[8,3.2]]){g.fillStyle='rgba(43,34,22,.5)';g.beginPath();g.arc(l.px+(d-3)*.5,l.py-d+sobe,r+1,0,7);g.fill();g.fillStyle='#faf6e8';g.beginPath();g.arc(l.px+(d-3)*.5,l.py-d+sobe,r,0,7);g.fill()}
  else{const q=Math.max(l.x+12,Math.min(l.x+b.w-12,l.px)),e=y+b.h;g.fillStyle='rgba(34,24,12,.92)';g.beginPath();g.moveTo(q-7,e);g.lineTo(l.px,l.py+1.5+sobe);g.lineTo(q+7,e);g.fill()}
  g.drawImage(b.c,l.x-b.m,y-b.m,b.w+b.m*2,b.h+b.m*2)
  if(!b.pensa){const q=Math.max(l.x+12,Math.min(l.x+b.w-12,l.px)),e=y+b.h;g.fillStyle='#e6cf9c';g.beginPath();g.moveTo(q-5,e-1);g.lineTo(l.px,l.py-1.2+sobe);g.lineTo(q+5,e-1);g.fill()}
  g.restore();vozes.stats.quadros++
}
// ---------- cenas ----------
const vozLeitura=t=>Math.min(6200,1500+t.length*52),vozLonge=(a,b)=>Math.hypot(a.x-b.x,2*(a.y-b.y))
function vozCenaNova(gente,falas,tipo,t){vozes.stats[tipo==='pensa'?'pensamentos':'cenas']++;return {gente:gente.map(q=>({...q,vista:t})),falas,tipo,i:0,desde:t}}
function vozContextoAgora(t){if(!vozes.ctx||t-vozes.ctxEm>4000){vozes.ctxEm=t;vozes.ctx=vozContexto(s,{chuva:typeof rainAmount==='function'&&rainAmount()>.15,noite:night(),hora:new Date(realTime()).getHours()})}return vozes.ctx}
// Escolhe na lista do quadro: par próximo e, se não houver, alguém pensando sozinho.
function vozEscolhe(t,rnd=Math.random){
  const livres=[...vozes.gente.values()].filter(q=>(vozes.calados.get(q.chave)||0)<t&&vozLugar({w:150,h:42},q,t)),ctx=vozContextoAgora(t),r=VOZ_RITMO[vozModo()]
  vozes.stats.gente=livres.length;if(!livres.length)return
  const quem=q=>({perfil:q.perfil,sexo:q.sexo,...vozIdentidade(vozSemente(q.chave),q.sexo)}),descansa=(q,ms)=>{vozes.calados.set(q.chave,t+ms);if(vozes.calados.size>120)for(const [k,v] of vozes.calados)if(v<t)vozes.calados.delete(k)}
  if(rnd()>r.pensa){
    const pares=[];for(let i=0;i<livres.length;i++)for(let j=i+1;j<livres.length;j++){const a=livres[i],b=livres[j];if(vozLonge(a,b)<VOZ_PERTO&&(a.grupo&&a.grupo===b.grupo||a.parado&&b.parado||a.parado!==b.parado&&vozLonge(a,b)<34))pares.push([a,b])}
    if(pares.length){
      const p=pares[Math.floor(rnd()*pares.length)];if(rnd()<.5)p.reverse();const c=vozConversa(quem(p[0]),quem(p[1]),ctx,rnd,vozes.mem)
      if(c){vozes.cena=vozCenaNova(p,c.falas,'fala',t);p.forEach(q=>descansa(q,45000));return}
    }
  }
  // Reservado pensa menos; por isso o sorteio passa pelo jeito de cada um.
  for(let n=0;n<4;n++){
    const q=livres[Math.floor(rnd()*livres.length)],e=quem(q);if(rnd()>e.conversa)continue
    const c=vozPensa(e.perfil,e.sexo,e.humor,ctx,rnd,vozes.mem);if(c){vozes.solo=vozCenaNova([q],[{quem:0,texto:c.texto}],'pensa',t);descansa(q,40000)}return
  }
}
// Uma fala por vez em cada cena. Quem saiu da tela, se afastou demais ou sumiu encerra a conversa.
function vozApresenta(c,t,ocupado){
  const f=c.falas[c.i],q=c.gente[f.quem],em=t-c.desde,dura=vozLeitura(f.texto),fim=()=>false
  if(t-q.vista>900||c.gente.length>1&&vozLonge(...c.gente)>VOZ_LONGE)return fim()
  if(em>dura){c.i++;c.desde=t+(c.i<c.falas.length?260:0);return c.i<c.falas.length}
  if(em<0)return true
  const b=vozBalao(f.texto,c.tipo),l=vozLugar(b,q,t);if(!l)return fim()
  if(ocupado&&l.x<ocupado.x+ocupado.w+8&&l.x+b.w+8>ocupado.x&&l.y<ocupado.y+ocupado.h+8&&l.y+b.h+8>ocupado.y)return fim()
  const e=low?1:Math.min(1,em/170,(dura-em)/200);vozPinta(b,l,Math.max(0,e),low?0:(1-e)*4);c.caixa={x:l.x,y:l.y,w:b.w,h:b.h};return true
}
// Fim do quadro da cidade, já em pontos da tela.
function vozesQuadro(t){
  if(vozes.coleta){vozes.coleta=false;if(vozPodeFalar())vozEscolhe(t);vozes.gente.clear()}
  if(!vozes.cena&&!vozes.solo&&t<vozes.proxima)return
  if(!vozPodeFalar()){if(vozes.cena||vozes.solo)vozCala();vozes.proxima=Math.max(vozes.proxima,t+2600);return}
  const a=performance.now()
  if(vozes.cena&&!vozApresenta(vozes.cena,t))vozes.cena=null
  if(vozes.solo&&!vozApresenta(vozes.solo,t,vozes.cena?.caixa))vozes.solo=null
  vozes.stats.ms+=performance.now()-a
  if(vozes.cena||vozes.solo){vozes.falou=true;return}
  if(vozes.falou){vozes.falou=false;const [de,ate]=VOZ_RITMO[vozModo()].pausa;vozes.proxima=t+(de+Math.random()*(ate-de))*(vozes.ctx?.cerco||vozes.ctx?.fogo?.55:1);return}
  // A lista de quem está à vista é montada no próximo quadro; sem ninguém livre, tenta de novo daqui a pouco.
  vozes.coleta=true;vozes.proxima=t+(low?4200:2300)
}
const vozAjuste=()=>'<div class="vz-ajuste"><div><b>Vozes da cidade</b><small>Falas e pensamentos dos moradores</small></div><div class="vz-modos" role="group" aria-label="Vozes da cidade">'+[['normal','Normal'],['poucas','Poucas'],['nao','Desligadas']].map(([m,n])=>'<button type="button" class="'+(vozModo()===m?'ativa':'')+'" aria-pressed="'+(vozModo()===m)+'" onclick="vozMuda(\''+m+'\')">'+n+'</button>').join('')+'</div></div>'

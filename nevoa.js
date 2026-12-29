// Névoa territorial: cobre as regiões da cidade que o castelo ainda não abriu (RULES.territorio). Só apresentação: quem recusa obra
// e mudança em terreno fechado é o motor (lotes.ts), no aparelho e no servidor.
// Três camadas presas ao cenário: o corpo da nuvem (pintura com luz própria, assets/cidade/nevoa.py) e dois véus que correm devagar em
// sentidos diferentes. Cada tela tem o tamanho do cenário e só é transformada com a câmera: arrastar e aproximar não repintam nada.
const NEVOA={corpo:.6,veu:.15,cena:.3,forca:.96,veus:.34,ritmo:1,intervalo:140}
const NEVOA_SELOS={2:[[-2.6,9.6,48],[8.1,-12.9,72]],3:[[-12.4,17.4,0],[8.2,13.4,0],[16.4,-9.6,0]]}
// Ajustes de desenvolvimento (admin-ui.js): nível simulado só na tela, transparência e velocidade. Nunca mudam a partida.
const nevoaTeste={nivel:0,forca:1,ritmo:1,limites:false}
let nevoa=null,nevoaCena=null;const nevoaVistas=new Set()
const nevoaNivel=()=>nevoaTeste.nivel||s?.levels?.[0]||1
// Fechada, ou aberta com a cena da expansão ainda por ver.
function nevoaFechada(r){
  if(r<2||!s?.layout)return false
  if(!regiaoAberta(r,nevoaNivel()))return true
  return !nevoaTeste.nivel&&!semIntro&&storyExpansao(s)>0&&!nevoaVistas.has(r)&&!(s.story.regioes||[]).includes(r)
}
const nevoaRegioes=()=>REGIOES.filter(r=>nevoaFechada(r.id)).map(r=>r.id)
function nevoaMontar(){
  const el=document.createElement('div');el.id='nevoa';el.setAttribute('aria-hidden','true')
  const tela=()=>{const c=document.createElement('canvas');el.appendChild(c);return c},corpo=tela(),cena=tela(),veu=tela(),selos=document.createElement('div');selos.className='nv-selos'
  document.querySelector('#scene').after(el,selos)
  nevoa={el,corpo,cena,veu,selos,mascara:document.createElement('canvas'),alfa:null,chave:'',luz:'',luzEm:-1e9,em:-1e9,area:null,pose:'',fase:0,marcas:[]}
}
function nevoaTela(c,[x,y,w,h],e){
  const a=Math.round(w*e),b=Math.round(h*e);if(c.width!==a||c.height!==b){c.width=a;c.height=b}
  c.style.width=w+'px';c.style.height=h+'px';c.style.transform='translate('+(x-CITY_X)+'px,'+(y-CITY_Y)+'px)'
  const q=c.getContext('2d');q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.globalCompositeOperation='source-over';q.clearRect(0,0,a,b);q.setTransform(e,0,0,e,-x*e,-y*e);return q
}
const nevoaPinta=(q,r,a=1)=>{const im=textures.get('nevoa_'+r),l=NEVOA_LUGAR[r];if(im?.naturalWidth){q.globalAlpha=a;q.drawImage(im,...l);q.globalAlpha=1}}
// Luz da hora sobre a névoa, na mesma cor que escurece a cidade.
function nevoaLuz(q){if(luzMundoCor==='transparent')return;q.save();q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-atop';q.fillStyle=luzMundoCor;q.fillRect(0,0,q.canvas.width,q.canvas.height);q.restore()}
function nevoaCorpo(lista){
  const n=nevoa,l=lista.map(r=>NEVOA_LUGAR[r]),x=Math.min(...l.map(a=>a[0])),y=Math.min(...l.map(a=>a[1])),area=[x,y,Math.max(...l.map(a=>a[0]+a[2]))-x,Math.max(...l.map(a=>a[1]+a[3]))-y]
  const q=nevoaTela(n.corpo,area,graphicMode==='eco'?.5:NEVOA.corpo);for(const r of lista)if(r!==nevoaCena?.id)nevoaPinta(q,r,NEVOA.forca*nevoaTeste.forca)
  nevoaLuz(q);n.area=area;n.luz=luzMundoCor;n.luzEm=performance.now()
}
function nevoaMascara(lista,sumindo=0){
  const q=nevoaTela(nevoa.mascara,nevoa.area,NEVOA.veu);for(const r of lista)nevoaPinta(q,r,r===nevoaCena?.id?1-sumindo:1)
}
// Dois véus repetíveis, em tamanhos e rumos diferentes, recortados pela máscara das regiões fechadas.
function nevoaVeu(t){
  const im=textures.get('nevoa_fio');if(!im?.naturalWidth)return
  const n=nevoa,q=nevoaTela(n.veu,n.area,NEVOA.veu),W1=n.veu.width,H1=n.veu.height,seg=t/1000*NEVOA.ritmo*nevoaTeste.ritmo
  n.fio||=q.createPattern(im,'repeat')
  for(const [e,vx,vy,a] of [[.35,1.4,.3,1],[.216,-.9,.21,.8]]){
    const p=512*e,ox=((seg*vx)%p+p)%p,oy=((seg*vy)%(p*.8)+p*.8)%(p*.8);q.setTransform(e,0,0,e*.8,ox-p,oy-p*.8);q.globalAlpha=a*NEVOA.veus*nevoaTeste.forca;q.fillStyle=n.fio;q.fillRect(0,0,W1/e+1024,H1/(e*.8)+1024)
  }
  q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.globalCompositeOperation='destination-in';q.drawImage(n.mascara,0,0);q.globalCompositeOperation='source-over';nevoaLuz(q)
}
// Qual região fechada cobre um ponto do mundo (0 se nenhuma): decide o toque e cala quem está lá dentro.
const nevoaAlfas=new Map()
function nevoaAlfa(r){
  if(nevoaAlfas.has(r))return nevoaAlfas.get(r)
  const im=textures.get('nevoa_'+r);if(!im?.naturalWidth)return null
  const [,,w,h]=NEVOA_LUGAR[r],c=document.createElement('canvas');c.width=Math.ceil(w/8);c.height=Math.ceil(h/8);const q=c.getContext('2d',{willReadFrequently:true});q.drawImage(im,0,0,c.width,c.height)
  const d=q.getImageData(0,0,c.width,c.height).data,a=new Uint8Array(c.width*c.height);for(let i=0;i<a.length;i++)a[i]=d[i*4+3];const v={w:c.width,h:c.height,a};nevoaAlfas.set(r,v);return v
}
function nevoaEm(x,y,minimo=96){
  for(const r of nevoaRegioes()){const m=nevoaAlfa(r),l=NEVOA_LUGAR[r];if(!m)continue;const i=Math.floor((x-l[0])/8),j=Math.floor((y-l[1])/8);if(i>=0&&j>=0&&i<m.w&&j<m.h&&m.a[j*m.w+i]>=minimo)return r}
  return 0
}
// O cadeado responde na área inteira dele, mesmo onde a nuvem é rala.
const nevoaSeloEm=(sx,sy)=>nevoa&&!nevoa.el.hidden&&!nevoaCena&&nevoa.marcas.find(m=>{if(m.fora)return false;const [x,y]=screen(...m.p);return Math.abs(sx-x)<30&&Math.abs(sy-y)<30&&nevoaFechada(m.r)})?.r||0
// Cadeado ornamental: escudo de ferro com filete de bronze, ramos e o castelo pedido na fita.
let nevoaSelosFeitos=0
function nevoaSelo(r){
  // Cores próprias em cada cópia: uma definição dentro de um selo escondido não pinta os outros.
  const n=REGIOES[r-1].castelo,k=++nevoaSelosFeitos
  return '<svg viewBox="0 0 96 84" aria-hidden="true"><defs><linearGradient id="nvb'+k+'" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f4d796"/><stop offset=".5" stop-color="#b98a45"/><stop offset="1" stop-color="#6d4a1c"/></linearGradient><linearGradient id="nvf'+k+'" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#4b4a4a"/><stop offset="1" stop-color="#1d1b1b"/></linearGradient></defs>'+
    '<g fill="none" stroke="url(#nvb'+k+')" stroke-width="2.2" stroke-linecap="round"><path d="M30 66C14 60 8 44 14 26M66 66C82 60 88 44 82 26"/><path d="M13 34c-6-1-8-6-7-10 5 1 8 5 7 10zM12 46c-6 1-10-3-11-7 6-1 10 2 11 7zM18 57c-5 3-10 1-13-2 5-3 10-2 13 2zM83 34c6-1 8-6 7-10-5 1-8 5-7 10zM84 46c6 1 10-3 11-7-6-1-10 2-11 7zM78 57c5 3 10 1 13-2-5-3-10-2-13 2z" fill="#a67c3b" stroke="#5f421a" stroke-width=".8"/></g>'+
    '<g class="nv-arco"><path d="M35 34V22a13 13 0 0 1 26 0v12" fill="none" stroke="#17130f" stroke-width="9"/><path d="M35 34V22a13 13 0 0 1 26 0v12" fill="none" stroke="#a9adab" stroke-width="6"/><path d="M34 32V22a14 14 0 0 1 11-13" fill="none" stroke="#e8ecea" stroke-width="1.6"/></g>'+
    '<path d="M25 32h46v20c0 11-10 18-23 23-13-5-23-12-23-23z" fill="url(#nvb'+k+')" stroke="#2a1b0a" stroke-width="1.6"/><path d="M29 36h38v16c0 8-8 14-19 18-11-4-19-10-19-18z" fill="url(#nvf'+k+')" stroke="#e2bf7c" stroke-width=".9"/>'+
    '<path d="M48 42a5 5 0 0 1 2.600 9.300L52.500 60h-9l1.900-8.700A5 5 0 0 1 48 42z" fill="#0b0908" stroke="#d9b16a" stroke-width="1.200"/><g fill="#f0d08c"><circle cx="33" cy="40" r="1.500"/><circle cx="63" cy="40" r="1.500"/></g></svg><b>Castelo '+n+'</b>'
}
function nevoaSelos(lista){
  const n=nevoa;n.selos.textContent='';n.marcas=[]
  for(const r of lista)for(const [u,v,h] of NEVOA_SELOS[r]){const el=document.createElement('div');el.className='nv-selo';el.dataset.regiao=r;el.innerHTML=nevoaSelo(r);n.selos.appendChild(el);n.marcas.push({el,r,p:parcelPoint(u,v,h)})}
}
// Um passo por quadro da cidade: acompanha a câmera, e só refaz o que mudou.
function nevoaQuadro(t,agil){
  const lista=nevoaRegioes(),pronta=lista.every(r=>textures.get('nevoa_'+r)?.naturalWidth)
  if(!lista.length&&!nevoaCena){if(nevoa&&!nevoa.el.hidden){nevoa.el.hidden=nevoa.selos.hidden=true;nevoa.chave='';for(const c of [nevoa.corpo,nevoa.veu,nevoa.cena,nevoa.mascara])c.width=c.height=0;cityKey=''}return}
  if(!pronta)return
  if(!nevoa)nevoaMontar()
  const n=nevoa,chave=[lista,nevoaCena?.id||0,nevoaTeste.forca,graphicMode==='eco'].join('|')
  if(chave!==n.chave){n.chave=chave;n.el.hidden=n.selos.hidden=false;nevoaCorpo(lista.length?lista:[nevoaCena.id]);nevoaMascara(lista);nevoaSelos(lista);n.veu.hidden=graphicMode==='eco';n.em=-1e9;n.pose='';cityKey=''}
  else if(!agil&&n.luz!==luzMundoCor&&t-n.luzEm>4000&&!nevoaCena)nevoaCorpo(lista)
  const pose='translate3d('+((CITY_X-cams[0][0])*z+W/2).toFixed(3)+'px,'+((CITY_Y-cams[0][1])*z+H/2).toFixed(3)+'px,0) scale('+z.toFixed(5)+')'
  if(pose!==n.pose){
    n.pose=pose;n.el.style.transform=pose;const e=Math.max(.86,Math.min(1.1,z*1.15))
    for(const m of n.marcas){const [x,y]=screen(...m.p),fora=x<-60||y<-60||x>W+60||y>H+60;if(m.fora!==fora){m.fora=fora;m.el.hidden=fora}if(!fora)m.el.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-50%) scale('+e.toFixed(3)+')'}
  }
  const calmo=low||fxReduzido()||graphicMode==='eco'
  if(nevoaCena)nevoaDissipa(t,lista)
  else if(n.em<0||!agil&&!calmo&&t-n.em>=NEVOA.intervalo){n.em=t;nevoaVeu(t)}
}
// ---------- dissipação ----------
// A nuvem se abre a partir da escadaria: rasga, sobe e se espalha em três folhas até sumir.
const suaviza=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
function nevoaDissipa(t,lista){
  const c=nevoaCena,p=c.ini?Math.min(1,(performance.now()-c.ini)/c.dur):0,l=NEVOA_LUGAR[c.id],n=nevoa,q=nevoaTela(n.cena,l,NEVOA.cena),im=textures.get('nevoa_'+c.id),[ox,oy]=c.origem
  const folha=(a,dx,dy,k)=>{if(a<.01)return;q.globalAlpha=Math.min(1,a);const w=l[2]*k,h=l[3]*k;q.drawImage(im,l[0]+dx-(w-l[2])*.5,l[1]+dy-(h-l[3])*.6,w,h)}
  const corre=p*p*(3-2*p),onda=Math.sin(Math.PI*Math.min(1,p*1.08))
  folha(NEVOA.forca*nevoaTeste.forca*(1-suaviza(.05,.72,p)),0,-40*corre,1+.05*corre)
  folha(.55*onda,-330*corre,-30*corre,1+.16*corre);folha(.55*onda,330*corre,20*corre,1+.20*corre);folha(.40*onda,30*corre,-190*corre,1+.30*corre)
  // Rasgo: clareiras que crescem da origem para fora, com bordas macias.
  q.globalCompositeOperation='destination-out';q.globalAlpha=1
  for(const [dx,dy,k,at] of c.furos){const f=suaviza(at,.96,p);if(f<=0)continue;const r=f*c.raio*k,g2=q.createRadialGradient(ox+dx,oy+dy,r*.35,ox+dx,oy+dy,r+1);g2.addColorStop(0,'rgba(0,0,0,'+Math.min(1,f*1.7).toFixed(3)+')');g2.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g2;q.fillRect(...l)}
  q.globalCompositeOperation='source-over';nevoaLuz(q)
  if(!n.area)return
  nevoaMascara([...new Set([...lista,c.id])],suaviza(0,.5,p));nevoaVeu(t)
  if(p>=1){nevoaCena=null;n.cena.width=n.cena.height=0;n.chave=''}
}
function nevoaAbre(id,ms){
  const [u,v,h]=id===2?[-6.2,7.2,48]:[6.5,-.25,0];nevoaVistas.add(id)
  const q=(n=>()=>(n=(n*16807)%2147483647)/2147483647)(id*7919)
  nevoaCena={id,ini:performance.now(),dur:ms,origem:parcelPoint(u,v,h),raio:1500,furos:[[0,0,1,.10],...Array.from({length:8},(_,k)=>[(q()-.5)*1500,(q()-.5)*700,.22+.2*q(),.16+.4*q()])]}
  for(const m of nevoa?.marcas||[])if(m.r===id)m.el.classList.add('abre')
}
// ---------- cena da expansão ----------
// Uma vez por região: a conquista fica gravada na partida (`story.regioes`), então vale em qualquer aparelho. Pode ser pulada.
let expansao=null
const expansaoLivre=()=>s&&s.story&&!world&&!panel&&!placement&&!ring&&!semIntro&&!window.introAtiva&&!document.hidden&&artReady&&sceneFrames>20&&!document.querySelector('#loading,.sobretela,#registro,#cerimonia')
async function expansaoGrava(id){if(storyExpansao(s)===id&&!expansaoGrava.em){expansaoGrava.em=true;try{await cmd('story',{op:'expansao',n:id})}finally{expansaoGrava.em=false}}}
function expansaoTick(){
  if(cenaParada)return
  if(expansao||nevoaTeste.nivel||!expansaoLivre())return
  const id=storyExpansao(s);if(!id)return
  // Já assistida nesta abertura do jogo e ainda sem recibo (queda de conexão): só repete a gravação.
  if(nevoaVistas.has(id))return expansaoGrava(id)
  if(!textures.get('nevoa_'+id)?.naturalWidth)return
  expansaoCena(id)
}
function expansaoCena(id,ensaio=false){
  const r=REGIOES[id-1],f=STORY.expansoes[id],calmo=low||fxReduzido(),lotes=CITY_LOTS.filter(l=>l.regiao===id),el=document.createElement('div')
  if(ensaio)nevoaVistas.delete(id)
  if(typeof guiaRemover==='function')guiaRemover()
  el.id='expansao';el.className='sobretela';el.setAttribute('role','dialog');el.setAttribute('aria-label','Território liberado: '+r.nome)
  el.innerHTML='<button type="button" class="ex-pular">Pular</button><div class="ex-titulo"><small>Território liberado</small><h2>'+esc(f.titulo)+'</h2><span>'+lotes.length+' terrenos novos</span></div>'+
    '<section class="ex-fala"><div class="aj-fala">'+aldricImg(f.rosto)+'<div><b>'+esc(STORY.conselheiro.nome)+'</b><p>'+esc(tratar(s,f.texto))+'</p></div></div><button type="button" class="go">Continuar</button></section>'
  const c=expansao={id,el,ensaio,marcas:[],brilho:0},depois=(ms,fn)=>c.marcas.push(setTimeout(()=>expansao===c&&fn(),calmo?Math.min(ms,ms*.25):ms))
  document.body.classList.add('cinema');document.body.appendChild(el)
  el.querySelector('.ex-pular').onclick=el.querySelector('.go').onclick=el.aoVoltar=()=>expansaoFim(c)
  const meio=id===2?[-40,130]:[0,330],k=townBaseScale();glideTo(meio[0],meio[1],Math.max(cityFitZoom(),Math.min(1,W/1500/k)),1500)
  depois(700,()=>tocar('expansao'));depois(1500,()=>{nevoaAbre(id,calmo?900:4600);el.classList.add('abre')})
  depois(3900,()=>{c.brilho=performance.now()});depois(4300,()=>el.classList.add('fala'))
}
async function expansaoFim(c){
  if(expansao!==c)return
  c.marcas.forEach(clearTimeout);expansao=null;document.body.classList.remove('cinema');c.el.remove()
  if(!nevoaVistas.has(c.id)||c.ensaio){nevoaVistas.add(c.id);if(!nevoaCena)nevoaAbre(c.id,500)}
  // Quem pula no meio vê o resto da névoa sair depressa, sem corte.
  if(nevoaCena?.id===c.id&&nevoaCena.dur>900){const p=(performance.now()-nevoaCena.ini)/nevoaCena.dur;nevoaCena.dur=900;nevoaCena.ini=performance.now()-p*900}
  if(!c.ensaio)await expansaoGrava(c.id)
  const livre=CITY_LOTS.find(l=>l.regiao===c.id&&lotOwner(s,l.id)<0);if(livre){const [x,y]=lotCenter(livre.id);glideTo(x,y,Math.max(cityFitZoom(),.95),900)}
  if(typeof storyTick==='function')storyTick()
}
// Os terrenos novos acendem um a um, a partir da escadaria.
function expansaoBrilho(){
  if(!expansao?.brilho)return
  const [ox,oy]=nevoaCena?.origem||parcelPoint(-6,7,48),t=performance.now()-expansao.brilho
  for(const l of CITY_LOTS){if(l.regiao!==expansao.id)continue;const [x,y]=lotCenter(l.id),f=(t-Math.hypot(x-ox,y-oy)*1.1)/1500;if(f<=0||f>=1.6)continue
    const a=f<.25?f*4:Math.max(0,1-(f-.25)/1.35);traceShape(lotShape(l.id,1+.05*Math.min(1,f)));g.fillStyle='rgba(255,224,150,'+(.26*a).toFixed(3)+')';g.fill();g.lineWidth=3/Math.max(.5,z);g.strokeStyle='rgba(255,226,154,'+(.9*a).toFixed(3)+')';g.stroke()}
}
// ---------- toque na névoa ----------
// O que falta para a região abrir: vem das mesmas exigências do castelo, com caminho direto para a próxima obra.
function regiaoUI(id){
  tocar('toque')
  // Conhecer a névoa é um passo do tutorial: tocar nela já cumpre.
  if(storySituacao(s)?.passo==='recinto')storyVisto()
  show(()=>{
    const r=REGIOES[id-1],n=s.levels[0],conta=u=>CITY_LOTS.filter(l=>l.regiao===id&&l.uso===u).length,p=conta('principal'),f=conta('produtivo'),x=nextInvestment(s,0)
    const obra=x?x.i?names[x.i]+' · nível '+(s.levels[x.i]+1):'Castelo · nível '+(n+1):''
    return [r.nome,'<div class="rg-topo"><span class="rg-selo">'+nevoaSelo(id).replace(/<b>.*<\/b>/,'')+'</span><div><b>Abre no castelo '+r.castelo+'</b><span class="rg-barra" role="progressbar" aria-valuemin="1" aria-valuemax="'+r.castelo+'" aria-valuenow="'+Math.min(n,r.castelo)+'"><i style="transform:scaleX('+Math.min(1,n/r.castelo).toFixed(3)+')"></i></span><small>Seu castelo está no nível '+n+'</small></div></div>'+
      '<div class="aj-fala">'+aldricImg('neutra')+'<div><p>'+esc(tratar(s,id===2?'A névoa ainda sobe até o degrau, {meu senhor|minha senhora}. Um castelo mais alto a empurra de volta.':'Os lagos ainda somem na névoa. Quando o castelo dominar o vale inteiro, ela não terá onde se esconder.'))+'</p></div></div>'+
      '<div class="rg-conta">'+(p?'<span><b>'+p+'</b> terrenos principais</span>':'')+'<span><b>'+f+'</b> terrenos de produção e tendas</span></div>'+
      (n<r.castelo&&obra?'<p class="rg-prox"><small>Próxima obra no caminho</small><b>'+esc(obra)+'</b></p>'+btn('Ver esta obra','buildingUI('+x.i+')','go'):'')+btn('Névoa e território','ajudaUI(\'territorio\')')]
  },true,'regiaoUI')
}
setInterval(expansaoTick,700)

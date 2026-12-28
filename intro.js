// Abertura: tela de carregamento com andamento real, entrada na cidade narrada por Sir Aldric, História da Coroa (opcional)
// e som de ambiência.
// Só apresentação. `?sem-intro` no endereço abre direto na cidade (usado pelos testes de navegador).
const semIntro = /sem-intro/.test(location.search+location.hash) || !!window.COROAS_SEM_INTRO
window.introAtiva = false

// ---------- som ----------
// Ambiência original sintetizada: vento e sinos nos efeitos; bordão e harpa na música. Volume zero é silêncio.
let introSom = null
function introContexto(){
  if(!ac){try{ac=new AudioContext()}catch{return null}}
  if(ac.state==='suspended')ac.resume().catch(()=>{})
  return ac
}
function introSomLigar(){
  if(introSom||!introContexto())return
  const fx=audioVolume('amb'),mus=audioVolume('music'),fontes=[],saida=ac.createGain()
  saida.gain.setValueAtTime(.0001,ac.currentTime);saida.gain.exponentialRampToValueAtTime(1,ac.currentTime+1.6);saida.connect(ac.destination)
  if(fx){
    const n=ac.sampleRate*3,buf=ac.createBuffer(1,n,ac.sampleRate),d=buf.getChannelData(0);let v=0,semente=7
    // Ruído próprio (gerador congruente): a tela não depende de sorteio do sistema.
    for(let i=0;i<n;i++){semente=(semente*48271)%2147483647;v=v*.985+(semente/2147483647-.5)*.09;d[i]=v*Math.sin(Math.PI*i/n)}
    for(const [atraso,freq] of [[0,420],[1.5,260]]){const o=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();o.buffer=buf;o.loop=true;f.type='lowpass';f.frequency.value=freq;g.gain.value=.5*fx;o.connect(f).connect(g).connect(saida);o.start(ac.currentTime,atraso);fontes.push(o)}
  }
  let relogio=0
  if(mus){
    for(const [freq,vol] of [[73.4,.07],[110,.045],[146.8,.02]]){const o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';o.frequency.value=freq*1.003;f.type='lowpass';f.frequency.value=340;g.gain.value=vol*mus;o.connect(f).connect(g).connect(saida);o.start();fontes.push(o)}
    // Frase em ré dórico, como um alaúde distante.
    const frase=[293.7,349.2,440,392,349.2,329.6,293.7,0,440,493.9,523.3,440,392,440,293.7,0];let k=0
    const nota=()=>{const freq=frase[k++%frase.length];if(!freq||document.hidden)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=freq;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.001,.13*mus),t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+1.7);o.connect(g).connect(saida);o.start(t);o.stop(t+1.8)}
    nota();relogio=setInterval(nota,640)
  }
  introSom={saida,fontes,relogio}
}
function introSomDesligar(){
  if(!introSom)return
  const {saida,fontes,relogio}=introSom;introSom=null;clearInterval(relogio)
  saida.gain.cancelScheduledValues(ac.currentTime);saida.gain.setValueAtTime(Math.max(.0001,saida.gain.value),ac.currentTime);saida.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.8)
  setTimeout(()=>{for(const o of fontes)try{o.stop()}catch{}saida.disconnect()},900)
}
// Passagem de cena: sopro grave e um sino.
function introToque(){tocar('pagina')}

// ---------- carregamento ----------
const LOAD_DICAS=['Recolha a produção antes de o armazém encher.','O castelo libera novos lotes a cada nível que sobe.','Cidades abaixo do Castelo 8 que não atacam ficam protegidas.','Aceleradores encurtam obras, pesquisas e treinamentos.','Feridos voltam às fileiras depois de tratados no hospital.','A muralha protege o vale: melhore-a junto com o castelo.']
const LOAD_ARTE=['loading_1','loading_2','loading_3']
const carga={el:document.querySelector('#loading'),inicio:performance.now(),pct:0,timer:0,dica:0}
function introArte(id){return typeof NARRATIVE_ART!=='undefined'?NARRATIVE_ART[id]:''}
function introCargaPasso(){
  const el=carga.el
  if(!el.isConnected)return introCargaFim()
  // Com a entrada aberta a partida espera a pessoa; o tempo de carga só conta depois.
  if(document.querySelector('#entrada'))carga.inicio=performance.now()
  const partida=!!s,quadro=sceneFrames>0||world===1,tempo=performance.now()-carga.inicio
  const alvo=Math.round(25+55*(artTotal?artDone/artTotal:0)+(artReady?5:0)+(partida?8:0)+(artReady&&partida&&quadro?7:0))
  if(alvo>carga.pct){carga.pct=alvo;el.querySelector('.ld-barra i').style.transform='scaleX('+alvo/100+')';el.querySelector('.ld-pct').textContent=alvo+'%'}
  el.querySelector('.ld-msg').textContent=!artReady?(artDone<artTotal*.5?'Erguendo as muralhas do reino…':'Hasteando os estandartes…'):!partida?typeof onlineAtivo!=='undefined'&&onlineAtivo?'Sincronizando o progresso…':'Abrindo os registros do reino…':'Acendendo as tochas…'
  if(tempo>2500){const d=el.querySelector('.ld-dica'),i=Math.floor((tempo-2500)/4500)%LOAD_DICAS.length;if(d.textContent!==LOAD_DICAS[i])d.textContent=LOAD_DICAS[i]}
  if(artReady&&partida&&(quadro||document.hidden))return introCargaFim(true)
  // A gravação falhou: o menu de recuperação precisa aparecer por cima.
  if(!partida&&panel)return introCargaFim()
  if(artFailed||tempo>25000)introCargaFalha(artFailed)
}
function introCargaFalha(definitiva){
  const a=carga.el.querySelector('.ld-acoes')
  if(a.firstChild)return
  carga.el.querySelector('.ld-dica').textContent=definitiva?'A arte do jogo não pôde ser aberta. Sua partida continua guardada.':'Está demorando mais que o normal. Sua partida continua guardada.'
  a.innerHTML='<button type="button" class="go" onclick="jogoReabrir()">Tentar novamente</button><button type="button" data-continuar>Continuar assim mesmo</button>'
  a.querySelector('[data-continuar]').onclick=()=>{artReady=true;introCargaFim()}
}
function introCargaFim(pronto){
  if(!carga.timer)return
  clearInterval(carga.timer);carga.timer=0
  const el=carga.el
  if(semIntro||!el.isConnected){el.remove();return}
  if(pronto){el.querySelector('.ld-barra i').style.transform='scaleX(1)';el.querySelector('.ld-pct').textContent='100%'}
  // Primeira abertura: criação do governante e, em seguida, a entrada na cidade. Quem fechou o jogo entre as duas
  // retoma na entrada.
  const criar=pronto&&registroPreciso(),entrar=pronto&&!criar&&!!s.story&&!s.story.prologo&&s.story.tutorial==='ativo'&&s.perfil?.registrado
  if(criar)registroAbrir()
  else if(entrar)introCinema()
  el.classList.add('saindo')
  setTimeout(()=>{el.remove();if(!criar&&!entrar)storyTick()},450)
}
if(carga.el){
  const arte=introArte(LOAD_ARTE[Math.floor(performance.timeOrigin/1000)%LOAD_ARTE.length])
  // Quem abre pela primeira vez verá o prólogo logo depois: a mesma pintura da splash evita a troca brusca.
  if(arte&&!semIntro){const img=new Image();img.src=arte;img.decode().then(()=>{if(!carga.el.isConnected)return;const d=document.createElement('div');d.className='ld-arte nova';d.style.backgroundImage='url("'+arte+'")';carga.el.querySelector('.ld-arte').after(d)}).catch(()=>{})}
  carga.timer=setInterval(introCargaPasso,50);introCargaPasso()
}

// ---------- História da Coroa: quatro pinturas, abertas pelo Livro do reinado ----------
let prologo=null
const introParado=()=>low||localStorage.fxr==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches
function introAbrir(){
  if(prologo||typeof STORY==='undefined')return
  closeAll();if(typeof closeRing==='function')closeRing();if(world)switchMap(0)
  window.introAtiva=true;document.body.classList.add('cinema')
  const el=document.createElement('div');el.id='prologo';el.className=introParado()?'parado':''
  el.setAttribute('role','dialog');el.setAttribute('aria-label','História da Coroa')
  let po=''
  for(let i=0;i<22;i++)po+='<i style="left:'+(i*47%101)+'%;animation-delay:-'+(i*1.37%9).toFixed(2)+'s;animation-duration:'+(7+i%5*1.3)+'s;--s:'+(2+i%3)+'px"></i>'
  el.innerHTML='<div class="pl-cenas"></div><div class="pl-nevoa a"></div><div class="pl-nevoa b"></div><div class="pl-po">'+po+'</div>'+
    '<div class="pl-texto" aria-live="polite"><div class="pl-contas">'+STORY.prologo.map(()=>'<i></i>').join('')+'</div><h2></h2><p></p><div class="pl-acoes"><button type="button" class="pl-pular">Fechar</button><button type="button" class="pl-avancar go">Avançar</button></div></div>'
  document.body.appendChild(el)
  prologo={el,i:-1}
  el.querySelector('.pl-pular').onclick=introFimPrologo
  el.querySelector('.pl-avancar').onclick=()=>introCena(prologo.i+1)
  el.addEventListener('pointerdown',introSomLigar,{passive:true})
  introSomLigar();introCena(0)
}
function introCena(i){
  if(!prologo)return
  if(i>=STORY.prologo.length)return introFimPrologo()
  prologo.i=i
  prologo.el.dataset.cena=i
  const {el}=prologo,c=STORY.prologo[i],cenas=el.querySelector('.pl-cenas'),img=new Image()
  img.alt='';img.draggable=false;img.className='pl-img v'+(i%4);img.src=introArte(c.arte)||(c.arte==='cidade_ruina'?textures.get('cidade_e0_geral'):textures.get('cidade_geral'))?.src||''
  const mostrar=()=>{
    if(!prologo||prologo.i!==i)return
    cenas.appendChild(img);const velhas=[...cenas.children].slice(0,-1)
    setTimeout(()=>{for(const v of velhas){v.src='';v.remove()}},900)
  }
  img.decode().then(mostrar,mostrar)
  el.querySelector('h2').textContent=c.titulo;el.querySelector('.pl-texto p').textContent=c.texto
  el.querySelectorAll('.pl-contas i').forEach((d,k)=>d.className=k<=i?'on':'')
  el.querySelector('.pl-avancar').textContent=i===STORY.prologo.length-1?'Voltar ao reino':'Avançar'
  const t=el.querySelector('.pl-texto');if(!introParado())for(const n of [t.querySelector('h2'),t.querySelector('p')])n.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],{duration:600,easing:'ease-out'})
  if(i)introToque()
}
function introFimPrologo(){
  if(!prologo)return
  const {el}=prologo;prologo=null;introEncerrar()
  el.classList.add('saindo');setTimeout(()=>{el.querySelectorAll('img').forEach(i=>i.src='');el.remove()},650)
}

// ---------- entrada na cidade: poucos segundos, sobre o cenário real ----------
let cinema=null
const CINEMA_FALA_MS=3900
function introEnquadre([x,y,zoom]){
  const antes=cams[0];cams[0]=[x,y,zoom];clampTownCamera();const r=cams[0].slice();cams[0]=antes;return r
}
function introCinema(){
  if(cinema)return
  closeAll();if(world)switchMap(0)
  stopCamera();window.introAtiva=true;document.body.classList.add('cinema')
  const castelo=buildingPosition(s,0),portao=cityGatePoint(),fit=cityFitZoom()
  const planos={vale:[[0,-60,fit],[-60,60,Math.max(fit,.62)]],muro:[[portao[0]-150,portao[1]-120,.86],[portao[0]-20,portao[1]-60,1.02]],castelo:[[castelo[0]-60,castelo[1]-20,1.02],[castelo[0],castelo[1]-70,1.3]]}
  const el=document.createElement('div');el.id='cinema';el.setAttribute('role','dialog');el.setAttribute('aria-label','Entrada no reino')
  el.innerHTML='<div class="cn-faixa topo"></div><div class="cn-titulo" hidden>'+brasaoImg(s.perfil?.brasao||BRASAO_PADRAO,'',200)+'<b>'+esc(reinoNome(s))+'</b><small>'+esc(perfilNome(s))+'</small></div><div class="cn-faixa base"><span class="cn-rosto"></span><div class="cn-fala" aria-live="polite"><b>'+esc(STORY.conselheiro.nome)+'</b><p></p><span class="cn-contas">'+STORY.abertura.map(()=>'<i></i>').join('')+'</span></div><button type="button" class="cn-pular">Pular</button></div>'
  document.body.appendChild(el)
  cinema={el,planos,fala:-1,inicio:0,raf:0,parado:introParado()}
  el.querySelector('.cn-pular').onclick=e=>{e.stopPropagation();medir('introducao_pulada');introCinemaFim()}
  // Tocar na cena passa para a fala seguinte.
  el.onclick=()=>cinema&&cinemaFala(cinema.fala+1)
  introSomLigar();cinemaFala(0)
  cinema.raf=requestAnimationFrame(cinemaQuadro)
}
function cinemaFala(i){
  if(!cinema)return
  if(i>=STORY.abertura.length)return introCinemaFim()
  const f=STORY.abertura[i],{el}=cinema,p=el.querySelector('.cn-fala p');cinema.fala=i;cinema.inicio=performance.now()
  p.textContent=tratar(s,f.texto);el.querySelector('.cn-rosto').innerHTML=aldricImg(f.rosto)
  el.querySelectorAll('.cn-contas i').forEach((d,k)=>d.className=k<=i?'on':'')
  el.querySelector('.cn-titulo').hidden=f.plano!=='castelo'
  if(!cinema.parado)p.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'})
  if(i)introToque()
}
function cinemaQuadro(agora){
  if(!cinema)return
  const [a,b]=cinema.planos[STORY.abertura[cinema.fala].plano],f=Math.max(0,Math.min(1,(agora-cinema.inicio)/CINEMA_FALA_MS)),e=cinema.parado?1:f*f*(3-2*f)
  cams[0]=introEnquadre([a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e,a[2]*Math.pow(b[2]/a[2],e)])
  if(f>=1)cinemaFala(cinema.fala+1)
  if(cinema)cinema.raf=requestAnimationFrame(cinemaQuadro)
}
async function introCinemaFim(){
  if(!cinema)return
  introEncerrar()
  if(s.story&&!s.story.prologo)await cmd('story',{op:'prologo'})
}
function introEncerrar(){
  if(cinema){cancelAnimationFrame(cinema.raf);cinema.el.remove();cinema=null}
  if(s){cams[0]=townHome();saveCam()}
  introSomDesligar()
  window.introAtiva=false;document.body.classList.remove('cinema')
  storyTick()
}
// Voltar do Android: fecha primeiro o que está por cima.
const introVoltar=window.backGame
window.backGame=()=>{
  if(perguntaAberta){perguntaAberta.fechar(false);return true}
  if(prologo){introFimPrologo();return true}
  if(cinema){introCinemaFim();return true}
  if(registro){if(!registro.etapa)return false;registroVoltar();return true}
  const tela=[...document.querySelectorAll('.sobretela')].at(-1)
  if(tela){if(tela.aoVoltar)tela.aoVoltar();else tela.remove();return true}
  return introVoltar()
}

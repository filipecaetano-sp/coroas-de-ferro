// Sons do jogo: gravações livres e toques próprios (assets/sons; autores e licenças em SONS_CREDITOS), misturados pelo Web Audio.
// Nada toca antes do primeiro toque na tela, regra do navegador e do Android. Só apresentação: nenhuma regra depende daqui.
// Volumes guardados no aparelho: fx (efeitos), amb (ambiente), music (música) e mudo (silencia tudo sem perder os níveis).
const SOM_VOLUMES={fx:.6,amb:.45,music:0},SOM_VOZES=6
// min: intervalo entre dois iguais (ms) · toque: peso entre fanfarras, que nunca se sobrepõem · quieto: só se nada soou há pouco
const SOM_REGRAS={toque:{min:45,quieto:true},fechar:{min:200,quieto:true},abrir:{min:200},combate:{min:1500},alerta:{min:6000,toque:4},evolucao:{min:1500,toque:3},vitoria:{min:1500,toque:3},derrota:{min:1500,toque:3},
  berrante:{min:20000,toque:3},uivo:{min:2500},rugido:{min:1800},pedra:{min:2500},flechas:{min:500},golpe:{min:260},pancada:{min:500},tombo:{min:900},
  pronta:{min:900,toque:2},nivel:{min:1200,toque:2},tropa:{min:900,toque:2},premio:{min:400,toque:1},marcha:{min:900,toque:1}}
// Som de cada ordem aceita. Ordem sem linha aqui usa 'confirma'; null é silêncio (registros internos e o que já tem som próprio).
const SOM_ORDEM={agenda:'obra',agendaCancelar:'pagina',troca:'receber',collect:'receber',collectUnit:'receber',build:'obra',relocate:'soltar',caca:'premio',demolish:'obra',train:'treino',march:'marcha',recall:'marcha',rallyStart:'marcha',rallyJoin:'marcha',research:'pagina',tech:'pagina',
  claimDaily:'premio',claimWeekly:'premio',claimLord:'premio',dailyItem:'premio',reward:'premio',goal:'premio',story:null,perfil:null,post:null,fav:null,finish:null,vip:null}
const volumeSalvo=k=>{const n=Number(localStorage[k]??SOM_VOLUMES[k]);return Number.isFinite(n)?Math.max(0,Math.min(1,n)):SOM_VOLUMES[k]}
function audioVolume(key){return localStorage.mudo==='1'?0:volumeSalvo(key)}
const somBuffers=new Map(),somUltimo={};let somVozes=0,somAgora=-1e9,somFanfarra={peso:0,ate:0}
function somLer(id){
  let p=somBuffers.get(id);if(p||!SONS_DADOS[id])return p
  p=ac.decodeAudioData(decodeTextureBytes(SONS_DADOS[id]).buffer).catch(()=>null);somBuffers.set(id,p);return p
}
// Toca um efeito. Não bloqueia nem falha: sem áudio disponível, simplesmente não soa.
function tocar(id,{vol=1,canal='fx',atraso=0}={}){
  const v=ac&&!document.hidden?audioVolume(canal)*vol:0;if(!v||!SONS_DADOS[id])return false
  const r=SOM_REGRAS[id]||{},t=performance.now()
  if(t-(somUltimo[id]??-1e9)<(r.min??70)||r.quieto&&t-somAgora<160||somVozes>=SOM_VOZES&&(r.toque||0)<3)return false
  if(r.toque){if(t+atraso<somFanfarra.ate&&somFanfarra.peso>=r.toque)return false;somFanfarra={peso:r.toque,ate:t+atraso+1300}}
  somUltimo[id]=t;if(id!=='toque')somAgora=t
  somLer(id)?.then(buf=>{
    if(!buf||ac.state!=='running')return
    const o=ac.createBufferSource(),g=ac.createGain();o.buffer=buf
    // Pequena variação de altura nos sons repetidos, para não soarem como máquina.
    if(!r.toque)o.playbackRate.value=1+.05*Math.sin(t*.37)
    g.gain.value=v;o.connect(g).connect(ac.destination);somVozes++;o.onended=()=>{somVozes--;o.disconnect();g.disconnect()};o.start(ac.currentTime+atraso/1000)
  })
  return true
}
// ---------- ambiente ----------
const SOM_LACOS={vento:null,agua:null,fogo:null,chuva:null,aves:null,feira:null};let canteiroEm=0
function ambienteAlvo(){
  if(!s||window.introAtiva||document.hidden||document.querySelector('#loading'))return {vento:0,agua:0,fogo:0,chuva:0,aves:0,feira:0}
  const baixo=panel?.45:1,chuva=rainAmount(),dia=1-Math.min(1,phaseLight()*1.4)
  if(world)return {vento:baixo,agua:.25*baixo,fogo:0,chuva:chuva*.9*baixo,aves:.35*dia*(1-chuva)*baixo,feira:0}
  // Água e fogo dependem de onde a câmera está e de quão perto.
  const perto=(x,y,r)=>Math.max(0,1-Math.hypot(cams[0][0]-x,cams[0][1]-y)/r)*Math.min(1,.35+z*.6),f=ETAPAS_CIDADE[cityStage()].fogueira
  return {vento:.8*baixo,agua:(.18+.82*Math.max(perto(560,-560,900),perto(120,280,700)))*baixo,fogo:(f?perto(...parcelPoint(f[0],f[1],f[2]),620):.10*Math.min(1,z))*baixo,
    // Aves calam com a chuva e à noite; a feira só existe depois que o povo volta, e se ouve de perto.
    chuva:chuva*baixo,aves:.75*dia*(1-chuva)*baixo,feira:cityStage()<2?0:perto(...parcelPoint(0,6,0),760)*.8*(.35+.65*dia)*(1-chuva*.6)*baixo}
}
function ambienteTick(){
  if(!ac||ac.state!=='running')return
  const alvo=ambienteAlvo(),v=audioVolume('amb')
  for(const id in SOM_LACOS){
    const q=alvo[id]*v,l=SOM_LACOS[id]
    if(!l){
      if(q>.01){SOM_LACOS[id]={g:null};somLer(id)?.then(buf=>{
        if(!buf)return
        const o=ac.createBufferSource(),g=ac.createGain();o.buffer=buf;o.loop=true;o.loopStart=.05;o.loopEnd=buf.duration-.05;g.gain.value=0;o.connect(g).connect(ac.destination);o.start();SOM_LACOS[id]={o,g}})}
      continue
    }
    if(!l.g)continue
    l.g.gain.setTargetAtTime(q,ac.currentTime,.6)
    // Laço mudo por mais de um minuto sai da memória; volta a ser lido quando fizer falta.
    if(q>.004)l.mudoDesde=0
    else if(!l.mudoDesde)l.mudoDesde=performance.now()
    else if(performance.now()-l.mudoDesde>60000){l.o.stop();l.o.disconnect();l.g.disconnect();SOM_LACOS[id]=null;somBuffers.delete(id)}
  }
  // Canteiro ao longe enquanto há obra e a cidade está à vista.
  const t=performance.now()
  if(!world&&!panel&&v&&t>canteiroEm&&s?.jobs.some(j=>j.kind==='build'&&j.start<=s.t&&j.end>s.t)&&!window.introAtiva){if(canteiroEm)tocar('canteiro',{canal:'amb'});canteiroEm=t+9000+3500*(1+Math.sin(t))}
}
setInterval(ambienteTick,700)
document.addEventListener('visibilitychange',()=>{if(!ac)return;if(document.hidden)ac.suspend().catch(()=>{});else ac.resume().catch(()=>{})})
document.addEventListener('click',e=>{if(e.target.closest?.('button,summary,select,[role=button]'))tocar('toque')},{passive:true})
// ---------- acontecimentos ----------
function somOrdem(tipo,payload){
  const id=tipo in SOM_ORDEM?SOM_ORDEM[tipo]:'confirma';if(id)tocar(id,{vol:payload?.action==='scout'?.5:1})
}
function somCarta(m){
  // Caçada: quem está olhando a luta ouve golpe a golpe (cenaSom); de fora, basta o desfecho.
  if(m.battle&&m.alvo){const venci=m.battle.win,vendo=cacaVista(m);if(!vendo)tocar('golpe');tocar(venci?'vitoria':cacaEspecie(m.alvo.e).encontro?'marcha':'derrota',{atraso:vendo?CACA.combateMs-1300:900})}
  else if(m.battle){const venci=m.defending?!m.battle.win:m.battle.win;tocar('combate');tocar(venci?'vitoria':'derrota',{atraso:1500})}
  else if(m.action==='gather'&&m.loot&&sum(m.loot))tocar('receber')
  else tocar('pagina')
}
// ---------- ajustes e créditos ----------
function somAjustes(){
  const linha=(k,nome,nota)=>'<div class="row som-linha"><label for="som_'+k+'">'+nome+'<small>'+nota+'</small></label><input id="som_'+k+'" aria-label="Volume: '+nome+'" type="range" min="0" max="1" step=".05" value="'+volumeSalvo(k)+'" oninput="somVolume(\''+k+'\',this.value)" onchange="somProva(\''+k+'\')"></div>'
  return linha('fx','Efeitos','Obras, tropas, combate e botões')+linha('amb','Ambiente','Vento, água, chuva, aves e feira')+linha('music','Música','Melodia da cidade')+
    chave('Silenciar tudo','Guarda os volumes escolhidos',localStorage.mudo==='1',"localStorage.mudo=+(localStorage.mudo!=='1');ambienteTick();render()")+btn('Créditos dos sons','creditosUI()')
}
function somVolume(k,v){localStorage[k]=v;if(localStorage.mudo==='1'&&Number(v)){localStorage.mudo='0';const b=document.querySelector('.som-linha')?.parentElement?.querySelector('[aria-checked]');b?.setAttribute('aria-checked','false')}if(k==='amb')ambienteTick()}
function somProva(k){if(k==='fx')tocar('confirma')}
function creditosUI(){
  show(()=>['Créditos dos sons','<p class="nota">Gravações livres usadas no jogo, com autor, licença e origem de cada uma. As demais foram compostas ou sintetizadas para Coroas de Ferro.</p><div class="al-lista">'+SONS_CREDITOS.map(c=>'<div class="al-item"><small>'+esc(c.licenca)+'</small><b>'+esc(c.titulo)+'</b><p>'+esc(c.autor)+'. '+esc(c.uso)+'.'+(c.link?'<br><span class="som-link">'+esc(c.link)+'</span>':'')+'</p></div>').join('')+'</div>'])
}

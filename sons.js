// Sons do jogo: gravações livres e síntese própria (assets/sons; autores e licenças em SONS_CREDITOS), misturadas pelo Web Audio.
// Nada toca antes do primeiro toque na tela, regra do navegador e do Android. Só apresentação: nenhuma regra depende daqui.
// Volumes guardados no aparelho: fx (efeitos), amb (ambiente), music (música) e mudo (silencia tudo sem perder os níveis).
// Caminho do som: voz -> filtro e lado (quando tem lugar) -> barramento do canal -> compressor -> saída.
const SOM_VOLUMES={fx:.6,amb:.45,music:0},SOM_VOZES=12,SOM_VOZES_BAIXA=7,SOM_CACHE_MB=14
// min: intervalo entre dois iguais (ms) · toque: peso entre fanfarras, que nunca se sobrepõem · quieto: só se nada soou há pouco
// peso: prioridade da voz quando todas estão ocupadas (padrão 2; ambiente 1; fanfarra 4 ou mais)
const SOM_REGRAS={toque:{min:45,quieto:true,peso:1},fechar:{min:200,quieto:true,peso:1},abrir:{min:200},combate:{min:1500,peso:3},combate_g:{min:1500,peso:3},alerta:{min:6000,toque:4},expansao:{min:6000,toque:5,peso:5},evolucao:{min:1500,toque:3},vitoria:{min:1500,toque:3},derrota:{min:1500,toque:3},
  berrante:{min:20000,toque:3},uivo:{min:2500},pedra:{min:2500},flechas:{min:500},golpe:{min:260},pancada:{min:500},tombo:{min:900},rei:{min:2600,peso:3},chefe:{min:1800,peso:3},ogro:{min:1600},
  pronta:{min:900,toque:2},estudo:{min:900,toque:2},cura:{min:900,toque:2},nivel:{min:1200,toque:2},tropa:{min:900,toque:2},premio:{min:400,toque:1},equip:{min:400,toque:1},
  retorno:{min:1500,peso:3},saida_p:{min:900},saida_m:{min:900},saida_g:{min:900,peso:3},chegada:{min:900},galope:{min:1200}}
// Som de cada fila que termina: obra, estudo, treino e cura têm assinatura própria.
const SOM_FILA={build:'pronta',tech:'estudo',train:'tropa',heal:'cura'}
// Som de cada ordem aceita. Ordem sem linha aqui usa 'confirma'; null é silêncio (registros internos e o que já tem som próprio).
const SOM_ORDEM={agenda:'obra',agendaCancelar:'pagina',troca:'moedas',collect:null,collectUnit:null,build:'obra',relocate:'soltar',caca:null,demolish:'obra',train:'treino',heal:'cura_ini',march:null,recall:'marcha',rallyStart:null,rallyJoin:null,research:'pagina',tech:'pagina',forge:'equip',enhance:'equip',equip:'equip',unequip:'soltar',
  claimDaily:null,claimWeekly:null,claimLord:null,dailyItem:null,reward:null,goal:null,story:null,perfil:null,post:null,fav:null,finish:null,vip:null}
// Nome de família: cada vez sai uma versão, nunca a mesma duas vezes seguidas.
const SOM_FAMILIAS={coleta0:['madeira1','madeira2','madeira3'],coleta1:['comida1','comida2','comida3'],coleta2:['pedra1','pedra2','pedra3'],coleta3:['ferro1','ferro2','ferro3'],passaro:['passaro1','passaro2','passaro3'],cura_ini:['pagina']}
const volumeSalvo=k=>{const n=Number(localStorage[k]??SOM_VOLUMES[k]);return Number.isFinite(n)?Math.max(0,Math.min(1,n)):SOM_VOLUMES[k]}
function audioVolume(key){return localStorage.mudo==='1'?0:volumeSalvo(key)}
const somBuffers=new Map(),somUltimo={},somFamilia={},somVivas=new Set();let somAgora=-1e9,somFanfarra={peso:0,ate:0},somMesa=null
// Mesa: um barramento por canal e um compressor no fim, para muitas vozes juntas não estourarem.
function somBarra(canal){
  if(!somMesa||somMesa.ac!==ac){
    const c=ac.createDynamicsCompressor();c.threshold.value=-15;c.knee.value=16;c.ratio.value=5;c.attack.value=.004;c.release.value=.22;c.connect(ac.destination);somMesa={ac,c,barras:{}}
  }
  let b=somMesa.barras[canal];if(!b){b=somMesa.barras[canal]=ac.createGain();b.gain.value=audioVolume(canal);b.connect(somMesa.c)}
  return b
}
// O volume dos ajustes vale na hora, também para o que já está soando.
function somNiveis(){if(ac&&somMesa)for(const k in somMesa.barras)somMesa.barras[k].gain.setTargetAtTime(audioVolume(k),ac.currentTime,.05)}
function somLer(id){
  let p=somBuffers.get(id);if(p){p.uso=performance.now();return p.b}
  if(!SONS_DADOS[id])return
  p={uso:performance.now(),mb:0,b:null};p.b=ac.decodeAudioData(decodeTextureBytes(SONS_DADOS[id]).buffer).then(b=>{p.mb=b.length*4/1048576;somFaxina();return b}).catch(()=>null);somBuffers.set(id,p);return p.b
}
// Memória do som aberto tem teto: sai primeiro o que não toca há mais tempo. O arquivo comprimido continua no jogo.
const somMb=()=>[...somBuffers.values()].reduce((n,p)=>n+p.mb,0)
function somFaxina(){
  let mb=somMb();if(mb<=SOM_CACHE_MB)return
  for(const [id,p] of [...somBuffers].sort((a,b)=>a[1].uso-b[1].uso)){if(mb<=SOM_CACHE_MB)break;if(SOM_LACOS[id]||!p.mb||performance.now()-p.uso<4000)continue;mb-=p.mb;somBuffers.delete(id)}
}
// Volume e lado de algo que está num ponto do mundo, a partir da câmera. Longe da vista ou muito afastado, silêncio.
function somLugar(x,y,alcance=1){
  const [cx,cy]=cams[world?1:0],zz=Math.max(.05,z),dx=(x-cx)*zz/(W*.5),dy=(y-cy)*zz/(H*.5),d=Math.hypot(dx,dy)/alcance
  const perto=world?Math.max(0,Math.min(1,(zz-.16)/.34)):Math.max(.25,Math.min(1,zz*1.15)),v=Math.max(0,1-d/1.7)
  return {vol:v*v*(3-2*v)*perto,lado:Math.max(-.75,Math.min(.75,dx*.6)),abafa:d>.8?Math.max(900,5200*(1.7-d)):0}
}
function somSolta(v,seg=.05){
  if(!somVivas.delete(v))return
  try{v.g.gain.cancelScheduledValues(ac.currentTime);v.g.gain.setTargetAtTime(0,ac.currentTime,seg/3);v.o.stop(ac.currentTime+seg)}catch{}
}
// Toca um efeito. Não bloqueia nem falha: sem áudio disponível, simplesmente não soa.
// em: [x,y] do mundo · tom: altura (1 = natural) · corte: segundos até calar · forca: volume próprio, somado ao do lugar
function tocar(id,{vol=1,canal='fx',atraso=0,em=null,alcance=1,tom=0,corte=0,abafa=0,peso=0}={}){
  if(SOM_FAMILIAS[id]){const f=SOM_FAMILIAS[id],n=f.length,k=n>1?((somFamilia[id]??Math.floor(performance.now())%n)+1+(n>2?Math.floor(performance.now()/7)%(n-1):0))%n:0;somFamilia[id]=k;id=f[k]}
  if(!ac||document.hidden||!SONS_DADOS[id]||!audioVolume(canal)||!vol)return false
  let lado=0;if(em){const l=somLugar(em[0],em[1],alcance);if(l.vol<.03)return false;vol*=l.vol;lado=l.lado;abafa=abafa||l.abafa}
  const r=SOM_REGRAS[id]||{},t=performance.now();peso=peso||r.peso||(r.toque?3+r.toque:canal==='amb'?1:2)
  if(t-(somUltimo[id]??-1e9)<(r.min??70)||r.quieto&&t-somAgora<160)return false
  if(r.toque){if(t+atraso<somFanfarra.ate&&somFanfarra.peso>=r.toque)return false}
  // Mesa cheia: a voz menos importante dá lugar; se nenhuma for menos importante, esta não toca.
  if(somVivas.size>=(low?SOM_VOZES_BAIXA:SOM_VOZES)){const fraca=[...somVivas].sort((a,b)=>a.peso-b.peso||a.t-b.t)[0];if(fraca.peso>=peso)return false;somSolta(fraca)}
  if(r.toque){somFanfarra={peso:r.toque,ate:t+atraso+1300};if(r.toque>=3)somAbafado=t+atraso+2600}
  somUltimo[id]=t;if(id!=='toque')somAgora=t
  const v={id,peso,t,canal,o:null,g:null};somVivas.add(v)
  somLer(id)?.then(buf=>{
    if(!buf||ac.state!=='running'||!somVivas.has(v)){somVivas.delete(v);return}
    const o=v.o=ac.createBufferSource(),g=v.g=ac.createGain(),em_=ac.currentTime+Math.max(0,atraso)/1000;o.buffer=buf
    // Pequena variação de altura nos sons repetidos, para não soarem como máquina.
    o.playbackRate.value=(tom||1)*(r.toque?1:1+.05*Math.sin(t*.37))
    g.gain.value=vol;let fim=o,nos=[o,g]
    if(abafa){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=abafa;fim=fim.connect(f);nos.push(f)}
    if(lado&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=lado;fim=fim.connect(p);nos.push(p)}
    fim.connect(g).connect(somBarra(canal));o.onended=()=>{somVivas.delete(v);for(const n of nos)n.disconnect()}
    o.start(em_);if(corte){g.gain.setTargetAtTime(0,em_+corte*.7,corte*.12);o.stop(em_+corte)}
  })
  return true
}
// ---------- recebimentos ----------
// Vários bens no mesmo instante viram um som só: a assinatura do que veio mais e, se houver mistura, o punhado completo.
let somRecebido=null
function somReceber({recursos=null,itens=null,vip=0,moedas=0,vol=1}={}){
  const p=somRecebido||={r:[0,0,0,0],itens:{},vip:0,moedas:0,vol:0};(recursos||[]).forEach((n,k)=>p.r[k]+=n>0?n:0);for(const [id,n] of Object.entries(itens||{}))if(n>0)p.itens[id]=(p.itens[id]||0)+n;p.vip+=vip;p.moedas+=moedas;p.vol=Math.max(p.vol,vol)
  if(p.espera)return;p.espera=setTimeout(()=>{
    somRecebido=null;const ks=p.r.map((n,k)=>[n,k]).filter(([n])=>n>0).sort((a,b)=>b[0]-a[0]).map(([,k])=>k),equipa=Object.keys(p.itens).some(id=>itemsById[id]?.kind==='material'),v=p.vol
    if(equipa)tocar('equip',{vol:v});else if(Object.keys(p.itens).length||p.vip)tocar('premio',{vol:v})
    const resto=equipa||Object.keys(p.itens).length||p.vip?.5:1
    if(ks.length)tocar('rec'+ks[0],{vol:v*resto,atraso:resto<1?260:0});if(ks.length===2)tocar('rec'+ks[1],{vol:v*resto*.8,atraso:(resto<1?260:0)+210});else if(ks.length>2)tocar('receber',{vol:v*resto,atraso:(resto<1?260:0)+190})
    if(p.moedas)tocar('moedas',{vol:v,atraso:ks.length?300:0})
  },130)
}
// ---------- tropas ----------
// O porte sai das tropas de verdade: escolta até 300, companhia até 2.500, hoste acima disso.
const SOM_PORTE=[300,2500],tropaPorte=n=>n<=0?'':n<=SOM_PORTE[0]?'p':n<=SOM_PORTE[1]?'m':'g'
function somSaida(a,o={}){
  const n=sum(a||zero()),q=tropaPorte(n);if(!q)return
  tocar('saida_'+q,o);if(a[2]/n>.3)tocar('galope',{...o,vol:(o.vol??1)*(a[2]/n>.6?.95:.6),atraso:q==='p'?250:900,tom:q==='g'?.94:1});if(a[3]>0)tocar('carroca',{...o,vol:(o.vol??1)*1.1,atraso:700,tom:.86});if(a[1]/n>.6)tocar('flechas',{...o,vol:(o.vol??1)*.22,atraso:520,tom:.8,corte:.3})
}
function somChegada(a,o={}){const n=sum(a||zero()),q=tropaPorte(n);if(q)tocar('chegada',{...o,vol:(o.vol??1)*(q==='p'?.6:q==='m'?.85:1),tom:q==='p'?1.1:q==='m'?1:.86});if(q==='g')tocar('tropa',{...o,vol:(o.vol??1)*.5,atraso:420})}
function somCombate(n,o={}){const q=tropaPorte(n);if(q==='g')tocar('combate_g',o);else tocar(q==='m'?'combate':'golpe',o);if(q==='p')tocar('combate',{...o,vol:(o.vol??1)*.4,atraso:260,corte:1.2})}
// ---------- criaturas ----------
// Voz e dor de cada espécie; o momento muda altura, corte e força. Covil fala pela boca de quem mora nele.
const SOM_CRIATURAS={lobo:{voz:'rosnado',ameaca:'uivo',dor:'lobo_dor'},batedor:{voz:'batedor',dor:'batedor_dor'},guerreiro:{voz:'guerreiro',dor:'guerreiro_dor'},arqueiro:{voz:'arqueiro',dor:'arqueiro_dor'},ogro:{voz:'ogro',dor:'ogro_dor',golpe:'pancada',forte:1.1},
  chefe:{voz:'chefe',dor:'chefe_dor',forte:1.1},gigante:{voz:'pedra',dor:'gigante_dor',golpe:'pancada',forte:1.25},rei:{voz:'rei',dor:'rei_dor',golpe:'pancada',forte:1.25},
  posto:{de:'batedor'},toca:{de:'lobo'},acampamento:{de:'guerreiro'},fortaleza:{de:'chefe'}}
const SOM_MOMENTOS={repouso:{vol:.30,tom:.92,abafa:1900,corte:.9,canal:'amb'},ameaca:{vol:.85,tom:1},perseguicao:{vol:.75,tom:1.09},ataque:{vol:.7,tom:1.14,corte:.7},ferido:{vol:.75,tom:1},derrota:{vol:1,tom:.78}}
function criaturaSom(e,momento,o={}){
  const c=SOM_CRIATURAS[e]?.de?{...SOM_CRIATURAS[SOM_CRIATURAS[e].de],covil:true}:SOM_CRIATURAS[e],m=SOM_MOMENTOS[momento];if(!c||!m)return false
  const id=momento==='ferido'||momento==='derrota'?c.dor:momento==='ameaca'&&c.ameaca||c.voz,{vol=1,...resto}=o
  const deu=tocar(id,{...m,...resto,vol:Math.min(1.3,m.vol*vol*(c.forte||1)*(c.covil?.8:1))})
  if(momento==='ataque'&&c.golpe)tocar(c.golpe,{...resto,vol:.8*vol,atraso:120});if(momento==='derrota')tocar('tombo',{...resto,vol:(c.forte||c.covil?1:.7)*vol,atraso:320})
  return deu
}
// ---------- ambiente ----------
// Laços: ficam ligados com volume zero até um minuto e depois saem da memória.
const SOM_LACOS={vento:null,agua:null,cachoeira:null,fogo:null,chuva:null,aves:null,feira:null,passos_p:null,passos_m:null,passos_g:null,cascos:null,rodas:null,turba:null};let canteiroEm=0,somAbafado=0,somCenaEm=0
const somCenas=[]   // últimas cenas sorteadas, para não repetir
const ambienteNoite=()=>Math.min(1,phaseLight()*1.4)
function ambienteAlvo(){
  const nada={};for(const id in SOM_LACOS)nada[id]=0
  if(!s||window.introAtiva||document.hidden||document.querySelector('#loading'))return nada
  const baixo=panel?.45:1,chuva=rainAmount(),dia=1-ambienteNoite()
  if(world){
    const v=Math.max(.35,Math.min(1,z*1.6)),mata=visibleNature.filter(f=>f.id==='forest_grove').length,alvo={...nada,vento:(z<.24?1:.75)*baixo,chuva:chuva*.9*baixo,aves:Math.min(.8,mata*.10)*v*dia*(1-chuva)*baixo}
    // Água só onde há lago ou brejo à vista; fogo e gente só perto de acampamento.
    for(const f of visibleNature)if(f.id==='lake_alpine'||f.id==='wetland_stream')alvo.agua=Math.max(alvo.agua,somLugar(f.x,f.y).vol*.8*baixo)
    for(const c of cacaPintadas)if(c.covil||c.acampa){const q=somLugar(c.x,c.y,.7).vol*baixo;alvo.fogo=Math.max(alvo.fogo,q*.7)}
    somMarchas(alvo,baixo);return alvo
  }
  // Água e fogo dependem de onde a câmera está e de quão perto.
  const perto=(x,y,r)=>Math.max(0,1-Math.hypot(cams[0][0]-x,cams[0][1]-y)/r)*Math.min(1,.35+z*.6),f=ETAPAS_CIDADE[cityStage()].fogueira
  const alvo={...nada,vento:.7*baixo,agua:(.12+.6*perto(120,280,700))*baixo,cachoeira:Math.max(perto(560,-560,900),...CITY_FALLS.map(q=>perto(q[4],q[5],760)))*baixo,fogo:(f?perto(...parcelPoint(f[0],f[1],f[2]),620):.10*Math.min(1,z))*baixo,
    // Aves calam com a chuva e à noite; a feira só existe depois que o povo volta, e se ouve de perto.
    chuva:chuva*baixo,aves:.75*dia*(1-chuva)*baixo,feira:cityStage()<2?0:perto(...parcelPoint(0,6,0),760)*.8*(.35+.65*dia)*(1-chuva*.6)*baixo}
  // No portão, só a coluna mais audível alimenta cada laço, sem sobrepor uma voz por boneco.
  if(!low&&typeof colunaPonta==='function'&&typeof COLUNA!=='undefined'){
    const agora=realTime()
    for(const j of s.jobs){
      if(!j.p)continue
      const d=colunaPonta(j,agora);if(d===null)continue
      const p=trilhaEm(COLUNA,Math.min(COLUNA.n,Math.max(0,d))),l=somLugar(p.x,p.y,.8),a=j.a||zero(),n=sum(a)
      const por=(id,f)=>{const v=l.vol*f*baixo;if(v>(alvo[id]||0)){alvo[id]=v;alvo[id+'_lado']=l.lado}}
      if(j.action==='scout'||a[2])por('cascos',j.action==='scout'?.54:.68)
      if(a[3]||j.action==='gather'||sum(j.loot||zero()))por('rodas',.5)
      if(n&&a[0]+a[1])por('passos_'+tropaPorte(n),.45)
    }
  }
  return alvo
}
// Colunas à vista: o maior porte manda nos passos; cavalaria, cerco e carroças somam os seus. Nada disso toca para marcha fora da tela.
function somMarchas(alvo,baixo){
  if(z<.2)return
  for(const m of marchasDoQuadro){
    if(m.luta||!sum(m.j.a||zero()))continue
    const l=somLugar(m.x,m.y,.9),v=l.vol*(m.b===s?1:.6)*baixo;if(v<.04)continue
    const a=m.j.a,n=sum(a),q=tropaPorte(n),pe=(a[0]+a[1])/n,carga=m.j.kind==='back'&&sum(m.j.loot||zero())>0||m.j.action==='gather'||a[3]>0
    const por=(id,x)=>{if(x>(alvo[id]||0)){alvo[id]=x;alvo[id+'_lado']=l.lado;alvo[id+'_tom']=id.startsWith('passos')?a[1]>a[0]?1.07:1:1}}
    if(pe>.12)por('passos_'+q,v*(.45+.55*pe));if(a[2]/n>.12)por('cascos',v*Math.min(1,.4+a[2]/n));if(carga)por('rodas',v*.75);if(q==='g')por('turba',v*.6)
  }
}
function ambienteTick(){
  if(!ac||ac.state!=='running')return
  const alvo=ambienteAlvo(),t=performance.now(),v=audioVolume('amb'),abafa=t<somAbafado?.45:1
  for(const id in SOM_LACOS){
    const q=(v?alvo[id]:0)*abafa,l=SOM_LACOS[id]
    if(!l){
      if(q>.01){const novo=SOM_LACOS[id]={g:null};somLer(id)?.then(buf=>{
        if(!buf||SOM_LACOS[id]!==novo)return
        const o=ac.createBufferSource(),g=ac.createGain(),p=ac.createStereoPanner?.();o.buffer=buf;o.loop=true;o.loopStart=.05;o.loopEnd=buf.duration-.05;g.gain.value=0;(p?o.connect(p):o).connect(g).connect(somBarra('amb'));o.start();SOM_LACOS[id]={o,g,p}})}
      continue
    }
    if(!l.g)continue
    l.g.gain.setTargetAtTime(q,ac.currentTime,/^(passos|cascos|rodas|turba)/.test(id)?.35:.7)
    if(l.p)l.p.pan.setTargetAtTime(alvo[id+'_lado']||0,ac.currentTime,.4);if(alvo[id+'_tom'])l.o.playbackRate.setTargetAtTime(alvo[id+'_tom'],ac.currentTime,.4)
    // Laço mudo por mais de um minuto sai da memória; volta a ser lido quando fizer falta.
    if(q>.004)l.mudoDesde=0
    else if(!l.mudoDesde)l.mudoDesde=t
    else if(t-l.mudoDesde>60000){l.o.stop();l.o.disconnect();l.p?.disconnect();l.g.disconnect();SOM_LACOS[id]=null;somBuffers.delete(id)}
  }
  // Canteiro ao longe enquanto há obra e a cidade está à vista.
  if(!world&&!panel&&v&&t>canteiroEm&&s?.jobs.some(j=>j.kind==='build'&&j.start<=s.t&&j.end>s.t)&&!window.introAtiva){if(canteiroEm){const j=s.jobs.find(j=>j.kind==='build'&&j.start<=s.t&&j.end>s.t);tocar('canteiro',{canal:'amb',em:buildingSpot(s,j.i),alcance:1.4})}canteiroEm=t+9000+3500*(1+Math.sin(t))}
  if(v&&s&&!panel&&!window.introAtiva&&!document.querySelector('#loading,.sobretela'))ambienteCena(t)
}
// Cenas soltas: uma por vez, em intervalos sorteados, só com o que existe à vista (prédio, bicho, mata, fogueira, hora do dia).
function cenasPossiveis(){
  const noite=ambienteNoite(),chuva=rainAmount(),l=[],por=(id,peso,em,o={})=>peso>0&&l.push({id,peso,em,o})
  if(world){
    if(z<.2){por('uivo_longe',.4+noite);por('corvo',.5*(1-noite),null,{vol:.5});return l}
    const mata=visibleNature.filter(f=>f.id==='forest_grove'),um=v=>v[Math.floor(performance.now()/13)%v.length],arvore=mata.length?um(mata):null
    if(arvore){const em=[arvore.x,arvore.y];por('passaro',2.4*(1-noite)*(1-chuva),em,{alcance:1.5});por('folhas',1.6,em,{alcance:1.5});por('galho',.7,em,{alcance:1.4});por('coruja',2.4*noite*(1-chuva),em,{alcance:1.6});por('grilos',2*noite*(1-chuva),em,{alcance:1.5})}
    por('corvo',.8*(1-noite*.7));por('uivo_longe',.3+1.3*noite)
    const minhas=marchasDoQuadro.filter(m=>m.j.a?.[2]>0||m.j.action==='scout');if(minhas.length){const m=um(minhas);por('cavalo',1,[m.x,m.y])}
    // Combate de verdade longe da vista: outro reino em luta, ou caçada alheia.
    if(s.bots.some(b=>b.jobs.some(j=>j.battle&&j.kind==='back'&&s.t-j.start<120000)))por('batalha_longe',1.2)
    const vivas=cacaPintadas.filter(c=>c.m);if(vivas.length){const c=um(vivas);l.push({criatura:c.m.e,peso:2.2,em:[c.x,c.y]})}
    for(const [b,j] of coletasNaVista())l.push({coleta:tile(j.p).k,peso:b===s?5:1.5,em:project(j.p)})
    return l
  }
  const e=cityStage(),tem=i=>s.levels[i]>0,em=i=>buildingSpot(s,i),dia=1-noite
  if(tem(11)||e>1)por('bigorna',1.3*(.3+dia),tem(11)?em(11):parcelPoint(4,8,0));for(const i of [1,6])if(tem(i))por(i===1?'serrote':'martelo',1.1*dia,em(i));if(tem(10))por('cavalo',1,em(10));if(tem(7))por('ferro3',.5*dia,em(7),{vol:.35,abafa:2400})
  if(e>0){por('conversa',1.6*(.25+dia)*(1-chuva*.6),parcelPoint(0,6,0),{alcance:1.3});por('carroca',1.1*dia,parcelPoint(2,2,0),{alcance:1.4})}if(e>1){por('riso',.7*(.4+dia),parcelPoint(-2,6,0));por('sino',.25,em(0),{alcance:1.6})}
  por('ronda',1.3,parcelPoint(...CITY_GUARDS[4].slice(0,3)),{alcance:1.5});por('passaro',1.6*dia*(1-chuva),[cams[0][0]+260,cams[0][1]-160]);por('corvo',e?.2:.9);por('coruja',1.2*noite,[cams[0][0]-300,cams[0][1]-200]);por('grilos',1.4*noite*(1-chuva));por('folhas',.7);if(sum(s.army)>=30)por('brado_patio',.6*dia,parcelPoint(-8,-2,112))
  return l
}
const coletasNaVista=()=>{const l=[];if(world&&z>=.24)for(const b of [s,...s.bots])for(const j of b.jobs)if(j.kind==='hold'&&j.action==='gather'&&j.p&&somLugar(...project(j.p)).vol>.08)l.push([b,j]);return l}
function ambienteCena(t){
  if(t<somCenaEm)return
  const l=cenasPossiveis().filter(c=>!somCenas.includes(c.id||c.criatura||'coleta'+c.coleta)||c.coleta!==undefined&&somCenas[0]!=='coleta'+c.coleta),coletando=l.some(c=>c.coleta!==undefined)
  somCenaEm=t+(coletando?2600:3800)+4200*Math.abs(Math.sin(t*.0137))+2400*Math.abs(Math.sin(t*.0031))
  if(!l.length)return
  let r=(Math.abs(Math.sin(t*12.9898))*43758.5453%1)*l.reduce((n,c)=>n+c.peso,0),c=l[l.length-1];for(const q of l){r-=q.peso;if(r<=0){c=q;break}}
  const chave=c.id||c.criatura||'coleta'+c.coleta;somCenas.unshift(chave);somCenas.length=Math.min(4,somCenas.length)
  if(c.coleta!==undefined)somColeta(c.coleta,c.em);else if(c.criatura)criaturaSom(c.criatura,'repouso',{em:c.em});else if(c.id==='brado_patio')tocar('tropa',{canal:'amb',em:c.em,vol:.4,abafa:2600,peso:1});else tocar(c.id,{canal:'amb',em:c.em,...c.o})
}
// Trabalho no ponto: no volume da câmera quando está à vista; ao chegar com o jogador em outro lugar, só um aviso baixo.
function somColeta(k,em,chegou=false){
  k=Math.max(0,Math.min(3,k));if(world&&em&&somLugar(...em).vol>=.05)return tocar('coleta'+k,{em,vol:chegou?1:.75})
  return chegou&&tocar('coleta'+k,{vol:.22,abafa:2200})
}
setInterval(ambienteTick,700)
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&somRecebido){clearTimeout(somRecebido.espera);somRecebido=null}
  if(!ac)return
  // Segundo plano: o relógio do áudio para. O que era efeito de um instante morre aqui, para não soar fora de hora na volta.
  if(document.hidden){for(const v of [...somVivas]){somVivas.delete(v);try{v.o?.stop()}catch{}}ac.suspend().catch(()=>{})}else{somCenaEm=performance.now()+2500;ac.resume().catch(()=>{})}
})
document.addEventListener('click',e=>{if(e.target.closest?.('button,summary,select,[role=button]'))tocar('toque')},{passive:true})
// ---------- acontecimentos ----------
// Ordens que entregam algo: o som vem do que de fato entrou, comparando o antes e o depois.
const SOM_PREMIOS=new Set(['claimDaily','claimWeekly','claimLord','dailyItem','reward','goal','pending','aid','contract','tax','supply','wish','wishPaid','salvage','combine','allianceBuy','useItem'])
function somOrdem(tipo,payload,antes=null){
  if(SOM_PREMIOS.has(tipo)&&antes){
    const itens={};for(const [id,n] of Object.entries(s.inventory||{})){const d=n-(antes.inventory?.[id]||0);if(d>0)itens[id]=d}
    const recursos=s.r.map((n,k)=>{const d=n-antes.r[k];return d>Math.max(25,antes.r[k]*.002)?d:0}),vip=Math.max(0,(s.vip?.pontos||0)-(antes.vip?.pontos||0))
    if(s.boost>antes.boost)itens.speed30=s.boost-antes.boost
    if(sum(recursos)||Object.keys(itens).length||vip)return somReceber({recursos,itens,vip})
    return tocar(tipo==='useItem'?'confirma':'premio')
  }
  if(['march','caca','rallyStart','rallyJoin'].includes(tipo)){
    // A marcha recém-criada diz quem partiu; batedor sai sem alarde.
    const j=s.jobs.filter(j=>j.kind==='out'&&j.p).sort((a,b)=>b.id-a.id)[0];if(!j)return tocar('marcha')
    if(payload?.action==='scout')tocar('cavalo',{vol:.5,atraso:260})
    return payload?.action==='scout'?tocar('saida_p',{vol:.45,tom:1.12}):somSaida(j.a)
  }
  const id=tipo in SOM_ORDEM?SOM_ORDEM[tipo]:'confirma';if(id)tocar(id)
}
function somCarta(m){
  // Caçada: quem está olhando a luta ouve golpe a golpe (cenaSom); de fora, basta o desfecho.
  if(m.battle&&m.alvo){const venci=m.battle.win,vendo=cacaVista(m);if(!vendo){somCombate(sum(m.original||m.a||zero())||1);criaturaSom(m.alvo.e,venci?'derrota':'ataque',{vol:.6,atraso:500})}tocar(venci?'vitoria':cacaEspecie(m.alvo.e).encontro?'marcha':'derrota',{atraso:vendo?CACA.combateMs-1300:1300})}
  else if(m.battle){const venci=m.defending?!m.battle.win:m.battle.win;somCombate(sum(m.original||m.a||zero())||1);tocar(venci?'vitoria':'derrota',{atraso:1700})}
  else if(m.action==='gather'&&m.loot&&sum(m.loot))somReceber({recursos:m.loot})
  else tocar('pagina')
}
// ---------- ajustes e créditos ----------
function somAjustes(){
  const linha=(k,nome,nota)=>'<div class="row som-linha"><label for="som_'+k+'">'+nome+'</label><input id="som_'+k+'" aria-label="Volume: '+nome+'" title="'+nota+'" type="range" min="0" max="1" step=".05" value="'+volumeSalvo(k)+'" oninput="somVolume(\''+k+'\',this.value)" onchange="somProva(\''+k+'\')"></div>'
  return linha('fx','Efeitos','Obras, tropas, combate, recompensas e botões')+linha('amb','Ambiente','Natureza, cidade, marchas à vista e criaturas em repouso')+linha('music','Música','Melodia da cidade')+
    chave('Silenciar tudo','Guarda os volumes escolhidos',localStorage.mudo==='1',"localStorage.mudo=+(localStorage.mudo!=='1');somNiveis();ambienteTick();render()")+btn('Créditos dos sons','creditosUI()')
}
function somVolume(k,v){localStorage[k]=v;if(localStorage.mudo==='1'&&Number(v)){localStorage.mudo='0';const b=document.querySelector('.som-linha')?.parentElement?.querySelector('[aria-checked]');b?.setAttribute('aria-checked','false')}somNiveis();if(k==='amb')ambienteTick()}
function somProva(k){tocar(k==='fx'?'confirma':'passaro',{canal:k==='amb'?'amb':'fx'})}
function creditosUI(){
  show(()=>['Créditos dos sons','<p class="nota">Gravações livres usadas no jogo, com autor, licença e origem de cada uma. As demais foram compostas ou sintetizadas para Coroas de Ferro.</p><div class="al-lista">'+SONS_CREDITOS.map(c=>'<div class="al-item"><small>'+esc(c.licenca)+'</small><b>'+esc(c.titulo)+'</b><p>'+esc(c.autor)+'. '+esc(c.uso)+'.'+(c.link?'<br><span class="som-link">'+esc(c.link)+'</span>':'')+'</p></div>').join('')+'</div>'],true,'creditosUI')
}

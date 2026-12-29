// Registro leve de falhas técnicas do reino online: erro de tela, sincronização, queda de conexão, travamento e abertura demorada.
// Vai para o servidor já resumido e somado, sem conta, conversa, texto digitado nem credencial (falhaLimpar), e pode ser desligado em
// Ajustes. Recusa das regras do jogo não é falha e não entra. As medições locais de telemetria.js são outra coisa e nunca saem do aparelho.
const DIAGNOSTICO={itens:12,porSessao:80,intervaloMs:120000,travaMs:900,aberturaMs:25000}
const diagnosticoLigado=()=>localStorage.diagnostico!=='0'
const diagnosticoFila=new Map();let diagnosticoTotal=0,diagnosticoAberto=false
const aparelhoSistema=(()=>{const u=typeof navigator==='undefined'?'':navigator.userAgent||'',a=/Android (\d+)/.exec(u);return a?'Android '+a[1]:/iPhone|iPad/.test(u)?'iOS':/Windows/.test(u)?'Windows':/Mac OS/.test(u)?'macOS':/Linux/.test(u)?'Linux':'Outro'})()
// Em que tela a pessoa está. Título com nome de alguém não serve: só entram as palavras fixas das telas do jogo.
function telaAgora(){
  if(typeof panel==='undefined'||!panel)return typeof world!=='undefined'&&world?'mapa':'cidade'
  const t=(document.querySelector('#menuTitle')?.textContent||'').split(' · ')[0].trim().slice(0,40),nomes=new Set([s,...s.bots].flatMap(b=>[b.cityName,b.perfil?.nome,b.publico?.nome,b.publico?.reino]))
  return !t||nomes.has(t)||[...nomes].some(n=>n&&n.length>3&&t.includes(n))?'painel':t
}
function diagnosticar(tipo,causa){
  try{
    if(!gateway.online||!diagnosticoLigado()||diagnosticoTotal>=DIAGNOSTICO.porSessao)return
    // Do erro interessam a mensagem e o nome das funções por onde passou.
    const onde=causa?.stack?[...String(causa.stack).matchAll(/at (?:async )?([\w$.]+) \(/g)].slice(0,3).map(m=>m[1]).join(' < '):''
    const resumo=falhaLimpar((causa?.message!==undefined?(causa.name||'Erro')+': '+causa.message:causa)+(onde?' em '+onde:''));if(!resumo)return
    const tela=telaAgora(),k=tipo+'|'+resumo,v=diagnosticoFila.get(k)
    if(v){v.vezes=Math.min(100,v.vezes+1);v.tela=tela}else if(diagnosticoFila.size<DIAGNOSTICO.itens){diagnosticoTotal++;diagnosticoFila.set(k,{tipo,resumo,tela,vezes:1})}
    diagnosticoGuardar()
  }catch{}
}
let diagnosticoEspera=0
function diagnosticoGuardar(){clearTimeout(diagnosticoEspera);diagnosticoEspera=setTimeout(()=>{try{if(diagnosticoFila.size)localStorage.coroasFalhas=JSON.stringify([...diagnosticoFila.values()]);else delete localStorage.coroasFalhas}catch{}},500)}
async function diagnosticoEnviar(){
  if(!gateway.online||!gateway.ready||document.hidden||!diagnosticoFila.size||!diagnosticoLigado())return
  const itens=[...diagnosticoFila.values()];diagnosticoFila.clear()
  const r=await gateway.pedir('/diagnostico',{corpo:{sistema:aparelhoSistema,itens}})
  // Sem resposta ou cedo demais: fica para a próxima. Servidor que não conhece a rota não insiste.
  if(r.error==='OFFLINE'||r.error==='AGUARDE')for(const i of itens)if(diagnosticoFila.size<DIAGNOSTICO.itens&&!diagnosticoFila.has(i.tipo+'|'+i.resumo))diagnosticoFila.set(i.tipo+'|'+i.resumo,i)
  diagnosticoGuardar()
}
// Chamado quando a cidade aparece pela primeira vez.
function diagnosticoAbertura(){
  if(diagnosticoAberto||!gateway.online)return
  diagnosticoAberto=true
  const t=performance.now()
  if(t>DIAGNOSTICO.aberturaMs)diagnosticar('lentidao','Abertura '+(gateway.acordou?'com o servidor acordando, ':'')+(t>90000?'acima de um minuto e meio':t>45000?'acima de quarenta e cinco segundos':'acima de vinte e cinco segundos'))
}
if(typeof window!=='undefined'&&gateway.online){
  addEventListener('error',e=>{if(e.message&&!/ResizeObserver/.test(e.message))diagnosticar('tela',e.error||e.message)})
  addEventListener('unhandledrejection',e=>{const r=e.reason;if(r&&!r.codigo&&r.name!=='AbortError')diagnosticar('tela',r)})
  // Tela presa: o próprio navegador mede as tarefas longas, sem custo por quadro. A abertura é medida à parte.
  try{new PerformanceObserver(l=>{for(const x of l.getEntries())if(diagnosticoAberto&&!document.hidden&&x.duration>=DIAGNOSTICO.travaMs)diagnosticar('travamento','Tela presa '+(x.duration>5000?'por mais de cinco segundos':x.duration>2000?'por mais de dois segundos':'por cerca de um segundo')+(world?' no mapa':' na cidade'))}).observe({entryTypes:['longtask']})}catch{}
  // Marca de vida: some quando a pessoa sai ou troca de aplicativo. Se ainda está aqui na abertura, o jogo fechou de repente à vista dela.
  const vivo=sim=>{try{if(sim)localStorage.coroasVivo='1';else delete localStorage.coroasVivo}catch{}}
  try{for(const i of JSON.parse(localStorage.coroasFalhas||'[]').slice(0,DIAGNOSTICO.itens-1))if(FALHA_TIPOS[i.tipo])diagnosticoFila.set(i.tipo+'|'+i.resumo,i)}catch{}
  if(localStorage.coroasVivo)setTimeout(()=>diagnosticar('travamento','O jogo fechou de repente na última vez'),4000)
  vivo(!document.hidden);document.addEventListener('visibilitychange',()=>vivo(!document.hidden));addEventListener('pagehide',()=>vivo(false))
  setInterval(diagnosticoEnviar,DIAGNOSTICO.intervaloMs);setTimeout(diagnosticoEnviar,30000)
}

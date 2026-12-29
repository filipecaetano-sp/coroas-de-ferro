// Medições locais do começo do jogo. Ficam só neste aparelho, nunca são enviadas e não guardam nome, data de
// nascimento, faixa etária nem texto digitado. Podem ser vistas, desligadas e apagadas em Ajustes.
const METRICAS_MAX=240,METRICAS_CHAVE='coroasMetricas'
const metricasLigadas=()=>localStorage.metricas!=='0'
let metricas=null
function metricasLer(){
  if(metricas)return metricas
  try{const m=JSON.parse(localStorage[METRICAS_CHAVE]||'null');if(m&&m.v===1&&Array.isArray(m.eventos))metricas=m}catch{}
  const agora=Date.now()
  metricas=metricas||{v:1,inicio:agora,dias:[],marcos:{},contagem:{},passos:{},eventos:[]}
  // Retorno em D1, D7 e D30: só o número do dia desde a primeira abertura.
  const dia=Math.floor((agora-metricas.inicio)/86400000)
  if(dia>=0&&!metricas.dias.includes(dia)){metricas.dias.push(dia);metricas.dias=metricas.dias.slice(-60)}
  return metricas
}
let metricasGravar=0
function metricasSalvar(){
  clearTimeout(metricasGravar)
  metricasGravar=setTimeout(()=>{try{localStorage[METRICAS_CHAVE]=JSON.stringify(metricas)}catch{}},400)
}
const METRICA_CAMPO=/^(passo|estado|erro|comando|motivo|segundos|tentativas|campo|total|origem)$/
function medir(evento,dados={}){
  if(!metricasLigadas()||window.testServer)return
  const m=metricasLer(),limpo={}
  for(const [k,v] of Object.entries(dados))if(METRICA_CAMPO.test(k)&&['string','number','boolean'].includes(typeof v))limpo[k]=typeof v==='string'?v.slice(0,32):v
  m.contagem[evento]=(m.contagem[evento]||0)+1
  m.eventos.push({t:Date.now()-m.inicio,e:evento,...limpo})
  if(m.eventos.length>METRICAS_MAX)m.eventos.splice(0,m.eventos.length-METRICAS_MAX)
  metricasSalvar()
}
// Primeira vez de cada coisa importante, em segundos desde a abertura.
function medirMarco(id){
  if(!metricasLigadas()||window.testServer)return
  const m=metricasLer();if(m.marcos[id]!==undefined)return
  m.marcos[id]=Math.round((Date.now()-m.inicio)/1000);medir('marco',{passo:id,segundos:m.marcos[id]})
}
const MARCO_COMANDO={build:'primeira_obra',collect:'primeira_coleta',collectUnit:'primeira_coleta',train:'primeiro_treino',march:'primeira_marcha',boost:'primeira_aceleracao',finish:'primeira_conclusao_gratis',reward:'primeira_recompensa',perfil:'personalizacao'}
function medirComando(tipo,payload,erro){
  if(erro){medir('comando_recusado',{comando:tipo,erro});return}
  if(MARCO_COMANDO[tipo])medirMarco(MARCO_COMANDO[tipo])
  if(tipo==='useItem'&&itemsById[payload.item]?.kind==='speed')medirMarco('primeira_aceleracao')
}
let medirPassoAtual=null
function medirPasso(id,estado){
  if(!metricasLigadas()||window.testServer)return
  const m=metricasLer(),agora=Date.now()
  if(medirPassoAtual&&medirPassoAtual.id!==id){
    const seg=Math.round((agora-medirPassoAtual.t)/1000)
    m.passos[medirPassoAtual.id]=(m.passos[medirPassoAtual.id]||0)+seg;medir('passo_fim',{passo:medirPassoAtual.id,segundos:seg});medirPassoAtual=null
  }
  if(id&&!medirPassoAtual){medirPassoAtual={id,t:agora};medir('passo_inicio',{passo:id,estado})}
}
addEventListener('error',e=>medir('erro_tela',{erro:String(e.message||'').slice(0,32)}))
const METRICA_NOME={registro_inicio:'Registro iniciado',registro_fim:'Registro concluído',primeira_obra:'Primeira obra',primeira_coleta:'Primeira coleta',primeiro_treino:'Primeiro treino',primeira_marcha:'Primeira marcha',primeira_aceleracao:'Primeira aceleração',primeira_conclusao_gratis:'Primeira conclusão grátis',primeira_recompensa:'Primeira recompensa',personalizacao:'Primeira personalização',tutorial_fim:'Tutorial concluído'}
function metricasUI(){
  show(()=>{
    const m=metricasLer(),marcos=Object.entries(m.marcos).filter(([k])=>METRICA_NOME[k]),passos=Object.entries(m.passos)
    return ['Medições locais','<p>Servem para entender onde o começo do jogo trava. Ficam só neste aparelho e não incluem nome, idade nem textos.</p>'+
      statStrip([['Dias com visita',String(m.dias.length)],['Ações recusadas',String(m.contagem.comando_recusado||0)],['Erros de tela',String(m.contagem.erro_tela||0)]])+
      '<h3 class="subheading">Marcos</h3>'+(marcos.length?'<ul class="lista-dados">'+marcos.map(([k,v])=>'<li><span>'+METRICA_NOME[k]+'</span><b>'+secs(v*1000)+'</b></li>').join('')+'</ul>':'<p>Nada medido ainda.</p>')+
      (passos.length?'<h3 class="subheading">Tempo por passo do tutorial</h3><ul class="lista-dados">'+passos.map(([k,v])=>'<li><span>'+esc(STORY.passos.find(p=>p.id===k)?.objetivo||k)+'</span><b>'+secs(v*1000)+'</b></li>').join('')+'</ul>':'')+
      btn('Medições · '+(metricasLigadas()?'Ligadas':'Desligadas'),"localStorage.metricas=metricasLigadas()?'0':'1';render()")+
      btn('Apagar medições',"localStorage.removeItem(METRICAS_CHAVE);metricas=null;render()",'destructive')]
  },true,'metricasUI')
}

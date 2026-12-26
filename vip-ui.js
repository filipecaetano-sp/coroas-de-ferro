// VIP: emblema por nível (a moldura enriquece de ferro a ouro e safira; o número é texto), tela de benefícios, presença do dia, ativação e celebração de subida.
// Os números vêm do motor (VIP e vipView); aqui nada é calculado além da apresentação.
const vipPronto=()=>typeof VIP!=='undefined'&&typeof vipView==='function'&&!!s
function vipEmblema(n,cls='vip-emblema'){
  return '<span class="vip-arte '+cls+(n<1?' zero':'')+'" role="img" aria-label="VIP '+n+'">'+portrait('vip_'+Math.max(1,Math.min(10,n)),'')+'<b>'+n+'</b></span>'
}
const vipTempo=seg=>seg>=3600?(seg/3600).toLocaleString('pt-BR',{maximumFractionDigits:1})+' h':seg>=60?Math.round(seg/60)+' min':seg+' s'
const vipPct=v=>'+'+Math.round((v<1?v*100:v))+'%'
const vipDados=n=>VIP.niveis.find(x=>x.n===n)||{n,pontos:0,gratisSeg:FREE_SECONDS,producao:0,diario:{}}
// Benefícios de um nível, separados pelo que não vence e pelo que depende da ativação.
function vipBeneficios(n,anterior,ativo=true){
  const a=vipDados(n),b=anterior===undefined?null:vipDados(anterior),muda=k=>b&&a[k]!==b[k]?' class="melhora"':'',q=itensLista(a.diario).length
  return '<div class="vip-dupla"><div class="vip-grupo"><b>Permanente</b><ul class="vip-lista"><li'+muda('gratisSeg')+'><span>Conclusão grátis de obra e pesquisa</span><b>'+vipTempo(a.gratisSeg)+'</b></li></ul></div>'+
    '<div class="vip-grupo'+(ativo?'':' parado')+'"><b>Enquanto ativo</b><ul class="vip-lista"><li'+muda('producao')+'><span>Produção de recursos</span><b>'+vipPct(a.producao)+'</b></li><li'+(b?' class="melhora"':'')+'><span>Conclusão grátis de treinamento</span><b>'+vipTempo(a.gratisSeg*RULES.gratis.filas.train.fator)+'</b></li><li'+(b?' class="melhora"':'')+'><span>Itens na presença do dia</span><b>'+q+(q===1?' tipo':' tipos')+'</b></li></ul></div></div>'
}
const vipDias=ms=>{const h=Math.ceil(ms/3600000),d=Math.floor(h/24);return d>=2?d+' dias':h>1?h+' horas':Math.max(1,Math.ceil(ms/60000))+' min'}
function vipHistorico(h){
  const v=h.pontos?(h.pontos>0?'+':'−')+Math.abs(h.pontos).toLocaleString('pt-BR')+' pts':'',tempo=h.ms?'+'+vipDias(h.ms):''
  return '<li'+(h.pontos<0?' class="menos"':'')+'><span>'+esc(h.origem)+'<small>'+dataHora(h.t)+'</small></span><b>'+[v,tempo].filter(Boolean).join(' · ')+'</b></li>'
}
function vipTela(){
  if(!vipPronto())return
  show(()=>{
    const v=vipView(s),n=v.nivel,base=vipDados(n).pontos,max=v.proximo===null,F=VIP.fontes
    const prox=max?null:n+1,alvo=max?1:v.proximo-base,atual=max?1:Math.max(0,v.pontos-base)
    return ['Privilégio VIP',
      '<div class="vip-topo">'+vipEmblema(n,'vip-grande'+(v.ativo?'':' apagado'))+'<div><b>VIP '+n+'</b><small>'+v.pontos.toLocaleString('pt-BR')+' pontos acumulados</small><progress max="'+Math.max(1,alvo)+'" value="'+atual+'"></progress><small>'+(max?'Nível máximo alcançado':'Faltam '+Math.max(0,v.proximo-v.pontos).toLocaleString('pt-BR')+' para o VIP '+prox)+'</small></div></div>'+
      '<div class="vip-ativacao '+(v.ativo?'on':'off')+'"><i></i><span><b>'+(v.ativo?'VIP ativo':'VIP inativo')+'</b><small>'+(v.ativo?'Vence em '+vipDias(v.restante)+' · '+dataHora(v.venceEm):(v.venceEm?'Venceu em '+dataHora(v.venceEm)+'. ':'')+(v.ativo?'':'Complete as tarefas do dia para reativar. ')+'Nível, pontos e conclusão grátis continuam seus.')+'</small></span></div>'+
      '<div class="vip-presenca"><b>Presença do dia</b><small>+'+v.presenca+' pontos VIP'+(v.ativo?' e os itens do VIP '+n:'. Os itens voltam com o VIP ativo')+'.</small>'+(v.ativo?itensGrade(v.diario):'')+
      (v.diarioDisponivel?go('Registrar presença','vipDiario()'):'<button type="button" class="go" disabled>Registrada hoje</button>')+'</div>'+
      '<h3 class="subheading">Benefícios do VIP '+n+'</h3>'+vipBeneficios(n,undefined,v.ativo)+
      (max?'':'<h3 class="subheading">No VIP '+prox+'</h3>'+vipBeneficios(prox,n))+
      '<h3 class="subheading">Como ganhar pontos e tempo</h3><ul class="vip-lista"><li><span>Presença<small>uma vez por dia</small></span><b>+'+F.presenca.pontos+'</b></li><li><span>Dia completo<small>terceiro baú das tarefas do dia · +'+F.dia.horas+' h de VIP ativo</small></span><b>+'+F.dia.pontos+'</b></li><li><span>Semana completa<small>terceiro baú semanal · +'+F.semana.horas+' h de VIP ativo</small></span><b>+'+F.semana.pontos+'</b></li><li><span>Capítulos da jornada<small>uma vez cada</small></span><b>+'+F.capitulo.pontos[0]+' a +'+F.capitulo.pontos[F.capitulo.pontos.length-1]+'</b></li></ul>'+
      '<h3 class="subheading">Níveis</h3>'+VIP.niveis.map(x=>'<details class="vip-nivel'+(x.n===n?' atual':x.n<n?' feito':'')+'"><summary>'+vipEmblema(x.n,'vip-mini')+'<span><b>VIP '+x.n+'</b><small>'+(x.pontos?x.pontos.toLocaleString('pt-BR')+' pontos':'Todo reino começa aqui')+'</small></span></summary>'+vipBeneficios(x.n,x.n>1?x.n-1:undefined)+itensGrade(x.diario)+'</details>').join('')+
      '<h3 class="subheading">Histórico</h3>'+(v.historico.length?'<ul class="vip-lista">'+v.historico.sort((a,b)=>b.t-a.t).slice(0,20).map(vipHistorico).join('')+'</ul>':'<p>Nenhum registro ainda.</p>')
    ]
  })
}
let vipOcupado=false
async function vipDiario(){
  if(vipOcupado)return
  vipOcupado=true
  const v=vipView(s),itens={...v.diario}
  try{if(await cmd('vip',{op:'diario'}))fxResumo({itens,vip:v.presenca},'Presença registrada')}finally{vipOcupado=false}
}
function vipSelo(){
  if(!vipPronto())return ''
  const v=vipView(s)
  return '<button type="button" class="vip-selo'+(v.diarioDisponivel?' presente':'')+(v.ativo?'':' inativo')+'" aria-label="VIP '+v.nivel+(v.ativo?', ativo':', inativo')+(v.diarioDisponivel?' · presença do dia disponível':'')+'" onclick="vipTela()">'+vipEmblema(v.nivel,'vip-hud'+(v.ativo?'':' apagado'))+'<b>VIP '+v.nivel+'</b></button>'
}
// Subida de nível: compara com o último nível já comemorado neste aparelho.
function vipConferir(){
  if(!vipPronto()||window.introAtiva||document.querySelector('#loading,#cerimonia,#registro'))return
  const chave='coroasVip_'+s.start,antes=Number(localStorage[chave]??-1),n=vipView(s).nivel
  if(n===antes)return
  localStorage[chave]=n
  if(antes<1||n<antes)return
  document.querySelector('#vipsubiu')?.remove()
  const el=document.createElement('div');el.id='vipsubiu';el.className='sobretela';el.setAttribute('role','dialog');el.setAttribute('aria-label','Nível VIP '+n)
  el.innerHTML='<div class="quadro"><div class="raios"></div>'+(fxReduzido()?vipEmblema(n,'vip-grande sobe'):'<canvas class="vip-forja" role="img" aria-label="VIP '+n+'"></canvas>')+'<div class="vip-depois"><h2>VIP '+n+' alcançado</h2>'+vipBeneficios(n,antes)+'<button type="button" class="go">Continuar</button></div></div>'
  el.querySelector('.go').onclick=el.aoVoltar=()=>el.remove()
  document.body.appendChild(el)
  const forja=el.querySelector('.vip-forja');if(!forja){fxFanfarra();return}
  // O escudo antigo racha e o novo se forma; tocar pula a cena.
  el.classList.add('forjando');vipForja(forja,antes,n,()=>{el.classList.remove('forjando');fxFanfarra()});el.addEventListener('click',()=>forja.pular())
}
setInterval(vipConferir,900)

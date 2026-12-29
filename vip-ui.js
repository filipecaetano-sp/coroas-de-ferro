// VIP: emblema por nível (a moldura enriquece de ferro a ouro e safira; o número é texto), tela de benefícios, presença do dia, ativação e celebração de subida.
// Os números vêm do motor (VIP e vipView); aqui nada é calculado além da apresentação.
const vipPronto=()=>typeof VIP!=='undefined'&&typeof vipView==='function'&&!!s
function vipEmblema(n,cls='vip-emblema'){
  return '<span class="vip-arte '+cls+(n<1?' zero':'')+'" role="img" aria-label="VIP '+n+'">'+portrait('vip_'+Math.max(1,Math.min(10,n)),'')+'<b>'+n+'</b></span>'
}
const vipTempo=seg=>seg>=3600?(seg/3600).toLocaleString('pt-BR',{maximumFractionDigits:1})+' h':seg>=60?Math.round(seg/60)+' min':seg+' s'
const vipPct=v=>'+'+Math.round((v<1?v*100:v))+'%'
const vipDados=n=>VIP.niveis.find(x=>x.n===n)||{n,pontos:0,gratisSeg:FREE_SECONDS,producao:0,diario:{}}
// Tudo o que um nível dá. permanente: não vence; os demais só valem com a ativação em dia. Os valores saem das mesmas regras do motor.
const vipLinhas=n=>{const a=vipDados(n),f=RULES.gratis.filas,q=itensLista(a.diario).reduce((t,[,k])=>t+k,0);return [
  {k:'obra',arte:'medal_build',nome:'Concluir obra e pesquisa de graça',permanente:true,v:a.gratisSeg*f.build.fator,txt:'até '+vipTempo(a.gratisSeg*f.build.fator)},
  {k:'treino',arte:'item_train900',nome:'Concluir treinamento de graça',v:a.gratisSeg*f.train.fator,txt:'até '+vipTempo(a.gratisSeg*f.train.fator)},
  {k:'cura',arte:'item_medkit',nome:'Concluir cura de graça',v:a.gratisSeg*f.heal.fator,txt:'até '+vipTempo(a.gratisSeg*f.heal.fator)},
  {k:'producao',arte:'item_supplies',nome:'Produção de recursos',v:a.producao,txt:vipPct(a.producao)},
  {k:'diario',arte:'item_military',nome:'Itens da presença do dia',v:q,txt:q+(q===1?' item':' itens')},
]}
// Benefícios em dois grupos; anterior destaca o que melhora, novos marca o que acabou de chegar.
function vipBeneficios(n,anterior,ativo=true,novos=false){
  const a=vipLinhas(n),b=anterior===undefined?null:vipLinhas(anterior),linha=(x,i)=>{const sobe=b&&x.v>b[i].v;return '<li class="'+(sobe?'melhora':'')+(novos&&sobe?' novo':'')+'">'+portrait(x.arte,'vip-icone')+'<span>'+x.nome+(novos&&sobe?'<em>Novo</em>':'')+'</span><b>'+x.txt+'</b></li>'}
  const grupo=p=>'<ul class="vip-lista">'+a.map((x,i)=>!!x.permanente===p?linha(x,i):'').join('')+'</ul>'
  return '<div class="vip-dupla"><div class="vip-grupo"><b>Permanente</b>'+grupo(true)+'</div><div class="vip-grupo'+(ativo?'':' parado')+'"><b>Com o VIP ativo'+(ativo?'':' · parado agora')+'</b>'+grupo(false)+'</div></div>'
}
// Nível de agora ao lado de outro: o que sobe fica em verde.
function vipComparar(a,b){
  const x=vipLinhas(a),y=vipLinhas(b)
  return '<table class="vip-compara"><thead><tr><th scope="col"><span class="so-leitor">Benefício</span></th><th scope="col">VIP '+a+'</th><th scope="col">VIP '+b+'</th></tr></thead><tbody>'+
    x.map((l,i)=>'<tr><th scope="row">'+l.nome+'</th><td>'+l.txt.replace('até ','')+'</td><td'+(y[i].v>l.v?' class="sobe"':'')+'>'+y[i].txt.replace('até ','')+'</td></tr>').join('')+'</tbody></table>'
}
// Benefícios recém-chegados ficam marcados por três dias neste aparelho.
const vipNovidade=()=>{try{const x=JSON.parse(localStorage['coroasVipNovo_'+s.start+contaMarca]||'null');return x&&s.t-x.t<259200000&&x.n===vipView(s).nivel?x:null}catch{return null}}
let vipPrevia=0
function vipVer(n){vipPrevia=n;render()}
const vipDias=ms=>{const h=Math.ceil(ms/3600000),d=Math.floor(h/24);return d>=2?d+' dias':h>1?h+' horas':Math.max(1,Math.ceil(ms/60000))+' min'}
function vipHistorico(h){
  const v=h.pontos?(h.pontos>0?'+':'−')+Math.abs(h.pontos).toLocaleString('pt-BR')+' pts':'',tempo=h.ms?'+'+vipDias(h.ms):''
  return '<li'+(h.pontos<0?' class="menos"':'')+'><span>'+esc(h.origem)+'<small>'+dataHora(h.t)+'</small></span><b>'+[v,tempo].filter(Boolean).join(' · ')+'</b></li>'
}
function vipTela(){
  if(!vipPronto())return
  vipPrevia=0
  show(()=>{
    const v=vipView(s),n=v.nivel,base=vipDados(n).pontos,max=v.proximo===null,F=VIP.fontes,num=x=>x.toLocaleString('pt-BR')
    const prox=max?null:n+1,alvo=max?1:v.proximo-base,atual=max?1:Math.max(0,v.pontos-base),novo=vipNovidade(),olha=vipPrevia&&vipPrevia!==n?vipPrevia:prox||n
    const fonte=(nome,nota,valor)=>'<li><span>'+nome+'<small>'+nota+'</small></span><b>'+valor+'</b></li>'
    return ['Privilégio VIP',
      '<div class="vip-topo">'+vipEmblema(n,'vip-grande'+(v.ativo?'':' apagado'))+'<div><b>VIP '+n+'</b>'+
        '<progress aria-label="Progresso para o próximo nível VIP" max="'+Math.max(1,alvo)+'" value="'+atual+'"></progress>'+
        '<small class="vip-pontos">'+(max?num(v.pontos)+' pontos · nível máximo':'<strong>'+num(v.pontos)+'</strong> de '+num(v.proximo)+' pontos')+'</small>'+(max?'':'<small>Faltam '+num(Math.max(0,v.proximo-v.pontos))+' para o VIP '+prox+'</small>')+'</div></div>'+
      '<div class="vip-ativacao '+(v.ativo?'on':'off')+'"><i></i><span><b>'+(v.ativo?'VIP ativo · '+vipDias(v.restante):'VIP inativo')+'</b><small>'+(v.ativo?'Vence em '+dataHora(v.venceEm)+'. Nível e pontos não vencem.':(v.venceEm?'Venceu em '+dataHora(v.venceEm)+'. ':'')+'Complete as tarefas do dia ou da semana para reativar. Nível, pontos e conclusão grátis de obra e pesquisa continuam seus.')+'</small></span></div>'+
      '<div class="vip-presenca"><b>Presença do dia</b><small>+'+v.presenca+' pontos VIP'+(v.ativo?' e os itens do VIP '+n:'. Os itens voltam com o VIP ativo')+'.</small>'+(v.ativo?itensGrade(v.diario):'')+
      (v.diarioDisponivel?go('Registrar presença','vipDiario()'):'<button type="button" class="go" disabled>Registrada hoje</button>')+'</div>'+
      '<h3 class="subheading">Benefícios do VIP '+n+'</h3>'+vipBeneficios(n,novo?novo.antes:undefined,v.ativo,!!novo)+
      '<p class="nota">Grátis elimina só o tempo que falta; o custo de começar continua. Em treino e cura, o tempo poupado num lote desconta do lote seguinte da mesma fila e volta sozinho.</p>'+
      '<h3 class="subheading">Níveis</h3><div class="vip-trilha" role="group" aria-label="Escolher nível para comparar">'+VIP.niveis.map(x=>'<button type="button" class="'+(x.n===n?'atual ':x.n<n?'feito ':'')+(x.n===olha?'olhando':'')+'" aria-pressed="'+(x.n===olha)+'" aria-label="VIP '+x.n+', '+num(x.pontos)+' pontos" onclick="vipVer('+x.n+')">'+vipEmblema(x.n,'vip-mini')+'<small>'+(x.pontos?compactNumber(x.pontos):'0')+'</small></button>').join('')+'</div>'+
      (olha===n?'<p class="nota">'+(max?'Este é o nível máximo.':'Toque em outro nível para comparar.')+'</p>':vipComparar(n,olha)+'<p class="nota">'+(olha>n?'VIP '+olha+' aos '+num(vipDados(olha).pontos)+' pontos: faltam '+num(vipDados(olha).pontos-v.pontos)+'.':'O VIP '+olha+' já ficou para trás.')+' Itens do dia no VIP '+olha+':</p>'+itensGrade(vipDados(olha).diario))+
      '<h3 class="subheading">Como ganhar pontos e tempo</h3><ul class="vip-lista">'+
        fonte('Presença','uma vez por dia','+'+F.presenca.pontos)+fonte('Dia completo','terceiro baú das tarefas do dia · +'+F.dia.horas+' h de VIP ativo','+'+F.dia.pontos)+
        fonte('Semana completa','terceiro baú semanal · +'+F.semana.horas+' h de VIP ativo','+'+F.semana.pontos)+fonte('Semana de caça','os três contratos da semana no Pavilhão','+'+F.cacada.pontos)+
        fonte('Invasão repelida','última meta da invasão, uma vez por semana','+'+F.evento.pontos)+fonte('Conquistas do perfil','uma vez cada','+'+F.conquista.pontos)+
        fonte('Capítulos da jornada','uma vez cada','+'+F.capitulo.pontos[0]+' a +'+F.capitulo.pontos[F.capitulo.pontos.length-1])+fonte('Primeira queda de um chefe','uma vez cada','+'+F.encontro.pontos[0]+' e +'+F.encontro.pontos[1])+'</ul>'+
      '<h3 class="subheading">Histórico</h3>'+(v.historico.length?'<ul class="vip-lista">'+v.historico.sort((a,b)=>b.t-a.t).slice(0,20).map(vipHistorico).join('')+'</ul>':'<p>Nenhum registro ainda.</p>')
    ]
  },true,'vipTela')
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
  if(cenaParada||!vipPronto()||window.introAtiva||document.querySelector('#loading,#cerimonia,#registro'))return
  const chave='coroasVip_'+s.start+contaMarca,antes=Number(localStorage[chave]??-1),n=vipView(s).nivel
  if(n===antes)return
  localStorage[chave]=n
  if(antes<1||n<antes)return
  localStorage['coroasVipNovo_'+s.start+contaMarca]=JSON.stringify({n,antes,t:s.t})
  document.querySelector('#vipsubiu')?.remove()
  const el=document.createElement('div');el.id='vipsubiu';el.className='sobretela celebracao';el.setAttribute('aria-modal','true');el.setAttribute('role','dialog');el.setAttribute('aria-label','Nível VIP '+n)
  el.innerHTML='<div class="quadro"><div class="raios"></div>'+(fxReduzido()?vipEmblema(n,'vip-grande sobe'):'<canvas class="vip-forja" role="img" aria-label="VIP '+n+'"></canvas>')+'<div class="vip-depois"><h2>VIP '+n+' alcançado</h2>'+vipBeneficios(n,antes)+'<button type="button" class="go">Continuar</button></div></div>'
  el.querySelector('.go').onclick=el.aoVoltar=()=>el.remove()
  document.body.appendChild(el);el.querySelector('.go').focus({preventScroll:true})
  const forja=el.querySelector('.vip-forja');if(!forja){fxFanfarra();return}
  // O escudo antigo racha e o novo se forma; tocar pula a cena.
  el.classList.add('forjando');vipForja(forja,antes,n,()=>{el.classList.remove('forjando');fxFanfarra()});el.addEventListener('click',()=>forja.pular())
}
setInterval(vipConferir,900)

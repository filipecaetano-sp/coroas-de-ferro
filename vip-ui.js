// VIP: emblema vetorial por nível, tela de benefícios, presente diário e celebração de subida.
// Os números vêm do motor (VIP e vipView); aqui nada é calculado além da apresentação.
const vipPronto=()=>typeof VIP!=='undefined'&&typeof vipView==='function'&&!!s
const VIP_METAIS=[['#8d9098','#4b4e56','#d7dae0'],['#c08a52','#6d4322','#f0cd9c'],['#b9c3cc','#5d6873','#f4f8fb'],['#e2b85c','#8a6420','#fff0be'],['#f0c96a','#7c2f2b','#fff6d4']]
function vipEmblema(n,cls='vip-emblema'){
  const [m,e,l]=VIP_METAIS[n<1?0:n<4?1:n<7?2:n<10?3:4],id='vg'+n
  const pontas=n<1?'':'<path fill="url(#'+id+')" stroke="'+e+'" stroke-width="1.5" d="M17 17l2-12 7 7 6-10 6 10 7-7 2 12z"/>'+(n>=4?'<circle cx="32" cy="3" r="2.4" fill="'+l+'"/>':'')+(n>=7?'<circle cx="19" cy="6" r="2" fill="'+l+'"/><circle cx="45" cy="6" r="2" fill="'+l+'"/>':'')
  let folhas=''
  for(let i=0;i<Math.min(5,Math.floor(n/2));i++)for(const lado of [1,-1])folhas+='<ellipse cx="'+(32-lado*(25-i*i*.7))+'" cy="'+(52-i*8)+'" rx="2.6" ry="6" fill="'+m+'" stroke="'+e+'" transform="rotate('+(-lado*(42-i*11))+' '+(32-lado*(25-i*i*.7))+' '+(52-i*8)+')"/>'
  return '<svg class="'+cls+'" viewBox="0 0 64 64" role="img" aria-label="VIP '+n+'"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+l+'"/><stop offset=".45" stop-color="'+m+'"/><stop offset="1" stop-color="'+e+'"/></linearGradient></defs>'+
    folhas+pontas+'<path fill="url(#'+id+')" stroke="#241608" stroke-width="2" d="M14 17h36v22c0 12-10 19-18 23-8-4-18-11-18-23z"/><path fill="'+(n>=10?'#5a1f22':'#2a2018')+'" stroke="'+l+'" stroke-width="1" d="M19 21h26v18c0 8-7 14-13 17-6-3-13-9-13-17z"/><text x="32" y="44" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="'+(n>9?18:22)+'" fill="'+l+'">'+n+'</text></svg>'
}
const vipTempo=seg=>seg>=3600?(seg/3600).toLocaleString('pt-BR',{maximumFractionDigits:1})+' h':seg>=60?Math.round(seg/60)+' min':seg+' s'
const vipPct=v=>'+'+Math.round((v<1?v*100:v))+'%'
const vipDados=n=>VIP.niveis.find(x=>x.n===n)||{n,pontos:0,gratisSeg:FREE_SECONDS,producao:0,diario:{}}
function vipBeneficios(n,anterior){
  const a=vipDados(n),b=anterior===undefined?null:vipDados(anterior),muda=k=>b&&a[k]!==b[k]?' class="melhora"':''
  return '<ul class="vip-lista"><li'+muda('gratisSeg')+'><span>Conclusão grátis de obra</span><b>'+vipTempo(a.gratisSeg)+'</b></li><li'+muda('producao')+'><span>Produção de recursos</span><b>'+vipPct(a.producao)+'</b></li><li><span>Presente diário</span><b>'+itensLista(a.diario).length+(itensLista(a.diario).length===1?' item':' itens')+'</b></li></ul>'
}
function vipTela(){
  if(!vipPronto())return
  show(()=>{
    const v=vipView(s),n=v.nivel,base=vipDados(n).pontos,max=v.proximo===null
    const prox=max?null:n+1,alvo=max?1:vipDados(n+1).pontos-base,atual=max?1:Math.max(0,v.pontos-base)
    return ['Privilégio VIP',
      '<div class="vip-topo">'+vipEmblema(n,'vip-grande')+'<div><b>VIP '+n+'</b><small>'+v.pontos.toLocaleString('pt-BR')+' pontos</small><progress max="'+Math.max(1,alvo)+'" value="'+atual+'"></progress><small>'+(max?'Nível máximo alcançado':'Faltam '+Math.max(0,vipDados(n+1).pontos-v.pontos).toLocaleString('pt-BR')+' para o VIP '+prox)+'</small></div></div>'+
      '<h3 class="subheading">Benefícios atuais</h3>'+vipBeneficios(n)+
      '<div class="invReserve"><b>Presente diário do VIP '+n+'</b>'+(itensLista(v.diario).length?itensGrade(v.diario):'<small>Este nível ainda não tem presente diário.</small>')+
      (v.diarioDisponivel?go('Receber presente diário','vipDiario()'):itensLista(v.diario).length?'<small>Recebido. Volte amanhã.</small>':'')+'</div>'+
      (max?'':'<h3 class="subheading">No VIP '+prox+'</h3>'+vipBeneficios(prox,n))+
      '<h3 class="subheading">Níveis do reino</h3>'+VIP.niveis.filter(x=>x.n>0).map(x=>'<details class="vip-nivel'+(x.n===n?' atual':x.n<n?' feito':'')+'"><summary>'+vipEmblema(x.n,'vip-mini')+'<span><b>VIP '+x.n+'</b><small>'+x.pontos.toLocaleString('pt-BR')+' pontos</small></span></summary>'+vipBeneficios(x.n,x.n-1)+itensGrade(x.diario)+'</details>').join('')+
      '<h3 class="subheading">Histórico de pontos</h3>'+((v.historico||[]).length?'<ul class="vip-lista">'+v.historico.slice().sort((a,b)=>b.t-a.t).slice(0,20).map(h=>'<li><span>'+esc(h.origem)+'<small>'+dataHora(h.t)+'</small></span><b>+'+h.pontos.toLocaleString('pt-BR')+'</b></li>').join('')+'</ul>':'<p>Nenhum ponto registrado ainda.</p>')
    ]
  })
}
let vipOcupado=false
async function vipDiario(){
  if(vipOcupado)return
  vipOcupado=true
  const itens={...vipView(s).diario}
  try{if(await cmd('vip',{op:'diario'}))fxResumo({itens},'Presente diário VIP')}finally{vipOcupado=false}
}
function vipSelo(){
  if(!vipPronto())return ''
  const v=vipView(s)
  return '<button type="button" class="vip-selo'+(v.diarioDisponivel?' presente':'')+'" aria-label="VIP '+v.nivel+(v.diarioDisponivel?' · presente diário disponível':'')+'" onclick="vipTela()">'+vipEmblema(v.nivel,'vip-hud')+'<b>VIP '+v.nivel+'</b></button>'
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
  el.innerHTML='<div class="quadro"><div class="raios"></div>'+vipEmblema(n,'vip-grande sobe')+'<h2>VIP '+n+' alcançado</h2>'+vipBeneficios(n,antes)+'<button type="button" class="go">Continuar</button></div>'
  el.querySelector('.go').onclick=()=>el.remove()
  document.body.appendChild(el);fxFanfarra();fxParticulas(innerWidth/2,innerHeight*.3,60)
}
setInterval(vipConferir,900)

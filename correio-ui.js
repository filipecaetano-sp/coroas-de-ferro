// Correio: sistema e presentes (s.post) e relatórios militares (s.mail). Só abas que funcionam.
const postPronto=()=>typeof postView==='function'&&!!s
const dataHora=t=>new Date(t).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})+' · '+new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})
let correioAba='sistema',correioAberta=null,correioOcupado=false
const correioVazio={mensagens:[],naoLidas:0,pendentes:0}
const correioDados=()=>postPronto()?postView(s):correioVazio
// Mensagens do reino ainda não lidas somadas aos relatórios não lidos.
function unreadMail(){readReportSet();return s.mail.filter(m=>!seenReports.has(reportKey(m))).length+correioDados().naoLidas}
function correioPendente(){return correioDados().pendentes}
const temAnexo=m=>itensLista(m.itens).length>0
async function correioCmd(payload){
  if(correioOcupado)return false
  correioOcupado=true
  try{return await cmd('post',payload)}finally{correioOcupado=false}
}
function mail(){
  mailPage=0;correioAberta=null
  const d=correioDados()
  correioAba=!postPronto()?'militar':d.mensagens.some(m=>temAnexo(m)&&!m.resgatado)?'presentes':d.naoLidas?'sistema':correioAba
  show(correioPainel,true,'mail')
}
function correioIr(aba){correioAba=aba;mailPage=0;render();aside.scrollTop=0}
const correioDaAba=(m,aba)=>aba==='presentes'?m.cat==='presentes'||temAnexo(m):m.cat===aba&&!temAnexo(m)
function correioAbas(){
  readReportSet()
  const d=correioDados(),rel=s.mail.filter(m=>!seenReports.has(reportKey(m))).length
  const abas=(postPronto()?[['sistema','Sistema',d.mensagens.filter(m=>!m.lido&&correioDaAba(m,'sistema')).length],['presentes','Presentes',d.mensagens.filter(m=>correioDaAba(m,'presentes')&&(!m.resgatado||!m.lido)).length]]:[]).concat([['militar','Relatórios militares',rel+d.mensagens.filter(m=>!m.lido&&correioDaAba(m,'militar')).length]])
  return '<div class="co-abas" role="tablist">'+abas.map(([k,n,c])=>'<button type="button" role="tab" aria-selected="'+(k===correioAba)+'" class="'+(k===correioAba?'ativa':'')+'" onclick="correioIr(\''+k+'\')">'+n+(c?'<i>'+c+'</i>':'')+'</button>').join('')+'</div>'
}
function correioLinha(m,i){
  const presente=temAnexo(m)&&!m.resgatado
  return '<button type="button" class="co-linha'+(m.lido?'':' nova')+(presente?' presente':'')+(m.importante?' importante':'')+'" onclick="correioAbrir('+i+')"><span class="co-selo '+(temAnexo(m)?(m.resgatado?'aberto':'bau'):'carta')+'"></span><span class="list-text"><span class="list-title">'+(m.importante?'<em>Importante</em> ':'')+esc(m.titulo)+'</span><small>'+esc(m.de)+' · '+dataHora(m.t)+(presente?' · presente a coletar':temAnexo(m)?' · coletado':'')+'</small></span><span class="list-chevron">›</span></button>'
}
function correioPainel(){
  const d=correioDados(),lista=d.mensagens.slice().sort((a,b)=>b.t-a.t),daAba=lista.filter(m=>correioDaAba(m,correioAba))
  const temLidas=lista.some(m=>m.lido&&!(temAnexo(m)&&!m.resgatado))
  let corpo='',acoes=''
  if(correioAba==='militar'){
    readReportSet()
    const linhas=daAba.map(m=>correioLinha(m,lista.indexOf(m))).join('')+s.mail.slice(mailPage*20,mailPage*20+20).map((m,j)=>'<button type="button" class="co-linha'+(seenReports.has(reportKey(m))?'':' nova')+'" onclick="detail('+(mailPage*20+j)+')">'+(m.alvo?'<span class="co-caca">'+portrait(cacaArte(m.alvo.e),'')+'</span>':'<span class="co-selo guerra"></span>')+'<span class="list-text"><span class="list-title">'+esc(m.title)+(m.alvo?' · '+esc(cacaNome(m.alvo.e))+' '+m.alvo.n:'')+'</span><small>'+dataHora(m.t)+' · '+esc(m.p)+' · '+esc(m.q)+'</small></span><span class="list-chevron">›</span></button>').join('')
    corpo=(s.estates.notices.length?btn('Fronteiras · '+s.estates.notices.length,'newsUI()'):'')+(linhas||'<div class="invEmpty co-vazio"><b>Nenhum relatório</b><p>Os relatórios aparecem aqui depois da primeira marcha.</p></div>')+
      (s.mail.length>20?row(btn('Anterior','mailPage=Math.max(0,mailPage-1);render()'),'<span>Página '+(mailPage+1)+' / '+Math.ceil(s.mail.length/20)+'</span>',btn('Próxima','mailPage=Math.min(Math.ceil(s.mail.length/20)-1,mailPage+1);render()')):'')
    acoes=(s.mail.length?btn('Ler tudo','relatoriosLer()'):'')+(s.mail.length&&postPronto()?btn('Apagar lidos','relatoriosApagarLidos()'):'')
  }else{
    corpo=daAba.map(m=>correioLinha(m,lista.indexOf(m))).join('')||'<div class="invEmpty co-vazio"><b>'+(correioAba==='presentes'?'Nenhum presente':'Nenhuma mensagem')+'</b><p>'+(correioAba==='presentes'?'Presentes do reino chegam aqui e esperam por você.':'Avisos do reino aparecem aqui.')+'</p></div>'
    acoes=(d.naoLidas?btn('Ler tudo',"correioCmd({op:'lerTudo'})"):'')+(temLidas?btn('Apagar lidas','correioApagarLidas()'):'')
  }
  return ['Correio',correioAbas()+(d.pendentes&&correioAba!=='militar'?go('COLETAR TUDO','correioColetarTudo()'):'')+'<div class="co-lista">'+corpo+'</div>'+(acoes?'<div class="co-acoes">'+acoes+'</div>':'')]
}
function correioAbrir(i){
  const m=correioDados().mensagens.slice().sort((a,b)=>b.t-a.t)[i]
  if(!m)return
  correioAberta=m.id
  show(correioDetalhe,true,'correioAbrir')
  if(!m.lido)correioCmd({op:'ler',id:m.id})
}
function correioDetalhe(){
  const m=correioDados().mensagens.find(x=>x.id===correioAberta)
  if(!m)return ['Correio','<div class="invEmpty"><b>Mensagem removida</b></div>'+btn('Voltar ao correio','prev()')]
  const anexo=temAnexo(m),pendente=anexo&&!m.resgatado
  return ['Mensagem','<article class="co-carta">'+(m.importante?'<em>Importante</em>':'')+'<h3>'+esc(m.titulo)+'</h3><small>'+esc(m.de)+' · '+dataHora(m.t)+(m.expira?' · expira em '+dataHora(m.expira):'')+'</small><p>'+esc(m.texto)+'</p></article>'+
    (anexo?'<h3 class="subheading">'+(pendente?'Presentes anexados':'Presentes já coletados')+'</h3><div class="'+(pendente?'':'coletados')+'">'+itensGrade(m.itens)+'</div>':'')+
    (pendente?go('Coletar','correioColetar()')+'<small class="co-nota">Esta mensagem fica protegida até o presente ser coletado.</small>':btn('Apagar mensagem','correioApagar()','destructive'))+btn('Voltar ao correio','prev()')]
}
// A coleta é gravada pelo comando; o resumo e o voo dos ícones vêm só depois.
async function correioColetar(){
  const m=correioDados().mensagens.find(x=>x.id===correioAberta)
  if(!m||m.resgatado)return
  const itens={...m.itens}
  if(await correioCmd({op:'coletar',id:m.id}))fxResumo({itens},'Presente recebido')
}
async function correioColetarTudo(){
  const soma={}
  for(const m of correioDados().mensagens)if(!m.resgatado)for(const [id,n] of itensLista(m.itens))soma[id]=(soma[id]||0)+n
  if(await correioCmd({op:'coletarTudo'}))fxResumo({itens:soma},'Presentes recebidos')
}
async function correioApagar(){
  if(!await perguntar({titulo:'Apagar esta mensagem?',ok:'Apagar',perigo:true}))return
  const id=correioAberta
  if(await correioCmd({op:'apagar',id}))prev()
}
async function correioApagarLidas(){
  if(await perguntar({titulo:'Apagar as mensagens lidas?',texto:'Presentes ainda não coletados são mantidos.',ok:'Apagar',perigo:true}))await correioCmd({op:'apagarLidas'})
}
async function relatorioApagar(m){
  if(!postPronto()||!await perguntar({titulo:'Apagar este relatório?',ok:'Apagar',perigo:true}))return
  if(await correioCmd({op:'apagarRelatorio',t:m.t,id:m.id,titulo:m.title}))prev()
}
function relatoriosLer(){
  readReportSet();const todos=s.mail.map(reportKey);seenReports=new Set(todos)
  try{localStorage['coroasRead_'+seenCampaign]=JSON.stringify(todos)}catch{}
  lastHud='';hud();render()
}
async function relatoriosApagarLidos(){
  readReportSet()
  const lidos=s.mail.filter(m=>seenReports.has(reportKey(m)))
  if(!lidos.length)return toast('Nenhum relatório lido')
  if(!await perguntar({titulo:'Apagar os relatórios lidos?',texto:lidos.length+(lidos.length>1?' relatórios serão apagados.':' relatório será apagado.'),ok:'Apagar',perigo:true}))return
  for(const m of lidos)if(!await correioCmd({op:'apagarRelatorio',t:m.t,id:m.id,titulo:m.title}))break
  render()
}

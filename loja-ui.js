// Loja Real, carteira e guarda-roupa. Preço, limite e entrega são de loja.ts; aqui só tela, prévia e o fluxo de pacotes do servidor.
// Partida local: os pacotes aparecem com preço e conteúdo, sem botão de compra, porque não existe cobrança nesta versão.
let lojaCat='',lojaRaridade='comum',lojaQtd=1,lojaPedidos=null,lojaOcupada=false
const lojaVenda=()=>window.testServer&&gateway.pagamentos?.ligado===true
const lojaSaldo=()=>s.carteira?.saldo||0
const moedaHtml=(n,cls='')=>'<span class="mr '+cls+'">'+portrait('moeda_real_p','')+'<b>'+Number(n).toLocaleString('pt-BR')+'</b></span>'
const lojaSeloRaridade=r=>'<em class="lj-raro r-'+r+'">'+LOJA_RARIDADES[r]+'</em>'
const lojaNomeItem=id=>itemsById[id]?.name||id
const lojaArte=p=>p.item?'item_'+(itemsById[p.item]?.art||p.item):p.arte
const lojaNome=p=>p.item?lojaNomeItem(p.item):p.nome
// Molduras aparecem em volta do retrato do próprio jogador; o resto, pela arte do produto.
const lojaFigura=(p,cls='')=>p.grupo==='molduras'?avatarHtml({...avatarDe(s),moldura:p.id.split(':').at(-1)},'lj-mold '+cls):portrait(lojaArte(p),cls)
function lojaCabeca(){
  const c=s.carteira,amb=c?.ambiente==='ensaio'?'Carteira de ensaio: moedas de teste, sem valor.':c?.ambiente==='local'?'Partida local neste aparelho.':''
  return '<div class="lj-saldo">'+portrait('moeda_real','')+'<div><small>Moedas Reais</small><b>'+lojaSaldo().toLocaleString('pt-BR')+'</b>'+(c?.divida?'<small class="erro">'+c.divida.toLocaleString('pt-BR')+' a devolver de um reembolso</small>':amb?'<small>'+amb+'</small>':'')+'</div>'+
    '<div class="lj-atalhos"><button type="button" class="peca" onclick="lojaLivroUI()">Extrato</button><button type="button" class="peca" onclick="guardaRoupaUI()">Guarda-roupa</button></div></div>'
}
function lojaUI(cat=''){
  if(!s.perfil||!s.carteira)return toast('A Loja Real abre depois do registro do governante.')
  lojaRetoma()
  if(cat)return lojaCategoria(cat)
  show(()=>['Loja Real',lojaCabeca()+cofreFaixa()+
    '<div class="lj-cats">'+LOJA_CATEGORIAS.map(c=>{const n=c.id==='recompensas'?lojaAvisos(s):0;return '<button type="button" class="peca lj-cat" onclick="lojaCategoria(\''+c.id+'\')">'+(c.arte.startsWith('moldura_')?avatarHtml({...avatarDe(s),moldura:c.arte.slice(8)},'lj-mold'):portrait(c.arte,''))+'<span>'+c.nome+'</span>'+(n?navCount(n,true):'')+'</button>'}).join('')+'</div>'+
    '<details><summary>Como conseguir Moeda Real</summary><p class="nota">Moeda Real é rara: vem de conquistas, de poucos eventos e dos Pacotes Reais. Tudo que a jornada exige continua disponível sem ela. Não pode ser trocada nem enviada a outro reino.</p></details>'],true,'lojaUI')
}
const LOJA_NOTAS={molduras:'Molduras não dão poder. As de mérito, no guarda-roupa, só se conquistam jogando.',governante:'Aparência do governante no perfil, no chat e nas classificações.',cosmeticos:'Rastros e chegadas das suas marchas no mapa, vistos por quem estiver olhando.',
  castelo:'Fogo, portão e monumento da sua cidade.',estandartes:'Símbolos novos para o brasão e estandartes vivos.',ofertas:'Sempre abertas e sem contagem regressiva. O desconto é sobre a soma dos preços avulsos desta mesma loja.',
  teletransportes:'Também saem de missões e da loja da aliança.',protecoes:'A proteção cai se você atacar outro reino.'}
function lojaCotaTexto(cat){
  const l={aceleradores:['aceleracao'],suprimentos:['suprimento','vigor'],protecoes:['protecao'],ofertas:['aceleracao','suprimento','vigor','protecao']}[cat];if(!l)return ''
  return '<div class="lj-cotas">'+l.map(id=>{const c=LOJA.cotas[id];return ['semana','mes'].filter(t=>c[t]).map(t=>{const u=lojaUso(s,'c:'+id,t);return '<span>'+c.nome[0].toUpperCase()+c.nome.slice(1)+' '+(t==='semana'?'na semana':'no mês')+'<b>'+u+' de '+c[t]+' '+c.unidade+'</b><progress max="'+c[t]+'" value="'+u+'"></progress></span>'}).join('')}).join('')+'</div>'
}
function lojaCategoria(cat){
  lojaCat=cat;if(cat==='molduras')lojaRaridade='comum'
  show(()=>{
    const c=LOJA_CATEGORIAS.find(c=>c.id===lojaCat),corpo=lojaCat==='pacotes'?lojaPacotes():lojaCat==='recompensas'?lojaRecompensas():lojaLista(lojaCat)
    return [c.nome,'<div class="lj-faixa">'+moedaHtml(lojaSaldo())+'<button type="button" class="peca" onclick="lojaUI()">Todas as categorias</button></div>'+(LOJA_NOTAS[lojaCat]?'<p class="nota">'+LOJA_NOTAS[lojaCat]+'</p>':'')+corpo]
  },true,'lojaCategoria')
}
function lojaLista(cat){
  let l=LOJA_PRODUTOS.filter(p=>p.cat===cat),abas=''
  // Quarenta molduras: uma raridade por vez, para não montar tudo de uma vez.
  if(cat==='molduras'){abas='<div class="lj-raridades" role="tablist" aria-label="Raridade">'+Object.entries(LOJA_RARIDADES).map(([id,n])=>'<button type="button" role="tab" class="r-'+id+(id===lojaRaridade?' ativa':'')+'" aria-selected="'+(id===lojaRaridade)+'" onclick="lojaRaridade=\''+id+'\';render()">'+n+'</button>').join('')+'</div>';l=l.filter(p=>p.raridade===lojaRaridade)}
  const cartao=p=>{
    const {preco,cheio}=lojaPreco(s,p),cabe=lojaCabe(s,p),meu=cabe.code==='OWNED',usa=meu&&lojaEquipado(p)
    return '<button type="button" class="peca lj-item'+(p.raridade?' r-'+p.raridade:'')+(meu?' meu':cabe.max<1?' esgotado':'')+'" onclick="lojaProduto(\''+p.id+'\')">'+lojaFigura(p)+'<b>'+esc(lojaNome(p))+'</b>'+
      (p.oferta&&cheio>preco?'<small>'+(p.cofre?'Poupe '+(cheio-preco)+' moedas':p.desconto+'% abaixo dos avulsos')+'</small>':'')+(meu?'<span class="lj-tem">'+(usa?'Em uso':'Você tem')+'</span>':cabe.max<1?'<span class="lj-tem fim">'+(cabe.code==='SHOP_LIMIT'?'Limite alcançado':'Indisponível')+'</span>':moedaHtml(preco,preco>lojaSaldo()?'falta':''))+'</button>'
  }
  // Categorias com mais de um tipo ganham subtítulo.
  const grupos=[...new Set(l.map(p=>p.grupo||''))]
  return abas+lojaCotaTexto(cat)+grupos.map(q=>(grupos.length>1?'<h3 class="subheading">'+LOJA_GRUPOS[q][1]+'</h3>':'')+'<div class="lj-grade">'+l.filter(p=>(p.grupo||'')===q).map(cartao).join('')+'</div>').join('')
}
// ---------- produto ----------
const LOJA_CAMPO=Object.fromEntries(Object.entries(VISUAL_CAMPOS).map(([campo,grupo])=>[grupo,campo]))
const cosmeticoEmUso=(grupo,id)=>grupo==='molduras'?s.perfil.moldura===id:grupo==='retratos'?s.perfil.retrato===id:grupo==='simbolos'?s.perfil.brasao.simbolo===id:grupo==='titulos'?s.perfil.titulo===id:(s.perfil.visual||{})[LOJA_CAMPO[grupo]]===id
const lojaEquipado=p=>p.unico&&cosmeticoEmUso(...p.cosmeticos[0])
const cosmeticoCena=grupo=>['luzes','portoes','pracas'].includes(grupo)?'cidade':['marchas','chegadas','estandartes_vivos'].includes(grupo)?'mapa':''
function cosmeticoPrevia(grupo,id){
  const x=perfilItem(grupo,id),p=perfilPublico(s,s)
  if(grupo==='molduras')return '<div class="lj-previa">'+avatarHtml({...avatarDe(s),moldura:id},'lj-grande')+'</div>'
  if(grupo==='retratos')return '<div class="lj-previa">'+retratoMoldura(x.arte,s.perfil.moldura,'lj-grande')+'</div>'
  if(['cores_titulo','fundos','estandartes_vivos'].includes(grupo))return '<div class="lj-previa larga">'+perfilCartao({...p,titulo:p.titulo||'Título honorífico',visual:{...p.visual,[LOJA_CAMPO[grupo]]:id}},governorArt(s))+'</div>'
  if(grupo==='simbolos')return '<div class="lj-previa">'+brasaoImg({...s.perfil.brasao,simbolo:id},'lj-brasao',240)+'</div>'
  return '<div class="lj-previa'+(!fxReduzido()&&['epica','lendaria','imperial'].includes(x.raridade)?' realce':'')+'">'+portrait(x.arte,'lj-arte')+'</div>'
}
function lojaProduto(id,origem=""){
  const p=LOJA_POR_ID[id];if(!p)return
  lojaQtd=1
  show(()=>{
    const {preco,cheio}=lojaPreco(s,p),cabe=lojaCabe(s,p),meu=cabe.code==='OWNED';lojaQtd=Math.max(1,Math.min(lojaQtd,Math.max(1,cabe.max)))
    const total=preco*lojaQtd,falta=total-lojaSaldo(),[grupo,cid]=p.unico?p.cosmeticos[0]:[],d=p.item&&itemsById[p.item]
    const conteudo=p.oferta?'<h3 class="subheading">Conteúdo</h3>'+(p.itens?itensGrade(p.itens):'')+(p.cosmeticos?'<div class="lj-grade">'+p.cosmeticos.map(([g,i])=>{const c=lojaCosmetico(g,i);return '<div class="peca lj-item r-'+c.raridade+(lojaTem(s,[g,i])?' meu':'')+'">'+lojaFigura({grupo:g,id:i,arte:c.arte})+'<b>'+esc(c.nome)+'</b>'+(lojaTem(s,[g,i])?'<span class="lj-tem">Já é seu</span>':moedaHtml(c.preco))+'</div>'}).join('')+'</div>':''):''
    const limites=['semana','mes'].filter(t=>p[t]).map(t=>'<li>Limite '+(t==='semana'?'semanal':'mensal')+': '+lojaUso(s,'p:'+p.id,t)+' de '+p[t]+'</li>').join('')
    return [lojaNome(p),
      (p.unico?cosmeticoPrevia(grupo,cid):'<div class="lj-previa">'+portrait(lojaArte(p),'lj-arte')+'</div>')+
      '<div class="lj-ficha">'+(p.raridade?lojaSeloRaridade(p.raridade):'')+(p.unico?'<em class="lj-raro">'+LOJA_GRUPOS[grupo][1]+'</em>':'')+'<p>'+esc(p.descricao||d?.description||'')+'</p></div>'+
      conteudo+(p.exige||limites||p.item?'<ul class="lj-regras">'+(p.exige?'<li>Castelo '+p.exige+' ou mais</li>':'')+limites+(p.item?'<li>Na mochila: '+itemCount(s,p.item)+'</li>':'')+'</ul>':'')+
      (p.unico?'<p class="nota">Aparência: não dá poder, recurso nem velocidade. É sua para sempre nesta conta.</p>':'')+
      (p.unico&&cosmeticoCena(grupo)?btn(cosmeticoCena(grupo)==='cidade'?'Ver na minha cidade':'Ver no mapa',"visualTesta('"+grupo+"','"+cid+"')"):'')+
      (meu&&p.unico?cosmeticoBotao(grupo,cid):
        (cabe.max>1?'<div class="ct-passo"><button type="button" class="peca" aria-label="Menos" '+(lojaQtd<2?'disabled ':'')+'onclick="lojaQtd--;render()">−</button><b>'+lojaQtd+'<small>até '+cabe.max+' agora</small></b><button type="button" class="peca" aria-label="Mais" '+(lojaQtd>=cabe.max?'disabled ':'')+'onclick="lojaQtd++;render()">+</button></div>':'')+
        '<div class="lj-total"><span>Total'+(p.oferta&&cheio>preco?'<small>Avulsos: '+(cheio*lojaQtd).toLocaleString('pt-BR')+'</small>':'')+'</span>'+moedaHtml(total,falta>0?'falta':'')+'</div>'+
        (cabe.max<1?'<p class="erro">'+esc(cabe.motivo)+'</p>':falta>0?'<p class="erro">Faltam '+lojaMoedas(falta)+'.</p>'+btn('Como conseguir Moedas Reais',"lojaCategoria('recompensas')"):go('Comprar',"lojaComprar('"+p.id+"')")))+(origem?btn('Voltar · '+esc(origem),'prev()'):'')]
  },true,'lojaProduto')
}
const cosmeticoBotao=(grupo,id)=>{const usa=cosmeticoEmUso(grupo,id),fixo=['molduras','retratos','simbolos'].includes(grupo);return usa?(fixo?'<button type="button" class="go" disabled>Em uso</button>':btn('Desequipar',"cosmeticoUsar('"+grupo+"','')")):go('Equipar',"cosmeticoUsar('"+grupo+"','"+id+"')")}
async function cosmeticoUsar(grupo,id){
  const nome=id&&perfilItem(grupo,id).nome,campos=grupo==='molduras'?{moldura:id}:grupo==='retratos'?{retrato:id}:grupo==='simbolos'?{brasao:{simbolo:id}}:{visual:{[LOJA_CAMPO[grupo]]:id}}
  if(await perfilSalvar(campos,id?nome+' em uso':'Aparência retirada')){cityKey='';cityState=null;avatarMudou()}
}
async function lojaComprar(id){
  const p=LOJA_POR_ID[id],n=lojaQtd,{preco}=lojaPreco(s,p),total=preco*n,saldo=lojaSaldo()
  if(lojaOcupada||total>saldo)return
  if(!await perguntar({titulo:'Confirmar compra',texto:lojaNome(p)+(n>1?' × '+n:''),itens:['Preço: '+lojaMoedas(total),'Saldo depois: '+lojaMoedas(saldo-total)],ok:'Comprar'}))return
  lojaOcupada=true
  // O preço visto vai junto: se a regra mudou enquanto a tela estava aberta, o motor recusa em vez de cobrar outro valor.
  try{if(await cmd('loja',{op:'comprar',produto:id,n,preco:total}))lojaEntrou({titulo:'Compra concluída',nota:lojaNome(p)+(n>1?' × '+n:''),art:lojaArte(p)})}finally{lojaOcupada=false}
}
function lojaEntrou(a){tocar('recompensa');vibrar(25);fxAnunciar(a);if(!fxReduzido())fxParticulas(innerWidth/2,innerHeight*.36,26)}
// ---------- recompensas gratuitas ----------
function lojaRecompensas(){
  const linha=g=>{
    const arte=g.arte||'moeda_real',nota=g.cesta?'Uma vez por semana. Abre de novo '+dataHora(g.volta)+'.':g.evento?(g.esgotado?'Total desta partida já recebido.':PERFIL_REQ[g.tipo].texto(1)+'. Até '+g.porMes+' por mês · restam '+g.noMes+'.'):g.texto
    return '<article class="lj-ganho'+(g.pronto?' pronto':g.pago?' pago':'')+'">'+portrait(arte,'')+'<div><b>'+esc(g.nome)+'</b><small>'+esc(nota)+'</small>'+(!g.cesta&&!g.evento&&!g.pago&&!g.pronto?'<progress max="'+g.n+'" value="'+g.valor+'"></progress>':'')+'</div>'+
      '<div class="lj-lado">'+(g.moedas?moedaHtml(g.moedas):'')+(g.pronto?'<button type="button" class="go" onclick="lojaReceber(\''+g.id+'\')">Receber</button>':g.pago?'<span class="lj-tem">Recebida</span>':'')+'</div>'+(g.cesta?'<div class="premios-larga">'+itensGrade(g.itens)+'</div>':'')+'</article>'
  }
  const l=lojaGanhos(s),feitos=l.filter(g=>!g.evento&&!g.cesta).sort((a,b)=>b.pronto-a.pronto||a.pago-b.pago||b.valor/b.n-a.valor/a.n)
  return linha(l.find(g=>g.cesta))+'<h3 class="subheading">Eventos</h3>'+l.filter(g=>g.evento).map(linha).join('')+'<h3 class="subheading">Conquistas excepcionais <small>uma vez cada</small></h3>'+feitos.map(linha).join('')
}
async function lojaReceber(id){const g=lojaGanhos(s).find(g=>g.id===id);if(await cmd('loja',{op:'resgatar',id}))lojaEntrou({titulo:g.nome,nota:g.moedas?'+'+lojaMoedas(g.moedas):'Itens na mochila',art:g.moedas?'moeda_real':g.arte})}
// ---------- pacotes ----------
// Soma do que ainda falta de aparência: serve para avisar quem já tem moeda de sobra, em vez de deixar comprar à toa.
const lojaFaltaTudo=()=>LOJA_COSMETICOS.reduce((n,c)=>n+(c.preco&&!lojaTem(s,[c.grupo,c.id])?c.preco:0),0)
function lojaPacotes(){
  const aberta=lojaVenda()
  return '<div class="lj-aviso">'+(aberta?'<b>Ambiente de ensaio</b><span>O pagamento é simulado. Nenhuma cobrança é feita e as moedas são de teste.</span>':'<b>Vendas ainda não abertas</b><span>Esta versão não cobra nada e não aceita pagamento. Os pacotes aparecem aqui para consulta do conteúdo e do preço previsto.</span>')+'</div>'+
    LOJA.pacotes.map(p=>{const c=lojaConteudo(s,p),cabe=lojaPacoteCabe(s,p);return '<button type="button" class="peca lj-pacote r-'+p.raridade+'" onclick="lojaPacoteUI(\''+p.id+'\')">'+portrait(p.arte,'')+'<span><b>'+esc(p.nome)+'</b>'+moedaHtml(p.moedas)+'<small>'+Object.keys(c.itens).length+' tipos de item'+(c.cosmeticos.length?' · '+(c.cosmeticos.length>1?c.cosmeticos.length+' exclusivos':'1 exclusivo'):'')+'</small></span><strong>'+lojaReais(p.centavos)+'<small>'+(cabe.code==='REQUIREMENT'?'Castelo '+p.exige:cabe.ok?'até '+p.mes+' por mês':'limite do mês')+'</small></strong></button>'}).join('')+
    (aberta&&lojaPedidos?.length?'<h3 class="subheading">Pedidos</h3><ul class="vip-lista">'+lojaPedidos.slice(0,8).map(o=>'<li><span>'+esc(lojaPacote(o.pacote)?.nome||o.pacote)+'<small>'+dataHora(o.criado)+' · '+esc(o.id.slice(0,12))+'</small></span><b>'+esc(o.estado)+'</b></li>').join('')+'</ul>':'')
}
function lojaPacoteUI(id){
  const p=lojaPacote(id);if(!p)return
  show(()=>{
    const c=lojaConteudo(s,p),cabe=lojaPacoteCabe(s,p),avulso=lojaSoma(c.itens)
    return [p.nome,'<div class="lj-previa">'+portrait(p.arte,'lj-arte')+'</div><div class="lj-ficha">'+lojaSeloRaridade(p.raridade)+'<p>'+esc(p.descricao)+'</p></div>'+
      '<div class="lj-total"><span>Moedas Reais</span>'+moedaHtml(p.moedas)+'</div>'+itensGrade(c.itens)+
      (c.cosmeticos.length?'<h3 class="subheading">Exclusivo deste pacote</h3><div class="lj-grade">'+c.cosmeticos.map(([g,i])=>{const x=lojaCosmetico(g,i);return '<div class="peca lj-item r-'+x.raridade+'">'+lojaFigura({grupo:g,id:i,arte:x.arte})+'<b>'+esc(x.nome)+'</b><small>'+LOJA_GRUPOS[g][1]+'</small></div>'}).join('')+'</div>':'')+
      (c.repetidos.length?'<p class="nota">Você já tem '+c.repetidos.map(([g,i])=>lojaCosmetico(g,i).nome).join(' e ')+': no lugar vem '+Object.entries(LOJA.cosmeticoRepetido).map(([i,q])=>q*c.repetidos.length+' '+lojaNomeItem(i)).join(', ')+', já somado acima.</p>':'')+
      '<ul class="lj-regras"><li>Itens valem '+lojaMoedas(avulso)+' na compra avulsa</li><li>Castelo '+p.exige+' ou mais</li><li>'+p.mes+(p.mes>1?' compras':' compra')+' a cada 30 dias</li></ul>'+
      '<div class="lj-total"><span>Preço'+(lojaVenda()?'<small>simulado, sem cobrança</small>':'<small>previsto</small>')+'</span><strong>'+lojaReais(p.centavos)+'</strong></div>'+
      (lojaSaldo()>0&&lojaSaldo()>=lojaFaltaTudo()?'<p class="nota">O seu saldo já paga todas as aparências que faltam, e os suprimentos têm limite por semana. Mais moedas ficariam guardadas sem uso.</p>':'')+
      (!cabe.ok?'<p class="erro">'+esc(cabe.motivo)+'</p>':lojaVenda()?go('Comprar em ensaio',"lojaPagar('"+p.id+"')"):'<p class="nota">Vendas ainda não abertas nesta versão.</p>')]
  },true,'lojaPacoteUI')
}
// Pedido → pagamento no provedor de ensaio → confirmação. O comprovante fica guardado até o servidor confirmar: se a conexão cair no
// meio, a próxima abertura da loja termina a entrega, e repetir não entrega duas vezes.
// O nome separa as contas do mesmo aparelho por um número tirado da chave de sessão, sem guardar pedaço nenhum dela.
const lojaChaveRecibo=()=>{let n=2166136261;for(const c of gateway.token||'')n=Math.imul(n^c.charCodeAt(0),16777619);return 'lojaRecibo_'+(n>>>0).toString(36)}
async function lojaPagar(id){
  if(lojaOcupada||!lojaVenda())return
  const p=lojaPacote(id);lojaOcupada=true
  try{
    const r=await gateway.pedir('/loja/pedido',{corpo:{pacote:id,chave:newCommandId()}})
    if(r.error)return lojaRecusa(r.error)
    const sim=await perguntar({titulo:'Provedor de ensaio',texto:'Aqui abriria a tela de pagamento da plataforma. Neste ambiente ela é simulada e nenhuma cobrança é feita.',itens:[p.nome,'Valor simulado: '+lojaReais(r.pedido.centavos)],ok:'Aprovar teste',cancelar:'Recusar'})
    const g=await gateway.pedir('/loja/ensaio/pagar',{corpo:{pedido:r.pedido.id,resultado:sim?'aprovado':'recusado'}})
    if(g.error)return lojaRecusa(g.error)
    if(!g.recibo)return toast('Pagamento recusado. Nada foi entregue.')
    localStorage[lojaChaveRecibo()]=JSON.stringify(g.recibo);await lojaConfirma()
  }catch{toast('Sem resposta do servidor. Se o pagamento foi aprovado, a entrega termina ao abrir a loja de novo.')}finally{lojaOcupada=false}
}
async function lojaConfirma(){
  let recibo;try{recibo=JSON.parse(localStorage[lojaChaveRecibo()]||'null')}catch{}
  if(!recibo)return
  const r=await gateway.pedir('/loja/confirmar',{corpo:recibo})
  if(r.error&&!['RECIBO','PEDIDO','PAGO_DUAS_VEZES'].includes(r.error))return lojaRecusa(r.error)
  delete localStorage[lojaChaveRecibo()];await gateway.obterEstado();await lojaBuscaPedidos()
  if(r.error)return lojaRecusa(r.error)
  const p=lojaPacote(r.pedido.pacote);lojaEntrou({titulo:p.nome+' entregue',nota:'+'+lojaMoedas(p.moedas),art:p.arte})
}
async function lojaBuscaPedidos(){const r=await gateway.pedir('/loja');if(!r.error)lojaPedidos=r.pedidos;if(panel)render()}
function lojaRetoma(){if(!lojaVenda()||lojaOcupada)return;(localStorage[lojaChaveRecibo()]?lojaConfirma():lojaBuscaPedidos()).catch(()=>{})}
const LOJA_RECUSAS={PAGAMENTO_DESLIGADO:'As vendas estão fechadas neste servidor.',MUITOS_PEDIDOS:'Há pedidos demais em aberto. Conclua ou espere vencerem.',RECIBO:'O comprovante não confere. Nada foi entregue.',PEDIDO:'Pedido não encontrado.',PEDIDO_EXPIRADO:'O pedido venceu. Abra outro.',OFFLINE:'Sem conexão com o servidor.'}
const lojaRecusa=c=>toast(LOJA_RECUSAS[c]||errors[c]||'Não foi possível concluir. Nada foi cobrado.')
// ---------- extrato e aquisições ----------
const LOJA_TIPO={ganho:'Conquista',compra:'Pacote',gasto:'Compra',estorno:'Reembolso',ajuste:'Ajuste'}
function lojaOrigemTexto(l){
  const [tipo,id='']=(l.q>0?l.origem:l.destino).split(/:(.*)/)
  if(tipo==='feito')return LOJA.feitos.find(f=>f.id===id)?.nome||id
  if(tipo==='evento')return LOJA.eventos.find(f=>f.id===id)?.nome||id
  if(tipo==='loja'){const [pid,n]=id.split(' x'),p=LOJA_POR_ID[pid];return (p?lojaNome(p):pid)+(n?' × '+n:'')}
  if(['ensaio','provedor','reembolso'].includes(tipo))return (lojaPacote(id)?.nome||id)+(tipo==='ensaio'?' (ensaio)':'')
  return tipo[0].toUpperCase()+tipo.slice(1)
}
function lojaProdutoNome(id){
  if(id==='cesta')return LOJA.cesta.nome
  if(id.startsWith('pacote:'))return lojaPacote(id.slice(7))?.nome||id
  if(id.startsWith('estorno:'))return 'Reembolso · '+(lojaPacote(id.slice(8))?.nome||id)
  return LOJA_POR_ID[id]?lojaNome(LOJA_POR_ID[id]):id
}
function lojaLivroUI(){
  show(()=>{const c=s.carteira;return ['Extrato da carteira','<div class="lj-faixa">'+moedaHtml(c.saldo)+'<small>'+(c.seq?c.seq+(c.seq>1?' movimentos':' movimento'):'Sem movimentos')+'</small></div>'+
    '<ul class="lj-livro">'+c.livro.slice().reverse().slice(0,60).map(l=>'<li><span><b>'+esc(lojaOrigemTexto(l))+'</b><small>'+LOJA_TIPO[l.tipo]+' · '+dataHora(l.t)+'</small><small>'+esc(l.id)+' · de '+esc(l.origem)+' para '+esc(l.destino)+'</small></span><strong class="'+(l.q>0?'mais':'menos')+'">'+(l.q>0?'+':'−')+Math.abs(l.q).toLocaleString('pt-BR')+'<small>saldo '+l.saldo.toLocaleString('pt-BR')+'</small></strong></li>').join('')+'</ul>'+
    (c.livro.length?'':'<p>Nenhuma Moeda Real entrou ou saiu ainda.</p>')+
    '<h3 class="subheading">Aquisições</h3>'+(c.hist.length?'<ul class="lj-livro">'+c.hist.slice(0,40).map(h=>'<li><span><b>'+esc(lojaProdutoNome(h.produto))+(h.n>1?' × '+h.n:'')+'</b><small>'+dataHora(h.t)+'</small></span><strong>'+(h.q?h.q.toLocaleString('pt-BR'):'grátis')+'</strong></li>').join('')+'</ul>':'<p>Nenhuma aquisição ainda.</p>')]},true,'lojaLivroUI')
}
// ---------- guarda-roupa ----------
let roupaGrupo='molduras'
const ROUPA_GRUPOS=['molduras','retratos','cores_titulo','fundos','marchas','chegadas','luzes','portoes','pracas','estandartes_vivos','simbolos']
function guardaRoupaUI(grupo){
  if(grupo)roupaGrupo=grupo
  show(()=>{
    const todos=perfilCatalogo(s,roupaGrupo).filter(x=>roupaGrupo!=='retratos'||x.personagem==='x'||x.personagem===s.perfil.personagem),meus=todos.filter(x=>x.liberado),merito=todos.filter(x=>x.merito&&!x.liberado),loja=todos.filter(x=>!x.liberado&&!x.merito&&LOJA_POR_ID[roupaGrupo+':'+x.id]).length,campo=LOJA_CAMPO[roupaGrupo]
    const peca=x=>'<button type="button" class="peca lj-item'+(x.liberado?'':' trancada')+(cosmeticoEmUso(roupaGrupo,x.id)?' em-uso':'')+'" aria-pressed="'+cosmeticoEmUso(roupaGrupo,x.id)+'" onclick="guardaRoupaVer(\''+roupaGrupo+"','"+x.id+'\')">'+(roupaGrupo==='simbolos'?brasaoImg({...s.perfil.brasao,simbolo:x.id},'lj-bras',96,true):lojaFigura({grupo:roupaGrupo,id:x.id,arte:x.arte}))+'<b>'+esc(x.nome)+'</b><small>'+(x.liberado?cosmeticoEmUso(roupaGrupo,x.id)?'Em uso':'Tocar para ver':esc(x.requisito))+'</small></button>'
    return ['Guarda-roupa','<div class="lj-abas" role="tablist" aria-label="Tipo de aparência">'+ROUPA_GRUPOS.map(q=>'<button type="button" role="tab" class="'+(q===roupaGrupo?'ativa':'')+'" aria-selected="'+(q===roupaGrupo)+'" onclick="guardaRoupaUI(\''+q+'\')">'+LOJA_GRUPOS[q][1]+'</button>').join('')+'</div>'+
      (meus.length?'<div class="lj-grade">'+meus.map(peca).join('')+'</div>':'<p>Nada deste tipo ainda.</p>')+(campo&&s.perfil.visual?.[campo]?btn('Desequipar',"cosmeticoUsar('"+roupaGrupo+"','')"):'')+
      (merito.length?'<h3 class="subheading">Por mérito <small>não se compram</small></h3><div class="lj-grade">'+merito.map(peca).join('')+'</div>':'')+
      (loja?btn('Ver '+loja+' na Loja Real',"lojaCategoria('"+LOJA_GRUPOS[roupaGrupo][0]+"')"):'')]
  },true,'guardaRoupaUI')
}
function guardaRoupaVer(grupo,id){
  show(()=>{const x=perfilCatalogo(s,grupo).find(x=>x.id===id);return [x.nome,cosmeticoPrevia(grupo,id)+'<div class="lj-ficha"><em class="lj-raro">'+LOJA_GRUPOS[grupo][1]+'</em>'+(x.merito?'<em class="lj-raro r-imperial">Mérito</em>':'')+'<p>'+esc(lojaCosmetico(grupo,id)?.descricao||x.requisito||'')+'</p></div>'+
    (cosmeticoCena(grupo)?btn(cosmeticoCena(grupo)==='cidade'?'Ver na minha cidade':'Ver no mapa',"visualTesta('"+grupo+"','"+id+"')"):'')+(x.liberado?cosmeticoBotao(grupo,id):'<p class="erro">'+esc(x.requisito)+'</p>')]},true,'guardaRoupaVer')
}

// A pilha de painéis mantém a fila ou a marcha original, inclusive após a compra.
function atalhosLoja(itens,origem){
  const disponiveis=LOJA_PRODUTOS.filter(p=>p.item&&itens.some(d=>d.id===p.item))
  if(!disponiveis.length)return '<small>Sem venda avulsa. Consulte as recompensas e o inventário.</small>'
  return '<div class="lj-obter">'+disponiveis.map(p=>btn(lojaFigura(p)+'<span>Obter · '+esc(lojaNome(p))+'</span>'+moedaHtml(lojaPreco(s,p).preco),"lojaProduto('"+p.id+"','"+origem+"')")).join('')+'</div>'
}

// Vitrine mensal. Reutiliza preço, estoque, confirmação e recibos do comando loja.
const cofresReais=LOJA_PRODUTOS.filter(p=>p.cofre)
function cofreAtalho(){
  return '<button type="button" class="peca cofre-hud" aria-label="Cofres da Coroa" onclick="cofresUI()">'+portrait('pacote_ouro','')+'<span>Cofres</span></button>'
}
function cofreFaixa(){
  return '<button type="button" class="peca cofre-faixa" onclick="cofresUI()">'+portrait('pacote_ouro','')+'<span><small>Edição limitada</small><b>Cofres da Coroa</b></span><i aria-hidden="true">›</i></button>'
}
function cofresUI(){
  if(!s.carteira||!s.perfil)return toast('Registre o governante para abrir a loja.')
  let indice=Math.max(0,cofresReais.findIndex(p=>lojaCabe(s,p).max>0))
  const tela=()=>{
    const p=cofresReais[indice],{preco,cheio}=lojaPreco(s,p),cabe=lojaCabe(s,p)
    const renovacao=cabe.renova||(cabe.max?lojaFimMes(s.t):0)
    const falta=preco-lojaSaldo()
    const resgatado=lojaUso(s,'p:'+p.id,'mes')>=p.mes
    const situacao=resgatado?'Limite do mês alcançado.':cabe.max?'1 por conta a cada 30 dias':cabe.motivo
    const detalhe=resgatado&&cabe.renova>lojaFimMes(s.t)?cabe.motivo:
      cabe.max&&falta>0?'Faltam '+lojaMoedas(falta):''
    const opcoes=cofresReais.map((o,i)=>{
      const usado=lojaUso(s,'p:'+o.id,'mes')>=o.mes
      const limite=lojaCabe(s,o)
      const aviso=usado?'Resgatado':limite.code==='SHOP_LIMIT'?'Sem cota':limite.code==='ITEM_LIMIT'?'Sem espaço':''
      return '<button type="button" class="peca" aria-label="'+esc(o.nome+' · '+(aviso||lojaMoedas(lojaPreco(s,o).preco)))+'" aria-pressed="'+(indice===i)+'" onclick="panel.escolher('+i+')">'+portrait(o.arte,'')+(aviso?'<small>'+aviso+'</small>':moedaHtml(lojaPreco(s,o).preco))+'</button>'
    }).join('')
    return ['Cofres da Coroa','<section class="cofre-vitrine">'+
      '<div class="cofre-saldo"><span>Saldo</span>'+moedaHtml(lojaSaldo())+'</div>'+
      '<div class="cofre-palco"><i aria-hidden="true"></i>'+portrait(p.arte,'cofre-arte')+
      '<small>Edição limitada · Poupe '+(cheio-preco)+' moedas</small><h3>'+esc(p.nome)+'</h3></div>'+
      '<div class="cofre-opcoes" aria-label="Escolha um cofre">'+opcoes+'</div>'+
      '<div class="cofre-itens">'+itensGrade(p.itens)+'</div>'+
      '<button class="cofre-abrir" onclick="lojaProduto(\''+p.id+'\')">Ver detalhes '+portrait('moeda_real_p','')+' <s>'+cheio+'</s> '+preco+'</button>'+
      '<p class="cofre-estado" aria-live="polite">'+esc(situacao)+(detalhe?'<br>'+esc(detalhe):'')+
      (renovacao?'<br><time datetime="'+new Date(renovacao).toISOString()+'">Renovação em '+esc(dataHora(renovacao))+'</time>':'')+'</p>'+
      '<button class="peca cofre-mais" onclick="lojaUI(\'recompensas\')">Ganhar Moedas Reais ›</button>'+
      (lojaPacoteCabe(s,LOJA.pacotes[0]).code==='AGE'?'':'<button class="peca cofre-mais" onclick="lojaUI(\'pacotes\')">Pacotes Reais · '+(lojaVenda()?'ensaio':'prévia sem cobrança')+' ›</button>')+'</section>']
  }
  tela.escolher=i=>{
    if(i===indice||!cofresReais[i])return
    const foco=aside.querySelector('.cofre-opcoes')?.contains(document.activeElement)
    indice=i;render()
    if(foco)aside.querySelector('.cofre-opcoes [aria-pressed=true]')?.focus({preventScroll:true})
    if(!fxReduzido()){
      const arte=aside.querySelector('.cofre-arte')
      arte?.animate([{opacity:.15,transform:'translateY(10px) scale(.78)'},{opacity:1,transform:'translateY(-3px) scale(1.04)',offset:.72},{transform:'none'}],{duration:350,easing:curvaMenu})
      if(arte)fxParticulas(...fxCentro(arte),13)
    }
  }
  show(tela,true,'cofresUI')
  if(!fxReduzido())aside.querySelector('.cofre-arte')?.animate([
    {opacity:0,transform:'translateY(16px) scale(.82)'},
    {opacity:1,transform:'translateY(-3px) scale(1.04)',offset:.72},
    {transform:'none'}],{duration:430,easing:curvaMenu})
}

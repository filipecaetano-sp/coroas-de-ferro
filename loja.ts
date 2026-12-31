// Moeda Real, carteira e compras da Loja Real. Regras puras: sem tela, sem relógio próprio, sem provedor de pagamento.
// - Todo movimento passa por `carteiraLanca`, com origem, destino, quantidade, saldo resultante e número único.
// - O saldo é sempre a soma do livro: `validCarteira` recusa a partida em que a conta não fecha.
// - Pacote em dinheiro nunca entra por comando do jogador: só `lojaEntregaPacote`, chamada pelo servidor depois de conferir o recibo.
// - Cada carteira tem um ambiente (local, ensaio ou producao). Crédito de outro ambiente é recusado e carteira de teste nunca vira produção.
const CARTEIRA_VERSAO=1
const CARTEIRA_AMBIENTES=['local','ensaio','producao']
const CARTEIRA_TIPOS=['ganho','compra','gasto','estorno','ajuste']
const cicloLoja=30*day
const periodMes=(t:number)=>Math.floor(t/cicloLoja)
const lojaFimMes=(t:number)=>(periodMes(t)+1)*cicloLoja
const lojaFimSemana=(t:number)=>((periodWeek(t)+1)*7-3)*day
const lojaPeriodo=(t:number,tipo:string)=>tipo==='semana'?periodWeek(t):tipo==='mes'?periodMes(t):tipo==='dia'?periodDay(t):0

function carteiraNova(s:any,ambiente='local'){
  return {versao:CARTEIRA_VERSAO,ambiente,saldo:0,fechado:0,divida:0,seq:0,livro:[] as any[],chaves:{} as Record<string,number>,limites:{} as Record<string,number[]>,
    // O que já tinha acontecido antes da carteira não paga evento: conta a partir daqui.
    eventos:Object.fromEntries(LOJA.eventos.map(e=>[e.id,{base:PERFIL_REQ[e.tipo].valor(s),pagos:0}])) as Record<string,any>,
    hist:[] as any[],pedidos:{} as Record<string,any>}
}
function carteiraIniciar(s:any,ambiente='local'){if(!s.carteira)s.carteira=carteiraNova(s,ambiente)}
// Só o servidor chama. Carteira que já movimentou moeda em teste não pode virar carteira de produção.
function carteiraAmbiente(s:any,novo:string){
  const c=s.carteira;check(c&&CARTEIRA_AMBIENTES.includes(novo),'INVALID')
  if(c.ambiente===novo)return
  check(c.ambiente!=='producao','WALLET_ENV')
  check(novo!=='producao'||c.seq===0,'WALLET_ENV')
  c.ambiente=novo
}
const carteiraId=(s:any,n:number)=>'MR-'+(s.start||0).toString(36).toUpperCase()+'-'+String(n).padStart(5,'0')
// Porta única do livro. Positivo entra, negativo sai; nunca deixa saldo negativo.
function carteiraLanca(s:any,{q,tipo,origem,destino,ref=''}:any){
  const c=s.carteira;check(c&&Number.isSafeInteger(q)&&q!==0&&CARTEIRA_TIPOS.includes(tipo),'INVALID')
  check(c.saldo+q>=0,'NO_COINS');check(Number.isSafeInteger(c.saldo+q),'INVALID')
  c.saldo+=q;c.seq++
  registrarValor(s,'carteira',tipo+(q>0?'-entrada':'-saida'),q)
  const l={n:c.seq,id:carteiraId(s,c.seq),t:s.t,tipo,origem:String(origem).slice(0,60),destino:String(destino).slice(0,60),ref:String(ref).slice(0,80),q,saldo:c.saldo}
  c.livro.push(l)
  // Lançamento antigo sai da lista, mas continua somado no saldo de abertura. No servidor, a tabela guarda todos.
  while(c.livro.length>LOJA.moeda.livro)c.fechado+=c.livro.shift().q
  // Moeda que entra quita antes o que ficou devendo de um estorno.
  if(q>0&&c.divida>0){const paga=Math.min(c.divida,q);c.divida-=paga;registrarValor(s,'divida','quitacao',-paga);carteiraLanca(s,{q:-paga,tipo:'ajuste',origem:'carteira',destino:'dívida de estorno',ref})}
  return l
}
function validCarteira(c:any){
  const nat=(n:any)=>Number.isSafeInteger(n)&&n>=0,obj=(o:any)=>!!o&&typeof o==='object'&&!Array.isArray(o)
  if(!obj(c)||c.versao!==CARTEIRA_VERSAO||!CARTEIRA_AMBIENTES.includes(c.ambiente)||![c.saldo,c.divida,c.seq].every(nat)||!Number.isSafeInteger(c.fechado)||!Array.isArray(c.livro)||c.livro.length>LOJA.moeda.livro)return false
  let soma=c.fechado,n=c.seq-c.livro.length
  if(n<0||soma<0)return false
  for(const l of c.livro){
    if(!obj(l)||l.n!==++n||!Number.isSafeInteger(l.q)||l.q===0||!nat(l.t)||!CARTEIRA_TIPOS.includes(l.tipo)||[l.id,l.origem,l.destino,l.ref].some(v=>typeof v!=='string'))return false
    soma+=l.q;if(l.saldo!==soma||soma<0)return false
  }
  return soma===c.saldo&&obj(c.chaves)&&Object.values(c.chaves).every(nat)&&obj(c.limites)&&Object.values(c.limites).every((v:any)=>Array.isArray(v)&&v.length===2&&v.every(nat))&&
    obj(c.eventos)&&Object.values(c.eventos).every((e:any)=>obj(e)&&nat(e.base)&&nat(e.pagos))&&
    Array.isArray(c.hist)&&c.hist.length<=LOJA.moeda.historico&&c.hist.every((h:any)=>obj(h)&&nat(h.t)&&typeof h.produto==='string'&&nat(h.n)&&nat(h.q))&&
    obj(c.pedidos)&&Object.keys(c.pedidos).length<=LOJA.moeda.historico&&Object.values(c.pedidos).every((p:any)=>obj(p)&&nat(p.t)&&nat(p.moedas)&&['entregue','estornado'].includes(p.estado))
}
// Carteira ilegível: refaz pelo que o livro prova, sem nunca criar moeda.
function carteiraRepara(s:any,x:any){
  const b:any=carteiraNova(s,CARTEIRA_AMBIENTES.includes(x?.ambiente)?x.ambiente:'local')
  if(!x||typeof x!=='object')return b
  for(const k of ['chaves','limites','eventos','hist','pedidos','divida']){const antes=b[k];b[k]=x[k];if(!validCarteira(b))b[k]=antes}
  const t=structuredClone(b);t.livro=x.livro;t.fechado=x.fechado;t.seq=x.seq
  if(Array.isArray(t.livro)){t.saldo=(Number.isSafeInteger(t.fechado)?t.fechado:0)+t.livro.reduce((n:number,l:any)=>n+(l?.q||0),0);if(validCarteira(t))return t}
  return b
}

// ---------- produtos ----------
const LOJA_PRODUTOS:any[]=[
  ...LOJA.avulsos.map(([cat,item,semana,cota,gasta]:any)=>({id:'item:'+item,cat,item,itens:{[item]:1},preco:LOJA_VALOR[item],semana,cota,gasta:gasta||0,lote:Math.min(10,semana)})),
  ...LOJA.ofertas.map((o:any)=>({...o,cat:'ofertas',oferta:true,lote:1})),
  ...LOJA_COSMETICOS.filter(c=>c.preco>0).map(c=>({...c,id:c.grupo+':'+c.id,cat:LOJA_GRUPOS[c.grupo][0],cosmeticos:[[c.grupo,c.id]],unico:true,lote:1})),
]
const LOJA_POR_ID=Object.fromEntries(LOJA_PRODUTOS.map(p=>[p.id,p]))
const lojaPacote=(id:any)=>LOJA.pacotes.find(p=>p.id===id)
const lojaCosmetico=(grupo:string,id:string)=>LOJA_COSMETICOS.find(c=>c.grupo===grupo&&c.id===id)
const lojaTem=(s:any,[grupo,id]:any)=>(s.perfil?.desbloqueios||[]).includes(perfilChave(grupo,id))
const lojaSoma=(itens:any)=>Object.entries(itens||{}).reduce((n,[id,q]:any)=>n+LOJA_VALOR[id]*q,0)
const lojaHoras=(itens:any)=>Object.entries(itens||{}).reduce((n,[id,q]:any)=>n+(LOJA_HORAS[id]||0)*q,0)
// Preço de agora: a oferta desconta da soma dos avulsos, e o conjunto cobra só as peças que faltam.
function lojaPreco(s:any,p:any){
  if(!p.oferta)return {preco:p.preco,cheio:p.preco}
  const cheio=lojaSoma(p.itens)+(p.cosmeticos||[]).filter((c:any)=>!lojaTem(s,c)).reduce((n:number,[g,id]:any)=>n+lojaCosmetico(g,id)!.preco,0)
  return {preco:Math.round(cheio*(100-p.desconto)/100),cheio}
}
const lojaUso=(s:any,chave:string,tipo:string)=>{const v=s.carteira?.limites[chave+':'+tipo],p=lojaPeriodo(s.t,tipo);return v&&v[0]>=p?v[1]:0}
function lojaGastaLimite(s:any,chave:string,tipo:string,n:number){const p=lojaPeriodo(s.t,tipo),v=s.carteira.limites[chave+':'+tipo];s.carteira.limites[chave+':'+tipo]=v&&v[0]>=p?[v[0],v[1]+n]:[p,n]}
// Quanto de cada cota uma unidade do produto consome. Horas de aceleração contam também dentro das ofertas.
function lojaCotas(p:any){
  const r:Record<string,number>={}
  if(p.cota)r[p.cota]=p.gasta
  if(p.oferta){
    const h=lojaHoras(p.itens)
    if(h)r.aceleracao=h
    // Avulsos e pacotes compartilham cotas. As horas já foram somadas acima.
    for(const [id,n] of Object.entries<number>(p.itens||{})){
      const item=LOJA_POR_ID['item:'+id]
      if(item?.cota&&item.cota!=='aceleracao')
        r[item.cota]=(r[item.cota]||0)+n*item.gasta
    }
  }
  return r
}
// Quantas unidades ainda cabem, e o motivo quando não cabe nenhuma. Tela e comando usam a mesma conta.
function lojaCabe(s:any,p:any){
  const nao=(code:string,motivo:string)=>({max:0,code,motivo})
  if(!s.carteira||!s.perfil)return nao('REQUIREMENT','A carteira ainda não foi aberta.')
  if(p.exige&&s.levels[0]<p.exige)return nao('REQUIREMENT','Disponível a partir do castelo '+p.exige+'.')
  if(p.cosmeticos&&!p.itens&&p.cosmeticos.every((c:any)=>lojaTem(s,c)))return nao('OWNED','Você já tem.')
  let max=p.lote||1,motivo='',renova=0
  // A liberação depende da última cota a renovar, não da primeira a esgotar.
  function limitar(restam:number,tipo:string,mensagem:string){
    max=Math.min(max,restam)
    if(restam>=1)return
    const fim=tipo==='semana'?lojaFimSemana(s.t):lojaFimMes(s.t)
    if(fim>renova){renova=fim;motivo=mensagem}
  }
  for(const tipo of ['semana','mes']){
    const periodo=tipo==='semana'?'da semana':'do mês'
    if(p[tipo])limitar(p[tipo]-lojaUso(s,'p:'+p.id,tipo),tipo,'Limite '+periodo+' alcançado.')
  }
  for(const [id,gasta] of Object.entries(lojaCotas(p))){
    const c=LOJA.cotas[id]
    for(const tipo of ['semana','mes'])if(c[tipo]){
      const restam=Math.floor((c[tipo]-lojaUso(s,'c:'+id,tipo))/gasta)
      limitar(restam,tipo,'Limite de '+c.nome+' '+(tipo==='semana'?'da semana':'do mês')+': '+c[tipo]+' '+c.unidade+'.')
    }
  }
  if(max<1)return {...nao('SHOP_LIMIT',motivo),renova}
  for(const [id,q] of Object.entries(p.itens||{}) as any)max=Math.min(max,Math.floor((itemLimit-itemCount(s,id))/q))
  if(max<1)return nao('ITEM_LIMIT','A mochila está cheia para este item.')
  return {max,code:'',motivo:''}
}
function lojaHistoria(s:any,h:any){s.carteira.hist=[{t:s.t,...h},...s.carteira.hist].slice(0,LOJA.moeda.historico)}
// O preço visto na tela vem no comando só para conferência: quem manda é o catálogo do motor.
function lojaCompra(s:any,{produto,n=1,preco}:any,ref=''){
  const p=typeof produto==='string'&&Object.hasOwn(LOJA_POR_ID,produto)?LOJA_POR_ID[produto]:null
  check(p&&Number.isSafeInteger(n)&&n>0,'INVALID')
  const cabe=lojaCabe(s,p);check(n<=cabe.max,cabe.code||'SHOP_LIMIT')
  const total=lojaPreco(s,p).preco*n
  check(preco===total,'PRICE');check(total>0&&s.carteira.saldo>=total,'NO_COINS')
  carteiraLanca(s,{q:-total,tipo:'gasto',origem:'carteira',destino:'loja:'+p.id+(n>1?' x'+n:''),ref})
  for(const tipo of ['semana','mes'])if(p[tipo])lojaGastaLimite(s,'p:'+p.id,tipo,n)
  for(const [id,gasta] of Object.entries(lojaCotas(p)))for(const tipo of ['semana','mes'])if(LOJA.cotas[id][tipo])lojaGastaLimite(s,'c:'+id,tipo,gasta*n)
  for(const [id,q] of Object.entries(p.itens||{}) as any)modifyItem(s,id,q*n)
  for(const c of p.cosmeticos||[])if(!lojaTem(s,c))perfilConceder(s,c[0],c[1])
  lojaHistoria(s,{produto:p.id,n,q:total,ref:carteiraId(s,s.carteira.seq)})
}

// ---------- ganhos gratuitos ----------
function lojaGanhos(s:any){
  const c=s.carteira;if(!c)return []
  const feitos=LOJA.feitos.map(f=>{const v=PERFIL_REQ[f.tipo].valor(s),pago=c.chaves['feito:'+f.id]!==undefined;return {...f,valor:Math.min(v,f.n),pago,pronto:!pago&&v>=f.n,texto:PERFIL_REQ[f.tipo].texto(f.n)}})
  const eventos=LOJA.eventos.map(e=>{
    const r=c.eventos[e.id]||{base:0,pagos:0},feitas=Math.max(0,PERFIL_REQ[e.tipo].valor(s)-r.base-r.pagos),noMes=Math.max(0,e.porMes-lojaUso(s,'e:'+e.id,'mes'))
    const teto=c.ambiente==='local'?Math.max(0,Math.floor((LOJA.tetoEventosLocal-(c.chaves.eventosLocal||0))/e.moedas)):Infinity
    return {...e,evento:true,feitas,noMes,pronto:Math.min(feitas,noMes,teto)>0,esgotado:teto<1}
  })
  const semana=periodWeek(s.t)
  return [...feitos,...eventos,{...LOJA.cesta,cesta:true,pronto:(c.chaves.cesta??-1)<semana,volta:lojaFimSemana(s.t)}]
}
const lojaAvisos=(s:any)=>lojaGanhos(s).filter((g:any)=>g.pronto).length
function lojaResgata(s:any,id:any){
  const g:any=lojaGanhos(s).find((g:any)=>g.id===id);check(g,'INVALID');check(g.pronto,'CLAIMED')
  const c=s.carteira
  if(g.cesta){c.chaves.cesta=periodWeek(s.t);for(const [i,q] of Object.entries(g.itens) as any)modifyItem(s,i,q);lojaHistoria(s,{produto:'cesta',n:1,q:0,ref:''});return}
  if(g.evento){
    c.eventos[id].pagos++;lojaGastaLimite(s,'e:'+id,'mes',1)
    if(c.ambiente==='local')c.chaves.eventosLocal=(c.chaves.eventosLocal||0)+g.moedas
    carteiraLanca(s,{q:g.moedas,tipo:'ganho',origem:'evento:'+id,destino:'carteira',ref:id+'#'+c.eventos[id].pagos});return
  }
  c.chaves['feito:'+id]=s.t
  carteiraLanca(s,{q:g.moedas,tipo:'ganho',origem:'feito:'+id,destino:'carteira',ref:g.nome})
}
// Comandos do jogador. Pacote em dinheiro não está aqui de propósito.
function lojaOrder(s:any,payload:any){
  const op=payload?.op;carteiraIniciar(s)
  if(op==='comprar')return lojaCompra(s,payload)
  if(op==='resgatar')return lojaResgata(s,payload.id)
  throw Error('INVALID')
}

// ---------- pacotes: só o servidor chama ----------
// Conteúdo real de um pacote para esta conta: quem já tem o cosmético exclusivo recebe o substituto declarado.
function lojaConteudo(s:any,p:any){
  const itens:Record<string,number>={...p.itens},novos:any[]=[],repetidos:any[]=[]
  for(const c of [p.cosmetico,p.extra])if(c)(lojaTem(s,c)?repetidos:novos).push(c)
  if(repetidos.length)for(const [id,q] of Object.entries(LOJA.cosmeticoRepetido))itens[id]=(itens[id]||0)+q*repetidos.length
  return {moedas:p.moedas,itens,cosmeticos:novos,repetidos}
}
function lojaPacoteCabe(s:any,p:any){
  if(!s.carteira||!s.perfil)return {ok:false,code:'REQUIREMENT',motivo:'A carteira ainda não foi aberta.'}
  if(['menor13','13a17'].includes(s.perfil.privado.faixa))return {ok:false,code:'AGE',motivo:'Compras em dinheiro só são oferecidas a maiores de 18 anos.'}
  if(s.levels[0]<p.exige)return {ok:false,code:'REQUIREMENT',motivo:'Disponível a partir do castelo '+p.exige+'.'}
  const resta=p.mes-lojaUso(s,'k:'+p.id,'mes')
  return resta>0?{ok:true,code:'',motivo:'',resta}:{ok:false,code:'SHOP_LIMIT',motivo:'Limite do mês alcançado: '+p.mes+(p.mes>1?' compras.':' compra.'),resta:0}
}
// Entrega de uma compra confirmada. Repetir o mesmo pedido não entrega de novo: devolve false.
function lojaEntregaPacote(s:any,d:any){
  return comOrigem(d.ambiente==='ensaio'?'ensaio':'comercial',()=>entregarPacote(s,d))
}
function entregarPacote(s:any,{pedido,pacote,ambiente}:any){
  const p=lojaPacote(pacote),c=s.carteira;check(p&&c&&typeof pedido==='string'&&pedido.length>5&&pedido.length<=60,'INVALID')
  check(pedido!=='__proto__','INVALID')
  if(Object.hasOwn(c.pedidos,pedido)||Object.hasOwn(c.chaves,'pedido:'+pedido))return false
  check(ambiente!=='local'&&c.ambiente===ambiente,'WALLET_ENV')
  // O limite foi conferido ao abrir o pedido. Aqui a compra já foi paga: entrega sempre, e a cota registra.
  const e=lojaConteudo(s,p)
  carteiraLanca(s,{q:p.moedas,tipo:'compra',origem:(ambiente==='producao'?'provedor':'ensaio')+':'+p.id,destino:'carteira',ref:pedido})
  const sobra:Record<string,number>={}
  for(const [id,q] of Object.entries(e.itens)){
    const cabe=Math.min(q,itemLimit-itemCount(s,id))
    if(cabe)modifyItem(s,id,cabe,'pacote')
    if(q>cabe)sobra[id]=q-cabe
  }
  // O comprovante não fica visível no correio. A sequência é da própria carteira.
  const anexo=Object.keys(sobra).length?'pacote-'+c.seq:null
  if(anexo)postAdd(s,{id:anexo,cat:'presentes',titulo:p.nome,importante:true,
    texto:'Faltou espaço na mochila. Libere espaço para receber o restante do pacote.',itens:sobra})
  for(const [g,id] of e.cosmeticos)perfilConceder(s,g,id)
  lojaGastaLimite(s,'k:'+p.id,'mes',1)
  c.pedidos[pedido]={t:s.t,pacote:p.id,centavos:p.centavos,moedas:p.moedas,itens:e.itens,cosmeticos:e.cosmeticos,estado:'entregue',...(anexo?{anexo}:{})}
  const ids=Object.keys(c.pedidos)
  if(ids.length>LOJA.moeda.historico){
    // A janela dos recibos detalhados não define a validade da idempotência.
    c.chaves['pedido:'+ids[0]]=1
    delete c.pedidos[ids[0]]
  }
  lojaHistoria(s,{produto:'pacote:'+p.id,n:1,q:p.moedas,ref:pedido})
  s.v++;return true
}
// Reembolso: devolve moedas, itens ainda guardados e o cosmético exclusivo. O que já foi gasto vira dívida ou fica anotado.
function lojaEstornaPacote(s:any,pedido:string){
  return comOrigem(s.carteira?.ambiente==='ensaio'?'ensaio':'comercial',()=>estornarPacote(s,pedido))
}
function estornarPacote(s:any,pedido:string){
  const c=s.carteira,p=c?.pedidos[pedido];check(p,'INVALID')
  if(p.estado==='estornado')return null
  const tira=Math.min(c.saldo,p.moedas),faltou:Record<string,number>={}
  check(Number.isSafeInteger(c.divida+(p.moedas-tira)),'INVALID')
  if(tira)carteiraLanca(s,{q:-tira,tipo:'estorno',origem:'carteira',destino:'reembolso:'+p.pacote,ref:pedido})
  c.divida+=p.moedas-tira
  registrarValor(s,'divida','estorno',p.moedas-tira)
  const carta=p.anexo&&s.post?.find(m=>m.id===p.anexo&&postPendente(m))
  if(carta){
    for(const [id,q] of Object.entries(carta.itens) as any){
      if(itemWatcher)itemWatcher(s,'correio','estorno',id,-q)
    }
    s.post=s.post.filter(m=>m!==carta)
  }
  for(const [id,q] of Object.entries(p.itens) as any){
    const entregue=q-(carta?.itens[id]||0),n=Math.min(entregue,itemCount(s,id))
    if(n)modifyItem(s,id,-n,'estorno')
    if(n<entregue)faltou[id]=entregue-n
  }
  for(const [g,id] of p.cosmeticos)perfilRevogar(s,g,id)
  p.estado='estornado'
  lojaHistoria(s,{produto:'estorno:'+p.pacote,n:1,q:p.moedas,ref:pedido})
  s.v++;return {moedas:tira,divida:p.moedas-tira,faltou}
}
// Total em reais do que o ambiente de teste ou de produção vende: formatação única.
const lojaReais=(centavos:number)=>'R$ '+(centavos/100).toFixed(2).replace('.',',')
const lojaMoedas=(n:number)=>n.toLocaleString('pt-BR')+' '+(n===1?LOJA.moeda.nome:LOJA.moeda.plural)

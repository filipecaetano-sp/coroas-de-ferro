// Agenda de obras: melhorias já pagas que começam sozinhas quando uma fila termina, também com o jogo fechado.
// Serve a quem visita o reino poucas vezes por dia: a cidade não fica parada entre uma visita e outra.
// s.agenda = [{id, i, alvo, cost}], na ordem em que foi pedida. Só melhorias: construção nova precisa de lote na hora.
const agendaDe=(s:any):any[]=>s.agenda||[]
const agendaLimite=(s:any)=>s.levels[0]<RULES.obras.agendaCastelo?0:RULES.obras.agenda+(vipAtivo(s)?RULES.obras.agendaVip:0)
// Níveis da cidade depois do que está em obra e do que já foi agendado.
function niveisPrevistos(s:any){
  const l=s.levels.slice()
  for(const j of s.jobs)if(j.kind==='build')l[j.i]+=j.demolition?-1:1
  for(const a of agendaDe(s))l[a.i]++
  return l
}
// Custo, requisitos e impedimento de agendar a próxima melhoria de i. A tela e o comando usam a mesma resposta.
function agendaPlano(s:any,i:number){
  const niveis=niveisPrevistos(s),d=plan({...s,levels:niveis},i),alvo=niveis[i]+1
  const erro=!agendaLimite(s)?'REQUIREMENT':agendaDe(s).length>=agendaLimite(s)?'AGENDA_CHEIA':
    !niveis[i]||alvo>MAX_LEVEL||d.req.length?'REQUIREMENT':d.cost.some((v:number,k:number)=>v>s.r[k])?'INSUFFICIENT_RESOURCES':''
  return {...d,alvo,erro}
}
// Tira da agenda o que deixou de ser possível (obra cancelada, demolição) e devolve tudo o que custou.
function agendaRevisa(s:any){
  const pedidos=agendaDe(s);if(!pedidos.length)return
  s.agenda=[]
  for(const a of pedidos){
    const niveis=niveisPrevistos(s)
    if(niveis[a.i]===a.alvo-1&&!plan({...s,levels:niveis},a.i).req.length)s.agenda.push(a)
    else devolverCusto(s,a,1,'Agenda · obra devolvida','inviavel')
  }
  if(!s.agenda.length)delete s.agenda
}
// Ocupa as filas livres com o primeiro pedido que já pode começar. O que depende de outra obra espera a vez.
function agendaAvanca(s:any){
  if(!s.agenda)return
  agendaRevisa(s)
  for(let q=freeBuildQueue(s);q;q=freeBuildQueue(s)){
    const a=agendaDe(s).find(a=>s.levels[a.i]===a.alvo-1&&!s.jobs.some((j:any)=>j.kind==='build'&&j.i===a.i)&&!plan(s,a.i).req.length)
    if(!a)break
    s.agenda.splice(s.agenda.indexOf(a),1)
    s.jobs.push({kind:'build',q,i:a.i,cost:a.cost,id:++s.id,start:s.t,end:s.t+1000*plan(s,a.i).sec,agendada:true,pedido:a.id})
  }
  if(!agendaDe(s).length)delete s.agenda
}
function agendaOrder(s:any,type:string,{i}:any){
  if(type==='agenda'){
    check(Number.isInteger(i)&&i>=0&&i<names.length,'INVALID')
    const p=agendaPlano(s,i)
    check(!p.erro,p.erro)
    const a={id:++s.id,i,alvo:p.alvo,cost:p.cost}
    book(s,p.cost.map((v:number)=>-v),'Obra agendada',custoFila(a))
    s.agenda=[...agendaDe(s),a]
  }else{
    const a=agendaDe(s).find(a=>a.id===i)
    check(a,'INVALID')
    s.agenda.splice(s.agenda.indexOf(a),1)
    devolverCusto(s,a,ECONOMY.refundRate,'Cancelamento','cancelamento')
  }
  agendaAvanca(s)
}
function pedidoValido(j:any,jobs:any[]){
  return j.kind==='build'&&j.agendada===true&&Number.isSafeInteger(j.pedido)&&j.pedido>0&&j.pedido<j.id&&
    !jobs.some(x=>x!==j&&(x.id===j.pedido||x.pedido===j.pedido))
}
function validAgenda(s:any){
  if(s.jobs?.some(j=>j.pedido!==undefined&&!pedidoValido(j,s.jobs)))return false
  const nat=(n:any)=>Number.isSafeInteger(n)&&n>=0
  return s.agenda===undefined||Array.isArray(s.agenda)&&s.agenda.length>0&&s.agenda.length<=RULES.obras.agenda+RULES.obras.agendaVip&&new Set(s.agenda.map((a:any)=>a?.id)).size===s.agenda.length&&
    Array.from(s.agenda).every((a:any)=>a&&nat(a.id)&&a.id<=s.id&&!s.jobs.some(j=>j.id===a.id||j.pedido===a.id)&&Number.isInteger(a.i)&&a.i>=0&&a.i<names.length&&Number.isInteger(a.alvo)&&a.alvo>1&&a.alvo<=MAX_LEVEL&&Array.isArray(a.cost)&&a.cost.length===4&&Array.from(a.cost).every(nat))
}
// Agenda danificada: devolve o que ainda der para ler e recomeça vazia.
function repairAgenda(s:any){
  if(validAgenda(s))return false
  const vistos=new Set(s.jobs.flatMap(j=>[j.id,j.pedido]))
  for(const l of s.ledger)if(l.custo?.evento&&l.custo.evento!=='pagamento')vistos.add(l.custo.origem)
  if(Array.isArray(s.agenda))for(const a of s.agenda){
    if(!isWholeList(a?.cost,4)||!a.cost.every((v:number)=>v<=cap(s)))continue
    // Cópias de uma mesma ordem ou de uma obra que já iniciou não
    // representam um segundo pagamento.
    const chave=Number.isSafeInteger(a.id)?a.id:JSON.stringify([a.i,a.alvo,a.cost])
    if(vistos.has(chave))continue
    vistos.add(chave)
    const id=Number.isSafeInteger(a.id)&&a.id>=0&&a.id<=s.id?a.id:++s.id
    devolverCusto(s,{id,agendada:true,cost:a.cost},1,'Agenda · recuperação','recuperacao')
  }
  delete s.agenda
  return true
}

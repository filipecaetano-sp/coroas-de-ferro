// Alianças: criação, convites, pedidos, cargos, permissões, diplomacia e histórico.
// A filiação continua gravada na cidade (region.clan), que é a única fonte da verdade; aqui ficam só
// os dados da aliança. Membro é a posição do reino em [jogador, ...rivais]. Rivais usam os mesmos comandos.
const ALLY_STANCES=['Neutra','Pacto de não agressão','Guerra declarada'] as const
const members=(w,id)=>[w,...w.bots].map((b,k)=>b.region.clan===id?k:-1).filter(k=>k>=0)
const memberCity=(w,k)=>k===0?w:w.bots[k-1]
const memberIndex=(w,s)=>s===w?0:w.bots.indexOf(s)+1
const allianceOf=(w,id)=>id>=0?w.alliances?.list[id]:undefined
const allianceName=(w,id)=>id<0?'Sem aliança':allianceOf(w,id)?.name??clans[id]??'Aliança'
// Cargo de comando: 2 líder, 1 oficial, 0 membro. (O posto por contribuição continua à parte.)
const allyRole=(a,k)=>!a?0:a.leader===k?2:a.officers.includes(k)?1:0
const newAlliance=(id,name,tag,leader,t,open,points=[0,0,0])=>({id,name,tag,open,created:t,leader,officers:[] as number[],requests:[] as number[],invites:[] as number[],diplomacy:{} as Record<string,number>,history:[] as {t:number,text:string}[],points})
// Cria o registro das duas alianças iniciais a partir do progresso já salvo.
function ensureAlliances(w){
  if(w.alliances||!Array.isArray(w.bots))return w
  const list={}
  for(const id of [0,1]){
    const m=members(w,id),leader=m.find(k=>k>0)??m[0]??-1
    list[id]=newAlliance(id,clans[id],['LOB','SOL'][id],leader,w.start,true,[w.region.points[id]||0,w.region.tech?.[id]?.[0]||0,w.region.tech?.[id]?.[1]||0])
  }
  w.alliances={next:2,list}
  syncAlliance(w)
  return w
}
function chronicle(w,a,text){a.history.unshift({t:w.t,text});a.history.length=Math.min(a.history.length,RULES.alianca.historico)}
const rulerName=(w,k)=>k===0?(w.perfil?.nome||w.cityName||'Seu governante'):w.bots[k-1].perfil?.nome||lordOf(w.bots[k-1]).split(' ·')[0]
// Motivo que impede trocar de aliança agora (marchas, reforços e espera), ou ''.
function moveBlock(w,s){
  if(s.jobs.some(j=>j.p))return 'Recolha as marchas antes.'
  if(stationed(w,s).length)return 'Há reforços aliados na cidade.'
  if(s.t<s.region.joined)return 'Aguarde para trocar de aliança.'
  return ''
}
function enterAlliance(w,s,a){
  const k=memberIndex(w,s)
  s.region.clan=a.id;s.region.joined=s.t+RULES.alianca.trocaMs
  for(const x of Object.values(w.alliances.list) as any[]){x.requests=x.requests.filter(q=>q!==k);x.invites=x.invites.filter(q=>q!==k)}
  if(a.leader<0)a.leader=k
  chronicle(w,a,rulerName(w,k)+' entrou na aliança')
  syncAlliance(w)
}
// Saída de um membro: liderança passa ao oficial (ou ao primeiro membro); aliança vazia deixa de existir.
function exitAlliance(w,k,text){
  const b=memberCity(w,k),a=allianceOf(w,b.region.clan)
  delete b.region.participou;delete b.region.ultimaAjuda;b.region.clan=-1;b.region.joined=b.t+RULES.alianca.trocaMs
  if(a){
    a.officers=a.officers.filter(o=>o!==k)
    chronicle(w,a,rulerName(w,k)+' '+text)
    const rest=members(w,a.id)
    if(!rest.length){
      if(valueWatcher&&a.fundo?.some(Boolean))valueWatcher(w,'fundo','dissolucao',a.fundo.map(x=>-x),b)
      delete w.alliances.list[a.id]
      for(const x of Object.values(w.alliances.list) as any[]){delete x.diplomacy[a.id];dropOffers(x,a.id)}
    }else if(a.leader===k){
      a.leader=a.officers.find(o=>rest.includes(o))??rest[0]
      a.officers=a.officers.filter(o=>o!==a.leader)
      chronicle(w,a,rulerName(w,a.leader)+' assumiu a liderança')
    }
  }
  syncAlliance(w)
}
const dropOffers=(a,id)=>{if(a.pactOffers){a.pactOffers=a.pactOffers.filter(x=>x!==id);if(!a.pactOffers.length)delete a.pactOffers}}
const validAllianceName=n=>typeof n==='string'&&/^[\p{L}\p{N}][\p{L}\p{N} '-]{2,23}$/u.test(n)&&!/\s\s|\s$/.test(n)
const validAllianceTag=n=>typeof n==='string'&&/^[\p{Lu}\p{N}]{2,4}$/u.test(n)
function validarRegistro(w,d,atual:any=null){
  check(validAllianceName(d.name)&&validAllianceTag(d.tag),'INVALID')
  for(const texto of [d.name,d.tag]){
    const partes=[...texto.split(/[ '-]/),texto.replace(/[ '-]/g,'')].map(nomeSimples)
    check(!partes.some(p=>NOMES_BARRADOS.has(perfilResumo(p))||NOMES_RESERVADOS.some(r=>nomeSimples(r)===p)),'INVALID')
  }
  const all=Object.values(w.alliances.list) as any[]
  check(!all.some(a=>a!==atual&&(a.name.toLocaleLowerCase('pt-BR')===d.name.toLocaleLowerCase('pt-BR')||a.tag===d.tag)),'NAME_TAKEN')
}
function createBlock(w,s){
  const c=RULES.alianca
  if(s.region.clan>=0)return 'Saia da aliança atual antes.'
  if(s.levels[0]<c.criarCastelo)return 'Castelo '+c.criarCastelo+' necessário.'
  if(!s.levels[14])return 'Construa a Embaixada.'
  return moveBlock(w,s)
}
// Todos os comandos de aliança (e a antiga entrada direta, "join").
function allianceOrder(w,s,type,d:any){
  ensureAlliances(w)
  const c=RULES.alianca,me=memberIndex(w,s),mine=allianceOf(w,s.region.clan),role=allyRole(mine,me)
  const target=()=>{check(Number.isSafeInteger(d.n??d.i),'INVALID');const a=allianceOf(w,d.n??d.i);check(a,'INVALID');return a}
  const other=()=>{check(Number.isSafeInteger(d.i)&&d.i>=0&&d.i<=w.bots.length&&d.i!==me,'INVALID');return d.i}
  const full=a=>members(w,a.id).length>=c.maxMembros
  switch(type){
    case 'allyCreate':{
      check(!createBlock(w,s),'REQUIREMENT')
      validarRegistro(w,d)
      const a=newAlliance(w.alliances.next,d.name,d.tag,me,s.t,false)
      if(d.cor!==undefined)identidadeCasa(a,d)
      spend(s,payable(s,c.custo),'Fundação de aliança');w.alliances.next++
      w.alliances.list[a.id]=a;enterAlliance(w,s,a)
      break
    }
    case 'join':case 'allyRequest':{
      const a=target()
      check(a.id!==s.region.clan&&!full(a),'REQUIREMENT')
      if(a.open||a.invites.includes(me)){
        check(!moveBlock(w,s),'REQUIREMENT')
        if(mine)exitAlliance(w,me,'deixou a aliança')
        enterAlliance(w,s,a)
      }else{
        check(!a.convite&&type!=='join'&&!a.requests.includes(me)&&a.requests.length<c.maxMembros,'REQUIREMENT')
        a.requests.push(me);chronicle(w,a,rulerName(w,me)+' pediu para entrar')
      }
      break
    }
    case 'allyWithdraw':{const a=target();check(a.requests.includes(me),'REQUIREMENT');a.requests=a.requests.filter(k=>k!==me);break}
    case 'allyLeave':{check(mine&&!moveBlock(w,s),'REQUIREMENT');exitAlliance(w,me,'deixou a aliança');break}
    case 'allyAccept':case 'allyReject':{
      const k=other();check(mine&&cargoPode(mine,me,1)&&mine.requests.includes(k),'REQUIREMENT')
      mine.requests=mine.requests.filter(q=>q!==k)
      if(type==='allyReject')break
      const b=memberCity(w,k)
      check(!full(mine)&&!moveBlock(w,b),'REQUIREMENT')
      if(b.region.clan>=0)exitAlliance(w,k,'deixou a aliança')
      enterAlliance(w,b,mine)
      break
    }
    case 'allyInvite':{
      const k=other(),b=memberCity(w,k)
      check(mine&&cargoPode(mine,me,0)&&b.region.clan!==mine.id&&!mine.invites.includes(k)&&!full(mine),'REQUIREMENT')
      mine.invites.push(k);chronicle(w,mine,rulerName(w,k)+' foi convidado')
      break
    }
    case 'allyAnswer':{
      const a=target();check(a.invites.includes(me),'REQUIREMENT')
      if(!d.accept){a.invites=a.invites.filter(k=>k!==me);break}
      check(!full(a)&&!moveBlock(w,s),'REQUIREMENT')
      if(mine)exitAlliance(w,me,'deixou a aliança')
      enterAlliance(w,s,a)
      break
    }
    case 'allyKick':{
      const k=other(),b=memberCity(w,k)
      check(mine&&b.region.clan===mine.id&&cargoPode(mine,me,2)&&role>allyRole(mine,k),'REQUIREMENT')
      // Não expulsa com tropas em jogo: elas ficariam presas entre alianças.
      check(!b.jobs.some(j=>j.p)&&!stationed(w,b).length,'REQUIREMENT')
      exitAlliance(w,k,'foi removido')
      break
    }
    case 'allyRole':{
      const k=other();check(mine&&role===2&&memberCity(w,k).region.clan===mine.id,'REQUIREMENT')
      const officer=mine.officers.includes(k)
      if(officer)mine.officers=mine.officers.filter(o=>o!==k)
      else{check(mine.officers.length<c.maxOficiais,'REQUIREMENT');mine.officers.push(k)}
      chronicle(w,mine,rulerName(w,k)+(officer?' deixou de ser oficial':' virou oficial'))
      break
    }
    case 'allyTransfer':{
      const k=other();check(mine&&role===2&&memberCity(w,k).region.clan===mine.id,'REQUIREMENT')
      check(mine.officers.includes(k)||mine.officers.length<c.maxOficiais,'REQUIREMENT')
      mine.officers=mine.officers.filter(o=>o!==k);mine.officers.push(me);mine.leader=k
      chronicle(w,mine,rulerName(w,k)+' recebeu a liderança')
      break
    }
    case 'allyOpen':{check(mine&&role===2,'REQUIREMENT');mine.open=!mine.open;mine.convite=false;chronicle(w,mine,mine.open?"Entrada aberta":"Entrada por pedido");break}
    case 'allyDiplomacy':{
      const a=target()
      check(mine&&cargoPode(mine,me,3)&&a.id!==mine.id&&[0,1,2].includes(d.stance),'REQUIREMENT')
      // Pacto de não agressão só vale com o aceite dos dois lados (senão uma aliança se tornaria
      // intocável sozinha). Guerra e neutralidade são decisões unilaterais e valem para os dois.
      if(d.stance===1&&!mine.pactOffers?.includes(a.id)){
        check(mine.diplomacy[a.id]!==1&&!a.pactOffers?.includes(mine.id),'REQUIREMENT')
        a.pactOffers=[...(a.pactOffers||[]),mine.id]
        chronicle(w,mine,'Pacto proposto · '+a.name);chronicle(w,a,'Proposta de pacto · '+mine.name)
        break
      }
      dropOffers(mine,a.id);dropOffers(a,mine.id)
      if(d.stance){mine.diplomacy[a.id]=d.stance;a.diplomacy[mine.id]=d.stance}
      else{delete mine.diplomacy[a.id];delete a.diplomacy[mine.id]}
      chronicle(w,mine,ALLY_STANCES[d.stance]+' · '+a.name);chronicle(w,a,ALLY_STANCES[d.stance]+' · '+mine.name)
      syncAlliance(w)
      break
    }
    default:check(false,'INVALID')
  }
}
// Rivais: líderes respondem pedidos; convidados sem cargo aceitam conforme o perfil.
function botAlliance(w,b,i){
  const a=allianceOf(w,b.region.clan),k=i+1
  if(a&&allyRole(a,k)>0)for(const q of a.requests.slice()){
    const cand=memberCity(w,q),type=cand.levels[0]>=2&&members(w,a.id).length<RULES.alianca.maxMembros?'allyAccept':'allyReject'
    if(type==='allyAccept'&&moveBlock(w,cand))continue
    try{allianceOrder(w,b,type,{i:q})}catch{}
  }
  if(allyRole(a,k)===2){
    // Líder rival responde propostas de pacto: Mercadores e Guardiões aceitam, os demais recusam.
    const paz=['Mercador','Guardião'].includes(personalityAt(papelDe(b,i)).nome)
    for(const id of (a.pactOffers||[]).slice())if(paz&&w.alliances.list[id])try{allianceOrder(w,b,'allyDiplomacy',{n:id,stance:1})}catch{}else dropOffers(a,id)
    return
  }
  for(const x of Object.values(w.alliances.list) as any[])if(x.invites.includes(k)){
    // Mercadores e Guardiões aceitam convites; os demais só quando estão sem aliança.
    const aceita=b.region.clan<0||personalityAt(papelDe(b,i)).nome==='Mercador'||personalityAt(papelDe(b,i)).nome==='Guardião'
    if(!aceita||!moveBlock(w,b))try{allianceOrder(w,b,'allyAnswer',{n:x.id,accept:aceita?1:0})}catch{}
  }
}
// Força da aliança: soma do poder dos membros (mesma medida da classificação de cidades).
function allianceRanking(w,power){
  return (Object.values(w.alliances?.list||{}) as any[]).map(a=>{const m=members(w,a.id)
    return {id:a.id,name:a.name,tag:a.tag,members:m.length,power:m.reduce((n,k)=>n+power(memberCity(w,k)),0)}})
    .sort((x,y)=>y.power-x.power||x.id-y.id)
}
function validAlliances(w){
  if(!w.alliances)return true
  const {next,list}=w.alliances,nat=n=>Number.isSafeInteger(n)&&n>=0,count=w.bots.length+1,member=k=>nat(k)&&k<count
  if(!nat(next)||!list||typeof list!=='object')return false
  for(const [key,a] of Object.entries(list) as any){
    if(String(a.id)!==key||a.id>=next||typeof a.name!=='string'||typeof a.tag!=='string')return false
    // Aliança sem ninguém não tem líder; com membros, o líder tem de ser um deles.
    if(a.leader===-1?members(w,a.id).length>0:!member(a.leader)||memberCity(w,a.leader).region.clan!==a.id)return false
    if(![a.officers,a.requests,a.invites].every(l=>Array.isArray(l)&&l.every(member)))return false
    if(a.fundo&&(!Array.isArray(a.fundo)||a.fundo.length!==4||!a.fundo.every(nat)))return false
    if(a.saberes&&(!Array.isArray(a.saberes)||a.saberes.length!==6||!a.saberes.every(x=>nat(x)&&x<=conselhoCfg.niveis)))return false
    if(a.estudo&&(!nat(a.estudo.i)||a.estudo.i>=6||!nat(a.estudo.fim)||!nat(a.estudo.inicio)||a.estudo.ajudas&&(!Array.isArray(a.estudo.ajudas)||!a.estudo.ajudas.every(member))))return false
    if(a.torres&&(!Array.isArray(a.torres)||a.torres.length>1+conselhoCfg.niveis||!a.torres.every(o=>inRealm(o.p)&&nat(o.fim)&&nat(o.vida)&&o.vida>0&&o.vida<=conselhoCfg.vida&&Array.isArray(o.ajudas)&&o.ajudas.every(member))))return false
    if(!Array.isArray(a.history)||!Array.isArray(a.points)||a.points.length!==3||!a.points.every(v=>nat(v)&&v<=20))return false
    if(a.pactOffers!==undefined&&!(Array.isArray(a.pactOffers)&&a.pactOffers.every(o=>list[o])))return false
    if(!a.diplomacy||Object.entries(a.diplomacy).some(([o,v]:any)=>!list[o]||![1,2].includes(v)))return false
  }
  return [w,...w.bots].every(b=>b.region.clan===-1||!!list[b.region.clan])
}

// Mutirão das guildas. Cada casa humana sustenta uma só aliança por semana.
// A contagem deriva da filiação atual. Nunca se entrega um prêmio transferível.
function mutiraoValido(m,t){
  return m===undefined||!!m&&Number.isSafeInteger(m.semana)&&m.semana>=0&&m.semana<=periodWeek(t)&&Number.isSafeInteger(m.cla)&&m.cla>=0
}
function mutirao(w,s){
  const cfg=RULES.alianca.mutirao,c=s.region.clan,semana=periodWeek(s.t)
  const assinou=b=>b.human&&b.region.clan===c&&c>=0&&b.region.mutirao?.semana===semana&&b.region.mutirao.cla===c
  const n=governors(w).filter(assinou).length
  const espera=Math.max(0,Math.max(s.start,(s.region.joined||0)-RULES.alianca.trocaMs)+cfg.permanencia-s.t)
  const usado=s.region.mutirao?.semana===semana
  return {n,espera,participa:assinou(s),usado,ativo:assinou(s)&&n>=cfg.minimo,
    pode:s.human&&c>=0&&!usado&&!espera&&s.levels[0]>=cfg.castelo,
    fim:((semana+1)*7-3)*86400000}
}
function registrarMutirao(w,s,a){
  if(!s.human)return
  const m=mutirao(w,s)
  if(!m.pode)return
  s.region.mutirao={semana:periodWeek(s.t),cla:a.id}
  chronicle(w,a,rulerName(w,memberIndex(w,s))+' contribuiu no mutirão das guildas')
}
function ajudaFila(w,s,j){
  return helpSeconds(s)+nivelCasa(s.region.conselho,5,s.t)*conselhoCfg.ajuda+(s.human&&['tech','heal'].includes(j.kind)&&mutirao(w,s).ativo?RULES.alianca.mutirao.segundos:0)
}

// Conselho. Dados opcionais nas alianças anteriores a 0.82. Os prazos são
// absolutos. A leitura não altera o mundo, mesmo na prévia de um comando.
const conselhoCfg=RULES.conselho
const corDaCasa=a=>conselhoCfg.cores[a?.cor??((a?.id||0)%conselhoCfg.cores.length)]
const acessoCasa=a=>a.open?1:a.convite?2:0
const cargoPode=(a,k,f)=>allyRole(a,k)===2||allyRole(a,k)===1&&(a.direitos?.[f]??(f<6))
function identidadeCasa(a,d){
  const c=conselhoCfg
  for(const [campo,lista] of [['cor',c.cores],['idioma',c.idiomas],['emblema',c.emblemas],['acesso',c.acessos]] as const)
    check(Number.isSafeInteger(d[campo])&&d[campo]>=0&&d[campo]<lista.length,'INVALID')
  check(typeof d.lema==='string'&&!descricaoRecusada(d.lema)&&/^[\p{L}\p{M}\p{N} .,!?()'’–-]{0,120}$/u.test(d.lema),'INVALID')
  Object.assign(a,{cor:d.cor,idioma:d.idioma,emblema:d.emblema,lema:d.lema.trim(),open:d.acesso===1,convite:d.acesso===2})
  if(a.convite)a.requests=[]
}
const nivelCasa=(a,i,t)=>(a?.saberes?.[i]||0)+(a?.estudo?.i===i&&a.estudo.fim<=t?1:0)
const torresCasa=(w:any):any[]=>Object.values(w.alliances?.list||{}).flatMap((a:any)=>(a.torres||[]).map(o=>({a,o})))
function torreEm(w,p){
  const l=w.alliances?.list
  for(const id in l){
    const a=l[id]
    if(a.torres)for(const o of a.torres)if(same(o.p,p))return {a,o}
  }
}
function planoTorre(w,a,p){
  const c=conselhoCfg,r=c.raio
  if(!a||!inRealm(p)||!landForCity(p)||tile(p).k!==7||monstroEm(w,p)||town(w,p))return 'Escolha terreno livre.'
  if(p.some(x=>x<r||x>=size-r)||cityGap(p,capital)<=r+5||governors(w).some(b=>b.estates.lands.some(l=>same(l.p,p))))return 'Casa reservada ou protegida.'
  if(torresCasa(w).some(({o})=>cityGap(o.p,p)<=2*r))return 'Área ocupada por outra torre.'
  const l=a.torres||[]
  if(l.length>=1+nivelCasa(a,4,w.t))return 'Pesquise Domínio para expandir.'
  if(l.length?!l.some(o=>o.fim<=w.t&&cityGap(o.p,p)===2*r+1&&o.p.some((v,i)=>Math.abs(v-p[i])<=2*r)):
     !members(w,a.id).some(k=>cityGap(memberCity(w,k).base,p)<=r))return l.length?'Encoste a área em uma face de uma torre pronta.':'Construa perto de um membro.'
  return ''
}
function defesaCasa(s,t=s.t,cidade=true){
  const a=s.region?.conselho,c=conselhoCfg
  return a?(nivelCasa(a,3,t)*c.taxa+(cidade&&a.torres.some(o=>o.fim<=t&&cityGap(o.p,s.base)<=c.raio)?c.defesa:0))/100:0
}
function espelhaCasa(b,a){
  if(!a?.saberes&&!a?.estudo&&!a?.torres){delete b.region.conselho;return}
  b.region.conselho={saberes:[...(a.saberes||[])],...(a.estudo?{estudo:{i:a.estudo.i,inicio:a.estudo.inicio,fim:a.estudo.fim}}:{}),torres:(a.torres||[]).map(({p,fim})=>({p:[...p],fim}))}
}
function metaCasa(w,a,b,i){
  const c=conselhoCfg,id=i?periodWeek(w.t):periodDay(w.t),g=a.metas?.[i],m=b.region.participou?.[i]
  const meta=g?.id===id?g:{id,n:0,alvo:c.meta[i]*Math.min(c.peso,Math.max(1,members(w,a.id).length))}
  return {meta,pessoal:m?.id===id&&m.cla===a.id?m.n:0,recebeu:b.region.resgates?.[i]===id}
}
function participaCasa(w,a,b,n){
  if(b!==w&&!b.human)return
  for(const i of [0,1]){
    const {meta,pessoal}=metaCasa(w,a,b,i)
    meta.n+=n;(a.metas??={})[i]=meta
    ;(b.region.participou??={})[i]={id:meta.id,cla:a.id,n:pessoal+n}
  }
  b.region.ultimaAjuda=b.t
}
function fundoCasa(w,a,b,valor,n){
  const novo=valor.map((x,k)=>(a.fundo?.[k]||0)+x)
  check(novo.every(Number.isSafeInteger),'STORE_LIMIT')
  a.fundo=novo
  if(valueWatcher)valueWatcher(w,'fundo','doacao',valor,b)
  participaCasa(w,a,b,n)
  chronicle(w,a,rulerName(w,memberIndex(w,b))+' doou '+valor.join(' / '))
}
function pagaCasa(w,a,custo,motivo,evento,b){
  check(custo.every((x,k)=>(a.fundo?.[k]||0)>=x),'INSUFFICIENT_RESOURCES')
  a.fundo=custo.map((x,k)=>a.fundo[k]-x)
  if(valueWatcher)valueWatcher(w,'fundo',evento,custo.map(x=>-x),b)
  chronicle(w,a,motivo+' · −'+custo.join(' / '))
}
function premioCasa(s,n,evento){
  check(s.strategy.merit+n<=maxMerit,'STORE_LIMIT')
  addMerit(s,n,evento)
}
function ordemCasa(w,b,d,prova=false){
  const c=conselhoCfg,r=b.region,a=allianceOf(w,r.clan),k=memberIndex(w,b),t=b.t,i=d.i,dia=periodDay(t)
  check(a&&d.cla===a.id,'REQUIREMENT')
  const pode=f=>check(cargoPode(a,k,f),'FORBIDDEN')
  const conta=()=>r.ajudas?.dia===dia?r.ajudas.n:0
  const ajuda=()=>{
    if(conta()<c.maxAjudas){addMerit(b,c.creditoAjuda,'ajuda');r.ajudas={dia,n:conta()+1}}
    participaCasa(w,a,b,1)
  }
  switch(d.op){
    case 'cor':check(typeof d.usar==='boolean','INVALID');r.tinta=d.usar;return
    case 'editar':{
      pode(6);check(t>=(a.editarEm||0),'REQUIREMENT')
      const anterior=a.name+' ['+a.tag+']'
      if(d.name!==a.name||d.tag!==a.tag)validarRegistro(w,d,a)
      identidadeCasa(a,d);a.name=d.name;a.tag=d.tag;a.editarEm=t+c.edicaoMs
      chronicle(w,a,anterior+' · identidade alterada por '+rulerName(w,k));break
    }
    case 'direito':
      check(a.leader===k&&Number.isInteger(i)&&c.funcoes[i]&&typeof d.permitir==='boolean','FORBIDDEN')
      ;(a.direitos??={})[i]=d.permitir
      chronicle(w,a,c.funcoes[i]+(d.permitir?' delegada aos oficiais':' reservada ao líder'));break
    case 'doar':{
      const n=d.n
      syncStrategy(b)
      check(Number.isSafeInteger(n)&&n>0&&n<=c.lotes&&b.strategy.donations+n<=c.doacoes&&t>=r.gift,'REQUIREMENT')
      const preco=donationCost(b).map(x=>x*n),ganho=n*Math.round(donationMerit(b)*(1+.1*allyRank(b)))
      check(b.strategy.merit+ganho<=maxMerit,'STORE_LIMIT')
      spend(b,preco,'Tesouro da aliança');addMerit(b,ganho);fundoCasa(w,a,b,preco,n)
      b.strategy.donations+=n;r.gift=t+c.intervalo;r.given=(r.given||0)+n;registrarMutirao(w,b,a);break
    }
    case 'estudo':{
      pode(4)
      check(Number.isInteger(i)&&i>=0&&i<c.estudos.length,'INVALID')
      const l=nivelCasa(a,i,t),pai=c.pais[i]
      check(c.estudos[i]&&l<c.niveis&&(!a.estudo||a.estudo.fim<=t)&&(pai<0||nivelCasa(a,pai,t)>l),'REQUIREMENT')
      pagaCasa(w,a,c.estudoCusto.map(v=>v*(l+1)),c.estudos[i]+' '+(l+1)+' · '+rulerName(w,k),'estudo',b)
      if(a.estudo)(a.saberes??=c.estudos.map(()=>0))[a.estudo.i]=nivelCasa(a,a.estudo.i,t)
      a.estudo={i,inicio:t,fim:t+c.estudoMs*(l+1)};break
    }
    case 'apoiar':{
      const e=a.estudo
      check(e&&e.inicio===d.inicio&&e.fim>t&&!(e.ajudas||[]).includes(k)&&(e.ajudas||[]).length<c.apoios,'REQUIREMENT')
      ;(e.ajudas??=[]).push(k);e.fim=Math.max(t,e.fim-c.estudoAjuda);ajuda()
      chronicle(w,a,rulerName(w,k)+' apoiou '+c.estudos[e.i]);break
    }
    case 'obra':
      pode(5);check(!planoTorre(w,a,d.p),'REQUIREMENT')
      pagaCasa(w,a,c.torreCusto,'Torre em '+d.p+' · '+rulerName(w,k),'torre',b)
      ;(a.torres??=[]).push({p:[...d.p],fim:t+c.torreMs,vida:c.vida,ajudas:[]});break
    case 'vigiar':case 'reparar':case 'erguer':case 'cercar':{
      check(inRealm(d.p),'INVALID')
      const alvo=torreEm(w,d.p);check(alvo,'REQUIREMENT')
      const {o,a:dono}=alvo
      if(d.op==='cercar'){
        pode(5)
        check(dono.id===d.alvo&&a.diplomacy[dono.id]===2&&o.fim<=t&&t>=(r.cercoCasa||0)&&cityGap(b.base,o.p)<=c.alcance&&sum(b.army)>=c.soldados&&Math.max(r.shield,r.peace)<=t,'REQUIREMENT')
        spend(b,c.ataque,'Cerco à torre');r.cercoCasa=t+c.cercoMs
        if(o.vigia>t){
          delete o.vigia
          const aviso='Vigília em '+o.p+' conteve '+a.tag
          chronicle(w,dono,aviso);chronicle(w,a,aviso);break
        }
        o.vida--
        if(!o.vida)dono.torres=dono.torres.filter(x=>x!==o)
        const msg='Torre '+o.p+(o.vida?' atacada':' destruída')+' por '+a.tag
        chronicle(w,dono,msg);chronicle(w,a,msg)
      }else{
        check(dono===a,'FORBIDDEN')
        if(d.op==='vigiar'){
          check(o.fim<=t&&t>=(o.vigiaEm||0),'REQUIREMENT')
          spend(b,c.reparo,'Vigília da torre');o.vigia=t+c.vigiaMs;o.vigiaEm=t+c.intervaloVigia
          chronicle(w,a,rulerName(w,k)+' montou vigília em '+o.p)
        }else if(d.op==='reparar'){
          pode(5);check(o.vida<c.vida,'REQUIREMENT')
          pagaCasa(w,a,c.reparo,'Reparo em '+o.p+' · '+rulerName(w,k),'reparo',b);o.vida++
        }else{
          check(o.fim>t&&!o.ajudas.includes(k),'REQUIREMENT')
          o.fim=Math.max(t,o.fim-c.obraAjuda);o.ajudas.push(k);ajuda()
          chronicle(w,a,rulerName(w,k)+' ajudou na torre '+o.p)
        }
      }
      break
    }
    case 'ajudar':{
      check(Number.isSafeInteger(i),'INVALID')
      const outro=memberCity(w,i)
      check(i>=0&&outro&&outro!==b&&outro.region.clan===a.id,'REQUIREMENT')
      const j=outro.jobs.find(j=>j.id===d.fila)
      check(j&&['build','train','heal','tech'].includes(j.kind)&&!j.helped&&j.end>t,'REQUIREMENT')
      const reducao=Math.min(ajudaFila(w,outro,j)*1000,Math.floor((j.end-t)*.2))
      check(reducao>0,'REQUIREMENT');j.helped=true;j.end-=reducao
      outro.v++;ajuda();chronicle(w,a,rulerName(w,k)+' ajudou '+rulerName(w,i));break
    }
    case 'meta':{
      check(i===0||i===1,'INVALID')
      const {meta,pessoal,recebeu}=metaCasa(w,a,b,i)
      check(pessoal&&!recebeu&&meta.n>=meta.alvo,'REQUIREMENT')
      premioCasa(b,c.premio[i],'meta-'+i);(r.resgates??={})[i]=meta.id;break
    }
    case 'chat':
      check(prova&&r.diaChat!==dia,'REQUIREMENT')
      premioCasa(b,c.creditoChat,'chat');r.diaChat=dia;break
    default:check(false,'INVALID')
  }
  syncAlliance(w)
}

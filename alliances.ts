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
  b.region.clan=-1;b.region.joined=b.t+RULES.alianca.trocaMs
  if(a){
    a.officers=a.officers.filter(o=>o!==k)
    chronicle(w,a,rulerName(w,k)+' '+text)
    const rest=members(w,a.id)
    if(!rest.length){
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
  const target=()=>{const a=allianceOf(w,d.n??d.i);check(a,'INVALID');return a}
  const other=()=>{check(Number.isSafeInteger(d.i)&&d.i>=0&&d.i<=w.bots.length&&d.i!==me,'INVALID');return d.i}
  const full=a=>members(w,a.id).length>=c.maxMembros
  switch(type){
    case 'allyCreate':{
      check(!createBlock(w,s),'REQUIREMENT')
      check(validAllianceName(d.name)&&validAllianceTag(d.tag),'INVALID')
      const all=Object.values(w.alliances.list) as any[]
      check(!all.some(a=>a.name.toLocaleLowerCase('pt-BR')===d.name.toLocaleLowerCase('pt-BR')||a.tag===d.tag),'NAME_TAKEN')
      spend(s,payable(s,c.custo),'Fundação de aliança')
      const a=newAlliance(w.alliances.next++,d.name,d.tag,me,s.t,false)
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
        check(type!=='join'&&!a.requests.includes(me)&&a.requests.length<c.maxMembros,'REQUIREMENT')
        a.requests.push(me);chronicle(w,a,rulerName(w,me)+' pediu para entrar')
      }
      break
    }
    case 'allyWithdraw':{const a=target();check(a.requests.includes(me),'REQUIREMENT');a.requests=a.requests.filter(k=>k!==me);break}
    case 'allyLeave':{check(mine&&!moveBlock(w,s),'REQUIREMENT');exitAlliance(w,me,'deixou a aliança');break}
    case 'allyAccept':case 'allyReject':{
      const k=other();check(mine&&role>0&&mine.requests.includes(k),'REQUIREMENT')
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
      check(mine&&role>0&&b.region.clan!==mine.id&&!mine.invites.includes(k)&&!full(mine),'REQUIREMENT')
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
      check(mine&&b.region.clan===mine.id&&role>allyRole(mine,k),'REQUIREMENT')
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
      mine.officers=mine.officers.filter(o=>o!==k);mine.officers.push(me);mine.leader=k
      mine.officers=mine.officers.slice(-c.maxOficiais)
      chronicle(w,mine,rulerName(w,k)+' recebeu a liderança')
      break
    }
    case 'allyOpen':{check(mine&&role===2,'REQUIREMENT');mine.open=!mine.open;break}
    case 'allyDiplomacy':{
      const a=target()
      check(mine&&role>0&&a.id!==mine.id&&[0,1,2].includes(d.stance),'REQUIREMENT')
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
  return helpSeconds(s)+(s.human&&['tech','heal'].includes(j.kind)&&mutirao(w,s).ativo?RULES.alianca.mutirao.segundos:0)
}

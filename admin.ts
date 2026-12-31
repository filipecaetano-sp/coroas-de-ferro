// Privileged orders are never accepted by the public act() switch.
// The authenticated gateway alone may call adminOrder on a cloned transaction.
// Configuração central das ferramentas de desenvolvimento. Ligadas durante o desenvolvimento, sem senha no
// modo offline. Numa versão de produção, basta trocar `habilitado` para false: o menu some e o motor recusa.
const DEV_TOOLS={habilitado:true}
const auditLimit=150
function validAudit(s) {
  return Array.isArray(s.audit)&&s.audit.length<=auditLimit&&s.audit.every(x=>x&&Number.isSafeInteger(x.t)&&Number.isSafeInteger(x.target)&&x.target>=0&&x.target<RULES.reino.vagas&&typeof x.action==='string'&&x.action.length<30&&typeof x.detail==='string'&&x.detail.length<=200)
}
function adminOrder(w,payload) {
  return comOrigem('administracao',()=>executarAdmin(w,payload))
}
function executarAdmin(w,payload) {
  check(DEV_TOOLS.habilitado,'FORBIDDEN')
  const {target,action,i,n,item} = payload||{}
  const all=governors(w)
  check(Number.isSafeInteger(target)&&target>=0&&target<all.length,'INVALID')
  const b=all[target]
  const integer=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max
  const index=(v,max)=>integer(v,0,max-1)
  let detail=''
  switch(action){
    case 'advanceTime': {
      // Avança o MUNDO inteiro pelo motor real de tempo (filas, marchas, rivais, produção, capital),
      // não só o relógio da tela. O deslocamento fica gravado na partida.
      check(integer(n,1,RULES.mundo.avancoMaximoMs/60000),'INVALID')
      const ms=n*60000
      w.clockOffset=(w.clockOffset||0)+ms
      simulate(w,w.t+ms)
      detail='Tempo avançado: '+(n%1440===0?n/1440+' d':n%60===0?n/60+' h':n+' min');break
    }
    case 'allItems':
      check(integer(n,1,1000),'INVALID')
      for(const d of itemCatalog)check(itemCount(b,d.id)+n<=itemLimit,'ITEM_LIMIT')
      for(const d of itemCatalog)modifyItem(b,d.id,n)
      detail='Todos os '+itemCatalog.length+' itens +'+n+' de cada';break
    case 'allResources':
      check(integer(n,1,100000),'INVALID')
      check(b.pending.every(v=>v<=Number.MAX_SAFE_INTEGER-n),'ITEM_LIMIT')
      credit(b,[n,n,n,n],'Área do desenvolvedor')
      detail='Todos os recursos +'+n+' de cada';break
    case 'resource': {
      check(index(i,4)&&integer(n,-100000,100000)&&n!==0,'INVALID')
      let d=zero()
      if(n>0){d[i]=n;credit(b,d,'Administração')}
      else{
        check(b.r[i]+b.pending[i]>=-n,'INSUFFICIENT_RESOURCES')
        d[i]=-Math.min(-n,b.r[i]);book(b,d,'Administração')
        if(n!==d[i]){
          const ajuste=zero();ajuste[i]=n-d[i]
          moverReserva(b,ajuste,'administracao')
        }
      }
      detail=goods[i]+' '+(n>0?'+':'')+n;break
    }
    case 'item':
      check(typeof item==='string'&&Object.hasOwn(itemsById,item)&&integer(n,-10000,10000)&&n!==0,'INVALID')
      modifyItem(b,item,n);detail=itemsById[item].name+' '+(n>0?'+':'')+n;break
    case 'wound': {
      check(index(i,4)&&integer(n,1,100000)&&n<=b.army[i]&&n<=freeBeds(b),'REQUIREMENT')
      b.army[i]-=n;b.hurt[i]+=n
      detail=units[i]+' · '+n+' feridos no hospital';break
    }
    case 'provision': {
      check(b.levels[0]===RULES.legado.castelo&&index(i,RULES.legado.projetos.length),'REQUIREMENT')
      const falta=legadoPlano(b,i).falta
      check(sum(falta)>0,'EMPTY')
      credit(b,falta,'Ensaio de obra do reino')
      detail='Insumos de teste · '+RULES.legado.projetos[i].nome;break
    }
    case 'troops':
      check(index(i,4)&&integer(n,-100000,100000)&&n!==0&&b.army[i]+n>=0&&b.army[i]+n<=1000000,'INVALID')
      b.army[i]+=n;detail=units[i]+' '+(n>0?'+':'')+n;break
    case 'building':
      check(index(i,names.length)&&integer(n,1,MAX_LEVEL)&&n>b.levels[i]&&(!i||n<=b.levels[0]),'REQUIREMENT')
      // Unidades extras seguem o limite por nível de castelo.
      check(i<16||b.levels[0]>=UNLOCKS[i].nivel,'REQUIREMENT')
      check(!b.jobs.some(j=>j.kind==='build'&&j.i===i),'QUEUE_BUSY')
      if(b.layout&&!b.levels[i]){
        let p=suggestParcel(b,i);check(p!==null,'PARCEL');b.layout[i]=p
      }
      b.levels[i]=n;if(!i)abreRegioes(b);detail=names[i]+' → Nv. '+n;break
    // Contas de teste: recomeça o roteiro (0) ou repõe a cena de uma região já aberta (2 ou 3). Prêmios e capítulos pagos não voltam.
    case 'tutorial': {
      check(b.carteira?.ambiente!=='producao','FORBIDDEN');check(!!b.story&&[0,2,3].includes(n),'INVALID')
      if(n){check(b.story.regioes.includes(n),'REQUIREMENT');b.story.regioes=b.story.regioes.filter((r:number)=>r!==n);detail='Cena da expansão reposta · '+REGIOES[n-1].nome}
      else{b.story={...storyNew(),prologo:true,premio:b.story.premio,capitulos:b.story.capitulos,regioes:b.story.regioes};detail='Tutorial reiniciado'}
      break
    }
    case 'complete':
      check(b.jobs.some(j=>['build','train','tech','heal'].includes(j.kind)),'EMPTY')
      b.jobs.filter(j=>['build','train','tech','heal'].includes(j.kind)).forEach(j=>j.end=b.t)
      advance(b,b.t,w);detail='Filas internas concluídas';break
    case 'shield':
      check(integer(n,0,72),'INVALID');b.region.shield=n?b.t+n*3600000:0;detail='Proteção: '+n+' h';break
    case 'repair':
      check(b.region.breach>0,'EMPTY');b.region.breach=0;muroPronto(b);detail='Muro reparado';break
    case 'heal':
      check(sum(b.hurt)>0,'EMPTY');b.hurt.forEach((v,k)=>{b.army[k]+=v;b.healed+=v});b.hurt=zero();detail='Soldados feridos recuperados';break
    case 'xp':
      check(index(i,3)&&integer(n,-10000,10000)&&n!==0&&b.region.xp[i]+n>=0,'INVALID')
      b.region.xp[i]+=n;detail=officers[i]+' XP '+(n>0?'+':'')+n;break
    case 'research':
      check(index(i,research.length)&&integer(n,0,researchLimit(b,i))&&!b.jobs.some(j=>j.kind==='tech'&&j.i===i),'REQUIREMENT')
      if(i===ESTUDO_UNICO.tributos.i&&n!==b.tech[i]&&b.estates.lands.length)accrue(b,b.t)
      b.tech[i]=n;detail=research[i]+' → '+n;break
    // Moeda de teste: a carteira vira 'ensaio' e nunca mais serve para produção. Em produção o motor recusa.
    case 'vigor':
      check(b.carteira?.ambiente!=='producao','FORBIDDEN')
      check(integer(n,vigorReserva(b),VIGOR.maximo),'INVALID')
      b.vigor={...vigorRegistro(b),n,t:b.t}
      detail='Vigor de teste → '+n
      break
    case 'moedas':
      check(integer(n,-1000000,1000000)&&n!==0,'INVALID');carteiraIniciar(b);check(b.carteira.ambiente!=='producao','WALLET_ENV')
      if(b.carteira.ambiente==='local')carteiraAmbiente(b,'ensaio')
      carteiraLanca(b,{q:n,tipo:'ajuste',origem:n>0?'administração':'carteira',destino:n>0?'carteira':'administração',ref:'teste'});detail='Moedas Reais de teste '+(n>0?'+':'')+n;break
    default: throw Error('INVALID')
  }
  b.v++
  if(b!==w)w.v++
  w.audit.unshift({t:w.t,target,action,detail})
  w.audit=w.audit.slice(0,auditLimit)
  return detail
}
// O que pode impedir esta cidade de avançar: lote para cada construção exigida, produção do recurso que falta e obra sob a névoa.
function territorioDiagnostico(b){
  const nivel=b.levels[0],impedimentos:string[]=[],avisos:string[]=[]
  const regioes=REGIOES.map((r:any)=>{const l=CITY_LOTS.filter(x=>x.regiao===r.id),c=(u:string)=>l.filter(x=>x.uso===u).length;return {id:r.id,nome:r.nome,castelo:r.castelo,aberta:regiaoAberta(r.id,nivel),principais:c('principal'),produtivos:c('produtivo'),usados:l.filter(x=>lotOwner(b,x.id)>=0).length}})
  for(let n=nivel+1;n<=Math.min(MAX_LEVEL,Math.max(11,nivel+1));n++)for(const [i,k] of castleNeeds(n)){
    if(i===12||typeActive(b,typeOf(i)))continue
    if(UNLOCKS[i].nivel>n-1)impedimentos.push('Castelo '+n+' pede '+names[i]+', que só abre no '+UNLOCKS[i].nivel)
    else if(!castleLock(b,i)&&b.layout&&suggestParcel(b,i)===null)impedimentos.push('Sem lote para '+names[i]+' (castelo '+n+' pede nível '+k+')')
  }
  ;(b.layout||[]).forEach((p:any,i:number)=>{if(p>0&&!lotUnlocked(p,nivel))impedimentos.push(names[i]+' está no lote '+p+', sob a névoa')})
  const x=nextInvestment(b,0)
  if(x)x.d.cost.forEach((v:number,k:number)=>{if(v>b.r[k]+collectable(b,k)&&rate(b,k)<=0)avisos.push('Falta '+goods[k].toLowerCase()+' para '+names[x.i]+' e a cidade não produz: colher no mapa')})
  const anexos=(b.layout||[]).filter((p:any)=>p<0).length;if(anexos)avisos.push(anexos+' construções dividem lote e ganham o próprio quando a região abrir')
  return {nivel,regioes,impedimentos:[...new Set(impedimentos)],avisos,proxima:x?names[x.i]+' · nível '+(b.levels[x.i]+1):null,expansao:b.story?storyExpansao(b):0,tutorial:b.story?storyDiagnostico(b):null}
}
function adminOverview(w,remote=false) {
  return {now:w.t,offset:w.clockOffset||0,players:governors(w).map((b,i)=>({id:i,territorio:territorioDiagnostico(b),name:b.cityName||(i===0?'Valedouro':remote&&i===1?'Altamar':rivals[i-1]+' · IA'),vigor:vigorInfo(b),producao:goods.map((_,k)=>rate(b,k)),consumo:upkeepPerHour(b),levels:b.levels.slice(),resources:b.r.slice(),pending:b.pending.slice(),troops:b.army.slice(),hurt:b.hurt.slice(),tech:b.tech.slice(),xp:b.region.xp.slice(),shield:b.region.shield,breach:b.region.breach,jobs:b.jobs.length,storage:cap(b),giro:goods.map((_,k)=>limiteLocal(b,k)),armyCapacity:armyCapacity(b),power:power(b),lordLevel:lordLevel(b),base:b.base.slice(),gear:b.region.gear.slice(),inventory:Object.fromEntries(itemCatalog.map(x=>[x.id,itemCount(b,x.id)]))})),audit:w.audit.slice(0,30),t:w.t}
}

// Castelos de IA do reino online, criados e cuidados pela Central Administrativa. Só o servidor chama estas funções; a campanha do aparelho
// continua com os doze rivais fundadores e não passa por aqui. `b.ia` marca o castelo posto pela administração; `b.fora` diz que ele não
// está no mapa: 'desativado' guarda cidade, tropa e endereço para voltar, 'removido' é uma posição vazia que o próximo castelo reaproveita.
// Quem está fora tem um endereço além da fronteira, um por posição (foraDoMapa): nenhuma marcha, busca, batedor, criatura ou rival o alcança, em qualquer versão do aplicativo.
// O motor não sorteia: o lugar sai do estado do mundo, como no ingresso de uma conta.
const foraDoMapa=(i:number)=>[9999,i]
const IA_NOMES=['Aldebrando','Berengário','Clotário','Dagoberto','Ermengarda','Fulgêncio','Gisela','Hildegarda','Isolda','Joscelino','Leovigildo','Matilde','Norberto','Odorico','Petronila','Ramiro','Sigeberto','Teodora','Urraca','Valdemar','Witiza','Ximena','Ataulfo','Brunilda','Constança','Desidério','Eurico','Frederico','Gontrano','Hermínia']
const IA_ERROS:Record<string,string>={TERRAIN:'Esse terreno não recebe castelo.',OCCUPIED:'Perto demais de outra cidade.',TERRITORY:'Há um território de outra aliança ao lado.',REQUIREMENT:'Os ermos exigem um castelo de nível mais alto.',LUGAR:'Não há lugar livre com essas escolhas.',CHEIO:'O limite de castelos de IA foi atingido.',NOME:'Já existe um castelo com esse nome.'}
const papelDe=(b:any,i:number)=>b.ia?b.ia.perfil:((i%4)+4)%4
const noMapa=(b:any)=>!b.fora
const iaNomeOk=(n:any)=>typeof n==='string'&&/^[\p{L}\p{N}][\p{L}\p{N} '-]{1,23}$/u.test(n)&&!/\s\s|\s$/.test(n)
// Confere o que a administração gravou. Pessoa nunca tem estas marcas.
function validIa(b:any){
  if(b.ia!==undefined&&!(b.human===false&&b.ia&&iaNomeOk(b.ia.nome)&&[0,1,2,3].includes(b.ia.perfil)&&Number.isSafeInteger(b.ia.criado)&&b.ia.criado>=0))return false
  if(b.fora===undefined)return b.casa===undefined
  if(b.human||!['desativado','removido'].includes(b.fora)||!(b.base[0]===9999&&b.base[1]>=0&&b.base[1]<RULES.reino.vagas)||b.jobs.length||b.estates.lands.length||b.region.clan!==-1)return false
  return b.fora==='desativado'?!!b.ia&&Array.isArray(b.casa)&&b.casa.length===2&&inRealm(b.casa):b.casa===undefined&&b.ia===undefined
}
// Quem se aproxima de uma cidade que saiu do mapa volta para casa com tudo; acordos, propostas e rancores com ela perdem o sentido.
function soltaEndereco(w:any,b:any){
  const p=b.base
  for(const g of governors(w)){
    if(g===b)continue
    let mexeu=false
    for(const j of g.jobs.slice()){
      if(!j.p||j.kind==='back'||!same(j.p,p)||j.action==='capital'||!g.jobs.includes(j))continue
      mexeu=true
      if(j.kind==='hold'&&j.rallyHost){cancelRally(w,g);report(g,j,'O alvo deixou o mapa · ataque conjunto desfeito');continue}
      g.jobs.splice(g.jobs.indexOf(j),1)
      if(j.action==='wrally')releaseRally(w,g,j.rally)
      const volta=j.kind==='hold'?{ms:j.duration}:marchaRetirada(g,j) as any
      j.frac=j.kind==='hold'?1:marchProgress(j,g.t)
      back(g,j,volta.ms)
      if(volta.parte)j.parte=volta.parte
      report(g,j,'O alvo deixou o mapa · retorno')
    }
    // Tropa da IA emprestada a uma mobilização volta para a cidade dela; a marcha segue só com a de quem a abriu.
    for(const j of g.jobs)if(j.partner&&same(j.partner,p)){restorePartner(w,j);delete j.partner;j.assist=0;mexeu=true}
    if(g.estates.treaty&&same(g.estates.treaty.p,p)){g.estates.treaty=null;mexeu=true}
    for(const k of ['grudge','spy'])if(g[k]&&same(g[k].p,p)){delete g[k];mexeu=true}
    if(mexeu)g.v++
  }
  if(w.offers)w.offers=w.offers.filter((o:any)=>!same(o.p,p))
}
const tropaFora=(l:any[])=>l.reduce((n:number[],j:any)=>j.p&&j.a?n.map((v,k)=>v+j.a[k]):n,zero())
// Ficha em branco na mesma posição: só ficam o que identifica o lugar e os contadores que não podem voltar atrás.
function iaLimpa(w:any,b:any){
  const {v,id,seat,cup,court,human,pioneer,base}=b,limpo:any=initial(w.t)
  for(const k of Object.keys(b))delete b[k]
  Object.assign(b,limpo,{v,id,seat,cup,court,human,base,used:w.used},pioneer?{pioneer}:{});b.region.clan=-1
}
// Tira um castelo de IA do mapa. Com `guardar`, tudo o que é dele espera a volta; sem, a posição fica vazia.
function registrarPresencaIA(b,sinal){
  if(!b.ia||b.fora)return
  const evento=sinal>0?'ativacao':'retirada-mapa'
  const vetor=a=>a.map(v=>v?sinal*v:0)
  if(flowWatcher)flowWatcher(vetor(b.r),evento,b.t,null,b,'ia')
  if(stockWatcher&&b.stock.some(Boolean))stockWatcher(b,evento,vetor(b.stock),b.t)
  registrarAcervo(b,evento,sinal)
  registrarValor(b,'merito',evento,sinal*b.strategy.merit)
}
function iaTira(w:any,i:number,guardar:boolean){
  const b=governors(w)[i];check(b&&!b.human&&(b.ia||i<REINO_FUNDADOR),'INVALID')
  if(!b.fora){
    // A tropa na estrada volta para o quartel antes de o castelo sair; obra, treino e estudo em andamento são desfeitos.
    const emMarcha=tropaFora(b.jobs)
    soltaEndereco(w,b)
    recolheGovernador(w,i)
    b.army=b.army.map((v:number,k:number)=>v+emMarcha[k])
    registrarPresencaIA(b,-1)
    b.estates=estates();b.casa=b.base;b.base=foraDoMapa(i)
  }
  if(!guardar){
    delete b.casa;delete b.ia
    // A posição zero é o próprio mundo: dela só saem tropa e recurso. As outras voltam a ser uma ficha em branco.
    if(i)iaLimpa(w,b)
    b.base=foraDoMapa(i);b.army=zero();b.r=zero();b.pending=zero();b.stock=zero()
  }
  b.next=Number.MAX_SAFE_INTEGER;b.region.shield=Number.MAX_SAFE_INTEGER;b.fora=guardar?'desativado':'removido'
  b.v++
}
// As criaturas que nascerem daqui em diante seguem as cidades que estão no mapa: o retrato em vigor é refeito, sem abrir outro.
const iaRetrato=(w:any)=>{const r=w.cacadas?.retratos?.at(-1);if(r)retratoReino(w,r.t)}
// Reino que nasceu com os rivais da campanha: eles saem do mapa uma vez só. Contas, cidades abandonadas e castelos da Central não são tocados.
function iaAposenta(w:any){
  let n=0
  governors(w).forEach((b:any,i:number)=>{if(i<REINO_FUNDADOR&&!b.human&&!b.ia&&!b.fora){iaTira(w,i,false);n++}})
  if(n)iaRetrato(w)
  return n
}
function iaLugar(w:any,b:any,provincia:number){
  const r=RULES.reino.ingresso,todos=governors(w).filter((g:any)=>g!==b&&noMapa(g)),n=governors(w).length
  for(let k=0;k<r.tentativas*4;k++){
    const p=[hash(k,n+b.v,seed+4201)%size,hash(n+b.v,k,seed+5303)%size]
    if(provincia>=0?provinciaDe(p)!==provincia:!provinciaDe(p))continue
    if(cityBlock(w,b,p,'aleatorio')||todos.some((g:any)=>cityGap(g.base,p)<r.folga))continue
    return p
  }
  return null
}
// Ergue a cidade no porte de um rival que tivesse crescido até o nível `n`: as mesmas construções, estudos e tropas que a regra permite.
const IA_PORTE:number[][]=[[1,.75],[2,.6],[3,.6],[4,.8],[5,.75],[6,.6],[7,.65],[8,.85],[9,.75],[10,.7],[11,.6],[12,.95],[14,.6],[15,.7]]
function iaErgue(w:any,b:any,i:number,n:number){
  const papel=papelDe(b,i)
  b.levels=names.map((_,k)=>+(k===13));b.levels[0]=n
  const poe=(k:number,v:number)=>{if(!castleLock(b,k))b.levels[k]=Math.max(1,Math.min(n,Math.round(v)))}
  for(const [k,f] of IA_PORTE)if(k!==11&&k!==15||papel>1)poe(k,n*f)
  for(const t of [5,1,6,7])slotsOf(t).slice(1,1+Math.floor(n/(t<6?3:6))).forEach((k:number)=>poe(k,n*.6))
  delete b.demolitionPeaks;delete b.agenda
  b.tech=research.map(()=>0)
  for(let k=Math.round(n*n*.27);k>0;k--){const r=nextResearch(b,i);if(r<0)break;b.tech[r]++}
  b.tier=[1,1,1,1].map((_,u)=>b.levels[schools[u]]?Math.max(1,Math.min(MAX_TIER,Math.floor(n/4.5))):1)
  b.army=zero();b.hurt=zero();b.traps=0
  const alvo=armyGoal(b,i),peso=[.42,.25,.23,papel>1?.1:0].map((v,u)=>b.levels[schools[u]]?v:0),soma=sum(peso)||1
  b.army=peso.map(v=>Math.floor(alvo*v/soma))
  b.r=[160,160,110,30].map(v=>Math.min(cap(b),v*n*n));b.stock=zero();b.pending=zero();b.held=names.map(()=>0)
  b.region.breach=0;b.lordXP=legacyLordXP(b)
}
const iaTodos=(w:any)=>governors(w).map((b:any,i:number)=>({b,i})).filter((x:any)=>x.b.ia)
const iaNomeLivre=(w:any,nome:string,menos?:any)=>!iaTodos(w).some((x:any)=>x.b!==menos&&x.b.ia.nome.toLowerCase()===nome.toLowerCase())
function iaNomeNovo(w:any){
  for(let volta=1;;volta++)for(const n of IA_NOMES){const nome=volta>1?n+' '+volta:n;if(iaNomeLivre(w,nome))return nome}
}
function iaPousa(w:any,b:any,{provincia=-1,p}:any){
  if(p){const m=cityBlock(w,b,p,'aleatorio');check(!m,m);b.base=p.slice()}
  else{const l=iaLugar(w,b,provincia);check(l,'LUGAR');b.base=l}
}
function iaCria(w:any,{nivel,perfil,nome,provincia,p}:any){
  check(iaTodos(w).length<RULES.reino.castelosIa,'CHEIO')
  let i=w.bots.findIndex((b:any)=>b.fora==='removido')+1
  const novo=!i;if(novo){i=w.bots.length+1;check(lugaresOk(i+1),'CHEIO')}
  const antes=novo?null:w.bots[i-1],b:any=initial(w.t)
  b.human=false;b.seat=i-1;b.v=(antes?.v||0)+1;b.id=antes?.id||0;b.base=foraDoMapa(i);b.region.clan=-1;b.region.shield=0;b.boost=0
  if(w.pioneer)b.pioneer=true
  if(nome)check(iaNomeLivre(w,nome),'NOME')
  b.ia={nome:nome||iaNomeNovo(w),perfil:perfil??i%4,criado:w.t}
  // Lugares do reino novo na posição antiga: histórico e disputa em curso não herdam o que era do ocupante anterior.
  b.cup=season(b.t,w.cup.totals.length)
  if(novo){w.bots.push(b);for(const l of [w.cup.totals,w.cup.lastDispatch,w.court.influence,...w.imperialHistory.map((h:any)=>h.totals)])l.push(0)}
  else{w.bots[i-1]=b;w.cup.totals[i]=0;w.cup.lastDispatch[i]=0;w.court.influence[i]=0;for(const c of [w.cup.entries,w.cup.attempts])for(let k=c.length;k--;)if(c[k]===i)c.splice(k,1)}
  iaErgue(w,b,i-1,nivel);iaPousa(w,b,{provincia,p})
  iaAcorda(w,b,i);registrarPresencaIA(b,1)
  return i
}
// Mudar de lugar exige a tropa em casa, como para qualquer governante. A guarnição da Capital fica onde está.
function iaChama(w:any,b:any){
  const l=b.jobs.filter((j:any)=>j.p&&j.action!=='capital'),t=tropaFora(l)
  for(const j of l)recolheGovernadorMarcha(w,b,j)
  b.jobs=b.jobs.filter((j:any)=>!l.includes(j));b.army=b.army.map((v:number,k:number)=>v+t[k])
}
const iaAcorda=(w:any,b:any,i:number)=>{b.next=w.t+(1+i%30)*30000;b.region.shield=0}
// Uma ordem da Central. Cada alvo é conferido aqui de novo; o lote inteiro vale ou nada vale, porque o servidor aplica numa cópia.
function iaOrdem(w:any,d:any){
  const feitos:number[]=[],alvo=(i:number)=>{const b=governors(w)[i];check(b?.ia,'INVALID');return b}
  if(d.acao==='criar')for(let k=0;k<d.quantidade;k++)feitos.push(iaCria(w,{...d,nivel:d.nivel+(d.nivelAte>d.nivel?hash(k,w.bots.length,w.t%9973)%(d.nivelAte-d.nivel+1):0)}))
  else for(const i of d.alvos){
    const b=alvo(i)
    if(d.acao==='remover')iaTira(w,i,false)
    else if(d.acao==='desativar'){if(b.fora)continue;iaTira(w,i,true)}
    else if(d.acao==='ativar'){
      if(!b.fora)continue
      // O endereço antigo pode ter sido ocupado enquanto ele esteve fora: nesse caso volta em outro ponto da mesma província.
      const casa=b.casa;delete b.fora;delete b.casa
      iaPousa(w,b,cityBlock(w,b,casa,'aleatorio')?{provincia:provinciaDe(casa)||-1}:{p:casa})
      iaAcorda(w,b,i);registrarPresencaIA(b,1);b.v++
    }else if(d.acao==='mover'){
      if(b.fora){const f=b.fora;b.casa=(iaPousa(w,b,d),b.base);b.base=foraDoMapa(i);b.fora=f}
      else{const de=b.base;iaPousa(w,b,d);const p=b.base;b.base=de;iaChama(w,b);relocateCity(w,b,p)}
      b.v++
    }else if(d.acao==='configurar'){
      if(d.nome!==undefined){check(iaNomeLivre(w,d.nome,b),'NOME');b.ia={...b.ia,nome:d.nome}}
      if(d.perfil!==undefined)b.ia={...b.ia,perfil:d.perfil}
      if(d.nivel!==undefined&&d.nivel!==b.levels[0]){
        // Trocar o nível refaz a cidade inteira no porte novo; por isso as filas e as marchas dela terminam antes.
        const {ia,fora,casa}=b,base=b.base
        if(!fora)iaTira(w,i,true)
        iaLimpa(w,b);b.ia=ia;b.base=base
        if(fora){b.fora=fora;b.casa=casa;b.next=Number.MAX_SAFE_INTEGER}else iaAcorda(w,b,i)
        iaErgue(w,b,i-1,d.nivel);registrarPresencaIA(b,1)
      }
      b.v++
    }else check(false,'INVALID')
    feitos.push(i)
  }
  if(feitos.length)iaRetrato(w)
  return feitos
}
const iaFicha=(w:any,i:number)=>{const b=governors(w)[i],p=b.casa||b.base;return {i,nome:b.ia.nome,perfil:b.ia.perfil,castelo:b.levels[0],p:p.slice(),provincia:provinciaDe(p),ativo:!b.fora,poder:power(b),tropas:sum(b.army),marchas:b.jobs.filter((j:any)=>j.p).length,fortes:b.estates.lands.length,criado:b.ia.criado}}

// Reino com número variável de governadores. A campanha local tem sempre treze cidades (a do jogador e doze rivais); no reino
// online cada conta nova recebe uma cidade própria depois delas. Só o servidor chama estas funções. Nada aqui sorteia: o lugar
// sai do estado do mundo, então repetir o ingresso a partir do mesmo estado dá o mesmo resultado.
const REINO_FUNDADOR=13
const lugaresOk=(n:any)=>Number.isInteger(n)&&n>=REINO_FUNDADOR&&n<=RULES.reino.vagas
// Acampamento fácil do tutorial: o do vale fundador ou, para quem chegou depois, o que o servidor escolheu perto da cidade.
const primeiroPosto=(s:any):number[]=>s?.posto||first
// A guarda leve do posto pessoal vale até a primeira vitória; o do vale fundador é sempre leve, como na campanha.
const postoFacil=(s:any,p:any)=>s?.posto?same(p,s.posto)&&!s.won:same(p,first)
const validPosto=(s:any)=>s.posto===undefined||Array.isArray(s.posto)&&s.posto.length===2&&inRealm(s.posto)&&tile(s.posto).k===4
function pertoDe(p:number[],raio:number,serve:(t:any,q:number[])=>boolean){
  let melhor:any=null,d=Infinity
  for(let dx=-raio;dx<=raio;dx++)for(let dy=-raio;dy<=raio;dy++){
    const n=Math.hypot(dx,dy);if(!n||n>raio||n>=d)continue
    const q=[p[0]+dx,p[1]+dy];if(inRealm(q)&&serve(tile(q),q)){melhor=q;d=n}
  }
  return melhor
}
// Casa livre para uma cidade nova: longe o bastante das outras, fora do anel imperial e dos ermos, com bosque e acampamento de
// nível 1 por perto. Entre as que servem, prefere vizinhança povoada sem aglomerar e a província com menos gente.
function lugarNovo(w:any,b:any){
  const r=RULES.reino.ingresso,todos=governors(w).filter(g=>g!==b),n=todos.length,gente=PROVINCIAS.map(()=>0)
  for(const g of todos)if(g.human)gente[provinciaDe(g.base)]++
  let melhor:any=null,nota=Infinity,achados=0
  for(let k=0;k<r.tentativas&&achados<r.candidatos;k++){
    const p=[hash(k,n,seed+1709)%size,hash(n,k,seed+2903)%size]
    if(regionInfo(p).material>2||!provinciaDe(p)||cityBlock(w,b,p,'aleatorio'))continue
    if(todos.some(g=>cityGap(g.base,p)<r.folga))continue
    const posto=pertoDe(p,r.posto,(t,q)=>t.k===4&&t.l===1&&!(w.used[String(q)]>w.t))
    if(!posto||!pertoDe(p,r.bosque,t=>t.k===0))continue
    achados++
    const viz=todos.filter(g=>cityGap(g.base,p)<=r.vizinhanca).length
    const v=Math.abs(viz-r.vizinhos)+gente[provinciaDe(p)]*.5
    if(v<nota){nota=v;melhor={p,posto}}
  }
  return melhor
}
// Acrescenta um governador humano e devolve a posição dele. Começa como toda campanha nova.
function ingressa(w:any){
  const i=w.bots.length+1
  check(lugaresOk(i+1),'REINO_CHEIO')
  const b:any=initial(w.t)
  b.seat=i-1;b.human=true;b.pioneer=true;b.next=Number.MAX_SAFE_INTEGER
  b.levels=names.map((_,k)=>+([0,13].includes(k)));b.army=zero();b.r=[200,0,0,0];b.boost=0
  b.inventory={supplies:1,tpStart:1};b.region.shield=w.t+day*3;b.region.clan=-1;b.used={}
  const lugar=lugarNovo(w,b)
  check(lugar,'REINO_CHEIO')
  b.base=lugar.p;b.posto=lugar.posto
  b.story=storyNew();b.perfil=perfilNew()
  vipIniciar(b);ensureLayout(b);fichaPessoal(b)
  w.bots.push(b)
  registrarAcervo(b,'ingresso',1)
  // Toda lista por governador cresce junto; histórico anterior registra zero para quem ainda não existia.
  for(const l of [w.cup.totals,w.cup.lastDispatch,w.court.influence,...w.imperialHistory.map((h:any)=>h.totals)])l.push(0)
  return i
}
// Uma marcha deixa a estrada sem voltar: o parceiro e o ataque conjunto dela são soltos. Quem chama decide para onde vai a tropa.
function recolheGovernadorMarcha(w:any,b:any,j:any){
  if(!b.jobs.includes(j))return
  if(j.kind==='hold'&&j.rallyHost){cancelRally(w,b);return}
  b.jobs.splice(b.jobs.indexOf(j),1)
  if(j.action==='gather'&&j.kind==='hold')fecharColeta(w,b,j,0)
  if(j.rally&&j.kind==='out')releaseRally(w,b,j.rally)
  if(j.partner)restorePartner(w,j)
}
// Desfaz tudo o que prende um governador ao reino: filas, marchas, capital e torres, corte, reforços recebidos e aliança.
function recolheGovernador(w:any,i:number){
  const b=governors(w)[i]
  for(const j of b.jobs.slice())recolheGovernadorMarcha(w,b,j)
  b.jobs=[]
  tally(w)
  for(const post of [0,1,2])if(postOwner(w.cup,post)===i)setPostOwner(w,post,garrisonJobs(w,post)[0]?.i??-1)
  // Rei que parte dissolve a corte; ministro só deixa o cargo.
  const h=w.court.holders,cargo=h.indexOf(i)
  if(cargo===0)h.fill(-1);else if(cargo>0)h[cargo]=-1
  syncCourt(w)
  // Quem mandou reforço para cá recebe a tropa de volta.
  for(const g of governors(w))for(const j of g.jobs.slice())if(g!==b&&j.kind==='hold'&&j.action==='assist'&&same(j.p,b.base)){g.jobs.splice(g.jobs.indexOf(j),1);back(g,j,j.duration);g.v++}
  if(b.region.clan>=0)exitAlliance(w,i,'deixou o reino')
  for(const a of Object.values(w.alliances?.list||{}) as any[]){a.requests=a.requests.filter((k:number)=>k!==i);a.invites=a.invites.filter((k:number)=>k!==i)}
}
// Conta excluída: a cidade perde dono, tropas, territórios e tudo o que era pessoal. A posição não é reaproveitada, porque
// relatórios, disputas e códigos antigos apontam para ela.
function desocupa(w:any,i:number){
  const b=governors(w)[i];check(i>=REINO_FUNDADOR&&b?.human,'INVALID')
  const nome=b.perfil?.nome
  recolheGovernador(w,i)
  registrarAcervo(b,'encerramento',-1)
  registrarValor(b,'carteira','encerramento',-b.carteira?.saldo)
  registrarValor(b,'divida','encerramento',-b.carteira?.divida)
  registrarValor(b,'merito','encerramento',-b.strategy.merit)
  b.strategy.merit=0
  // O nome da pessoa também sai do que ficou com os outros: relatórios e histórico das alianças.
  if(nome){
    const troca=(t:any)=>typeof t==='string'?(' '+t+' ').split(' '+nome+' ').join(' Antigo membro ').slice(1,-1):t
    for(const a of Object.values(w.alliances?.list||{}) as any[])a.history=a.history.map((h:any)=>({...h,text:troca(h.text)}))
    for(const g of governors(w))if(g!==b&&g.mail.some((m:any)=>m.who===nome)){g.mail=g.mail.map((m:any)=>m.who===nome?{...m,who:'Cidade abandonada'}:m);g.v++}
  }
  for(const k of ['story','perfil','vip','post','carteira','avisoEscudo','cityName','posto','spy','grudge','goals'])delete b[k]
  b.human=false;b.next=Number.MAX_SAFE_INTEGER
  b.army=zero();b.hurt=zero();b.r=zero();b.pending=zero();b.stock=zero();b.held=names.map(()=>0)
  b.mail=[];b.ledger=[];b.fav=[];b.inventory={};b.boost=0;b.estates=estates()
  b.region.shield=Number.MAX_SAFE_INTEGER
  b.v++
}

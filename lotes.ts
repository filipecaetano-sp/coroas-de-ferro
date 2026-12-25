// Cidade: lotes permanentes. A identidade lógica de um terreno é o número do lote (1 a 48);
// posição, uso e nível de liberação vêm só de plano.ts, gerado por assets/cidade/plano.py.
// Em s.layout[construção] fica o número do lote; 0 é o lugar fixo do Castelo e da Muralha;
// um número negativo (-k) é um anexo: divide o lote da construção k, do mesmo tipo (saves com mais obras que lotes).
const cellX=32,cellY=20,CITY_LAYOUT_REVISION=12,FIXED_LOT=0
type CityLot={id:number,u:number,v:number,n:number,h:number,nivel:number,uso:string,bairro:string}
const CITY_LOTS:CityLot[]=(CITY_PLAN.lotes as any[]).map(([u,v,n,h,nivel,uso,bairro],k)=>({id:k+1,u,v,n,h,nivel,uso,bairro}))
// Espaços decorativos: paisagem permanente. Não são lotes, não aceitam obra e não dão bônus.
const CITY_DECOR=(CITY_PLAN.decor as any[]).map(([nome,u,v,du,dv,h],k)=>({id:k+1,nome,u,v,du,dv,h}))
const UNLOCK_LEVELS=[...new Set(CITY_LOTS.map(l=>l.nivel))].sort((a,b)=>a-b),TERRITORY_COMPLETE=UNLOCK_LEVELS[UNLOCK_LEVELS.length-1]
const cityLot=(id:any)=>Number.isInteger(id)&&id>0?CITY_LOTS[id-1]:undefined
// Células do plano → px do mundo (y já descontada a altura do patamar).
function parcelPoint(u,v,h=0){return [(u-v)*cellX,(u+v)*cellY-h]}
function parcelInverse(x,y){return [(x/cellX+y/cellY)/2,(y/cellY-x/cellX)/2]}
function cityDistrict(level){const n=Math.max(1,Number(level)||1);let d=0;while(d<UNLOCK_LEVELS.length-1&&n>=UNLOCK_LEVELS[d+1])d++;return d}
function nextCityUnlock(level){return level>=TERRITORY_COMPLETE?null:UNLOCK_LEVELS.find(l=>l>level)}
function lotUnlocked(id,level){const l=cityLot(id);return !!l&&level>=l.nivel}
function cityUnlockedLots(level){return CITY_LOTS.filter(l=>level>=l.nivel).length}
function requiredCityLevel(id){return cityLot(id)?.nivel??null}
const lotName=id=>{if(id<0)return 'Anexo · '+names[-id];const l=cityLot(id);return l?({administrativo:'Bairro dos ofícios',militar:'Pátio das armas',economico:'Bairro dos produtores'}[l.bairro]+' · lote '+id):'Lugar fixo'}
function parcelActive(s,i){return s.levels[i]>0||s.jobs.some(j=>j.kind==='build'&&j.i===i)}
function lotOwner(s,id){return s.layout?s.layout.findIndex((p,k)=>p===id&&k!==0&&k!==12&&parcelActive(s,k)):-1}
// As 14 estruturas únicas têm lote principal próprio; as unidades repetíveis dividem os lotes produtivos.
const lotUse=i=>UNIT_UNLOCKS[typeOf(i)]?'produtivo':'principal'
const lotsOpen=(uso,nivel)=>CITY_LOTS.filter(l=>l.uso===uso&&nivel>=l.nivel).length
const typeActive=(s,t)=>slotsOf(t).some(i=>parcelActive(s,i))
// Tipos repetíveis ainda sem nenhuma unidade (liberados agora ou no próximo nível): cada um tem uma vaga reservada,
// para que nenhuma construção obrigatória fique sem espaço.
function reservedTypes(s,i){return Object.keys(UNIT_UNLOCKS).map(Number).filter(t=>t!==typeOf(i)&&UNLOCKS[t].nivel<=s.levels[0]+1&&!typeActive(s,t))}
// Vagas para a construção i: lotes livres e, se só restarem os reservados, para quem.
function lotRoom(s,i){
 const uso=lotUse(i),donos=new Set((s.layout||[]).filter((p,k)=>p>0&&k!==i)),usadas=names.reduce((n,_,k)=>n+(k!==i&&k!==0&&k!==12&&lotUse(k)===uso&&parcelActive(s,k)&&!(s.layout?.[k]<0)?1:0),0)
 const livres=s.layout?CITY_LOTS.filter(l=>l.uso===uso&&s.levels[0]>=l.nivel&&!donos.has(l.id)).length:Math.max(0,lotsOpen(uso,s.levels[0])-usadas)
 // A primeira unidade de um tipo nunca é barrada: usa, se preciso, o próximo lote ainda fechado.
 const primeira=!typeActive(s,typeOf(i)),reserva=uso==='produtivo'&&!primeira?reservedTypes(s,i):[]
 return {livres,primeira,reserva,cabe:primeira||livres>reserva.length}
}
function nextLotLevel(uso,nivel){const l=CITY_LOTS.filter(l=>l.uso===uso&&l.nivel>nivel).map(l=>l.nivel);return l.length?Math.min(...l):null}
// Regra de obra e de mudança: lote existente, do uso certo, liberado e vazio.
function parcelFit(s,i,id){
 if(!Number.isInteger(i)||i<0||i>=names.length)return false
 if(i===0||i===12)return id===FIXED_LOT
 const l=cityLot(id);if(!l||l.uso!==lotUse(i))return false
 const k=lotOwner(s,id);if(k>=0&&k!==i)return false
 const obra=!parcelActive(s,i),vaga=obra?lotRoom(s,i):null
 if(vaga&&!vaga.cabe)return false
 if(s.levels[0]>=l.nivel)return true
 return !!vaga&&vaga.primeira&&!vaga.livres&&id===firstClosedLot(s,l.uso)
}
const placeFit=parcelFit
function firstClosedLot(s,uso){return CITY_LOTS.filter(l=>l.uso===uso&&lotOwner(s,l.id)<0).sort((a,b)=>a.nivel-b.nivel||a.id-b.id)[0]?.id??null}
// Entre os lotes principais, o militar prefere o pátio das armas e o resto, o bairro dos ofícios.
const MILITARY_TYPES=[2,9,10,11,13,15,SALAO,FERRARIA]
function lotTaste(i,l:CityLot){return l.uso==='produtivo'||(l.bairro==='militar')===MILITARY_TYPES.includes(typeOf(i))?0:8}
function suggestParcel(s,i,alvo:number[]|null=null,travados=false){
 if(i===0||i===12)return FIXED_LOT
 let melhor:number|null=null,nota=Infinity;const uso=lotUse(i)
 for(const l of CITY_LOTS){
  if(l.uso!==uso||!travados&&!parcelFit(s,i,l.id)||lotOwner(s,l.id)>=0&&lotOwner(s,l.id)!==i)continue
  const n=lotTaste(i,l)+(alvo?Math.hypot(l.u-alvo[0],l.v-alvo[1]):l.id*.01)+(s.levels[0]<l.nivel?200+l.nivel:l.nivel*.001)
  if(n<nota-1e-9){nota=n;melhor=l.id}
 }
 return melhor
}
// Desocupa o lugar de i. Se havia anexos, o primeiro herda o lote e recebe os demais.
function releaseLot(s,i){
 if(!s.layout)return
 const lote=s.layout[i],anexos=s.layout.map((p,k)=>p===-i&&i>0?k:-1).filter(k=>k>=0);s.layout[i]=null
 if(anexos.length){s.layout[anexos[0]]=lote;for(const k of anexos.slice(1))s.layout[k]=-anexos[0]}
}
const annexesOf=(s,i)=>s.layout?s.layout.map((p,k)=>i>0&&p===-i?k:-1).filter(k=>k>=0):[]
// ---------- conversão de saves ----------
// Saves antigos guardavam [coluna, linha] numa grade livre que mudou de tamanho várias vezes:
// [revisão mínima, centro, meio lado]. Na revisão 11 a cidade tinha 66 lotes; a posição de cada um está em LOTS_11.
const OLD_GRIDS=[[10,100,50],[7,100,84],[4,52,36],[3,40,40],[0,13,13]]
const LOTS_11=[[-4.9,-16.6],[-1.2,-16.6],[2.5,-16.6],[2.5,-10.2],[2.5,-5.2],[-1.2,2.7],[-11.6,-2.6],[-15.1,-2.6],[-18.6,-2.6],[-11.7,3.7],[-15.1,3.7],[-18.6,3.7],[-14.2,7.3],[-17.8,7.3],[-2.9,6.6],[0,6.6],[2.9,6.6],[-7.7,10.2],[-4.9,10.2],[-1.8,10.2],[1,10.2],[-7.7,13.2],[-4.9,13.2],[-1.6,13.2],[1.1,13.2],[-16.6,11.9],[-13.8,11.9],[-11,11.9],[13.6,3.7],[13.6,-4.3],[17.2,3.7],[17.2,-4.3],[6.4,-9.4],[9.9,-10.0],[6.4,-16.9],[9.9,-16.9],[7.4,-13.2],[13.6,-7.1],[17.2,-7.1],[13.6,6.5],[17.2,6.5],[13.6,9.3],[17.2,9.3],[13.6,-9.9],[17.2,-9.9],[13.6,-12.7],[17.2,-12.7],[6.0,10.6],[9.2,10.6],[6.0,13.6],[9.2,13.6],[13.6,12.1],[17.2,12.1],[6.0,17.2],[9.2,17.2],[1.6,17.2],[-1.4,17.2],[-6.2,17.2],[-9.2,17.2],[13.6,14.9],[17.2,14.9],[13.6,17.6],[17.2,17.6],[-12.2,17.2],[-15.2,17.2],[13.6,-15.6]]
// Coloca todas as construções ativas: primeiro as únicas, depois as repetíveis de maior nível (no empate, alternando os tipos), cada uma no lote
// do seu uso mais próximo de onde estava. Quem passa da capacidade vira anexo de outra do mesmo tipo: nada se perde.
function arrangeCity(s,alvos:Map<number,number[]>|null){
 const next=Array(names.length).fill(null),copia={...s,layout:next},ativos=names.map((_,i)=>i).filter(i=>i&&i!==12&&parcelActive(s,i))
 for(const i of [0,12])if(parcelActive(s,i))next[i]=FIXED_LOT
 const nivel=i=>s.levels[i]||0,longe=i=>{const a=alvos?.get(i);return a?Math.hypot(a[0],a[1]):0},unicas=ativos.filter(i=>lotUse(i)==='principal').sort((a,b)=>longe(a)-longe(b)||a-b)
 const ordem=i=>slotsOf(typeOf(i)).indexOf(i),repetidas=ativos.filter(i=>lotUse(i)==='produtivo').sort((a,b)=>nivel(b)-nivel(a)||ordem(a)-ordem(b)||a-b),vistos=new Set(),primeiras=repetidas.filter(i=>!vistos.has(typeOf(i))&&vistos.add(typeOf(i)))
 for(const i of [...unicas,...primeiras,...repetidas.filter(i=>!primeiras.includes(i))]){
  const lote=suggestParcel(copia,i,alvos?.get(i)??null,true)
  if(lote!==null){next[i]=lote;continue}
  const donos=slotsOf(typeOf(i)).filter(k=>next[k]>0).sort((a,b)=>annexesOf(copia,a).length-annexesOf(copia,b).length||a-b)
  if(!donos.length)throw Error('SAVE')
  next[i]=-donos[0]
 }
 return next
}
function migrateCityLayout(s){
 if(s.layout===undefined||s.cityLayoutRevision===CITY_LAYOUT_REVISION)return false
 const rev=s.cityLayoutRevision??0,antigo=s.layout
 if(!Number.isInteger(rev)||rev<0||rev>=CITY_LAYOUT_REVISION||!Array.isArray(antigo)||antigo.length!==names.length)throw Error('SAVE')
 const alvos=new Map<number,number[]>(),vistos=new Set(),[,centro,meio]=OLD_GRIDS.find(g=>rev>=g[0])
 for(let i=0;i<antigo.length;i++){
  const p=antigo[i];if(!parcelActive(s,i)){if(p!==null)throw Error('SAVE');continue}
  if(rev===11){
   if(i===0||i===12){if(p!==FIXED_LOT)throw Error('SAVE');continue}
   if(!Number.isInteger(p)||!LOTS_11[p-1]||vistos.has(p))throw Error('SAVE')
   vistos.add(p);alvos.set(i,LOTS_11[p-1]);continue
  }
  if(!Array.isArray(p)||p.length!==2||!p.every(n=>Number.isInteger(n)&&n>=0&&n<200)||vistos.has(String(p)))throw Error('SAVE')
  vistos.add(String(p))
  // O castelo saiu do centro para o alto: o centro antigo corresponde ao meio dos patamares.
  if(i!==0&&i!==12)alvos.set(i,[(p[0]+1-centro)/meio*19,(p[1]+1-centro)/meio*19])
 }
 s.layout=arrangeCity(s,alvos);s.cityLayoutRevision=CITY_LAYOUT_REVISION;delete s.keptSectors
 if(!validLayout(s))throw Error('SAVE')
 return true
}
function ensureLayout(s){
 if(s.layout!==undefined)return migrateCityLayout(s)
 s.layout=arrangeCity(s,null);s.cityLayoutRevision=CITY_LAYOUT_REVISION;return true
}
// Todo lote ocupado é único e existe; o nível de liberação só é cobrado de obras novas.
function validLayout(s){
 if(s.layout===undefined)return true
 if(!Array.isArray(s.layout)||s.layout.length!==names.length)return false
 const usados=new Set()
 return s.layout.every((p,i)=>{
  if(!parcelActive(s,i))return p===null
  if(i===0||i===12)return p===FIXED_LOT
  // Anexo: só de outra construção ativa do mesmo tipo que tenha lote próprio.
  if(Number.isInteger(p)&&p<0)return -p<names.length&&-p!==i&&typeOf(-p)===typeOf(i)&&parcelActive(s,-p)&&s.layout[-p]>0
  if(!cityLot(p)||cityLot(p)!.uso!==lotUse(i)||usados.has(p))return false
  usados.add(p);return true
 })
}
function cityGatePoint(){return parcelPoint(CITY_PLAN.portao.u,CITY_PLAN.portao.v,0)}
// Ponto de apoio visível: frente da construção sobre a base do lote.
function buildingPosition(s,i){
 if(i===12)return cityGatePoint()
 if(i===0){const c=CITY_PLAN.castelo;return parcelPoint(c.u+c.n*.32,c.v+c.n*.32,c.h)}
 const p=s.layout?.[i],l=cityLot(p<0?s.layout[-p]:p)||CITY_LOTS[0];return parcelPoint(l.u+l.n*.30,l.v+l.n*.30,l.h)
}

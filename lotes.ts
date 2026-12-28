// Cidade: lotes permanentes. A identidade lógica de um terreno é o número do lote (1 a 56);
// posição, uso e região vêm só de plano.ts, gerado por assets/cidade/plano.py. O nível que abre cada região vem de RULES.territorio.
// Em s.layout[construção] fica o número do lote; 0 é o lugar fixo do Castelo e da Muralha;
// um número negativo (-k) é um anexo: divide o lote da construção k, do mesmo tipo (saves com mais obras que lotes).
const cellX=32,cellY=20,CITY_LAYOUT_REVISION=13,FIXED_LOT=0
type CityLot={id:number,u:number,v:number,n:number,h:number,regiao:number,nivel:number,uso:string,bairro:string}
const CITY_LOTS:CityLot[]=(CITY_PLAN.lotes as any[]).map(([u,v,n,h,regiao,uso,bairro],k)=>({id:k+1,u,v,n,h,regiao,nivel:RULES.territorio.regioes[regiao-1].castelo,uso,bairro}))
// Espaços decorativos: paisagem permanente. Não são lotes, não aceitam obra e não dão bônus.
const CITY_DECOR=(CITY_PLAN.decor as any[]).map(([nome,u,v,du,dv,h,id])=>({id,nome,u,v,du,dv,h}))
const UNLOCK_LEVELS=[...new Set(CITY_LOTS.map(l=>l.nivel))].sort((a,b)=>a-b),TERRITORY_COMPLETE=UNLOCK_LEVELS[UNLOCK_LEVELS.length-1]
// ---------- território ----------
// Três regiões: 1 o recinto do castelo, 2 os terraços logo abaixo, 3 o resto da cidade até a muralha. A mesma conta vale para a obra
// manual, a sugerida, a mudança de lugar, os rivais e o servidor: um lote fora do território nunca é resposta.
const REGIOES=RULES.territorio.regioes.map((r:any,k:number)=>({id:k+1,...r}))
const regiaoAberta=(id:number,nivel:number)=>nivel>=REGIOES[id-1].castelo
const regioesAbertas=(nivel:number)=>REGIOES.filter((r:any)=>nivel>=r.castelo).length
// Região que se abre exatamente ao chegar a este nível do castelo (nunca a primeira).
const regiaoDoNivel=(nivel:number)=>REGIOES.find((r:any)=>r.id>1&&r.castelo===nivel)||null
// Patamar do castelo e recinto são sempre livres; os demais seguem a altura do terreno.
const regiaoDaAltura=(h:number)=>h>=112?1:h>0?2:3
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
 // A primeira unidade de um tipo ocupa a vaga que as demais respeitam (reserva): dentro do território sempre há lugar para ela.
 const primeira=!typeActive(s,typeOf(i)),reserva=uso==='produtivo'&&!primeira?reservedTypes(s,i):[]
 return {livres,primeira,reserva,cabe:livres>reserva.length}
}
// Lotes abertos e vazios de um uso, sem descontar reservas.
const lotesLivres=(s,uso)=>CITY_LOTS.filter(l=>l.uso===uso&&s.levels[0]>=l.nivel&&lotOwner(s,l.id)<0).length
function nextLotLevel(uso,nivel){const l=CITY_LOTS.filter(l=>l.uso===uso&&l.nivel>nivel).map(l=>l.nivel);return l.length?Math.min(...l):null}
// Regra de obra e de mudança: lote existente, do uso certo, liberado e vazio.
function parcelFit(s,i,id){
 if(!Number.isInteger(i)||i<0||i>=names.length)return false
 if(i===0||i===12)return id===FIXED_LOT
 const l=cityLot(id);if(!l||l.uso!==lotUse(i))return false
 const k=lotOwner(s,id);if(k>=0&&k!==i)return false
 if(s.levels[0]<l.nivel)return false
 return parcelActive(s,i)&&!(s.layout?.[i]<0)||lotRoom(s,i).cabe
}
const placeFit=parcelFit
// Entre os lotes principais, o militar prefere o pátio das armas e o resto, o bairro dos ofícios.
const MILITARY_TYPES=[2,9,10,11,13,15,SALAO,FERRARIA]
function lotTaste(i,l:CityLot){return l.uso==='produtivo'||(l.bairro==='militar')===MILITARY_TYPES.includes(typeOf(i))?0:8}
// ---------- agrupamento ----------
// Pesos da sugestão automática para unidades repetíveis (células do plano; menor é melhor). São de apresentação:
// não mudam produção nem combate, e o jogador pode levar a construção para qualquer lote válido.
const URBANISMO={
 junto:1,          // quadrado médio da distância às irmãs: gera par lado a lado, L, 2×2 e blocos compactos
 alcance:9,        // irmãs mais longe que isto contam como se estivessem a esta distância
 degrau:.9,        // cada patamar de diferença até a irmã mais próxima
 barreira:.55,     // rua, escadaria, lago ou espaço decorativo entre os dois lotes
 caminho:.035,     // distância a pé do trono até a porta
 invade:.8,        // encostar no grupo de outro tipo que ainda pode crescer
 futuro:.55,       // primeira unidade: cada lote vizinho ainda livre onde o grupo poderá crescer
}
const VIZINHO=4.1    // dois lotes produtivos encostados ficam a até 4,1 células entre centros
// Medidas fixas do plano, calculadas uma vez: distância efetiva entre lotes, vizinhança e caminho até o trono.
const lotGeometry=(()=>{
 const n=CITY_LOTS.length,dist=CITY_LOTS.map(()=>new Float64Array(n)),viz=CITY_LOTS.map(()=>[] as number[])
 const lagos=CITY_PLAN.lagos as number[][][],ruas=(CITY_PLAN.ruas as number[][]).map(([a,b])=>[CITY_PLAN.nos[a],CITY_PLAN.nos[b]])
 const lado=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])
 const cruza=(p,q,a,b)=>lado(p,q,a)*lado(p,q,b)<0&&lado(a,b,p)*lado(a,b,q)<0
 const obstaculo=(a:CityLot,b:CityLot)=>{
  const p=[a.u,a.v],q=[b.u,b.v]
  if(ruas.some(([x,y])=>cruza(p,q,x,y)))return true
  if(lagos.some(l=>l.some((x,k)=>cruza(p,q,x,l[(k+1)%l.length]))))return true
  return CITY_DECOR.some(d=>{const x0=d.u-d.du/2,x1=d.u+d.du/2,y0=d.v-d.dv/2,y1=d.v+d.dv/2;return cruza(p,q,[x0,y0],[x1,y1])||cruza(p,q,[x0,y1],[x1,y0])})
 }
 for(let a=0;a<n;a++)for(let b=0;b<a;b++){
  const x=CITY_LOTS[a],y=CITY_LOTS[b],reta=Math.hypot(x.u-y.u,x.v-y.v)
  const d=reta+Math.abs(x.h-y.h)/48*URBANISMO.degrau+(reta<12&&obstaculo(x,y)?URBANISMO.barreira:0)
  dist[a][b]=dist[b][a]=d
  if(x.uso===y.uso&&x.uso==='produtivo'&&x.h===y.h&&reta<=VIZINHO){viz[a].push(b+1);viz[b].push(a+1)}
 }
 return {dist,viz,passo:CITY_LOTS.map(l=>lotPath(l.id).reduce((t,p,k,c)=>k?t+Math.hypot(p[0]-c[k-1][0],p[1]-c[k-1][1]):0,0))}
})
let lotGeometryMemo:any=null
const lotGeo=()=>lotGeometryMemo||(lotGeometryMemo=lotGeometry())
// Nota de um lote produtivo para mais uma unidade do tipo de i. Só lê o plano e a ocupação: mesmo estado, mesma resposta.
function clusterScore(s,i,l:CityLot){
 const {dist,viz,passo}=lotGeo(),t=typeOf(i),k=l.id-1,irmas:number[]=[],donos=new Map<number,number>()
 s.layout?.forEach((p,j)=>{if(p>0&&j!==i&&j!==12&&lotUse(j)==='produtivo'&&parcelActive(s,j)){donos.set(p,typeOf(j));if(typeOf(j)===t)irmas.push(p-1)}})
 let nota=passo[k]*URBANISMO.caminho+l.regiao*.12
 if(irmas.length){
  // Momento de inércia do grupo com o novo lote: o menor valor é sempre a forma mais compacta que ainda cabe.
  let q=0;for(const m of irmas){const d=Math.min(URBANISMO.alcance,dist[k][m]);q+=d*d}
  nota+=q/irmas.length*URBANISMO.junto
 }else{
  // Primeira unidade: um canto com espaço para as próximas (os lotes já abertos valem mais).
  let espaco=0;for(const v of viz[k])if(!donos.has(v))espaco+=1/(1+Math.max(0,cityLot(v)!.nivel-s.levels[0])*.12)
  nota-=espaco*URBANISMO.futuro
 }
 for(const v of viz[k]){const o=donos.get(v);if(o!==undefined&&o!==t&&unitCount(s,o)<slotsOf(o).length)nota+=URBANISMO.invade}
 return nota
}
// Lote sugerido: o tutorial, a construção comum e as próximas expansões usam todos esta resposta. Nunca move nada.
// arruma: conversão de save, quando a ordem das obras já cuidou das vagas reservadas.
function suggestParcel(s,i,alvo:number[]|null=null,arruma=false){
 if(i===0||i===12)return FIXED_LOT
 let melhor:number|null=null,nota=Infinity;const uso=lotUse(i),grupo=uso==='produtivo'&&!alvo
 for(const l of CITY_LOTS){
  if(l.uso!==uso||s.levels[0]<l.nivel||!arruma&&!parcelFit(s,i,l.id)||lotOwner(s,l.id)>=0&&lotOwner(s,l.id)!==i)continue
  const n=grupo?clusterScore(s,i,l)+l.id*1e-6:lotTaste(i,l)+(alvo?Math.hypot(l.u-alvo[0],l.v-alvo[1]):l.id*.01)+l.regiao*.01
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
// Vaga para uma obra que já existe, na ordem de quem chama. Principal sem lote no território (só em save de regra muito antiga) fica num
// lote fechado; repetível sem vaga vira anexo de outra do mesmo tipo: nada se perde.
function abrigaObra(copia,i,alvo:number[]|null=null){
 const next=copia.layout,uso=lotUse(i),falta=uso==='produtivo'&&copia.levels[0]<REGIOES[REGIOES.length-1].castelo?reservedTypes(copia,i).length:0
 const donos=slotsOf(typeOf(i)).filter(k=>k!==i&&next[k]>0).sort((a,b)=>annexesOf(copia,a).length-annexesOf(copia,b).length||a-b)
 const livres=CITY_LOTS.filter(l=>l.uso===uso&&copia.levels[0]>=l.nivel&&!next.includes(l.id)).length
 const lote=livres>(donos.length?falta:0)?suggestParcel(copia,i,alvo,true):null
 if(lote!==null)return lote
 if(donos.length)return -donos[0]
 const fechado=CITY_LOTS.filter(l=>l.uso===uso&&!next.includes(l.id)).sort((a,b)=>a.regiao-b.regiao||a.id-b.id)[0]
 if(!fechado)throw Error('SAVE')
 return fechado.id
}
// Ordem da conversão: primeiro as únicas, depois as repetíveis de maior nível (no empate, alternando os tipos), cada tipo com a primeira antes.
function ordemDasObras(s,ativos:number[],longe=(i:number)=>0){
 const nivel=i=>s.levels[i]||0,unicas=ativos.filter(i=>lotUse(i)==='principal').sort((a,b)=>longe(a)-longe(b)||a-b)
 const ordem=i=>slotsOf(typeOf(i)).indexOf(i),repetidas=ativos.filter(i=>lotUse(i)==='produtivo').sort((a,b)=>nivel(b)-nivel(a)||ordem(a)-ordem(b)||a-b),vistos=new Set(),primeiras=repetidas.filter(i=>!vistos.has(typeOf(i))&&vistos.add(typeOf(i)))
 return [...unicas,...primeiras,...repetidas.filter(i=>!primeiras.includes(i))]
}
// Coloca todas as construções ativas, cada uma no lote do seu uso mais próximo de onde estava.
function arrangeCity(s,alvos:Map<number,number[]>|null){
 const next=Array(names.length).fill(null),copia={...s,layout:next},ativos=names.map((_,i)=>i).filter(i=>i&&i!==12&&parcelActive(s,i))
 for(const i of [0,12])if(parcelActive(s,i))next[i]=FIXED_LOT
 for(const i of ordemDasObras(s,ativos,i=>{const a=alvos?.get(i);return a?Math.hypot(a[0],a[1]):0}))next[i]=abrigaObra(copia,i,alvos?.get(i)??null)
 return next
}
// Revisão 12 (0.57 a 0.76): os mesmos 48 lotes, abertos um a um. Quem está em território aberto não se move; o que ficou numa região ainda
// fechada vem para o recinto do castelo e volta a ter lote próprio quando a região abrir (abreRegioes).
function recolheObras(s){
 const antigo=s.layout,next=antigo.slice(),copia={...s,layout:next},usados=new Set()
 for(let i=0;i<antigo.length;i++){
  const p=antigo[i];if(!parcelActive(s,i)){if(p!==null)throw Error('SAVE');continue}
  if(i===0||i===12){if(p!==FIXED_LOT)throw Error('SAVE');continue}
  if(Number.isInteger(p)&&p<0){if(!(antigo[-p]>0)||typeOf(-p)!==typeOf(i))throw Error('SAVE');continue}
  if(!Number.isInteger(p)||p<1||p>48||cityLot(p)!.uso!==lotUse(i)||usados.has(p))throw Error('SAVE')
  usados.add(p)
 }
 const fora=names.map((_,i)=>i).filter(i=>next[i]>0&&!lotUnlocked(next[i],s.levels[0])),l0=new Map(fora.map(i=>[i,cityLot(next[i])!]))
 // Quem sai leva junto os anexos que tinha: eles passam a contar como obra solta e são abrigados na mesma ordem.
 const soltos=new Set(fora);for(const i of fora)for(const k of annexesOf(s,i))soltos.add(k)
 for(const i of soltos)next[i]=null
 for(const i of ordemDasObras(s,[...soltos]))next[i]=abrigaObra(copia,i,l0.has(i)&&lotUse(i)==='principal'?[l0.get(i)!.u,l0.get(i)!.v]:null)
 return next
}
// Uma região abriu: os anexos ganham lote próprio, enquanto houver vaga que não esteja reservada. Nada mais sai do lugar.
function abreRegioes(s){
 if(!s.layout)return 0
 let n=0
 for(const i of ordemDasObras(s,names.map((_,k)=>k).filter(k=>s.layout[k]<0))){
  if(!lotRoom(s,i).cabe)continue
  const lote=suggestParcel(s,i);if(lote===null)continue
  s.layout[i]=lote;n++
 }
 return n
}
function migrateCityLayout(s){
 if(s.layout===undefined||s.cityLayoutRevision===CITY_LAYOUT_REVISION)return false
 const rev=s.cityLayoutRevision??0,antigo=s.layout
 if(!Number.isInteger(rev)||rev<0||rev>=CITY_LAYOUT_REVISION||!Array.isArray(antigo)||antigo.length!==names.length)throw Error('SAVE')
 if(rev===12){
  s.layout=recolheObras(s);s.cityLayoutRevision=CITY_LAYOUT_REVISION
  if(!validLayout(s))throw Error('SAVE')
  return true
 }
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

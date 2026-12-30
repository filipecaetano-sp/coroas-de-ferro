// Posição das cidades: cada governador tem a sua (`base`) e pode mudá-la; a identidade é `seat`
// (assento original, -1 para o jogador), que nunca muda. Toda mudança passa por relocateCity.
const cityGap=(a,b)=>Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]))
const seatOf=b=>Number.isInteger(b.seat)?b.seat:seats.findIndex(x=>same(x,b.base))
function lordOf(b){
  const i=seatOf(b)
  if(b.ia)return b.ia.nome+' · IA'
  if(i<0)return 'Valedouro'
  if(b.human)return i===0?'Altamar':i>=rivals.length&&(b.perfil?.nome||b.publico?.nome)||'Jogador '+(i+2)
  return rivals[i]?rivals[i]+' · IA':'Cidade abandonada'
}
// Terreno que pode receber uma cidade (independe de quem está no mapa).
function landForCity(p){
  if(!inRealm(p)||capitalDistrict(p)||same(p,first)||same(p,starterWood))return false
  const t=tile(p)
  return t.k===8||t.k===-1||t.k===7&&t.name==='Terreno livre'
}
// Motivo pelo qual `p` não serve para a cidade de `b`; vazio quando serve.
function cityBlock(w,b,p,mode='alvo'){
  const r=RULES.teleporte
  if(!landForCity(p)||torreEm(w,p))return 'TERRAIN'
  if(same(b.base,p))return 'INVALID'
  let perto=false
  for(const g of governors(w)){
    if(g===b)continue
    if(cityGap(g.base,p)<r.distanciaMinima)return 'OCCUPIED'
    if(allied(b,g))perto=perto||cityGap(g.base,p)<=r.raioAliado||g.estates.lands.some(d=>cityGap(d.p,p)<=r.raioAliado)
    else if(g.estates.lands.some(d=>cityGap(d.p,p)<=r.raioInimigo))return 'TERRITORY'
  }
  if(regionInfo(p).material===RULES.mapa.regioes.length&&b.levels[0]<r.ermosCastelo)return 'REQUIREMENT'
  if(mode==='alianca'&&!perto)return 'NOT_ALLY'
  return ''
}
// Requisitos do próprio jogador, sem olhar o destino.
function teleportBlock(b,mode){
  const r=RULES.teleporte
  if(b.jobs.some(j=>j.p))return 'MARCHES'
  if(b.moved!==undefined&&b.moved+r.esperaMs>b.t)return 'COOLDOWN'
  if(mode==='inicial'&&b.levels[0]>r.inicialCasteloMax)return 'REQUIREMENT'
  if(mode==='alianca'&&!(b.region.clan>=0))return 'NOT_ALLY'
  return ''
}
function randomSpot(w,b){
  const semente=++b.id
  for(let n=0;n<RULES.teleporte.tentativas;n++){
    const p=[hash(semente,n,b.t%1000003)%size,hash(n,semente,(b.t%999983)+1)%size]
    if(!cityBlock(w,b,p,'aleatorio'))return p
  }
  return null
}
// Casa livre mais próxima do líder (ou, sem líder disponível, de um aliado qualquer).
function allySpot(w,b){
  const lider=w.alliances?.list?.[b.region.clan]?.leader
  const aliados=governors(w).filter(g=>g!==b&&allied(b,g))
  aliados.sort((x,y)=>Number(governors(w).indexOf(y)===lider)-Number(governors(w).indexOf(x)===lider))
  for(const amigo of aliados)for(let r=RULES.teleporte.distanciaMinima;r<=RULES.teleporte.raioAliado;r++)
    for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){
      if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue
      const p=[amigo.base[0]+dx,amigo.base[1]+dy]
      if(!cityBlock(w,b,p,'alianca'))return p
    }
  return null
}
// Move a cidade. Quem vinha para o endereço antigo volta; acordos e lembranças passam a apontar o novo.
function relocateCity(w,b,destino){
  const antes=b.base.slice(),p=destino.slice()
  // Quem ainda não venceu o acampamento do tutorial recebe outro, fácil, perto da casa nova.
  if(!b.won&&(b===w||b.human)&&b.story){const q=pertoDe(p,40,(t,q)=>t.k===4&&t.l===1&&!(w.used[String(q)]>w.t));if(q)b.posto=q}
  for(const g of governors(w)){
    let mexeu=false
    for(const j of g.jobs.slice()){
      if(g===b||!j.p||j.kind==='back'||!same(j.p,antes)||j.action==='capital')continue
      mexeu=true
      if(j.kind==='hold'&&j.rallyHost){cancelRally(w,g);report(g,j,'Alvo mudou de lugar · ataque conjunto desfeito');continue}
      if(!g.jobs.includes(j))continue
      g.jobs.splice(g.jobs.indexOf(j),1)
      if(j.action==='wrally')releaseRally(w,g,j.rally)
      const ms=j.kind==='hold'?j.duration:Math.max(1,Math.ceil(travelDuration(j)*marchProgress(j,g.t)))
      j.frac=j.kind==='hold'?1:marchProgress(j,g.t)
      back(g,j,ms)
      report(g,j,j.action==='send'?'Mercado · destino mudou · carga voltando':j.action==='assist'?'Aliado mudou de lugar · reforço voltando':'Alvo mudou de lugar · retorno')
    }
    for(const j of g.jobs){
      if(j.partner&&same(j.partner,antes)){j.partner=p.slice();mexeu=true}
      if(j.previous===String(antes)){j.previous=String(p);mexeu=true}
    }
    if(g.estates.treaty&&same(g.estates.treaty.p,antes)){g.estates.treaty.p=p.slice();mexeu=true}
    if(g.grudge&&same(g.grudge.p,antes)){g.grudge={...g.grudge,p:p.slice()};mexeu=true}
    // Informação de espionagem sobre o endereço antigo deixa de valer.
    if(g.spy&&same(g.spy.p,antes)){delete g.spy;mexeu=true}
    if(mexeu&&g!==b)g.v++
  }
  for(const o of w.offers||[])if(same(o.p,antes))o.p=p.slice()
  b.base=p;b.moved=b.t
  inform(b,b.t,'Cidade transferida',p)
}
function useTeleport(w,s,mode,p){
  const motivo=teleportBlock(s,mode)
  check(!motivo,motivo)
  const destino=mode==='aleatorio'?randomSpot(w,s):mode==='alianca'&&!p?allySpot(w,s):p
  check(destino,'OCCUPIED')
  const impede=cityBlock(w,s,destino,mode)
  check(!impede,impede)
  relocateCity(w,s,destino)
}
// Posições e identidades coerentes num mundo completo (usado pela validação).
function validPositions(w){
  const vistos=new Set()
  return governors(w).every((b,i)=>{
    if(b.fora)return validIa(b)&&b.base[1]===i&&(!i||b.seat===i-1)
    if(!inRealm(b.base)||capitalDistrict(b.base))return false
    if(b.seat!==undefined&&b.seat!==i-1)return false
    if(b.moved!==undefined&&!(Number.isSafeInteger(b.moved)&&b.moved>=0&&b.moved<=b.t))return false
    const k=b.base[0]*size+b.base[1]
    if(vistos.has(k))return false
    vistos.add(k);return true
  })
}

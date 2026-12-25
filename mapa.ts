// Mapa: regiões de dificuldade, ruínas do dia e bônus de território aliado.
// Valores próprios do Coroas (estimativas), concentrados em RULES.mapa.
const mapDistance=(p:number[])=>Math.hypot(p[0]-capital[0],p[1]-capital[1])
const regionInfo=(p:number[])=>RULES.mapa.regioes.find(r=>mapDistance(p)<=r.raio)||RULES.mapa.regioes.at(-1)!
// Algumas ruínas mudam de lugar a cada dia: recompensa maior, uma vez por jogador.
function ruinAt(p:number[],t:number){
  return tile(p).k===4&&!same(p,first)&&terrainHash(p[0]+gameDay(t)*7,p[1]*3+gameDay(t))%RULES.mapa.ruinaUmaEm===0
}
function siteReward(p:number[],ruina:boolean){
  const faixa=regionInfo(p).material
  return ruina?{id:'mat'+Math.min(5,faixa+1),n:2}:{id:'mat'+faixa,n:1}
}
// Entrega o material de uma vitória em acampamento ou forte, respeitando os limites do dia.
function claimSite(s,p:number[]){
  const f=fama(s),chave=String(p)
  f.ruins??=[];f.drops??=0
  const ruina=s.levels[0]>=RULES.mapa.ruinaCastelo&&ruinAt(p,s.t)&&!f.ruins.includes(chave)&&f.ruins.length<RULES.mapa.ruinasPorDia
  if(!ruina&&f.drops>=RULES.mapa.quedasPorDia)return null
  const premio=siteReward(p,ruina)
  if(itemCount(s,premio.id)+premio.n>itemLimit)return null
  modifyItem(s,premio.id,premio.n)
  if(ruina)f.ruins.push(chave);else f.drops++
  return premio
}
// Coletar perto de terras próprias ou aliadas é mais rápido: é o que dá valor econômico a um território.
function territoryBonus(w,s,p:number[]){
  const perto=g=>g.estates.lands.some(l=>Math.hypot(l.p[0]-p[0],l.p[1]-p[1])<=RULES.mapa.raioTerritorio)
  return governors(w).some(g=>(g===s||allied(s,g))&&perto(g))?1+RULES.mapa.bonusColeta:1
}

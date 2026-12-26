// Mapa: regiões de dificuldade, ruínas do dia e bônus de território aliado.
// Valores próprios do Coroas (estimativas), concentrados em RULES.mapa.
const mapDistance=(p:number[])=>Math.hypot(p[0]-capital[0],p[1]-capital[1])
// A dificuldade cresce para fora da capital e, igualmente, para fora da sede de cada província: assim as dez têm terra mansa,
// marca e ermo na mesma proporção, e quem mora longe da capital também tem por onde começar.
function regiaoFaixa(p:number[]):[number,number]{
  const r=RULES.mapa.regioes,sede=PROVINCIA_SEDES[provinciaDe(p)]
  const mede=(d:number,k:'raio'|'sede',largura:number):[number,number]=>{const i=Math.max(0,r.findIndex(x=>d<=x[k])),ini=i?r[i-1][k]:0,fim=Math.min(r[i][k],ini+largura);return [i,Math.min(1,(d-ini)/Math.max(1,fim-ini))]}
  const a=mede(mapDistance(p),'raio',140),b=mede(Math.hypot(p[0]-sede[0],p[1]-sede[1]),'sede',80)
  return b[0]<a[0]||b[0]===a[0]&&b[1]<a[1]?b:a
}
const regionInfo=(p:number[])=>RULES.mapa.regioes[regiaoFaixa(p)[0]]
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

// Motor de combate: função pura, sem interface nem estado. Não usa sorteio: as mesmas entradas
// produzem sempre o mesmo resultado, o que permite a um servidor conferir a batalha.
const COMBATE=RULES.combate
const TRAP_DAMAGE=COMBATE.armadilhaDano
const TRAPS_PER_WALL=COMBATE.armadilhasPorMuro // capacidade por nível de muro (estimado; a referência só confirma que o muro a amplia)
const TRAP_COST=COMBATE.armadilhaCusto, TRAP_SECONDS=COMBATE.armadilhaSegundos
const trapCapacity=s=>Math.floor(TRAPS_PER_WALL*(s.levels[12]||0)*(1+0.05*(s.tech?.[9]||0)))
function trapPlan(s,n){return {cost:payable(s,TRAP_COST).map(v=>v*n),sec:royalTime(s,'build',n*TRAP_SECONDS)}}
const COUNTER_BONUS=[0,1,2,3].map(i=>COMBATE.contra[i]<0?COMBATE.cercoContraMuro:COMBATE.bonusContra[i])
function fight(a, b, bonus = 0, wall = 0, defense = 0, formation=0, defenderFormation=0, tiers=BASE_TIERS, defenderTiers=BASE_TIERS, traps=0, trapPower=1) {
  const power=[tiers,defenderTiers].map(kit=>[0,1,2].map(stat=>[0,1,2,3].map(i=>kitPower(kit,i,stat))))
  const fs=[activeFormation(a,formation),activeFormation(b,defenderFormation)]
  let hp = [a, b].map((ar,k) => ar.map((n, i) => n * stats[i][2] * power[k][2][i])),
    rounds = 0
  // Armadilhas atacam uma única vez, antes da primeira rodada, na ordem da linha de frente. Cada
  // máquina de cerco do atacante desarma uma, e o total derrubado tem teto proporcional ao atacante.
  const armadas=Math.max(0,traps),desarmadas=Math.min(armadas,a[3]||0)
  let pool=Math.min((armadas-desarmadas)*TRAP_DAMAGE*trapPower,sum(hp[0])*COMBATE.armadilhaTeto),dealt=0
  for(const j of [0,2,1,3]){const hit=Math.min(pool,hp[0][j]);hp[0][j]-=hit;pool-=hit;dealt+=hit}
  const trapped=Math.ceil(dealt/(TRAP_DAMAGE*trapPower))+desarmadas,log:number[][]=[]
  const count = (h,k) => h.map((v, i) => Math.ceil(v / (stats[i][2] * power[k][2][i]) - 1e-9))
  // A muralha reduz o dano do atacante (exceto o do cerco).
  const muro=1+Math.min(COMBATE.muroMaximo,Math.max(0,wall)*COMBATE.muroPorPonto)
  while (rounds < COMBATE.rodadas && hp.every((h) => sum(h) > 0)) {
    let next = hp.map((h) => h.slice())
    rounds++
    hp.forEach((h, k) => {
      const alvo=hp[1-k]
      count(h,k).forEach((n, i) => {
        if (!n) return
        const peso=[0,1,2,3].map(j=>alvo[j]>0?COMBATE.preferencia[i][j]*alvo[j]:0),total=sum(peso)
        if(!total)return
        const base=n*stats[i][0]*power[k][0][i]*(1+(k?defense:bonus))*10*formationDamage(fs[k],i,k?0:wall)/(k||i===3?1:muro)
        let feito=0,principal=0
        for(let j=0;j<4;j++){
          if(!peso[j])continue
          const adv=COMBATE.contra[i]===j||(i===3&&wall>0&&k===0)
          const dano=Math.floor(base*(1+(adv?COUNTER_BONUS[i]:0))*formationReceived(fs[1-k],j)*(peso[j]/total)/(10+stats[j][1]*power[1-k][1][j]))
          next[1 - k][j] = Math.max(0, next[1 - k][j] - dano)
          feito+=dano;if(peso[j]>peso[principal])principal=j
        }
        if(!feito)next[1-k][principal]=Math.max(0,next[1-k][principal]-1)
      })
    })
    hp = next
    log.push([sum(count(hp[0],0)),sum(count(hp[1],1))])
  }
  return { win: !sum(hp[1]) && sum(hp[0]) > 0, left: count(hp[0],0), enemy: count(hp[1],1), rounds, formation:fs[0], defenderFormation:fs[1], trapped, log }
}

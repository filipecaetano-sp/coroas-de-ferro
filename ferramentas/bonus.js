// Alcance das pesquisas e teto de acúmulo de bônus. Uso: cat core.js ferramentas/bonus.js | node
{
const s=pioneerWorld(0);s.levels=names.map(()=>MAX_LEVEL);ensureLayout(s)
s.tech=research.map(()=>0)
let mudou=true
while(mudou){mudou=false;for(let i=0;i<research.length;i++)if(s.tech[i]<researchLimit(s,i)&&!researchMissing(s,i).length){s.tech[i]++;mudou=true}}
console.log('pesquisas',research.length,'travadas abaixo do limite:',research.map((r,i)=>[i,s.tech[i],researchLimit(s,i)]).filter(x=>x[1]<x[2]))
s.ally=[20,20];s.region.talents=s.region.talents.map(()=>talentLimit(s));s.region.gear=[1,1,1,1]
for(const k of ['producao','ataque','defesa'])console.log(k,SOMAS[k].map(m=>[m.id,+(m.valor(s,{q:'Lia'})*100).toFixed(1)]).filter(x=>x[1]),'total %',+(modifierSum(s,k,{q:'Lia'})*100).toFixed(1))
console.log('ataque no combate %',+(attackSkill(s,{q:'Lia'})*100).toFixed(1),'kit',JSON.stringify(combatKit(s)))
}

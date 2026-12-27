// Gera docs/TABELAS.md com os números REAIS do motor (castelo 1–40, construções, pesquisas, tropas, itens)
// e aponta problemas de progressão. Uso: node compile-core.cjs && cat core.js ferramentas/tabelas.js | node
{
const fs=require('node:fs')
const L=(...c)=>'| '+c.join(' | ')+' |'
const n=v=>Math.round(v).toLocaleString('pt-BR')
const t=s=>s<60?Math.round(s)+' s':s<3600?(s/60).toFixed(1).replace('.0','')+' min':s<86400?(s/3600).toFixed(1).replace('.0','')+' h':(s/86400).toFixed(1).replace('.0','')+' d'
const custo=c=>c.map((v,k)=>v?n(v)+' '+['mad','com','ped','fer'][k]:'').filter(Boolean).join(', ')||'grátis'
const cidade=l=>{const s=initial(0);s.pioneer=true;s.levels=names.map((_,i)=>(typeOf(i)<16||CIVIC_TYPES.includes(typeOf(i)))&&UNLOCKS[i].nivel<=l?l:0);s.levels[0]=l;return s}
const out=['# Tabelas de progressão (regras '+RULES_VERSION+')','','Geradas por `ferramentas/tabelas.js` a partir do motor. Custos e tempos vêm de `economy.ts` (dados públicos de referência, estimativas e ajustes próprios separados lá).','']
const problemas=[]
out.push('## Castelo','',L('Nível','Custo','Tempo','Requisitos','Libera','Exército','Marcha*','Protegido/recurso*','Territórios','Filas de obra'),L(...Array(10).fill('---')))
let anterior=0,espera=0
for(let l=1;l<=MAX_LEVEL;l++){
  const base=cidade(Math.max(1,l-1));base.levels[0]=l-1
  const req=l>1?typeRequirements(0,l).map(([k,v])=>names[k]+' '+v).join(', '):'—'
  const c=l>1?levelCost(0,l):{cost:zero(),sec:0}
  const libera=marcosCastelo(l)
  names.forEach((nm,i)=>{if(UNLOCKS[i].nivel===l&&i>0)libera.push(nm)})
  if(TIER_LEVELS.includes(l))libera.push('tropas degrau '+(TIER_LEVELS.indexOf(l)+1))
  RULES.maestria.requisitos.forEach((r,k)=>{if(r===l)libera.push('pesquisa '+research[10+k]+' (Academia '+r+')')})
  const at=cidade(l)
  if(l>1&&buildLimit(at)>buildLimit(cidade(l-1)))libera.push((buildLimit(at))+'ª fila de obra')
  if(l>1&&territoryLimit(at)>territoryLimit(cidade(l-1)))libera.push('território')
  if(l>1&&talentLimit(at)>talentLimit(cidade(l-1)))libera.push('talento')
  if(!libera.length&&l>1&&l<=30)problemas.push('Castelo '+l+': nada novo além de números')
  if(l>9&&anterior&&c.sec>anterior*2.5)problemas.push('Castelo '+l+': tempo salta '+(c.sec/anterior).toFixed(1)+'×')
  if(l>1&&c.sec<anterior)problemas.push('Castelo '+l+': tempo menor que o nível anterior')
  anterior=c.sec
  out.push(L(l,l>1?custo(c.cost):'—',l>1?t(c.sec):'—',req,[...new Set(libera)].join(', ')||'—',n(armyCapacity(at)),n(marchSize(at)),n(protectedAt(at.levels[4])),territoryLimit(at),buildLimit(at)))
}
out.push('','*Com as construções de apoio no mesmo nível do castelo.','')
for(const tipo of [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,...CIVIC_TYPES]){
  const slot=slotsOf(tipo)[0]
  out.push('## '+names[slot],'','Liberada no castelo '+UNLOCKS[slot].nivel+' · até '+(UNIT_UNLOCKS[tipo]?UNIT_UNLOCKS[tipo].length+' unidades (castelo '+UNIT_UNLOCKS[tipo].join(', ')+')':'1 unidade')+'. '+UNLOCKS[slot].funcao,'',L('Nível','Custo','Tempo','Requisitos','Benefício','Poder'),L(...Array(6).fill('---')))
  let ant=0
  for(let l=1;l<=30;l++){
    const c=levelCost(tipo,l),req=typeRequirements(tipo,l).map(([k,v])=>names[k]+' '+v).join(', ')||'—'
    const s=cidade(Math.max(l,UNLOCKS[slot].nivel)),a=structuredClone(s);s.levels[slot]=l;a.levels[slot]=l-1
    const d=(f,nome,u='')=>{const x=f(s),y=f(a);return x>y?nome+' '+n(x)+u+' (+'+n(x-y)+')':''}
    const m=RULES.mercado,e=RULES.equipamento
    const civico=tipo===MERCADO?'envio de até '+n(m.capacidade*l*l)+' por carga · taxa '+Math.round(Math.max(m.taxaMinima,m.taxaInicial-m.taxaPorNivel*(l-1))*100)+'%'
      :tipo===SALAO?'ataque conjunto +'+Math.round(RULES.salao.capacidadePorNivel*l*100)+'% de capacidade'
      :tipo===FERRARIA?'forja até degrau '+e.forjaPorTier.filter(x=>x<=l).length+' e qualidade '+e.forjaPorRaridade.filter(x=>x<=l).length+' de 5'
      :tipo===TAVERNA?Math.min(CONTRACTS.length,3+Math.floor(l/10))+' contratos por dia'
      :tipo===POCO?Math.min(RULES.poco.desejosMax,RULES.poco.desejosBase+Math.floor(l/RULES.poco.niveisPorDesejo))+' desejos grátis por dia':''
    const ben=[civico,PRODUCES[tipo]!==undefined?'produz '+n(unitRate(tipo,l))+'/h':'',
      d(armyCapacity,'exército'),d(beds,'leitos'),d(v=>protectedAt(v.levels[4]),'protege'),d(marchSize,'marcha'),d(territoryLimit,'territórios'),d(trapCapacity,'armadilhas'),
      tipo===12?'muralha '+100*l+' PV':'',tipo===13?'espionagem/alerta nível '+l:'',tipo===14?'ajudas '+embassyHelp(l).times+' de '+embassyHelp(l).sec+' s':'',
      tipo===8?'pesquisas até nível '+l:'',[2,9,10,11].includes(tipo)?'lote de treino '+n(trainingLimit(s,[2,9,10,11].indexOf(tipo))):'',tipo===16?'+'+TENT_VOLUME.v[l]+' por lote, +'+TENT_SPEED.v[l]+'% treino':''].filter(Boolean).join(' · ')
    if(!ben)problemas.push(names[slot]+' '+l+': sem benefício')
    if(l>9&&ant&&c.sec>ant*3)problemas.push(names[slot]+' '+l+': tempo salta '+(c.sec/ant).toFixed(1)+'×')
    ant=c.sec
    out.push(L(l,custo(c.cost),t(c.sec),req,ben||'—',n(buildingPower(slot,l))))
  }
  out.push('')
}
out.push('## Pesquisas','',L('Pesquisa','Limite com Academia 10 / 20 / 30'),L('---','---'))
research.forEach((r,i)=>out.push(L(r,[10,20,30].map(a=>{const s=cidade(30);s.levels[8]=a;return researchLimit(s,i)}).join(' / '))))
out.push('','## Tropas (degrau 1)','',L('Classe','Ataque','Defesa','Vida','Velocidade','Carga','Custo de treino','Tempo (castelo 8, escola 5)','Comida/h','Custo de cura'),L(...Array(10).fill('---')))
const c8=cidade(8);schools.forEach(i=>c8.levels[i]=5);c8.levels[6]=c8.levels[7]=8
units.forEach((u,i)=>out.push(L(u,...stats[i],custo(train(c8,i,1).cost),t(train(c8,i,100).sec/100),BALANCE.upkeep[i],custo(TRAIN_COST[i].map(v=>Math.ceil(v*RULES.tropa.curaFracao))))))
out.push('','## Itens ('+itemCatalog.length+')','',L('ID','Nome','Categoria','Raridade','Tipo','Quantidade','Empilha','Limite','Validade','Origem','Efeito'),L(...Array(11).fill('---')))
for(const d of itemCatalog){const o=itemOrigins(d.id);if(!o.length)problemas.push('Item '+d.id+': sem origem no jogo')
  out.push(L(d.id,d.name,d.category,d.rarity,d.kind,d.amount??'—',d.empilha?'sim':'não (vira XP)',n(d.limite),'sem validade',o.join(', '),d.description))}
out.push('','## Alertas automáticos de progressão','',...(problemas.length?problemas.map(p=>'- '+p):['Nenhum.']))
fs.writeFileSync('docs/TABELAS.md',out.join('\n')+'\n')
console.log(problemas.join('\n'))
}

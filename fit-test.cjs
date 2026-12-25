// Em todo nível do castelo, a cidade com tudo o que os níveis liberam continua inteira: uma unidade de cada tipo em lote próprio
// e liberado; o que passar da capacidade (só possível em saves antigos) vira anexo, com rua pela construção que o recebe.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const c=vm.createContext({console,structuredClone,assert})
vm.runInContext(fs.readFileSync('core.js','utf8')+`
const falhas=[];let pior=0
for(let l=1;l<=40;l++){
  const s=pioneerWorld(1000);s.levels=names.map((_,i)=>UNLOCKS[i].nivel<=l||[0,2,4,13].includes(i)?l:0);s.layout=undefined;delete s.cityLayoutRevision
  const t=Date.now()
  try{ensureLayout(s);const d=castleRoads(s);let anexos=0;const fechados={principal:0,produtivo:0};for(let i=1;i<names.length;i++)if(s.levels[i]&&i!==12){const p=s.layout[i],dono=p<0?-p:i;if(p<0){anexos++;assert(lotUse(i)==='produtivo')}assert(d.routes.get(dono)?.length>2,'sem rua '+i);if(p>0&&!lotUnlocked(p,l))fechados[lotUse(i)]++}
   const usadas=names.filter((_,i)=>i&&i!==12&&s.levels[i]&&lotUse(i)==='produtivo').length;assert.equal(anexos,Math.max(0,usadas-34),'anexos');for(const uso of ['principal','produtivo'])assert(fechados[uso]<=Math.max(0,names.filter((_,i)=>i&&i!==12&&s.levels[i]&&lotUse(i)===uso).length-lotsOpen(uso,l)),'lote fechado sem necessidade: '+uso);assert(validLayout(s))}catch(e){falhas.push(l+':'+e.message)}
  pior=Math.max(pior,Date.now()-t)
}
console.log('falhas',falhas.join(' ')||'nenhuma','· pior montagem ms',pior)
assert.equal(falhas.length,0)
`,c)

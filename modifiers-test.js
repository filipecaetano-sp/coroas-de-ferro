// Motor central: cada fonte aparece uma vez, os resultados respeitam as regras e o catálogo cobre os 22 tipos.
const ok=(c,m)=>{if(!c)throw Error('FALHA '+m)}
for(const grupo of [SOMAS,FATORES])for(const [k,l] of Object.entries(grupo))ok(new Set(l.map(m=>m.id)).size===l.length,'fonte repetida em '+k)
const tipos=Object.values(BUILDING_META)
ok(tipos.length===22&&new Set(tipos.map(b=>b.id)).size===22&&tipos.every(b=>CATEGORIES[b.categoria]),'catálogo')
for(let l=1;l<=40;l++)ok(PHASES.filter(p=>l>=p.de&&l<=p.ate).length===1&&phaseOf(l).de<=l,'fase do nível '+l)
const w=pioneerWorld(0);ok(activeModifiers(w).every(m=>Number.isFinite(m.pct)&&m.pct!==0),'lista só bônus ativos')
w.tech[1]=4;ok(activeModifiers(w).some(m=>m.id==='pesquisa_economia'&&m.pct>0),'bônus aparece')
console.log('Modificadores, fases e catálogo OK')

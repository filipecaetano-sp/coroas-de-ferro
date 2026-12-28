// Matriz das regras vigentes para marcha, formação e vigor. Uso: node ferramentas/ritmo.cjs
const fs=require('node:fs'),{execFileSync}=require('node:child_process')
const motor=fs.readFileSync('core.js','utf8')
const {pioneerWorld,marchSeconds,home,activeFormation,fight}=Function(motor+';return {pioneerWorld,marchSeconds,home,activeFormation,fight}')()
const dados=execFileSync(process.execPath,['-'],{input:motor+fs.readFileSync('ferramentas/simular-vigor.js','utf8'),env:{...process.env,VARIAR:'1'}}).toString().trim().split('\n').map(l=>JSON.parse(l))
const linha=(...x)=>console.log('| '+x.join(' | ')+' |')
console.log('# Ritmo militar · 0.75.0\n\n## Vigor\n\nTrinta dias após descartar o primeiro. Sem tempo de viagem, sem falta de alvo e com vitórias garantidas, a tabela mostra um teto teórico. As colunas −2 e +2 mudam apenas o custo da ação, com três visitas diárias. A última usa o custo vigente com 24 visitas e frascos de dez, respeitando o limite diário. Não há concessão desses frascos no jogo.\n')
linha('Alvo','Custo','Uma barra','Minutos para repor uma ação','Ações/dia −2','Ações/dia atuais','Ações/dia +2','Com poções')
linha(...Array(8).fill('---'))
for(const {e,c,sessao,min,ativo,pocoes} of dados.filter(d=>!d.adicional)){
  const v=n=>dados.find(d=>d.e===e&&d.adicional===n).ativo
  linha(e,c,sessao,min,v(-2),ativo,v(2),pocoes)
}
console.log('\n## Tempo de marcha em segundos\n\nUma perna da viagem pelo eixo X a partir da base inicial, sem melhorias, patente especial ou aliança. Sondagem leva um único cavaleiro. É o cálculo de duração sem enviar uma ordem, e o terreno afeta o resultado.\n')
linha('Casas','Infantaria','Arqueiros','Cavalaria','Cerco','Batedor')
linha(...Array(6).fill('---'))
const w=pioneerWorld(0)
for(const n of [1,3,5,10,20,50,100,200]){
 const tempos=[0,1,2,3,4].map(i=>marchSeconds(w,w,[home[0]+n,home[1]],[0,1,2,3].map(k=>k===(i===4?2:i)?1:0),home,i===4?'scout':'attack'))
 if(tempos[4]>tempos[2]||tempos[2]>tempos[0])throw Error('Ordem de velocidade')
 linha(n,...tempos)
}
console.log('\n## Chuva de flechas\n\nAtaques a campo aberto. Mantemos fixos os dois exércitos de cada linha e mudamos só a postura do atacante. A fração mínima depende da contagem de soldados. As perdas aqui incluem todos que saem de combate, antes de distribuir as baixas entre hospital e mortos.\n')
linha('Ataque em infantaria/arqueiros/cavalaria/cerco','Defesa','Ativou','Aptos com Equilibrada','Aptos com Chuva de flechas','Rival apto antes/depois')
linha(...Array(6).fill('---'))
const soma=a=>a.reduce((s,n)=>s+n,0)
for(const a of [[400,390,210,0],[400,400,200,0],[300,700,0,0],[50,650,300,0]])for(const d of [[900,0,0,0],[200,300,320,0],[40,40,560,0]]){
 const f=activeFormation(a,4),r=i=>fight(a.slice(),d.slice(),0,0,0,i,0)
 const b=r(0),c=r(f)
 linha(a.join('/'),d.join('/'),f?'Sim':'Não',soma(b.left),soma(c.left),soma(b.enemy)+' / '+soma(c.enemy))
}

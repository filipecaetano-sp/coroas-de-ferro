const MAX_LEVEL = 40
// Local and server economy use these shared rules. No external or paid currency.
const ECONOMY=Object.freeze({
  revision:3, fortHours:72, aidCooldownHours:6, advancedCostGrowth:.014, advancedProductionGrowth:.08,
  researchEconomyEarly:.10, researchEconomyLate:.035,
  refundRate:.80, armyBase:120, armyCastleLinear:60, armyCastleSquare:10,
  armySchool:30, armyAssembly:100
})

const LORD_MAX = 100
const TALENT_MAX = 20
const names = [
  'Castelo',
  'Serraria',
  'Quartel',
  'Hospital',
  'Armazém',
  'Fazenda',
  'Pedreira',
  'Mina de ferro',
  'Academia',
  'Campo de arqueiros',
  'Estábulo',
  'Oficina de cerco',
  'Muro',
  'Farol',
  'Embaixada',
  'Praça de reunião',
]
const goods = ['Madeira', 'Comida', 'Pedra', 'Ferro'],
  units = ['Infantaria', 'Arqueiros', 'Cavalaria', 'Cerco'],
  schools = [2, 9, 10, 11]
// wood, food, stone, iron, seconds, minimum castle
const costs = [
  [300, 0, 150, 0, 30, 1],
  [0, 80, 40, 0, 8, 1],
  [100, 50, 40, 0, 15, 1],
  [100, 0, 50, 0, 15, 1],
  [90, 0, 45, 0, 16, 1],
  [55, 0, 10, 0, 9, 1],
  [80, 70, 0, 0, 12, 1],
  [120, 90, 40, 0, 14, 2],
  [150, 0, 75, 0, 25, 2],
  [130, 60, 50, 0, 18, 2],
  [150, 120, 60, 20, 22, 3],
  [200, 100, 140, 50, 28, 4],
  [150, 0, 110, 0, 26, 2],
  [80, 0, 70, 0, 15, 1],
  [120, 60, 40, 0, 16, 2],
  [95, 90, 55, 0, 15, 2],
]
const needs = [
  [],
  [[1, 1]],
  [
    [2, 2],
    [3, 1],
  ],
  [
    [8, 2],
    [4, 2],
  ],
  [
    [12, 3],
    [10, 2],
  ],
]
// attack, defense, hp, speed, load (valores em rules.ts)
const stats = RULES.combate.atributos
// O vale original foi mudado de lugar inteiro, com a mesma semente de recursos e as mesmas distâncias: ele fica sempre no mesmo lugar
// em relação à capital. Revisão 3: 512 → 768 casas de lado, tudo deslocado de `mapaDesloca`. Revisão 4: 768 → 384, só o miolo do reino.
const REINO=RULES.reino, size=REINO.lado, mapaDesloca=128, mapRevision=4, seed=619
const capital=[size/2,size/2], legacyOffset=[capital[0]-96,capital[1]-64]
const legacyPoint=(p:number[])=>[p[0]+legacyOffset[0],p[1]+legacyOffset[1]]
const home=legacyPoint([60,60]), first=legacyPoint([63,60]), starterWood=legacyPoint([61,59])
const imperialWidth=1600, imperialBaseOffset=240, imperialHeight=imperialWidth*2/3
// Realm tile centers within this rectangle are reserved. Padding includes the
// full sprite, dome, and the extents of nearby city/resource sprites.
const imperialBounds={left:-1120,right:1120,top:-1200,bottom:560}
const imperialShield={rx:970,ry:660,cy:-270}
const worldZoomMin=.0022*768/size,worldZoomMax=4.5

const sum = (a: number[]) => a.reduce((x, y) => x + y, 0),
  zero = () => [0, 0, 0, 0],
  // Chamada milhares de vezes por turno: compara coordenadas sem converter em texto.
  same = (a, b) => Array.isArray(a)&&Array.isArray(b)&&a.length===2&&b.length===2 ? a[0]===b[0]&&a[1]===b[1] : String(a)==String(b)
function hash(x, y, s = seed) {
  let n = Math.imul(x + 731, 374761393) ^ Math.imul(y + s, 668265263)
  n = Math.imul(n ^ (n >>> 13), 1274126177)
  return (n ^ (n >>> 16)) >>> 0
}
function terrainHash(x,y){return hash(x-legacyOffset[0],y-legacyOffset[1])}
function capitalDistrict(p){
  // Mesma conta de project(), sem criar listas: tile() passa aqui milhares de vezes por turno.
  const a=p[0]-capital[0],b=p[1]-capital[1],u=(a-b)*80,v=(a+b)*40
  return u>=imperialBounds.left&&u<=imperialBounds.right&&v>=imperialBounds.top&&v<=imperialBounds.bottom
}
function inRealm(p){return Array.isArray(p)&&p.length===2&&Number.isInteger(p[0])&&Number.isInteger(p[1])&&p[0]>=0&&p[1]>=0&&p[0]<size&&p[1]<size}
// Dois acampamentos nunca ficam colados: entre vizinhos fica o de menor número sorteado pelo mapa, conta local e igual para todos.
// Forte encostado e cidade fundadora por perto também tomam o lugar. O primeiro acampamento, do tutorial, nunca sai.
const ACAMPA_VIZINHOS=Array.from({length:25},(_,i)=>[(i/5|0)-2,i%5-2]).filter(([a,b])=>(a||b)&&Math.abs(a)+Math.abs(b)<REINO.acampamentos.folga)
const FORTE_VIZINHOS=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,-1]]
function acampamentoSobra(x:number,y:number,h:number){
  const c=REINO.acampamentos,perto=(p:number[],n:number)=>Math.abs(p[0]-x)+Math.abs(p[1]-y)<n
  if(perto(first,c.folga)||perto(home,c.castelo)||seats.some(q=>perto(q,c.castelo)))return true
  for(const [a,b] of ACAMPA_VIZINHOS){const v=terrainHash(x+a,y+b);if(v%31===4&&(v>>>5)<(h>>>5))return true}
  return FORTE_VIZINHOS.some(([a,b])=>terrainHash(x+a,y+b)%31===5)
}
// Dois fortes na mesma casa ou na casa ao lado se desenhavam um por cima do outro: entre eles fica o de menor número. Quem já tinha
// conquistado o que saiu recebe o forte livre mais próximo do mesmo nível (fortesSepara, em war.ts).
const forteSobra=(x:number,y:number,h:number)=>FORTE_VIZINHOS.some(([a,b])=>{const v=terrainHash(x+a,y+b);return v%31===5&&(v>>>5)<(h>>>5)})
function tile([x, y]: number[]) {
  if(!inRealm([x,y]))return {name:"Fronteira do reino",k:9,l:0}
  if(capitalDistrict([x,y]))return {name:same([x,y],capital)?"Capital Imperial":"Campo protetor imperial",k:6,l:5}
  let h = terrainHash(x, y),
    k = h % 31,
    l = 1 + (h % 5)
  let bot = seats.findIndex((a) => a[0] === x && a[1] === y)
  if (bot >= 0) return { name: bot === 0 && peerName ? peerName : rivals[bot] + ' · IA', k: 8, l: 1 }
  if (same([x, y], home)) return { name: 'Valedouro', k: -1, l: 1 }
  if (same([x, y], first)) return { name: 'Acampamento', k: 4, l: 1 }
  if (same([x,y],starterWood)) k = 0
  // Pontos de coleta mais raros que na 0.68. A conta usa outra parte do mesmo número: nada muda de lugar, alguns só deixam de existir.
  else if(k<4&&l>1&&(h>>>12)%1000<1000/REINO.pontosRareiam)k=30
  if(k===4&&acampamentoSobra(x,y,h)||k===5&&forteSobra(x,y,h))k=30
  const marco=marcoEm(x,y)
  if(marco)return {name:marco.nome,k:7,l:1,marco}
  // Atrás de um grande marco não nasce ponto: ele ficaria escondido.
  if(k<6&&marcoEm(x+2,y+2)?.sede)k=30
  return {
    name:['Floresta', 'Plantação de trigo', 'Pedreira', 'Mina de ferro', 'Acampamento', 'Fortaleza'][k] || 'Terreno livre',
    k: k < 6 ? k : 7,
    l,
  }
}
function project([x, y]) {
  return [(x - y) * 80, (x + y) * 40]
}
function inverse(x, y) {
  return [Math.round(x / 160 + y / 80), Math.round(y / 80 - x / 160)]
}
const quests = [
  'Construa a serraria',
  'Recolha a madeira',
  'Evolua o castelo para o nível 2',
  'Treine 10 soldados de infantaria',
  'Vença o acampamento próximo',
  'Aguarde o retorno',
  'Construa o hospital',
  'Cure os feridos',
  'Envie outra expedição',
]
const rivals = [
  'Alda',
  'Rui',
  'Iara',
  'Dinis',
  'Maura',
  'Raul',
  'Cora',
  'Enzo',
  'Nara',
  'Gil',
  'Elisa',
  'Bento',
]
const seats = [
  [56, 61],
  [62, 56],
  [59, 66],
  [66, 62],
  [53, 53],
  [71, 55],
  [72, 71],
  [51, 68],
  [44, 75],
  [79, 48],
  [40, 40],
  [81, 81],
].map(legacyPoint)
const profiles = ['Agricultor', 'Defensivo', 'Expansionista', 'Oportunista']

// Fonte única do desbloqueio: nível do castelo e função de cada estrutura (mesma ordem de names).
// Para ajustar a progressão, altere somente o campo nivel.
const UNLOCKS=[
  {nivel:1,funcao:'Sede do reino; libera estruturas e territórios.'},
  {nivel:1,funcao:'Produz madeira.'},
  {nivel:2,funcao:'Treina a infantaria.'},
  {nivel:2,funcao:'Trata as tropas feridas.'},
  {nivel:1,funcao:'Aumenta a capacidade de recursos.'},
  {nivel:1,funcao:'Produz comida.'},
  {nivel:1,funcao:'Produz pedra.'},
  {nivel:3,funcao:'Produz ferro.'},
  {nivel:5,funcao:'Libera pesquisas do reino.'},
  {nivel:3,funcao:'Treina arqueiros.'},
  {nivel:4,funcao:'Treina a cavalaria.'},
  {nivel:6,funcao:'Constrói armas de cerco.'},
  {nivel:1,funcao:'Defende o castelo contra invasões.'},
  {nivel:1,funcao:'Vigia e avisa sobre ataques inimigos.'},
  {nivel:8,funcao:'Sede das relações com a aliança.'},
  {nivel:10,funcao:'Reduz o tempo de reunião das tropas.'},
]
// Nível de castelo que ainda falta para construir; 0 quando liberado ou já existente.
function castleLock(s,i){return !s.levels[i]&&!s.demolitionPeaks?.[i]&&!s.jobs.some(j=>j.kind==='build'&&j.i===i)&&s.levels[0]<UNLOCKS[i].nivel?UNLOCKS[i].nivel:0}
costs.forEach((c,i)=>{c[5]=UNLOCKS[i].nivel})

// Fila com pouco tempo restante é concluída sem custo. Quais filas, quanto tempo e se o VIP precisa estar ativo: RULES.gratis.
const FREE_SECONDS=RULES.gratis.segundosBase
// Situação da aceleração gratuita de uma fila: pronta agora (faltam 0), quanto falta para ficar, ou não elegível. A tela e o comando usam a mesma resposta.
// descanso: quanto do limite desta fila ainda está gasto pela conclusão grátis anterior (só treino e cura; ver RULES.gratis).
function freeState(s,j){
  const r=j&&RULES.gratis.filas[j.kind],limite=Math.round(vipGratis(s)*(r?r.fator:1))*1000
  const elegivel=!!r&&j.start<=s.t&&j.end>s.t&&(r.vip!=='ativo'||vipAtivo(s)),descanso=r?.folego?Math.max(0,(s.vip?.folego?.[j.q]||0)-s.t):0
  // O descanso diminui junto com o relógio da fila: enquanto ele dura, cada segundo de espera aproxima dois.
  const passa=elegivel?j.end-s.t-limite:0,faltam=passa>=descanso?Math.max(0,passa):Math.max(0,Math.ceil((passa+descanso)/2))
  return {elegivel,limite,descanso,faltam:elegivel?faltam:null}
}
// Registra o tempo poupado: é o que o próximo lote da mesma fila encontra já gasto.
function freeGasta(s,j){
  if(!RULES.gratis.filas[j.kind]?.folego||!s.vip)return
  s.vip.folego={...(s.vip.folego||{}),[j.q]:Math.max(s.t,s.vip.folego?.[j.q]||0)+j.end-s.t}
}
const FREE_NOME={build:'esta obra',tech:'este estudo',train:'este treino',heal:'esta cura'}
// Por que a conclusão grátis está ou não disponível, em palavras para o jogador.
function freeMotivo(s,j){
  const r=j&&RULES.gratis.filas[j.kind],e=freeState(s,j),min=n=>{const m=Math.floor(n/60000),g=Math.ceil(n%60000/1000);return m?m+' min'+(g?' '+g+' s':''):g+' s'}
  if(!r)return 'Esta fila não tem conclusão grátis.'
  if(r.vip==='ativo'&&!vipAtivo(s))return 'Com o VIP ativo, '+FREE_NOME[j.kind]+' termina de graça quando faltarem '+min(e.limite)+'.'
  if(!e.elegivel)return ''
  const base=r.vip==='ativo'?'benefício do VIP ativo':vipNivel(s)?'seu nível VIP':'regra do reino'
  if(e.faltam&&e.descanso>0)return 'Grátis em '+min(e.faltam)+': '+(j.kind==='heal'?'os curandeiros':'os instrutores')+' tomam fôlego depois da última conclusão grátis.'
  return e.faltam?'Grátis em '+min(e.faltam)+': vale quando faltarem '+min(e.limite)+' ('+base+').':'Pronto para concluir de graça ('+base+').'
}
function freeFinish(s,j){return freeState(s,j).faltam===0}
// Metas do reino: objetivos de longo prazo em etapas, medidos pelo estado real da partida.
const GOALS=[
  {nome:'Castelo',texto:'Nível do castelo',passos:[2,3,5,7,10,13,16,20,25,30,35,40],valor:s=>s.levels[0]},
  {nome:'Cidade',texto:'Soma dos níveis das construções',passos:[8,15,25,40,60,90,130,180,250,340,450,560],valor:s=>s.levels.reduce((a,b)=>a+b,0)},
  {nome:'Exército',texto:'Soldados disponíveis',passos:[30,100,250,500,1000,2000,3500,5500,8000,12000],valor:s=>s.army.reduce((a,b)=>a+b,0)},
  {nome:'Saber',texto:'Níveis de pesquisa',passos:[1,3,6,10,15,21,28,36,50,70,95,125,160,200],valor:s=>s.tech.reduce((a,b)=>a+b,0)},
]
function goalState(s,i){
  const g=GOALS[i],n=s.goals?.[i]||0,alvo=g.passos[n],valor=g.valor(s),base=Math.round(300*(n+1)*(n+1)*(RULES.abastecimento.premioMeta[n]??1))
  return {n,alvo,valor,pronta:alvo!==undefined&&valor>=alvo,recursos:[base,base,Math.floor(base/2),Math.floor(base/4)],item:n<4?'speed300':'speed3600',qtd:n<4?2:1+Math.floor((n-4)/3)}
}

// Pesquisas de cidade (índices 3 a 6): cada nível reduz o tempo de um tipo de fila.
const STUDY={build:[3,.03],train:[4,.04],heal:[5,.05],tech:[6,.03],march:[7,.02]}
// O que falta para o próximo nível. Níveis já pesquisados em partidas antigas são mantidos; a exigência vale só para o seguinte.
function researchMissing(s,i){return (RESEARCH_NEEDS[i]||[]).filter(([k,n])=>(s.tech[k]||0)<n)}
function studyFactor(s,kind){const e=STUDY[kind];return e?1-(s.tech?.[e[0]]||0)*e[1]:1}

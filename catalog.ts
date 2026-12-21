const MAX_LEVEL = 40
// Local and server economy use these shared rules. No external or paid currency.
const ECONOMY=Object.freeze({
  revision:1, fortHours:72, aidCooldownHours:6, advancedCostGrowth:.014, advancedProductionGrowth:.08,
  researchEconomyEarly:.10, researchEconomyLate:.035,
  refundRate:.80, armyBase:120, armyCastleLinear:60, armyCastleSquare:10,
  armySchool:30, armyAssembly:100,
  // Centralized pioneer build durations (seconds): fast seconds-long start, smooth climb to lv 10.
  pioneerBuildBase:[0,15,40,45,30,20,25,50,60,55,75,90,35,30,45,45],
  pioneerBuildGrowth:2.35,
  pioneerCastleSec:[0,45,180,600,1500,3600,9000,21600,64800,172800],
  pioneerLateBuildHours:[18,26,38,54,72],
  pioneerRates:[340,400,270,200],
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
  schools = [2, 9, 10, 11],
  research = ['Logística', 'Economia', 'Táticas militares']
const plots = [
  [0, -165],
  [-163, 77],
  [163, 77],
  [-140, -55],
  [140, -55],
  [-152, 306],
  [152, 306],
  [221, 182],
  [0, 9],
  [-221, 182],
  [-88, 414],
  [88, 414],
  [0, 228],
  [211, -171],
  [-183, -193],
  [0, 129],
]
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
// attack, defense, hp, speed, load
const stats = [
  [10, 6, 30, 1, 12],
  [14, 3, 19, 1, 9],
  [17, 5, 35, 1.6, 17],
  [23, 2, 40, 0.6, 26],
]
// The old valley is moved as a single region, keeping its resource seed and distances.
const legacyOffset=[160,192], mapRevision=2, size=512, riverX=58+legacyOffset[0], seed=619
const legacyPoint=(p:number[])=>[p[0]+legacyOffset[0],p[1]+legacyOffset[1]]
const home=legacyPoint([60,60]), first=legacyPoint([63,60]), starterWood=legacyPoint([61,59])
const capital=[size/2,size/2]
const imperialWidth=1600, imperialBaseOffset=240, imperialHeight=imperialWidth*2/3
// Realm tile centers within this rectangle are reserved. Padding includes the
// full sprite, dome, and the extents of nearby city/resource sprites.
const imperialBounds={left:-1120,right:1120,top:-1200,bottom:560}
const imperialShield={rx:970,ry:660,cy:-270}
const worldZoomMin=.003,worldZoomMax=4.5

const sum = (a: number[]) => a.reduce((x, y) => x + y, 0),
  zero = () => [0, 0, 0, 0],
  same = (a, b) => String(a) == String(b)
function hash(x, y, s = seed) {
  let n = Math.imul(x + 731, 374761393) ^ Math.imul(y + s, 668265263)
  n = Math.imul(n ^ (n >>> 13), 1274126177)
  return (n ^ (n >>> 16)) >>> 0
}
function terrainHash(x,y){return hash(x-legacyOffset[0],y-legacyOffset[1])}
function capitalDistrict(p){
  const [u,v]=project([p[0]-capital[0],p[1]-capital[1]])
  return u>=imperialBounds.left&&u<=imperialBounds.right&&v>=imperialBounds.top&&v<=imperialBounds.bottom
}
function inRealm(p){return Array.isArray(p)&&p.length===2&&p.every(n=>Number.isInteger(n)&&n>=0&&n<size)}
function roadRow(y){return y%6===0}
// Visual centreline only. Every logical crossing remains at the exact grid
// coordinate; the varying meanders within a river cell do not affect routing.
function visualRiverPoint(v:number){
  const a=Math.sin(v*Math.PI/6)
  const bend=a*25+Math.sin(v*Math.PI/3)*8+a*a*(13*Math.sin(v*.21)+7*Math.sin(v*.093+1))
  const [x,y]=project([riverX,v])
  return [x+bend,y+bend*1.3]
}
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
  if (x === riverX && !roadRow(y)) return { name: 'Rio', k: 7, l: 1 }
  if (same([x,y],starterWood)) k = 0
  return {
    name:
      ['Floresta', 'Plantação de trigo', 'Pedreira', 'Mina de ferro', 'Acampamento', 'Fortaleza'][k] ||
      (x === riverX && !roadRow(y) ? 'Rio' : x === riverX ? 'Ponte' : 'Terreno livre'),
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

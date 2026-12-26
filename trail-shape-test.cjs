// O traçado desenhado (suavizado e sinuoso) precisa continuar fora do cenário.
const fs=require('node:fs'),assert=require('node:assert/strict')
const core=Function(fs.readFileSync('core.js','utf8')+'\nreturn {project,capital,imperialBounds}')()
const data=require('./assets/estradas/redes.json'),art=fs.readFileSync('art.js','utf8')
// Entroncamentos: ponto em que mais de um caminho começa ou termina.
const vezes=new Map();for(const [,p] of data.paths)for(const k of [p[0]+','+p[1],p.at(-2)+','+p.at(-1)])vezes.set(k,(vezes.get(k)||0)+1)
const nos=new Set([...vezes].filter(([,n])=>n>1).map(([k])=>k))
const trecho=art.slice(art.indexOf('const roadShapes=new WeakMap()'),art.indexOf('// Fita texturizada'))
const roadShape=Function('realmRoads','initRoadIndex','roadNodes',trecho+'\nreturn roadShape')(data.paths,()=>{},nos)
const [cx,cy]=core.project(core.capital),r=core.imperialBounds,caixas=[[cx+r.left,cy+r.top,cx+r.right,cy+r.bottom,'capital']]
const meta=require('./assets/geografia/01-Paisagens.json').frames
for(const [u,v,id,w] of require('./assets/geografia/locais.json').features){const [x,y0]=core.project([u,v]),y=y0+12,f=meta[id].frame;caixas.push([x-w/2,y-w*f.h/f.w,x+w/2,y+8,id])}
const grade=new Map(),lado=600;for(const c of caixas)for(let a=Math.floor(c[0]/lado);a<=Math.floor(c[2]/lado);a++)for(let b=Math.floor(c[1]/lado);b<=Math.floor(c[3]/lado);b++){const k=a+','+b;(grade.get(k)||grade.set(k,[]).get(k)).push(c)}
let pontos=0,maior=0
for(const [type,p] of data.paths){
 const sh=roadShape({type,p}).p
 assert.ok(Math.hypot(sh[0]-p[0],sh[1]-p[1])<6&&Math.hypot(sh.at(-2)-p.at(-2),sh.at(-1)-p.at(-1))<6,'ponta deslocada')
 for(let i=0;i<sh.length;i+=2){
  const x=sh[i],y=sh[i+1];pontos++
  for(const c of grade.get(Math.floor(x/lado)+','+Math.floor(y/lado))||[])assert.ok(x<c[0]||x>c[2]||y<c[1]||y>c[3],'trilha invade '+c[4]+' em '+Math.round(x)+','+Math.round(y))
 }
}
console.log('Trilhas desenhadas:',data.paths.length,'caminhos,',pontos,'pontos, nenhum sobre cenário ou capital')

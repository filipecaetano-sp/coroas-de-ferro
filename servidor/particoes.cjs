'use strict'
// Janela sem vencimentos. A simulação ainda avança todos os relógios. Os únicos campos
// mutáveis nesse intervalo são os de produção, virada de dia, avisos e limpeza de pontos.
// Qualquer evento discreto (inclusive IA) usa o caminho completo. O teste congela o original.
function avanco(core,w,t,clone,medidas){
  if(t<w.t || core.wakeCup(w,t)<=t || core.chefeSino(w,t)<=t ||
    core.governors(w).some((g,i)=>i&&!g.human&&g.next<=t||g.jobs.some(j=>j.end<=t))){
    medidas.mundos++
    return clone(w)
  }
  medidas.intervalos++
  function cidade(g){
    const b={...g,jobs:g.jobs.slice()}
    for(const k of ['stock','stockCarry','held','r','post'])if(g[k])b[k]=g[k].slice()
    b.activity={...g.activity}
    b.strategy={...g.strategy,bought:g.strategy.bought.slice()}
    if(g.vip)b.vip={...g.vip,concessoes:{...g.vip.concessoes}}
    return b
  }
  const c=cidade(w)
  c.bots=w.bots.map(cidade)
  c.used={...w.used}
  if(w.veins)c.veins={...w.veins}
  if(w.cacadas)c.cacadas=clone(w.cacadas)
  return c
}
// Somente ordens comprovadamente privadas. Nenhuma marcha, ajuda, carta social ou
// administração entra aqui. Um novo tipo de ordem é sempre global por padrão.
const privadas=new Set(['fav','formation','legado','collect','collectUnit','train','tech','heal','trap','wish','wishPaid'])
function candidato(w,id,tipo,clone,medidas){
  if(!privadas.has(tipo)){medidas.mundos++;return clone(w)}
  medidas.privadas++
  if(id===0){
    const {bots,...minha}=w
    return {...clone(minha),bots}
  }
  const bots=w.bots.slice()
  bots[id-1]=clone(bots[id-1])
  return {...w,bots}
}
// Índice por célula de 24 casas. A resposta só inclui cidades, sem tropa, estoque ou marchas.
function regiao(core,mundo){
  const lado=24,porEixo=Math.ceil(core.size/lado)
  let fonte='',indice=new Map()
  return (x,y)=>{
    if(![x,y].every(n=>Number.isInteger(n)&&n>=0&&n<porEixo))return null
    const w=mundo(),l=core.governors(w),chave=l.map(g=>g.base.join(',')).join('|')
    const setor=p=>Math.floor(p[0]/lado)+porEixo*Math.floor(p[1]/lado)
    if(fonte!==chave){
      fonte=chave;indice=new Map()
      l.forEach((g,i)=>{const k=setor(g.base);if(!indice.has(k))indice.set(k,[]);indice.get(k).push(i)})
    }
    return {x,y,lado,t:w.t,cidades:(indice.get(x+porEixo*y)||[]).map(i=>({
      base:l[i].base,castelo:l[i].levels[0],alianca:l[i].region.clan
    }))}
  }
}
module.exports={avanco,candidato,regiao,privada:t=>privadas.has(t)}

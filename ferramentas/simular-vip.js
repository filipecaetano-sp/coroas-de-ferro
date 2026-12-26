// Progressão VIP só com fontes gratuitas, usando as funções do próprio motor. Uso: cat core.js ferramentas/simular-vip.js | node
// Perfis: dias jogados por semana, fração das semanas e dos dias jogados com o terceiro baú aberto; capítulos em datas estimadas.
{
const PERFIS=[['Assíduo',[0,1,2,3,4,5,6],1,[2,10,30,75,150],.9],['Regular',[0,2,3,5],.5,[4,20,60,150,300],.5],['Casual',[5,6],0,[7,45,120,300,600],.5]]
const MARCOS=[30,90,180,365],DIA=86400000
globalThis.vipSimular=(jogados,semana,capitulos,diaCompleto=0,dias=365)=>{
  const s={t:1800000000000,story:null,post:[],inventory:{}},out={}
  vipIniciar(s);let itens=0,visitas=0,ativos=0
  for(let d=1;d<=dias;d++){
    if(jogados.includes((d-1)%7)){
      itens+=Object.values(vipView(s).diario).reduce((a,b)=>a+b,0)
      vipOrder(s,{op:'diario'})
      for(const n of [0,1])try{vipOrder(s,{op:'diario'});throw Error('presença repetida')}catch(e){if(e.message!=='REQUIREMENT')throw e}
    }
    if(jogados.includes((d-1)%7)){visitas++;if(Math.floor(visitas*diaCompleto)>Math.floor((visitas-1)*diaCompleto))vipPontos(s,'dia')}
    if(vipView(s).ativo)ativos++
    // A semana completa só é paga a quem fecha a meta: alterna conforme a fração do perfil.
    if(d%7===0&&Math.floor(d/7*semana)>Math.floor((d/7-1)*semana))vipPontos(s,'semana')
    capitulos.forEach((dia,k)=>{if(dia===d)vipPontos(s,'capitulo','cap'+(k+1),k)})
    s.t+=DIA
    if(MARCOS.includes(d)){const v=vipView(s);out[d]={pontos:v.pontos,nivel:v.nivel,ativo:v.ativo,gratisMin:v.gratisSeg/60,itens,ativos:Math.round(100*ativos/d)}}
  }
  return out
}
if(!globalThis.VIP_SIM_QUIETO)for(const [nome,...p] of PERFIS){
  const r=vipSimular(...p)
  console.log(nome.padEnd(8),MARCOS.map(m=>m+' d: '+String(r[m].pontos).padStart(5)+' pts, VIP '+r[m].nivel+', '+r[m].ativos+'% dos dias ativo').join(' | '))
}
}

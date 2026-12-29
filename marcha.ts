// Marcha em andamento: onde a tropa está, o que ainda dá para fazer com ela e a mudança de destino.
// Toda marcha é uma reta. Quem muda de destino vai em reta de onde está até o novo alvo, e volta em reta de lá para casa.
// `parte` guarda o ponto de onde saiu o trecho em curso (em casas, com centésimos); `voltaMs`, o tempo da volta quando ele não é o da ida.
const voltaDe=(j:any)=>j.voltaMs??travelDuration(j)
// Quanto dura a volta para casa quando a tropa cumprir o que foi fazer: o que as telas mostram é o mesmo que o motor usa.
const marchaVolta=(s:any,j:any)=>j.kind==='back'?Math.max(0,j.end-s.t):j.kind==='hold'?j.duration:voltaDe(j)
const entre=(a:number[],b:number[],f:number)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]
// O trecho que a marcha percorre agora: de onde para onde, em casas.
function marchaTrecho(b:any,j:any){
  const casa=j.route?.stops?.[0]||b.base
  if(j.kind==='back')return {de:j.parte||(j.frac===undefined?j.p:entre(casa,j.p,j.frac)),ate:casa}
  return {de:j.parte||casa,ate:j.p}
}
function marchaPonto(b:any,j:any,t=b.t){
  if(j.kind==='hold')return j.p.slice()
  const {de,ate}=marchaTrecho(b,j);return entre(de,ate,marchProgress(j,t))
}
const marchaFalta=(b:any,j:any,t=b.t)=>j.kind==='hold'?0:distance(marchaPonto(b,j,t),marchaTrecho(b,j).ate)
// Retirada: da posição real até a cidade, no mesmo passo. Devolve o tempo da volta e o ponto de onde ela sai.
function marchaRetirada(s:any,j:any){
  if(j.voltaMs===undefined)return {ms:Math.max(1,Math.ceil(travelDuration(j)*marchProgress(j,s.t)))}
  const p=marchaPonto(s,j)
  return {ms:Math.max(1,Math.ceil(j.voltaMs*distance(p,s.base)/distance(j.p,s.base))),parte:p.map(v=>Math.round(v*100)/100)}
}
// Missões que aceitam outro destino no meio do caminho. Ataque a cidade ou a quem colhe num ponto sai sempre do castelo:
// quem defende tem direito ao aviso inteiro da Torre de vigia.
const DESVIAVEIS=['gather','attack','scout','cacar']
function desvioBloqueio(w:any,s:any,j:any){
  if(!j||j.kind!=='out')return 'Só uma tropa a caminho do alvo pode mudar de destino.'
  if(!DESVIAVEIS.includes(j.action)||j.rally||j.partner)return 'Esta missão não aceita outro destino.'
  if(j.ponto||town(w,j.p))return 'Uma marcha contra outro reino não muda de destino. Você pode recuar.'
  return ''
}
// Troca o destino com as mesmas exigências de uma marcha nova, contadas de onde a tropa está. Nada é teletransportado nem cobrado duas vezes.
function marchaDesvia(w:any,s:any,{i,p,action,alvo}:any){
  const j=s.jobs.find((x:any)=>x.id===i)
  check(j&&!desvioBloqueio(w,s,j)&&DESVIAVEIS.includes(action),'DESVIO')
  check(!same(j.p,p),'INVALID');check(!town(w,p)&&!(tile(p).k<4&&pontoOcupado(w,p)),'DESVIO')
  const de=marchaPonto(s,j).map(v=>Math.round(v*100)/100),expedidas=s.region.dispatches
  s.jobs.splice(s.jobs.indexOf(j),1);j.a.forEach((v:number,k:number)=>s.army[k]+=v)
  act(s,'march',{p,a:j.a.slice(),action,formation:j.formation||0,officer:j.q,...(alvo?{alvo}:{})},w)
  const n=s.jobs.find((x:any)=>x.q===j.q&&x.kind==='out')
  n.parte=de;n.voltaMs=n.end-n.start;n.end=s.t+1000*marchSeconds(w,s,p,j.a,de,action)
  s.region.dispatches=expedidas
}
// O que o dono pode fazer com cada marcha agora; texto vazio quer dizer liberado. A tela só repete isto, e o comando confere de novo.
function marchaAcoes(w:any,s:any,j:any){
  const anda=['out','back'].includes(j.kind),conjunta=['capital','assist','rally','wrally'].includes(j.action)&&j.kind==='out'
  return {
    acelerar:!anda?'A tropa está parada no destino.':itemJobs(s,itemsById.march25).includes(j)?'':'Marchas imperiais, de ajuda e de ataque conjunto não aceitam aceleração.',
    recuar:j.kind==='back'?'A tropa já está voltando.':j.kind==='out'||j.kind==='hold'&&['gather','assist'].includes(j.action)?'':'A tropa está presa a esta missão.',
    desviar:desvioBloqueio(w,s,j),
    estandarte:j.kind==='out'&&!['gather','scout','assist','send'].includes(j.action)?'':'O estandarte só ajuda quem ainda vai lutar.',
    conjunta,
  }
}
// Aceleração: quanto falta agora e quanto faltará depois. A mesma conta de applyItem.
// Cada selo atua sobre o restante, com o mesmo arredondamento do uso unitário.
function marchaAcelerada(s:any,j:any,n=1){
  const falta=Math.max(0,j.end-s.t)
  let depois=falta
  for(let i=0;i<n&&depois;i++)depois-=Math.ceil(depois*itemsById.march25.amount/100)
  return {falta,corta:falta-depois,depois,chega:s.t+depois}
}
function marchaLimite(s:any,j:any){
  let n=1
  while(n<10&&marchaAcelerada(s,j,n).depois>1000)n++
  return n
}
// O bônus de ataque é do reino inteiro e vale na hora da luta, não na do envio.
function marchaEstandarte(s:any,j:any){
  const ate=Math.max(s.t,s.buffs?.ataque||0),dura=itemsById.buffAtk1.amount!*1000
  return {bonus:RULES.bonus.ataque.pct,ativo:ate>s.t,ate,cobreAgora:ate>=j.end,depois:ate+dura,cobreDepois:ate+dura>=j.end}
}
function validParte(j:any){
  if(j.voltaMs!==undefined&&!(Number.isSafeInteger(j.voltaMs)&&j.voltaMs>0&&j.kind==='out'&&j.parte))return false
  return j.parte===undefined||['out','back'].includes(j.kind)&&Array.isArray(j.parte)&&j.parte.length===2&&j.parte.every((v:any)=>Number.isFinite(v)&&v>=0&&v<size)
}

// Quanto rende picar treino e cura em lotes pequenos para concluir tudo de graça. Uso: cat core.js ferramentas/medir-lotes.js | node
// Uma pessoa toca sem parar por 10 minutos (4 s por lote: pedir, tocar em GRÁTIS). Compara com e sem o fôlego de RULES.gratis,
// e com a mesma tropa treinada ou curada num lote só. Recursos ilimitados: mede só o relógio.
{
const MIN=10,TOQUE=4000,quadro=[]
const mede=(nivel,castelo,tipo,folego)=>{
  const w=pioneerWorld(1800000000000);w.levels=w.levels.map((v,i)=>i<20?castelo:v);w.vip.pontos=VIP.niveis[nivel-1].pontos;w.vip.ativoAte=w.t+864e5;w.r=[1e9,1e9,1e9,1e9]
  const seg=n=>tipo==='train'?train(w,0,n).sec:healPlan(n,w).sec,lim=VIP.niveis[nivel-1].gratisSeg;let n=1;while(seg(n+1)<=lim)n++
  const fim=w.t+MIN*60000,q=tipo==='train'?'train0':'heal';let feitos=0
  while(w.t<fim){
    const j={kind:tipo,q,i:0,start:w.t,end:w.t+seg(n)*1000,id:++w.id},e=freeState(w,j),espera=Math.max(TOQUE,e.faltam)
    w.t+=espera;if(folego&&j.end>w.t)freeGasta(w,j);if(w.t<=fim)feitos+=n
  }
  return {feitos,normal:Math.floor(MIN*60/(seg(1000)/1000)),lote:n}
}
for(const [nivel,castelo] of [[1,4],[1,10],[3,15],[5,20],[7,25],[10,40]])for(const tipo of ['train','heal']){
  const sem=mede(nivel,castelo,tipo,false),com=mede(nivel,castelo,tipo,true)
  console.log(('VIP '+nivel).padEnd(7),('castelo '+castelo).padEnd(11),(tipo==='train'?'treino':'cura').padEnd(7),'lote grátis',String(sem.lote).padStart(4),'| 10 min: fila comum',String(sem.normal).padStart(5),'· picando sem fôlego',String(sem.feitos).padStart(6),'('+(sem.feitos/sem.normal).toFixed(1)+'x) · com fôlego',String(com.feitos).padStart(5),'('+(com.feitos/com.normal).toFixed(1)+'x)')
}
}

// Área do desenvolvedor: milhares de ordens extremas e sem sentido, intercaladas com o tempo do jogo,
// nunca deixam a partida inválida nem levam ao modo de recuperação.
{
const ok=(c,m)=>{if(!c)throw Error(m)}
const acoes=['allItems','allResources','resource','item','troops','wound','provision','building','complete','shield','repair','heal','xp','research','nada']
const valores=[-100001,-100000,-10000,-5,-1,0,1,2,5,25,26,72,73,1000,10000,100000,100001,1e12,NaN,1.5,'3',null,undefined]
let total=0,aceitas=0
for(let jogo=0;jogo<+(process.env.JOGOS||3);jogo++){
  let rnd=jogo*977+11+(+process.env.SEED||0);const R=k=>(rnd=(rnd*48271)%2147483647)%k
  const w=pioneerWorld(0);ensureLayout(w);const trilha=[]
  for(let n=0;n<+(process.env.N||500);n++){
    const action=acoes[R(acoes.length)]
    const payload={target:R(5)?0:R(14),action,i:R(3)?R(17):[-1,27,62,63,200,'0'][R(6)],n:valores[R(valores.length)],item:itemCatalog[R(itemCatalog.length)].id}
    if(action==='building'&&R(2)){payload.i=R(names.length);const b=governors(w)[payload.target];if(b)payload.n=Math.min(MAX_LEVEL,(b.levels[payload.i]||0)+1+R(payload.i?2:6))}
    const antes=JSON.stringify(w);const copia=structuredClone(w);total++
    try{adminOrder(copia,payload);aceitas++;Object.assign(w,copia)}catch(e){ok(/^[A-Z_]+$/.test(e.message),'erro bruto '+e.stack);ok(JSON.stringify(w)===antes,'ordem recusada alterou a partida')}
    trilha.push([action,payload.target,payload.i,payload.n])
    ok(valid(w),'inválida (semente '+jogo+') após '+JSON.stringify(trilha.slice(-4)))
    if(!R(5)){const t=[['build',{i:R(16),lot:suggestParcel(w,R(16))}],['train',{i:R(4),n:1+R(50)}],['tech',{i:R(3)}],['heal',{}],['march',{p:first,a:[R(20),0,0,0],action:'attack'}],['collect',{i:1}]][R(6)];try{act(w,t[0],t[1],w)}catch(e){ok(e.message.length<80,'erro bruto '+e.stack)}}
    if(!R(8)){simulate(w,w.t+[1000,60000,3600000,86400000][R(4)]);ok(valid(w),'inválida após o tempo (semente '+jogo+') '+JSON.stringify(trilha.slice(-4)))}
  }
}
{const w=pioneerWorld(0),ordem={target:0,action:'allResources',n:1}
 DEV_TOOLS.habilitado=false;let recusou=false;try{adminOrder(w,ordem)}catch(e){recusou=e.message==='FORBIDDEN'}
 DEV_TOOLS.habilitado=true;adminOrder(w,ordem)
 if(!recusou)throw Error('configuração central das ferramentas não vale')}
console.log('Área do desenvolvedor OK',aceitas+'/'+total,'ordens')
}

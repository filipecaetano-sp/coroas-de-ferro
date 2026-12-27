// Mede o reino que as regras geram: terra, recursos e criaturas por província, dificuldade em volta da cidade e quantas cidades cabem.
// Uso: node compile-core.cjs && cat core.js ferramentas/reino-medidas.js | node        (JSON=1 devolve só os números)
{
const T0=Date.UTC(2027,0,4,11),r={},por=PROVINCIAS.map(p=>({nome:p.nome,casas:0,livres:0,pontos:[0,0,0,0],acampamentos:0,fortes:0,criaturas:0,niveis:0}))
const cidade=[],w0=pioneerWorld(T0)
for(let x=0;x<size;x++)for(let y=0;y<size;y++){const p=[x,y],v=por[provinciaDe(p)],k=tile(p).k;v.casas++;if(k>=0&&k<4)v.pontos[k]++;else if(k===4)v.acampamentos++;else if(k===5)v.fortes++;else if(landForCity(p)){v.livres++;cidade.push(p)}}
const todas=monstrosEntre(w0,0,0,size-1,size-1);for(const m of todas){const v=por[provinciaDe(m.p)];v.criaturas++;v.niveis+=m.n}
r.provincias=por.map(v=>({...v,pontosPorMil:+(sum(v.pontos)/v.casas*1000).toFixed(1),criaturasPorMil:+(v.criaturas/v.casas*1000).toFixed(1),nivelMedio:+(v.niveis/v.criaturas).toFixed(1)}))
r.pontos=[0,1,2,3].map(k=>por.reduce((n,v)=>n+v.pontos[k],0));r.pontosPorMil=+(sum(r.pontos)/size**2*1000).toFixed(1)
// Capacidade: cidades com `folga` casas livres para cada lado, dividindo com as outras os pontos de coleta, as criaturas e o campo aberto.
const c=RULES.reino.cidade,passo=c.folga*2+1,quadro=new Map();let cabem=0
for(const p of cidade){
  let livre=true;const qx=Math.floor(p[0]/passo),qy=Math.floor(p[1]/passo)
  for(let a=-1;a<=1&&livre;a++)for(let b=-1;b<=1&&livre;b++){const o=quadro.get((qx+a)+','+(qy+b));if(o&&cityGap(o,p)<passo)livre=false}
  if(livre){quadro.set(qx+','+qy,p);cabem++}
}
r.capacidade={espaco:cabem,espacoConfortavel:Math.floor(cabem*c.campo),pontos:Math.floor(sum(r.pontos)/c.pontos),criaturas:Math.floor(todas.length/c.criaturas)}
r.capacidade.cidades=Math.min(r.capacidade.espacoConfortavel,r.capacidade.pontos,r.capacidade.criaturas)
// Dificuldade em volta da cidade de quem joga, em seis reinos de datas diferentes.
const perfis=[['castelo 4, 60 soldados',4,[60,0,0,0],1,0],['castelo 8, 320',8,[250,70,0,0],2,2],['castelo 13, 2 mil',13,[1200,700,150,0],3,3],['castelo 18, 5 mil',18,[2800,1500,500,100],5,6],['castelo 25, 7 mil',25,[3800,1900,1200,300],7,9],['castelo 30, 11 mil',30,[5000,3000,2000,600],9,13]]
r.dificuldade=perfis.map(([nome,castelo,tropa,degrau,estudo])=>{
  const perto=[0,0,0,0,0],longe=[0,0,0,0,0];let venciveis=Infinity,patamar=0
  for(let k=0;k<6;k++){
    const w=pioneerWorld(T0+k*3*day);for(const i of [0,3,8,15])w.levels[i]=castelo;w.army=tropa.slice();w.tier=[degrau,degrau,degrau,degrau];for(let i=0;i<10;i++)w.tech[i]=estudo
    w.cacadas={};retratoReino(w);patamar=patamarDe(w);let v=0
    for(const m of monstrosPerto(w,w.base,LOCAL.raio[0]+10))if(!cacaEspecie(m.e).encontro){
      const d=distance(m.p,w.base),b=cacaBloqueio(w,m),e=b?null:cacaEscala(w,w,m),n=e?e.dificuldade:4
      ;(d<=LOCAL.raio[0]?perto:longe)[n]++;if(d<=20&&e?.r.win)v++
    }
    venciveis=Math.min(venciveis,v)
  }
  const pct=l=>l.map(n=>Math.round(n/sum(l)*100));return {nome,patamar,ate14:pct(perto),ate24:pct(longe),venciveisAte20:venciveis}
})
if(process.env.JSON)console.log(JSON.stringify(r))
else{
  console.log('reino '+size+' x '+size+' · pontos de coleta '+r.pontos.join('/')+' ('+r.pontosPorMil+' por mil casas) · criaturas '+todas.length)
  for(const v of r.provincias)console.log(v.nome.padEnd(26),'casas',v.casas,'livres',v.livres,'pontos',v.pontos.join('/'),'('+v.pontosPorMil+'‰)','acamp.',v.acampamentos,'fortes',v.fortes,'criaturas',v.criaturas,'('+v.criaturasPorMil+'‰) nível médio',v.nivelMedio)
  console.log('capacidade',JSON.stringify(r.capacidade));console.log('dificuldade: fácil/adequada/desafiadora/perigosa/fora de alcance')
  for(const d of r.dificuldade)console.log(d.nome.padEnd(22),'patamar',d.patamar,'até 14 casas',d.ate14.join('/'),'· 14 a 24',d.ate24.join('/'),'· vencíveis até 20 casas:',d.venciveisAte20)
}
}

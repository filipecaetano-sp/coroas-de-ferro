'use strict'
const A=require('node:assert/strict'),economia=require('../economia.cjs')
const D=86400000,t=100*D,core={...require('../motor.cjs'),governors:w=>w.lista,rate:(b,k)=>b.taxas[k],upkeepPerHour:b=>b.consumo}
const recibo=(id,evento='cancelamento')=>({custo:{classe:'build',origem:id,evento,restituido:[1,0,0,0]}})
const cidade=()=>({human:true,r:[7200,100,0,0],stock:[0,0,0,0],pending:[0,0,0,0],jobs:[],levels:[5],taxas:[10,10,0,0],consumo:20,ledger:[recibo(1)]})
async function provar({n=10,mudar=()=>{},pico=3000,dias=6,origem='organica',inatividade=0}={}){
  const lista=Array.from({length:n},(_,i)=>{const b=cidade();mudar(b,i);return b})
  const contas=new Map(lista.map((_,i)=>['privado'+i,i]))
  const acessos=Array.from(contas.keys(),conta=>({conta,ultima:t-inatividade}))
  const linha=(dia,causa,v)=>({dia,causa,madeira:String(v*core.HOURU),comida:'0',pedra:'0',ferro:'0'})
  const registros=Array.from({length:dias},(_,i)=>linha(99-i,'@fonte/'+origem+'/@estoque/producao',i?1000:pico))
  registros.push(linha(100,'@fonte/organica/@estoque/producao',990000),linha(99,'@fonte/organica/@marcha/envio/caravana',100000))
  const antes=JSON.stringify(lista)
  const p=await economia(core,{lista,t},contas,async sql=>sql.includes('jogo.contas')?acessos:registros,'teste')
  A.equal(JSON.stringify(lista),antes)
  A.ok(!JSON.stringify(p).includes('privado'))
  return p.alertas
}
;(async()=>{
  A.deepEqual(await provar(),[])
  const mudar=(b,i)=>{
    if(i<6){b.r[0]++;b.r[1]=40}
    if(i===2)b.ledger.push(recibo(1,'recuperacao'),recibo(1))
  }
  const casos=await provar({mudar,pico:3001})
  A.deepEqual(casos.map(x=>x.tipo).sort(),['acumulo','duplicacao','emissao','escassez'])
  A.equal(casos.find(x=>x.tipo==='duplicacao').casos,1)
  A.equal(casos.find(x=>x.tipo==='escassez').casos,6)
  for(const origem of ['ia','ensaio','administracao','compensacao','legado'])
    A.deepEqual(await provar({origem,pico:50000}),[])
  A.deepEqual(await provar({dias:5,pico:3001}),[])
  A.deepEqual(await provar({pico:3001,mudar:b=>b.taxas[0]=100}),[])
  for(const extra of [{n:9},{inatividade:8*D},{n:0}])
    A.deepEqual(await provar({...extra,mudar:b=>{b.r=[100000,0,0,0]}}),[])
  A.deepEqual(await provar({mudar:(b,i)=>{
    b.r[1]=0
    if(i>=5)b.pending[1]=41
    if(i<5)b.r[0]++
    b.ledger.push(recibo(2),recibo(1,'pagamento'),{custo:{...recibo(1).custo,restituido:[0,0,0,0]}})
  }}),[])
  // Controle determinístico com transferências e sem violações de limite.
  // Variar amostra, estoque, produção e IDs sem usar o relógio externo.
  let seed=71
  const sorteio=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
  for(let i=0;i<1000;i++){
    const n=10+sorteio(21)
    A.deepEqual(await provar({n,pico:sorteio(3001),mudar:(b,j)=>{
      b.r[0]=sorteio(7201)
      b.r[1]=j<Math.floor(n/2)?sorteio(41):41+sorteio(1000)
      b.taxas[0]+=sorteio(3)
      b.ledger.push(recibo(2+sorteio(1000)))
    }}),[])
  }
  console.log('Alertas OK · quatro classes, igualdade, inatividade, cota, amostra e fontes separadas')
})().catch(e=>{console.error(e);process.exitCode=1})

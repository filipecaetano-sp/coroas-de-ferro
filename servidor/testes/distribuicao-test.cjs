'use strict'
const A=require('node:assert/strict'),economia=require('../economia.cjs')
const dia=86400000,t=100*dia
const core={...require('../motor.cjs'),governors:w=>w.lista,rate:()=>0,upkeepPerHour:()=>0}
const cidade=(n,nivel=2)=>({human:true,r:[n,0,0,0],pending:[0,0,0,0],boost:0,jobs:[],levels:[nivel]})
const calcular=(lista,acessos=[],memoria=new Map())=>economia(core,{lista,t},new Map([...lista.map((_,i)=>['segredo-'+i,i]),['duplicado',0]]),
  async sql=>sql.includes('jogo.contas')?acessos.map((ultima,i)=>({conta:'segredo-'+i,ultima})):[],'ensaio',memoria,t)
const perto=(a,b)=>A.ok(Math.abs(a-b)<1e-10,a+' != '+b)
;(async()=>{
  const r=await calcular(Array.from({length:100},(_,k)=>cidade(k+1)))
  const x=r.geral.series[0]
  A.equal(r.geral.n,100)
  A.equal(x.media,50.5)
  A.equal(x.mediana,50.5)
  A.equal(x.p90,90);A.equal(x.p99,99)
  perto(x.concentracao,955/5050)
  perto(x.gini,.33)
  for(const valores of [[],[0],[9],[9,9,9],[0,0,0,12],[1,5,7,20,30]]){
    const d=await calcular(valores.map(n=>cidade(n)))
    const soma=valores.reduce((a,b)=>a+b,0)
    const pares=valores.flatMap(a=>valores.map(b=>Math.abs(a-b))).reduce((a,b)=>a+b,0)
    perto(d.geral.series[0].gini,soma?pares/(2*valores.length*soma):0)
    A.equal(d.geral.series[1].gini,0)
  }
  const lista=[cidade(10),cidade(20),cidade(30,4),cidade(40),cidade(50),cidade(60),
    {...cidade(70),human:false,ia:{}},{...cidade(80),fora:true},cidade(90)]
  lista[2].r=[0,0,1,2]
  const d=await calcular(lista,[t-dia,t-7*dia,t-30*dia,t-30*dia-1,t+1,null,t,t,t-31*dia],
    new Map([['segredo-8',{ultima:t}]]))
  A.equal(d.geral.n,7)
  A.deepEqual(d.ativos.map(g=>g.n),[2,3,4])
  A.deepEqual(d.ativos.map(g=>g.riqueza.total),[100,120,150])
  A.equal(d.ativos[2].riqueza.media,37.5)
  A.equal(d.niveis.find(g=>g.nivel===4).riqueza.total,30)
  A.ok(!JSON.stringify(d).includes('segredo-'))
  console.log('Distribuição OK',x.media,x.gini,d.ativos.map(g=>g.n))
})().catch(e=>{console.error(e);process.exitCode=1})

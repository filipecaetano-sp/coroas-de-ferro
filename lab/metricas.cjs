// Métricas locais do reino a partir do banco do servidor (somente leitura; sem interface e sem nomes).
// Uso: node lab/metricas.cjs [banco.sqlite] [--anexar historico.jsonl]
'use strict'
const fs=require('node:fs'),path=require('node:path'),{DatabaseSync}=require('node:sqlite')
const core=Function(fs.readFileSync(path.join(__dirname,'..','core.js'),'utf8')+';return{fromEntities,governors,power,sum,militaryLedger,rate,upkeepPerHour,itemCount,itemCatalog}')()
const args=process.argv.slice(2),anexar=args.includes('--anexar')?args[args.indexOf('--anexar')+1]:null
const banco=args[0]&&!args[0].startsWith('--')?args[0]:process.env.REALM_DB||path.join(__dirname,'realm.sqlite')
if(!fs.existsSync(banco)){console.error('banco não encontrado: '+banco);process.exit(1)}
const db=new DatabaseSync(banco,{readOnly:true})
const w=core.fromEntities(db.prepare('SELECT * FROM entities').all().map(r=>({id:r.id,type:r.type,owner:r.owner,rev:r.rev,data:JSON.parse(r.body)})))
const G=core.governors(w),{sum}=core
const q=(a,p)=>{const s=a.slice().sort((x,y)=>x-y);return s.length?Math.round(s[Math.min(s.length-1,Math.floor(p*s.length))]):0}
const faixas=a=>({p10:q(a,.1),p50:q(a,.5),p90:q(a,.9),max:q(a,1),total:Math.round(sum(a))})
const gini=a=>{const s=a.slice().sort((x,y)=>x-y),t=sum(s);if(!t)return 0;let ac=0;for(let i=0;i<s.length;i++)ac+=(2*(i+1)-s.length-1)*s[i];return +(ac/(s.length*t)).toFixed(3)}
const grupo=lista=>{const jogadores=lista.map(i=>G[i]);if(!jogadores.length)return {n:0}
  const tropas=jogadores.map(b=>core.militaryLedger(b)),campo=k=>[0,1,2,3].map(u=>jogadores.reduce((n,_,j)=>n+(tropas[j][u][k]||0),0))
  return {n:jogadores.length,
    castelo:faixas(jogadores.map(b=>b.levels[0])),poder:faixas(jogadores.map(b=>core.power(b))),
    recursos:faixas(jogadores.map(b=>sum(b.r))),giniRecursos:gini(jogadores.map(b=>sum(b.r))),
    producaoPorHora:[0,1,2,3].map(k=>Math.round(jogadores.reduce((n,b)=>n+core.rate(b,k),0))),
    comidaConsumidaPorHora:Math.round(jogadores.reduce((n,b)=>n+core.upkeepPerHour(b),0)),
    tropas:{disponiveis:campo('home'),treinando:campo('queued'),fora:campo('away'),feridas:campo('hurt'),curando:campo('healing')},
    itensGuardados:jogadores.reduce((n,b)=>n+core.itemCatalog.reduce((m,d)=>m+core.itemCount(b,d.id),0),0),
    pecasEquipadas:jogadores.reduce((n,b)=>n+Object.values(b.gear?.worn||{}).filter(Boolean).length,0),
    acumulados:jogadores.reduce((o,b)=>{for(const [k,v] of Object.entries(b.stats||{}))o[k]=(o[k]||0)+v;return o},{}),
    territorios:jogadores.reduce((n,b)=>n+b.estates.lands.length,0)}}
const pessoas=G.map((b,i)=>i).filter(i=>i===0||G[i].human)
const linhas=sql=>db.prepare(sql).all()
const m={quando:new Date(w.t).toISOString(),
  jogadores:grupo(pessoas),rivaisIA:grupo(G.map((b,i)=>i).filter(i=>!pessoas.includes(i))),
  aliancas:Object.values(w.alliances?.list||{}).map(a=>({id:a.id,membros:G.filter(b=>b.region.clan===a.id).length,aberta:!!a.open})),
  capital:{temporada:w.cup.season??null,disputasEncerradas:w.imperialHistory.length,campeoesDistintos:new Set(w.imperialHistory.map(h=>h.winner).filter(n=>n>=0)).size},
  comandos:linhas('SELECT type,result,COUNT(*) n FROM oplog GROUP BY type,result ORDER BY n DESC'),
  // Saldo por motivo (positivo entra, negativo sai): produção, treino, cura, saque, comércio etc.
  fluxoPorMotivo:linhas('SELECT causa,SUM(m) madeira,SUM(c) comida,SUM(p) pedra,SUM(f) ferro FROM flows GROUP BY causa ORDER BY causa'),
}
if(anexar)fs.appendFileSync(anexar,JSON.stringify(m)+'\n');else console.log(JSON.stringify(m,null,1))

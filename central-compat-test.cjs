'use strict'
// A versão 0.83.0 do servidor ainda pode atender um cliente novo.
const assert=require('node:assert/strict'),vm=require('node:vm')
const src=require('node:fs').readFileSync('central-ui.js','utf8')
const exibir=vm.runInNewContext(src.slice(src.indexOf('function ceEconomia(d)'))+'\nceEconomia',{
  ce:{},goods:['Madeira','Comida','Pedra','Ferro'],ceNum:String,esc:String,ceTitulo:String,
  ceMiudos:JSON.stringify,ceAcao:String,ceMedidor:String
})
const geral={n:1,consumo:1,deficit:0,series:Array(4).fill({total:7,media:7,mediana:7,p90:7,p99:7,hora:1,concentracao:1})}
const d={versao:'0.83.0',geral,niveis:[{...geral,nivel:1}],fluxos:[]}
const antigo=exibir(d).flat().join(' ')
assert.match(antigo,/Estoques por castelo/)
assert.doesNotMatch(antigo,/orgânicos|Gini|Nenhum sinal|undefined|NaN/)
const riqueza={media:7,mediana:7,gini:0}
const novo=exibir({...d,alertas:[],limitesAlertas:{amostra:10,castelo:5},outrasOrigens:{},pesos:[1,1,6,12],ativos:[{n:1,dias:1,riqueza}]})
assert.match(novo.flat().join(' '),/Últimas 24 h/)
console.log('Central · servidor 0.83.0 e atual OK')

// Toda leitura de regra ou texto central (RULES.x.y, VIP.x.y, STORY.x…) nos arquivos do jogo precisa existir no motor montado.
// Pega renomeações que só quebrariam a tela quando alguém a abrisse (como o Livro do reinado na 0.64 e 0.65).
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const raiz=__dirname,core=fs.readFileSync(path.join(raiz,'core.js'),'utf8')
const nomes=['RULES','VIP','STORY','ECONOMY','PVP','COLETA','BALANCE','WORLD']
const O=Function(core+';return{'+nomes+'}')(),ruins=new Set();let lidas=0
const doJogo=f=>/\.(js|ts)$/.test(f)&&f!=='core.js'&&!/-test\.js$|\.d\.ts$/.test(f)
for(const f of fs.readdirSync(raiz).filter(doJogo)){
  for(const m of fs.readFileSync(path.join(raiz,f),'utf8').matchAll(new RegExp('\\b('+nomes.join('|')+')((?:\\.[a-zA-Z_]\\w*)+)','g'))){
    let v=O[m[1]];lidas++
    for(const k of m[2].slice(1).split('.'))v=v===undefined||v===null?undefined:v[k]
    if(v===undefined)ruins.add(f+': '+m[0])
  }
}
assert.deepEqual([...ruins],[],'leituras sem dono');assert.ok(lidas>200,'poucas leituras: '+lidas)
console.log('referências às regras OK ·',lidas,'leituras')

// Teste de inventário. Não cria mundos nem executa comandos.
const fs=require('node:fs'),assert=require('node:assert/strict')
const ler=f=>fs.readFileSync(f,'utf8')
const ts=f=>ler(f+'.ts')
const tabela=ler('docs/economia/MATRIZ.md')
const capturas=(s,re)=>[...s.matchAll(re)].map(m=>m[1])
const casos=s=>capturas(s,/\bcase\s+['"]([\w]+)['"]/g)
const trechos=(arq,inicio,fim)=>ts(arq).split(inicio)[1].split(fim)[0]
const op=(arq,inicio,fim='\n}')=>capturas(trechos(arq,'function '+inicio+'(',fim),/\bop\s*===\s*['"](\w+)['"]/g)
const variantes={
  admin:casos(ts('admin')),
  centralIA:capturas(ler('servidor/central.cjs').match(/const ACOES_IA = \[(.*?)\]/)[1],/'(\w+)'/g),
  allyCouncil:casos(trechos('alliances','function ordemCasa(','\n}')).filter(x=>x!=='ajudar'),
  allyAid:['ajudar'],
  march:[...new Set(capturas(trechos('domain',"case 'march':","case 'skip':"),/\baction\s*===\s*['"](\w+)['"]/g))],
  useItem:casos(trechos('inventory','function applyItem(','\n}')),
  post:op('inventory','postOrder'),vip:op('inventory','vipOrder'),
  loja:op('loja','lojaOrder'),story:op('story','storyOrder'),
  perfil:op('perfil','perfilOrder'),caca:op('cacadas','cacaOrder')
}
const permitidos=[...require('./servidor/comandos.cjs').permitidos].sort()
assert.deepEqual(casos(trechos('domain','function act(','\n}')).sort(),permitidos)
const entradas=[...permitidos,'admin','centralIA'].flatMap(id=>{
  if(!variantes[id])return [id]
  assert.ok(variantes[id].length,id)
  return [...new Set(variantes[id])].map(x=>id+'.'+x)
}).sort()
const automaticas='agenda fila serraria fazenda producao sustento tributo caravana jazida reserva coleta disputa cidade campo sitio desafio retorno vigor cobranca cacada chefe expiracao reuniao parceiro capital coroa forja vip correio pacote estorno atividade conquista concessao divida baixas honra nova ingresso saida rival migracao reparo descarte'.split(' ').map(x=>'auto.'+x).sort()
function conferir(md){
  const linhas=md.split('\n').filter(s=>s.startsWith('| ')&&!s.startsWith('| Entrada '))
  const chaves=[]
  for(const linha of linhas){
    const campos=linha.split('|').slice(1,-1).map(x=>x.trim())
    assert.ok(campos.length===8&&campos.every(Boolean),linha)
    const [arquivo,fn]=campos[7].split('#')
    assert.ok(/^[-\w]+\.ts$/.test(arquivo)&&/^\w+$/.test(fn),campos[7])
    assert.ok(ler(arquivo).includes('function '+fn+'('),campos[7])
    chaves.push(...campos[0].split(' '))
  }
  assert.equal(new Set(chaves).size,chaves.length)
  assert.deepEqual(chaves.filter(x=>!x.startsWith('auto.')).sort(),entradas)
  assert.deepEqual(chaves.filter(x=>x.startsWith('auto.')).sort(),automaticas)
  return [linhas.length,chaves.length-entradas.length]
}
console.log('Matriz · linhas e automáticas',conferir(tabela),'ordens',permitidos.length,'entradas com variantes',entradas.length)
for(const mutacao of [tabela.replace('auto.serraria','auto.outra'),tabela.replace('auto.fazenda','auto.outra'),tabela.replace('auto.retorno','auto.outro'),tabela.replace('build tech','tech'),tabela.replace(' | R | ',' | | '),tabela.replace('domain.ts#act','domain.ts#inexistente'),tabela.replace('post.ler ','post.ler post.ler ')])assert.throws(()=>conferir(mutacao))

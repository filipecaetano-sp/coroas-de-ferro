// Catálogo das construções: cada tipo em cada nível tem arte, medida e nome; as faixas cobrem de 1 a 40 sem buraco.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const sources=vm.runInNewContext(fs.readFileSync('out/textures.js','utf8')+'\nsources')
const ctx=vm.createContext({console,textures:new Map(Object.entries(sources))}),sprites=fs.readFileSync('sprites.js','utf8')
vm.runInContext(fs.readFileSync('core.js','utf8')+fs.readFileSync('arquitetura-geom.js','utf8')+fs.readFileSync('catalogo-arte.js','utf8')+fs.readFileSync('castelo-arte.js','utf8')+sprites.slice(sprites.indexOf('const beaconNames'),sprites.indexOf('// Contextual assets.'))+
 'let s=pioneerWorld(0);const workFraction=()=>0;'+sprites.slice(sprites.indexOf('const constructionKeys'),sprites.indexOf('const constructionLabels')),ctx)
const run=s=>vm.runInContext(s,ctx),json=s=>JSON.parse(run('JSON.stringify('+s+')'))
const catalogo=json('CATALOGO_ARTE'),nomes=json('names'),tipos=[...new Set(json('names.map((_,i)=>typeOf(i))'))],vistos=new Map()
assert.deepEqual(tipos.filter(t=>!catalogo[t]).sort((a,b)=>a-b),[0,12,13],'só castelo, muralha e farol ficam fora do catálogo')
for(const [t,c] of Object.entries(catalogo)){
 assert.ok(['producao','militar','civil','assistencia','comercio'].includes(c.categoria)&&c.ancora==='lote'&&c.lote===2,c.id)
 assert.equal(c.faixas.at(-1),40,c.id);assert.equal(c.nomes.length,c.faixas.length,c.id);assert.ok(c.faixas.every((f,k)=>!k||f>c.faixas[k-1]),c.id)
 let antes=0
 for(let l=1;l<=40;l++){
  const id=run('site('+t+','+l+')'),e=run('arteEstagio('+t+','+l+')')
  assert.ok(e===antes||e===antes+1,'faixa sem salto: '+c.id+' '+l);antes=e;assert.equal(id,c.arte+e)
  assert.ok(sources[id],id);const m=json('arteMedidas("'+id+'")')
  // Cabe no lote de 2×2 (128×80 px de base) com folga só para sombra, mastro e copa.
  assert.ok(m.largura>70&&m.largura<190&&m.altura>40&&m.altura<210&&m.x<-20&&m.x+m.largura>20&&m.densidade>=2,id+' '+JSON.stringify(m))
  assert.ok(run('architectureName('+t+','+l+')').length>3);assert.ok(run('architectureRange('+t+','+l+')').includes('–'))
 }
 assert.equal(antes,c.faixas.length)
 for(const id of [...c.faixas.map((_,k)=>c.arte+(k+1)),1,2,3].map(x=>typeof x==='number'?c.obra+x:x)){
  assert.ok(sources[id]&&json('arteMedidas("'+id+'")'),id);const h=crypto.createHash('sha1').update(sources[id]).digest('hex');assert.ok(!vistos.has(h),id+' repete '+vistos.get(h));vistos.set(h,id)
 }
}
for(const id of Object.values(json('ARTE_CANTEIRO')))assert.ok(sources[id]&&json('arteMedidas("'+id+'")'),id)
// Emissores de fumaça e fogo ficam dentro da própria peça.
for(const [id,pontos] of Object.entries(json('ARQ_VIDA'))){const m=json('arteMedidas("'+id+'")');assert.ok(m,id);for(const [tipo,x,y,e] of pontos)assert.ok('fcb'.includes(tipo)&&e>0&&x>m.x&&x<m.x+m.largura&&y>m.y-6&&y<m.y+m.altura,id+' '+tipo)}
for(let i=0;i<nomes.length;i++)for(const l of [1,8,20,40])if(tipos.includes(i)&&i===0)assert.ok(json('casteloCamadas('+l+').map(c=>c[0])').every(id=>sources[id]),'castelo '+l);else assert.ok(sources[run('site('+i+','+l+')')],nomes[i]+' '+l)
// As famílias antigas ficam no repositório, nunca no pacote.
assert.equal(Object.keys(sources).filter(id=>/^(era\d\d_|royal_|stage_)/.test(id)||/^imperial_(?!capital$)/.test(id)||/^(work|demo)_(?!castelo|muralha|torre_vigia)/.test(id)).length,0)
console.log(vistos.size+' artes do catálogo, '+Object.keys(catalogo).length+' tipos, faixas contínuas de 1 a 40, medidas e emissores conferidos.')

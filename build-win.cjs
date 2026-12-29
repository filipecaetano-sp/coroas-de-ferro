// Montagem sem bash nem ImageMagick (Windows). A ordem dos arquivos vem do build.sh, fonte única.
// Uso: node build-win.cjs [--pack] [--no-tests]
//   --filtrar-arte aplica arte-fora.cjs sobre o HTML versionado (ou ARTE_BASE).
//   --oficios   refaz apenas os quatro entrepostos sobre a arte do HTML versionado (ou ARTE_BASE).
//   --pack      regrava texturas e geografia a partir de assets/ (exige o `convert` do ImageMagick no PATH;
//               no Windows, C:\Windows\System32\convert.exe é outro programa).
//   sem --pack  aproveita out/ ou extrai texturas e geografia do Coroas-de-Ferro.html versionado.
const fs = require('node:fs'), path = require('node:path'), { execFileSync } = require('node:child_process')
process.chdir(__dirname)
const le = f => fs.readFileSync(f, 'utf8'), roda = f => { console.log('[build] ' + f); execFileSync(process.execPath, [f], { stdio: 'inherit' }) }
const HTML = 'Coroas-de-Ferro.html', TEX = 'out/textures.js', GEO = 'out/geography.js', SONS = 'sons-dados.js'
// Texturas e sons vão no primeiro script, que se retira da página: o texto deles não fica preso no documento.
const CORTE = '\ndocument.currentScript.remove();\n</script>\n<script>\n"use strict";\n'
const ordem = JSON.parse(le('build.sh').match(/for f in (\[[^\]]+\])/)[1].replaceAll("'", '"'))

const filtrarArte=process.argv.includes('--filtrar-arte')
roda('compile-core.cjs')
if (process.argv.includes('--pack')) for (const f of ['geography-plan.cjs', 'roads-plan.cjs', 'pack.cjs']) roda(f)
else if (filtrarArte || process.argv.includes('--oficios') || !fs.existsSync(TEX) || !fs.existsSync(GEO) || !fs.existsSync("out/animacoes.js")) {
  const base = (filtrarArte || process.argv.includes("--oficios")) && process.env.ARTE_BASE || HTML
  const h = require('./pacote.cjs').unir(le(base),path.dirname(path.resolve(base))), t = h.indexOf('const sources='), c = h.indexOf(CORTE, t), g = h.indexOf('const realmSetores=', c)
  const fim = h.indexOf('\nconst ANIMA_DADOS=', g)
  const fimAnim = h.indexOf('\n' + le('setores.js').slice(0,80), fim)
  if(fimAnim<=fim)throw Error('Metadados de animação ausentes. Use --pack.')
  if (t < 0 || c < 0 || g < 0 || fim < 0) throw Error('Não consegui extrair as texturas do HTML; use --pack.')
  fs.mkdirSync('out', { recursive: true })
  const som = h.indexOf('\n// Gerado por assets/sons/', t)
  fs.writeFileSync(TEX, h.slice(t, som > 0 && som < c ? som : c)); fs.writeFileSync(GEO, h.slice(g, fim)); fs.writeFileSync('out/animacoes.js',h.slice(fim+1,fimAnim))
  console.log('[build] texturas e geografia extraídas de ' + HTML + ' (arte alterada em assets/ exige --pack)')
}
if(process.argv.includes('--oficios'))execFileSync(process.execPath,['pack.cjs','--oficios'],{stdio:'inherit'})
if(filtrarArte){
  const fora=require('./arte-fora.cjs'), frames=JSON.parse(le(TEX).trim().slice('const sources='.length,-1))
  for(const id of Object.keys(frames))if(fora.test(id))delete frames[id]
  fs.writeFileSync(TEX,'const sources='+JSON.stringify(frames)+';')
}
// --loja preserva a codificação das texturas que não mudaram.
if(process.argv.includes('--loja')){
  const frames=JSON.parse(le(TEX).trim().slice('const sources='.length,-1))
  for(const nome of fs.readdirSync('assets/loja/frames').sort()){
    if(nome.endsWith('.webp'))frames[nome.slice(0,-5)]='data:image/webp;base64,'+fs.readFileSync('assets/loja/frames/'+nome,'base64')
  }
  fs.writeFileSync(TEX,'const sources='+JSON.stringify(frames)+';')
}
const html = le('index.html').replace('/*FONTES*/', () => le('fontes.css')).replace('/*MENUSTYLE*/', () => le('menu.css') + '\n' + le('social.css') + '\n' + le('movimento.css') + '\n' + le('predios.css') + '\n' + le('entrada.css') + '\n' + le('central.css') + '\n' + require('./cenarios.cjs')() + le('interface.css'))
  .replace('/*SPLASH*/', () => '#loading .ld-arte,.en-fundo{background-image:url(data:image/webp;base64,' + fs.readFileSync('assets/narrativa/splash.webp').toString('base64') + ')}.ld-marca .brasao,.en-marca .brasao{background-image:url(data:image/webp;base64,' + fs.readFileSync('assets/narrativa/logo.webp').toString('base64') + ')}')
  .replace('/*GAME*/', () => le(TEX) + '\n' + le(SONS) + CORTE + ordem.map(le).join('\n'))
require('./pacote.cjs').publicar(html)
console.log('[ok] out/' + HTML + ' sha256 ' + require('node:crypto').createHash('sha256').update(html).digest('hex'))
if (!process.argv.includes('--no-tests')) for (const t of ['lotes-test.js', 'economy-test.js', 'pioneer-test.js', 'war-test.js', 'frontier-test.js']) {
  console.log('[teste] ' + t); execFileSync(process.execPath, ['-'], { input: le('core.js') + '\n' + le(t), stdio: ['pipe', 'ignore', 'inherit'] })
}

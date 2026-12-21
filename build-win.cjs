// Cross-platform Node.js build & test runner (avoids bash/cat/python3 and
// prevents Windows NTFS convert.exe from conflicting with ImageMagick).
const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')

const root = __dirname
const packRequested = process.argv.includes('--pack')
const skipTests = process.argv.includes('--no-tests')
const bundleFiles = [
  'core.js',
  'out/textures.js',
  'out/geography.js',
  'sprites.js',
  'art.js',
  'realm-render.js',
  'ambience.js',
  'placement.js',
  'menu-ui.js',
  'ui.js',
  'operations-ui.js',
  'inventory-ui.js',
  'activities-ui.js',
  'admin-ui.js',
  'region.js',
  'frontier-ui.js',
]
const domainTests = [
  'test.js',
  'grid-test.js',
  'pioneer-test.js',
  'war-test.js',
  'frontier-test.js',
]

function runNodeScript(scriptPath, label) {
  console.log('[build] Executando ' + label + '...')
  execFileSync(process.execPath, [path.join(root, scriptPath)], {
    cwd: root,
    stdio: 'inherit',
  })
}

function extractGeneratedAssetsFromHtml() {
  const htmlPath = path.join(root, 'Coroas-de-Ferro.html')
  if (!fs.existsSync(htmlPath)) {
    throw new Error('Coroas-de-Ferro.html nao encontrado; execute com --pack (requer ImageMagick convert).')
  }
  const html = fs.readFileSync(htmlPath, 'utf8')
  const texMarker = 'const sources={'
  const geoMarker = 'const realmFeatures='
  const spritesMarker = '// Shared textures for the map, contextual actions, inventory and army.'

  const texStart = html.indexOf(texMarker)
  const geoStart = html.indexOf(geoMarker, texStart > -1 ? texStart : 0)
  const spritesStart = html.indexOf(spritesMarker, geoStart > -1 ? geoStart : 0)

  if (texStart < 0 || geoStart < 0 || spritesStart < 0) {
    throw new Error('Marcadores de extracao ausentes em Coroas-de-Ferro.html; execute com --pack.')
  }

  fs.mkdirSync(path.join(root, 'out'), { recursive: true })

  const texturesOut = path.join(root, 'out/textures.js')
  if (!fs.existsSync(texturesOut)) {
    const texChunk = html.slice(texStart, geoStart).trim()
    const matches = texChunk.match(/data:image\/webp;base64,/g) || []
    if (matches.length < 600) {
      throw new Error('Texturas extraidas incompletas (' + matches.length + ' < 600).')
    }
    fs.writeFileSync(texturesOut, texChunk + '\n')
    console.log('[build] out/textures.js extraido de Coroas-de-Ferro.html (' + matches.length + ' WebPs).')
  }

  const geoOut = path.join(root, 'out/geography.js')
  if (!fs.existsSync(geoOut)) {
    const geoChunk = html.slice(geoStart, spritesStart).trim()
    if (!geoChunk.includes('const realmRoads=') || !geoChunk.includes('const realmTileCode=')) {
      throw new Error('Bloco de geografia/estradas extraido esta incompleto.')
    }
    fs.writeFileSync(geoOut, geoChunk + '\n')
    console.log('[build] out/geography.js extraido de Coroas-de-Ferro.html.')
  }
}

function ensureGeneratedAssets() {
  const texturesOut = path.join(root, 'out/textures.js')
  const geoOut = path.join(root, 'out/geography.js')
  const htmlExists = fs.existsSync(path.join(root, 'Coroas-de-Ferro.html'))

  if (packRequested || (!htmlExists && (!fs.existsSync(texturesOut) || !fs.existsSync(geoOut)))) {
    runNodeScript('geography-plan.cjs', 'geography-plan.cjs')
    runNodeScript('roads-plan.cjs', 'roads-plan.cjs')
    runNodeScript('pack.cjs', 'pack.cjs')
    return
  }

  if (!fs.existsSync(texturesOut) || !fs.existsSync(geoOut)) {
    extractGeneratedAssetsFromHtml()
  } else {
    console.log('[build] Reaproveitando out/textures.js e out/geography.js existentes.')
  }
}

function buildHtmlBundle() {
  const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8')
  const menuCss = fs.readFileSync(path.join(root, 'menu.css'), 'utf8')
  const gameScript = '"use strict";\n' + bundleFiles
    .map((file) => fs.readFileSync(path.join(root, file), 'utf8'))
    .join('\n')

  if (!indexHtml.includes('/*MENUSTYLE*/') || !indexHtml.includes('/*GAME*/')) {
    throw new Error('index.html nao contem os marcadores /*MENUSTYLE*/ e /*GAME*/.')
  }

  // Use function replacer so '$' sequences inside JS strings are never interpreted.
  const output = indexHtml
    .replace('/*MENUSTYLE*/', () => menuCss)
    .replace('/*GAME*/', () => gameScript)

  const outPath = path.join(root, 'Coroas-de-Ferro.html')
  fs.writeFileSync(outPath, output, 'utf8')
  return outPath
}

function runDomainTests() {
  const coreCode = fs.readFileSync(path.join(root, 'core.js'), 'utf8')
  for (const testFile of domainTests) {
    const testPath = path.join(root, testFile)
    if (!fs.existsSync(testPath)) {
      console.log('[test] Pulando ' + testFile + ' (nao encontrado).')
      continue
    }
    console.log('[test] Executando ' + testFile + '...')
    const combined = coreCode + '\n' + fs.readFileSync(testPath, 'utf8')
    execFileSync(process.execPath, ['-'], {
      cwd: root,
      input: combined,
      stdio: ['pipe', 'inherit', 'inherit'],
    })
  }
}

function main() {
  runNodeScript('compile-core.cjs', 'compile-core.cjs')
  ensureGeneratedAssets()
  const htmlPath = buildHtmlBundle()
  if (!skipTests) runDomainTests()

  const corePath = path.join(root, 'core.js')
  const coreSize = fs.statSync(corePath).size
  const htmlSize = fs.statSync(htmlPath).size
  console.log('\n[ok] Build concluido com sucesso!')
  console.log('  core.js:              ' + corePath + ' (' + coreSize.toLocaleString('pt-BR') + ' bytes)')
  console.log('  Coroas-de-Ferro.html: ' + htmlPath + ' (' + htmlSize.toLocaleString('pt-BR') + ' bytes)')
}

main()

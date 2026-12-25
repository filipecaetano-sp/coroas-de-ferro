// PostToolUse: confere só o arquivo editado (sintaxe e regras que quebram o jogo). Rápido, sem testes.
// Saída 2 devolve o problema ao Claude. Também serve à mão: node .claude/hooks/pos-edicao.cjs arquivo...
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm')
const { spawnSync } = require('node:child_process')
process.removeAllListeners('warning') // aviso de recurso experimental do stripTypeScriptTypes
const { stripTypeScriptTypes } = require('node:module')

const RAIZ = process.env.CLAUDE_PROJECT_DIR || path.resolve(__dirname, '../..')
const ler = f => fs.readFileSync(path.join(RAIZ, f), 'utf8')
const lista = (arq, re) => JSON.parse(ler(arq).match(re)[1].replaceAll("'", '"'))
const motor = () => lista('compile-core.cjs', /files=(\[[^\]]+\])/).map(f => f + '.ts')
const telas = () => lista('build.sh', /for f in (\[[^\]]+\])/).filter(f => f !== 'core.js' && !f.startsWith('out/'))
const compilar = codigo => new vm.Script(stripTypeScriptTypes(codigo, { mode: 'transform' }))

function conferir(arquivo) {
  const abs = path.resolve(RAIZ, arquivo), rel = path.relative(RAIZ, abs).replaceAll('\\', '/')
  if (rel.startsWith('..') || rel.startsWith('legado/') || rel.startsWith('node_modules/') || !fs.existsSync(abs)) return []
  const ext = path.extname(rel), erros = []
  try {
    if (ext === '.json') JSON.parse(ler(rel).replace(/^\uFEFF/, ''))
    else if (ext === '.py') {
      const r = spawnSync('python', ['-I', '-c', "import ast,sys;ast.parse(open(sys.argv[1],'rb').read())", abs], { encoding: 'utf8' })
      if (r.status) erros.push(r.stderr.trim().split('\n').slice(-3).join(' '))
    } else if (['.js', '.cjs', '.mjs'].includes(ext)) {
      const r = spawnSync(process.execPath, ['--check', abs], { encoding: 'utf8' })
      if (r.status) erros.push(r.stderr.trim().split('\n').slice(0, 5).join('\n'))
      else if (telas().includes(rel)) {
        const arquivos = ['core.js', ...telas()]
        new vm.Script(arquivos.map(ler).join('\n')) // const, let ou class repetidos entre arquivos
        const donos = {}
        for (const f of arquivos) for (const m of ler(f).matchAll(/^(?:async )?function\s+([\w$]+)/gm)) (donos[m[1]] ||= []).push(f)
        for (const [nome, onde] of Object.entries(donos)) if (onde.length > 1) erros.push(`função global repetida: ${nome} (${onde.join(', ')})`)
      }
    } else if (ext === '.ts' && !rel.includes('/')) {
      const fontes = motor()
      if (!fontes.includes(rel)) return [`${rel} não está em compile-core.cjs (nem em build.sh): fica fora do jogo.`]
      const codigo = ler(rel)
      compilar(codigo)
      if (rel !== 'gateway.ts') codigo.split('\n').forEach((linha, i) => {
        const m = linha.replace(/\/\/.*$/, '').match(/Math\.random|Date\.now|\bwindow\.|\blocalStorage\b/)
        if (m) erros.push(`${rel}:${i + 1} usa ${m[0]}: o motor precisa ser determinístico (só gateway.ts acessa o ambiente).`)
      })
      compilar(fontes.map(ler).join('\n')) // nome global repetido entre arquivos
      const vistos = {}
      for (const f of fontes) for (const m of ler(f).matchAll(/^(?:export )?(?:async )?function\s+([\w$]+)\s*[(<]/gm)) (vistos[m[1]] ||= []).push(f)
      for (const [nome, onde] of Object.entries(vistos)) if (onde.length > 1 && new Set(onde).size > 1) erros.push(`função global repetida: ${nome} (${onde.join(', ')})`)
    }
  } catch (e) { erros.push(`${rel}: ${e.message}`) }
  return erros
}

const rodar = arquivos => {
  const erros = arquivos.flatMap(conferir)
  if (erros.length) { process.stderr.write(erros.slice(0, 8).join('\n') + '\n'); process.exit(2) }
}
if (process.argv.length > 2) rodar(process.argv.slice(2))
else {
  let entrada = ''
  process.stdin.on('data', d => (entrada += d)).on('end', () => {
    const f = JSON.parse(entrada || '{}').tool_input?.file_path
    if (f) rodar([f])
  })
}

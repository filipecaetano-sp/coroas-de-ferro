// Roda só os testes ligados ao que mudou desde o último commit. Funciona no Windows sem bash.
// Uso: node ferramentas/testes-relevantes.cjs [arquivo...]
//      --hook   modo do hook Stop: lê o JSON do stdin, fica em silêncio se passar e sai com 2 se falhar.
// Editou *.ts: regrava core.js antes (os testes leem o arquivo montado).
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), crypto = require('node:crypto')
const { spawnSync, execFileSync } = require('node:child_process')
const RAIZ = path.resolve(__dirname, '..')
process.chdir(RAIZ)

const HOOK = process.argv.includes('--hook')
if (HOOK) {
  let e = {}
  try { e = JSON.parse(fs.readFileSync(0, 'utf8')) } catch {}
  if (e.stop_hook_active) process.exit(0) // uma rodada por turno; não entra em laço
}

// Módulo do motor -> testes além de <módulo>-test.js. BASE roda em qualquer mudança de motor.
const BASE = ['invariants', 'lotes', 'economy', 'war', 'gameplay']
const EXTRAS = {
  vigor: ['cacadas'], cacadas: ['conselheiro', 'time', 'inventory', 'busca'], relevo: ['cacadas'],
  rules: ['tutorial', 'castelos-ia', 'territorio', 'balance', 'progression', 'requisitos', 'coleta', 'cacadas', 'vip', 'acampamentos'], catalog: ['units', 'unlock', 'vip', 'acampamentos'], economy: ['safra', 'bonus', 'balance', 'requisitos'], lotes: ['unlock', 'territorio'],
  war: ['acampamentos', 'military', 'march-stock', 'marchas-concorrencia', 'protection', 'spy', 'marcha'], alliances: ['alliance', 'ally', 'pact', 'conselho'],
  capital: ['capital-dominio', 'imperial'], inventory: ['vip', 'items', 'item-revision'], strategy: ['study', 'tree', 'academia'], academia: ['study', 'tree', 'bonus', 'balance'], modifiers: ['academia', 'bonus'],
  marcha: ['marchas-concorrencia', 'march-stock', 'spy', 'coleta'], busca: ['cacadas'], provincias: ['busca', 'cacadas'],
  military: ['units'], combat: ['military', 'units'], 'realm-ai': ['ai', 'rivals', 'world-sim'], owner: ['admin'],
  admin: ['admin-time'], agenda: ['correcoes66', 'economy', 'recovery'], structures: ['agenda', 'estruturas', 'building', 'demolition', 'torres', 'traps'], equipment: ['equipamento', 'maestria', 'correcoes66'],
  mapa: ['map'], relocation: ['teleporte'], domain: ['agenda', 'correcoes66', 'fluxo', 'time', 'fuzz'], recovery: ['recovery-fuzz'],
  'loja-catalogo': ['loja', 'inventory', 'perfil'], loja: ['inventory', 'perfil', 'recovery', 'recovery-fuzz', 'fuzz'],
  commands: ['audit', 'fuzz', 'assist'], perfil: ['story'], jornada: ['story', 'perfil'], story: ['tutorial', 'perfil', 'conselheiro', 'territorio'], ingresso: ['castelos-ia', 'tutorial'], 'castelos-ia': ['invariants', 'war', 'coleta'], coleta: ['march-stock', 'marchas-concorrencia', 'spy'], conselheiro: ['story'], gateway: ['recovery', 'recovery-fuzz'], frontier: ['realm'],
}
const SALVAMENTO = ['vigor', 'cacadas', 'agenda', 'catalog', 'economy', 'lotes', 'domain', 'recovery', 'gateway', 'structures', 'inventory', 'entities', 'story', 'perfil', 'war', 'academia', 'marcha', 'coleta', 'loja', 'loja-catalogo']

const args = process.argv.slice(2).filter(a => !a.startsWith('--'))
const alterados = (args.length ? args : execFileSync('git', ['status', '--porcelain', '-z', '--untracked-files=all'], { encoding: 'utf8' })
  .split('\0').filter(l => /^.. /.test(l)).map(l => l.slice(3))).map(f => f.replaceAll('\\', '/'))

const ler = f => fs.readFileSync(f, 'utf8')
const fontes = JSON.parse(ler('compile-core.cjs').match(/files=(\[[^\]]+\])/)[1].replaceAll("'", '"'))
const modulos = alterados.filter(f => f.endsWith('.ts')).map(f => f.slice(0, -3)).filter(m => fontes.includes(m))
const diretos = alterados.filter(f => /^[^/]+-test\.(js|cjs)$/.test(f) && fs.existsSync(f))
if (!modulos.length && !diretos.length) { if (!HOOK) console.log('Nada alterado no motor ou nos testes.'); process.exit(0) }

// Mesmo conteúdo que já passou não roda de novo.
const marca = path.join(os.tmpdir(), 'coroas-testes-' + crypto.createHash('sha1').update(RAIZ).digest('hex').slice(0, 8))
const assinatura = crypto.createHash('sha1')
for (const f of [...modulos.map(m => m + '.ts'), ...diretos].sort()) assinatura.update(f).update(ler(f))
const digest = assinatura.digest('hex')
if (!args.length && fs.existsSync(marca) && ler(marca) === digest) { if (!HOOK) console.log('Sem mudança desde a última rodada que passou.'); process.exit(0) }

const falhas = []
const node = (nome, argv, input) => {
  const r = spawnSync(process.execPath, argv, { input, encoding: 'utf8', timeout: 180000, maxBuffer: 64 << 20 })
  if (r.status !== 0) falhas.push(`${nome}: ${(r.stderr || r.stdout || r.error?.message || '').split('\n').filter(l => /Error|FALHA|assert/i.test(l))[0]?.slice(0, 200) || 'saída ' + r.status}`)
  return r
}

if (modulos.length && node('compile-core', ['compile-core.cjs']).status !== 0) finalizar(0)
const testesJs = new Set(diretos.filter(f => f.endsWith('.js')))
if (modulos.length) for (const n of [...BASE, ...modulos, ...modulos.flatMap(m => EXTRAS[m] || [])])
  if (fs.existsSync(n + '-test.js')) testesJs.add(n + '-test.js')

const core = ler('core.js')
for (const t of testesJs) node(t, ['-'], core + '\n' + ler(t))
for (const t of diretos.filter(f => f.endsWith('.cjs'))) node(t, [t])

let saves = 0
if (modulos.some(m => SALVAMENTO.includes(m))) { // o mesmo código de ferramentas/compat-saves.sh
  const roteiro = ler('ferramentas/compat-saves.sh').match(/<<'J'\r?\n([\s\S]*?)\r?\nJ\r?\n/)[1]
  for (const f of fs.readdirSync('ferramentas/fixtures').filter(f => /^save-.*\.json\.gz$/.test(f))) {
    process.env.SAVE = 'ferramentas/fixtures/' + f
    const r = spawnSync(process.execPath, ['-'], { input: core + '\n' + roteiro, encoding: 'utf8', timeout: 60000 })
    if (!/^ok/m.test(r.stdout || '')) falhas.push(`partida antiga ${f}: ${(r.stdout || r.stderr).trim().slice(0, 200)}`)
    saves++
  }
}
finalizar(testesJs.size + diretos.filter(f => f.endsWith('.cjs')).length, saves)

function finalizar(testes, saves = 0) {
  if (falhas.length) {
    process.stderr.write(`Testes relevantes falharam (${modulos.join(', ') || 'testes alterados'}):\n${falhas.slice(0, 8).join('\n')}\n`)
    process.exit(HOOK ? 2 : 1)
  }
  if (!args.length) fs.writeFileSync(marca, digest)
  if (!HOOK) console.log(`ok: ${testes} testes${saves ? ` e ${saves} partidas antigas` : ''} sem falha`)
  process.exit(0)
}

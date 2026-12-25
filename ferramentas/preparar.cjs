// Prepara um clone para desenvolvimento no Windows (também serve em Linux). Pode repetir sem efeito colateral.
// Uso: node ferramentas/preparar.cjs
const fs = require('node:fs'), path = require('node:path')
const { spawnSync } = require('node:child_process')
process.chdir(path.resolve(__dirname, '..'))

const roda = (cmd, shell = false) => {
  console.log('> ' + cmd)
  const r = shell ? spawnSync(cmd, { stdio: 'inherit', shell: true }) : spawnSync(cmd.split(' ')[0], cmd.split(' ').slice(1), { stdio: 'inherit' })
  if (r.status !== 0) { console.error('Falhou: ' + cmd); process.exit(1) }
}
const git = (...a) => spawnSync('git', a, { encoding: 'utf8', maxBuffer: 32 << 20 }).stdout || ''

const [maior, menor] = process.versions.node.split('.').map(Number)
if (maior < 22 || (maior === 22 && menor < 13)) { console.error('Precisa de Node 22.13 ou mais novo.'); process.exit(1) }
const py = spawnSync('python3', ['-c', '']).status === 0 ? 'python3' : 'python'

roda('npm install --no-package-lock --no-fund --no-audit', true) // npm é .cmd no Windows
roda(`${py} -m pip install -q -r requirements.txt`)
roda(`${py} -m playwright install chromium`)

// O repositório é LF; arquivos copiados em CRLF mudam a soma do HTML montado. Só muda o fim de linha.
let convertidos = 0
for (const linha of git('ls-files', '--eol', '-z').split('\0')) {
  const [info, arquivo] = linha.split('\t')
  if (!arquivo || !info.includes('w/crlf') || !info.includes('eol=lf') || !fs.existsSync(arquivo)) continue
  fs.writeFileSync(arquivo, fs.readFileSync(arquivo, 'latin1').replaceAll('\r\n', '\n'), 'latin1')
  git('add', '--renormalize', '--', arquivo)
  convertidos++
}
if (convertidos) console.log(`${convertidos} arquivos convertidos para LF`)

// Duas contas no Git Credential Manager fazem o seletor abrir a cada operação.
const chave = 'credential.https://github.com.username'
if (!git('config', '--get', chave).trim() && git('remote', 'get-url', 'origin').includes('filipecaetano-sp/'))
  git('config', '--local', chave, 'filipecaetano-sp')

if (!fs.existsSync('out/textures.js') || !fs.existsSync('out/geography.js')) roda('node build-win.cjs --no-tests')
console.log('Ambiente pronto. Testes: bash ferramentas/testar.sh tudo')

// PreToolUse: impede editar arquivo gerado, gravar chave e forçar push. Saída 2 bloqueia e explica.
const path = require('node:path')
const GERADOS = { 'core.js': 'node compile-core.cjs', 'Coroas-de-Ferro.html': 'node build-win.cjs', 'plano.ts': 'python assets/cidade/plano.py',
  'cidade-fx.js': 'os scripts de assets/cidade', 'arquitetura-geom.js': 'os scripts de assets/arquitetura',
  'cidade-copas.js': 'assets/cidade/luz.py', 'fontes.css': 'assets/fontes/preparar.py' }

let entrada = ''
process.stdin.on('data', d => (entrada += d)).on('end', () => {
  const { tool_name: ferramenta, tool_input: e = {} } = JSON.parse(entrada || '{}')
  const barra = motivo => { process.stderr.write(motivo + '\n'); process.exit(2) }

  if (e.file_path) {
    const raiz = process.env.CLAUDE_PROJECT_DIR || path.resolve(__dirname, '../..')
    const rel = path.relative(raiz, e.file_path).replaceAll('\\', '/')
    if (GERADOS[rel]) barra(`${rel} é gerado: edite o fonte e rode ${GERADOS[rel]}.`)
    if (rel.startsWith('out/')) barra('out/ é saída regenerável: edite o fonte e monte de novo.')
    if (/\.(p12|pfx|jks|keystore)$|Senha-Assinatura/i.test(rel)) barra('Chave ou senha de assinatura não é criada nem editada aqui.')
  }

  if ((ferramenta === 'Bash' || ferramenta === 'PowerShell') && e.command) {
    for (const trecho of e.command.split(/&&|\|\||[;|\n]/)) {
      const push = trecho.match(/^\s*(?:\w+=\S+\s+)*git\s+(?:-[cC]\s+\S+\s+)*push\b(.*)$/)
      if (push && /(^|\s)(--force(-with-lease|-if-includes)?(=\S*)?|--mirror|-[a-zA-Z]*f[a-zA-Z]*)(\s|$)|(^|\s)\+\S/.test(push[1]))
        barra('force push é proibido neste projeto. Integre os commits remotos e envie normalmente.')
    }
  }
})

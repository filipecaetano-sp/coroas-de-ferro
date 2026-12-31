#!/usr/bin/env bash
# Uso: bash ferramentas/testar.sh [motor|navegador|saves|servidor|online|tudo]   (exige core.js e Coroas-de-Ferro.html montados)
cd "$(dirname "$0")/.." || exit 1
L=$(mktemp -d); F=0; alvo=${1:-motor}
# No Windows, `python3` costuma ser o atalho da Microsoft Store, que existe mas não executa.
PY=python3; "$PY" -c '' >/dev/null 2>&1 || PY=python
# Os testes leem arquivos em UTF-8; sem isto o Python do Windows assume cp1252.
export PYTHONUTF8=1
# Clone limpo não tem out/ (ignorado pelo git): os testes de arte e interface precisam dele.
if [[ $alvo =~ ^(motor|tudo)$ && ( ! -f out/textures.js || ! -f out/geography.js ) ]]; then node build-win.cjs --no-tests >/dev/null || exit 1; fi
# Alguns testes regravam capturas versionadas; as que estavam limpas voltam ao que eram.
LIMPAS=(); for c in Construcoes-0.32.0.png Demolicoes-0.32.0.png DuasContas.png Mapa-Cache-025.png; do git diff --quiet -- "$c" 2>/dev/null && LIMPAS+=("$c"); done
trap '[ ${#LIMPAS[@]} -eq 0 ] || git checkout -q -- "${LIMPAS[@]}"' EXIT
corre(){ local n=$1 t=$2; shift 2; if timeout "$t" "$@" >"$L/$n.log" 2>&1; then OK=$((OK+1)); else F=1; echo "FALHA $n: $(grep -m1 -E 'Error|SAVE|FALHA' "$L/$n.log" | cut -c1-200) (log em $L/$n.log)"; fi; }
if [[ $alvo =~ ^(navegador|servidor|tudo)$ && -z ${CHROME:-} ]]; then
  CHROME=$("$PY" -c 'from playwright.sync_api import sync_playwright as s
with s() as p:print(p.chromium.executable_path)'); export CHROME
fi
if [[ $alvo =~ ^(motor|tudo)$ ]]; then
  OK=0; for t in *-test.cjs; do corre "$t" 180 node "$t"; done; echo "*-test.cjs: $OK sem falha"
  OK=0; for t in *-test.js; do corre "$t" 300 bash -c "set -o pipefail; cat core.js $t | node"; done; echo "*-test.js: $OK sem falha"
fi
if [[ $alvo =~ ^(navegador|tudo)$ ]]; then
  OK=0; for t in interface-test.py botoes-test.py evolucao-test.py e2e.py stale-test.py recovery-test.py diplomacy-ui-test.py "ui-audit.py 320x568,360x740" "ui-audit.py 393x851,412x860" "ui-audit.py 860x412,1366x768" assets-audit.py leak-test.py memoria-test.py cidade-test.py territorio-ui-test.py inicio-test.py polimento-test.py reino-test.py cacadas-ui-test.py mundo-vivo-test.py loja-ui-test.py camera-ui-test.py estrategia-ui-test.py percurso-test.py batedor-test.py cena-viva-test.py predios-test.py "chat-ui-test.py local" "chat-ui-test.py servidor"; do corre "${t// /-}" 500 "$PY" $t; done; echo "navegador: $OK sem falha"
fi
if [[ $alvo =~ ^(saves|tudo)$ ]]; then sh ferramentas/compat-saves.sh || F=1; fi
if [[ $alvo =~ ^(servidor|tudo)$ ]]; then
  OK=0; corre teste-contas 120 node lab/teste-contas.cjs; corre teste-servidor 300 node lab/teste-servidor.cjs; corre teste-loja 200 node lab/teste-loja.cjs
  for t in entrada-test loja-ui-test admin-test audit-api imperial-api multiplayer; do corre "$t" 300 "$PY" "lab/$t.py"; done; echo "servidor: $OK sem falha"
fi
if [[ $alvo =~ ^(online|tudo)$ ]]; then
  # Precisa de um PostgreSQL local de ensaio (TESTE_PG) e de `npm ci` em servidor/. docs/SERVIDOR_ONLINE.md
  PG=${TESTE_PG:-postgres://postgres@127.0.0.1:55432/postgres}
  if [ ! -d servidor/node_modules/pg ]; then echo "online: FORA (falta npm ci em servidor/)"; [ "$alvo" = tudo ] || F=1
  elif ! node -e "const c=new(require('./servidor/node_modules/pg').Client)({connectionString:process.argv[1],connectionTimeoutMillis:3000});c.connect().then(()=>c.end(),()=>process.exit(1))" "$PG"; then echo "online: FORA (sem PostgreSQL de ensaio em TESTE_PG)"; [ "$alvo" = tudo ] || F=1
  else
    OK=0; for t in banco online territorio auditoria convivencia castelos-ia alertas distribuicao contabilidade-lotes contabilidade-marchas contabilidade-itens contabilidade-custos contabilidade-origens contabilidade-saldos central central-telas central-cena telas operacao render; do corre "online-$t" 200 node "servidor/testes/$t-test.cjs"; done
    corre online-tutorial 400 "$PY" servidor/testes/tutorial-test.py
    if [ -n "${GOTRUE:-}" ]; then corre online-entrada 300 node servidor/testes/entrada-test.cjs; corre online-atualizacao 300 node servidor/testes/atualizacao-test.cjs; else echo "online: entrada pelo Supabase Auth não conferida (defina GOTRUE)"; fi
    echo "online: $OK sem falha"
  fi
fi
exit $F

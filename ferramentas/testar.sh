#!/usr/bin/env bash
# Uso: bash ferramentas/testar.sh [motor|navegador|saves|servidor|tudo]   (exige core.js e Coroas-de-Ferro.html montados)
cd "$(dirname "$0")/.." || exit 1
L=$(mktemp -d); F=0; alvo=${1:-motor}
corre(){ local n=$1 t=$2; shift 2; if timeout "$t" "$@" >"$L/$n.log" 2>&1; then OK=$((OK+1)); else F=1; echo "FALHA $n: $(grep -m1 -E 'Error|SAVE|FALHA' "$L/$n.log" | cut -c1-200) (log em $L/$n.log)"; fi; }
if [[ $alvo =~ ^(navegador|servidor|tudo)$ && -z ${CHROME:-} ]]; then
  CHROME=$(python3 -c 'from playwright.sync_api import sync_playwright as s
with s() as p:print(p.chromium.executable_path)'); export CHROME
fi
if [[ $alvo =~ ^(motor|tudo)$ ]]; then
  OK=0; for t in *-test.cjs; do corre "$t" 180 node "$t"; done; echo "*-test.cjs: $OK sem falha"
  OK=0; for t in *-test.js; do corre "$t" 300 bash -c "set -o pipefail; cat core.js $t | node"; done; echo "*-test.js: $OK sem falha"
fi
if [[ $alvo =~ ^(navegador|tudo)$ ]]; then
  OK=0; for t in e2e.py stale-test.py recovery-test.py diplomacy-ui-test.py ui-audit.py assets-audit.py leak-test.py memoria-test.py cidade-test.py; do corre "$t" 500 python3 "$t"; done; echo "navegador: $OK sem falha"
fi
if [[ $alvo =~ ^(saves|tudo)$ ]]; then sh ferramentas/compat-saves.sh || F=1; fi
if [[ $alvo =~ ^(servidor|tudo)$ ]]; then
  OK=0; corre teste-servidor 300 node lab/teste-servidor.cjs
  for t in admin-test audit-api imperial-api multiplayer; do corre "$t" 300 python3 "lab/$t.py"; done; echo "servidor: $OK sem falha"
fi
exit $F

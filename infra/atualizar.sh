#!/usr/bin/env bash
# Traz a versão nova da main, com cópia antes e volta automática se o reino não responder.
#   sudo bash /opt/coroas/jogo/infra/atualizar.sh
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "Rode com sudo."; exit 1; }
cd "${RAIZ:-/opt/coroas}/jogo"; export PATH="${RAIZ:-/opt/coroas}/node/bin:$PATH"
porta=$(sed -n 's/^PORTA=//p' /etc/coroas/servidor.env)
sadio() { for _ in $(seq 30); do curl -sf -m 5 -o /dev/null "http://127.0.0.1:${porta:-8180}/saude" && return 0; sleep 2; done; return 1; }
instala() { (cd servidor && npm ci --omit=dev --ignore-scripts --no-audit --no-fund --silent); install -m 644 infra/systemd/* /etc/systemd/system/; systemctl daemon-reload; }
antes=$(git rev-parse HEAD)
git fetch -q --depth 1 origin main; nova=$(git rev-parse FETCH_HEAD)
[ "$antes" != "$nova" ] || { echo "Já está na versão mais nova."; exit 0; }
systemctl start coroas-copia.service
volta() { trap - ERR; echo "A versão nova falhou. Voltando para a anterior." >&2; git checkout -q --detach "$antes"; instala; systemctl restart coroas; sadio && echo "Versão anterior no ar." >&2; exit 1; }
trap volta ERR
git checkout -q --detach "$nova"; instala
systemctl restart coroas; sadio
trap - ERR
echo "Atualizado de ${antes:0:7} para ${nova:0:7}."

#!/usr/bin/env bash
# Cópia diária. Se COPIA_URL existir (endereço de envio de um armazenamento, terminado em /), manda uma segunda via para fora da máquina.
set -euo pipefail
pasta=${COPIA_PASTA:-/var/lib/coroas/copias}
"${NODE:-/opt/coroas/node/bin/node}" servidor/copia.cjs gravar "$pasta" "${COPIA_DIAS:-14}"
ultima=$(find "$pasta" -maxdepth 1 -name 'coroas-*.jsonl.gz' | sort | tail -1)
if [ -n "${COPIA_URL:-}" ]; then
  # O endereço de envio é uma credencial: entra pela entrada padrão, para não aparecer na lista de processos nem no registro.
  printf 'url = "%s%s"\n' "$COPIA_URL" "$(basename "$ultima")" | curl -sSf --retry 3 --max-time 600 -T "$ultima" -K - -o /dev/null
  echo "Segunda via enviada."
fi

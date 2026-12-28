#!/usr/bin/env bash
# Build Command do Render: instala as duas dependências do servidor e tira da máquina o que ele não usa.
# A arte tem centenas de megabytes; sem ela a publicação é menor e o serviço acorda mais rápido.
set -euo pipefail
cd "$(dirname "$0")/.."
npm ci --prefix servidor --omit=dev --ignore-scripts --no-audit --no-fund
# Só dentro do Render, onde esta pasta é uma cópia descartável.
if [ "${RENDER:-}" = true ]; then
  rm -rf assets legado pacote docs lab android Coroas-de-Ferro.html ./*.png sons-dados.js
fi
node -e "require('./servidor/motor.cjs')"
echo "Servidor montado."

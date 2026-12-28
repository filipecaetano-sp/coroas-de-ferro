#!/usr/bin/env bash
# Diz o que está certo e o que falta. Uso: sudo bash /opt/coroas/jogo/infra/conferir.sh
set -euo pipefail
set -a; . /etc/coroas/servidor.env; set +a
cd /opt/coroas/jogo
setpriv --reuid=coroas --regid=coroas --clear-groups /opt/coroas/node/bin/node servidor/conferir.cjs

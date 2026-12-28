#!/usr/bin/env bash
# Uso: bash ferramentas/bienio.sh DIRETORIO [motor] [perfil ...]
set -euo pipefail
dest=${1:?Informe o diretório de saída}; motor=${2:-core.js}
shift; if (($#)); then shift; fi
mkdir -p "$dest"
rodar(){
  local perfil=ativo estilo=$1 loja=gratis
  case $1 in
    casual|ativo|intensivo) perfil=$1; estilo=normal;;
    pagante) loja=intensivo; estilo=normal;;
  esac
  cat "$motor" ferramentas/progressao.js | ANUAL=1 DIAS=730 JSON=1 PERFIL=$perfil ESTILO=$estilo LOJA=$loja SEMENTE=$2 node >"$dest/$1-$2.json"
}
export dest motor
export -f rodar
for s in ${SEMENTES:-1 23 71}; do
  for perfil in ${*:-ativo casual guerra pausa inativo intensivo pagante}; do echo "$perfil $s"; done
done | xargs -P "${PROCESSOS:-5}" -n 2 bash -eo pipefail -c 'rodar "$@"' _

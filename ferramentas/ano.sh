#!/bin/bash
set -eo pipefail
dest=${1:-/tmp/sim}
mkdir -p "$dest"
rodar(){
  cat core.js ferramentas/progressao.js | ANUAL=1 DIAS=365 JSON=1 PERFIL=$2 ESTILO=$3 LOJA=${4%semloja} node >"$dest/$1.json"
}
export dest
export -f rodar
xargs -P 6 -n 4 bash -c 'rodar "$@"' _ <<END
intensivo intensivo normal gratis
ativo ativo normal gratis
moderado ativo normal moderado
pagante ativo normal intensivo
casual casual normal gratis
gratuito casual semResgate gratis
vip ativo normal semloja
militar ativo militar gratis
economico ativo economico gratis
coleta ativo coleta gratis
retorno ativo retorno gratis
END

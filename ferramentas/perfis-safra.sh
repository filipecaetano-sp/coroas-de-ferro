#!/usr/bin/env bash
# Comparação com dias, motor, época e semente comuns.
set -euo pipefail
dest=${1:?Informe diretório}
mkdir -p "$dest"
for nome in casual moderado ativo intensivo economico guerra ocasional frequente atacado retorno; do
  perfil=ativo loja=gratis estilo=normal
  case $nome in
    casual|moderado|intensivo|ativo) perfil=$nome;;
    ocasional) loja=casual;;
    frequente) loja=intensivo;;
    *) estilo=$nome;;
  esac
  echo "$nome" >&2
  cat core.js ferramentas/progressao.js | ANUAL=1 DIAS=${DIAS:-90} SEMENTE=${SEMENTE:-71} JSON=1 PERFIL=$perfil ESTILO=$estilo LOJA=$loja node >"$dest/$nome.json"
done

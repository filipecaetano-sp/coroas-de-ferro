#!/usr/bin/env bash
# Um olhar por minuto. Três faltas seguidas de resposta religam o serviço; doença com resposta (banco fora do ar) só avisa.
# AVISO_URL, opcional: endereço que recebe um texto (por exemplo, um tópico do ntfy).
set -uo pipefail
dir=${VIGIA_PASTA:-/run/coroas-vigia}; servico=${SERVICO:-coroas}
faltas=$(cat "$dir/faltas" 2>/dev/null || echo 0); antes=$(cat "$dir/estado" 2>/dev/null || echo bom)
avisa() { echo "$1"; [ -z "${AVISO_URL:-}" ] || printf 'url = "%s"\n' "$AVISO_URL" | curl -sS --max-time 10 -d "Coroas de Ferro: $1" -K - -o /dev/null || true; }
codigo=$(curl -s -o /dev/null -m 8 -w '%{http_code}' "http://127.0.0.1:${PORTA:-8180}/saude" || true)
case "$codigo" in
  200) faltas=0; agora=bom ;;
  000) faltas=$((faltas + 1)); agora=$antes; [ "$faltas" -lt 3 ] || agora=calado ;;
  *) faltas=0; agora=doente ;;
esac
if [ "$agora" = calado ] && [ "$(systemctl show -p ExecMainStatus --value "$servico" 2>/dev/null)" = 75 ] && ! systemctl is-active -q "$servico"; then agora=substituido; fi
if [ "$agora" != "$antes" ]; then
  case "$agora" in
    bom) avisa "o reino voltou ao normal." ;;
    calado) avisa "o servidor parou de responder. Religando." ;;
    doente) avisa "o servidor responde, mas a gravação está atrasada. O banco de dados pode estar fora do ar." ;;
    substituido) avisa "outro servidor assumiu este reino. Este fica parado para não disputar a partida." ;;
  esac
fi
if [ "$agora" = calado ]; then systemctl restart "$servico"; faltas=0; fi
livre=$(df --output=pcent / | tail -1 | tr -dc 0-9)
if [ "${livre:-0}" -ge 90 ]; then [ -e "$dir/disco" ] || { avisa "o disco do servidor está ${livre}% cheio."; touch "$dir/disco"; }; else rm -f "$dir/disco"; fi
echo "$faltas" > "$dir/faltas"; echo "$agora" > "$dir/estado"

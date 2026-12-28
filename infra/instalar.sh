#!/usr/bin/env bash
# Instala o servidor do reino num Ubuntu 22.04 ou 24.04 (x64 ou ARM). Pode ser repetido: completa o que falta e não apaga nada.
#   sudo bash instalar.sh
# Só pacotes livres e serviços gratuitos. Guia passo a passo: docs/SERVIDOR_ONLINE.md
set -euo pipefail
NODE_VERSAO=v24.24.0
REPO=${REPO:-https://github.com/filipecaetano-sp/coroas-de-ferro.git}; RAMO=${RAMO:-main}
RAIZ=/opt/coroas; ENV=/etc/coroas/servidor.env
diz() { printf '\n== %s\n' "$1"; }
morre() { printf '\nPAROU: %s\n' "$1" >&2; exit 1; }
[ "$(id -u)" = 0 ] || morre "rode com sudo."
. /etc/os-release; [ "${ID:-}" = ubuntu ] || morre "este instalador é para Ubuntu."
case "$(uname -m)" in x86_64) ARQ=x64 ;; aarch64) ARQ=arm64 ;; *) morre "processador não previsto: $(uname -m)" ;; esac

diz "Pacotes"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq git curl ca-certificates xz-utils caddy unattended-upgrades iptables-persistent >/dev/null
systemctl enable -q --now unattended-upgrades

diz "Usuário e pastas"
id coroas >/dev/null 2>&1 || useradd --system --home-dir /var/lib/coroas --shell /usr/sbin/nologin coroas
install -d -m 755 "$RAIZ"; install -d -m 750 -o root -g coroas /etc/coroas; install -d -m 700 -o coroas -g coroas /var/lib/coroas /var/lib/coroas/copias

diz "Memória de reserva"
if [ "$(awk '/MemTotal/{print $2}' /proc/meminfo)" -lt 4000000 ] && ! swapon --show | grep -q .; then
  fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap -q /swapfile && swapon /swapfile && echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

diz "Node.js $NODE_VERSAO"
if [ "$("$RAIZ/node/bin/node" --version 2>/dev/null || true)" != "$NODE_VERSAO" ]; then
  T=$(mktemp -d); P=node-$NODE_VERSAO-linux-$ARQ.tar.xz
  curl -sSf --retry 3 -o "$T/$P" "https://nodejs.org/dist/$NODE_VERSAO/$P"
  curl -sSf --retry 3 -o "$T/somas" "https://nodejs.org/dist/$NODE_VERSAO/SHASUMS256.txt"
  (cd "$T" && grep " $P\$" somas | sha256sum -c --quiet -) || morre "o Node.js baixado não confere com a soma oficial."
  rm -rf "$RAIZ/node.novo"; mkdir "$RAIZ/node.novo"; tar -xJf "$T/$P" -C "$RAIZ/node.novo" --strip-components=1
  rm -rf "$RAIZ/node"; mv "$RAIZ/node.novo" "$RAIZ/node"; rm -rf "$T"
fi

diz "Código do servidor"
# Só o motor e o servidor: a arte do jogo não vem para esta máquina.
if [ ! -d "$RAIZ/jogo/.git" ]; then
  git clone -q --depth 1 --filter=blob:none --no-checkout --branch "$RAMO" "$REPO" "$RAIZ/jogo"
  git -C "$RAIZ/jogo" sparse-checkout set --no-cone '/core.js' '/servidor/' '/infra/' '/supabase/'
  git -C "$RAIZ/jogo" checkout -q "$RAMO"
fi
(cd "$RAIZ/jogo/servidor" && PATH="$RAIZ/node/bin:$PATH" npm ci --omit=dev --ignore-scripts --no-audit --no-fund --silent)

if [ ! -f "$ENV" ]; then
  diz "Dados do reino"
  echo "Endereço público do reino (exemplo: coroasdeferro.duckdns.org), sem https://"
  read -r -p "> " ENDERECO; ENDERECO=${ENDERECO#https://}; ENDERECO=${ENDERECO%%/*}
  [[ $ENDERECO =~ ^[a-z0-9-]+(\.[a-z0-9-]+)+$ ]] || morre "endereço inválido."
  echo "No painel do Supabase: botão Connect, Session pooler. Cole a linha inteira, com [YOUR-PASSWORD] como está."
  read -r -p "> " LINHA
  [[ $LINHA =~ ^postgres(ql)?://postgres\.([a-z0-9]{20})(:[^@]*)?@([a-z0-9.-]+\.pooler\.supabase\.com):5432/postgres ]] || morre "não reconheci a linha. Use a do Session pooler, porta 5432."
  REF=${BASH_REMATCH[2]}; HOSPEDEIRO=${BASH_REMATCH[4]}
  echo "Chave pública do Supabase (começa com sb_publishable_)"
  read -r -p "> " CHAVE; [[ $CHAVE =~ ^sb_publishable_[A-Za-z0-9_-]+$ ]] || morre "essa não é a chave pública. Nunca use aqui uma chave secreta."
  read -r -p "Reino oficial ou de teste? [teste] " AMB; AMB=${AMB:-teste}; [[ $AMB = teste || $AMB = oficial ]] || morre "responda teste ou oficial."
  mapfile -t S < <("$RAIZ/node/bin/node" "$RAIZ/jogo/servidor/senha.cjs")
  umask 077
  cat > "$ENV.novo" <<FIM
AMBIENTE=$AMB
SUPABASE_URL=https://$REF.supabase.co
SUPABASE_CHAVE_PUBLICA=$CHAVE
BANCO_URL=postgresql://coroas_servidor.$REF:${S[0]}@$HOSPEDEIRO:5432/postgres
BANCO_CA=/opt/coroas/jogo/infra/supabase-ca.crt
URL_PUBLICA=https://$ENDERECO
ENDERECO=$ENDERECO
VAGAS=60
PORTA=8180
FIM
  chown root:coroas "$ENV.novo"; chmod 640 "$ENV.novo"; mv "$ENV.novo" "$ENV"; umask 022
  echo
  echo "Copie a linha abaixo, cole no SQL Editor do Supabase e aperte Run. Ela não contém a senha, só o resumo dela:"
  echo; echo "${S[1]}"; echo
  read -r -p "Depois de ver Success no Supabase, aperte Enter aqui. " _
fi

diz "HTTPS"
ENDERECO=$(sed -n 's/^ENDERECO=//p' "$ENV")
install -m 644 "$RAIZ/jogo/infra/Caddyfile" /etc/caddy/Caddyfile
install -d /etc/systemd/system/caddy.service.d
# `admin off` no Caddyfile exige reiniciar em vez de recarregar.
printf '[Service]\nEnvironment=ENDERECO=%s\nRestart=always\nRestartSec=5\n' "$ENDERECO" > /etc/systemd/system/caddy.service.d/coroas.conf

diz "Portas 80 e 443"
# As imagens da Oracle vêm com uma regra que recusa tudo menos o SSH: a liberação precisa entrar antes dela.
for c in iptables ip6tables; do
  for porta in 80 443; do $c -C INPUT -p tcp --dport $porta -j ACCEPT 2>/dev/null || $c -I INPUT 1 -p tcp --dport $porta -j ACCEPT || true; done
done
netfilter-persistent save >/dev/null 2>&1 || true

diz "Serviços"
install -m 644 "$RAIZ"/jogo/infra/systemd/* /etc/systemd/system/
install -d /etc/systemd/journald.conf.d; printf '[Journal]\nSystemMaxUse=300M\nMaxRetentionSec=30day\n' > /etc/systemd/journald.conf.d/coroas.conf
systemctl restart systemd-journald; systemctl daemon-reload
systemctl enable -q caddy coroas coroas-copia.timer coroas-vigia.timer
systemctl restart coroas caddy; systemctl start coroas-copia.timer coroas-vigia.timer

diz "Conferência"
sleep 15
bash "$RAIZ/jogo/infra/conferir.sh" || morre "resolva os pontos acima e rode: sudo bash $RAIZ/jogo/infra/conferir.sh"
echo; echo "Reino no ar em https://$ENDERECO"

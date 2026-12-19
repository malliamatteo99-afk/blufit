#!/bin/sh
# Deploy di BluFit in produzione: backup → ricostruzione → riavvio → controllo.
# Lo lancia il runner GitHub sul Mac dopo una CI verde su main.
set -eu
cd "$(dirname "$0")/.."

export BLUFIT_DATA="${BLUFIT_DATA:-$HOME/BluFit-dati}"
PROD="./ops/prod.sh"
COMMIT="$(git rev-parse --short HEAD)"
PREDEPLOY="$BLUFIT_DATA/backups/predeploy"

# Docker SENZA Portachiavi: il runner gira in background e macOS non gli
# permette di aprirlo. Le nostre immagini sono pubbliche: le credenziali non servono.
#  1) configurazione Docker senza gestore di credenziali
#  2) PATH "pulito" con solo il comando docker: se Docker trova
#     docker-credential-osxkeychain nel PATH, lo usa da solo (e apre il Portachiavi)
export DOCKER_CONFIG="${DOCKER_CONFIG:-$HOME/.docker-runner}"
export DOCKER_HOST="${DOCKER_HOST:-unix://$HOME/.docker/run/docker.sock}"
mkdir -p "$DOCKER_CONFIG/bin"
if [ ! -f "$DOCKER_CONFIG/config.json" ]; then
  printf '%s\n' '{ "cliPluginsExtraDirs": ["/Applications/Docker.app/Contents/Resources/cli-plugins"] }' \
    > "$DOCKER_CONFIG/config.json"
fi
ln -sf "$(command -v docker)" "$DOCKER_CONFIG/bin/docker"
export PATH="$DOCKER_CONFIG/bin:/usr/bin:/bin:/usr/sbin:/sbin"

echo "== Deploy del commit $COMMIT"

echo "== 1. Backup di sicurezza prima del deploy"
mkdir -p "$PREDEPLOY"
if $PROD ps --status running --services | grep -qx db; then
  FILE="$PREDEPLOY/blufit-$(date -u +%Y-%m-%dT%H%MZ)-$COMMIT.dump"
  $PROD exec -T db sh -c 'pg_dump -Fc -U "$POSTGRES_USER" "$POSTGRES_DB"' > "$FILE"
  echo "   creato $FILE"
else
  echo "   database non acceso: nessun backup (primo avvio?)"
fi
# Tengo solo gli ultimi 10 backup di pre-deploy
ls -1t "$PREDEPLOY"/*.dump 2>/dev/null | tail -n +11 | while read -r OLD; do rm -f "$OLD"; done

echo "== 2. Ricostruzione e riavvio"
$PROD up -d --build --remove-orphans

echo "== 3. Controllo salute"
i=0
while [ "$i" -lt 30 ]; do
  if curl -fsS http://127.0.0.1:8090/api/health > /dev/null 2>&1; then
    echo "   BluFit è online ✔"
    docker image prune -f > /dev/null # elimino le immagini vecchie rimaste senza nome
    exit 0
  fi
  i=$((i + 1))
  sleep 
done

echo "   ✘ Il backend non risponde dopo il deploy" >&2
$PROD ps -a
$PROD logs --tail 80 backend migrate
exit 1
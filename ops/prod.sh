#!/bin/sh
# Scorciatoia per lo stack di PRODUZIONE. Esempi:
#   ./ops/prod.sh up -d --build      avvia / aggiorna
#   ./ops/prod.sh ps                 stato
#   ./ops/prod.sh logs -f backend    log del backend
# MAI "down -v": cancellerebbe i dati veri.
cd "$(dirname "$0")/.." || exit 1
exec docker compose -f docker-compose.prod.yml --env-file .env.prod "$@"
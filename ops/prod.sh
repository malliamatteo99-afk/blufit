#!/bin/sh
# Scorciatoia per lo stack di PRODUZIONE. Esempi:
#   ./ops/prod.sh ps                 stato
#   ./ops/prod.sh logs -f backend    log del backend
# Gli aggiornamenti li fa il deploy automatico (ops/deploy.sh): evita "up --build"
# da qui, perché useresti il codice della tua cartella di lavoro, anche quello non committato.
# I dati che NON stanno su Git (password e backup) sono in $BLUFIT_DATA (default ~/BluFit-dati).
# MAI "down -v": cancellerebbe i dati veri.
cd "$(dirname "$0")/.." || exit 1
export BLUFIT_DATA="${BLUFIT_DATA:-$HOME/BluFit-dati}"
exec docker compose -f docker-compose.prod.yml --env-file "$BLUFIT_DATA/.env.prod" "$@"
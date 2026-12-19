#!/bin/sh
# Backup giornaliero del database di produzione (formato "custom": compresso,
# si ripristina con pg_restore). Connessione da PGHOST/PGUSER/PGPASSWORD/PGDATABASE.
set -eu

INTERVAL="${BACKUP_INTERVAL_SECONDS:-86400}"
KEEP_DAYS="${BACKUP_KEEP_DAYS:-30}"
mkdir -p /backups

while true; do
  FILE="/backups/blufit-$(date -u +%Y-%m-%dT%H%MZ).dump"
  if pg_dump -Fc -f "$FILE.tmp"; then
    mv "$FILE.tmp" "$FILE"
    echo "[backup] creato $FILE"
  else
    rm -f "$FILE.tmp"
    echo "[backup] ERRORE durante il dump" >&2
  fi

  # Elimina i backup più vecchi di KEEP_DAYS giorni
  find /backups -name 'blufit-*.dump' -mtime +"$KEEP_DAYS" -delete
  sleep "$INTERVAL"
done
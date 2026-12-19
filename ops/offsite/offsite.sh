#!/bin/sh
# Backup SETTIMANALE cifrato (AES-256) nella cartella che Google Drive sincronizza.
# Per decifrare:  gpg --decrypt blufit-AAAA-MM-GG.dump.gpg > blufit.dump
set -eu
set -o pipefail

: "${OFFSITE_PASSPHRASE:?Manca OFFSITE_PASSPHRASE in .env.prod}"
EVERY_DAYS="${OFFSITE_EVERY_DAYS:-7}"
KEEP_DAYS="${OFFSITE_KEEP_DAYS:-90}"
mkdir -p /offsite

while true; do
  # C'è già un backup più recente di EVERY_DAYS giorni? Allora non serve farne un altro
  RECENT=$(find /offsite -name 'blufit-*.dump.gpg' -mtime -"$EVERY_DAYS" | head -n 1)

  if [ -z "$RECENT" ]; then
    FILE="/offsite/blufit-$(date -u +%Y-%m-%d).dump.gpg"
    if pg_dump -Fc | gpg --batch --yes --pinentry-mode loopback \
        --passphrase "$OFFSITE_PASSPHRASE" --symmetric --cipher-algo AES256 \
        -o "$FILE.tmp"; then
      mv "$FILE.tmp" "$FILE"
      echo "[offsite] creato $FILE"
    else
      rm -f "$FILE.tmp"
      echo "[offsite] ERRORE durante il backup" >&2
    fi
  fi

  find /offsite -name 'blufit-*.dump.gpg' -mtime +"$KEEP_DAYS" -delete
  sleep 21600 # ricontrolla ogni 6 ore
done
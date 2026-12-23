# Backup giornaliero: lo script è DENTRO l'immagine, così non dipende
# dai file della cartella del runner (che GitHub svuota a ogni job)
FROM postgres:16-alpine
COPY backup.sh /backup.sh
ENTRYPOINT ["/bin/sh", "/backup.sh"]
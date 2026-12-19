# Postgres (per pg_dump) + GnuPG (per cifrare)
FROM postgres:16-alpine
RUN apk add --no-cache gnupg
COPY offsite.sh /offsite.sh
ENTRYPOINT ["/bin/sh", "/offsite.sh"]
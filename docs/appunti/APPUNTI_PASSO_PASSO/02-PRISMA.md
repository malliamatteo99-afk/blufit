# **INTRODUZIONE A PRISMA**

Un ORM non è il database, ma è un traduttore tra le tabelle del database e gli oggetti del codice. Invece di scrivere.

SELECT * FROM "Corsa" WHERE distanza > 10000 ORDER BY data DESC;

scriverò in TypeScript:

await db.corsa.findMany({where: { distanza: { gt: 10000}}, orderBy: { data: "desc"}});

Il vantaggio grosso: Prisma conosce la struttura delle tabelle, quindi VS Code suggerisce i nomi dei campi e TypeScript ti segnala se ne scrivi uno sbagliato.

Le migrazioni invece non salvano i dati, ma la struttura, cioè quali tabelle e quali colonne esistono. Sono la cronologia dei lavori del database:
- 001: crea la tabella corsa;
- 002: aggiungi la colonna frequenzaMedia;
- 003: crea la tabella scarpa.
Servono a ricostruire lo stesso identico database ovunque.

# **Installare PRISMA**

Dentro backend/

npm install -D prisma@6
npm install @prisma/client@6
npx prisma init --datasource-provider postgresql

prisma init crea due cose:
- prisma/schema.prisma: lo schema, cioè la descrizione delle tabelle;
- backend/.env: con una riga DATABASE_URL = "..." di esempio. Sostituiscila con l'indirizzo, usando la password vera del .env principale. Il nuovo backend/.env è già protetto dalla regola .env del .gitignore, per lo stesso motivo di node_modules/. 

Inoltre:
- prisma è lo strumento a riga di comando: crea le migrazioni, genera il codice, apre Prisma Studio. Lo uso io, mentre sviluppo -> devDependencies
- @prisma/client è la libreria che il server usa per leggere e scrivere i dati mentre gira, anche in produzione -> dependencies
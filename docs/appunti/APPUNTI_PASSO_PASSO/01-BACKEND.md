Rispondo a tre domande prima:
- A cosa serve il backend? Serve a collegare il database e il frontend per tre motivi: sicurezza (il backend tiene la password per sè e decide cosa ogni utente può fare, dopo il login), regole e calcoli (il backend controlla i dati prima di salvarli) e Postgres resta nascosto (il database non è mai esposto)
- I metodi HTTP? 
    - Create (crea) POST /api/corse - Salvo la corsa di stamattina
    - Read (leggi) GET /api/corse - Elenco di tutte le corse
    - Update (modifica) PATCH /api/corse/42 - Correggo la distanza della corsa 42
    - Delete (cancella) DELETE /api/corse/42 - Elimino la corsa 42
- dependencies e devDependecies? TypeScript serve solo a trasformare il codice in JavaScript prima dell'avvio. Il server in produzione esegue il JavaScript già pronto, quindi TypeScript lì non serve più. Express invece serve mentre il server gira. Nel container di produzione installeremo solo le dependencies, così l'immagine resta più leggera.

# **GLI SCRIPT DEL package.json**

Tramite i comandi npm init -y creo il package.json di base.

Prima creo la cartella e un package.json di partenza. Gli script sono scorciatoie: scrivi npm run dev e npm esegue un comando più lungo. Ce ne servono 4. Questi sono gli sturmenti che userai:
- tsx watch <file>: esegue un TypeScript direttamente e lo riavvia a ogni salvataggio. E' quello che usi mentre programmi
- tsc: il compilatore di TypeScript, che trasforma i .ts in .js dentro la cartella dist/. Con tsx --noEmit controlla solo che i tipi siano corretti, senza creare file;
- node <file>: esegue un file JavaScript, cioè la versione compilata.

Il punto d'ingresso del serve sarà src/index.ts, e la versione compilata finirà in dist/index.js.

Per quanto riguarda gli script basta chiedersi: quale strumento uso e su quale file? In particolare:
- lo script **dev** risponde alla domanda "Voglio eseguire il TypeScript direttamente, con riavivo a ogni salvataggio. Strumento? File?" con la risposta "tsx watch sul punto d'ingresso, src/index.ts"
- lo script **build** risponde alla domanda "Voglio trasformare i .ts in .js" con la risposta "tsc. Dove mettere i file lo diremo nel tsconfig.json, il prossimo file."
- lo script **start** risponde alla domanda "voglio eseguire la versione già compilata" e quindi la risposta sarà "node su dist/index.js"
- lo script **typecheck** risponde alla domanda "voglio solo controllare i tipi, senza creare file" e quindi la risposta sarà "tsc con l'opzione che non emette file, --noEmit.

# **Installo le dipendenze**

Per installare le dipendenze dentro al backend faccio:
- npm install express
- npm install -D typescript tsx @types/node @types/express

dove -D mi permette di salvarle in devDependencies, express è il framework per creare il server e gli endpoint, typescript + tsx gli strumenti degli script di prima e @types/...

A questo punto si creeranno il package-lock.json e la cartella node_modules (che non viene inserita su github, perché messa nel .gitignore)

# **tsconfig.json**

E' il file che dice a TypeScript come compilare. Ha molte opzioni e va creato in backend/tsconfig.json. Ha questa struttura normalmente:

{
  "compilerOptions": {
    "target": "ES2023", la versione id JavaScript da produrre. 
    "module": "NodeNext", comportati come Node
    "moduleResolution": "NodeNext",
    "rootDir": "____", Cartella dove stanno i file .ts
    "outDir": "____", dove tsc scrive i file .js compilati
    "strict": ____, attiva tutti i controlli più severe di TypeScript (true o false)
    "types": ["____"], quali pacchetti @types caricare "di sistema" (per esempio node)
    "esModuleInterop": true, compatibilità con librerie più vecchie, e niente controllo dei file di tipi di node_modules 
    "skipLibCheck": true vedi sotto
  },
  "include": ["____/**/*.ts"] quali file compilare, tutti i .ts dentro la cartella
}

Le parti con la linea vanno compilate.

# **Il primo codice vero: src/index.ts**

Crea backend/src/index.ts. Deve fare 5 cose, nell'ordine:
- Importare Express
- Creare l'app chiamando express() e salvandola in una costante app
- Decidere la porta: leggila dalla variabile d'ambiente PORT (in Node si legge con process.env.port) e, se manca, una 3100. Attenzione: le variabili d'ambiente arrivano sempre come testo, ma la porta è un numero
- Creare l'endpoint GET /api/health che risponde con un JSON tipo {"status": "ok"}
- Avviare il server in ascolto su quella porta, stampando nel Terminale un messaggio con l'indirizzo

Gli strumenti di Express che servono sono:

app.get("/percorso", (req, res) => { ... })   definisce un endpoint GET
res.json({ ... })                      risponde con un JSON
app.listen(porta, () => { ... })       avvia il server; la funzione parte quando è pronto

Per scrivere un file index.ts dobbiamo fare in questo modo:

import express from "express"; // la forma è import NOME from "PACCHETTO" e ricorda un po' Python
const app = express(); // le variabili in JavaScript si dichiarano con una parola chiave const (costante) e let (variabile che potrà cambiare valore)
const PORT = Number(process.env.PORT ?? 3100); dove process.env.PORT legge la variabile d'ambiente. Se non esiste, vale undefined, l'equivalente di None in Python. ?? vuol dire "se quello a sinistra manca, usa quello a destra". Number(...) converte il testo in numero
app.get("/api/healt", (req, res) => {
    res.json({status: "ok"});
}); // il percorso è l'indirizzo dell'endpoint ("/api/health") e res.json(...) va dentro la funzione, tra le graffe. E' la risposta a quella richiesta. 
app.listen(PORT, () => {
    console.log(`BluFit API in ascolto su http://localhost:${PORT}`);
}) // serve per avviare il server. Dove console.log è il print di JavaScript, mentre le backstick `permettono di inserire variabili nel testo ${...} come le f-string in Python

Per avviarlo devo fare npm run dev
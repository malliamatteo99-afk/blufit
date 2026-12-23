# BluFit — Roadmap

App personale per corsa, palestra, corpo, nutrizione e alcol, con coach AI locale.
Stesso stack di Conto Chiaro 2.0, codice scritto da zero.

## Stack

| Livello | Tecnologia | Perché |
|---|---|---|
| Frontend | React 19 + TypeScript + Vite, React Router, TanStack Query, Recharts, lucide-react | Lo conosci già; PWA installabile su Mac e iPhone |
| Backend | Node 24 (TypeScript nativo, `node --watch`) + Express 5, Prisma 6 (`prisma-client-js`), Zod, argon2 | API tipizzata, validazione, login sicuro; niente tsx (si bloccava sul Mac) |
| Database | PostgreSQL 16 in Docker | Dati in casa tua, backup con pg_dump |
| AI | Servizio Python (FastAPI + LangChain + ChromaDB) con Ollama sul Mac | Schede e piani di corsa generati in locale |
| Ingresso | Caddy (prod) / proxy di Vite (dev) | Stessa origin, niente CORS |
| Rete | Tailscale (HTTPS) | iPhone fuori casa senza aprire porte |
| CI/CD | GitHub Actions | Ogni push: tipi, test, build Docker |

## Porte (per non scontrarsi con Conto Chiaro)

| Cosa | Conto Chiaro | BluFit |
|---|---|---|
| Postgres dev (sul Mac) | 5434 | **5435** |
| Backend dev | 3000 | **3100** |
| Vite dev | 5173 | **5180** |
| App prod (Caddy) | 8080 | **8090** |
| Servizio AI | 8000 (interno) | **8100** (interno) |

## Topbar (menu a tendina, niente sidebar)

Home (Dashboard, Calendario) · Corsa · Palestra · Corpo · Nutrizione · Coach AI (+ profilo)
Su iPhone: barra di 6 icone in basso + sottovoci come pillole in cima alla sezione.

> Progetto in `~/Developer/blufit` (fuori da iCloud: la Scrivania sincronizzata bloccava Node).
> Dati di produzione fuori da Git in `~/BluFit-dati`: `.env.prod`, `backups/daily`, `backups/offsite` (sincronizzata con Google Drive), `backups/predeploy`.

## Regole per l'offline (decise al passo 0.5)
L'app deve funzionare anche senza rete (es. palestra senza campo). Per tutte le registrazioni future:
1. **ID generati dal telefono** (UUID con `crypto.randomUUID()`): un record esiste subito, anche offline.
2. **Coda delle modifiche** ("outbox") in IndexedDB: ogni creazione/modifica/eliminazione viene messa in coda e inviata quando torna la rete.
3. **Endpoint idempotenti**: `PUT /api/<risorsa>/:id` crea o aggiorna; ripetere lo stesso invio non duplica nulla.
4. **Copia locale dei dati** in IndexedDB per vederli offline.
5. **Conflitti**: vince l'ultima modifica (`updatedAt`); per ora c'è un solo utente.
6. **Eliminazioni "morbide"** (`deletedAt`), così anche le cancellazioni si sincronizzano.
Il motore di sincronizzazione si costruisce in Fase 1 con le corse (prima risorsa vera).

## Fasi

### Fase 0 — Fondamenta
- 0.1 Repo, struttura cartelle, Postgres in Docker ✅
- 0.2 Backend: Express + TypeScript + Prisma, endpoint /api/health ✅
- 0.3 Frontend: Vite + React, tema blu, topbar con tendine (computer) + barra in basso e pillole (iPhone), routing ✅
- 0.4 Login (utente singolo, account creati solo da script/inviti), sessioni con cookie (30 giorni, rinnovo automatico), profilo fisico al primo accesso ✅
- 0.5 PWA: manifest, icone, service worker, installazione (iPhone dopo HTTPS, 0.7), apertura offline ✅
- 0.6 CI su GitHub Actions ✅
- 0.7a Produzione: docker-compose.prod.yml, Caddy, Tailscale (HTTPS porta 8443), backup giornalieri + offsite cifrato su Google Drive ✅
- 0.7b Deploy automatico: runner GitHub sul Mac, a CI verde su main → backup + ricostruzione + riavvio ✅ (runner `imac-casa`, Docker senza Portachiavi)

### Fase A — Coach avatar (base ora, cresce con ogni sezione)
- A.1 Avatar illustrato personalizzabile (pelle, capelli, barba, maglia, pantaloncini, scarpe, accessori) + nome del coach + Home con fumetto di benvenuto ✅
- A.2 Chat con il coach (Ollama sul Mac, risposte in streaming) + guida all'app (ti porta alla pagina giusta) ✅ (qwen3:8b, storico salvato, pulsante in ogni pagina)
- A.3 Briefing del giorno con i dati veri (piano, ieri, consiglio) — cresce con Corsa/Palestra/Corpo
- Azioni da chat aggiunte da ogni sezione: registra corsa/peso/alcol, crea schede e piani

### Fase 1 — Corsa (prima feature)
- 1.1 Inserimento manuale completo + elenco con totali + dettaglio (zona FC) + sincronizzazione offline (IndexedDB, coda, PUT idempotente) + "registra_corsa" dal coach  ← **siamo qui**
- 1.2 Import file GPX/TCX/FIT (Apple Watch via export, Strava) con mappa, split per km, grafici
- 1.3 Statistiche e record personali
- 1.4 Scarpe (km per paio, usura)
- Modello dati: corsa (data, tipo, distanza, durata, dislivello, FC media/max, cadenza, RPE, scarpe, note) + split per km
- Inserimento manuale e import GPX/FIT (dall'Apple Watch tramite export)
- Pagina corsa: mappa del percorso, grafici passo/FC/altimetria, split
- Statistiche: volume settimanale/mensile, passo medio, record personali (1k, 5k, 10k, mezza, maratona), stime gara
- Zone di frequenza cardiaca e di passo
- Scarpe: km percorsi e avviso usura

### Fase 2 — Piani di corsa (stile Runna)
- Obiettivo (distanza, data gara, tempo target), settimane, sedute pianificate
- Confronto pianificato vs eseguito, aderenza al piano

### Fase 3 — Palestra
- Catalogo esercizi con muscoli primari/secondari e attrezzatura (palestra / casa a corpo libero)
- Schede e sedute, log di serie × ripetizioni × kg, recuperi
- Pagina allenamento con **figura umana SVG** che colora i muscoli lavorati
- 1RM stimato, volume per gruppo muscolare, progressione

### Fase 4 — Corpo
- Peso, misure, % grasso, trend con media mobile

### Fase 5 — Nutrizione e alcol
- Pasti, calorie e macro, obiettivi giornalieri
- Bevande alcoliche: grammi di alcol, unità, stima tasso (Widmark), totali settimanali

### Fase 6 — Coach AI
- Ollama in locale + LangChain + ChromaDB (conoscenza su esercizi e metodologia)
- Genera schede (palestra/casa) e piani di corsa a partire dai tuoi dati

### Fase 7 — Dashboard
- Home con riepilogo settimana, carico di allenamento, obiettivi

## Metodo di lavoro
Per ogni passo: file da scrivere con spiegazione → comandi da lanciare → controllo che funzioni → commit.
Gli appunti di ogni passo stanno in `docs/appunti/NN-titolo.md` (il prontuario).

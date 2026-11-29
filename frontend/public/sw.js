// Service worker di BluFit: rende l'app apribile anche senza rete.
// Cambia VERSION quando modifichi QUESTO file, così il browser installa quello nuovo.
const VERSION = "v1";
const SHELL_CACHE = `blufit-shell-${VERSION}`;
const ASSET_CACHE = `blufit-assets-${VERSION}`;

// L'essenziale per aprire l'app, salvato subito all'installazione
const SHELL = [
  "/",
  "/manifest.webmanifest",
  "/icons/favicon.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting()),
  );
});

// Nuova versione attiva → cancello le cache delle versioni vecchie
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("blufit-") && key !== SHELL_CACHE && key !== ASSET_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

function saveCopy(cacheName, request, response) {
  if (!response.ok) return;
  const copy = response.clone();
  caches.open(cacheName).then((cache) => cache.put(request, copy));
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return; // i dati non passano da qui

  // Pagine (/, /corsa, /palestra…): prima la rete, offline la copia salvata
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          saveCopy(SHELL_CACHE, "/", response);
          return response;
        })
        .catch(() => caches.match("/")),
    );
    return;
  }

  // File della build (/assets/…): hanno l'hash nel nome e non cambiano mai → prima la cache
  if (url.pathname.startsWith("/assets/")) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ??
          fetch(request).then((response) => {
            saveCopy(ASSET_CACHE, request, response);
            return response;
          }),
      ),
    );
    return;
  }

  // Tutto il resto (icone, manifest): subito la copia, intanto aggiorno dalla rete
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          saveCopy(SHELL_CACHE, request, response);
          return response;
        })
        .catch(() => cached);
      return cached ?? network;
    }),
  );
});
// Service worker de Bomba : garde l'application en cache pour qu'elle s'ouvre sans connexion.
// Quand tu modifies un fichier de l'application, change le numéro de VERSION ci-dessous.
const VERSION = "bomba-v5";
const FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "icon.svg",
  "icon-192.png",
  "icon-512.png",
  "maskable-512.png",
  "apple-touch-icon.png"
];

self.addEventListener("install", (event) => {
  // Chaque fichier est ajouté séparément : s'il en manque un, les autres restent disponibles hors ligne.
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => Promise.all(FILES.map((f) => cache.add(f).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res && res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
          return res;
        })
        .catch(() => null);
      if (cached) { event.waitUntil(network); return cached; }
      return network.then((res) => res || caches.match("index.html"));
    })
  );
});

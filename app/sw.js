// ZEM 2.0 — service worker : l'application s'ouvre même sans réseau (les infos déjà vues
// restent là), et se met à jour d'elle-même au prochain passage en ligne.
const VERSION = 'zem-app-v35';
const CARTE = 'zem-carte-v1';   // la carte téléchargée : gardée d'une version à l'autre
const COQUILLE = ['./', './index.html', './css/app.css', './js/donnees.js', './js/etat.js', './js/illus.js', './js/ui.js', './js/ecrans.js', './js/localisation.js', './js/appel.js', './js/admin.js', './js/app.js',
  './manifest.webmanifest', './icones/zem-192.png', './icones/zem-512.png', './icones/logo-zem.png', '../logo.png', '../zem_bus.png',
  './illustrations/onb-1-partage.webp', './illustrations/onb-2-gare.webp', './illustrations/onb-3-part.webp', './illustrations/hors-ligne.webp',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'];

self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(COQUILLE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== VERSION && x !== CARTE).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });

// réseau d'abord (toujours la dernière version), la copie gardée si on est hors ligne
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  // images de la carte : la copie gardée d'abord (téléchargée une seule fois), le réseau sinon
  if (/tile\.openstreetmap\.org/.test(e.request.url)) {
    e.respondWith(caches.open(CARTE).then((c) => c.match(e.request.url).then((r) => r || fetch(e.request).then((n) => { if (n.ok) c.put(e.request.url, n.clone()); return n; }))));
    return;
  }
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok && (e.request.url.startsWith(self.location.origin) || /cdnjs|fonts\.g|tile\.openstreetmap/.test(e.request.url))) {
      const copie = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copie));
    }
    return r;
  }).catch(() => caches.match(e.request).then((r) => r || caches.match('./index.html'))));
});

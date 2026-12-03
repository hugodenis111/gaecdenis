// Seuls les fichiers publics de cette appli sont gardés ici.
const CACHE = 'ferme-denis-v46';
const FICHIERS = ['./', 'index.html', 'style.css', 'app.js', 'config.js',
  'd-feuille-180.png', 'd-feuille-192.png', 'd-feuille-512.png', 'qr-iphone.png', 'manifest.webmanifest',
  'leaflet-1.9.4.js', 'leaflet-1.9.4.css', 'supabase-2.118.0.min.js'];
const urls = new Set(FICHIERS.map((nom) => new URL(nom, self.registration.scope).href));

self.addEventListener('install', (e) => {
  const requetes = [...urls].map((url) => new Request(url, { cache: 'reload' }));
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(requetes)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((cles) => Promise.all(
    cles.filter((k) => /^ferme-denis-v\d+$/.test(k) && k !== CACHE).map((k) => caches.delete(k))
  )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !urls.has(e.request.url)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const reponse = await fetch(e.request, { cache: 'no-cache' });
      if (!reponse.ok) return (await cache.match(e.request)) || reponse;
      try { await cache.put(e.request, reponse.clone()); } catch { /* stockage plein */ }
      return reponse;
    } catch {
      return (await cache.match(e.request)) || Response.error();
    }
  })());
});

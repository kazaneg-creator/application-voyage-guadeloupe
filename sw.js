/* Service worker de « Gwada, carnet de route » : hors-ligne. Version calculée sur le contenu : d3fde9d2 */
const VERSION = 'gwada-p6dd841e1';
const TILES = 'gwada-tuiles';
const HD = 'gwada-cartes-hd';
const MAX_TILES = 2500;   // tuiles consultées gardées hors ligne (environ 40 Mo)
const CORE = ["./", "./fonts/fonts.css", "./fonts/inter-latin.woff2", "./fonts/outfit-latin.woff2", "./icons/apple-touch-icon.png", "./icons/favicon-48.png", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/maskable-512.png", "./icons/og-1024.jpg", "./img/10.jpg", "./img/101.jpg", "./img/102.jpg", "./img/103.jpg", "./img/104.jpg", "./img/105.jpg", "./img/106.jpg", "./img/107.jpg", "./img/108.jpg", "./img/11.jpg", "./img/110.jpg", "./img/110b.jpg", "./img/111.jpg", "./img/111b.jpg", "./img/112.jpg", "./img/112b.jpg", "./img/113.jpg", "./img/114.jpg", "./img/115.jpg", "./img/116.jpg", "./img/116b.jpg", "./img/117.jpg", "./img/117b.jpg", "./img/118.jpg", "./img/118b.jpg", "./img/119.jpg", "./img/119b.jpg", "./img/12.jpg", "./img/120.jpg", "./img/120b.jpg", "./img/121.jpg", "./img/121b.jpg", "./img/121c.jpg", "./img/122.jpg", "./img/123.jpg", "./img/124.jpg", "./img/125.jpg", "./img/126.jpg", "./img/127.jpg", "./img/128.jpg", "./img/129.jpg", "./img/129b.jpg", "./img/13.jpg", "./img/130.jpg", "./img/131.jpg", "./img/132.jpg", "./img/133.jpg", "./img/134.jpg", "./img/135.jpg", "./img/137.jpg", "./img/138.jpg", "./img/139.jpg", "./img/14.jpg", "./img/140.jpg", "./img/141.jpg", "./img/142.jpg", "./img/144.jpg", "./img/145.jpg", "./img/146.jpg", "./img/147.jpg", "./img/148.jpg", "./img/149.jpg", "./img/15.jpg", "./img/150.jpg", "./img/151.jpg", "./img/152.jpg", "./img/153.jpg", "./img/154.jpg", "./img/155.jpg", "./img/156.jpg", "./img/156b.jpg", "./img/156c.jpg", "./img/157.jpg", "./img/158.jpg", "./img/16.jpg", "./img/17.jpg", "./img/18.jpg", "./img/19.jpg", "./img/2.jpg", "./img/20.jpg", "./img/21.jpg", "./img/22.jpg", "./img/23.jpg", "./img/24.jpg", "./img/25.jpg", "./img/26.jpg", "./img/27.jpg", "./img/28.jpg", "./img/29.jpg", "./img/3.jpg", "./img/30.jpg", "./img/31.jpg", "./img/32.jpg", "./img/33.jpg", "./img/34.jpg", "./img/35.jpg", "./img/36.jpg", "./img/37.jpg", "./img/38.jpg", "./img/39.jpg", "./img/4.jpg", "./img/40.jpg", "./img/41.jpg", "./img/42.jpg", "./img/43.jpg", "./img/44.jpg", "./img/45.jpg", "./img/46.jpg", "./img/47.jpg", "./img/48.jpg", "./img/49.jpg", "./img/5.jpg", "./img/50.jpg", "./img/51.jpg", "./img/52.jpg", "./img/53.jpg", "./img/54.jpg", "./img/55.jpg", "./img/56.jpg", "./img/57.jpg", "./img/58.jpg", "./img/59.jpg", "./img/6.jpg", "./img/60.jpg", "./img/61.jpg", "./img/62.jpg", "./img/63.jpg", "./img/64.jpg", "./img/65.jpg", "./img/66.jpg", "./img/67.jpg", "./img/68.jpg", "./img/69.jpg", "./img/7.jpg", "./img/8.jpg", "./img/9.jpg", "./img/boussole/aquarelle.webp", "./img/boussole/gravure.webp", "./img/c/14_0.jpg", "./img/c/14_1.jpg", "./img/c/22_0.jpg", "./img/c/27_0.jpg", "./img/c/34_0.jpg", "./img/c/37_0.jpg", "./img/c/37_1.jpg", "./img/c/46_1.jpg", "./img/c/7_0.jpg", "./img/fond/aquarelle.webp", "./img/fond/photo.webp", "./img/h/101.jpg", "./img/h/102.jpg", "./img/h/104.jpg", "./img/h/108.jpg", "./img/h/125.jpg", "./img/h/134.jpg", "./img/h/139.jpg", "./img/h/145.jpg", "./img/h/146.jpg", "./img/h/26.jpg", "./img/h/37.jpg", "./img/h/46.jpg", "./img/h/7.jpg", "./img/h/des.jpg", "./img/logo/le-carnet-192.jpg", "./img/logo/le-carnet-marge-512.jpg", "./img/lx-aventure.jpg", "./img/m/149.webp", "./img/m/150.webp", "./img/m/151.webp", "./img/m/152.webp", "./img/m/153.webp", "./img/m/t/149.webp", "./img/m/t/150.webp", "./img/m/t/151.webp", "./img/m/t/152.webp", "./img/m/t/153.webp", "./img/main-photo.webp", "./img/pt_iguane.jpg", "./img/pt_phare.jpg", "./img/t/10.jpg", "./img/t/101.jpg", "./img/t/102.jpg", "./img/t/103.jpg", "./img/t/104.jpg", "./img/t/105.jpg", "./img/t/106.jpg", "./img/t/107.jpg", "./img/t/108.jpg", "./img/t/11.jpg", "./img/t/110.jpg", "./img/t/110b.jpg", "./img/t/111.jpg", "./img/t/111b.jpg", "./img/t/112.jpg", "./img/t/112b.jpg", "./img/t/113.jpg", "./img/t/114.jpg", "./img/t/115.jpg", "./img/t/116.jpg", "./img/t/116b.jpg", "./img/t/117.jpg", "./img/t/117b.jpg", "./img/t/118.jpg", "./img/t/118b.jpg", "./img/t/119.jpg", "./img/t/119b.jpg", "./img/t/12.jpg", "./img/t/120.jpg", "./img/t/120b.jpg", "./img/t/121.jpg", "./img/t/121b.jpg", "./img/t/121c.jpg", "./img/t/122.jpg", "./img/t/123.jpg", "./img/t/124.jpg", "./img/t/125.jpg", "./img/t/126.jpg", "./img/t/127.jpg", "./img/t/128.jpg", "./img/t/129.jpg", "./img/t/129b.jpg", "./img/t/13.jpg", "./img/t/130.jpg", "./img/t/131.jpg", "./img/t/132.jpg", "./img/t/133.jpg", "./img/t/134.jpg", "./img/t/135.jpg", "./img/t/137.jpg", "./img/t/138.jpg", "./img/t/139.jpg", "./img/t/14.jpg", "./img/t/140.jpg", "./img/t/141.jpg", "./img/t/142.jpg", "./img/t/144.jpg", "./img/t/145.jpg", "./img/t/146.jpg", "./img/t/147.jpg", "./img/t/148.jpg", "./img/t/149.jpg", "./img/t/15.jpg", "./img/t/150.jpg", "./img/t/151.jpg", "./img/t/152.jpg", "./img/t/153.jpg", "./img/t/154.jpg", "./img/t/155.jpg", "./img/t/156.jpg", "./img/t/156b.jpg", "./img/t/156c.jpg", "./img/t/157.jpg", "./img/t/158.jpg", "./img/t/16.jpg", "./img/t/17.jpg", "./img/t/18.jpg", "./img/t/19.jpg", "./img/t/2.jpg", "./img/t/20.jpg", "./img/t/21.jpg", "./img/t/22.jpg", "./img/t/23.jpg", "./img/t/24.jpg", "./img/t/25.jpg", "./img/t/26.jpg", "./img/t/27.jpg", "./img/t/28.jpg", "./img/t/29.jpg", "./img/t/3.jpg", "./img/t/30.jpg", "./img/t/31.jpg", "./img/t/32.jpg", "./img/t/33.jpg", "./img/t/34.jpg", "./img/t/35.jpg", "./img/t/36.jpg", "./img/t/37.jpg", "./img/t/38.jpg", "./img/t/39.jpg", "./img/t/4.jpg", "./img/t/40.jpg", "./img/t/41.jpg", "./img/t/42.jpg", "./img/t/43.jpg", "./img/t/44.jpg", "./img/t/45.jpg", "./img/t/46.jpg", "./img/t/47.jpg", "./img/t/48.jpg", "./img/t/49.jpg", "./img/t/5.jpg", "./img/t/50.jpg", "./img/t/51.jpg", "./img/t/52.jpg", "./img/t/53.jpg", "./img/t/54.jpg", "./img/t/55.jpg", "./img/t/56.jpg", "./img/t/57.jpg", "./img/t/58.jpg", "./img/t/59.jpg", "./img/t/6.jpg", "./img/t/60.jpg", "./img/t/61.jpg", "./img/t/62.jpg", "./img/t/63.jpg", "./img/t/64.jpg", "./img/t/65.jpg", "./img/t/66.jpg", "./img/t/67.jpg", "./img/t/68.jpg", "./img/t/69.jpg", "./img/t/7.jpg", "./img/t/8.jpg", "./img/t/9.jpg", "./img/t/pt_iguane.jpg", "./img/t/pt_phare.jpg", "./index.html", "./manifest.webmanifest", "./vendor/leaflet/leaflet.css", "./vendor/leaflet/leaflet.js"];

self.addEventListener('install', e => {
  // cache: 'reload' : prendre les fichiers sur le serveur, pas dans le cache HTTP du navigateur (sinon une ancienne page peut être gardée)
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== TILES && k !== HD).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
async function trim() {
  const c = await caches.open(TILES); const k = await c.keys();
  for (let i = 0; i < k.length - MAX_TILES; i++) await c.delete(k[i]);
}
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.pathname.includes('/img/fond/hd/')) {
    // tuiles HD des fonds IGN : gardées dès qu'elles ont été vues (cache qui survit aux mises à jour)
    e.respondWith(caches.open(HD).then(async c => {
      const hit = await c.match(req, { ignoreSearch: true }); if (hit) return hit;
      try { const res = await fetch(req); if (res.ok) c.put(req, res.clone()); return res; }
      catch (err) { return new Response('', { status: 504 }); }
    }));
    return;
  }
  if (url.pathname.includes('/img/x/')) {
    // photos HD : réseau seulement ; sans réseau, l'appli garde la taille moyenne
    e.respondWith(fetch(req).catch(() => new Response('', { status: 504 })));
    return;
  }
  if (url.hostname === 'tile.openstreetmap.org') {
    // tuiles : uniquement celles que l'utilisateur affiche (pas de téléchargement massif, règle OSM)
    e.respondWith(caches.open(TILES).then(async c => {
      const hit = await c.match(req); if (hit) return hit;
      try { const res = await fetch(req); if (res.ok) { c.put(req, res.clone()); trim(); } return res; }
      catch (err) { return new Response('', { status: 504 }); }
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate') {
    // page : d'abord le réseau (version la plus récente), sinon la copie hors ligne
    // au-delà de 4 s (réseau faible), on affiche la copie hors ligne
    e.respondWith((async () => {
      try {
        const res = await Promise.race([fetch(req, { cache: 'no-cache' }), new Promise((_, no) => setTimeout(no, 4000))]);
        if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put('./index.html', copy)); }
        return res;
      } catch (err) {
        return (await caches.match('./index.html', { ignoreSearch: true })) || (await caches.match('./')) || Response.error();
      }
    })());
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => req.mode === 'navigate' ? caches.match('./index.html') : new Response('', { status: 504 }))));
});

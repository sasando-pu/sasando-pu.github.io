/* SASANDO peluncur v4.75 – service worker.
   Menyimpan kerangka peluncur & halaman Lapangan (kamera, jelajah) agar bisa dipakai tanpa sinyal.
   Data SASANDO tidak disimpan di sini: data lapangan disimpan halaman Lapangan di HP (IndexedDB) setelah login.
   Ubin peta hanya yang pernah dilihat (maks. 1500), tidak diunduh massal. */
var C = 'sasando-peluncur-v720', CT = 'sasando-ubin-v1', MAKS_UBIN = 1500;
var A = ['./', './index.html', './logo-pu.svg', './config.js', './manifest.webmanifest', './manifest-lapangan.webmanifest', './privasi.html', './icon-192-v3.png', './icon-tab.svg', './icon-512-v3.png', './icon-maskable-512-v3.png', './apple-touch-icon-v3.png', './lapangan.html', './lapangan.js', './lapangan.css',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css', 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(C).then(function (c) { return Promise.all(A.map(function (u) { return c.add(u).catch(function () { }); })); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== C && x !== CT; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
function rapikanUbin() { caches.open(CT).then(function (c) { c.keys().then(function (k) { if (k.length > MAKS_UBIN) for (var i = 0; i < k.length - MAKS_UBIN; i++) c.delete(k[i]); }); }); }
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var u = new URL(e.request.url);
  if (/\.?tile\.openstreetmap\.org$/.test(u.hostname) || (u.hostname === 'server.arcgisonline.com' && /World_Imagery/.test(u.pathname))) {   /* ubin peta: dari simpanan dulu, lalu jaringan */
    e.respondWith(caches.open(CT).then(function (c) { return c.match(e.request).then(function (r) { if (r) return r;
      return fetch(e.request).then(function (n) { if (n.ok) { c.put(e.request, n.clone()); rapikanUbin(); } return n; }); }); }));
    return;
  }
  if (u.hostname === 'cdnjs.cloudflare.com') { e.respondWith(caches.match(e.request).then(function (r) { return r || fetch(e.request).then(function (n) { if (n.ok) { var k = n.clone(); caches.open(C).then(function (c) { c.put(e.request, k); }); } return n; }); })); return; }
  if (u.origin !== location.origin) return;
  if (/\/(lapangan\.(html|js|css)|config\.js|index\.html)$|\/$/.test(u.pathname)) {   /* v6.30: buka seketika dari simpanan, diperbarui di belakang */
    var baru = fetch(e.request, { cache: 'no-cache' }).then(function (r) { if (r && r.ok) { var k = r.clone(); return caches.open(C).then(function (c) { return c.put(e.request, k); }).then(function () { return r; }); } return r; });
    e.waitUntil(baru.catch(function () { }));
    e.respondWith(caches.open(C).then(function (c) { return c.match(e.request, { ignoreSearch: true }).then(function (r) { return r || baru; }); }));
    return;
  }
  e.respondWith(fetch(e.request).then(function (r) { if (r && r.ok) { var c2 = r.clone(); caches.open(C).then(function (c) { c.put(e.request, c2); }); } return r; })
    .catch(function () { return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || caches.match(/lapangan/.test(u.pathname) ? './lapangan.html' : './index.html'); }); }));
});

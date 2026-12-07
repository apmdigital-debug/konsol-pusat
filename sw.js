/* Service worker Konsol Pusat: berkas statis dari cache, panggilan ke server tidak pernah di-cache. */
var CACHE = 'konsol-pusat-1.0.0';
var ASET = ['./', './index.html', './manifest.json', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASET); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var u = new URL(req.url);
  if (u.origin !== location.origin) return; // jangan sentuh panggilan ke Google
  e.respondWith(fetch(req).then(function (r) {
    var c = r.clone(); caches.open(CACHE).then(function (x) { x.put(req, c); }); return r;
  }).catch(function () { return caches.match(req, { ignoreSearch: true }); }));
});

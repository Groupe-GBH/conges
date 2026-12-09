/* Service worker de l'appli « Congés GBH » (test) : garde les fichiers de l'appli sur le téléphone
   pour une ouverture immédiate, même sans réseau. Les appels au serveur (Apps Script) ne passent jamais par ce cache.
   Changer VERSION à chaque mise à jour des fichiers. */
var VERSION = 'conges-test-1';
var FICHIERS = ['./', './index.html', './app.js', './config.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FICHIERS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (L) {
    return Promise.all(L.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin) return;   // serveur Apps Script : toujours en direct
  // fichiers de l'appli : réponse immédiate depuis le téléphone, mise à jour en arrière-plan pour la fois suivante
  e.respondWith(caches.open(VERSION).then(function (c) {
    return c.match(r, {ignoreSearch: true}).then(function (enCache) {
      var reseau = fetch(r).then(function (rep) { if (rep && rep.ok) c.put(r, rep.clone()); return rep; }).catch(function () { return enCache; });
      return enCache || reseau;
    });
  }));
});

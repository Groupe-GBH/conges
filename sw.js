/* Service worker de « Mon espace GBH » : garde les fichiers de l'appli sur le téléphone
   pour une ouverture immédiate, même sans réseau. Les appels au serveur (Apps Script) ne passent jamais par ce cache.
   À chaque mise à jour : changer VERSION ici ET le numéro « ?v= » dans index.html (et APP_VERSION dans app.js).
   V3.2 : app.js et config.js sont demandés avec leur numéro de version (?v=…) et toujours redemandés à GitHub
   (cache: 'reload' / 'no-cache') : un ancien app.js ne peut plus être servi avec un index.html récent. */
var VERSION = 'espace-V3.24', V = '3.24';   // V3.24 : ua.js (aide en ukrainien)
//   // V3.15 : jsqr.js (lecture des QR codes sur iPhone) mis en cache à la première utilisation
var FICHIERS = ['./index.html', './app.js?v=' + V, './ua.js?v=' + V, './config.js?v=' + V, './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return c.addAll(FICHIERS.map(function (f) { return new Request(f, {cache: 'reload'}); }));   // copies fraîches, jamais celles du navigateur
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (L) {
    return Promise.all(L.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin) return;   // serveur Apps Script : toujours en direct
  var page = r.mode === 'navigate' || /\/(index\.html)?$/.test(u.pathname);
  var cle = page ? new URL('index.html', self.registration.scope).href : u.href;   // la page (avec ?k=… ou #k=…) = index.html
  // réponse immédiate depuis le téléphone, mise à jour en arrière-plan pour la fois suivante
  e.respondWith(caches.open(VERSION).then(function (c) {
    return c.match(cle).then(function (enCache) {
      var reseau = fetch(new Request(cle, {cache: 'no-cache', credentials: 'same-origin'}))
        .then(function (rep) { if (rep && rep.ok) c.put(cle, rep.clone()); return rep; }).catch(function () { return enCache; });
      return enCache || reseau;
    });
  }));
});

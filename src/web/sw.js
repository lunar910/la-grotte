/* La Grotte, version web : réseau d'abord, copie en cache en secours (marche sans réseau après une 1re visite).
   Changer CACHE à chaque version mise en ligne. */
var CACHE = "la-grotte-2.15-push-pull-4";
var FILES = ["./", "index.html", "style.css", "scenes.js", "app.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png",
  "fonts/Barlow-Regular.ttf", "fonts/Barlow-Medium.ttf", "fonts/Barlow-SemiBold.ttf", "fonts/Barlow-Bold.ttf",
  "fonts/BarlowCondensed-SemiBold.ttf", "fonts/BarlowCondensed-Bold.ttf"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf("la-grotte-") === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  var file = FILES.find(function (name) { return new URL(name, self.registration.scope).pathname === url.pathname; });
  if (!file) return;
  e.respondWith(caches.open(CACHE).then(function (cache) {
    function fallback() {
      return cache.match(file).then(function (r) { return r || Response.error(); });
    }
    return fetch(e.request).then(function (r) {
      if (!r.ok) return fallback();
      if (url.search || r.redirected) return r;
      return cache.put(file, r.clone()).catch(function () {}).then(function () { return r; });
    }, fallback);
  }));
});

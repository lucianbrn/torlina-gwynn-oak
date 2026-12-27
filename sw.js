/* GRAND THEFT DMV service worker — LOADTIME PASS 2026-12-26.
   Repeat-boot accelerator ONLY. It can never pin a player to a stale build:
   - index.html / navigations: NETWORK-FIRST. The live index is always what
     an online player gets; the cached copy is an offline fallback only.
   - /assets/*.js and *.json (code + data): stale-while-revalidate — served
     instantly from cache, refreshed in the background; skew is at most one
     load and self-heals on the next boot.
   - /assets/* media (textures, models, audio, images): cache-first with a
     background revalidate, so repeat boots fire ~zero asset requests.
   - Everything else (other paths, non-GET, cross-origin): untouched — the
     request goes to the network exactly as if no SW existed.
   Update flow: this file is served must-revalidate (vercel.json) and the
   browser checks it on every navigation; a changed sw.js installs, takes
   over (skipWaiting + clients.claim) and deletes older gtdmv-* caches.
   Bump SW_VERSION whenever the strategy changes. */
var SW_VERSION = 'v1';
var CACHE = 'gtdmv-' + SW_VERSION;

self.addEventListener('install', function (e) { self.skipWaiting(); });

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (ks) {
      return Promise.all(ks.filter(function (k) {
        return k.indexOf('gtdmv-') === 0 && k !== CACHE;
      }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

function put(cache, req, res) {
  if (res && res.status === 200) {
    var copy = res.clone();
    cache.put(req, copy).catch(function () {});
  }
  return res;
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;

  /* Navigations + the index: network-first, cache is offline fallback only. */
  if (req.mode === 'navigate' || url.pathname === '/' || url.pathname === '/index.html') {
    e.respondWith(
      fetch(req).then(function (res) {
        return caches.open(CACHE).then(function (c) { return put(c, '/index.html', res); });
      }).catch(function () {
        return caches.match('/index.html');
      })
    );
    return;
  }

  if (url.pathname.indexOf('/assets/') === 0) {
    var isCode = /\.js$/.test(url.pathname) || /\.json$/.test(url.pathname);
    e.respondWith(
      caches.open(CACHE).then(function (c) {
        return c.match(req).then(function (hit) {
          var net = fetch(req).then(function (res) { return put(c, req, res); })
                              .catch(function () { return hit; });
          if (hit) {
            /* media: cache-first (background refresh); code/data: SWR (same
               shape — instant cache response + background refresh). */
            e.waitUntil(net.catch(function () {}));
            return hit;
          }
          return net;
        });
      })
    );
    return;
  }
  /* All other paths: no respondWith — plain network, SW stays out of the way. */
});

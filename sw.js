/* Service worker: saves every page, logo and voice clip on the phone so the book works offline.
   When you change any file, change VERSION below so phones pick up the new copy. */
const VERSION = 'v8';
const CACHE = 'car-logo-book-' + VERSION;

importScripts('brands.js'); // defines globalThis.BRANDS

const STATIC = [
  './', 'index.html', 'styles.css', 'app.js', 'brands.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png', 'icons/favicon-32.png'
];
const MEDIA = [];
(self.BRANDS || []).forEach(function (b) {
  b.logos.forEach(function (l) { MEDIA.push(l); });
  (b.flags || []).forEach(function (c) { var f = 'assets/flags/' + c + '.svg'; if (MEDIA.indexOf(f) < 0) MEDIA.push(f); });
  if (b.audio) MEDIA.push(b.audio);
  if (b.audioIn) MEDIA.push(b.audioIn); // clips not recorded yet are skipped
});

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(STATIC.concat(MEDIA)); }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) { return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); })
      .then(function () { return self.clients.claim(); })
  );
});

/* iPhone Safari asks audio for byte ranges, so answer those from the saved copy. */
function rangeResponse(res, header) {
  return res.arrayBuffer().then(function (buf) {
    var size = buf.byteLength;
    var m = /bytes=(\d*)-(\d*)/.exec(header || '');
    var start = 0, end = size - 1;
    if (m) {
      if (m[1] === '' && m[2] !== '') { start = Math.max(0, size - parseInt(m[2], 10)); }
      else {
        start = m[1] === '' ? 0 : parseInt(m[1], 10);
        end = m[2] === '' ? size - 1 : Math.min(parseInt(m[2], 10), size - 1);
      }
    }
    if (start >= size || start > end) {
      return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } });
    }
    return new Response(buf.slice(start, end + 1), {
      status: 206,
      statusText: 'Partial Content',
      headers: {
        'Content-Type': res.headers.get('Content-Type') || 'audio/mpeg',
        'Content-Range': 'bytes ' + start + '-' + end + '/' + size,
        'Content-Length': String(end - start + 1)
      }
    });
  });
}

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.open(CACHE).then(function (cache) {
      return cache.match(req, { ignoreSearch: true }).then(function (hit) {
        var range = req.headers.get('range');
        if (range) {
          if (hit) return rangeResponse(hit, range);
          return fetch(req);
        }
        if (hit) return hit;
        return fetch(req).then(function (res) {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        }).catch(function () {
          if (req.mode === 'navigate') return cache.match('index.html');
          throw new Error('offline');
        });
      });
    })
  );
});

const CACHE = 'devtoolz-v2';
const OFFLINE_PAGE = '/offline.html';

const STATIC = [
  '/',
  '/offline.html',
  '/assets/css/app.css',
  '/assets/js/router.js',
  '/assets/js/audit.js',
  '/assets/js/dns.js',
  '/assets/js/mx.js',
  '/assets/js/whois.js',
  '/assets/js/browser.js',
  '/assets/js/ua.js',
  '/assets/js/ip.js',
  '/assets/js/caseconvert.js',
  '/assets/js/qr.js',
  '/assets/js/codeformat.js',
  '/assets/js/numgen.js',
  '/assets/js/colorgen.js',
  '/assets/js/hash.js',
  '/assets/js/jwt.js',
  '/assets/js/ssl.js',
  '/assets/js/secheaders.js',
  '/assets/js/base64.js',
  '/assets/js/urlencode.js',
  '/assets/js/jsonconvert.js',
  '/assets/js/csvconvert.js',
  '/assets/js/timestamp.js',
  '/assets/js/regex.js',
  '/assets/js/diffcheck.js',
  '/assets/js/cron.js',
  '/assets/js/lorem.js',
  '/assets/js/markdown.js',
  '/assets/js/gradient.js',
  '/assets/js/boxshadow.js',
  '/assets/js/ogpreview.js',
  '/assets/js/favicon.js',
  '/assets/js/httpinspect.js',
  '/assets/js/pagespeed.js',
  '/assets/js/readability.js',
  '/assets/js/wordcount.js',
  '/assets/js/downloader.js',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(STATIC))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k !== CACHE).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);

  // Skip non-GET and cross-origin requests
  if (e.request.method !== 'GET') return;
  if (url.origin !== location.origin) return;

  // API calls: network only, no offline fallback (they'll fail gracefully in-app)
  if (url.search.includes('action=')) return;

  // Navigation requests: network first, fall back to offline page
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request)
        .then(res => {
          // Cache successful navigations
          if (res.ok) {
            const clone = res.clone();
            caches.open(CACHE).then(c => c.put(e.request, clone));
          }
          return res;
        })
        .catch(() =>
          caches.match(e.request)
            .then(cached => cached || caches.match(OFFLINE_PAGE))
        )
    );
    return;
  }

  // Static assets: cache first, network fallback, update cache in background
  e.respondWith(
    caches.match(e.request).then(cached => {
      const networkFetch = fetch(e.request).then(res => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
        }
        return res;
      }).catch(() => cached);

      return cached || networkFetch;
    })
  );
});

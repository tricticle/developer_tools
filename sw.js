const CACHE = 'devtoolz-v9';
const STATIC = [
  '/',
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
  '/assets/js/cidr.js',
  '/assets/js/chmod.js',
  '/assets/js/htmlentities.js',
  '/assets/js/cssunits.js',
  '/assets/js/password.js',
  '/assets/js/robotstxt.js',
  '/assets/js/schema.js',
  '/assets/js/sitemapgen.js',
  '/assets/js/serppreview.js',
  '/assets/js/uuid.js',
  '/assets/js/jsonpath.js',
  '/assets/js/curlconvert.js',
  '/assets/js/httpref.js',
  '/assets/js/envdiff.js',
  '/assets/js/dockerconvert.js',
  '/assets/js/csp.js',
  '/assets/js/hmac.js',
  '/assets/js/pemdecode.js',
  '/assets/js/totp.js',
  '/assets/js/svgopt.js',
  '/assets/js/contrast.js',
  '/assets/js/borderradius.js',
  '/assets/js/imgcompress.js',
  '/assets/js/gstcalc.js',
  '/assets/js/margincalc.js',
  '/assets/js/emicalc.js',
  '/assets/js/compound.js',
  '/assets/js/breakeven.js',
  '/assets/js/salarycalc.js',
  '/assets/js/invoice.js',
  '/assets/js/billsplit.js',
  '/assets/js/freelancerate.js',
  '/assets/js/subscriptioncalc.js',
  '/assets/js/agecalc.js',
  '/assets/js/datediff.js',
  '/assets/js/timezone.js',
  '/assets/js/timesheet.js',
  '/assets/js/pomodoro.js',
  '/assets/js/workdays.js',
  '/assets/js/percentcalc.js',
  '/assets/js/unitconvert.js',
  '/assets/js/numwords.js',
  '/assets/js/fuelcalc.js',
  '/assets/js/gpacalc.js',
  '/assets/js/aspectratio.js',
  '/assets/js/barcode.js',
  '/assets/js/emailsig.js',
  '/assets/js/sigpad.js',
  '/assets/js/meetingcost.js',
  '/assets/js/quicktotals.js',
  '/assets/js/checklist.js',
  '/assets/js/img2pdf.js',
  '/assets/js/imageresize.js',
  '/assets/js/paletteextract.js',
  '/assets/js/ogmaker.js',
  '/assets/js/videoframe.js'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(STATIC)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.pathname.startsWith('/api') || url.search.includes('action=')) return;

  e.respondWith(
    caches.match(e.request).then(cached => {
      const network = fetch(e.request).then(res => {
        if (res.ok && url.origin === location.origin) {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
        }
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});

# DEV Toolz Pro

## Overview

DEV Toolz Pro is a free, privacy-first PHP toolbox for web developers, SEO professionals, and site owners. It provides 35+ instant tools — SEO audits, security checks, encoding utilities, CSS generators, network diagnostics, and text analysis — all in a single-page application with no login required.

---

## Developer & Social Profiles

Built and maintained by [tricticle](https://github.com/tricticle).

[![GitHub](https://img.shields.io/badge/GitHub-tricticle-181717?logo=github&logoColor=white&style=flat-square)](https://github.com/tricticle)
[![X](https://img.shields.io/badge/X-tricticle-000000?logo=x&logoColor=white&style=flat-square)](https://x.com/tricticle)
[![Telegram](https://img.shields.io/badge/Telegram-tricticle-0088cc?logo=telegram&logoColor=white&style=flat-square)](https://t.me/tricticle)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-tricticle-0A66C2?logo=linkedin&logoColor=white&style=flat-square)](https://linkedin.com/in/tricticle)
[![Facebook](https://img.shields.io/badge/Facebook-tricticle-1877F2?logo=facebook&logoColor=white&style=flat-square)](https://facebook.com/tricticle)
[![Reddit](https://img.shields.io/badge/Reddit-tricticle-FF4500?logo=reddit&logoColor=white&style=flat-square)](https://reddit.com/user/tricticle)
[![YouTube](https://img.shields.io/badge/YouTube-tricticle-FF0000?logo=youtube&logoColor=white&style=flat-square)](https://youtube.com/@tricticle)

---

## File Structure

```
dev/
├── index.php                        ← SPA shell: routes API + includes all pages + JS tags
├── serve.php                        ← PHP built-in server router (dev only)
├── README.md                        ← Project documentation
├── ads.txt                          ← Google AdSense publisher file
├── robots.txt                       ← Web crawler directive file
│
├── api/
│   ├── router.php                   ← Dispatches ?action=X to the right action file
│   ├── helpers.php                  ← Shared PHP helpers and cleanup utilities
│   └── actions/
│       ├── crawl.php                ← Full SEO audit
│       ├── dns_lookup.php           ← DNS lookup via Google DNS-over-HTTPS
│       ├── whois.php                ← WHOIS / RDAP domain lookup
│       ├── check_sitemap.php        ← Sitemap discovery and validation
│       ├── validate_site.php        ← robots.txt / ads.txt validator
│       ├── download_sitemap.php     ← Generate and stream sitemap XML
│       ├── download_website.php     ← Website asset downloader
│       ├── dl_zip.php               ← ZIP download helper
│       ├── dl_cleanup.php           ← Expired download cleanup
│       ├── ssl_check.php            ← SSL / TLS certificate checker
│       ├── sec_headers.php          ← HTTP security headers scanner
│       ├── og_preview.php           ← OG / social meta tag fetcher
│       ├── http_inspect.php         ← HTTP response & headers inspector
│       └── page_speed.php           ← Google PageSpeed Insights proxy
│
├── assets/
│   ├── css/
│   │   └── app.css                  ← Core styles: layout, responsive UI, utilities
│   └── js/
│       ├── router.js                ← Client-side SPA router + navigation sync
│       ├── audit.js                 ← SEO audit UI
│       ├── robots.js                ← robots.txt / ads.txt validator UI
│       ├── dns.js                   ← DNS lookup UI
│       ├── mx.js                    ← MX / email check UI
│       ├── whois.js                 ← WHOIS lookup UI
│       ├── browser.js               ← Browser info / UA detector UI
│       ├── ua.js                    ← User-Agent string parser UI
│       ├── ip.js                    ← IP lookup / geolocation UI
│       ├── caseconvert.js           ← Text case converter UI
│       ├── qr.js                    ← QR code generator UI
│       ├── downloader.js            ← Website asset downloader + SSE stream
│       ├── codeformat.js            ← Code formatter / minifier UI
│       ├── numgen.js                ← Number & UUID generator UI
│       ├── colorgen.js              ← Colour code generator & converter UI
│       ├── hash.js                  ← Hash generator (MD5, SHA-1/256/512, SHA-3, HMAC)
│       ├── jwt.js                   ← JWT decoder & inspector UI
│       ├── ssl.js                   ← SSL certificate checker UI
│       ├── secheaders.js            ← HTTP security headers scanner UI
│       ├── base64.js                ← Base64 encoder / decoder UI
│       ├── urlencode.js             ← URL encoder / decoder & parser UI
│       ├── jsonconvert.js           ← JSON ↔ YAML ↔ TOML converter UI
│       ├── csvconvert.js            ← CSV / JSON / XML converter UI
│       ├── timestamp.js             ← Unix timestamp converter UI
│       ├── regex.js                 ← Regex tester & explainer UI
│       ├── diffcheck.js             ← Text / code diff checker UI
│       ├── cron.js                  ← Cron expression builder UI
│       ├── lorem.js                 ← Lorem ipsum generator UI
│       ├── markdown.js              ← Markdown live preview editor UI
│       ├── gradient.js              ← CSS gradient generator UI
│       ├── boxshadow.js             ← CSS box-shadow builder UI
│       ├── ogpreview.js             ← OG / social card preview UI
│       ├── favicon.js               ← Favicon generator UI
│       ├── httpinspect.js           ← HTTP inspector UI
│       ├── pagespeed.js             ← Page speed & Core Web Vitals UI
│       ├── readability.js           ← Readability & content analyzer UI
│       └── wordcount.js             ← Word & character counter UI
│
├── components/
│   ├── layout.php                   ← Site shell, head tags, sidebar nav
│   ├── modal.php                    ← Reusable modal overlay markup
│   └── google-toolbox.php           ← Google Toolbox banner
│
└── pages/
    ├── audit.php                    ← SEO audit page
    ├── robots.php                   ← robots.txt / ads.txt validator page
    ├── dns.php                      ← DNS lookup page
    ├── mx.php                       ← MX / email check page
    ├── whois.php                    ← WHOIS lookup page
    ├── browser.php                  ← Browser info page
    ├── ip.php                       ← IP lookup page
    ├── downloader.php               ← Website downloader page
    ├── caseconvert.php              ← Text case converter page
    ├── qr.php                       ← QR code generator page
    ├── codeformat.php               ← Code formatter page
    ├── numgen.php                   ← Number & UUID generator page
    ├── colorgen.php                 ← Colour generator page
    ├── hash.php                     ← Hash generator page
    ├── jwt.php                      ← JWT decoder page
    ├── ssl.php                      ← SSL certificate checker page
    ├── secheaders.php               ← HTTP security headers page
    ├── base64.php                   ← Base64 encoder/decoder page
    ├── urlencode.php                ← URL encoder/decoder page
    ├── jsonconvert.php              ← JSON / YAML / TOML converter page
    ├── csvconvert.php               ← CSV / JSON / XML converter page
    ├── timestamp.php                ← Unix timestamp converter page
    ├── regex.php                    ← Regex tester page
    ├── diffcheck.php                ← Diff checker page
    ├── cron.php                     ← Cron expression builder page
    ├── lorem.php                    ← Lorem ipsum generator page
    ├── markdown.php                 ← Markdown editor page
    ├── gradient.php                 ← CSS gradient generator page
    ├── boxshadow.php                ← Box shadow builder page
    ├── ogpreview.php                ← OG image preview page
    ├── favicon.php                  ← Favicon generator page
    ├── httpinspect.php              ← HTTP inspector page
    ├── pagespeed.php                ← Page speed & vitals page
    ├── readability.php              ← Readability analyzer page
    ├── wordcount.php                ← Word counter page
    ├── about.php                    ← About page
    └── privacy.php                  ← Privacy policy page
```

---

## How It Works

### Request Flow

```
Browser → index.php
           │
           ├─ ?action=X  →  api/router.php  →  api/actions/X.php  →  JSON response
           │
           └─ ?page=X    →  components/layout.php   (head + sidebar nav)
                             pages/X.php             (page HTML)
                             assets/js/*.js          (page logic)
```

### API Actions

| Action              | File                               | Description                                     |
|---------------------|------------------------------------|-------------------------------------------------|
| `crawl`             | `api/actions/crawl.php`            | Full SEO site audit                             |
| `dns_lookup`        | `api/actions/dns_lookup.php`       | DNS record lookup via DNS-over-HTTPS            |
| `whois`             | `api/actions/whois.php`            | WHOIS / RDAP domain lookup                      |
| `check_sitemap`     | `api/actions/check_sitemap.php`    | Sitemap discovery and validation                |
| `validate_site`     | `api/actions/validate_site.php`    | robots.txt / ads.txt validator                  |
| `download_sitemap`  | `api/actions/download_sitemap.php` | Generate and download sitemap XML               |
| `download_website`  | `api/actions/download_website.php` | Website asset downloader                        |
| `dl_zip`            | `api/actions/dl_zip.php`           | ZIP download helper                             |
| `dl_cleanup`        | `api/actions/dl_cleanup.php`       | Clean up expired temporary downloads            |
| `ssl_check`         | `api/actions/ssl_check.php`        | SSL / TLS certificate checker                   |
| `sec_headers`       | `api/actions/sec_headers.php`      | HTTP security headers scanner & grader          |
| `og_preview`        | `api/actions/og_preview.php`       | Fetch OG / Twitter meta tags from any URL       |
| `http_inspect`      | `api/actions/http_inspect.php`     | HTTP response, headers & redirect chain         |
| `page_speed`        | `api/actions/page_speed.php`       | Google PageSpeed Insights proxy                 |

### All Pages

#### SEO & Domain
| Page                          | URL                  | JS File            |
|-------------------------------|----------------------|--------------------|
| SEO Analyzer                  | `?page=audit`        | `audit.js`         |
| robots.txt / ads.txt Validator| `?page=robots`       | `robots.js`        |
| DNS Lookup                    | `?page=dns`          | `dns.js`           |
| MX Check                      | `?page=mx`           | `mx.js`            |
| WHOIS Lookup                  | `?page=whois`        | `whois.js`         |
| IP Info                       | `?page=ip`           | `ip.js`            |
| Browser & UA Analyzer         | `?page=browser`      | `browser.js`       |
| Website Downloader            | `?page=downloader`   | `downloader.js`    |

#### Security & Privacy
| Page                          | URL                  | JS File            |
|-------------------------------|----------------------|--------------------|
| Hash Generator                | `?page=hash`         | `hash.js`          |
| JWT Decoder & Inspector       | `?page=jwt`          | `jwt.js`           |
| SSL Certificate Checker       | `?page=ssl`          | `ssl.js`           |
| HTTP Security Headers         | `?page=secheaders`   | `secheaders.js`    |

#### Encode & Convert
| Page                          | URL                  | JS File            |
|-------------------------------|----------------------|--------------------|
| Base64 Encoder / Decoder      | `?page=base64`       | `base64.js`        |
| URL Encoder / Decoder         | `?page=urlencode`    | `urlencode.js`     |
| JSON ↔ YAML ↔ TOML            | `?page=jsonconvert`  | `jsonconvert.js`   |
| CSV / JSON / XML              | `?page=csvconvert`   | `csvconvert.js`    |
| Unix Timestamp Converter      | `?page=timestamp`    | `timestamp.js`     |

#### Developer Utilities
| Page                          | URL                  | JS File            |
|-------------------------------|----------------------|--------------------|
| Code Formatter                | `?page=codeformat`   | `codeformat.js`    |
| Number & UUID Generator       | `?page=numgen`       | `numgen.js`        |
| Text Case Converter           | `?page=caseconvert`  | `caseconvert.js`   |
| QR Code Generator             | `?page=qr`           | `qr.js`            |
| Regex Tester                  | `?page=regex`        | `regex.js`         |
| Diff Checker                  | `?page=diffcheck`    | `diffcheck.js`     |
| Cron Expression Builder       | `?page=cron`         | `cron.js`          |
| Lorem Ipsum Generator         | `?page=lorem`        | `lorem.js`         |
| Markdown Editor               | `?page=markdown`     | `markdown.js`      |

#### CSS & Design
| Page                          | URL                  | JS File            |
|-------------------------------|----------------------|--------------------|
| Colour Code Generator         | `?page=colorgen`     | `colorgen.js`      |
| CSS Gradient Generator        | `?page=gradient`     | `gradient.js`      |
| Box Shadow Builder            | `?page=boxshadow`    | `boxshadow.js`     |
| OG Image Preview              | `?page=ogpreview`    | `ogpreview.js`     |
| Favicon Generator             | `?page=favicon`      | `favicon.js`       |

#### Network & Performance
| Page                          | URL                  | JS File            |
|-------------------------------|----------------------|--------------------|
| HTTP Inspector                | `?page=httpinspect`  | `httpinspect.js`   |
| Page Speed & Web Vitals       | `?page=pagespeed`    | `pagespeed.js`     |

#### Text & Content
| Page                          | URL                  | JS File            |
|-------------------------------|----------------------|--------------------|
| Readability Analyzer          | `?page=readability`  | `readability.js`   |
| Word & Character Counter      | `?page=wordcount`    | `wordcount.js`     |

---

## Deployment

Requires PHP 8.0+ with `curl` and `openssl` extensions enabled.

**Development (built-in server):**
```bash
php -S 0.0.0.0:5000 serve.php
```

**Production (Apache / Nginx):**
Place files in your web root. No Composer or npm required — all dependencies load from CDN.

---

## Adding a New Page

1. Create `pages/mypage.php` with `<div id="page-mypage" class="page-section">...</div>`
2. Create `assets/js/mypage.js` with your page logic
3. Add `'mypage'` to the `$validPages` array in `index.php`
4. Add `<?php require __DIR__ . '/pages/mypage.php'; ?>` in `index.php`
5. Add `<script src="assets/js/mypage.js"></script>` in `index.php`
6. Add a nav link in `components/layout.php`
7. Add the page entry to `PAGE_META` in `assets/js/router.js`

## Adding a New API Action

1. Create `api/actions/myaction.php` — output JSON and call `exit;`
2. Add `case 'myaction': require __DIR__ . '/actions/myaction.php'; break;` in `api/router.php`

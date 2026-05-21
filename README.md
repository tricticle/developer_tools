# DEV Toolz Pro — Refactored Structure

## Overview

DEV Toolz Pro is a modular PHP toolbox for SEO, domain, and developer utilities. The app is built with a single entry point and a separate page/component structure to keep features maintainable.

This repo now includes a `BETA` version badge, maintainer attribution for `tricticle`, and social profile links across the app footer and documentation.

---

## Developer & Social Profiles

DEV Toolz Pro is built and maintained by [tricticle](https://github.com/tricticle).

Connect with `tricticle` on the following platforms:

[![GitHub](https://img.shields.io/badge/GitHub-tricticle-181717?logo=github&logoColor=white&style=flat-square)](https://github.com/tricticle)
[![X](https://img.shields.io/badge/X-tricticle-000000?logo=x&logoColor=white&style=flat-square)](https://x.com/tricticle)
[![Twitter](https://img.shields.io/badge/Twitter-tricticle-1DA1F2?logo=twitter&logoColor=white&style=flat-square)](https://twitter.com/tricticle)
[![Telegram](https://img.shields.io/badge/Telegram-tricticle-0088cc?logo=telegram&logoColor=white&style=flat-square)](https://t.me/tricticle)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-tricticle-0A66C2?logo=linkedin&logoColor=white&style=flat-square)](https://linkedin.com/in/tricticle)
[![Facebook](https://img.shields.io/badge/Facebook-tricticle-1877F2?logo=facebook&logoColor=white&style=flat-square)](https://facebook.com/tricticle)
[![Reddit](https://img.shields.io/badge/Reddit-tricticle-FF4500?logo=reddit&logoColor=white&style=flat-square)](https://reddit.com/user/tricticle)
[![YouTube](https://img.shields.io/badge/YouTube-tricticle-FF0000?logo=youtube&logoColor=white&style=flat-square)](https://youtube.com/@tricticle)

> Icon fallback: if an icon image cannot load, the badge text remains clickable and the QR code icon is used as the visual backup.

## File Structure

```
dev/
├── index.php                        ← Entry point: routes API + composes HTML pages
├── README.md                        ← Project documentation and feature summary
├── ads.txt                          ← Google AdSense publisher file
├── robots.txt                       ← Public web crawler directive file
│
├── api/
│   ├── router.php                   ← Dispatches ?action=X to the right action file
│   ├── helpers.php                  ← Shared PHP helpers and cleanup utilities
│   └── actions/
│       ├── crawl.php                ← Full SEO audit API action
│       ├── dns_lookup.php           ← DNS lookup via Google DNS-over-HTTPS
│       ├── whois.php                ← WHOIS / RDAP domain lookup API action
│       ├── check_sitemap.php        ← Sitemap discovery API action
│       ├── validate_site.php        ← robots.txt / ads.txt validator API action
│       ├── download_sitemap.php     ← Streams generated sitemap XML
│       ├── download_website.php     ← Website asset downloader API action
│       ├── dl_zip.php               ← ZIP download helper
│       └── dl_cleanup.php           ← Expired download cleanup
│
├── assets/
│   ├── css/
│   │   └── app.css                  ← Core styles for layout, responsive UI, and utilities
│   └── js/
│       ├── router.js                ← Client-side page router and navigation sync
│       ├── audit.js                 ← SEO audit UI and result rendering
│       ├── robots.js                ← robots.txt / ads.txt validator UI
│       ├── dns.js                   ← DNS lookup UI
│       ├── mx.js                    ← MX / email check UI
│       ├── whois.js                 ← WHOIS lookup UI
│       ├── browser.js               ← Browser info page
│       ├── ua.js                    ← User-Agent analyzer
│       ├── ip.js                    ← IP lookup / geolocation UI
│       ├── caseconvert.js           ← Text case converter UI
│       ├── qr.js                    ← QR code generator UI
│       ├── downloader.js            ← Website downloader UI and SSE stream handling
│       ├── codeformat.js            ← Code formatter UI
│       ├── numgen.js                ← Number generator UI
│       └── colorgen.js              ← Colour generator UI
│
├── components/
│   ├── layout.php                   ← Site wrapper, navigation, and head tags
│   ├── modal.php                    ← Reusable modal overlay markup
│   └── google-toolbox.php           ← Google tools banner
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
    ├── numgen.php                   ← Number generator page
    ├── colorgen.php                 ← Colour generator page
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
           └─ ?page=X    →  components/layout.php   (head + nav)
                             pages/X.php             (page HTML)
                             assets/js/*.js          (page logic)
```

### API Actions

| Action             | File                           | Description                                              |
|--------------------|--------------------------------|----------------------------------------------------------|
| `crawl`            | `api/actions/crawl.php`        | Full SEO site audit                                       |
| `dns_lookup`       | `api/actions/dns_lookup.php`   | DNS record lookup via DNS-over-HTTPS                     |
| `whois`            | `api/actions/whois.php`        | WHOIS / RDAP domain lookup                               |
| `check_sitemap`    | `api/actions/check_sitemap.php`| Sitemap discovery and validation                         |
| `validate_site`    | `api/actions/validate_site.php`| robots.txt / ads.txt validator                            |
| `download_sitemap` | `api/actions/download_sitemap.php` | Generate and download sitemap XML                    |
| `download_website` | `api/actions/download_website.php` | Website asset downloader with retry/fallback         |
| `dl_zip`           | `api/actions/dl_zip.php`       | ZIP download helper                                       |
| `dl_cleanup`       | `api/actions/dl_cleanup.php`   | Clean up expired temporary downloads                      |

### Pages

| Page                          | URL                  | JS File          |
|-------------------------------|----------------------|------------------|
| Audit                         | `?page=audit`        | `audit.js`       |
| robots.txt / ads.txt Validator| `?page=robots`       | `robots.js`      |
| DNS Lookup                    | `?page=dns`          | `dns.js`         |
| MX Check                      | `?page=mx`           | `mx.js`          |
| WHOIS Lookup                  | `?page=whois`        | `whois.js`       |
| Browser Info                  | `?page=browser`      | `browser.js`     |
| IP Info                       | `?page=ip`           | `ip.js`          |
| Website Downloader            | `?page=downloader`   | `downloader.js`  |
| Text Case Converter           | `?page=caseconvert`  | `caseconvert.js` |
| QR Code Generator             | `?page=qr`           | `qr.js`          |
| Code Formatter                | `?page=codeformat`   | `codeformat.js`  |
| Number Generator              | `?page=numgen`       | `numgen.js`      |
| Colour Generator              | `?page=colorgen`     | `colorgen.js`    |
| About                         | `?page=about`        | n/a              |
| Privacy Policy                | `?page=privacy`      | n/a              |

---

## Deployment

Place the `dev/` folder into your web root. Requires PHP 7.4+ with `curl` enabled.

```
C:\xampp\htdocs\dev\
```

Open your browser at `http://localhost/dev/` or your site domain.

---

## Adding a New Page

1. Create `pages/mypage.php` with `<div id="page-mypage" class="page-section">...</div>`
2. Create `assets/js/mypage.js` with your page logic
3. Add `<?php require __DIR__ . '/pages/mypage.php'; ?>` in `index.php`
4. Add `<script src="assets/js/mypage.js"></script>` in `index.php`
5. Add a nav link in `components/layout.php`

## Adding a New API Action

1. Create `api/actions/myaction.php` — return JSON and call `exit;`
2. Add a `case 'myaction': require __DIR__ . '/actions/myaction.php'; break;` entry in `api/router.php`
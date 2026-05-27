<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes, viewport-fit=cover">
<meta name="theme-color" content="#3b5bdb">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="DEV Toolz">
<link rel="manifest" href="/manifest.json">

<!-- ── Apple Touch Icons ── -->
<link rel="apple-touch-icon" href="/icons/icon-180x180.png">
<link rel="apple-touch-icon" sizes="152x152" href="/icons/icon-152x152.png">
<link rel="apple-touch-icon" sizes="167x167" href="/icons/icon-167x167.png">
<link rel="apple-touch-icon" sizes="180x180" href="/icons/icon-180x180.png">

<!-- ── iOS Splash Screens ── -->
<!-- iPhone 16 Pro Max -->
<link rel="apple-touch-startup-image" media="screen and (device-width: 440px) and (device-height: 956px) and (-webkit-device-pixel-ratio: 3)" href="/icons/splash/splash-1320x2868.png">
<!-- iPhone 14 Pro Max -->
<link rel="apple-touch-startup-image" media="screen and (device-width: 430px) and (device-height: 932px) and (-webkit-device-pixel-ratio: 3)" href="/icons/splash/splash-1290x2796.png">
<!-- iPhone 14 Pro -->
<link rel="apple-touch-startup-image" media="screen and (device-width: 393px) and (device-height: 852px) and (-webkit-device-pixel-ratio: 3)" href="/icons/splash/splash-1179x2556.png">
<!-- iPhone 12/13/14 -->
<link rel="apple-touch-startup-image" media="screen and (device-width: 390px) and (device-height: 844px) and (-webkit-device-pixel-ratio: 3)" href="/icons/splash/splash-1170x2532.png">
<!-- iPhone XS Max / 11 Pro Max -->
<link rel="apple-touch-startup-image" media="screen and (device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 3)" href="/icons/splash/splash-1242x2688.png">
<!-- iPhone XR / 11 -->
<link rel="apple-touch-startup-image" media="screen and (device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 2)" href="/icons/splash/splash-828x1792.png">
<!-- iPhone X / XS / 11 Pro -->
<link rel="apple-touch-startup-image" media="screen and (device-width: 375px) and (device-height: 812px) and (-webkit-device-pixel-ratio: 3)" href="/icons/splash/splash-1125x2436.png">
<!-- iPhone 8 / SE 2 -->
<link rel="apple-touch-startup-image" media="screen and (device-width: 375px) and (device-height: 667px) and (-webkit-device-pixel-ratio: 2)" href="/icons/splash/splash-750x1334.png">
<!-- iPad Pro 12.9" -->
<link rel="apple-touch-startup-image" media="screen and (device-width: 1024px) and (device-height: 1366px) and (-webkit-device-pixel-ratio: 2)" href="/icons/splash/splash-2048x2732.png">
<!-- iPad Pro 11" -->
<link rel="apple-touch-startup-image" media="screen and (device-width: 834px) and (device-height: 1194px) and (-webkit-device-pixel-ratio: 2)" href="/icons/splash/splash-1668x2388.png">
<!-- iPad Air / Mini -->
<link rel="apple-touch-startup-image" media="screen and (device-width: 768px) and (device-height: 1024px) and (-webkit-device-pixel-ratio: 2)" href="/icons/splash/splash-1536x2048.png">

<!-- ── SEO Meta Tags ── -->
<title>DEV Toolz Pro — Free SEO Tools, DNS Lookup, WHOIS, QR Code Generator &amp; More</title>
<meta name="description" content="Free suite of professional web tools: technical SEO auditor, DNS record lookup, WHOIS domain search, MX email check, IP geolocation, QR code generator, text case converter, code formatter, colour picker, and more. No login required.">
<meta name="keywords" content="SEO auditor, DNS lookup, WHOIS lookup, QR code generator, text case converter, code formatter, colour picker, IP address lookup, MX record check, website tools, free SEO tools">
<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1">
<meta name="author" content="DEV Toolz Pro">
<link rel="canonical" href="https://<?= $_SERVER['HTTP_HOST'] ?? 'seoauditorpro.com' ?>/">

<!-- ── Open Graph ── -->
<meta property="og:type" content="website">
<meta property="og:title" content="DEV Toolz Pro — Free SEO &amp; Developer Tools">
<meta property="og:description" content="Free, instant web tools: SEO audit, DNS lookup, WHOIS, QR codes, text conversion, code formatting and more. No login needed.">
<meta property="og:url" content="https://<?= $_SERVER['HTTP_HOST'] ?? 'seoauditorpro.com' ?>/">
<meta property="og:site_name" content="DEV Toolz Pro">
<meta property="og:locale" content="en_US">

<!-- ── Twitter Card ── -->
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="DEV Toolz Pro — Free SEO &amp; Developer Tools">
<meta name="twitter:description" content="Free, instant web tools: SEO audit, DNS lookup, WHOIS, QR codes, text conversion, code formatting and more.">

<!-- ── Schema.org WebSite ── -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "DEV Toolz Pro",
  "description": "Free suite of professional SEO and developer tools including technical SEO auditor, DNS lookup, WHOIS, MX check, IP info, QR code generator, text case converter, code formatter, and colour picker.",
  "url": "https://<?= $_SERVER['HTTP_HOST'] ?? 'seoauditorpro.com' ?>/",
  "potentialAction": {
    "@type": "SearchAction",
    "target": {
      "@type": "EntryPoint",
      "urlTemplate": "https://<?= $_SERVER['HTTP_HOST'] ?? 'seoauditorpro.com' ?>/?page=audit&url={search_term_string}"
    },
    "query-input": "required name=search_term_string"
  },
  "publisher": {
    "@type": "Organization",
    "name": "DEV Toolz Pro",
    "url": "https://<?= $_SERVER['HTTP_HOST'] ?? 'seoauditorpro.com' ?>/"
  }
}
</script>

<!-- ── Schema.org BreadcrumbList ── -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "ItemList",
  "name": "DEV Toolz Pro Tools",
  "description": "Complete list of free SEO and developer tools",
  "itemListElement": [
    {"@type":"ListItem","position":1,"name":"Technical SEO Analyzer","url":"https://<?= $_SERVER['HTTP_HOST'] ?? 'seoauditorpro.com' ?>/?page=audit"},
    {"@type":"ListItem","position":2,"name":"DNS Record Lookup","url":"https://<?= $_SERVER['HTTP_HOST'] ?? 'seoauditorpro.com' ?>/?page=dns"},
    {"@type":"ListItem","position":3,"name":"MX Email Check","url":"https://<?= $_SERVER['HTTP_HOST'] ?? 'seoauditorpro.com' ?>/?page=mx"},
    {"@type":"ListItem","position":4,"name":"WHOIS Domain Lookup","url":"https://<?= $_SERVER['HTTP_HOST'] ?? 'seoauditorpro.com' ?>/?page=whois"},
    {"@type":"ListItem","position":5,"name":"IP Address Info","url":"https://<?= $_SERVER['HTTP_HOST'] ?? 'seoauditorpro.com' ?>/?page=ip"},
    {"@type":"ListItem","position":6,"name":"QR Code Generator","url":"https://<?= $_SERVER['HTTP_HOST'] ?? 'seoauditorpro.com' ?>/?page=qr"},
    {"@type":"ListItem","position":7,"name":"Text Case Converter","url":"https://<?= $_SERVER['HTTP_HOST'] ?? 'seoauditorpro.com' ?>/?page=caseconvert"},
    {"@type":"ListItem","position":8,"name":"Code Formatter","url":"https://<?= $_SERVER['HTTP_HOST'] ?? 'seoauditorpro.com' ?>/?page=codeformat"},
    {"@type":"ListItem","position":9,"name":"Number Generator","url":"https://<?= $_SERVER['HTTP_HOST'] ?? 'seoauditorpro.com' ?>/?page=numgen"},
    {"@type":"ListItem","position":10,"name":"Colour Code Generator","url":"https://<?= $_SERVER['HTTP_HOST'] ?? 'seoauditorpro.com' ?>/?page=colorgen"},
    {"@type":"ListItem","position":11,"name":"Browser Info","url":"https://<?= $_SERVER['HTTP_HOST'] ?? 'seoauditorpro.com' ?>/?page=browser"},
    {"@type":"ListItem","position":12,"name":"Website Downloader","url":"https://<?= $_SERVER['HTTP_HOST'] ?? 'seoauditorpro.com' ?>/?page=downloader"}
  ]
}
</script>

<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='8' fill='%233b5bdb'/><circle cx='14' cy='14' r='7' fill='none' stroke='%23fff' stroke-width='2.5'/><line x1='19.5' y1='19.5' x2='26' y2='26' stroke='%23fff' stroke-width='2.5' stroke-linecap='round'/></svg>">

<script src="https://cdn.tailwindcss.com"></script>
<link href="https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&display=swap" rel="stylesheet">
<script src="https://unpkg.com/lucide@latest"></script>
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css" crossorigin="anonymous" referrerpolicy="no-referrer" />
<link rel="stylesheet" href="assets/css/app.css">

<!-- Google AdSense -->
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5885950581818992" crossorigin="anonymous"></script>
<meta name="google-adsense-account" content="ca-pub-5885950581818992">

<!-- Google Tag Manager -->
<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-5ZM95KBN');</script>
<!-- End Google Tag Manager -->
</head>
<body>

<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-5ZM95KBN"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->

<!-- ── Side Panel Toggle Button ── -->
<button id="spToggleBtn" onclick="toggleSidePanel()" title="Open menu" aria-label="Open navigation">
    <i data-lucide="menu" style="width:18px;height:18px;"></i>
</button>

<!-- ── Side Panel Overlay ── -->
<div id="sidePanelOverlay" onclick="closeSidePanel()"></div>

<!-- ── Side Panel ── -->
<nav id="sidePanel" aria-label="Main navigation">
    <div class="sp-header">
        <div class="flex items-center justify-between mb-2">
            <div class="flex items-center gap-2">
                <div style="width:30px;height:30px;background:rgba(255,255,255,.2);border-radius:8px;display:flex;align-items:center;justify-content:center;">
                    <i data-lucide="zap" style="width:16px;height:16px;color:#fff;"></i>
                </div>
                <span style="color:#fff;font-weight:800;font-size:15px;letter-spacing:-.01em;">DEV Toolz Pro</span>
            </div>
            <button onclick="closeSidePanel()" aria-label="Close menu" style="background:rgba(255,255,255,.15);border:none;border-radius:8px;width:28px;height:28px;cursor:pointer;display:flex;align-items:center;justify-content:center;">
                <i data-lucide="x" style="width:14px;height:14px;color:#fff;"></i>
            </button>
        </div>
        <p style="color:rgba(255,255,255,.7);font-size:11px;margin-top:4px;">Free SEO &amp; Developer Tools</p>
    </div>
    <div class="sp-nav">
        <div class="sp-label">Home</div>
        <a class="sp-item" href="/" data-page="home" onclick="return navigateTo('home')">
            <i data-lucide="home"></i> Home &amp; All Tools
        </a>
        <div class="sp-divider"></div>
        <div class="sp-label">SEO &amp; Audit</div>
        <a class="sp-item" href="?page=audit" data-page="audit" onclick="return navigateTo('audit')">
            <i data-lucide="search"></i> Technical SEO Analyzer
        </a>
        <div class="sp-divider"></div>
        <div class="sp-label">DNS &amp; Network</div>
        <a class="sp-item" href="?page=dns" data-page="dns" onclick="return navigateTo('dns')">
            <i data-lucide="terminal"></i> DNS Lookup
        </a>
        <a class="sp-item" href="?page=mx" data-page="mx" onclick="return navigateTo('mx')">
            <i data-lucide="mail-check"></i> Check MX / Email
        </a>
        <a class="sp-item" href="?page=whois" data-page="whois" onclick="return navigateTo('whois')">
            <i data-lucide="id-card"></i> WHOIS Lookup
        </a>
        <a class="sp-item" href="?page=ip" data-page="ip" onclick="return navigateTo('ip')">
            <i data-lucide="wifi"></i> IP Address Info
        </a>
        <div class="sp-divider"></div>
        <div class="sp-label">Browser &amp; Device</div>
        <a class="sp-item" href="?page=browser" data-page="browser" onclick="return navigateTo('browser')">
            <i data-lucide="monitor"></i> Browser &amp; UA
        </a>
        <div class="sp-divider"></div>
        <div class="sp-label">Developer Tools</div>
        <a class="sp-item" href="?page=codeformat" data-page="codeformat" onclick="return navigateTo('codeformat')">
            <i data-lucide="code-2"></i> Code Formatter
        </a>
        <a class="sp-item" href="?page=numgen" data-page="numgen" onclick="return navigateTo('numgen')">
            <i data-lucide="hash"></i> Number Generator
        </a>
        <a class="sp-item" href="?page=downloader" data-page="downloader" onclick="return navigateTo('downloader')">
            <i data-lucide="download"></i> Website Downloader
        </a>
        <div class="sp-divider"></div>
        <div class="sp-label">Utilities</div>
        <a class="sp-item" href="?page=caseconvert" data-page="caseconvert" onclick="return navigateTo('caseconvert')">
            <i data-lucide="case-sensitive"></i> Text Case Converter
        </a>
        <a class="sp-item" href="?page=qr" data-page="qr" onclick="return navigateTo('qr')">
            <i data-lucide="qr-code"></i> QR Code Generator
        </a>
        <a class="sp-item" href="?page=colorgen" data-page="colorgen" onclick="return navigateTo('colorgen')">
            <i data-lucide="palette"></i> Colour Generator
        </a>
        <div class="sp-divider"></div>
        <div class="sp-label">Security &amp; Privacy</div>
        <a class="sp-item" href="?page=hash" data-page="hash" onclick="return navigateTo('hash')">
            <i data-lucide="lock"></i> Hash Generator
        </a>
        <a class="sp-item" href="?page=jwt" data-page="jwt" onclick="return navigateTo('jwt')">
            <i data-lucide="key-round"></i> JWT Decoder
        </a>
        <a class="sp-item" href="?page=ssl" data-page="ssl" onclick="return navigateTo('ssl')">
            <i data-lucide="shield-check"></i> SSL Certificate Checker
        </a>
        <a class="sp-item" href="?page=secheaders" data-page="secheaders" onclick="return navigateTo('secheaders')">
            <i data-lucide="shield-half"></i> Security Headers
        </a>
        <div class="sp-divider"></div>
        <div class="sp-label">Encode &amp; Convert</div>
        <a class="sp-item" href="?page=base64" data-page="base64" onclick="return navigateTo('base64')">
            <i data-lucide="binary"></i> Base64 Encoder/Decoder
        </a>
        <a class="sp-item" href="?page=urlencode" data-page="urlencode" onclick="return navigateTo('urlencode')">
            <i data-lucide="link"></i> URL Encoder/Decoder
        </a>
        <a class="sp-item" href="?page=jsonconvert" data-page="jsonconvert" onclick="return navigateTo('jsonconvert')">
            <i data-lucide="shuffle"></i> JSON ↔ YAML ↔ TOML
        </a>
        <a class="sp-item" href="?page=csvconvert" data-page="csvconvert" onclick="return navigateTo('csvconvert')">
            <i data-lucide="table"></i> CSV / JSON / XML
        </a>
        <a class="sp-item" href="?page=timestamp" data-page="timestamp" onclick="return navigateTo('timestamp')">
            <i data-lucide="clock"></i> Timestamp Converter
        </a>
        <div class="sp-divider"></div>
        <div class="sp-label">Developer Utilities</div>
        <a class="sp-item" href="?page=regex" data-page="regex" onclick="return navigateTo('regex')">
            <i data-lucide="regex"></i> Regex Tester
        </a>
        <a class="sp-item" href="?page=diffcheck" data-page="diffcheck" onclick="return navigateTo('diffcheck')">
            <i data-lucide="diff"></i> Diff Checker
        </a>
        <a class="sp-item" href="?page=cron" data-page="cron" onclick="return navigateTo('cron')">
            <i data-lucide="timer"></i> Cron Builder
        </a>
        <a class="sp-item" href="?page=lorem" data-page="lorem" onclick="return navigateTo('lorem')">
            <i data-lucide="text"></i> Lorem Ipsum Generator
        </a>
        <a class="sp-item" href="?page=markdown" data-page="markdown" onclick="return navigateTo('markdown')">
            <i data-lucide="file-text"></i> Markdown Editor
        </a>
        <div class="sp-divider"></div>
        <div class="sp-label">CSS &amp; Design</div>
        <a class="sp-item" href="?page=gradient" data-page="gradient" onclick="return navigateTo('gradient')">
            <i data-lucide="paintbrush"></i> CSS Gradient Generator
        </a>
        <a class="sp-item" href="?page=boxshadow" data-page="boxshadow" onclick="return navigateTo('boxshadow')">
            <i data-lucide="square-dashed"></i> Box Shadow Builder
        </a>
        <a class="sp-item" href="?page=ogpreview" data-page="ogpreview" onclick="return navigateTo('ogpreview')">
            <i data-lucide="image"></i> OG Image Preview
        </a>
        <a class="sp-item" href="?page=favicon" data-page="favicon" onclick="return navigateTo('favicon')">
            <i data-lucide="star"></i> Favicon Generator
        </a>
        <div class="sp-divider"></div>
        <div class="sp-label">Network &amp; Performance</div>
        <a class="sp-item" href="?page=httpinspect" data-page="httpinspect" onclick="return navigateTo('httpinspect')">
            <i data-lucide="activity"></i> HTTP Inspector
        </a>
        <a class="sp-item" href="?page=pagespeed" data-page="pagespeed" onclick="return navigateTo('pagespeed')">
            <i data-lucide="gauge"></i> Page Speed &amp; Vitals
        </a>
        <div class="sp-divider"></div>
        <div class="sp-label">Text &amp; Content</div>
        <a class="sp-item" href="?page=readability" data-page="readability" onclick="return navigateTo('readability')">
            <i data-lucide="book-open"></i> Readability Analyzer
        </a>
        <a class="sp-item" href="?page=wordcount" data-page="wordcount" onclick="return navigateTo('wordcount')">
            <i data-lucide="align-left"></i> Word Counter
        </a>
        <div class="sp-divider"></div>
        <div class="sp-label">Info</div>
        <a class="sp-item" href="?page=about" data-page="about" onclick="return navigateTo('about')">
            <i data-lucide="info"></i> About
        </a>
        <a class="sp-item" href="?page=privacy" data-page="privacy" onclick="return navigateTo('privacy')">
            <i data-lucide="shield-check"></i> Privacy Policy
        </a>
        <a class="sp-item" href="https://toolbox.googleapps.com/apps/main/" target="_blank" rel="noopener">
            <i data-lucide="external-link"></i> Google Toolbox
        </a>
        <div class="sp-divider"></div>
        <button class="sp-item sp-install-btn" id="spInstallBtn" onclick="openInstallModal()" style="width:100%;text-align:left;background:linear-gradient(135deg,#3b5bdb,#4f46e5);color:#fff;border:none;cursor:pointer;margin-top:4px;">
            <i data-lucide="download"></i> Install App
        </button>
    </div>
</nav>

<!-- ── Install Modal ── -->
<div id="installModal" style="display:none;position:fixed;inset:0;z-index:1100;background:rgba(0,0,0,.6);backdrop-filter:blur(4px);animation:fadeIn .2s;" onclick="if(event.target===this)closeInstallModal()">
    <div id="installModalInner" style="position:absolute;bottom:0;left:0;right:0;background:#fff;border-radius:28px 28px 0 0;padding:0;max-height:92vh;overflow-y:auto;animation:slideUp .35s cubic-bezier(.34,1.2,.64,1);">
        <!-- Handle bar -->
        <div style="display:flex;justify-content:center;padding:12px 0 0;"><div style="width:40px;height:4px;background:#e5e7eb;border-radius:100px;"></div></div>
        <!-- Header -->
        <div style="padding:16px 24px 0;display:flex;align-items:center;justify-content:space-between;">
            <div style="display:flex;align-items:center;gap:12px;">
                <div style="width:52px;height:52px;border-radius:14px;background:linear-gradient(135deg,#3b5bdb,#4f46e5);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                    <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                </div>
                <div>
                    <div style="font-weight:800;font-size:17px;color:#0d1117;font-family:'DM Sans',sans-serif;">DEV Toolz Pro</div>
                    <div style="font-size:12px;color:#6b7280;font-family:'DM Sans',sans-serif;">devtoolzpro.com</div>
                </div>
            </div>
            <button onclick="closeInstallModal()" style="width:32px;height:32px;border-radius:50%;background:#f3f4f6;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:18px;color:#6b7280;">&#x2715;</button>
        </div>

        <!-- Android / Desktop install (shown when prompt available) -->
        <div id="installStepAndroid" style="padding:20px 24px 32px;display:none;">
            <div style="background:linear-gradient(135deg,#ecfdf5,#d1fae5);border-radius:16px;padding:16px;margin-bottom:20px;display:flex;align-items:center;gap:12px;">
                <div style="font-size:28px;">🎉</div>
                <div>
                    <div style="font-weight:800;font-size:14px;color:#065f46;font-family:'DM Sans',sans-serif;">Ready to install!</div>
                    <div style="font-size:12px;color:#047857;font-family:'DM Sans',sans-serif;">Tap the button below to add to your home screen</div>
                </div>
            </div>
            <button id="triggerInstallBtn" onclick="triggerInstall()" style="width:100%;background:linear-gradient(135deg,#3b5bdb,#4f46e5);color:#fff;border:none;border-radius:16px;padding:16px;font-size:16px;font-weight:800;cursor:pointer;font-family:'DM Sans',sans-serif;display:flex;align-items:center;justify-content:center;gap:10px;box-shadow:0 4px 20px rgba(59,91,219,.4);">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                Install DEV Toolz Pro
            </button>
        </div>

        <!-- iOS instructions -->
        <div id="installStepIOS" style="padding:20px 24px 32px;display:none;">
            <div style="font-weight:700;font-size:13px;color:#6b7280;text-transform:uppercase;letter-spacing:.08em;margin-bottom:16px;font-family:'DM Sans',sans-serif;">Follow these steps on your iPhone / iPad</div>
            <div style="display:flex;flex-direction:column;gap:12px;">
                <div style="display:flex;align-items:flex-start;gap:14px;background:#f9fafb;border-radius:14px;padding:14px;">
                    <div style="width:32px;height:32px;background:linear-gradient(135deg,#3b5bdb,#4f46e5);border-radius:10px;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-weight:900;color:#fff;font-size:14px;font-family:'DM Sans',sans-serif;">1</div>
                    <div>
                        <div style="font-weight:700;font-size:14px;color:#0d1117;font-family:'DM Sans',sans-serif;">Tap the Share button</div>
                        <div style="font-size:12px;color:#6b7280;font-family:'DM Sans',sans-serif;margin-top:3px;">The <strong>⬆ Share</strong> icon at the bottom of Safari (or top right on iPad)</div>
                    </div>
                </div>
                <div style="display:flex;align-items:flex-start;gap:14px;background:#f9fafb;border-radius:14px;padding:14px;">
                    <div style="width:32px;height:32px;background:linear-gradient(135deg,#3b5bdb,#4f46e5);border-radius:10px;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-weight:900;color:#fff;font-size:14px;font-family:'DM Sans',sans-serif;">2</div>
                    <div>
                        <div style="font-weight:700;font-size:14px;color:#0d1117;font-family:'DM Sans',sans-serif;">Scroll down &amp; tap "Add to Home Screen"</div>
                        <div style="font-size:12px;color:#6b7280;font-family:'DM Sans',sans-serif;margin-top:3px;">Look for the <strong>＋ Add to Home Screen</strong> option in the share sheet</div>
                    </div>
                </div>
                <div style="display:flex;align-items:flex-start;gap:14px;background:#f9fafb;border-radius:14px;padding:14px;">
                    <div style="width:32px;height:32px;background:linear-gradient(135deg,#3b5bdb,#4f46e5);border-radius:10px;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-weight:900;color:#fff;font-size:14px;font-family:'DM Sans',sans-serif;">3</div>
                    <div>
                        <div style="font-weight:700;font-size:14px;color:#0d1117;font-family:'DM Sans',sans-serif;">Tap "Add"</div>
                        <div style="font-size:12px;color:#6b7280;font-family:'DM Sans',sans-serif;margin-top:3px;">DEV Toolz Pro will appear on your home screen like a native app</div>
                    </div>
                </div>
            </div>
            <div style="background:#eff6ff;border-radius:12px;padding:12px 14px;margin-top:16px;font-size:12px;color:#1d4ed8;font-family:'DM Sans',sans-serif;">
                <strong>Tip:</strong> Make sure you're using Safari — iOS only supports installation from Safari.
            </div>
        </div>

        <!-- Desktop instructions -->
        <div id="installStepDesktop" style="padding:20px 24px 32px;display:none;">
            <div style="font-weight:700;font-size:13px;color:#6b7280;text-transform:uppercase;letter-spacing:.08em;margin-bottom:16px;font-family:'DM Sans',sans-serif;">Install on your computer</div>
            <div style="display:flex;flex-direction:column;gap:12px;">
                <div style="display:flex;align-items:flex-start;gap:14px;background:#f9fafb;border-radius:14px;padding:14px;">
                    <div style="width:32px;height:32px;background:linear-gradient(135deg,#3b5bdb,#4f46e5);border-radius:10px;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-weight:900;color:#fff;font-size:14px;font-family:'DM Sans',sans-serif;">1</div>
                    <div>
                        <div style="font-weight:700;font-size:14px;color:#0d1117;font-family:'DM Sans',sans-serif;">Look for the install icon in your browser</div>
                        <div style="font-size:12px;color:#6b7280;font-family:'DM Sans',sans-serif;margin-top:3px;">In Chrome/Edge, look for a <strong>⊕</strong> or computer icon in the address bar</div>
                    </div>
                </div>
                <div style="display:flex;align-items:flex-start;gap:14px;background:#f9fafb;border-radius:14px;padding:14px;">
                    <div style="width:32px;height:32px;background:linear-gradient(135deg,#3b5bdb,#4f46e5);border-radius:10px;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-weight:900;color:#fff;font-size:14px;font-family:'DM Sans',sans-serif;">2</div>
                    <div>
                        <div style="font-weight:700;font-size:14px;color:#0d1117;font-family:'DM Sans',sans-serif;">Click "Install" in the popup</div>
                        <div style="font-size:12px;color:#6b7280;font-family:'DM Sans',sans-serif;margin-top:3px;">The app will open in its own window, without browser toolbars</div>
                    </div>
                </div>
            </div>
            <button id="triggerInstallBtnDesktop" onclick="triggerInstall()" style="width:100%;background:linear-gradient(135deg,#3b5bdb,#4f46e5);color:#fff;border:none;border-radius:16px;padding:14px;font-size:15px;font-weight:800;cursor:pointer;font-family:'DM Sans',sans-serif;display:flex;align-items:center;justify-content:center;gap:10px;box-shadow:0 4px 20px rgba(59,91,219,.4);margin-top:16px;">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                Install Now
            </button>
        </div>
    </div>
</div>

<!-- ── Bottom Navigation (mobile) ── -->
<nav id="bottomNav" aria-label="Quick navigation">
    <a class="bn-item active" href="/" data-page="home" onclick="return bnNav('home')">
        <i data-lucide="home"></i>
        <span>Home</span>
    </a>
    <a class="bn-item" href="?page=audit" data-page="audit" onclick="return bnNav('audit')">
        <i data-lucide="search"></i>
        <span>SEO Audit</span>
    </a>
    <a class="bn-item" href="?page=dns" data-page="dns" onclick="return bnNav('dns')">
        <i data-lucide="terminal"></i>
        <span>DNS</span>
    </a>
    <a class="bn-item" href="?page=qr" data-page="qr" onclick="return bnNav('qr')">
        <i data-lucide="qr-code"></i>
        <span>QR Code</span>
    </a>
    <a class="bn-item" href="#" onclick="openInstallModal();return false;" id="bnInstallBtn" style="display:none;">
        <i data-lucide="download"></i>
        <span>Install</span>
    </a>
    <a class="bn-item" href="#" onclick="toggleSidePanel();return false;">
        <i data-lucide="grid-2x2"></i>
        <span>All Tools</span>
    </a>
</nav>

<div class="page-wrap top max-w-6xl mx-auto" style="padding:var(--sp-4) clamp(14px,4vw,24px) var(--sp-5)">

    <!-- BREADCRUMB BAR -->
    <div id="pageBreadcrumb">
        <a href="/" onclick="return navigateTo('home')" style="display:flex;align-items:center;gap:4px;color:var(--muted);text-decoration:none;">
          <i data-lucide="home" style="width:13px;height:13px;color:var(--muted);"></i>
          <span>DEV Toolz Pro</span>
        </a>
        <span class="bc-sep">›</span>
        <span id="bcPageName" class="bc-page">Home</span>
    </div>

    <!-- AdSense Banner (top) — only show on non-home pages to not clutter hero -->
    <div id="adsense-top" class="adsense-slot" style="margin-bottom:20px;display:none;">
      <ins class="adsbygoogle"
           style="display:block"
           data-ad-client="ca-pub-5885950581818992"
           data-ad-slot="auto"
           data-ad-format="auto"
           data-full-width-responsive="true"></ins>
    </div>

<div class="page-wrap max-w-6xl mx-auto">
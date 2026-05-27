<?php
// ============================================================
//  DEV Toolz Pro — Main Entry Point
//  All API actions are routed through api/router.php.
//  HTML pages are composed from components/ and pages/.
// ============================================================

// --- Route API requests ---
if (isset($_GET['action'])) {
    require __DIR__ . '/api/router.php';
    exit;
}

// --- Determine which page to show ---
$page = $_GET['page'] ?? 'home';
$validPages = ['home', 'audit', 'dns', 'mx', 'whois', 'browser', 'ip', 'downloader',
               'caseconvert', 'qr', 'codeformat', 'numgen', 'colorgen', 'about', 'privacy',
               // Security & Privacy
               'hash', 'jwt', 'ssl', 'secheaders',
               // Encode & Convert
               'base64', 'urlencode', 'jsonconvert', 'csvconvert', 'timestamp',
               // Developer Utilities
               'regex', 'diffcheck', 'cron', 'lorem', 'markdown',
               // CSS & Design
               'gradient', 'boxshadow', 'ogpreview', 'favicon',
               // Network & Performance
               'httpinspect', 'pagespeed',
               // Text & Content
               'readability', 'wordcount'];
if (!in_array($page, $validPages)) {
    $page = 'home';
}
?>
<?php require __DIR__ . '/components/layout.php'; ?>

    <!-- ═══════════════════════════════════════════════════════════════════
         PAGE SECTIONS  (all rendered; JS shows/hides them)
         ═══════════════════════════════════════════════════════════════════ -->

    <?php /* Page: home — SEO landing page with tool descriptions */ ?>

<div id="page-home" class="page-section">

  <!-- ══ HERO ══════════════════════════════════════════════════════════ -->
  <section class="hero-section" itemscope itemtype="https://schema.org/WebApplication">
    <meta itemprop="name" content="DEV Toolz Pro">
    <meta itemprop="description" content="Free online SEO tools: technical auditor, DNS lookup, WHOIS, QR code generator, text case converter, code formatter, IP info and more.">
    <meta itemprop="applicationCategory" content="DeveloperApplication">
    <meta itemprop="operatingSystem" content="Web">

    <div class="hero-badge">
      <i data-lucide="zap" style="width:13px;height:13px;"></i>
      Free Developer &amp; SEO Tools — No Login Required
    </div>

    <h1 class="hero-title">
      All-in-One<br>
      <span class="hero-accent">SEO &amp; Developer</span><br>
      Toolbox
    </h1>

    <p class="hero-desc">
      A free, fast, privacy-friendly suite of tools for web developers, marketers, and site owners.
      Audit your SEO, check DNS records, look up WHOIS data, generate QR codes, format code, convert text — all in one place, no sign-up needed.
    </p>

    <div class="hero-actions">
      <button onclick="navigateTo('audit')" class="btn-primary hero-btn">
        <i data-lucide="search" class="icon"></i> Start Free SEO Audit
      </button>
      <button onclick="document.getElementById('tools-section').scrollIntoView({behavior:'smooth'})" class="btn-secondary hero-btn-sec">
        <i data-lucide="layers" class="icon"></i> Explore All Tools
      </button>
    </div>

    <!-- Trust signals -->
    <div class="trust-bar">
      <span class="trust-item"><i data-lucide="shield-check" class="icon-sm"></i> No login required</span>
      <span class="trust-item"><i data-lucide="lock" class="icon-sm"></i> Privacy-first</span>
      <span class="trust-item"><i data-lucide="zap" class="icon-sm"></i> Instant results</span>
      <span class="trust-item"><i data-lucide="globe" class="icon-sm"></i> Works on any site</span>
    </div>
  </section>

  <!-- ══ TOOLS GRID ═════════════════════════════════════════════════════ -->
  <section id="tools-section" class="tools-section" aria-label="Available tools">
    <div class="section-label">All Tools</div>
    <h2 class="section-title">Everything You Need to Optimize &amp; Build</h2>
    <p class="section-desc">Each tool is free, browser-based, and designed to save you time. No accounts, no rate limits on basic use, no hidden paywalls.</p>

    <div class="tools-grid">

      <!-- SEO Audit -->
      <article class="tool-card featured" onclick="navigateTo('audit')" tabindex="0" role="button" aria-label="Open SEO Auditor"
               itemscope itemtype="https://schema.org/SoftwareApplication">
        <meta itemprop="applicationCategory" content="SEO Tool">
        <div class="tool-icon" style="background:linear-gradient(135deg,#3b5bdb,#4f46e5);">
          <i data-lucide="search" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <div class="tool-badge">Most Popular</div>
          <h3 class="tool-name" itemprop="name">Technical SEO Analyzer</h3>
          <p class="tool-desc" itemprop="description">
            Deep-crawl any website to analyze meta tags, Open Graph tags, heading structure, broken links, image alt text, page speed signals, schema markup, robots.txt, sitemap.xml, and keyword density. Get a scored SEO report with actionable recommendations to improve your search rankings.
          </p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> Meta title &amp; description analysis</li>
            <li><i data-lucide="check" class="icon-sm"></i> Social media preview cards (OG + Twitter)</li>
            <li><i data-lucide="check" class="icon-sm"></i> Schema.org structured data detection</li>
            <li><i data-lucide="check" class="icon-sm"></i> Broken link checker</li>
            <li><i data-lucide="check" class="icon-sm"></i> Keyword density &amp; content stats</li>
            <li><i data-lucide="check" class="icon-sm"></i> Sitemap.xml generator &amp; download</li>
          </ul>
          <div class="tool-cta">
            <span class="tool-cta-btn">Audit My Site <i data-lucide="arrow-right" class="icon-sm"></i></span>
          </div>
        </div>
      </article>


      <!-- DNS Lookup -->
      <article class="tool-card" onclick="navigateTo('dns')" tabindex="0" role="button" aria-label="Open DNS Lookup"
               itemscope itemtype="https://schema.org/SoftwareApplication">
        <meta itemprop="applicationCategory" content="Network Tool">
        <div class="tool-icon" style="background:linear-gradient(135deg,#6366f1,#8b5cf6);">
          <i data-lucide="terminal" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name" itemprop="name">DNS Record Lookup</h3>
          <p class="tool-desc" itemprop="description">
            Query all DNS record types — A, AAAA, MX, NS, TXT, CNAME, SOA, CAA — in real time via Google DNS-over-HTTPS. Check SPF, DMARC, and DKIM email security configurations. Diagnose propagation issues and verify nameserver changes instantly.
          </p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> All record types (A, MX, TXT, NS, SOA…)</li>
            <li><i data-lucide="check" class="icon-sm"></i> SPF / DMARC / DKIM detection</li>
            <li><i data-lucide="check" class="icon-sm"></i> Real-time via Google DoH</li>
            <li><i data-lucide="check" class="icon-sm"></i> MX host A-record validation</li>
          </ul>
          <div class="tool-cta">
            <span class="tool-cta-btn">Look Up DNS <i data-lucide="arrow-right" class="icon-sm"></i></span>
          </div>
        </div>
      </article>

      <!-- MX Check -->
      <article class="tool-card" onclick="navigateTo('mx')" tabindex="0" role="button" aria-label="Open MX Check"
               itemscope itemtype="https://schema.org/SoftwareApplication">
        <meta itemprop="applicationCategory" content="Email Tool">
        <div class="tool-icon" style="background:linear-gradient(135deg,#0ea5e9,#38bdf8);">
          <i data-lucide="mail-check" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name" itemprop="name">MX &amp; Email Deliverability Check</h3>
          <p class="tool-desc" itemprop="description">
            Verify that your domain is correctly configured to send and receive email. Detects MX records, identifies your mail provider (Google Workspace, Microsoft 365, Zoho, etc.), and checks for SPF, DMARC, and DKIM records. Includes recommended fixes for missing configurations.
          </p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> MX record priority &amp; host validation</li>
            <li><i data-lucide="check" class="icon-sm"></i> Mail provider auto-detection</li>
            <li><i data-lucide="check" class="icon-sm"></i> SPF / DMARC recommendation engine</li>
            <li><i data-lucide="check" class="icon-sm"></i> Email deliverability score</li>
          </ul>
          <div class="tool-cta">
            <span class="tool-cta-btn">Check Email Health <i data-lucide="arrow-right" class="icon-sm"></i></span>
          </div>
        </div>
      </article>

      <!-- WHOIS -->
      <article class="tool-card" onclick="navigateTo('whois')" tabindex="0" role="button" aria-label="Open WHOIS Lookup"
               itemscope itemtype="https://schema.org/SoftwareApplication">
        <meta itemprop="applicationCategory" content="Domain Tool">
        <div class="tool-icon" style="background:linear-gradient(135deg,#059669,#10b981);">
          <i data-lucide="id-card" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name" itemprop="name">WHOIS &amp; Domain Lookup</h3>
          <p class="tool-desc" itemprop="description">
            Look up domain registration details using the modern RDAP protocol. See registrar, registration and expiry dates, nameservers, DNSSEC status, and domain statuses. Get expiry warnings so you never accidentally lose a domain.
          </p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> Registrar &amp; registration dates</li>
            <li><i data-lucide="check" class="icon-sm"></i> Expiry countdown &amp; renewal alerts</li>
            <li><i data-lucide="check" class="icon-sm"></i> Live nameserver comparison (RDAP vs DNS)</li>
            <li><i data-lucide="check" class="icon-sm"></i> DNSSEC verification</li>
          </ul>
          <div class="tool-cta">
            <span class="tool-cta-btn">Look Up Domain <i data-lucide="arrow-right" class="icon-sm"></i></span>
          </div>
        </div>
      </article>

      <!-- IP Info -->
      <article class="tool-card" onclick="navigateTo('ip')" tabindex="0" role="button" aria-label="Open IP Info"
               itemscope itemtype="https://schema.org/SoftwareApplication">
        <meta itemprop="applicationCategory" content="Network Tool">
        <div class="tool-icon" style="background:linear-gradient(135deg,#7c3aed,#a855f7);">
          <i data-lucide="wifi" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name" itemprop="name">IP Address &amp; Network Info</h3>
          <p class="tool-desc" itemprop="description">
            Instantly see your public IP address, geolocation, ISP, ASN, and timezone. Also detects your local LAN IP via WebRTC, identifies your DNS resolver, checks for VPN/proxy usage, and displays an interactive map of your approximate location.
          </p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> Public &amp; local IP detection</li>
            <li><i data-lucide="check" class="icon-sm"></i> VPN / proxy / Tor detection</li>
            <li><i data-lucide="check" class="icon-sm"></i> DNS resolver identification</li>
            <li><i data-lucide="check" class="icon-sm"></i> Interactive geolocation map</li>
          </ul>
          <div class="tool-cta">
            <span class="tool-cta-btn">Check My IP <i data-lucide="arrow-right" class="icon-sm"></i></span>
          </div>
        </div>
      </article>

      <!-- QR Generator -->
      <article class="tool-card" onclick="navigateTo('qr')" tabindex="0" role="button" aria-label="Open QR Generator"
               itemscope itemtype="https://schema.org/SoftwareApplication">
        <meta itemprop="applicationCategory" content="Utility">
        <div class="tool-icon" style="background:linear-gradient(135deg,#0ea5e9,#3b5bdb);">
          <i data-lucide="qr-code" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name" itemprop="name">QR Code Generator</h3>
          <p class="tool-desc" itemprop="description">
            Generate high-quality QR codes for URLs, plain text, email addresses, phone numbers, Wi-Fi network credentials, and vCard contacts. Customize foreground/background colors, set the output size up to 1200px, and download as SVG, PNG, or JPG.
          </p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> URL, text, email, phone, Wi-Fi, vCard</li>
            <li><i data-lucide="check" class="icon-sm"></i> Custom colors &amp; sizes up to 1200px</li>
            <li><i data-lucide="check" class="icon-sm"></i> Download as SVG, PNG, or JPG</li>
            <li><i data-lucide="check" class="icon-sm"></i> Error-correction level H (30%)</li>
          </ul>
          <div class="tool-cta">
            <span class="tool-cta-btn">Create QR Code <i data-lucide="arrow-right" class="icon-sm"></i></span>
          </div>
        </div>
      </article>

      <!-- Case Converter -->
      <article class="tool-card" onclick="navigateTo('caseconvert')" tabindex="0" role="button" aria-label="Open Case Converter"
               itemscope itemtype="https://schema.org/SoftwareApplication">
        <meta itemprop="applicationCategory" content="Text Tool">
        <div class="tool-icon" style="background:linear-gradient(135deg,#f59e0b,#ef4444);">
          <i data-lucide="case-sensitive" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name" itemprop="name">Text Case Converter</h3>
          <p class="tool-desc" itemprop="description">
            Transform any text into 13 different cases instantly. Convert between UPPERCASE, lowercase, Title Case, Sentence case, camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, dot.case, aLtErNaTiNg, and iNVERSE case. Includes word, character, sentence, and line counters.
          </p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> 13 conversion modes</li>
            <li><i data-lucide="check" class="icon-sm"></i> camelCase, snake_case, kebab-case for devs</li>
            <li><i data-lucide="check" class="icon-sm"></i> Real-time stats (words, chars, lines)</li>
            <li><i data-lucide="check" class="icon-sm"></i> One-click copy for every variant</li>
          </ul>
          <div class="tool-cta">
            <span class="tool-cta-btn">Convert Text <i data-lucide="arrow-right" class="icon-sm"></i></span>
          </div>
        </div>
      </article>

      <!-- Code Formatter -->
      <article class="tool-card" onclick="navigateTo('codeformat')" tabindex="0" role="button" aria-label="Open Code Formatter"
               itemscope itemtype="https://schema.org/SoftwareApplication">
        <meta itemprop="applicationCategory" content="Developer Tool">
        <div class="tool-icon" style="background:linear-gradient(135deg,#6366f1,#8b5cf6);">
          <i data-lucide="code-2" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name" itemprop="name">Code Formatter &amp; Beautifier</h3>
          <p class="tool-desc" itemprop="description">
            Instantly beautify or minify code in multiple languages. Supports JSON (with syntax validation), HTML, CSS, JavaScript, PHP, Python, SQL, XML, and Markdown. Choose your indentation (2 spaces, 4 spaces, or tabs), upload files, and download the formatted output.
          </p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> JSON, HTML, CSS, JS, SQL, XML, PHP, Python</li>
            <li><i data-lucide="check" class="icon-sm"></i> Format and Minify modes</li>
            <li><i data-lucide="check" class="icon-sm"></i> File upload &amp; download support</li>
            <li><i data-lucide="check" class="icon-sm"></i> Configurable indentation</li>
          </ul>
          <div class="tool-cta">
            <span class="tool-cta-btn">Format Code <i data-lucide="arrow-right" class="icon-sm"></i></span>
          </div>
        </div>
      </article>

      <!-- Number Generator -->
      <article class="tool-card" onclick="navigateTo('numgen')" tabindex="0" role="button" aria-label="Open Number Generator"
               itemscope itemtype="https://schema.org/SoftwareApplication">
        <meta itemprop="applicationCategory" content="Developer Tool">
        <div class="tool-icon" style="background:linear-gradient(135deg,#f59e0b,#ef4444);">
          <i data-lucide="hash" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name" itemprop="name">Number &amp; UUID Generator</h3>
          <p class="tool-desc" itemprop="description">
            Generate random data for testing, development, and data science. Supports random integers, floats, arithmetic sequences, UUID v4/v7, Nano IDs, CUIDs, secure passwords, Unix timestamps, hex/binary/base64 strings, and Gaussian-distributed numbers. Export as lines, CSV, JSON, or PHP arrays.
          </p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> UUID v4, v7, Nano ID, CUID</li>
            <li><i data-lucide="check" class="icon-sm"></i> Secure password generator</li>
            <li><i data-lucide="check" class="icon-sm"></i> Gaussian / normal distribution</li>
            <li><i data-lucide="check" class="icon-sm"></i> Export as CSV, JSON, PHP array</li>
          </ul>
          <div class="tool-cta">
            <span class="tool-cta-btn">Generate Numbers <i data-lucide="arrow-right" class="icon-sm"></i></span>
          </div>
        </div>
      </article>

      <!-- Colour Generator -->
      <article class="tool-card" onclick="navigateTo('colorgen')" tabindex="0" role="button" aria-label="Open Colour Generator"
               itemscope itemtype="https://schema.org/SoftwareApplication">
        <meta itemprop="applicationCategory" content="Design Tool">
        <div class="tool-icon" style="background:linear-gradient(135deg,#ec4899,#8b5cf6);">
          <i data-lucide="palette" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name" itemprop="name">Colour Code Generator &amp; Converter</h3>
          <p class="tool-desc" itemprop="description">
            Pick any color with a visual canvas picker and instantly convert between HEX, RGB, HSL, HSB/HSV, and CMYK. Auto-generates tints, shades, complementary, analogous, and triadic palettes. Checks WCAG contrast ratios and exports ready-to-use CSS custom properties.
          </p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> HEX ↔ RGB ↔ HSL ↔ HSB ↔ CMYK</li>
            <li><i data-lucide="check" class="icon-sm"></i> Auto tints, shades &amp; harmonies</li>
            <li><i data-lucide="check" class="icon-sm"></i> WCAG contrast ratio checker</li>
            <li><i data-lucide="check" class="icon-sm"></i> CSS variable export</li>
          </ul>
          <div class="tool-cta">
            <span class="tool-cta-btn">Pick a Color <i data-lucide="arrow-right" class="icon-sm"></i></span>
          </div>
        </div>
      </article>

      <!-- Browser Info -->
      <article class="tool-card" onclick="navigateTo('browser')" tabindex="0" role="button" aria-label="Open Browser Info"
               itemscope itemtype="https://schema.org/SoftwareApplication">
        <meta itemprop="applicationCategory" content="Developer Tool">
        <div class="tool-icon" style="background:linear-gradient(135deg,#10b981,#06b6d4);">
          <i data-lucide="monitor" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name" itemprop="name">Browser &amp; User Agent Analyzer</h3>
          <p class="tool-desc" itemprop="description">
            Instantly detect your current browser name, version, rendering engine, operating system, screen resolution, device pixel ratio, connection type, and WebGL renderer. Also includes a user agent string parser — paste any UA string to identify the browser, OS, and device type.
          </p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> Browser, engine &amp; OS detection</li>
            <li><i data-lucide="check" class="icon-sm"></i> Screen, viewport &amp; DPR info</li>
            <li><i data-lucide="check" class="icon-sm"></i> WebGL renderer fingerprint</li>
            <li><i data-lucide="check" class="icon-sm"></i> UA string parser for any browser</li>
          </ul>
          <div class="tool-cta">
            <span class="tool-cta-btn">Check Browser <i data-lucide="arrow-right" class="icon-sm"></i></span>
          </div>
        </div>
      </article>

      <!-- Website Downloader -->
      <article class="tool-card" onclick="navigateTo('downloader')" tabindex="0" role="button" aria-label="Open Website Downloader"
               itemscope itemtype="https://schema.org/SoftwareApplication">
        <meta itemprop="applicationCategory" content="Developer Tool">
        <div class="tool-icon" style="background:linear-gradient(135deg,#3b5bdb,#4f46e5);">
          <i data-lucide="download" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name" itemprop="name">Website Asset Downloader</h3>
          <p class="tool-desc" itemprop="description">
            Download all assets from any web page — images, CSS, JavaScript, fonts, PDFs, and documents — in a single click. Uses deep scanning to find resources referenced inside CSS and JS files, with CDN fallback, proxy rotation for rate-limited servers, and ZIP export with auto-cleanup.
          </p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> CSS url() and JS import deep scan</li>
            <li><i data-lucide="check" class="icon-sm"></i> 12× parallel download threads</li>
            <li><i data-lucide="check" class="icon-sm"></i> CDN fallback + proxy rotation</li>
            <li><i data-lucide="check" class="icon-sm"></i> ZIP export, 200+ file types</li>
          </ul>
          <div class="tool-cta">
            <span class="tool-cta-btn">Download Assets <i data-lucide="arrow-right" class="icon-sm"></i></span>
          </div>
        </div>
      </article>

      <!-- ══ SECURITY & PRIVACY ══ -->
      <article class="tool-card" onclick="navigateTo('hash')" tabindex="0" role="button" aria-label="Open Hash Generator">
        <div class="tool-icon" style="background:linear-gradient(135deg,#dc2626,#b91c1c);">
          <i data-lucide="lock" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name">Hash Generator</h3>
          <p class="tool-desc">MD5, SHA-1, SHA-256, SHA-512, SHA-3 &amp; HMAC — compare &amp; verify hashes instantly, entirely client-side.</p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> 5 hash algorithms + HMAC</li>
            <li><i data-lucide="check" class="icon-sm"></i> Compare &amp; verify hashes</li>
            <li><i data-lucide="check" class="icon-sm"></i> Runs 100% in your browser</li>
          </ul>
          <div class="tool-cta"><span class="tool-cta-btn">Generate Hash <i data-lucide="arrow-right" class="icon-sm"></i></span></div>
        </div>
      </article>

      <article class="tool-card" onclick="navigateTo('jwt')" tabindex="0" role="button" aria-label="Open JWT Decoder">
        <div class="tool-icon" style="background:linear-gradient(135deg,#7c3aed,#6d28d9);">
          <i data-lucide="key-round" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name">JWT Decoder &amp; Inspector</h3>
          <p class="tool-desc">Paste any JWT — decode header, payload, verify expiry, check claims. Nothing sent to server.</p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> Decode header &amp; payload</li>
            <li><i data-lucide="check" class="icon-sm"></i> Expiry countdown &amp; status</li>
            <li><i data-lucide="check" class="icon-sm"></i> All standard claims displayed</li>
          </ul>
          <div class="tool-cta"><span class="tool-cta-btn">Decode JWT <i data-lucide="arrow-right" class="icon-sm"></i></span></div>
        </div>
      </article>

      <article class="tool-card" onclick="navigateTo('ssl')" tabindex="0" role="button" aria-label="Open SSL Checker">
        <div class="tool-icon" style="background:linear-gradient(135deg,#059669,#047857);">
          <i data-lucide="shield-check" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name">SSL / TLS Certificate Checker</h3>
          <p class="tool-desc">Check cert validity, expiry countdown, issuer, SANs, HSTS status &amp; HTTP/2 support.</p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> Expiry days remaining</li>
            <li><i data-lucide="check" class="icon-sm"></i> Cert chain &amp; issuer info</li>
            <li><i data-lucide="check" class="icon-sm"></i> HSTS &amp; HTTP/2 check</li>
          </ul>
          <div class="tool-cta"><span class="tool-cta-btn">Check SSL <i data-lucide="arrow-right" class="icon-sm"></i></span></div>
        </div>
      </article>

      <article class="tool-card" onclick="navigateTo('secheaders')" tabindex="0" role="button" aria-label="Open Security Headers">
        <div class="tool-icon" style="background:linear-gradient(135deg,#0ea5e9,#0284c7);">
          <i data-lucide="shield-half" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name">HTTP Security Headers</h3>
          <p class="tool-desc">Scan CSP, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy — graded A–F.</p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> A–F security grade</li>
            <li><i data-lucide="check" class="icon-sm"></i> 9 security headers checked</li>
            <li><i data-lucide="check" class="icon-sm"></i> Actionable descriptions</li>
          </ul>
          <div class="tool-cta"><span class="tool-cta-btn">Scan Headers <i data-lucide="arrow-right" class="icon-sm"></i></span></div>
        </div>
      </article>

      <!-- ══ ENCODE & CONVERT ══ -->
      <article class="tool-card" onclick="navigateTo('base64')" tabindex="0" role="button" aria-label="Open Base64 Tool">
        <div class="tool-icon" style="background:linear-gradient(135deg,#f59e0b,#d97706);">
          <i data-lucide="binary" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name">Base64 Encoder / Decoder</h3>
          <p class="tool-desc">Text, URLs and file-to-Base64 conversion. URL-safe &amp; standard variants.</p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> Encode &amp; decode text</li>
            <li><i data-lucide="check" class="icon-sm"></i> File to Base64 support</li>
            <li><i data-lucide="check" class="icon-sm"></i> URL-safe mode</li>
          </ul>
          <div class="tool-cta"><span class="tool-cta-btn">Encode / Decode <i data-lucide="arrow-right" class="icon-sm"></i></span></div>
        </div>
      </article>

      <article class="tool-card" onclick="navigateTo('urlencode')" tabindex="0" role="button" aria-label="Open URL Encoder">
        <div class="tool-icon" style="background:linear-gradient(135deg,#3b5bdb,#2563eb);">
          <i data-lucide="link" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name">URL Encoder / Decoder</h3>
          <p class="tool-desc">Percent-encode, decode, parse query strings &amp; build URLs from parts.</p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> Encode &amp; decode URLs</li>
            <li><i data-lucide="check" class="icon-sm"></i> URL parser with all components</li>
            <li><i data-lucide="check" class="icon-sm"></i> Query param breakdown</li>
          </ul>
          <div class="tool-cta"><span class="tool-cta-btn">Encode URL <i data-lucide="arrow-right" class="icon-sm"></i></span></div>
        </div>
      </article>

      <article class="tool-card" onclick="navigateTo('jsonconvert')" tabindex="0" role="button" aria-label="Open JSON Converter">
        <div class="tool-icon" style="background:linear-gradient(135deg,#ec4899,#db2777);">
          <i data-lucide="shuffle" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name">JSON ↔ YAML ↔ TOML</h3>
          <p class="tool-desc">Convert between formats instantly. Pretty-print, minify &amp; validate JSON, YAML and TOML.</p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> JSON ↔ YAML ↔ TOML</li>
            <li><i data-lucide="check" class="icon-sm"></i> Pretty-print &amp; minify</li>
            <li><i data-lucide="check" class="icon-sm"></i> Syntax error detection</li>
          </ul>
          <div class="tool-cta"><span class="tool-cta-btn">Convert Format <i data-lucide="arrow-right" class="icon-sm"></i></span></div>
        </div>
      </article>

      <article class="tool-card" onclick="navigateTo('csvconvert')" tabindex="0" role="button" aria-label="Open CSV Converter">
        <div class="tool-icon" style="background:linear-gradient(135deg,#10b981,#059669);">
          <i data-lucide="table" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name">CSV / JSON / XML Converter</h3>
          <p class="tool-desc">Paste CSV → get JSON array or XML. Paste JSON → get CSV. Smart column detection.</p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> CSV ↔ JSON ↔ XML</li>
            <li><i data-lucide="check" class="icon-sm"></i> Smart column detection</li>
            <li><i data-lucide="check" class="icon-sm"></i> Pretty &amp; minified output</li>
          </ul>
          <div class="tool-cta"><span class="tool-cta-btn">Convert Data <i data-lucide="arrow-right" class="icon-sm"></i></span></div>
        </div>
      </article>

      <article class="tool-card" onclick="navigateTo('timestamp')" tabindex="0" role="button" aria-label="Open Timestamp Converter">
        <div class="tool-icon" style="background:linear-gradient(135deg,#0ea5e9,#0284c7);">
          <i data-lucide="clock" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name">Unix Timestamp Converter</h3>
          <p class="tool-desc">Convert timestamps ↔ human dates. Live clock, relative time &amp; ISO 8601 output.</p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> Live current timestamp</li>
            <li><i data-lucide="check" class="icon-sm"></i> Timestamp → multiple formats</li>
            <li><i data-lucide="check" class="icon-sm"></i> Date → Unix &amp; ISO 8601</li>
          </ul>
          <div class="tool-cta"><span class="tool-cta-btn">Convert Time <i data-lucide="arrow-right" class="icon-sm"></i></span></div>
        </div>
      </article>

      <!-- ══ DEVELOPER UTILITIES ══ -->
      <article class="tool-card" onclick="navigateTo('regex')" tabindex="0" role="button" aria-label="Open Regex Tester">
        <div class="tool-icon" style="background:linear-gradient(135deg,#8b5cf6,#7c3aed);">
          <i data-lucide="regex" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name">Regex Tester &amp; Explainer</h3>
          <p class="tool-desc">Live regex with match highlighting, group capture display, flags &amp; match statistics.</p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> Live match highlighting</li>
            <li><i data-lucide="check" class="icon-sm"></i> Capture group display</li>
            <li><i data-lucide="check" class="icon-sm"></i> Flag toggles (g, i, m, s, u)</li>
          </ul>
          <div class="tool-cta"><span class="tool-cta-btn">Test Regex <i data-lucide="arrow-right" class="icon-sm"></i></span></div>
        </div>
      </article>

      <article class="tool-card" onclick="navigateTo('diffcheck')" tabindex="0" role="button" aria-label="Open Diff Checker">
        <div class="tool-icon" style="background:linear-gradient(135deg,#f97316,#ea580c);">
          <i data-lucide="diff" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name">Text / Code Diff Checker</h3>
          <p class="tool-desc">Side-by-side or unified diff. Character, word, or line granularity with color-coded changes.</p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> Split &amp; unified views</li>
            <li><i data-lucide="check" class="icon-sm"></i> Char / word / line diff</li>
            <li><i data-lucide="check" class="icon-sm"></i> Added / removed stats</li>
          </ul>
          <div class="tool-cta"><span class="tool-cta-btn">Compare Text <i data-lucide="arrow-right" class="icon-sm"></i></span></div>
        </div>
      </article>

      <article class="tool-card" onclick="navigateTo('cron')" tabindex="0" role="button" aria-label="Open Cron Builder">
        <div class="tool-icon" style="background:linear-gradient(135deg,#6366f1,#4f46e5);">
          <i data-lucide="timer" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name">Cron Expression Builder</h3>
          <p class="tool-desc">Visual cron builder + tester. Shows next 10 run times &amp; explains expression in plain English.</p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> Visual field builder</li>
            <li><i data-lucide="check" class="icon-sm"></i> Next 10 run times</li>
            <li><i data-lucide="check" class="icon-sm"></i> Quick presets</li>
          </ul>
          <div class="tool-cta"><span class="tool-cta-btn">Build Cron <i data-lucide="arrow-right" class="icon-sm"></i></span></div>
        </div>
      </article>

      <article class="tool-card" onclick="navigateTo('lorem')" tabindex="0" role="button" aria-label="Open Lorem Ipsum Generator">
        <div class="tool-icon" style="background:linear-gradient(135deg,#a855f7,#9333ea);">
          <i data-lucide="text" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name">Lorem Ipsum Generator</h3>
          <p class="tool-desc">Paragraphs, sentences, words or lists — Lorem Ipsum &amp; Hipster Ipsum variants.</p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> Paragraphs, sentences, words</li>
            <li><i data-lucide="check" class="icon-sm"></i> Classic &amp; Hipster variants</li>
            <li><i data-lucide="check" class="icon-sm"></i> Customizable count</li>
          </ul>
          <div class="tool-cta"><span class="tool-cta-btn">Generate Text <i data-lucide="arrow-right" class="icon-sm"></i></span></div>
        </div>
      </article>

      <article class="tool-card" onclick="navigateTo('markdown')" tabindex="0" role="button" aria-label="Open Markdown Editor">
        <div class="tool-icon" style="background:linear-gradient(135deg,#1e2736,#374151);">
          <i data-lucide="file-text" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name">Markdown Preview &amp; Editor</h3>
          <p class="tool-desc">Split-pane live Markdown with GitHub Flavored Markdown support. Export to HTML.</p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> Live split-pane preview</li>
            <li><i data-lucide="check" class="icon-sm"></i> GFM tables, code blocks</li>
            <li><i data-lucide="check" class="icon-sm"></i> Export to HTML file</li>
          </ul>
          <div class="tool-cta"><span class="tool-cta-btn">Open Editor <i data-lucide="arrow-right" class="icon-sm"></i></span></div>
        </div>
      </article>

      <!-- ══ CSS & DESIGN ══ -->
      <article class="tool-card" onclick="navigateTo('gradient')" tabindex="0" role="button" aria-label="Open Gradient Generator">
        <div class="tool-icon" style="background:linear-gradient(135deg,#f59e0b,#ec4899);">
          <i data-lucide="paintbrush" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name">CSS Gradient Generator</h3>
          <p class="tool-desc">Visual linear, radial &amp; conic gradient builder. Copy as CSS or Tailwind. Presets included.</p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> Linear, radial &amp; conic</li>
            <li><i data-lucide="check" class="icon-sm"></i> Multi-stop color control</li>
            <li><i data-lucide="check" class="icon-sm"></i> One-click CSS copy</li>
          </ul>
          <div class="tool-cta"><span class="tool-cta-btn">Build Gradient <i data-lucide="arrow-right" class="icon-sm"></i></span></div>
        </div>
      </article>

      <article class="tool-card" onclick="navigateTo('boxshadow')" tabindex="0" role="button" aria-label="Open Box Shadow Builder">
        <div class="tool-icon" style="background:linear-gradient(135deg,#6366f1,#818cf8);">
          <i data-lucide="square-dashed" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name">Box Shadow &amp; Filter Builder</h3>
          <p class="tool-desc">Visual CSS box-shadow builder with layer stacking, blur/spread controls &amp; live preview.</p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> Multi-layer shadows</li>
            <li><i data-lucide="check" class="icon-sm"></i> Inset shadow support</li>
            <li><i data-lucide="check" class="icon-sm"></i> Live preview box</li>
          </ul>
          <div class="tool-cta"><span class="tool-cta-btn">Build Shadow <i data-lucide="arrow-right" class="icon-sm"></i></span></div>
        </div>
      </article>

      <article class="tool-card" onclick="navigateTo('ogpreview')" tabindex="0" role="button" aria-label="Open OG Preview">
        <div class="tool-icon" style="background:linear-gradient(135deg,#3b5bdb,#6366f1);">
          <i data-lucide="image" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name">OG Image &amp; Meta Card Preview</h3>
          <p class="tool-desc">Preview how any URL looks on Twitter/X, Facebook &amp; LinkedIn social cards.</p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> Twitter/X &amp; Facebook previews</li>
            <li><i data-lucide="check" class="icon-sm"></i> All OG &amp; Twitter meta tags</li>
            <li><i data-lucide="check" class="icon-sm"></i> Image, title &amp; description</li>
          </ul>
          <div class="tool-cta"><span class="tool-cta-btn">Preview Card <i data-lucide="arrow-right" class="icon-sm"></i></span></div>
        </div>
      </article>

      <article class="tool-card" onclick="navigateTo('favicon')" tabindex="0" role="button" aria-label="Open Favicon Generator">
        <div class="tool-icon" style="background:linear-gradient(135deg,#f97316,#ea580c);">
          <i data-lucide="star" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name">Favicon Generator</h3>
          <p class="tool-desc">Upload any image → get .ico, 16×16, 32×32, 48×48, 192×192, 512×512 PNGs + HTML snippet.</p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> 7 sizes generated</li>
            <li><i data-lucide="check" class="icon-sm"></i> Download each size</li>
            <li><i data-lucide="check" class="icon-sm"></i> Ready HTML &lt;link&gt; snippet</li>
          </ul>
          <div class="tool-cta"><span class="tool-cta-btn">Generate Favicons <i data-lucide="arrow-right" class="icon-sm"></i></span></div>
        </div>
      </article>

      <!-- ══ NETWORK & PERFORMANCE ══ -->
      <article class="tool-card" onclick="navigateTo('httpinspect')" tabindex="0" role="button" aria-label="Open HTTP Inspector">
        <div class="tool-icon" style="background:linear-gradient(135deg,#0ea5e9,#38bdf8);">
          <i data-lucide="activity" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name">HTTP Response &amp; Headers Inspector</h3>
          <p class="tool-desc">Send requests and inspect status codes, headers, redirect chains, timing &amp; response body.</p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> GET, HEAD &amp; POST support</li>
            <li><i data-lucide="check" class="icon-sm"></i> Full redirect chain</li>
            <li><i data-lucide="check" class="icon-sm"></i> All response headers</li>
          </ul>
          <div class="tool-cta"><span class="tool-cta-btn">Inspect HTTP <i data-lucide="arrow-right" class="icon-sm"></i></span></div>
        </div>
      </article>

      <article class="tool-card" onclick="navigateTo('pagespeed')" tabindex="0" role="button" aria-label="Open Page Speed">
        <div class="tool-icon" style="background:linear-gradient(135deg,#10b981,#14b8a6);">
          <i data-lucide="gauge" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name">Page Speed &amp; Core Web Vitals</h3>
          <p class="tool-desc">Analyze LCP, CLS, INP, TTFB via Google PageSpeed Insights. Mobile + desktop scores.</p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> Performance, SEO, A11y scores</li>
            <li><i data-lucide="check" class="icon-sm"></i> Core Web Vitals (LCP, CLS, INP)</li>
            <li><i data-lucide="check" class="icon-sm"></i> Mobile &amp; desktop strategies</li>
          </ul>
          <div class="tool-cta"><span class="tool-cta-btn">Analyze Speed <i data-lucide="arrow-right" class="icon-sm"></i></span></div>
        </div>
      </article>

      <!-- ══ TEXT & CONTENT ══ -->
      <article class="tool-card" onclick="navigateTo('readability')" tabindex="0" role="button" aria-label="Open Readability Analyzer">
        <div class="tool-icon" style="background:linear-gradient(135deg,#06b6d4,#0891b2);">
          <i data-lucide="book-open" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name">Readability &amp; Content Analyzer</h3>
          <p class="tool-desc">Flesch-Kincaid, Gunning Fog, SMOG score. Word frequency heatmap &amp; sentence length chart.</p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> 4 readability scores</li>
            <li><i data-lucide="check" class="icon-sm"></i> Top keyword frequency</li>
            <li><i data-lucide="check" class="icon-sm"></i> Sentence length analysis</li>
          </ul>
          <div class="tool-cta"><span class="tool-cta-btn">Analyze Text <i data-lucide="arrow-right" class="icon-sm"></i></span></div>
        </div>
      </article>

      <article class="tool-card" onclick="navigateTo('wordcount')" tabindex="0" role="button" aria-label="Open Word Counter">
        <div class="tool-icon" style="background:linear-gradient(135deg,#ec4899,#db2777);">
          <i data-lucide="align-left" style="width:22px;height:22px;color:#fff;"></i>
        </div>
        <div class="tool-body">
          <h3 class="tool-name">Advanced Word &amp; Character Counter</h3>
          <p class="tool-desc">Reading time, speaking time, top keywords, unique words &amp; sentence complexity.</p>
          <ul class="tool-features">
            <li><i data-lucide="check" class="icon-sm"></i> 8 real-time stats</li>
            <li><i data-lucide="check" class="icon-sm"></i> Reading &amp; speaking time</li>
            <li><i data-lucide="check" class="icon-sm"></i> Keyword frequency chart</li>
          </ul>
          <div class="tool-cta"><span class="tool-cta-btn">Count Words <i data-lucide="arrow-right" class="icon-sm"></i></span></div>
        </div>
      </article>

    </div><!-- /tools-grid -->
  </section>

  <!-- ══ HOW IT WORKS ══════════════════════════════════════════════════ -->
  <section class="how-section" aria-labelledby="how-title">
    <div class="section-label">How It Works</div>
    <h2 class="section-title" id="how-title">Simple, Fast, Free</h2>
    <div class="how-grid">
      <div class="how-step">
        <div class="how-num">1</div>
        <h3 class="how-title">Enter Your URL</h3>
        <p class="how-desc">Type or paste any domain or page URL into the tool of your choice. The domain is automatically shared across all network tools so you don't have to retype it.</p>
      </div>
      <div class="how-step">
        <div class="how-num">2</div>
        <h3 class="how-title">Get Instant Results</h3>
        <p class="how-desc">Results appear in seconds — no server queues, no waiting. Our tools query real-time data sources like Google DNS-over-HTTPS and live RDAP registries.</p>
      </div>
      <div class="how-step">
        <div class="how-num">3</div>
        <h3 class="how-title">Act on the Insights</h3>
        <p class="how-desc">Follow the prioritized recommendations, download sitemaps, copy keyword strategies, or export generated assets. Every tool is designed to produce actionable output.</p>
      </div>
    </div>
  </section>

  <!-- ══ FAQ ════════════════════════════════════════════════════════════ -->
  <section class="faq-section" aria-labelledby="faq-title"
           itemscope itemtype="https://schema.org/FAQPage">
    <div class="section-label">FAQ</div>
    <h2 class="section-title" id="faq-title">Frequently Asked Questions</h2>

    <div class="faq-list">

      <details class="faq-item" itemscope itemprop="mainEntity" itemtype="https://schema.org/Question">
        <summary class="faq-q" itemprop="name">Are these tools completely free?</summary>
        <div class="faq-a" itemscope itemprop="acceptedAnswer" itemtype="https://schema.org/Answer">
          <div itemprop="text">Yes. All tools on DEV Toolz Pro are completely free to use with no account, no subscription, and no hidden rate limits on basic use. The site is supported by non-intrusive advertising.</div>
        </div>
      </details>

      <details class="faq-item" itemscope itemprop="mainEntity" itemtype="https://schema.org/Question">
        <summary class="faq-q" itemprop="name">Do you store the URLs or data I enter?</summary>
        <div class="faq-a" itemscope itemprop="acceptedAnswer" itemtype="https://schema.org/Answer">
          <div itemprop="text">No personal data is stored. URLs are used only to perform the requested lookup or crawl and are not logged or retained. The text case converter, code formatter, colour picker, number generator, and QR code tools all run entirely in your browser — nothing leaves your device.</div>
        </div>
      </details>

      <details class="faq-item" itemscope itemprop="mainEntity" itemtype="https://schema.org/Question">
        <summary class="faq-q" itemprop="name">How does the SEO auditor score pages?</summary>
        <div class="faq-a" itemscope itemprop="acceptedAnswer" itemtype="https://schema.org/Answer">
          <div itemprop="text">The SEO score starts at 100 and deductions are applied for critical issues: missing title tag (−20), missing meta description (−20), noindex directive (−30), missing H1 (−15), multiple H1 tags (−10), images missing alt text (−3 each, up to −15), mixed content (−15), and various warnings. Bonus points are added for schema markup. The score gives you a quick health snapshot — not a guarantee of search ranking.</div>
        </div>
      </details>

      <details class="faq-item" itemscope itemprop="mainEntity" itemtype="https://schema.org/Question">
        <summary class="faq-q" itemprop="name">What DNS record types does the lookup tool support?</summary>
        <div class="faq-a" itemscope itemprop="acceptedAnswer" itemtype="https://schema.org/Answer">
          <div itemprop="text">The DNS lookup tool supports A (IPv4), AAAA (IPv6), MX (mail exchange), NS (nameservers), TXT (text records, SPF, DMARC, DKIM), CNAME (aliases), SOA (start of authority), CAA (certificate authority authorization), and SRV (service records). All queries are made via Google DNS-over-HTTPS for accuracy and privacy.</div>
        </div>
      </details>

      <details class="faq-item" itemscope itemprop="mainEntity" itemtype="https://schema.org/Question">
        <summary class="faq-q" itemprop="name">Can I use the QR code generator for commercial purposes?</summary>
        <div class="faq-a" itemscope itemprop="acceptedAnswer" itemtype="https://schema.org/Answer">
          <div itemprop="text">Yes. QR codes generated by this tool are yours to use for any purpose, including commercial use. The SVG and PNG outputs are clean, unbranded files at your chosen resolution.</div>
        </div>
      </details>

      <details class="faq-item" itemscope itemprop="mainEntity" itemtype="https://schema.org/Question">
        <summary class="faq-q" itemprop="name">How is the sitemap.xml generated?</summary>
        <div class="faq-a" itemscope itemprop="acceptedAnswer" itemtype="https://schema.org/Answer">
          <div itemprop="text">After the SEO crawl completes, a sitemap is generated from all discovered pages, priority-ranked by URL depth and content type. You can download it as a standards-compliant sitemap.xml and submit it directly to Google Search Console to improve your site's indexing.</div>
        </div>
      </details>

    </div>
  </section>

</div><!-- /page-home -->

<style>
/* ── Hero ─────────────────────────────────────────────────────── */
.hero-section{text-align:center;padding:clamp(40px,8vw,80px) 0 clamp(32px,6vw,64px);max-width:760px;margin:0 auto;}
.hero-badge{display:inline-flex;align-items:center;gap:7px;background:linear-gradient(135deg,var(--accent),var(--accent-2));color:#fff;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;padding:6px 16px;border-radius:100px;margin-bottom:clamp(16px,3vw,28px);}
.hero-title{font-family:'DM Sans',sans-serif;font-size:clamp(2.2rem,7vw,4rem);font-weight:900;letter-spacing:-.04em;line-height:1.05;color:var(--ink);margin-bottom:clamp(12px,2.5vw,20px);}
.hero-accent{background:linear-gradient(135deg,var(--accent),#818cf8,#a855f7);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;}
.hero-desc{font-size:clamp(14px,2.5vw,17px);color:var(--muted);line-height:1.75;max-width:620px;margin:0 auto clamp(24px,4vw,40px);}
.hero-actions{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin-bottom:clamp(24px,4vw,40px);}
.hero-btn{min-width:180px;}
.hero-btn-sec{background:#fff;color:var(--ink);border:1.5px solid var(--border);}
.hero-btn-sec:hover{background:var(--surface-2);}
.trust-bar{display:flex;flex-wrap:wrap;gap:20px;justify-content:center;}
.trust-item{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;color:var(--muted);}
.trust-item i{color:var(--accent);}

/* ── Section headers ──────────────────────────────────────────── */
.section-label{font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--accent);margin-bottom:8px;}
.section-title{font-family:'DM Sans',sans-serif;font-size:clamp(1.6rem,4vw,2.4rem);font-weight:800;letter-spacing:-.03em;color:var(--ink);margin-bottom:12px;line-height:1.15;}
.section-desc{color:var(--muted);font-size:15px;line-height:1.7;max-width:620px;margin-bottom:clamp(24px,4vw,40px);}

/* ── Tools Section ────────────────────────────────────────────── */
.tools-section{padding:clamp(32px,6vw,64px) 0;}
.tools-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr));gap:20px;}

/* ── Tool Card ────────────────────────────────────────────────── */
.tool-card{background:#fff;border:1.5px solid var(--border);border-radius:20px;padding:24px;cursor:pointer;transition:all .2s;display:flex;flex-direction:column;gap:16px;position:relative;overflow:hidden;}
.tool-card::before{content:'';position:absolute;inset:0;opacity:0;background:linear-gradient(135deg,rgba(59,91,219,.04),rgba(79,70,229,.04));transition:opacity .2s;}
.tool-card:hover{transform:translateY(-3px);box-shadow:0 12px 32px rgba(13,17,23,.1);border-color:rgba(59,91,219,.3);}
.tool-card:hover::before{opacity:1;}
.tool-card:focus{outline:2px solid var(--accent);outline-offset:2px;}
.tool-card.featured{border-color:rgba(59,91,219,.3);background:linear-gradient(145deg,#fff,#f8f9ff);}
.tool-card.featured::after{content:'';position:absolute;top:-1px;left:-1px;right:-1px;height:3px;background:linear-gradient(90deg,var(--accent),var(--accent-2));border-radius:20px 20px 0 0;}
.tool-icon{width:48px;height:48px;border-radius:14px;display:flex;align-items:center;justify-content:center;flex-shrink:0;box-shadow:0 4px 14px rgba(0,0,0,.15);}
.tool-body{display:flex;flex-direction:column;gap:10px;}
.tool-badge{display:inline-block;background:linear-gradient(135deg,var(--accent),var(--accent-2));color:#fff;font-size:10px;font-weight:700;letter-spacing:.06em;padding:3px 10px;border-radius:100px;text-transform:uppercase;width:fit-content;}
.tool-name{font-family:'DM Sans',sans-serif;font-size:17px;font-weight:800;color:var(--ink);letter-spacing:-.02em;line-height:1.2;}
.tool-desc{font-size:13px;color:var(--muted);line-height:1.7;}
.tool-features{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:5px;}
.tool-features li{display:flex;align-items:flex-start;gap:7px;font-size:12px;color:var(--ink-3);font-weight:500;}
.tool-features i{color:var(--success);flex-shrink:0;margin-top:2px;}
.tool-cta{margin-top:4px;}
.tool-cta-btn{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:700;color:var(--accent);}
.tool-cta-btn i{transition:transform .15s;}
.tool-card:hover .tool-cta-btn i{transform:translateX(4px);}

/* ── How it works ─────────────────────────────────────────────── */
.how-section{padding:clamp(32px,6vw,64px) 0;}
.how-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:24px;margin-top:clamp(20px,3vw,36px);}
.how-step{background:#fff;border:1.5px solid var(--border);border-radius:18px;padding:28px 24px;position:relative;}
.how-num{width:40px;height:40px;border-radius:12px;background:linear-gradient(135deg,var(--accent),var(--accent-2));color:#fff;font-size:18px;font-weight:900;display:flex;align-items:center;justify-content:center;margin-bottom:16px;}
.how-title{font-size:16px;font-weight:700;color:var(--ink);margin-bottom:8px;}
.how-desc{font-size:13px;color:var(--muted);line-height:1.7;}

/* ── FAQ ──────────────────────────────────────────────────────── */
.faq-section{padding:clamp(32px,6vw,64px) 0;}
.faq-list{display:flex;flex-direction:column;gap:10px;}
.faq-item{background:#fff;border:1.5px solid var(--border);border-radius:14px;overflow:hidden;transition:border-color .2s;}
.faq-item[open]{border-color:rgba(59,91,219,.3);}
.faq-q{padding:18px 20px;font-size:15px;font-weight:700;color:var(--ink);cursor:pointer;list-style:none;display:flex;justify-content:space-between;align-items:center;gap:12px;}
.faq-q::after{content:'＋';font-size:20px;color:var(--accent);flex-shrink:0;transition:transform .2s;}
.faq-item[open] .faq-q::after{transform:rotate(45deg);}
.faq-a{padding:0 20px 18px;font-size:13px;color:var(--muted);line-height:1.75;}
</style>

    <?php require __DIR__ . '/pages/audit.php'; ?>
    <?php require __DIR__ . '/pages/dns.php'; ?>
    <?php require __DIR__ . '/pages/mx.php'; ?>
    <?php require __DIR__ . '/pages/whois.php'; ?>
    <?php require __DIR__ . '/pages/browser.php'; ?>
    <?php require __DIR__ . '/pages/ip.php'; ?>
    <?php require __DIR__ . '/pages/downloader.php'; ?>
    <?php require __DIR__ . '/pages/caseconvert.php'; ?>
    <?php require __DIR__ . '/pages/qr.php'; ?>
    <?php require __DIR__ . '/pages/codeformat.php'; ?>
    <?php require __DIR__ . '/pages/numgen.php'; ?>
    <?php require __DIR__ . '/pages/colorgen.php'; ?>
    <?php require __DIR__ . '/pages/about.php'; ?>
    <?php require __DIR__ . '/pages/privacy.php'; ?>

    <?php /* ── New Tools ── */ ?>
    <?php require __DIR__ . '/pages/hash.php'; ?>
    <?php require __DIR__ . '/pages/jwt.php'; ?>
    <?php require __DIR__ . '/pages/ssl.php'; ?>
    <?php require __DIR__ . '/pages/secheaders.php'; ?>
    <?php require __DIR__ . '/pages/base64.php'; ?>
    <?php require __DIR__ . '/pages/urlencode.php'; ?>
    <?php require __DIR__ . '/pages/jsonconvert.php'; ?>
    <?php require __DIR__ . '/pages/csvconvert.php'; ?>
    <?php require __DIR__ . '/pages/timestamp.php'; ?>
    <?php require __DIR__ . '/pages/regex.php'; ?>
    <?php require __DIR__ . '/pages/diffcheck.php'; ?>
    <?php require __DIR__ . '/pages/cron.php'; ?>
    <?php require __DIR__ . '/pages/lorem.php'; ?>
    <?php require __DIR__ . '/pages/markdown.php'; ?>
    <?php require __DIR__ . '/pages/gradient.php'; ?>
    <?php require __DIR__ . '/pages/boxshadow.php'; ?>
    <?php require __DIR__ . '/pages/ogpreview.php'; ?>
    <?php require __DIR__ . '/pages/favicon.php'; ?>
    <?php require __DIR__ . '/pages/httpinspect.php'; ?>
    <?php require __DIR__ . '/pages/pagespeed.php'; ?>
    <?php require __DIR__ . '/pages/readability.php'; ?>
    <?php require __DIR__ . '/pages/wordcount.php'; ?>

    <?php require __DIR__ . '/components/google-toolbox.php'; ?>

</div><!-- /page-wrap -->

<!-- ── AdSense: Bottom / In-content slot ── -->
<div id="adsense-bottom" class="adsense-slot" style="max-width:1200px;margin:0 auto 20px;padding:0 clamp(14px,4vw,24px);">
  <ins class="adsbygoogle"
       style="display:block"
       data-ad-client="ca-pub-5885950581818992"
       data-ad-slot="auto"
       data-ad-format="auto"
       data-full-width-responsive="true"></ins>
</div>
<script>
(function() {
  function initBottomAd() {
    var slot = document.getElementById('adsense-bottom');
    if (slot && slot.offsetWidth > 0) {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initBottomAd);
  } else {
    initBottomAd();
  }
})();
</script>

<!-- ── Footer ── -->
<footer class="site-footer" itemscope itemtype="https://schema.org/WPFooter">

  <!-- Brand strip -->
  <div class="footer-brand-strip">
    <div class="footer-brand-inner">
      <div class="footer-brand-left">
        <div class="footer-logo">
          <span class="footer-logo-icon"><i data-lucide="zap" style="width:15px;height:15px;"></i></span>
          DEV Toolz Pro
          <span class="beta-tag">BETA</span>
        </div>
        <p class="footer-tagline">Free, instant developer &amp; SEO tools — no login required.</p>
      </div>
      <div class="footer-social">
        <a href="https://github.com/tricticle"       target="_blank" rel="noopener" aria-label="GitHub"  ><i class="fa-brands fa-github"></i></a>
        <a href="https://x.com/tricticle"            target="_blank" rel="noopener" aria-label="X"       ><i class="fa-brands fa-x-twitter"></i></a>
        <a href="https://t.me/tricticle"             target="_blank" rel="noopener" aria-label="Telegram"><i class="fa-brands fa-telegram"></i></a>
        <a href="https://linkedin.com/in/tricticle"  target="_blank" rel="noopener" aria-label="LinkedIn"><i class="fa-brands fa-linkedin"></i></a>
        <a href="https://facebook.com/tricticle"     target="_blank" rel="noopener" aria-label="Facebook"><i class="fa-brands fa-facebook"></i></a>
        <a href="https://reddit.com/user/tricticle"  target="_blank" rel="noopener" aria-label="Reddit"  ><i class="fa-brands fa-reddit"></i></a>
        <a href="https://youtube.com/@tricticle"     target="_blank" rel="noopener" aria-label="YouTube" ><i class="fa-brands fa-youtube"></i></a>
        <a href="https://replit.com/@tricticle"      target="_blank" rel="noopener" aria-label="Replit"  ><i class="fa-brands fa-replit"></i></a>
      </div>
    </div>
  </div>

  <!-- Tool link grid -->
  <div class="footer-links-wrap">
    <nav class="footer-links-grid" aria-label="Footer navigation">

      <details class="footer-group" open>
        <summary class="footer-group-head">SEO &amp; Domain <i data-lucide="chevron-down" class="fg-chev"></i></summary>
        <div class="footer-group-links">
          <a href="?page=audit"  onclick="return navigateTo('audit')">SEO Analyzer</a>
          <a href="?page=dns"    onclick="return navigateTo('dns')">DNS Lookup</a>
          <a href="?page=mx"     onclick="return navigateTo('mx')">MX Check</a>
          <a href="?page=whois"  onclick="return navigateTo('whois')">WHOIS</a>
          <a href="?page=ip"     onclick="return navigateTo('ip')">IP Info</a>
  
        </div>
      </details>

      <details class="footer-group" open>
        <summary class="footer-group-head">Security <i data-lucide="chevron-down" class="fg-chev"></i></summary>
        <div class="footer-group-links">
          <a href="?page=hash"        onclick="return navigateTo('hash')">Hash Generator</a>
          <a href="?page=jwt"         onclick="return navigateTo('jwt')">JWT Decoder</a>
          <a href="?page=ssl"         onclick="return navigateTo('ssl')">SSL Checker</a>
          <a href="?page=secheaders"  onclick="return navigateTo('secheaders')">Security Headers</a>
          <a href="?page=httpinspect" onclick="return navigateTo('httpinspect')">HTTP Inspector</a>
          <a href="?page=pagespeed"   onclick="return navigateTo('pagespeed')">Page Speed</a>
        </div>
      </details>

      <details class="footer-group" open>
        <summary class="footer-group-head">Encode &amp; Convert <i data-lucide="chevron-down" class="fg-chev"></i></summary>
        <div class="footer-group-links">
          <a href="?page=base64"      onclick="return navigateTo('base64')">Base64</a>
          <a href="?page=urlencode"   onclick="return navigateTo('urlencode')">URL Encoder</a>
          <a href="?page=jsonconvert" onclick="return navigateTo('jsonconvert')">JSON / YAML / TOML</a>
          <a href="?page=csvconvert"  onclick="return navigateTo('csvconvert')">CSV / JSON / XML</a>
          <a href="?page=timestamp"   onclick="return navigateTo('timestamp')">Timestamp</a>
        </div>
      </details>

      <details class="footer-group" open>
        <summary class="footer-group-head">Developer <i data-lucide="chevron-down" class="fg-chev"></i></summary>
        <div class="footer-group-links">
          <a href="?page=codeformat" onclick="return navigateTo('codeformat')">Code Formatter</a>
          <a href="?page=regex"      onclick="return navigateTo('regex')">Regex Tester</a>
          <a href="?page=diffcheck"  onclick="return navigateTo('diffcheck')">Diff Checker</a>
          <a href="?page=cron"       onclick="return navigateTo('cron')">Cron Builder</a>
          <a href="?page=numgen"     onclick="return navigateTo('numgen')">Number Generator</a>
          <a href="?page=downloader" onclick="return navigateTo('downloader')">Asset Downloader</a>
        </div>
      </details>

      <details class="footer-group" open>
        <summary class="footer-group-head">Design &amp; CSS <i data-lucide="chevron-down" class="fg-chev"></i></summary>
        <div class="footer-group-links">
          <a href="?page=colorgen"  onclick="return navigateTo('colorgen')">Colour Picker</a>
          <a href="?page=gradient"  onclick="return navigateTo('gradient')">Gradient Generator</a>
          <a href="?page=boxshadow" onclick="return navigateTo('boxshadow')">Box Shadow</a>
          <a href="?page=ogpreview" onclick="return navigateTo('ogpreview')">OG Preview</a>
          <a href="?page=favicon"   onclick="return navigateTo('favicon')">Favicon Generator</a>
        </div>
      </details>

      <details class="footer-group" open>
        <summary class="footer-group-head">Text &amp; Content <i data-lucide="chevron-down" class="fg-chev"></i></summary>
        <div class="footer-group-links">
          <a href="?page=caseconvert" onclick="return navigateTo('caseconvert')">Case Converter</a>
          <a href="?page=markdown"    onclick="return navigateTo('markdown')">Markdown Editor</a>
          <a href="?page=lorem"       onclick="return navigateTo('lorem')">Lorem Ipsum</a>
          <a href="?page=readability" onclick="return navigateTo('readability')">Readability</a>
          <a href="?page=wordcount"   onclick="return navigateTo('wordcount')">Word Counter</a>
          <a href="?page=qr"          onclick="return navigateTo('qr')">QR Generator</a>
          <a href="?page=browser"     onclick="return navigateTo('browser')">Browser Info</a>
        </div>
      </details>

    </nav>
  </div>

  <!-- Bottom bar -->
  <div class="footer-bottom">
    <div class="footer-bottom-inner">
      <p>&copy; <?= date('Y') ?> DEV Toolz Pro &mdash; Beta. All tools free to use. Maintained by <a href="https://github.com/tricticle" target="_blank" rel="noopener">tricticle</a>.</p>
      <p class="footer-bottom-links">
        <a href="?page=about"   onclick="return navigateTo('about')">About</a>
        <span>&middot;</span>
        <a href="?page=privacy" onclick="return navigateTo('privacy')">Privacy Policy</a>
        <span>&middot;</span>
        <a href="https://developers.google.com/speed/public-dns" target="_blank" rel="noopener">Google DNS</a>
        <span>&middot;</span>
        <a href="https://www.iana.org/rdap" target="_blank" rel="noopener">RDAP</a>
        <span>&middot;</span>
        <a href="https://ipapi.co" target="_blank" rel="noopener">ipapi.co</a>
      </p>
    </div>
  </div>
</footer>

<style>
/* ════════════════════════════════════════
   FOOTER — fully responsive redesign
   ════════════════════════════════════════ */

.site-footer{
  background:#0f1117;
  color:#a0aec0;
  margin-top:clamp(32px,6vw,64px);
  font-size:13px;
}

/* ── Brand strip ──────────────────────── */
.footer-brand-strip{
  border-bottom:1px solid rgba(255,255,255,.07);
  padding:clamp(20px,4vw,32px) clamp(16px,4vw,32px);
}
.footer-brand-inner{
  max-width:1200px;
  margin:0 auto;
  display:flex;
  flex-wrap:wrap;
  align-items:center;
  justify-content:space-between;
  gap:16px;
}
.footer-brand-left{}
.footer-logo{
  display:inline-flex;
  align-items:center;
  gap:8px;
  font-size:17px;
  font-weight:800;
  color:#fff;
  letter-spacing:-.02em;
  margin-bottom:6px;
}
.footer-logo-icon{
  width:28px;height:28px;
  background:linear-gradient(135deg,var(--accent),var(--accent-2));
  border-radius:8px;
  display:inline-flex;align-items:center;justify-content:center;
  flex-shrink:0;
}
.footer-logo-icon i{color:#fff;}
.footer-tagline{
  font-size:12px;
  color:#718096;
  line-height:1.5;
}
.beta-tag{
  font-size:10px;font-weight:700;color:#fff;
  background:#f97316;border-radius:999px;
  padding:2px 7px;margin-left:6px;
  vertical-align:middle;letter-spacing:.07em;text-transform:uppercase;
}

/* Social icon row */
.footer-social{
  display:flex;
  flex-wrap:wrap;
  gap:8px;
  align-items:center;
}
.footer-social a{
  width:34px;height:34px;
  border-radius:8px;
  border:1px solid rgba(255,255,255,.1);
  background:rgba(255,255,255,.04);
  color:#a0aec0;
  display:inline-flex;align-items:center;justify-content:center;
  font-size:14px;
  text-decoration:none;
  transition:all .18s;
}
.footer-social a:hover{
  background:var(--accent);
  border-color:var(--accent);
  color:#fff;
  transform:translateY(-2px);
}

/* ── Tool link grid ───────────────────── */
.footer-links-wrap{
  max-width:1200px;
  margin:0 auto;
  padding:clamp(24px,4vw,40px) clamp(16px,4vw,32px);
}
.footer-links-grid{
  display:grid;
  grid-template-columns:repeat(6,1fr);
  gap:0;
}

/* Each category group */
.footer-group{
  border:none;
  padding:0 20px 0 0;
}
.footer-group:last-child{padding-right:0;}
.footer-group-head{
  list-style:none;
  font-size:10px;
  font-weight:700;
  letter-spacing:.1em;
  text-transform:uppercase;
  color:#e2e8f0;
  padding-bottom:12px;
  margin-bottom:10px;
  border-bottom:1px solid rgba(255,255,255,.07);
  display:flex;
  align-items:center;
  justify-content:space-between;
  cursor:default;
  user-select:none;
}
.footer-group-head::-webkit-details-marker{display:none;}
.fg-chev{
  width:13px;height:13px;
  color:#4a5568;
  display:none; /* hidden on desktop */
}
.footer-group-links{
  display:flex;
  flex-direction:column;
  gap:8px;
}
.footer-group-links a{
  font-size:12.5px;
  color:#718096;
  text-decoration:none;
  line-height:1.4;
  transition:color .15s;
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}
.footer-group-links a:hover{
  color:#a78bfa;
}

/* ── Bottom bar ───────────────────────── */
.footer-bottom{
  border-top:1px solid rgba(255,255,255,.07);
  padding:clamp(12px,2vw,16px) clamp(16px,4vw,32px);
}
.footer-bottom-inner{
  max-width:1200px;
  margin:0 auto;
  display:flex;
  flex-wrap:wrap;
  align-items:center;
  justify-content:space-between;
  gap:8px;
}
.footer-bottom p{font-size:11.5px;color:#4a5568;line-height:1.6;}
.footer-bottom a{color:#718096;text-decoration:none;transition:color .15s;}
.footer-bottom a:hover{color:#a78bfa;}
.footer-bottom-links{display:flex;flex-wrap:wrap;align-items:center;gap:6px;}
.footer-bottom-links span{color:#2d3748;}

/* ── AdSense wrapper ── */
.adsense-slot{background:transparent;}

/* ════════════════════════════════════════
   RESPONSIVE — tablet: 3 columns
   ════════════════════════════════════════ */
@media(max-width:1023px){
  .footer-links-grid{
    grid-template-columns:repeat(3,1fr);
    gap:24px 0;
  }
  .footer-group{padding-right:16px;}
}

/* ════════════════════════════════════════
   RESPONSIVE — mobile: accordion
   ════════════════════════════════════════ */
@media(max-width:639px){
  .footer-brand-inner{flex-direction:column;align-items:flex-start;}
  .footer-social{gap:6px;}
  .footer-social a{width:36px;height:36px;font-size:15px;}

  .footer-links-grid{
    grid-template-columns:1fr;
    gap:0;
  }
  .footer-group{
    padding:0;
    border-bottom:1px solid rgba(255,255,255,.06);
  }
  .footer-group-head{
    cursor:pointer;
    padding:14px 4px;
    margin-bottom:0;
    border-bottom:none;
    font-size:11px;
  }
  .fg-chev{
    display:block;
    transition:transform .22s;
  }
  .footer-group[open] .fg-chev{transform:rotate(180deg);}

  /* When open, animate the links in */
  .footer-group-links{
    padding:4px 4px 16px;
    display:grid;
    grid-template-columns:1fr 1fr;
    gap:10px 12px;
  }
  .footer-group-links a{
    white-space:normal;
    font-size:12px;
  }

  /* Mobile: close all by default (remove 'open') via CSS trick:
     the open attr is set in HTML for desktop; on mobile we close them
     by overriding display. We toggle via JS below. */
  .footer-group:not([open]) .footer-group-links{display:none;}

  .footer-bottom-inner{flex-direction:column;align-items:flex-start;gap:6px;}
  .footer-bottom-links{gap:8px;}
}
</style>

<script>
(function(){
  if(window.innerWidth < 640){
    document.querySelectorAll('.footer-group').forEach(function(d){
      d.removeAttribute('open');
    });
  }
  window.addEventListener('resize',function(){
    var isMobile = window.innerWidth < 640;
    document.querySelectorAll('.footer-group').forEach(function(d){
      if(!isMobile) d.setAttribute('open','');
    });
  },{passive:true});
})();
</script>

<?php require __DIR__ . '/components/modal.php'; ?>

<!-- ════════════════════════════════════════════════════
     JAVASCRIPT  (modular — each file handles one concern)
     ════════════════════════════════════════════════════ -->
<script src="assets/js/router.js"></script>

<script src="assets/js/downloader.js"></script>
<script src="assets/js/audit.js"></script>
<script src="assets/js/dns.js"></script>
<script src="assets/js/mx.js"></script>
<script src="assets/js/whois.js"></script>
<script src="assets/js/browser.js"></script>
<script src="assets/js/ua.js"></script>
<script src="assets/js/ip.js"></script>
<script src="assets/js/caseconvert.js"></script>
<script src="assets/js/qr.js"></script>
<script src="assets/js/codeformat.js"></script>
<script src="assets/js/numgen.js"></script>
<script src="assets/js/colorgen.js"></script>
<script src="assets/js/hash.js"></script>
<script src="assets/js/jwt.js"></script>
<script src="assets/js/ssl.js"></script>
<script src="assets/js/secheaders.js"></script>
<script src="assets/js/base64.js"></script>
<script src="assets/js/urlencode.js"></script>
<script src="assets/js/jsonconvert.js"></script>
<script src="assets/js/csvconvert.js"></script>
<script src="assets/js/timestamp.js"></script>
<script src="assets/js/regex.js"></script>
<script src="assets/js/diffcheck.js"></script>
<script src="assets/js/cron.js"></script>
<script src="assets/js/lorem.js"></script>
<script src="assets/js/markdown.js"></script>
<script src="assets/js/gradient.js"></script>
<script src="assets/js/boxshadow.js"></script>
<script src="assets/js/ogpreview.js"></script>
<script src="assets/js/favicon.js"></script>
<script src="assets/js/httpinspect.js"></script>
<script src="assets/js/pagespeed.js"></script>
<script src="assets/js/readability.js"></script>
<script src="assets/js/wordcount.js"></script>

<!-- ── PWA Install Banner ── -->
<div id="pwaInstallBanner">
    <div class="pwa-icon">
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
    </div>
    <div class="pwa-text">
        <strong>Add to Home Screen</strong>
        <small>Use DEV Toolz Pro like an app</small>
    </div>
    <button class="pwa-btn" id="pwaInstallBtn">Install</button>
    <button class="pwa-dismiss" id="pwaInstallDismiss" aria-label="Dismiss">&#x2715;</button>
</div>

<script>
// ── Service Worker ──
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('/sw.js').catch(function(){});
    });
}

// ── Bottom Nav: bnNav helper ──
function bnNav(page) {
    navigateTo(page);
    document.querySelectorAll('.bn-item[data-page]').forEach(function(el) {
        el.classList.toggle('active', el.dataset.page === page);
    });
    return false;
}

// Keep bottom nav in sync when navigateTo is called directly
(function() {
    var _orig = window.navigateTo;
    if (typeof _orig === 'function') {
        window.navigateTo = function(page) {
            var r = _orig.call(this, page);
            document.querySelectorAll('.bn-item[data-page]').forEach(function(el) {
                el.classList.toggle('active', el.dataset.page === page);
            });
            return r;
        };
    }
})();

// ── Install Modal ──
var deferredPrompt = null;
var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
var isInStandaloneMode = window.navigator.standalone || window.matchMedia('(display-mode: standalone)').matches;

function openInstallModal() {
    var modal = document.getElementById('installModal');
    if (!modal) return;
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';

    // Reset all panels
    document.getElementById('installStepAndroid').style.display = 'none';
    document.getElementById('installStepIOS').style.display = 'none';
    document.getElementById('installStepDesktop').style.display = 'none';

    if (deferredPrompt) {
        document.getElementById('installStepAndroid').style.display = 'block';
    } else if (isIOS) {
        document.getElementById('installStepIOS').style.display = 'block';
    } else {
        document.getElementById('installStepDesktop').style.display = 'block';
    }
}

function closeInstallModal() {
    var modal = document.getElementById('installModal');
    if (modal) modal.style.display = 'none';
    document.body.style.overflow = '';
}

function triggerInstall() {
    if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then(function(choice) {
            if (choice.outcome === 'accepted') closeInstallModal();
            deferredPrompt = null;
        });
    }
}

// Show/hide install button based on installability
function updateInstallUI(canInstall) {
    var bnBtn = document.getElementById('bnInstallBtn');
    var spBtn = document.getElementById('spInstallBtn');
    if (bnBtn) bnBtn.style.display = canInstall ? 'flex' : 'none';
    // Always show in sidebar for iOS too
    if (spBtn) spBtn.style.display = (canInstall || isIOS) ? 'flex' : 'none';
}

// ── PWA Install Banner wiring ──
var banner = document.getElementById('pwaInstallBanner');
var installBtn = document.getElementById('pwaInstallBtn');
var dismissBtn = document.getElementById('pwaInstallDismiss');

installBtn && installBtn.addEventListener('click', function() {
    banner && banner.classList.remove('show');
    if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then(function(choice) {
            if (choice.outcome === 'accepted') {
                deferredPrompt = null;
                updateInstallUI(false);
            }
        });
    }
});

dismissBtn && dismissBtn.addEventListener('click', function() {
    banner && banner.classList.remove('show');
    sessionStorage.setItem('pwaBannerDismissed', '1');
});

window.addEventListener('beforeinstallprompt', function(e) {
    e.preventDefault();
    deferredPrompt = e;
    updateInstallUI(true);
    // Show banner after 3s if not dismissed this session
    if (!sessionStorage.getItem('pwaBannerDismissed') && !isInStandaloneMode) {
        setTimeout(function() { banner && banner.classList.add('show'); }, 3000);
    }
});

window.addEventListener('appinstalled', function() {
    deferredPrompt = null;
    updateInstallUI(false);
    closeInstallModal();
    banner && banner.classList.remove('show');
});

// On iOS, always show install button in sidebar (can't auto-prompt)
if (isIOS && !isInStandaloneMode) {
    updateInstallUI(true);
}

// ── Swipe to open/close side panel ──
(function() {
    var startX = 0, startY = 0, tracking = false;
    document.addEventListener('touchstart', function(e) {
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        tracking = true;
    }, {passive: true});
    document.addEventListener('touchend', function(e) {
        if (!tracking) return;
        tracking = false;
        var dx = e.changedTouches[0].clientX - startX;
        var dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dy) > Math.abs(dx)) return;
        if (dx > 60 && startX < 30) { openSidePanel && openSidePanel(); }
        else if (dx < -60) { closeSidePanel && closeSidePanel(); }
    }, {passive: true});
})();
</script>

</body>
</html>
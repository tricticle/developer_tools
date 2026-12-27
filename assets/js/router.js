// Page router, side panel, global search palette (Ctrl+K / Cmd+K), home catalog & Cobalt field

const TOOL_CATALOG = [
    // SEO & Domain
    { id: 'audit',        label: 'Technical SEO Analyzer',  cat: 'SEO & Domain',     icon: 'search',         desc: 'Deep-crawl meta tags, headings, links, keyword density, and generate XML sitemaps.', kw: 'seo crawl meta audit sitemap broken links' },
    { id: 'robotstxt',    label: 'Robots.txt Generator',    cat: 'SEO & Domain',     icon: 'bot',            desc: 'Build robots.txt rules, block AI crawlers, and test any path against user-agents.', kw: 'robots txt crawler googlebot gptbot seo disallow allow', isNew: true },
    { id: 'schema',       label: 'Schema.org JSON-LD',      cat: 'SEO & Domain',     icon: 'braces',         desc: 'Generate structured JSON-LD markup for Article, FAQ, Product, LocalBusiness, and Breadcrumb.', kw: 'schema json-ld structured data rich snippets seo faq product', isNew: true },
    { id: 'sitemapgen',   label: 'XML Sitemap Generator',   cat: 'SEO & Domain',     icon: 'map',            desc: 'Convert URL lists into valid sitemap.xml files with validation and instant download.', kw: 'sitemap xml url loc seo google search console', isNew: true },
    { id: 'serppreview',  label: 'SERP Snippet Preview',    cat: 'SEO & Domain',     icon: 'search-check',   desc: 'Preview desktop and mobile Google search snippets with title and description pixel counters.', kw: 'serp google snippet preview title meta description seo', isNew: true },
    { id: 'dns',          label: 'DNS Lookup',              cat: 'SEO & Domain',     icon: 'terminal',       desc: 'Inspect A, AAAA, MX, NS, TXT, CNAME, SOA, and CAA records via DNS-over-HTTPS.', kw: 'dns records nameserver cname aaaa txt spf' },
    { id: 'mx',           label: 'Check MX / Email',        cat: 'SEO & Domain',     icon: 'mail-check',     desc: 'Verify MX routing, SPF, DMARC, and DKIM email authentication health.', kw: 'mx email spf dmarc dkim mail' },
    { id: 'whois',        label: 'WHOIS Lookup',            cat: 'SEO & Domain',     icon: 'id-card',        desc: 'Query domain registration, registrar, expiry dates, DNSSEC, and nameservers.', kw: 'whois rdap domain registrar expiry' },
    { id: 'ip',           label: 'IP Address Info',         cat: 'SEO & Domain',     icon: 'wifi',           desc: 'Check your public IPv4/IPv6 address, ISP, geolocation, and network details.', kw: 'ip address geolocation isp ipv4 ipv6' },

    // Security & Privacy
    { id: 'password',     label: 'Password Generator',      cat: 'Security',         icon: 'shield',         desc: 'Generate CSPRNG passwords and measure Shannon entropy and estimated crack time.', kw: 'password generator strength entropy random secret', isNew: true },
    { id: 'csp',          label: 'CSP Builder & Auditor',   cat: 'Security',         icon: 'shield-alert',   desc: 'Compose Content-Security-Policy headers visually and flag risky directives.', kw: 'csp content security policy header xss unsafe-inline', isNew: true },
    { id: 'hmac',         label: 'HMAC Generator & Verify', cat: 'Security',         icon: 'fingerprint',    desc: 'Sign and verify webhooks or payloads using HMAC-SHA256, SHA-384, or SHA-512 locally.', kw: 'hmac sha256 sha512 webhook signature verify secret', isNew: true },
    { id: 'pemdecode',    label: 'PEM / SSH Key Inspector', cat: 'Security',         icon: 'file-key',       desc: 'Inspect X.509 certificates, CSRs, and OpenSSH public keys with SHA-256 fingerprints.', kw: 'pem x509 certificate csr ssh public key fingerprint der', isNew: true },
    { id: 'totp',         label: 'TOTP 2FA Generator',      cat: 'Security',         icon: 'timer-reset',    desc: 'Generate and verify live RFC 6238 6/8-digit 2FA codes from any Base32 secret.', kw: 'totp 2fa otp authenticator base32 rfc6238', isNew: true },
    { id: 'hash',         label: 'Hash Generator',          cat: 'Security',         icon: 'lock',           desc: 'Compute SHA-1, SHA-256, SHA-384, SHA-512, and MD5 digests directly in browser.', kw: 'hash sha256 sha512 md5 checksum digest' },
    { id: 'jwt',          label: 'JWT Decoder',             cat: 'Security',         icon: 'key-round',      desc: 'Decode JSON Web Token headers, payloads, and expiration timestamps locally.', kw: 'jwt token decode bearer claims exp' },
    { id: 'ssl',          label: 'SSL Certificate Checker', cat: 'Security',         icon: 'shield-check',   desc: 'Inspect TLS certificate validity, issuer, SAN hostnames, and expiry countdown.', kw: 'ssl tls certificate https expiry san' },
    { id: 'secheaders',   label: 'Security Headers',        cat: 'Security',         icon: 'shield-half',    desc: 'Audit HSTS, CSP, X-Frame-Options, Referrer-Policy, and CORS protection grades.', kw: 'security headers csp hsts cors xss' },

    // Encode & Convert
    { id: 'base64',       label: 'Base64 Encoder/Decoder',  cat: 'Encode & Convert', icon: 'binary',         desc: 'Encode and decode UTF-8 strings or binary files to and from Base64.', kw: 'base64 encode decode data uri' },
    { id: 'urlencode',    label: 'URL Encoder/Decoder',     cat: 'Encode & Convert', icon: 'link',           desc: 'Escape query components, inspect URL parameters, and decode percent-encoding.', kw: 'url encode decode uri query percent' },
    { id: 'htmlentities', label: 'HTML Entities',           cat: 'Encode & Convert', icon: 'code',           desc: 'Convert special characters to named, decimal, or hex HTML entities and back.', kw: 'html entities escape unescape xss amp lt gt', isNew: true },
    { id: 'jsonconvert',  label: 'JSON / YAML / TOML',      cat: 'Encode & Convert', icon: 'shuffle',        desc: 'Convert structured config formats between JSON, YAML, and TOML cleanly.', kw: 'json yaml toml convert config parser' },
    { id: 'csvconvert',   label: 'CSV / JSON / XML',        cat: 'Encode & Convert', icon: 'table',          desc: 'Transform tabular CSV data into JSON arrays or XML documents and back.', kw: 'csv json xml table convert data' },
    { id: 'timestamp',    label: 'Timestamp Converter',     cat: 'Encode & Convert', icon: 'clock',          desc: 'Translate Unix epoch seconds/milliseconds to ISO-8601, UTC, and local dates.', kw: 'timestamp unix epoch date iso utc time' },

    // Developer
    { id: 'codeformat',   label: 'Code Formatter',          cat: 'Developer',        icon: 'code-2',         desc: 'Beautify, indent, and minify HTML, CSS, JavaScript, JSON, and SQL snippets.', kw: 'format prettify minify beautify html css js json sql' },
    { id: 'uuid',         label: 'UUID / ULID / NanoID',    cat: 'Developer',        icon: 'key',            desc: 'Bulk-generate UUID v4, UUID v7, ULID, and NanoID tokens and decode timestamps.', kw: 'uuid v4 v7 ulid nanoid guid token generator', isNew: true },
    { id: 'jsonpath',     label: 'JSONPath Query Tester',   cat: 'Developer',        icon: 'filter',         desc: 'Query nested JSON payloads with dot, wildcard, index, and array expressions.', kw: 'jsonpath json query filter jq path expression', isNew: true },
    { id: 'curlconvert',  label: 'cURL to Code',            cat: 'Developer',        icon: 'terminal',       desc: 'Convert cURL commands into ready-to-run fetch, Axios, Python, or Go code.', kw: 'curl fetch axios python go requests convert http', isNew: true },
    { id: 'httpref',      label: 'HTTP Status & MIME Ref',  cat: 'Developer',        icon: 'book-marked',    desc: 'Search HTTP status codes, meanings, and common MIME types in one table.', kw: 'http status code 200 404 500 mime content-type', isNew: true },
    { id: 'envdiff',      label: '.env Diff & Validator',   cat: 'Developer',        icon: 'file-diff',      desc: 'Compare .env.example against .env to catch missing, empty, or extra variables.', kw: 'env dotenv diff validator missing keys config', isNew: true },
    { id: 'dockerconvert',label: 'Docker Run → Compose',    cat: 'Developer',        icon: 'container',      desc: 'Convert docker run flags into clean docker-compose.yml service definitions.', kw: 'docker run compose yaml container ports volumes', isNew: true },
    { id: 'regex',        label: 'Regex Tester',            cat: 'Developer',        icon: 'regex',          desc: 'Test regular expressions with flags, live match highlights, and capture groups.', kw: 'regex regexp pattern match test replace' },
    { id: 'diffcheck',    label: 'Diff Checker',            cat: 'Developer',        icon: 'diff',           desc: 'Compare two text or code snippets side-by-side to spot added and removed lines.', kw: 'diff compare text code lines merge' },
    { id: 'cron',         label: 'Cron Builder',            cat: 'Developer',        icon: 'timer',          desc: 'Build cron schedules visually and preview human-readable run intervals.', kw: 'cron schedule crontab interval timer' },
    { id: 'chmod',        label: 'Chmod Calculator',        cat: 'Developer',        icon: 'terminal-square', desc: 'Convert Unix file permissions between octal (755), symbolic (rwxr-xr-x), and matrix.', kw: 'chmod unix linux permissions octal rwx', isNew: true },
    { id: 'numgen',       label: 'Number Generator',        cat: 'Developer',        icon: 'hash',           desc: 'Generate random integers, UUIDs, sequences, and unique sample sets.', kw: 'number random uuid generator range' },
    { id: 'downloader',   label: 'Website Downloader',      cat: 'Developer',        icon: 'download',       desc: 'Crawl and package public website pages and assets into a downloadable ZIP.', kw: 'website downloader mirror zip crawl assets' },

    // Network
    { id: 'cidr',         label: 'CIDR / Subnet Calculator', cat: 'Network',         icon: 'network',        desc: 'Calculate IPv4 network, broadcast, wildcard mask, host range, and binary masks.', kw: 'cidr subnet ipv4 ip mask network broadcast', isNew: true },
    { id: 'httpinspect',  label: 'HTTP Inspector',          cat: 'Network',          icon: 'activity',       desc: 'Send GET/HEAD/POST probes and inspect status codes, redirect chains, and headers.', kw: 'http headers status redirect curl probe' },
    { id: 'pagespeed',    label: 'Page Speed & Vitals',     cat: 'Network',          icon: 'gauge',          desc: 'Estimate Core Web Vitals, HTML weight, accessibility, and SEO readiness scores.', kw: 'pagespeed performance vitals lcp cls ttfb' },
    { id: 'browser',      label: 'Browser & UA',            cat: 'Network',          icon: 'monitor',        desc: 'Inspect your user-agent string, screen DPR, viewport, and browser capabilities.', kw: 'browser user agent ua screen device viewport' },

    // CSS & Design
    { id: 'colorgen',     label: 'Colour Generator',        cat: 'CSS & Design',     icon: 'palette',        desc: 'Pick colors and convert accurately across HEX, RGB, HSL, and palette harmonies.', kw: 'color colour hex rgb hsl picker palette' },
    { id: 'gradient',     label: 'CSS Gradient Generator',  cat: 'CSS & Design',     icon: 'paintbrush',     desc: 'Compose linear, radial, and conic CSS gradients with live preview and copy.', kw: 'css gradient linear radial conic background' },
    { id: 'boxshadow',    label: 'Box Shadow Builder',      cat: 'CSS & Design',     icon: 'square-dashed',  desc: 'Design layered CSS box shadows visually and copy clean stylesheet rules.', kw: 'css box shadow elevation blur spread' },
    { id: 'borderradius', label: 'Border Radius & Clip',    cat: 'CSS & Design',     icon: 'shapes',         desc: 'Design per-corner border-radius or polygon clip-path shapes with live CSS output.', kw: 'css border radius clip-path polygon hexagon chamfer', isNew: true },
    { id: 'contrast',     label: 'WCAG Contrast Checker',   cat: 'CSS & Design',     icon: 'contrast',       desc: 'Verify foreground/background color contrast against WCAG AA and AAA thresholds.', kw: 'wcag contrast accessibility color aa aaa ratio', isNew: true },
    { id: 'svgopt',       label: 'SVG Optimizer & URI',     cat: 'CSS & Design',     icon: 'file-code',      desc: 'Strip metadata from SVGs, preview savings, and convert to CSS/Base64 data URIs.', kw: 'svg optimize minify data uri base64 css icon', isNew: true },
    { id: 'imgcompress',  label: 'Image Compressor',        cat: 'CSS & Design',     icon: 'image-down',     desc: 'Resize and compress images to WebP, JPEG, or PNG directly in your browser.', kw: 'image compress resize webp jpeg png canvas optimizer', isNew: true },
    { id: 'cssunits',     label: 'CSS Units & clamp()',     cat: 'CSS & Design',     icon: 'ruler',          desc: 'Convert px, rem, pt, vw, vh, and generate fluid CSS clamp() typography rules.', kw: 'css px rem em vw vh clamp fluid typography', isNew: true },
    { id: 'ogpreview',    label: 'OG Image Preview',        cat: 'CSS & Design',     icon: 'image',          desc: 'Fetch Open Graph and Twitter Card tags and preview how links render on social.', kw: 'open graph og twitter card meta preview' },
    { id: 'favicon',      label: 'Favicon Generator',       cat: 'CSS & Design',     icon: 'star',           desc: 'Generate clean SVG/PNG favicons and copy ready-to-paste HTML link markup.', kw: 'favicon icon png svg apple-touch-icon' },

    // Text & Utilities
    { id: 'caseconvert',  label: 'Text Case Converter',     cat: 'Text',             icon: 'case-sensitive', desc: 'Convert strings between camelCase, snake_case, kebab-case, Title Case, and more.', kw: 'case convert camel snake kebab upper lower' },
    { id: 'markdown',     label: 'Markdown Editor',         cat: 'Text',             icon: 'file-text',      desc: 'Write Markdown with live formatted HTML preview and copy rendered output.', kw: 'markdown md preview editor html' },
    { id: 'lorem',        label: 'Lorem Ipsum Generator',   cat: 'Text',             icon: 'text',           desc: 'Generate placeholder paragraphs, sentences, or words for design mockups.', kw: 'lorem ipsum placeholder dummy text' },
    { id: 'readability',  label: 'Readability Analyzer',    cat: 'Text',             icon: 'book-open',      desc: 'Compute Flesch-Kincaid reading ease, grade level, and sentence complexity.', kw: 'readability flesch kincaid grade text' },
    { id: 'wordcount',    label: 'Word Counter',            cat: 'Text',             icon: 'align-left',     desc: 'Count words, characters, sentences, paragraphs, and estimated reading time.', kw: 'word count character sentence reading time' },
    { id: 'qr',           label: 'QR Code Generator',       cat: 'Text',             icon: 'qr-code',        desc: 'Generate downloadable QR codes for URLs, Wi-Fi credentials, email, and text.', kw: 'qr code wifi url png generator' },

    // Finance & Business
    { id: 'gstcalc',          label: 'GST / VAT / Tax Calc',    cat: 'Finance',          icon: 'receipt',          desc: 'Add or reverse-calculate GST, VAT, or sales tax with CGST/SGST split breakdown.', kw: 'gst vat sales tax inclusive exclusive calculator', isNew: true },
    { id: 'margincalc',       label: 'Discount, Markup & Margin', cat: 'Finance',        icon: 'percent',          desc: 'Calculate stacked discounts, sale prices, profit margin %, and markup %.', kw: 'discount sale price markup margin profit retail', isNew: true },
    { id: 'emicalc',          label: 'Loan / EMI & Mortgage',   cat: 'Finance',          icon: 'landmark',         desc: 'Compute monthly loan payments, total interest, and year-by-year payoff schedule.', kw: 'loan emi mortgage interest amortization payment', isNew: true },
    { id: 'compound',         label: 'Compound Interest & SIP', cat: 'Finance',          icon: 'trending-up',      desc: 'Project lump-sum and monthly SIP investment growth with ROI breakdown.', kw: 'compound interest sip investment savings growth', isNew: true },
    { id: 'breakeven',        label: 'Break-Even & ROI Calc',   cat: 'Finance',          icon: 'scale',            desc: 'Find break-even units, revenue threshold, net profit, and return on investment.', kw: 'break even roi contribution margin profit cost', isNew: true },
    { id: 'salarycalc',       label: 'Salary & Hourly Calc',    cat: 'Finance',          icon: 'wallet',           desc: 'Convert annual, monthly, weekly, daily, and hourly pay with optional tax estimate.', kw: 'salary hourly wage annual paycheck overtime', isNew: true },
    { id: 'invoice',          label: 'Invoice & Quote Builder', cat: 'Finance',          icon: 'file-spreadsheet', desc: 'Build clean itemized invoices with tax/discount totals, print, or export HTML.', kw: 'invoice quote billing pdf print receipt business', isNew: true },
    { id: 'billsplit',        label: 'Tip & Bill Splitter',     cat: 'Finance',          icon: 'utensils',         desc: 'Split restaurant or team bills evenly with optional tip and tax percentages.', kw: 'tip bill split restaurant group share', isNew: true },
    { id: 'freelancerate',    label: 'Freelance Rate Calc',     cat: 'Finance',          icon: 'briefcase',        desc: 'Calculate your minimum hourly and day rate from target income, taxes, and expenses.', kw: 'freelance hourly day rate pricing consultant', isNew: true },
    { id: 'subscriptioncalc', label: 'Burn Rate & Runway',      cat: 'Finance',          icon: 'flame',            desc: 'Estimate net monthly burn, cash runway months, and growth break-even timeline.', kw: 'saas burn rate runway cashflow startup mrr', isNew: true },

    // Date & Time
    { id: 'agecalc',          label: 'Age Calculator',          cat: 'Date & Time',      icon: 'cake',             desc: 'Calculate exact age in years, months, days, total days lived, and next birthday.', kw: 'age birthday dob years months days countdown', isNew: true },
    { id: 'datediff',         label: 'Date Diff & Biz Days',    cat: 'Date & Time',      icon: 'calendar-range',   desc: 'Count total or weekday-only business days between dates, or add/subtract days.', kw: 'date difference business days working days add subtract', isNew: true },
    { id: 'timezone',         label: 'Time Zone Planner',       cat: 'Date & Time',      icon: 'globe',            desc: 'Compare meeting times across global cities with live working-hours indicators.', kw: 'time zone converter meeting planner utc est pst ist', isNew: true },
    { id: 'timesheet',        label: 'Timesheet & Work Hours',  cat: 'Date & Time',      icon: 'calendar-clock',   desc: 'Sum weekly shift hours minus breaks with automatic overtime pay calculation.', kw: 'timesheet work hours shift break overtime payroll', isNew: true },
    { id: 'pomodoro',         label: 'Pomodoro & Stopwatch',    cat: 'Date & Time',      icon: 'timer',            desc: 'Focus timer with 25/5/15 presets plus a millisecond lap stopwatch in one view.', kw: 'pomodoro focus timer stopwatch lap countdown', isNew: true },
    { id: 'workdays',         label: 'Week # & Countdown',      cat: 'Date & Time',      icon: 'calendar-days',    desc: 'Check ISO week number, day of year, quarter progress, and event countdowns.', kw: 'iso week number quarter countdown day of year', isNew: true },

    // Everyday & Office
    { id: 'percentcalc',      label: 'Percentage Calculator',   cat: 'Everyday & Office', icon: 'calculator',      desc: 'Solve X% of Y, ratios, percentage change, and increase/decrease calculations fast.', kw: 'percentage math ratio change increase decrease', isNew: true },
    { id: 'unitconvert',      label: 'Unit Converter',          cat: 'Everyday & Office', icon: 'arrow-left-right', desc: 'Convert length, weight, temperature, data size, area, and speed units instantly.', kw: 'unit converter length weight temp kg lb km mi gb mb', isNew: true },
    { id: 'numwords',         label: 'Number to Words',         cat: 'Everyday & Office', icon: 'spell-check',     desc: 'Convert check or invoice numbers into plain, USD, EUR, or INR written English words.', kw: 'number to words check cheque invoice amount spelling', isNew: true },
    { id: 'fuelcalc',         label: 'Fuel Cost & Trip Calc',   cat: 'Everyday & Office', icon: 'fuel',            desc: 'Estimate fuel required, trip cost, cost per mile/km, and cost per passenger.', kw: 'fuel gas mileage trip cost mpg kmpl travel', isNew: true },
    { id: 'gpacalc',          label: 'GPA & Weighted Average',  cat: 'Everyday & Office', icon: 'graduation-cap',  desc: 'Compute weighted averages, KPI scores, letter grades, and 4.0 GPA scale values.', kw: 'gpa grade weighted average kpi score calculator', isNew: true },
    { id: 'aspectratio',      label: 'Aspect Ratio & Scale',    cat: 'Everyday & Office', icon: 'maximize-2',      desc: 'Find simplified aspect ratios, pixel counts, and proportional resize dimensions.', kw: 'aspect ratio 16:9 4:3 resize image video scale', isNew: true },
    { id: 'barcode',          label: 'Barcode Generator',       cat: 'Everyday & Office', icon: 'barcode',         desc: 'Generate Code 128 and EAN-13 barcodes locally and export sharp SVG or PNG files.', kw: 'barcode code128 ean13 upc inventory sku label', isNew: true },
    { id: 'emailsig',         label: 'Email Signature Builder', cat: 'Everyday & Office', icon: 'mail',            desc: 'Design a clean corporate HTML email signature with live preview and copy markup.', kw: 'email signature html gmail outlook business card', isNew: true },
    { id: 'sigpad',           label: 'Digital Signature Pad',   cat: 'Everyday & Office', icon: 'pen-tool',        desc: 'Draw smooth handwritten signatures and download transparent or white PNG files.', kw: 'signature pad draw sign png transparent document', isNew: true },
    { id: 'meetingcost',      label: 'Meeting Cost Calc',       cat: 'Everyday & Office', icon: 'users',           desc: 'Estimate total and annual meeting costs or track live spend per second.', kw: 'meeting cost attendees salary hourly rate live', isNew: true },
    { id: 'quicktotals',      label: 'Quick Totals Sheet',      cat: 'Everyday & Office', icon: 'sigma',           desc: 'Paste expense lists or columns to compute sum, tax total, average, median, and min/max.', kw: 'sum totals expense sheet average median numbers csv', isNew: true },
    { id: 'checklist',        label: 'Daily Checklist & Notes', cat: 'Everyday & Office', icon: 'check-square',    desc: 'Track daily tasks and scratchpad notes saved locally in your browser storage.', kw: 'checklist todo tasks notes scratchpad daily local', isNew: true },

    // Images & Media
    { id: 'img2pdf',          label: 'Images to PDF Builder',   cat: 'Images & Media',   icon: 'file-plus-2',     desc: 'Drop multiple JPG, PNG, or WebP images, reorder pages, and export one clean PDF.', kw: 'images to pdf jpg png webp merge combine export pdf', isNew: true },
    { id: 'imageresize',      label: 'Image Resize & Crop',     cat: 'Images & Media',   icon: 'crop',            desc: 'Resize to exact pixels, crop by aspect ratio, rotate, flip, and export PNG/JPG/WebP.', kw: 'image resize crop rotate flip aspect ratio photo editor', isNew: true },
    { id: 'paletteextract',   label: 'Photo Palette Extractor', cat: 'Images & Media',   icon: 'pipette',         desc: 'Upload any photo to extract dominant HEX/RGB color swatches and CSS variables.', kw: 'color palette extractor image photo dominant hex rgb', isNew: true },
    { id: 'ogmaker',          label: 'Social Banner / OG Maker', cat: 'Images & Media',  icon: 'layout-template', desc: 'Design 1200×630 OG cards, thumbnails, and announcements and download crisp PNGs.', kw: 'og image banner social card thumbnail generator png', isNew: true },
    { id: 'videoframe',       label: 'Video Frame Grabber',     cat: 'Images & Media',   icon: 'film',            desc: 'Open any local video file, step to an exact timestamp, and save full-res PNG stills.', kw: 'video frame screenshot snapshot capture png thumbnail', isNew: true },
];

const CATEGORIES = ['All', 'SEO & Domain', 'Security', 'Encode & Convert', 'Developer', 'Network', 'CSS & Design', 'Images & Media', 'Text', 'Finance', 'Date & Time', 'Everyday & Office'];

const PAGE_META = {
    home:    { label: 'All Tools',      icon: 'home' },
    about:   { label: 'About',          icon: 'info' },
    privacy: { label: 'Privacy Policy', icon: 'shield-check' },
};
TOOL_CATALOG.forEach((t) => {
    PAGE_META[t.id] = { label: t.label, icon: t.icon };
});

let currentPage = 'home';
let _syncLock = false;
let _homeActiveCat = 'All';
let _homeQuery = '';
let _cmdSelectedIdx = 0;
let _cmdMatches = TOOL_CATALOG.slice();

function refreshIcons() {
    if (typeof lucide !== 'undefined' && typeof lucide.createIcons === 'function') {
        lucide.createIcons();
    }
}

function stripToDomain(val) {
    return val
        .replace(/^https?:\/\//i, '')
        .replace(/^www\./i, '')
        .split('/')[0]
        .split('?')[0]
        .split('#')[0]
        .trim()
        .toLowerCase();
}

function syncDomainInput(inputId) {
    if (_syncLock) return;
    const el = document.getElementById(inputId);
    if (!el) return;

    let val = el.value;
    if (val.includes('://')) {
        val = stripToDomain(val);
        _syncLock = true;
        el.value = val;
        el.setSelectionRange(val.length, val.length);
        _syncLock = false;
    }

    val = el.value.trim();
    if (!val) return;

    _syncLock = true;
    ['targetUrl', 'dnsInput', 'mxInput', 'whoisInput'].forEach((id) => {
        if (id === inputId) return;
        const other = document.getElementById(id);
        if (other) other.value = val;
    });
    _syncLock = false;
}

function navigateTo(page, pushState = true) {
    if (!PAGE_META[page]) page = 'home';
    currentPage = page;

    document.querySelectorAll('.page-section').forEach((s) => s.classList.remove('active'));
    const section = document.getElementById('page-' + page);
    if (section) section.classList.add('active');

    const bcName = document.getElementById('bcPageName');
    if (bcName) bcName.textContent = PAGE_META[page].label;

    document.querySelectorAll('.sp-item[data-page]').forEach((a) => {
        a.classList.toggle('active', a.getAttribute('data-page') === page);
    });
    document.querySelectorAll('.bn-item[data-page]').forEach((a) => {
        a.classList.toggle('active', a.getAttribute('data-page') === page);
    });

    if (pushState) {
        const url = new URL(window.location.href);
        if (page === 'home') {
            url.searchParams.delete('page');
        } else {
            url.searchParams.set('page', page);
        }
        history.pushState({ page }, '', url.toString());
    }

    if (page === 'browser') {
        if (typeof loadBrowserInfo === 'function') loadBrowserInfo();
        if (typeof loadMyUA === 'function') loadMyUA();
    }
    if (page === 'ip' && typeof loadIpInfo === 'function') loadIpInfo();
    if (page === 'colorgen') {
        setTimeout(() => {
            if (typeof cgDrawCanvas === 'function') cgDrawCanvas();
            if (typeof cgSyncAll === 'function') cgSyncAll();
        }, 50);
    }

    const domainIds = ['targetUrl', 'dnsInput', 'mxInput', 'whoisInput'];
    let currentDomain = '';
    for (const id of domainIds) {
        const el = document.getElementById(id);
        if (el && el.value.trim()) { currentDomain = stripToDomain(el.value.trim()); break; }
    }
    if (currentDomain) {
        domainIds.forEach((id) => {
            const el = document.getElementById(id);
            if (el) el.value = currentDomain;
        });
    }

    closeSidePanel();
    closeGlobalSearch();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    refreshIcons();
    return false;
}

function toggleSidePanel() {
    const panel = document.getElementById('sidePanel');
    const overlay = document.getElementById('sidePanelOverlay');
    if (!panel || !overlay) return;
    if (panel.classList.contains('open')) {
        closeSidePanel();
    } else {
        panel.classList.add('open');
        overlay.classList.add('open');
        refreshIcons();
    }
}

function openSidePanel() {
    const panel = document.getElementById('sidePanel');
    const overlay = document.getElementById('sidePanelOverlay');
    if (!panel || !overlay) return;
    panel.classList.add('open');
    overlay.classList.add('open');
    refreshIcons();
}

function closeSidePanel() {
    document.getElementById('sidePanel')?.classList.remove('open');
    document.getElementById('sidePanelOverlay')?.classList.remove('open');
}

function getPageFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const p = params.get('page');
    return PAGE_META[p] ? p : 'home';
}

window.addEventListener('popstate', (e) => {
    const page = (e.state && e.state.page) || getPageFromUrl();
    navigateTo(page, false);
});

// ═══════════════════════════════════════════════════════════════════════════
//  HOME SEARCH + CATEGORY FILTER + GRID
// ═══════════════════════════════════════════════════════════════════════════
function matchesTool(tool, query) {
    if (!query) return true;
    const q = query.toLowerCase().trim();
    return tool.label.toLowerCase().includes(q)
        || tool.cat.toLowerCase().includes(q)
        || tool.desc.toLowerCase().includes(q)
        || tool.kw.toLowerCase().includes(q)
        || tool.id.toLowerCase().includes(q);
}

function renderHomeFilterTray() {
    const tray = document.getElementById('homeFilterTray');
    if (!tray) return;
    tray.innerHTML = '';
    CATEGORIES.forEach((cat) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cb-filter-btn' + (cat === _homeActiveCat ? ' active' : '');
        btn.textContent = cat;
        btn.addEventListener('click', () => {
            _homeActiveCat = cat;
            tray.querySelectorAll('.cb-filter-btn').forEach((b) => b.classList.toggle('active', b === btn));
            renderHomeToolsGrid();
        });
        tray.appendChild(btn);
    });
}

function renderHomeToolsGrid() {
    const grid = document.getElementById('homeToolsGrid');
    const countEl = document.getElementById('homeResultCount');
    const clearBtn = document.getElementById('homeSearchClear');
    if (!grid) return;

    if (clearBtn) clearBtn.classList.toggle('visible', _homeQuery.trim().length > 0);

    const list = TOOL_CATALOG.filter((tool) => {
        const catOk = _homeActiveCat === 'All' || tool.cat === _homeActiveCat;
        return catOk && matchesTool(tool, _homeQuery);
    });

    if (countEl) {
        countEl.textContent = `${list.length} of ${TOOL_CATALOG.length} tools`;
    }

    grid.innerHTML = '';
    if (!list.length) {
        const empty = document.createElement('div');
        empty.className = 'cb-no-results';
        empty.innerHTML = 'No tools match your search. Try another keyword or switch category to <strong>All</strong>.';
        grid.appendChild(empty);
        return;
    }

    list.forEach((tool) => {
        const card = document.createElement('a');
        card.href = `?page=${tool.id}`;
        card.className = 'cb-tool-card';
        card.setAttribute('data-tool-id', tool.id);
        card.addEventListener('click', (e) => {
            e.preventDefault();
            navigateTo(tool.id);
        });

        const head = document.createElement('div');
        head.className = 'cb-tool-head';

        const iconBox = document.createElement('span');
        iconBox.className = 'cb-tool-icon';
        iconBox.innerHTML = `<i data-lucide="${tool.icon}"></i>`;

        const cat = document.createElement('span');
        cat.className = 'cb-tool-cat';
        if (tool.isNew) {
            cat.className = 'cb-tool-new';
            cat.textContent = 'New';
        } else {
            cat.textContent = tool.cat;
        }
        head.appendChild(iconBox);
        head.appendChild(cat);

        const title = document.createElement('h3');
        title.className = 'cb-tool-title';
        title.textContent = tool.label;

        const desc = document.createElement('p');
        desc.className = 'cb-tool-desc';
        desc.textContent = tool.desc;

        const foot = document.createElement('div');
        foot.className = 'cb-tool-foot';
        foot.innerHTML = '<span>Open tool</span><i data-lucide="arrow-right" style="width:14px;height:14px;"></i>';

        card.appendChild(head);
        card.appendChild(title);
        card.appendChild(desc);
        card.appendChild(foot);
        grid.appendChild(card);
    });

    refreshIcons();
}

function clearHomeSearch() {
    const input = document.getElementById('homeToolSearch');
    if (input) input.value = '';
    _homeQuery = '';
    _homeActiveCat = 'All';
    renderHomeFilterTray();
    renderHomeToolsGrid();
    input?.focus();
}

// ═══════════════════════════════════════════════════════════════════════════
//  SIDEBAR SEARCH FILTER
// ═══════════════════════════════════════════════════════════════════════════
function filterSidebarTools(query) {
    const q = String(query || '').toLowerCase().trim();
    const items = document.querySelectorAll('#sidePanel .sp-item[data-page]');
    items.forEach((a) => {
        const pid = a.getAttribute('data-page');
        if (!q || pid === 'home') {
            a.classList.remove('is-hidden');
            return;
        }
        const meta = TOOL_CATALOG.find((t) => t.id === pid);
        const text = (a.textContent + ' ' + (meta ? `${meta.cat} ${meta.desc} ${meta.kw}` : '')).toLowerCase();
        a.classList.toggle('is-hidden', !text.includes(q));
    });

    // Hide empty section headers & dividers when filtering
    const nav = document.querySelector('#sidePanel .sp-nav');
    if (!nav) return;
    const labels = nav.querySelectorAll('.sp-label');
    labels.forEach((label) => {
        let next = label.nextElementSibling;
        let hasVisible = false;
        while (next && !next.classList.contains('sp-label') && !next.classList.contains('sp-divider')) {
            if (next.classList.contains('sp-item') && !next.classList.contains('is-hidden')) {
                hasVisible = true;
            }
            next = next.nextElementSibling;
        }
        label.classList.toggle('is-hidden', Boolean(q) && !hasVisible);
    });
    nav.querySelectorAll('.sp-divider').forEach((d) => {
        d.classList.toggle('is-hidden', Boolean(q));
    });
}

// ═══════════════════════════════════════════════════════════════════════════
//  GLOBAL COMMAND SEARCH PALETTE (Ctrl+K / Cmd+K)
// ═══════════════════════════════════════════════════════════════════════════
function openGlobalSearch() {
    const overlay = document.getElementById('globalSearchOverlay');
    const input = document.getElementById('globalSearchInput');
    if (!overlay || !input) return;
    overlay.classList.add('open');
    input.value = '';
    _cmdSelectedIdx = 0;
    renderGlobalSearchResults('');
    setTimeout(() => input.focus(), 10);
}

function closeGlobalSearch() {
    const overlay = document.getElementById('globalSearchOverlay');
    if (overlay) overlay.classList.remove('open');
}

function renderGlobalSearchResults(query) {
    const list = document.getElementById('globalSearchResults');
    if (!list) return;
    _cmdMatches = TOOL_CATALOG.filter((t) => matchesTool(t, query));
    if (_cmdSelectedIdx >= _cmdMatches.length) _cmdSelectedIdx = 0;

    list.innerHTML = '';
    if (!_cmdMatches.length) {
        const empty = document.createElement('div');
        empty.className = 'cb-cmd-empty';
        empty.textContent = 'No matching tools found.';
        list.appendChild(empty);
        return;
    }

    _cmdMatches.forEach((tool, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cb-cmd-item' + (idx === _cmdSelectedIdx ? ' is-selected' : '');
        btn.addEventListener('click', () => navigateTo(tool.id));
        btn.addEventListener('mouseenter', () => {
            _cmdSelectedIdx = idx;
            list.querySelectorAll('.cb-cmd-item').forEach((el, i) => el.classList.toggle('is-selected', i === idx));
        });

        const left = document.createElement('div');
        left.className = 'cb-cmd-item-left';

        const iconBox = document.createElement('span');
        iconBox.className = 'cb-cmd-item-icon';
        iconBox.innerHTML = `<i data-lucide="${tool.icon}"></i>`;

        const text = document.createElement('div');
        text.className = 'cb-cmd-item-text';
        const name = document.createElement('div');
        name.className = 'cb-cmd-item-name';
        name.textContent = tool.label;
        const desc = document.createElement('div');
        desc.className = 'cb-cmd-item-desc';
        desc.textContent = tool.desc;
        text.appendChild(name);
        text.appendChild(desc);

        left.appendChild(iconBox);
        left.appendChild(text);

        const cat = document.createElement('span');
        cat.className = 'cb-cmd-item-cat';
        cat.textContent = tool.isNew ? 'New' : tool.cat;

        btn.appendChild(left);
        btn.appendChild(cat);
        list.appendChild(btn);
    });
    refreshIcons();
}

function handleGlobalSearchKey(e) {
    if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (_cmdMatches.length) {
            _cmdSelectedIdx = (_cmdSelectedIdx + 1) % _cmdMatches.length;
            updateCmdHighlight();
        }
    } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (_cmdMatches.length) {
            _cmdSelectedIdx = (_cmdSelectedIdx - 1 + _cmdMatches.length) % _cmdMatches.length;
            updateCmdHighlight();
        }
    } else if (e.key === 'Enter') {
        e.preventDefault();
        if (_cmdMatches[_cmdSelectedIdx]) navigateTo(_cmdMatches[_cmdSelectedIdx].id);
    } else if (e.key === 'Escape') {
        closeGlobalSearch();
    }
}

function updateCmdHighlight() {
    const list = document.getElementById('globalSearchResults');
    if (!list) return;
    const items = list.querySelectorAll('.cb-cmd-item');
    items.forEach((el, i) => {
        el.classList.toggle('is-selected', i === _cmdSelectedIdx);
        if (i === _cmdSelectedIdx) el.scrollIntoView({ block: 'nearest' });
    });
}

document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const overlay = document.getElementById('globalSearchOverlay');
        if (overlay && overlay.classList.contains('open')) closeGlobalSearch();
        else openGlobalSearch();
    } else if (e.key === 'Escape') {
        closeGlobalSearch();
    }
});

// ═══════════════════════════════════════════════════════════════════════════
//  COBALT ASCII / DOT FIELD (quiet, 30fps, pauses off-screen / reduced motion)
// ═══════════════════════════════════════════════════════════════════════════
function initCobaltField() {
    const canvas = document.getElementById('cobaltFieldCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const glyphs = ['.', ':', '+', '-', '=', '0', '1'];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, cols = 0, rows = 0;
    const cell = 22;
    let rafId = null;
    let lastTs = 0;
    let isVisible = true;

    function resize() {
        const rect = canvas.parentElement.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = Math.max(1, Math.floor(rect.width));
        h = Math.max(1, Math.floor(rect.height));
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        cols = Math.ceil(w / cell);
        rows = Math.ceil(h / cell);
    }

    function draw(ts) {
        const t = ts * 0.0007;
        ctx.clearRect(0, 0, w, h);
        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'center';

        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                // Keep left text column very quiet; concentrate field toward right edge
                const nx = x / Math.max(1, cols - 1);
                if (nx < 0.36) continue;
                const v = Math.sin(x * 0.32 + t) * Math.cos(y * 0.38 - t * 0.7) * 0.5 + 0.5;
                const fade = Math.min(1, (nx - 0.36) / 0.55);
                const intensity = v * fade;
                if (intensity < 0.14) continue;
                const idx = Math.min(glyphs.length - 1, Math.floor(intensity * glyphs.length));
                ctx.fillStyle = intensity > 0.68
                    ? `rgba(43, 99, 224, ${(intensity * 0.32).toFixed(3)})`
                    : `rgba(116, 136, 178, ${(intensity * 0.28).toFixed(3)})`;
                ctx.fillText(glyphs[idx], x * cell + cell * 0.5, y * cell + cell * 0.5);
            }
        }
    }

    function loop(ts) {
        if (!isVisible) { rafId = null; return; }
        if (ts - lastTs >= 33) {
            draw(ts);
            lastTs = ts;
        }
        rafId = requestAnimationFrame(loop);
    }

    resize();
    draw(0);

    if (!reduced) {
        const io = new IntersectionObserver((entries) => {
            isVisible = entries[0]?.isIntersecting ?? true;
            if (isVisible && !rafId) rafId = requestAnimationFrame(loop);
        });
        io.observe(canvas);
        window.addEventListener('resize', () => { resize(); draw(performance.now()); }, { passive: true });
        rafId = requestAnimationFrame(loop);
    }
}

// ── Auto-init ──
document.addEventListener('DOMContentLoaded', () => {
    const countBadge = document.getElementById('heroToolCount');
    if (countBadge) countBadge.textContent = String(TOOL_CATALOG.length);

    renderHomeFilterTray();
    renderHomeToolsGrid();

    const homeInput = document.getElementById('homeToolSearch');
    if (homeInput) {
        homeInput.addEventListener('input', (e) => {
            _homeQuery = e.target.value;
            renderHomeToolsGrid();
        });
    }

    const sideInput = document.getElementById('sidebarFilterInput');
    if (sideInput) {
        sideInput.addEventListener('input', (e) => filterSidebarTools(e.target.value));
    }

    const cmdInput = document.getElementById('globalSearchInput');
    if (cmdInput) {
        cmdInput.addEventListener('input', (e) => {
            _cmdSelectedIdx = 0;
            renderGlobalSearchResults(e.target.value);
        });
        cmdInput.addEventListener('keydown', handleGlobalSearchKey);
    }

    const initPage = getPageFromUrl();
    navigateTo(initPage, false);

    if (typeof qrSetType === 'function') qrSetType('url');
    if (typeof qrSetSecurity === 'function') qrSetSecurity('WPA');
    if (typeof cgInit === 'function') cgInit();

    initCobaltField();
    refreshIcons();
});

document.addEventListener('touchstart', () => {}, { passive: true });

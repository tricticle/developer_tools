import path from 'node:path';
import * as cheerio from 'cheerio';
import {
  normalizeUrl,
  assertSafePublicUrl,
  fetchWithTimeout,
  getUrlExtension,
  determineChangeFrequency,
  escapeHtml,
} from './helpers.js';

const DOC_EXTENSIONS = {
  pdf: { label: 'PDF', icon: 'file', color: '#dc2626', bg: '#fee2e2' },
  xls: { label: 'Excel', icon: 'bar-chart-2', color: '#16a34a', bg: '#dcfce7' },
  xlsx: { label: 'Excel', icon: 'bar-chart-2', color: '#16a34a', bg: '#dcfce7' },
  csv: { label: 'CSV', icon: 'clipboard-list', color: '#059669', bg: '#d1fae5' },
  doc: { label: 'Word', icon: 'file-text', color: '#2563eb', bg: '#dbeafe' },
  docx: { label: 'Word', icon: 'file-text', color: '#2563eb', bg: '#dbeafe' },
  ppt: { label: 'PowerPoint', icon: 'bar-chart-2', color: '#ea580c', bg: '#ffedd5' },
  pptx: { label: 'PowerPoint', icon: 'bar-chart-2', color: '#ea580c', bg: '#ffedd5' },
  vcf: { label: 'vCard', icon: 'user', color: '#7c3aed', bg: '#ede9fe' },
  ics: { label: 'Calendar', icon: 'calendar', color: '#0284c7', bg: '#e0f2fe' },
  zip: { label: 'ZIP', icon: 'archive', color: '#92400e', bg: '#fef3c7' },
  rar: { label: 'RAR', icon: 'archive', color: '#92400e', bg: '#fef3c7' },
  tar: { label: 'TAR', icon: 'archive', color: '#92400e', bg: '#fef3c7' },
  gz: { label: 'GZ', icon: 'archive', color: '#92400e', bg: '#fef3c7' },
  mp4: { label: 'Video', icon: 'film', color: '#7c3aed', bg: '#ede9fe' },
  mp3: { label: 'Audio', icon: 'music', color: '#6d28d9', bg: '#f5f3ff' },
  txt: { label: 'Text', icon: 'file', color: '#374151', bg: '#f3f4f6' },
  xml: { label: 'XML', icon: 'file', color: '#0369a1', bg: '#e0f2fe' },
  json: { label: 'JSON', icon: 'braces', color: '#b45309', bg: '#fef3c7' },
  svg: { label: 'SVG', icon: 'image', color: '#7c3aed', bg: '#ede9fe' },
  cdr: { label: 'CorelDRAW', icon: 'image', color: '#d946ef', bg: '#f3e8ff' },
};

const IMAGE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'gif', 'webp', 'ico', 'bmp', 'tiff', 'avif', 'heic']);
const STATIC_EXTENSIONS = new Set(['css', 'js', 'woff', 'woff2', 'ttf', 'eot', 'map']);
const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'this', 'with', 'from', 'have', 'are', 'was', 'were', 'but', 'not', 'you', 'your',
  'can', 'will', 'all', 'about', 'get', 'has', 'had', 'how', 'what', 'when', 'where', 'who', 'which', 'why',
  'its', 'our', 'more', 'also', 'into', 'been', 'they', 'them', 'their', 'than', 'then', 'even', 'some',
  'just', 'over', 'such', 'after', 'before', 'between', 'through', 'during', 'each', 'both',
]);

const TRACKING_DEFS = [
  { id: 'ga4', name: 'Google Analytics 4', category: 'Analytics', color: '#e37400', icon: 'bar-chart-2',
    regex: [/googletagmanager\.com\/gtag\/js\?id=G-[A-Z0-9]+/i, /gtag\s*\(\s*['"]config['"]\s*,\s*['"]G-[A-Z0-9]{4,}['"]/i] },
  { id: 'ua', name: 'Universal Analytics (UA)', category: 'Analytics', color: '#f59e0b', icon: 'trending-up',
    regex: [/google-analytics\.com\/analytics\.js/i, /ga\s*\(\s*['"]create['"]\s*,\s*['"]UA-[0-9]+-[0-9]+['"]/i, /_gaq\.push\s*\(\s*\[\s*['"]_setAccount['"]/i] },
  { id: 'gtm', name: 'Google Tag Manager', category: 'Tag Manager', color: '#4285f4', icon: 'tag',
    regex: [/googletagmanager\.com\/gtm\.js\?id=GTM-[A-Z0-9]+/i, /googletagmanager\.com\/ns\.html\?id=GTM-/i, /\(function\s*\(w,d,s,l,i\)\s*\{w\[l\]=w\[l\]\|\|\[\]/i] },
  { id: 'segment', name: 'Segment', category: 'Analytics', color: '#52bd95', icon: 'git-branch',
    regex: [/cdn\.segment\.com\/analytics\.js/i, /analytics\.load\s*\(\s*['"][a-zA-Z0-9]{10,}['"]/i] },
  { id: 'mixpanel', name: 'Mixpanel', category: 'Analytics', color: '#7856ff', icon: 'activity',
    regex: [/cdn\.mxpnl\.com/i, /cdn\.mixpanel\.com/i, /mixpanel\.init\s*\(\s*['"][a-f0-9]{20,}['"]/i] },
  { id: 'fbpixel', name: 'Meta / Facebook Pixel', category: 'Advertising', color: '#0866ff', icon: 'facebook',
    regex: [/connect\.facebook\.net\/[a-z_]+\/fbevents\.js/i, /fbq\s*\(\s*['"]init['"]\s*,\s*['"]\d{10,}['"]/i] },
  { id: 'googleads', name: 'Google Ads', category: 'Advertising', color: '#34a853', icon: 'megaphone',
    regex: [/googleadservices\.com\/pagead\/conversion/i, /gtag\s*\(\s*['"]config['"]\s*,\s*['"]AW-[0-9]{7,}['"]/i, /googlesyndication\.com\/pagead\/js\/adsbygoogle\.js/i] },
  { id: 'tiktok', name: 'TikTok Pixel', category: 'Advertising', color: '#010101', icon: 'music',
    regex: [/analytics\.tiktok\.com\/i18n\/pixel\/events\.js/i, /ttq\.load\s*\(\s*['"][A-Z0-9]{10,}['"]/i] },
  { id: 'linkedin', name: 'LinkedIn Insight', category: 'Advertising', color: '#0a66c2', icon: 'linkedin',
    regex: [/snap\.licdn\.com\/li\.lms-analytics\/insight\.min\.js/i, /_linkedin_partner_id\s*=\s*['"]?\d{4,}/i] },
  { id: 'twitter', name: 'X / Twitter Pixel', category: 'Advertising', color: '#000000', icon: 'twitter',
    regex: [/static\.ads-twitter\.com\/uwt\.js/i, /twq\s*\(\s*['"]init['"]\s*,\s*['"][a-z0-9]{5,}['"]/i] },
  { id: 'pinterest', name: 'Pinterest Tag', category: 'Advertising', color: '#e60023', icon: 'image',
    regex: [/ct\.pinterest\.com\/v3\/\?tid=/i, /pintrk\s*\(\s*['"]load['"]\s*,\s*['"]\d{10,}['"]/i, /s\.pinimg\.com\/ct\/core\.js/i] },
  { id: 'snapchat', name: 'Snapchat Pixel', category: 'Advertising', color: '#FFFC00', icon: 'zap',
    regex: [/sc-static\.net\/scevent\.min\.js/i, /snaptr\s*\(\s*['"]init['"]\s*,\s*['"][a-f0-9-]{30,}['"]/i, /tr\.snapchat\.com\/p\.svg\?id=/i] },
  { id: 'hotjar', name: 'Hotjar', category: 'Heatmap / UX', color: '#fd3a5c', icon: 'flame',
    regex: [/static\.hotjar\.com\/c\/hotjar-\d+\.js/i, /hjid\s*:\s*\d+\s*,\s*hjsv\s*:/i] },
  { id: 'clarity', name: 'Microsoft Clarity', category: 'Heatmap / UX', color: '#0067b8', icon: 'eye',
    regex: [/www\.clarity\.ms\/tag\/[a-z0-9]+/i, /clarity\s*\(\s*['"]set['"]/i] },
  { id: 'intercom', name: 'Intercom', category: 'Chat / Support', color: '#286efa', icon: 'message-circle',
    regex: [/widget\.intercom\.io\/widget\/[a-z0-9]+/i, /intercomSettings\s*=\s*\{/i, /Intercom\s*\(\s*['"]boot['"]/i] },
  { id: 'crisp', name: 'Crisp', category: 'Chat / Support', color: '#1fb980', icon: 'message-square',
    regex: [/client\.crisp\.chat\/l\.js/i, /CRISP_WEBSITE_ID\s*=\s*['"][a-f0-9-]{30,}['"]/i] },
  { id: 'zendesk', name: 'Zendesk', category: 'Chat / Support', color: '#03363d', icon: 'headphones',
    regex: [/static\.zdassets\.com\/ekr\/snippet\.js/i, /zE\s*\(\s*['"]webWidget['"]/i] },
  { id: 'hubspot', name: 'HubSpot', category: 'CRM / Marketing', color: '#ff7a59', icon: 'hub',
    regex: [/js\.hs-scripts\.com\/\d{5,}\.js/i, /js\.hsforms\.net\/forms\/v2\.js/i, /_hsq\s*=\s*window\._hsq\s*\|\|/i] },
];

function extractWords(text) {
  return String(text || '').toLowerCase().match(/[a-z]{2,}/g) || [];
}

function buildDocumentResult(url, docExt, parsedDoc, status, sizeLabel, loadTime) {
  const docInfo = DOC_EXTENSIONS[docExt] || { label: docExt.toUpperCase(), icon: 'file', color: '#374151', bg: '#f3f4f6' };
  const filename = path.posix.basename(parsedDoc.pathname || url) || url;
  const depth = parsedDoc.pathname.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean).length;
  const priority = Math.max(0.1, Number((1.0 - depth * 0.1).toFixed(1)));
  return {
    url,
    seo: {
      title: filename,
      title_length: filename.length,
      description: `${docInfo.label} document — ${filename}`,
      description_length: 0,
      meta_keywords: '',
      h1_count: 0, h2_count: 0, h3_count: 0, h4_count: 0,
      img_no_alt: 0, img_with_alt: 0, total_images: 0,
      canonical: null, canonical_valid: false,
      robots: 'index, follow', viewport: false,
      word_count: 0, internal_links: 0, external_links: 0,
      broken_links: [], schema_count: 0, schema_types: [],
      page_size_kb: sizeLabel, status, load_time: loadTime,
      score: 100, issues: [], warnings: [], suggestions: [],
      og_title: null, og_description: null, og_image: null, og_url: null, og_type: null,
      twitter_card: null, twitter_title: null, twitter_description: null, twitter_image: null,
      ssl_valid: parsedDoc.protocol === 'https:',
      mixed_content: [], keyword_density: [],
      robots_txt_valid: null, robots_txt_content: null,
      serp_preview: '', local_business_schema: false,
      nap_consistency: [], maps_presence: false,
      featured_snippet_potential: false, people_also_ask: [], related_searches: [],
      favicon_url: `${parsedDoc.protocol}//${parsedDoc.host}/favicon.ico`,
      sitemap_valid: false, sitemap_url: null, sitemap_content: null, sitemap_url_count: 0,
      llms_txt_valid: false, llms_txt_url: null, llms_txt_content: null, llms_txt_sections: [],
      robots_sitemap_ref: null, robots_sitemap_match: false,
      tracking_tools: [],
      is_document: true,
      doc_ext: docExt.toUpperCase(),
      doc_label: docInfo.label,
      doc_icon: docInfo.icon,
      doc_color: docInfo.color,
      doc_bg: docInfo.bg,
      doc_size: sizeLabel,
    },
    links: [],
    priority,
    change_freq: 'monthly',
    depth,
  };
}

export async function handleCrawl(req, res) {
  const url = normalizeUrl(req.query.url);
  if (!url) return res.json({ error: 'No URL provided' });

  let parsedUrl;
  try {
    parsedUrl = await assertSafePublicUrl(url);
  } catch (err) {
    return res.json({ error: err.message });
  }

  const urlExt = getUrlExtension(url);
  if (IMAGE_EXTENSIONS.has(urlExt) || STATIC_EXTENSIONS.has(urlExt)) {
    return res.json({ error: 'Skipped: static asset' });
  }

  if (DOC_EXTENSIONS[urlExt]) {
    let status = 200;
    let sizeLabel = '—';
    try {
      const r = await fetchWithTimeout(url, {
        method: 'HEAD',
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; SEOAuditorPro/2.0)' },
        redirect: 'follow',
      }, 10000);
      status = r.status;
      const cl = parseInt(r.headers.get('content-length') || '0', 10);
      if (cl > 0) sizeLabel = `${(cl / 1024).toFixed(1)} KB`;
    } catch { /* ignore */ }
    return res.json(buildDocumentResult(url, urlExt, parsedUrl, status, sizeLabel, '—'));
  }

  const t0 = Date.now();
  let resp, html = '';
  try {
    resp = await fetchWithTimeout(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; SEOAuditorPro/2.0; +https://seoauditor.pro)',
      },
      redirect: 'follow',
    }, 15000);
    const ct = resp.headers.get('content-type') || '';
    const loadTime = ((Date.now() - t0) / 1000).toFixed(2);

    if (/^(image|audio|video)\//i.test(ct)) {
      return res.json({ error: 'Skipped: binary media' });
    }
    let docExtFromCt = null;
    if (ct.includes('application/pdf')) docExtFromCt = 'pdf';
    else if (ct.includes('spreadsheetml')) docExtFromCt = 'xlsx';
    else if (ct.includes('ms-excel')) docExtFromCt = 'xls';
    else if (ct.includes('wordprocessingml')) docExtFromCt = 'docx';
    else if (ct.includes('msword')) docExtFromCt = 'doc';
    else if (ct.includes('text/csv')) docExtFromCt = 'csv';

    if (docExtFromCt) {
      const buf = Buffer.from(await resp.arrayBuffer());
      return res.json(buildDocumentResult(url, docExtFromCt, parsedUrl, resp.status, `${(buf.length / 1024).toFixed(1)} KB`, loadTime));
    }

    html = await resp.text();
  } catch (err) {
    return res.json({ error: 'Failed to fetch URL: ' + err.message });
  }

  const loadTime = ((Date.now() - t0) / 1000).toFixed(2);
  const contentType = resp.headers.get('content-type') || '';
  const baseUrl = `${parsedUrl.protocol}//${parsedUrl.host}`;
  const baseDomain = parsedUrl.hostname;

  const seo = {
    title: 'Missing Title',
    title_length: 0,
    description: 'Missing Meta Description',
    description_length: 0,
    meta_keywords: '',
    h1_count: 0, h2_count: 0, h3_count: 0, h4_count: 0,
    img_no_alt: 0, img_with_alt: 0, total_images: 0,
    canonical: null, canonical_valid: false,
    robots: 'index, follow',
    viewport: false,
    word_count: 0,
    internal_links: 0, external_links: 0,
    broken_links: [],
    schema_count: 0, schema_types: [],
    page_size_kb: Number((Buffer.byteLength(html, 'utf8') / 1024).toFixed(1)),
    status: resp.status,
    load_time: loadTime,
    score: 100,
    issues: [], warnings: [], suggestions: [],
    og_title: null, og_description: null, og_image: null, og_url: null, og_type: null,
    twitter_card: null, twitter_title: null, twitter_description: null, twitter_image: null,
    ssl_valid: false,
    mixed_content: [],
    keyword_density: [],
    robots_txt_valid: null, robots_txt_content: null,
    serp_preview: '',
    local_business_schema: false,
    nap_consistency: [],
    maps_presence: false,
    featured_snippet_potential: false,
    people_also_ask: [], related_searches: [],
    favicon_url: `${baseUrl}/favicon.ico`,
    sitemap_valid: false, sitemap_url: null, sitemap_content: null, sitemap_url_count: 0,
    llms_txt_valid: false, llms_txt_url: null, llms_txt_content: null, llms_txt_sections: [],
    robots_sitemap_ref: null, robots_sitemap_match: false,
    tracking_tools: [],
    is_document: false,
  };

  const links = [];
  const internalLinks = new Set();
  const externalLinks = new Set();

  if (html && contentType.includes('text/html')) {
    const $ = cheerio.load(html);

    // Favicon
    const iconHref = $('link[rel*="icon"]').first().attr('href')?.trim();
    if (iconHref) {
      seo.favicon_url = iconHref.startsWith('http')
        ? iconHref
        : `${baseUrl.replace(/\/$/, '')}/${iconHref.replace(/^\/+/, '')}`;
    }

    // Text / word count
    const textContent = $('body').text().replace(/\s+/g, ' ').trim();
    const bodyWords = extractWords(textContent);
    seo.word_count = bodyWords.length;

    // SSL
    if (parsedUrl.protocol === 'https:') {
      seo.ssl_valid = true;
    } else {
      seo.warnings.push('Site is using HTTP — consider enabling HTTPS for production sites.');
    }

    // Mixed content
    if (seo.ssl_valid) {
      const mc = new Set();
      $('script[src], link[href], img[src]').each((_, el) => {
        const tag = el.tagName?.toLowerCase();
        const attr = tag === 'link' ? 'href' : 'src';
        const v = $(el).attr(attr) || '';
        if (v.startsWith('http://')) mc.add(v);
      });
      seo.mixed_content = [...mc].slice(0, 10);
      if (seo.mixed_content.length > 0) {
        seo.issues.push(`${seo.mixed_content.length} mixed content item(s) found (HTTP resources on HTTPS page).`);
        seo.score -= 15;
      }
    }

    // Open Graph
    for (const [k, prop] of Object.entries({
      og_title: 'og:title', og_description: 'og:description', og_image: 'og:image', og_url: 'og:url', og_type: 'og:type',
    })) {
      const val = $(`meta[property="${prop}"]`).attr('content')?.trim();
      if (val) seo[k] = val;
    }
    if (!seo.og_title) seo.warnings.push('Missing og:title — affects Facebook & LinkedIn sharing preview.');
    if (!seo.og_description) seo.warnings.push('Missing og:description — no description shown on social share.');
    if (!seo.og_image) seo.warnings.push('Missing og:image — social shares will show no image. Using favicon as fallback.');

    // Twitter card
    for (const [k, name] of Object.entries({
      twitter_card: 'twitter:card', twitter_title: 'twitter:title', twitter_description: 'twitter:description', twitter_image: 'twitter:image',
    })) {
      const val = $(`meta[name="${name}"]`).attr('content')?.trim();
      if (val) seo[k] = val;
    }

    // Title
    const titleText = $('title').first().text().trim();
    if (titleText) {
      seo.title = titleText;
      seo.title_length = titleText.length;
      if (seo.title_length < 30) {
        seo.warnings.push(`Title too short (${seo.title_length} chars). Aim for 50–60 characters.`);
        seo.score -= 5;
      } else if (seo.title_length > 60) {
        seo.issues.push(`Title too long (${seo.title_length} chars). Keep under 60 characters to avoid truncation.`);
        seo.score -= 10;
      }
    } else {
      seo.score -= 20;
      seo.issues.push('Missing <title> tag — critical for SEO.');
    }

    // Meta description
    const descVal = $('meta[name="description"]').attr('content')?.trim();
    if (descVal) {
      seo.description = descVal;
      seo.description_length = descVal.length;
      if (seo.description_length < 120) {
        seo.warnings.push(`Meta description too short (${seo.description_length} chars). Aim for 150–160.`);
        seo.score -= 5;
      } else if (seo.description_length > 160) {
        seo.warnings.push(`Meta description too long (${seo.description_length} chars). Keep under 160.`);
        seo.score -= 5;
      }
    } else {
      seo.score -= 20;
      seo.issues.push('Missing meta description — hurts click-through rates from search results.');
    }

    seo.meta_keywords = $('meta[name="keywords"]').attr('content')?.trim() || '';

    // Robots
    const robotsVal = $('meta[name="robots"]').attr('content')?.trim();
    if (robotsVal) {
      seo.robots = robotsVal;
      if (robotsVal.includes('noindex')) {
        seo.issues.push("Page has 'noindex' directive — it won't appear in search results.");
        seo.score -= 30;
      }
      if (robotsVal.includes('nofollow')) {
        seo.warnings.push("Page has 'nofollow' directive — search engines won't follow links.");
        seo.score -= 10;
      }
    }

    // Viewport
    if ($('meta[name="viewport"]').length > 0) seo.viewport = true;
    else {
      seo.warnings.push('Missing viewport meta tag — page is not mobile responsive.');
      seo.score -= 5;
    }

    // Canonical
    const canonVal = $('link[rel="canonical"]').attr('href')?.trim();
    if (canonVal) {
      seo.canonical = canonVal;
      seo.canonical_valid = canonVal.toLowerCase().replace(/\/$/, '') === url.toLowerCase().replace(/\/$/, '');
      if (!seo.canonical_valid) {
        seo.warnings.push("Canonical URL doesn't match page URL — may confuse search engines.");
        seo.score -= 5;
      }
    } else {
      seo.warnings.push('No canonical tag — consider adding one to prevent duplicate content issues.');
      seo.score -= 5;
    }

    // Headings
    for (const h of ['h1', 'h2', 'h3', 'h4']) seo[`${h}_count`] = $(h).length;
    if (seo.h1_count === 0) { seo.issues.push('Missing H1 heading — required for page structure.'); seo.score -= 15; }
    else if (seo.h1_count > 1) { seo.issues.push(`Multiple H1 tags (${seo.h1_count}) detected — use exactly one per page.`); seo.score -= 10; }
    if (seo.h2_count === 0 && seo.word_count > 300) {
      seo.warnings.push('No H2 headings found — use H2 tags to structure long content.');
      seo.score -= 5;
    }

    // Images
    $('img').each((_, el) => {
      seo.total_images++;
      const alt = $(el).attr('alt');
      if (!alt || !alt.trim()) seo.img_no_alt++;
      else seo.img_with_alt++;
    });
    if (seo.img_no_alt > 0) {
      seo.score -= Math.min(15, seo.img_no_alt * 3);
      seo.issues.push(`${seo.img_no_alt} image(s) missing alt text — bad for accessibility and SEO.`);
    }

    // Schema.org
    const schemaScripts = $('script[type="application/ld+json"]');
    seo.schema_count = schemaScripts.length;
    const seenTypes = new Set();
    schemaScripts.each((_, el) => {
      try {
        const data = JSON.parse($(el).text());
        if (data?.['@type']) {
          const t = Array.isArray(data['@type']) ? data['@type'].join(', ') : String(data['@type']);
          if (!seenTypes.has(t)) { seenTypes.add(t); seo.schema_types.push(t); }
        }
      } catch { /* ignore */ }
    });
    for (const t of ['Product', 'Article', 'LocalBusiness', 'Organization', 'Person', 'Event', 'Recipe', 'Review', 'FAQPage', 'BreadcrumbList']) {
      if ((html.includes(`"@type":"${t}"`) || html.includes(`"@type": "${t}"`)) && !seenTypes.has(t)) {
        seenTypes.add(t);
        seo.schema_types.push(t);
      }
    }
    if (seo.schema_count === 0) seo.suggestions.push('No Schema.org structured data found — add it for rich snippets in search.');
    else seo.score += Math.min(10, seo.schema_count * 2);
    seo.local_business_schema = seo.schema_types.includes('LocalBusiness') || html.includes('LocalBusiness');

    // Keyword density
    const metaKwSet = new Set(seo.meta_keywords.toLowerCase().split(/[\s,]+/).filter((w) => w.length > 2));
    const freq = {};
    for (const w of bodyWords) {
      if (w.length > 3 && !STOP_WORDS.has(w)) freq[w] = (freq[w] || 0) + 1;
    }
    const titleWords = new Set(extractWords(seo.title).filter((w) => w.length > 3 && !STOP_WORDS.has(w)));
    const descWords = new Set(seo.description !== 'Missing Meta Description' ? extractWords(seo.description).filter((w) => w.length > 3 && !STOP_WORDS.has(w)) : []);
    const ranked = Object.entries(freq).map(([kw, count]) => {
      let boosted = count;
      if (metaKwSet.has(kw)) boosted *= 2;
      if (descWords.has(kw)) boosted *= 3;
      if (titleWords.has(kw)) boosted *= 5;
      return [kw, count, boosted];
    }).sort((a, b) => b[2] - a[2]).slice(0, 20);

    const totalWords = bodyWords.length || 1;
    seo.keyword_density = ranked.map(([kw, count]) => ({
      keyword: kw,
      count,
      percentage: Number(((count / totalWords) * 100).toFixed(2)),
      in_meta: metaKwSet.has(kw),
      in_title: titleWords.has(kw),
      in_desc: descWords.has(kw),
      source: titleWords.has(kw) ? 'title' : (descWords.has(kw) ? 'description' : (metaKwSet.has(kw) ? 'meta' : 'body')),
    }));

    // robots.txt, sitemap.xml, llms.txt (in parallel)
    let robotsBody = '';
    const robotsPromise = fetchWithTimeout(`${baseUrl}/robots.txt`, { redirect: 'follow' }, 5000)
      .then(async (r) => {
        if (r.status === 200) {
          robotsBody = await r.text();
          seo.robots_txt_valid = true;
          seo.robots_txt_content = robotsBody.slice(0, 600);
          if (robotsBody.includes('Disallow: /') && !robotsBody.includes('Disallow: /wp-admin')) {
            seo.issues.push("robots.txt may be blocking all crawlers with 'Disallow: /'");
            seo.score -= 20;
          }
        } else {
          seo.robots_txt_valid = false;
          seo.warnings.push('robots.txt not found — consider creating one at /robots.txt.');
        }
      })
      .catch(() => {
        seo.robots_txt_valid = false;
        seo.warnings.push('robots.txt not found — consider creating one at /robots.txt.');
      });

    const llmsPromise = fetchWithTimeout(`${baseUrl}/llms.txt`, { method: 'HEAD', redirect: 'follow' }, 5000)
      .then((r) => {
        if (r.status >= 200 && r.status < 400) {
          seo.llms_txt_valid = true;
          seo.llms_txt_url = `${baseUrl}/llms.txt`;
        }
      }).catch(() => {});

    await Promise.all([robotsPromise, llmsPromise]);

    const sitemapCandidates = [`${baseUrl}/sitemap.xml`, `${baseUrl}/sitemap_index.xml`];
    let robotsSitemapRef = null;
    if (robotsBody) {
      for (const m of robotsBody.matchAll(/^Sitemap:\s*(.+)$/gim)) {
        const smUrl = m[1].trim();
        if (smUrl && !sitemapCandidates.includes(smUrl)) sitemapCandidates.push(smUrl);
        if (smUrl && !robotsSitemapRef) robotsSitemapRef = smUrl;
      }
    }
    seo.robots_sitemap_ref = robotsSitemapRef;
    for (const smCandidate of sitemapCandidates) {
      try {
        await assertSafePublicUrl(smCandidate);
        const r = await fetchWithTimeout(smCandidate, { method: 'HEAD', redirect: 'follow' }, 5000);
        if (r.status >= 200 && r.status < 400) {
          seo.sitemap_valid = true;
          seo.sitemap_url = smCandidate;
          if (robotsSitemapRef) {
            seo.robots_sitemap_match = robotsSitemapRef.toLowerCase().replace(/\/$/, '') === smCandidate.toLowerCase().replace(/\/$/, '');
          }
          break;
        }
      } catch { /* ignore */ }
    }
    if (!seo.sitemap_valid) {
      seo.warnings.push('No sitemap.xml found — submit one in Google Search Console for better indexing.');
    }

    // Tracking tools
    seo.tracking_tools = TRACKING_DEFS.map((tool) => ({
      id: tool.id,
      name: tool.name,
      category: tool.category,
      color: tool.color,
      icon: tool.icon,
      detected: tool.regex.some((re) => re.test(html)),
    }));

    // SERP preview
    const serpTitle = escapeHtml(seo.title.slice(0, 60));
    const serpDesc = escapeHtml(seo.description.slice(0, 160));
    const serpHost = escapeHtml(baseDomain);
    const serpFav = escapeHtml(seo.favicon_url);
    seo.serp_preview = `
<div style='font-family: Arial, sans-serif; padding: 16px 20px; background:#fff; border: 1px solid #dfe1e5; border-radius: 8px; line-height:1.4;'>
    <div style='color:#202124; font-size:12px; margin-bottom:2px; display:flex; align-items:center; gap:8px;'>
        <img src='${serpFav}' width='16' height='16' style='border-radius:2px;' onerror="this.style.display='none'">
        <span>${serpHost}</span>
    </div>
    <div style='color:#1a0dab; font-size:20px; margin:2px 0 4px; font-weight:normal; cursor:pointer;'>${serpTitle}</div>
    <div style='color:#4d5156; font-size:14px;'>${serpDesc}</div>
</div>`;

    seo.featured_snippet_potential = $('ul, ol, table, dl').length > 0;
    if (seo.featured_snippet_potential) {
      seo.suggestions.push('Page has featured snippet potential — structured content (lists/tables) detected.');
    }

    const emailMatches = [...new Set((html.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || []).slice(0, 3))];
    seo.nap_consistency = { emails: emailMatches };
    seo.maps_presence = html.includes('maps.google.com') || html.includes('google.com/maps');

    const ts = seo.title.slice(0, 25);
    seo.people_also_ask = [
      `What is ${ts}?`, `How to use ${ts}?`, `Benefits of ${ts}?`,
      `Is ${ts} worth it?`, `How much does ${ts} cost?`,
    ];
    const tw = seo.title.slice(0, 50).split(/\s+/);
    if (tw.length > 2) {
      seo.related_searches = [
        `${tw[0]} ${tw[1]} guide`,
        `best ${tw[0]} ${tw[1]}`,
        `${tw[0]} vs alternatives`,
        `how to ${tw[0]} ${tw[1]}`,
      ];
    }

    // Link extraction
    $('a[href]').each((_, el) => {
      let href = $(el).attr('href')?.trim() || '';
      if (!href || /^(javascript|mailto|tel|#)/i.test(href)) return;
      try {
        const abs = new URL(href, url);
        abs.hash = '';
        const clean = abs.toString().replace(/\/$/, '');
        const ext = getUrlExtension(clean);
        if (IMAGE_EXTENSIONS.has(ext) || STATIC_EXTENSIONS.has(ext)) return;

        const cleanLower = clean.toLowerCase();
        const isInternal = cleanLower.startsWith(baseUrl.toLowerCase());
        if (isInternal) {
          if (ext === '' || DOC_EXTENSIONS[ext] || /^[a-z0-9]{1,5}$/.test(ext)) {
            internalLinks.add(clean);
            links.push(clean);
          }
        } else if (cleanLower.startsWith('http')) {
          externalLinks.add(clean);
        }
      } catch { /* ignore invalid hrefs */ }
    });

    seo.internal_links = internalLinks.size;
    seo.external_links = externalLinks.size;

    // Broken link check (first 15 external links)
    const checkLinks = [...externalLinks].slice(0, 15);
    const broken = [];
    await Promise.all(checkLinks.map(async (cl) => {
      try {
        await assertSafePublicUrl(cl);
        const r = await fetchWithTimeout(cl, { method: 'HEAD', redirect: 'follow' }, 5000);
        if (r.status >= 400) broken.push(cl);
      } catch { /* skip unreachable */ }
    }));
    seo.broken_links = broken;

    if (seo.page_size_kb > 2000) {
      seo.warnings.push(`Page size is large (${seo.page_size_kb} KB) — optimize images and minify code.`);
    }
  }

  const depth = parsedUrl.pathname.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean).length;
  const priority = Math.max(0.1, Number((1.0 - depth * 0.1).toFixed(1)));
  seo.score = Math.max(0, Math.min(100, seo.score));

  res.json({
    url,
    seo,
    links: [...new Set(links)],
    priority,
    change_freq: determineChangeFrequency(url, depth),
    depth,
  });
}

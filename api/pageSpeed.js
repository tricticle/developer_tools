import * as cheerio from 'cheerio';
import { normalizeUrl, assertSafePublicUrl, fetchWithTimeout } from './helpers.js';

function cwvScore(val, goodThresh, poorThresh) {
  if (val <= goodThresh) return 100;
  if (val >= poorThresh) return 0;
  return Math.round((1 - (val - goodThresh) / (poorThresh - goodThresh)) * 100);
}

function cwvLabel(score) {
  return score >= 90 ? 'Good' : (score >= 50 ? 'Needs Improvement' : 'Poor');
}

export async function handlePageSpeed(req, res) {
  const url = normalizeUrl(req.query.url);
  const strategy = req.query.strategy === 'desktop' ? 'desktop' : 'mobile';
  if (!url) return res.json({ error: 'No URL provided' });

  try {
    await assertSafePublicUrl(url);
  } catch (err) {
    return res.json({ error: err.message });
  }

  const ua = strategy === 'mobile'
    ? 'Mozilla/5.0 (Linux; Android 12; Pixel 6) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36'
    : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

  const t0 = Date.now();
  let resp, html = '', ttfb = 0, totalTimeMs = 0;
  try {
    resp = await fetchWithTimeout(url, {
      headers: {
        'User-Agent': ua,
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Cache-Control': 'no-cache',
      },
      redirect: 'follow',
    }, 30000);
    ttfb = Date.now() - t0;
    html = await resp.text();
    totalTimeMs = Date.now() - t0;
  } catch (err) {
    return res.json({ error: 'Failed to fetch URL: ' + err.message });
  }

  if (resp.status < 200 || resp.status >= 400) {
    return res.json({ error: `Page returned HTTP ${resp.status}` });
  }

  const finalUrl = resp.url || url;
  const isHttps = finalUrl.startsWith('https://');
  const pageSize = Buffer.byteLength(html, 'utf8');
  const transferSize = parseInt(resp.headers.get('content-length') || String(pageSize), 10) || pageSize;
  const redirectCount = resp.redirected ? 1 : 0;
  const compression = Boolean(resp.headers.get('content-encoding'));
  const hasCaching = Boolean(resp.headers.get('cache-control') || resp.headers.get('expires'));
  const serverHeader = resp.headers.get('server') || '';

  const $ = cheerio.load(html);
  const title = $('title').first().text().trim();
  const titleLen = title.length;
  const metaDesc = ($('meta[name="description"]').attr('content') || '').trim();
  const metaDescLen = metaDesc.length;
  const metaRobots = ($('meta[name="robots"]').attr('content') || '').toLowerCase();
  const hasNoindex = metaRobots.includes('noindex');
  const hasViewport = $('meta[name="viewport"]').length > 0;
  const hasCharset = $('meta[charset]').length > 0 || $('meta[http-equiv]').filter((_, el) => String($(el).attr('http-equiv') || '').toLowerCase() === 'content-type').length > 0;
  const hasLang = Boolean(($('html').attr('lang') || '').trim());
  const h1Count = $('h1').length;
  const h2Count = $('h2').length;
  const canonical = $('link[rel="canonical"]').attr('href') || '';
  const hasOG = $('meta[property="og:title"], meta[property="og:description"]').length > 0;
  const hasSchema = $('script[type="application/ld+json"]').length > 0;
  const hasFavicon = $('link[rel="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]').length > 0;

  let imgCount = 0, imgsNoAlt = 0, imgsNoDims = 0, lazyImages = 0;
  $('img').each((_, el) => {
    imgCount++;
    const $el = $(el);
    if (!$el.attr('alt')?.trim()) imgsNoAlt++;
    if (!$el.attr('width') || !$el.attr('height')) imgsNoDims++;
    if ($el.attr('loading') === 'lazy') lazyImages++;
  });

  let extScriptCount = 0, blockingScripts = 0, asyncScripts = 0, deferScripts = 0;
  $('script[src]').each((_, el) => {
    extScriptCount++;
    const $el = $(el);
    if ($el.attr('async') !== undefined) asyncScripts++;
    else if ($el.attr('defer') !== undefined) deferScripts++;
    else blockingScripts++;
  });

  let inlineScripts = 0, inlineScriptSize = 0;
  $('script:not([src])').each((_, el) => {
    inlineScripts++;
    inlineScriptSize += $(el).text().length;
  });

  const cssCount = $('link[rel="stylesheet"]').length;
  const inlineCss = $('[style]').length;

  let host = '';
  try { host = new URL(finalUrl).hostname; } catch { /* ignore */ }
  let linksNoTxt = 0, linksNoRel = 0;
  $('a[href]').each((_, el) => {
    const $el = $(el);
    if (!$el.text().trim() && !$el.attr('aria-label')) linksNoTxt++;
    const href = $el.attr('href') || '';
    const rel = $el.attr('rel') || '';
    if (href.startsWith('http') && (!host || !href.includes(host)) && !rel.includes('noopener') && !rel.includes('noreferrer')) {
      linksNoRel++;
    }
  });

  let inputsNoLbl = 0;
  $('input').not('[type="hidden"],[type="submit"],[type="button"],[type="reset"]').each((_, el) => {
    const $el = $(el);
    const id = $el.attr('id');
    const aria = $el.attr('aria-label') || $el.attr('aria-labelledby');
    if (!aria && (!id || $(`label[for="${id.replace(/"/g, '\\"')}"]`).length === 0)) {
      inputsNoLbl++;
    }
  });

  const hasDoctype = /<!DOCTYPE\s+html/i.test(html.slice(0, 500));
  const hasMixedContent = isHttps && /(?:src|href|action)=["']http:\/\//i.test(html);
  const deprecated = ['font', 'center', 'marquee', 'blink', 'frame', 'frameset', 'applet', 'basefont', 'big', 'strike', 'tt', 'xmp'];
  const foundDeprecated = deprecated.filter((tag) => $(tag).length > 0).map((tag) => `<${tag}>`);

  // Scores
  let perfDeduct = 0;
  perfDeduct += ttfb > 1800 ? 25 : (ttfb > 800 ? 12 : 0);
  perfDeduct += pageSize > 3 * 1024 * 1024 ? 20 : (pageSize > 1024 * 1024 ? 10 : 0);
  perfDeduct += blockingScripts > 5 ? 18 : (blockingScripts > 2 ? 10 : (blockingScripts > 0 ? 5 : 0));
  perfDeduct += !compression ? 10 : 0;
  perfDeduct += !hasCaching ? 8 : 0;
  perfDeduct += redirectCount > 1 ? 8 : (redirectCount > 0 ? 4 : 0);
  perfDeduct += imgsNoDims > 10 ? 10 : (imgsNoDims > 3 ? 5 : 0);
  perfDeduct += inlineScriptSize > 100 * 1024 ? 8 : 0;
  const perfScore = Math.max(0, Math.min(100, 100 - perfDeduct));

  let a11yDeduct = 0;
  a11yDeduct += !hasViewport ? 15 : 0;
  a11yDeduct += !hasLang ? 10 : 0;
  a11yDeduct += Math.min(20, imgsNoAlt * 3);
  a11yDeduct += Math.min(15, linksNoTxt * 3);
  a11yDeduct += Math.min(15, inputsNoLbl * 5);
  const a11yScore = Math.max(0, Math.min(100, 100 - a11yDeduct));

  let bpDeduct = 0;
  bpDeduct += !isHttps ? 30 : 0;
  bpDeduct += !hasDoctype ? 10 : 0;
  bpDeduct += !hasCharset ? 10 : 0;
  bpDeduct += !hasViewport ? 10 : 0;
  bpDeduct += hasMixedContent ? 20 : 0;
  bpDeduct += Math.min(15, foundDeprecated.length * 4);
  bpDeduct += linksNoRel > 3 ? 5 : 0;
  const bpScore = Math.max(0, Math.min(100, 100 - bpDeduct));

  let seoDeduct = 0;
  seoDeduct += !title ? 20 : (titleLen < 20 || titleLen > 70 ? 5 : 0);
  seoDeduct += !metaDesc ? 15 : (metaDescLen < 50 || metaDescLen > 165 ? 5 : 0);
  seoDeduct += h1Count === 0 ? 15 : (h1Count > 1 ? 5 : 0);
  seoDeduct += !canonical ? 8 : 0;
  seoDeduct += !hasViewport ? 5 : 0;
  seoDeduct += hasNoindex ? 20 : 0;
  seoDeduct += !hasFavicon ? 3 : 0;
  const seoScore = Math.max(0, Math.min(100, 100 - seoDeduct));

  // Core Web Vitals estimates
  const ttfbScore = cwvScore(ttfb, 800, 1800);
  const fcpMs = ttfb + blockingScripts * 120 + cssCount * 60;
  const fcpScore = cwvScore(fcpMs, 1800, 3000);
  let lcpBase = fcpMs + 300 + (imgCount > 5 ? 300 : 0) + imgsNoDims * 40;
  const lcpScore = cwvScore(lcpBase, 2500, 4000);
  const tbtMs = blockingScripts * 55 + (inlineScriptSize > 50000 ? Math.floor(inlineScriptSize / 2000) : 0);
  const tbtScore = cwvScore(tbtMs, 200, 600);
  const clsVal = Number(Math.min(1.0, imgsNoDims * 0.04 + (inlineCss > 10 ? 0.02 : 0)).toFixed(3));
  const clsScore = cwvScore(Math.floor(clsVal * 1000), 100, 250);
  const siMs = fcpMs + Math.floor(pageSize / 8000);
  const siScore = cwvScore(siMs, 3400, 5800);
  const inpMs = blockingScripts * 20 + (inlineScripts > 5 ? 30 : 10);
  const inpScore = cwvScore(inpMs, 200, 500);

  const vitals = {
    TTFB: { display: `${ttfb} ms`, score: ttfbScore, label: cwvLabel(ttfbScore) },
    FCP: { display: `${(fcpMs / 1000).toFixed(2)} s`, score: fcpScore, label: cwvLabel(fcpScore) },
    LCP: { display: `${(lcpBase / 1000).toFixed(2)} s`, score: lcpScore, label: cwvLabel(lcpScore) },
    TBT: { display: `${tbtMs} ms`, score: tbtScore, label: cwvLabel(tbtScore) },
    CLS: { display: clsVal.toFixed(3), score: clsScore, label: cwvLabel(clsScore) },
    'Speed Index': { display: `${(siMs / 1000).toFixed(2)} s`, score: siScore, label: cwvLabel(siScore) },
    INP: { display: `${inpMs} ms`, score: inpScore, label: cwvLabel(inpScore) },
  };

  const opps = [];
  if (!isHttps) opps.push({ title: 'Serve over HTTPS', description: 'The page is served over HTTP. HTTPS is required for security, trust, and SEO ranking.', savings: 'Critical' });
  if (!compression) opps.push({ title: 'Enable text compression', description: 'No gzip/Brotli encoding detected. Compressing HTML/CSS/JS typically reduces transfer size by 60–80%.', savings: `${Math.round(pageSize * 0.7 / 1024)} KB potential saving` });
  if (!hasCaching) opps.push({ title: 'Add caching headers', description: 'No Cache-Control or Expires header found. Cache static assets to reduce repeat-visit load time.', savings: null });
  if (blockingScripts > 0) opps.push({ title: 'Remove render-blocking scripts', description: `${blockingScripts} synchronous <script> tag(s) block page rendering. Add async or defer attribute.`, savings: `${blockingScripts} blocking script(s)` });
  if (redirectCount > 0) opps.push({ title: 'Reduce redirects', description: `${redirectCount} redirect(s) detected. Each redirect adds a full round-trip latency before content loads.`, savings: `${redirectCount} redirect(s)` });
  if (imgsNoDims > 0) opps.push({ title: 'Add explicit image dimensions', description: `${imgsNoDims} image(s) missing width/height attributes, causing cumulative layout shift (CLS).`, savings: `${imgsNoDims} image(s)` });
  if (imgsNoAlt > 0) opps.push({ title: 'Add alt text to images', description: `${imgsNoAlt} image(s) have no alt attribute. Required for accessibility and image SEO.`, savings: `${imgsNoAlt} image(s)` });
  if (pageSize > 1024 * 1024) opps.push({ title: 'Reduce HTML page size', description: `HTML response is ${Math.round(pageSize / 1024)} KB. Consider minifying HTML and removing unused markup.`, savings: `${Math.round(pageSize / 1024)} KB` });
  if (!title) opps.push({ title: 'Add a page title', description: 'No <title> tag found. Required for SEO, browser tabs, and social sharing.', savings: null });
  else if (titleLen > 70) opps.push({ title: 'Shorten the title tag', description: `Title is ${titleLen} characters. Search engines typically display 50–60 characters.`, savings: null });
  if (!metaDesc) opps.push({ title: 'Add a meta description', description: 'No meta description found. Descriptions improve click-through rates in search results.', savings: null });
  if (h1Count === 0) opps.push({ title: 'Add an H1 heading', description: 'No H1 found. Every page should have exactly one H1 that describes the main topic.', savings: null });
  else if (h1Count > 1) opps.push({ title: 'Use only one H1', description: `${h1Count} H1 tags found. Only one H1 is recommended per page.`, savings: null });
  if (!canonical) opps.push({ title: 'Add a canonical URL', description: 'No rel=canonical found. Prevents duplicate content penalties.', savings: null });
  if (!hasViewport) opps.push({ title: 'Add a viewport meta tag', description: 'No viewport meta found. Required for correct rendering on mobile devices.', savings: null });
  if (!hasLang) opps.push({ title: 'Set html lang attribute', description: 'The <html> element has no lang attribute.', savings: null });
  if (hasMixedContent) opps.push({ title: 'Fix mixed content', description: 'HTTP resources found on an HTTPS page.', savings: 'Security risk' });
  if (foundDeprecated.length) opps.push({ title: 'Remove deprecated HTML', description: `Deprecated tags found: ${foundDeprecated.join(', ')}.`, savings: `${foundDeprecated.length} tag type(s)` });
  if (linksNoRel > 0) opps.push({ title: 'Add rel="noopener" to external links', description: `${linksNoRel} external link(s) missing rel="noopener noreferrer".`, savings: `${linksNoRel} link(s)` });

  res.json({
    url: finalUrl,
    strategy,
    categories: {
      performance: Math.round(perfScore) / 100,
      accessibility: Math.round(a11yScore) / 100,
      'best-practices': Math.round(bpScore) / 100,
      seo: Math.round(seoScore) / 100,
    },
    vitals,
    opportunities: opps.slice(0, 12),
    fetch_time: new Date().toISOString(),
    meta: {
      ttfb_ms: ttfb,
      total_time_ms: totalTimeMs,
      page_size_kb: Number((pageSize / 1024).toFixed(1)),
      transfer_kb: Number((transferSize / 1024).toFixed(1)),
      redirects: redirectCount,
      https: isHttps,
      compression,
      caching: hasCaching,
      blocking_scripts: blockingScripts,
      async_scripts: asyncScripts,
      defer_scripts: deferScripts,
      total_scripts: extScriptCount,
      inline_scripts: inlineScripts,
      total_css: cssCount,
      total_images: imgCount,
      imgs_no_alt: imgsNoAlt,
      imgs_no_dims: imgsNoDims,
      lazy_images: lazyImages,
      h1_count: h1Count,
      h2_count: h2Count,
      title,
      title_length: titleLen,
      meta_desc_length: metaDescLen,
      canonical,
      has_og: hasOG,
      has_schema: hasSchema,
      has_favicon: hasFavicon,
      server: serverHeader,
    },
  });
}

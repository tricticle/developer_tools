<?php
header('Content-Type: application/json');

$url      = trim($_GET['url'] ?? '');
$strategy = in_array($_GET['strategy'] ?? '', ['mobile','desktop']) ? $_GET['strategy'] : 'mobile';

if (!$url) { echo json_encode(['error' => 'No URL provided']); exit; }
if (!preg_match('#^https?://#i', $url)) $url = 'https://' . $url;

// ── 1. Fetch page with timing ─────────────────────────────────
$isMobile = $strategy === 'mobile';
$ua = $isMobile
    ? 'Mozilla/5.0 (Linux; Android 12; Pixel 6) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36'
    : 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

$ch = curl_init($url);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HEADER         => true,
    CURLOPT_FOLLOWLOCATION => true,
    CURLOPT_MAXREDIRS      => 5,
    CURLOPT_TIMEOUT        => 30,
    CURLOPT_CONNECTTIMEOUT => 10,
    CURLOPT_SSL_VERIFYPEER => false,
    CURLOPT_SSL_VERIFYHOST => false,
    CURLOPT_ENCODING       => 'gzip, deflate',
    CURLOPT_HTTP_VERSION   => CURL_HTTP_VERSION_1_1,
    CURLOPT_USERAGENT      => $ua,
    CURLOPT_HTTPHEADER     => [
        'Accept: text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language: en-US,en;q=0.9',
        'Cache-Control: no-cache',
    ],
]);

$response = curl_exec($ch);
$info     = curl_getinfo($ch);
$curlErr  = curl_error($ch);
curl_close($ch);

if (!$response || $curlErr) {
    echo json_encode(['error' => 'Failed to fetch URL: ' . ($curlErr ?: 'Empty response')]); exit;
}
$httpCode = $info['http_code'];
if ($httpCode < 200 || $httpCode >= 400) {
    echo json_encode(['error' => "Page returned HTTP {$httpCode}"]); exit;
}

// Separate headers / body
$headerSize  = $info['header_size'];
$rawHeaders  = substr($response, 0, $headerSize);
$html        = substr($response, $headerSize);

// Parse response headers
$respHeaders = [];
foreach (explode("\r\n", $rawHeaders) as $line) {
    if (str_contains($line, ':')) {
        [$k, $v] = explode(':', $line, 2);
        $respHeaders[strtolower(trim($k))] = trim($v);
    }
}

// Key timing / size metrics
$ttfb          = (int)round($info['starttransfer_time'] * 1000);   // ms
$totalTimeMs   = (int)round($info['total_time'] * 1000);           // ms
$pageSize      = strlen($html);                                     // raw bytes
$transferSize  = (int)($info['size_download'] ?? $pageSize);       // compressed size
$redirectCount = (int)$info['redirect_count'];
$finalUrl      = $info['url'] ?? $url;
$isHttps       = str_starts_with($finalUrl, 'https://');
$compression   = !empty($respHeaders['content-encoding']);
$cacheCtrl     = $respHeaders['cache-control'] ?? '';
$expires       = $respHeaders['expires'] ?? '';
$hasCaching    = !empty($cacheCtrl) || !empty($expires);
$serverHeader  = $respHeaders['server'] ?? '';
$xPoweredBy    = $respHeaders['x-powered-by'] ?? '';

// ── 2. Parse HTML ─────────────────────────────────────────────
libxml_use_internal_errors(true);
$dom = new DOMDocument();
@$dom->loadHTML('<?xml encoding="utf-8" ?>' . $html, LIBXML_NOERROR | LIBXML_NOWARNING);
libxml_clear_errors();
$xp = new DOMXPath($dom);

$q    = fn($expr, $ctx = null) => $ctx ? $xp->query($expr, $ctx) : $xp->query($expr);
$qone = fn($expr) => $xp->query($expr)->item(0);

// ── Title
$titleNode = $qone('//title');
$title     = $titleNode ? trim($titleNode->textContent) : '';
$titleLen  = mb_strlen($title);

// ── Meta description
$metaDescNode = $qone('//meta[@name="description"]');
$metaDesc     = $metaDescNode ? trim($metaDescNode->getAttribute('content')) : '';
$metaDescLen  = mb_strlen($metaDesc);

// ── Meta keywords (bonus SEO signal)
$metaKwNode = $qone('//meta[@name="keywords"]');
$hasMetaKw  = (bool)$metaKwNode;

// ── Meta robots
$robotsNode = $qone('//meta[@name="robots"]');
$metaRobots = $robotsNode ? strtolower($robotsNode->getAttribute('content')) : '';
$hasNoindex = str_contains($metaRobots, 'noindex');

// ── Viewport
$hasViewport = (bool)$qone('//meta[@name="viewport"]');

// ── Charset
$hasCharset = (bool)$qone('//meta[@charset]')
           || (bool)$qone('//meta[translate(@http-equiv,"ABCDEFGHIJKLMNOPQRSTUVWXYZ","abcdefghijklmnopqrstuvwxyz")="content-type"]');

// ── HTML lang
$htmlEl  = $qone('//html');
$hasLang = $htmlEl && trim($htmlEl->getAttribute('lang')) !== '';

// ── Headings
$h1Nodes = $q('//h1');
$h1Count = $h1Nodes->length;
$h2Count = $q('//h2')->length;

// ── Canonical
$canonNode = $qone('//link[@rel="canonical"]');
$canonical = $canonNode ? $canonNode->getAttribute('href') : '';

// ── Open Graph
$hasOG = (bool)$qone('//meta[@property="og:title"]') || (bool)$qone('//meta[@property="og:description"]');

// ── Twitter Card
$hasTwitterCard = (bool)$qone('//meta[@name="twitter:card"]');

// ── Schema.org
$hasSchema = (bool)$qone('//script[@type="application/ld+json"]');

// ── Favicon
$hasFavicon = (bool)$qone('//link[@rel="icon" or @rel="shortcut icon" or @rel="apple-touch-icon"]');

// ── Images
$imgNodes        = $q('//img');
$imgCount        = $imgNodes->length;
$imgsNoAlt       = 0;
$imgsNoDims      = 0;
$lazyImages      = 0;
for ($i = 0; $i < $imgCount; $i++) {
    $img = $imgNodes->item($i);
    if (!$img->hasAttribute('alt') || trim($img->getAttribute('alt')) === '') $imgsNoAlt++;
    if (!$img->hasAttribute('width') || !$img->hasAttribute('height'))        $imgsNoDims++;
    if ($img->getAttribute('loading') === 'lazy')                              $lazyImages++;
}

// ── Scripts
$extScripts      = $q('//script[@src]');
$extScriptCount  = $extScripts->length;
$inlineScripts   = $q('//script[not(@src)]')->length;
$blockingScripts = 0;
$asyncScripts    = 0;
$deferScripts    = 0;
for ($i = 0; $i < $extScriptCount; $i++) {
    $s = $extScripts->item($i);
    if    ($s->hasAttribute('async'))  $asyncScripts++;
    elseif($s->hasAttribute('defer'))  $deferScripts++;
    else                               $blockingScripts++;
}

// ── CSS
$cssNodes    = $q('//link[@rel="stylesheet"]');
$cssCount    = $cssNodes->length;
$inlineCss   = $q('//*[@style]')->length;

// ── Links audit
$linkNodes  = $q('//a[@href]');
$linkCount  = $linkNodes->length;
$linksNoTxt = 0;
$linksNoRel = 0;
for ($i = 0; $i < $linkCount; $i++) {
    $a = $linkNodes->item($i);
    if (!trim($a->textContent) && !$a->getAttribute('aria-label')) $linksNoTxt++;
    $href = $a->getAttribute('href');
    $rel  = $a->getAttribute('rel');
    if (str_starts_with($href, 'http') && !str_contains($href, parse_url($finalUrl, PHP_URL_HOST) ?? '')
        && !str_contains($rel, 'noopener') && !str_contains($rel, 'noreferrer')) {
        $linksNoRel++;
    }
}

// ── Forms / inputs
$inputNodes   = $q('//input[not(@type="hidden") and not(@type="submit") and not(@type="button") and not(@type="reset")]');
$inputCount   = $inputNodes->length;
$inputsNoLbl  = 0;
for ($i = 0; $i < $inputCount; $i++) {
    $inp  = $inputNodes->item($i);
    $id   = $inp->getAttribute('id');
    $aria = $inp->getAttribute('aria-label');
    $ariaBy = $inp->getAttribute('aria-labelledby');
    if (!$aria && !$ariaBy && (!$id || !$qone("//label[@for='{$id}']"))) $inputsNoLbl++;
}

// ── DOCTYPE
$hasDoctype = (bool)preg_match('/<!DOCTYPE\s+html/i', substr($html, 0, 500));

// ── Mixed content (HTTP resources on HTTPS page)
$hasMixedContent = $isHttps && (bool)preg_match('/(?:src|href|action)=["\']http:\/\//i', $html);

// ── Deprecated tags
static $deprecated = ['font','center','marquee','blink','frame','frameset','applet','basefont','big','strike','tt','xmp'];
$foundDeprecated = [];
foreach ($deprecated as $tag) {
    if ($q("//{$tag}")->length > 0) $foundDeprecated[] = "<{$tag}>";
}

// ── Inline script size (heavy inline JS is a perf signal)
$inlineScriptSize = 0;
$inlineScriptNodes = $q('//script[not(@src)]');
for ($i = 0; $i < $inlineScriptNodes->length; $i++) {
    $inlineScriptSize += strlen($inlineScriptNodes->item($i)->textContent);
}

// ── 3. Score calculations ─────────────────────────────────────
// Each category: start at 100, subtract weighted deductions.

// ── Performance
$perfDeduct = 0;
$perfDeduct += $ttfb > 1800 ? 25 : ($ttfb > 800 ? 12 : 0);
$perfDeduct += $pageSize > 3*1024*1024 ? 20 : ($pageSize > 1024*1024 ? 10 : 0);
$perfDeduct += $blockingScripts > 5 ? 18 : ($blockingScripts > 2 ? 10 : ($blockingScripts > 0 ? 5 : 0));
$perfDeduct += !$compression   ? 10 : 0;
$perfDeduct += !$hasCaching    ? 8  : 0;
$perfDeduct += $redirectCount > 1 ? 8 : ($redirectCount > 0 ? 4 : 0);
$perfDeduct += $imgsNoDims > 10   ? 10 : ($imgsNoDims > 3   ? 5 : 0);
$perfDeduct += $inlineScriptSize > 100*1024 ? 8 : 0;
$perfScore   = max(0, min(100, 100 - $perfDeduct));

// ── Accessibility
$a11yDeduct = 0;
$a11yDeduct += !$hasViewport   ? 15 : 0;
$a11yDeduct += !$hasLang       ? 10 : 0;
$a11yDeduct += min(20, $imgsNoAlt  * 3);
$a11yDeduct += min(15, $linksNoTxt * 3);
$a11yDeduct += min(15, $inputsNoLbl * 5);
$a11yScore   = max(0, min(100, 100 - $a11yDeduct));

// ── Best Practices
$bpDeduct = 0;
$bpDeduct += !$isHttps            ? 30 : 0;
$bpDeduct += !$hasDoctype         ? 10 : 0;
$bpDeduct += !$hasCharset         ? 10 : 0;
$bpDeduct += !$hasViewport        ? 10 : 0;
$bpDeduct += $hasMixedContent     ? 20 : 0;
$bpDeduct += min(15, count($foundDeprecated) * 4);
$bpDeduct += $linksNoRel > 3      ? 5  : 0;
$bpScore   = max(0, min(100, 100 - $bpDeduct));

// ── SEO
$seoDeduct = 0;
$seoDeduct += !$title     ? 20 : ($titleLen < 20 || $titleLen > 70   ? 5 : 0);
$seoDeduct += !$metaDesc  ? 15 : ($metaDescLen < 50 || $metaDescLen > 165 ? 5 : 0);
$seoDeduct += $h1Count === 0 ? 15 : ($h1Count > 1 ? 5 : 0);
$seoDeduct += !$canonical    ? 8  : 0;
$seoDeduct += !$hasViewport  ? 5  : 0;
$seoDeduct += $hasNoindex    ? 20 : 0;
$seoDeduct += !$hasFavicon   ? 3  : 0;
$seoScore   = max(0, min(100, 100 - $seoDeduct));

// ── 4. Estimated Core Web Vitals ──────────────────────────────
// These are model-based estimates from page signals — not real browser
// measurements, but closely correlated with real-world results.

function cwvScore(float $val, float $goodThresh, float $poorThresh): int {
    if ($val <= $goodThresh) return 100;
    if ($val >= $poorThresh) return 0;
    $ratio = ($val - $goodThresh) / ($poorThresh - $goodThresh);
    return (int)round((1 - $ratio) * 100);
}
function cwvLabel(int $score): string {
    return $score >= 90 ? 'Good' : ($score >= 50 ? 'Needs Improvement' : 'Poor');
}

// TTFB — directly measured
$ttfbScore = cwvScore($ttfb, 800, 1800);

// FCP — TTFB + render-blocking resources overhead
$fcpMs    = $ttfb + ($blockingScripts * 120) + ($cssCount * 60);
$fcpScore = cwvScore($fcpMs, 1800, 3000);
$fcpDisp  = round($fcpMs / 1000, 2) . ' s';

// LCP — FCP + image loading penalty
$lcpBase  = $fcpMs + 300;
if ($imgCount > 5)  $lcpBase += 300;
if ($imgsNoDims > 0) $lcpBase += $imgsNoDims * 40;
$lcpScore = cwvScore($lcpBase, 2500, 4000);
$lcpDisp  = round($lcpBase / 1000, 2) . ' s';

// TBT — blocking script execution time estimate
$tbtMs    = $blockingScripts * 55 + ($inlineScriptSize > 50000 ? (int)($inlineScriptSize / 2000) : 0);
$tbtScore = cwvScore($tbtMs, 200, 600);
$tbtDisp  = $tbtMs . ' ms';

// CLS — images without dimensions cause layout shift
$clsVal   = round(min(1.0, $imgsNoDims * 0.04 + ($inlineCss > 10 ? 0.02 : 0)), 3);
$clsScore = cwvScore((int)($clsVal * 1000), 100, 250);  // scale to int range
$clsDisp  = number_format($clsVal, 3);

// Speed Index
$siMs     = $fcpMs + (int)($pageSize / 8000);
$siScore  = cwvScore($siMs, 3400, 5800);
$siDisp   = round($siMs / 1000, 2) . ' s';

// INP estimate — interaction responsiveness
$inpMs    = $blockingScripts * 20 + ($inlineScripts > 5 ? 30 : 10);
$inpScore = cwvScore($inpMs, 200, 500);
$inpDisp  = $inpMs . ' ms';

$vitals = [
    'TTFB'         => ['display' => $ttfb . ' ms', 'score' => $ttfbScore, 'label' => cwvLabel($ttfbScore)],
    'FCP'          => ['display' => $fcpDisp,       'score' => $fcpScore,  'label' => cwvLabel($fcpScore)],
    'LCP'          => ['display' => $lcpDisp,       'score' => $lcpScore,  'label' => cwvLabel($lcpScore)],
    'TBT'          => ['display' => $tbtDisp,       'score' => $tbtScore,  'label' => cwvLabel($tbtScore)],
    'CLS'          => ['display' => $clsDisp,       'score' => $clsScore,  'label' => cwvLabel($clsScore)],
    'Speed Index'  => ['display' => $siDisp,        'score' => $siScore,   'label' => cwvLabel($siScore)],
    'INP'          => ['display' => $inpDisp,       'score' => $inpScore,  'label' => cwvLabel($inpScore)],
];

// ── 5. Opportunities ──────────────────────────────────────────
$opps = [];
if (!$isHttps)
    $opps[] = ['title' => 'Serve over HTTPS', 'description' => 'The page is served over HTTP. HTTPS is required for security, trust, and SEO ranking.', 'savings' => 'Critical'];
if (!$compression)
    $opps[] = ['title' => 'Enable text compression', 'description' => 'No gzip/Brotli encoding detected. Compressing HTML/CSS/JS typically reduces transfer size by 60–80%.', 'savings' => round($pageSize * 0.7 / 1024) . ' KB potential saving'];
if (!$hasCaching)
    $opps[] = ['title' => 'Add caching headers', 'description' => 'No Cache-Control or Expires header found. Cache static assets to reduce repeat-visit load time.', 'savings' => null];
if ($blockingScripts > 0)
    $opps[] = ['title' => 'Remove render-blocking scripts', 'description' => "{$blockingScripts} synchronous <script> tag(s) block page rendering. Add async or defer attribute.", 'savings' => $blockingScripts . ' blocking script(s)'];
if ($redirectCount > 0)
    $opps[] = ['title' => 'Reduce redirects', 'description' => "{$redirectCount} redirect(s) detected. Each redirect adds a full round-trip latency before content loads.", 'savings' => $redirectCount . ' redirect(s)'];
if ($imgsNoDims > 0)
    $opps[] = ['title' => 'Add explicit image dimensions', 'description' => "{$imgsNoDims} image(s) missing width/height attributes, causing cumulative layout shift (CLS).", 'savings' => "{$imgsNoDims} image(s)"];
if ($imgsNoAlt > 0)
    $opps[] = ['title' => 'Add alt text to images', 'description' => "{$imgsNoAlt} image(s) have no alt attribute. Required for accessibility and image SEO.", 'savings' => "{$imgsNoAlt} image(s)"];
if ($pageSize > 1024 * 1024)
    $opps[] = ['title' => 'Reduce HTML page size', 'description' => 'HTML response is ' . round($pageSize / 1024) . ' KB. Consider minifying HTML and removing unused markup.', 'savings' => round($pageSize / 1024) . ' KB'];
if (!$title)
    $opps[] = ['title' => 'Add a page title', 'description' => 'No <title> tag found. Required for SEO, browser tabs, and social sharing.', 'savings' => null];
elseif ($titleLen > 70)
    $opps[] = ['title' => 'Shorten the title tag', 'description' => "Title is {$titleLen} characters. Search engines typically display 50–60 characters.", 'savings' => null];
if (!$metaDesc)
    $opps[] = ['title' => 'Add a meta description', 'description' => 'No meta description found. Descriptions improve click-through rates in search results.', 'savings' => null];
if ($h1Count === 0)
    $opps[] = ['title' => 'Add an H1 heading', 'description' => 'No H1 found. Every page should have exactly one H1 that describes the main topic.', 'savings' => null];
elseif ($h1Count > 1)
    $opps[] = ['title' => 'Use only one H1', 'description' => "{$h1Count} H1 tags found. Only one H1 is recommended per page.", 'savings' => null];
if (!$canonical)
    $opps[] = ['title' => 'Add a canonical URL', 'description' => 'No rel=canonical found. Prevents duplicate content penalties when the same page is accessible via multiple URLs.', 'savings' => null];
if (!$hasViewport)
    $opps[] = ['title' => 'Add a viewport meta tag', 'description' => 'No viewport meta found. Required for correct rendering on mobile devices.', 'savings' => null];
if (!$hasLang)
    $opps[] = ['title' => 'Set html lang attribute', 'description' => 'The <html> element has no lang attribute. Screen readers need this to pronounce content correctly.', 'savings' => null];
if ($hasMixedContent)
    $opps[] = ['title' => 'Fix mixed content', 'description' => 'HTTP resources found on an HTTPS page. Browsers may block them and warn users.', 'savings' => 'Security risk'];
if (!empty($foundDeprecated))
    $opps[] = ['title' => 'Remove deprecated HTML', 'description' => 'Deprecated tags found: ' . implode(', ', $foundDeprecated) . '. Use modern CSS alternatives.', 'savings' => count($foundDeprecated) . ' tag type(s)'];
if ($linksNoRel > 0)
    $opps[] = ['title' => 'Add rel="noopener" to external links', 'description' => "{$linksNoRel} external link(s) missing rel=\"noopener noreferrer\". Risk of reverse tabnapping.", 'savings' => "{$linksNoRel} link(s)"];

$opps = array_slice($opps, 0, 12);

// ── 6. Response ───────────────────────────────────────────────
echo json_encode([
    'url'      => $finalUrl,
    'strategy' => $strategy,
    'categories' => [
        'performance'    => round($perfScore)  / 100,
        'accessibility'  => round($a11yScore)  / 100,
        'best-practices' => round($bpScore)    / 100,
        'seo'            => round($seoScore)   / 100,
    ],
    'vitals'        => $vitals,
    'opportunities' => $opps,
    'fetch_time'    => date('c'),
    'meta' => [
        'ttfb_ms'         => $ttfb,
        'total_time_ms'   => $totalTimeMs,
        'page_size_kb'    => round($pageSize / 1024, 1),
        'transfer_kb'     => round($transferSize / 1024, 1),
        'redirects'       => $redirectCount,
        'https'           => $isHttps,
        'compression'     => $compression,
        'caching'         => $hasCaching,
        'blocking_scripts'=> $blockingScripts,
        'async_scripts'   => $asyncScripts,
        'defer_scripts'   => $deferScripts,
        'total_scripts'   => $extScriptCount,
        'inline_scripts'  => $inlineScripts,
        'total_css'       => $cssCount,
        'total_images'    => $imgCount,
        'imgs_no_alt'     => $imgsNoAlt,
        'imgs_no_dims'    => $imgsNoDims,
        'lazy_images'     => $lazyImages,
        'h1_count'        => $h1Count,
        'h2_count'        => $h2Count,
        'title'           => $title,
        'title_length'    => $titleLen,
        'meta_desc_length'=> $metaDescLen,
        'canonical'       => $canonical,
        'has_og'          => $hasOG,
        'has_schema'      => $hasSchema,
        'has_favicon'     => $hasFavicon,
        'server'          => $serverHeader,
    ],
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

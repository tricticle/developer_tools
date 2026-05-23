<?php
header('Content-Type: application/json');

$url      = trim($_GET['url'] ?? '');
$strategy = in_array($_GET['strategy'] ?? '', ['mobile','desktop']) ? $_GET['strategy'] : 'mobile';

if (!$url) { echo json_encode(['error' => 'No URL provided']); exit; }
if (!preg_match('#^https?://#i', $url)) $url = 'https://' . $url;

// Try Google PageSpeed Insights API (no key required for basic use)
$apiUrl = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed?'
    . http_build_query(['url' => $url, 'strategy' => $strategy, 'category' => ['performance','accessibility','best-practices','seo']]);

$ch = curl_init($apiUrl);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT        => 60,
    CURLOPT_SSL_VERIFYPEER => false,
    CURLOPT_USERAGENT      => 'DEVToolzPro/1.0',
]);
$body = curl_exec($ch);
$err  = curl_error($ch);
curl_close($ch);

if (!$body) { echo json_encode(['error' => 'API request failed: ' . $err]); exit; }

$data = json_decode($body, true);

if (isset($data['error'])) {
    echo json_encode(['error' => $data['error']['message'] ?? 'PageSpeed API error']); exit;
}

$lhr = $data['lighthouseResult'] ?? null;
if (!$lhr) { echo json_encode(['error' => 'No Lighthouse data returned. The URL may be unreachable.']); exit; }

// Categories
$cats = [];
foreach ($lhr['categories'] ?? [] as $k => $v) {
    $cats[$k] = $v['score'] ?? null;
}

// Core Web Vitals
$audits = $lhr['audits'] ?? [];
$vitalKeys = [
    'first-contentful-paint'  => 'FCP',
    'largest-contentful-paint'=> 'LCP',
    'total-blocking-time'     => 'TBT',
    'cumulative-layout-shift' => 'CLS',
    'speed-index'             => 'Speed Index',
    'interactive'             => 'TTI',
    'server-response-time'    => 'TTFB',
];

$vitals = [];
foreach ($vitalKeys as $key => $label) {
    if (!isset($audits[$key])) continue;
    $a = $audits[$key];
    $vitals[$label] = [
        'display' => $a['displayValue'] ?? '—',
        'score'   => $a['score'] !== null ? round($a['score'] * 100) : null,
        'label'   => ($a['score'] ?? 0) >= 0.9 ? 'Good' : (($a['score'] ?? 0) >= 0.5 ? 'Needs Improvement' : 'Poor'),
    ];
}

// Opportunities
$opportunities = [];
foreach ($audits as $audit) {
    if (($audit['details']['type'] ?? '') === 'opportunity' && ($audit['score'] ?? 1) < 0.9) {
        $opportunities[] = [
            'title'       => $audit['title'] ?? '',
            'description' => strip_tags($audit['description'] ?? ''),
            'savings'     => $audit['displayValue'] ?? null,
        ];
    }
}
usort($opportunities, fn($a,$b) => strcmp($a['title'], $b['title']));
$opportunities = array_slice($opportunities, 0, 10);

echo json_encode([
    'url'           => $url,
    'strategy'      => $strategy,
    'categories'    => $cats,
    'vitals'        => $vitals,
    'opportunities' => $opportunities,
    'fetch_time'    => $lhr['fetchTime'] ?? date('c'),
]);

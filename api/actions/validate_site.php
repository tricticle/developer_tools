<?php
header('Content-Type: application/json');

$url = trim($_GET['url'] ?? '');
$url = preg_replace('~^https?://~i', '', $url);
$url = trim($url, '/');

if (!$url || !preg_match('/^[a-z0-9._\-]+$/i', $url)) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid URL or domain']);
    exit;
}

$baseVariants = ['https://' . $url];
if (!str_starts_with($url, 'www.')) {
    $baseVariants[] = 'https://www.' . $url;
}
$baseVariants[] = 'http://' . $url;
if (!str_starts_with($url, 'www.')) {
    $baseVariants[] = 'http://www.' . $url;
}
$baseVariants = array_values(array_unique($baseVariants));

$files = [
    'robots' => '/robots.txt',
    'ads'    => '/ads.txt',
];

function validateFetch(string $url): array {
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_MAXREDIRS => 10,
        CURLOPT_CONNECTTIMEOUT => 10,
        CURLOPT_TIMEOUT => 15,
        CURLOPT_USERAGENT => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        CURLOPT_SSL_VERIFYPEER => false,
        CURLOPT_SSL_VERIFYHOST => false,
        CURLOPT_ENCODING => 'gzip, deflate, br',
        CURLOPT_HEADER => true,
        CURLOPT_HTTPHEADER => [
            'Accept: text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
            'Accept-Language: en-US,en;q=0.9',
            'Cache-Control: no-cache',
            'Pragma: no-cache',
        ],
    ]);
    $response = curl_exec($ch);
    $info = curl_getinfo($ch);
    $err = curl_error($ch);
    curl_close($ch);

    $body = '';
    $headers = '';
    if ($response !== false) {
        $headerSize = $info['header_size'] ?? 0;
        $headers = substr($response, 0, $headerSize);
        $body = substr($response, $headerSize);
    }

    return [
        'code' => (int)($info['http_code'] ?? 0),
        'body' => $body === false ? '' : $body,
        'headers' => $headers,
        'error' => $err,
    ];
}

function fetchFileVariant(string $path, array $variants): array {
    $lastFetch = null;
    foreach ($variants as $variant) {
        $fetch = validateFetch($variant . $path);
        $lastFetch = $fetch;
        if ($fetch['code'] === 200) {
            return ['fetch' => $fetch, 'variant' => $variant];
        }
    }
    return ['fetch' => $lastFetch ?: validateFetch($variants[0] . $path), 'variant' => end($variants)];
}

$result = [
    'requested_url' => $baseVariants[0],
    'checked_variants' => $baseVariants,
    'warnings' => [],
    'sitemaps' => [],
    'robots' => ['code' => 0, 'status' => 'unknown', 'body' => ''],
    'ads' => ['code' => 0, 'status' => 'unknown', 'body' => ''],
    'robots_variant' => $baseVariants[0],
    'ads_variant' => $baseVariants[0],
];

foreach ($files as $key => $path) {
    $variantResult = fetchFileVariant($path, $baseVariants);
    $fetch = $variantResult['fetch'];
    $variant = $variantResult['variant'];

    $result[$key]['code'] = $fetch['code'];
    $result[$key]['body'] = $fetch['body'];
    $result[$key]['status'] = $fetch['code'] === 200 ? 'OK' : ($fetch['code'] === 404 ? 'Not found' : 'HTTP ' . $fetch['code']);
    $result[$key . '_variant'] = $variant;

    if ($key === 'robots' && $fetch['code'] === 200 && $fetch['body']) {
        preg_match_all('/^Sitemap:\s*(\S+)/im', $fetch['body'], $matches);
        foreach ($matches[1] as $sitemapUrl) {
            $sitemapUrl = trim($sitemapUrl);
            if ($sitemapUrl && !in_array($sitemapUrl, $result['sitemaps'], true)) {
                $result['sitemaps'][] = $sitemapUrl;
            }
        }
        if (!preg_match('/^User-agent:\s*\*/im', $fetch['body'])) {
            $result['warnings'][] = 'robots.txt does not contain a generic User-agent: * directive.';
        }
    }

    if ($key === 'ads' && $fetch['code'] === 200 && $fetch['body']) {
        if (!preg_match('/^google\.com\s*,\s*pub-[0-9]{16}/mi', $fetch['body'])) {
            $result['warnings'][] = 'ads.txt is present but does not appear to contain a valid Google publisher entry.';
        }
    }
}

if ($result['robots']['code'] !== 200 && $result['ads']['code'] !== 200) {
    $result['warnings'][] = 'Neither robots.txt nor ads.txt returned 200 OK. Confirm the site root and protocol are correct.';
}

if ($result['robots']['code'] === 200 && $result['robots_variant'] !== $result['requested_url']) {
    $result['warnings'][] = 'robots.txt is reachable at ' . $result['robots_variant'] . ' but not at the requested root domain.';
}
if ($result['ads']['code'] === 200 && $result['ads_variant'] !== $result['requested_url']) {
    $result['warnings'][] = 'ads.txt is reachable at ' . $result['ads_variant'] . ' but not at the requested root domain. Use the same domain variant in AdSense and your site settings.';
}

echo json_encode($result);
exit;

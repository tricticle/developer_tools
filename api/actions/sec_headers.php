<?php
header('Content-Type: application/json');

$url = trim($_GET['url'] ?? '');
if (!$url) { echo json_encode(['error' => 'No URL provided']); exit; }
if (!preg_match('#^https?://#i', $url)) $url = 'https://' . $url;

$ch = curl_init($url);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HEADER         => true,
    CURLOPT_NOBODY         => true,
    CURLOPT_TIMEOUT        => 15,
    CURLOPT_SSL_VERIFYPEER => false,
    CURLOPT_FOLLOWLOCATION => true,
    CURLOPT_MAXREDIRS      => 5,
    CURLOPT_USERAGENT      => 'Mozilla/5.0 (compatible; SecurityHeadersBot/1.0)',
]);
$resp = curl_exec($ch);
$err  = curl_error($ch);
curl_close($ch);

if (!$resp) { echo json_encode(['error' => 'Request failed: ' . $err]); exit; }

// Parse headers
$rawHeaders = [];
foreach (explode("\n", $resp) as $line) {
    $line = trim($line);
    if (strpos($line, ':') !== false) {
        [$k, $v] = explode(':', $line, 2);
        $rawHeaders[strtolower(trim($k))] = trim($v);
    }
}

$checks = [
    ['name' => 'Strict-Transport-Security', 'key' => 'strict-transport-security', 'required' => true,
     'desc' => 'Forces HTTPS. Prevents protocol downgrade attacks and cookie hijacking.'],
    ['name' => 'Content-Security-Policy', 'key' => 'content-security-policy', 'required' => true,
     'desc' => 'Restricts sources of scripts, styles and other resources. Mitigates XSS attacks.'],
    ['name' => 'X-Frame-Options', 'key' => 'x-frame-options', 'required' => true,
     'desc' => 'Prevents clickjacking by controlling whether the page can be embedded in an iframe.'],
    ['name' => 'X-Content-Type-Options', 'key' => 'x-content-type-options', 'required' => true,
     'desc' => 'Prevents MIME-type sniffing. Should be set to "nosniff".'],
    ['name' => 'Referrer-Policy', 'key' => 'referrer-policy', 'required' => false,
     'desc' => 'Controls how much referrer information is sent with requests.'],
    ['name' => 'Permissions-Policy', 'key' => 'permissions-policy', 'required' => false,
     'desc' => 'Controls browser feature access (camera, microphone, geolocation, etc.).'],
    ['name' => 'Cross-Origin-Opener-Policy', 'key' => 'cross-origin-opener-policy', 'required' => false,
     'desc' => 'Isolates browsing context to mitigate cross-origin attacks.'],
    ['name' => 'Cross-Origin-Resource-Policy', 'key' => 'cross-origin-resource-policy', 'required' => false,
     'desc' => 'Prevents other origins from loading your resources.'],
    ['name' => 'X-XSS-Protection', 'key' => 'x-xss-protection', 'required' => false,
     'desc' => 'Legacy XSS filter for older browsers. Largely superseded by CSP.'],
];

$headers = [];
$score   = 0;
$passed  = 0;
$failed  = 0;
$total   = count($checks);

foreach ($checks as $check) {
    $present = isset($rawHeaders[$check['key']]);
    $value   = $present ? $rawHeaders[$check['key']] : null;
    if ($present) { $score += $check['required'] ? 15 : 5; $passed++; }
    else $failed++;
    $headers[] = array_merge($check, ['present' => $present, 'value' => $value]);
}

$score = min(100, $score);
$grade = $score >= 90 ? 'A' : ($score >= 75 ? 'B' : ($score >= 55 ? 'C' : ($score >= 35 ? 'D' : 'F')));

echo json_encode([
    'url'     => $url,
    'grade'   => $grade,
    'score'   => $score,
    'passed'  => $passed,
    'failed'  => $failed,
    'headers' => $headers,
]);

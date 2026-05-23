<?php
header('Content-Type: application/json');

$url    = trim($_GET['url'] ?? '');
$method = strtoupper(trim($_GET['method'] ?? 'GET'));
$follow = ($_GET['follow'] ?? '1') === '1';

if (!$url) { echo json_encode(['error' => 'No URL provided']); exit; }
if (!preg_match('#^https?://#i', $url)) $url = 'https://' . $url;
if (!in_array($method, ['GET','HEAD','POST'])) $method = 'GET';

$redirects = [];
$currentUrl = $url;
$maxRedirects = $follow ? 10 : 0;

$ch = curl_init($url);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HEADER         => true,
    CURLOPT_NOBODY         => $method === 'HEAD',
    CURLOPT_TIMEOUT        => 20,
    CURLOPT_SSL_VERIFYPEER => false,
    CURLOPT_USERAGENT      => 'Mozilla/5.0 (compatible; DEVToolzPro/1.0)',
    CURLOPT_CUSTOMREQUEST  => $method,
    CURLOPT_FOLLOWLOCATION => false, // We handle redirects manually
    CURLOPT_HTTP_VERSION   => CURL_HTTP_VERSION_2TLS,
]);

$startTime = microtime(true);

// Follow redirects manually to capture chain
$hops = 0;
do {
    curl_setopt($ch, CURLOPT_URL, $currentUrl);
    $resp = curl_exec($ch);
    $info = curl_getinfo($ch);
    $status = $info['http_code'];

    // Split headers from body
    $headerSize = $info['header_size'];
    $rawHeaders = substr($resp, 0, $headerSize);
    $body       = substr($resp, $headerSize);

    $parsedHeaders = [];
    foreach (explode("\n", $rawHeaders) as $line) {
        $line = trim($line);
        if (preg_match('/^([^:]+):\s*(.*)$/', $line, $m)) {
            $parsedHeaders[strtolower($m[1])] = $m[2];
        }
    }

    $isRedirect = in_array($status, [301,302,303,307,308]) && isset($parsedHeaders['location']);
    if ($isRedirect && $follow && $hops < $maxRedirects) {
        $redirects[] = ['status' => $status, 'url' => $currentUrl];
        $loc = $parsedHeaders['location'];
        if (!preg_match('#^https?://#i', $loc)) {
            $parsed = parse_url($currentUrl);
            $loc = ($parsed['scheme'] ?? 'https') . '://' . ($parsed['host'] ?? '') . '/' . ltrim($loc, '/');
        }
        $currentUrl = $loc;
        $hops++;
    } else {
        break;
    }
} while (true);

curl_close($ch);
$elapsed = round((microtime(true) - $startTime) * 1000);

// Parse status text
$statusTexts = [200=>'OK',201=>'Created',204=>'No Content',301=>'Moved Permanently',302=>'Found',
    303=>'See Other',304=>'Not Modified',307=>'Temporary Redirect',308=>'Permanent Redirect',
    400=>'Bad Request',401=>'Unauthorized',403=>'Forbidden',404=>'Not Found',405=>'Method Not Allowed',
    429=>'Too Many Requests',500=>'Internal Server Error',502=>'Bad Gateway',503=>'Service Unavailable'];

echo json_encode([
    'url'         => $currentUrl,
    'status'      => $status,
    'status_text' => $statusTexts[$status] ?? 'Unknown',
    'headers'     => $parsedHeaders,
    'redirects'   => $redirects,
    'time_ms'     => $elapsed,
    'body'        => $method !== 'HEAD' ? substr($body, 0, 2048) : null,
]);

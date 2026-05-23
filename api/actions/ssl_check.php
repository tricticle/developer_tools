<?php
header('Content-Type: application/json');

$domain = trim($_GET['domain'] ?? '');
if (!$domain) { echo json_encode(['error' => 'No domain provided']); exit; }
$domain = preg_replace('#^https?://#i', '', $domain);
$domain = strtolower(trim(explode('/', $domain)[0]));

$context = stream_context_create([
    'ssl' => [
        'capture_peer_cert' => true,
        'verify_peer'       => false,
        'verify_peer_name'  => false,
    ]
]);

$errno = 0; $errstr = '';
$client = @stream_socket_client(
    'ssl://' . $domain . ':443', $errno, $errstr, 15,
    STREAM_CLIENT_CONNECT, $context
);

if (!$client) {
    echo json_encode(['error' => "Could not connect to $domain:443 — $errstr (code $errno)"]); exit;
}

$params = stream_context_get_params($client);
$cert   = openssl_x509_parse($params['options']['ssl']['peer_certificate'] ?? null);
fclose($client);

if (!$cert) {
    echo json_encode(['error' => 'Could not parse SSL certificate']); exit;
}

$validFrom = date('Y-m-d H:i:s T', $cert['validFrom_time_t']);
$validTo   = date('Y-m-d H:i:s T', $cert['validTo_time_t']);
$daysLeft  = (int)(($cert['validTo_time_t'] - time()) / 86400);

// Extract SANs
$sans = [];
if (!empty($cert['extensions']['subjectAltName'])) {
    foreach (explode(',', $cert['extensions']['subjectAltName']) as $san) {
        $san = trim($san);
        if (str_starts_with($san, 'DNS:')) $sans[] = substr($san, 4);
    }
}

// Extract CN
$subject = $cert['subject']['CN'] ?? implode(', ', array_map(fn($k,$v) => "$k=$v", array_keys($cert['subject']), $cert['subject']));
$issuer  = $cert['issuer']['O'] ?? ($cert['issuer']['CN'] ?? 'Unknown');

// Check HSTS with a quick curl
$hsts = 'Unknown';
$http2 = 'Unknown';
$ch = curl_init('https://' . $domain . '/');
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HEADER         => true,
    CURLOPT_NOBODY         => true,
    CURLOPT_TIMEOUT        => 8,
    CURLOPT_SSL_VERIFYPEER => false,
    CURLOPT_USERAGENT      => 'Mozilla/5.0',
    CURLOPT_HTTP_VERSION   => CURL_HTTP_VERSION_2TLS,
]);
$resp = curl_exec($ch);
$info = curl_getinfo($ch);
curl_close($ch);

if ($resp) {
    $hsts = preg_match('/strict-transport-security:/i', $resp) ? 'Enabled' : 'Not set';
    $http2 = ($info['http_version'] ?? 0) == 3 ? 'Supported' : 'Not confirmed';
}

echo json_encode([
    'valid'          => $daysLeft > 0,
    'subject'        => $subject,
    'issuer'         => $issuer,
    'valid_from'     => $validFrom,
    'valid_to'       => $validTo,
    'days_remaining' => $daysLeft,
    'serial'         => $cert['serialNumberHex'] ?? ($cert['serialNumber'] ?? 'Unknown'),
    'sig_alg'        => $cert['signatureTypeSN'] ?? 'Unknown',
    'sans'           => $sans,
    'hsts'           => $hsts,
    'http2'          => $http2,
    'domain'         => $domain,
]);

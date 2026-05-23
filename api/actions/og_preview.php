<?php
header('Content-Type: application/json');

$url = trim($_GET['url'] ?? '');
if (!$url) { echo json_encode(['error' => 'No URL provided']); exit; }
if (!preg_match('#^https?://#i', $url)) $url = 'https://' . $url;

$ch = curl_init($url);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT        => 15,
    CURLOPT_SSL_VERIFYPEER => false,
    CURLOPT_FOLLOWLOCATION => true,
    CURLOPT_MAXREDIRS      => 5,
    CURLOPT_USERAGENT      => 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
    CURLOPT_HTTPHEADER     => ['Accept-Language: en-US,en;q=0.9'],
]);
$html = curl_exec($ch);
$err  = curl_error($ch);
curl_close($ch);

if (!$html) { echo json_encode(['error' => 'Could not fetch URL: ' . $err]); exit; }

// Truncate large HTML to speed up parsing
$html = substr($html, 0, 200000);

function getMeta($html, $property, $name = false) {
    // Try property first (og:, twitter:)
    if (preg_match('/<meta[^>]+property=["\']' . preg_quote($property, '/') . '["\'][^>]+content=["\']([^"\']*)["\'][^>]*>/si', $html, $m)) return htmlspecialchars_decode($m[1]);
    if (preg_match('/<meta[^>]+content=["\']([^"\']*)["\'][^>]+property=["\']' . preg_quote($property, '/') . '["\'][^>]*>/si', $html, $m)) return htmlspecialchars_decode($m[1]);
    if ($name) {
        if (preg_match('/<meta[^>]+name=["\']' . preg_quote($property, '/') . '["\'][^>]+content=["\']([^"\']*)["\'][^>]*>/si', $html, $m)) return htmlspecialchars_decode($m[1]);
        if (preg_match('/<meta[^>]+content=["\']([^"\']*)["\'][^>]+name=["\']' . preg_quote($property, '/') . '["\'][^>]*>/si', $html, $m)) return htmlspecialchars_decode($m[1]);
    }
    return null;
}

function getTitle($html) {
    if (preg_match('/<title[^>]*>([^<]+)<\/title>/si', $html, $m)) return trim(htmlspecialchars_decode($m[1]));
    return null;
}

$data = array_filter([
    'title'              => getTitle($html),
    'og_title'           => getMeta($html, 'og:title'),
    'og_description'     => getMeta($html, 'og:description'),
    'og_image'           => getMeta($html, 'og:image'),
    'og_url'             => getMeta($html, 'og:url'),
    'og_site_name'       => getMeta($html, 'og:site_name'),
    'og_type'            => getMeta($html, 'og:type'),
    'twitter_card'       => getMeta($html, 'twitter:card', true),
    'twitter_title'      => getMeta($html, 'twitter:title', true),
    'twitter_description'=> getMeta($html, 'twitter:description', true),
    'twitter_image'      => getMeta($html, 'twitter:image', true),
    'twitter_site'       => getMeta($html, 'twitter:site', true),
    'description'        => getMeta($html, 'description', true),
], fn($v) => $v !== null && $v !== '');

if (empty($data)) {
    echo json_encode(['error' => 'No Open Graph or meta tags found on this page.']);
    exit;
}

echo json_encode($data);

<?php
// Router script for PHP built-in development server.
// Serves static files directly; routes everything else to index.php.

$uri = urldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));

// Serve static files (assets, ads.txt, robots.txt, sitemap.xml, etc.) directly
if ($uri !== '/' && file_exists(__DIR__ . $uri)) {
    return false;
}

// Route all other requests to index.php
require __DIR__ . '/index.php';

<?php
// Router script for PHP built-in server
// Serves static files directly, routes everything else to index.php

$uri = urldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));

// Serve static files if they exist
if ($uri !== '/' && file_exists(__DIR__ . $uri)) {
    return false;
}

// Everything else goes to index.php
require __DIR__ . '/index.php';

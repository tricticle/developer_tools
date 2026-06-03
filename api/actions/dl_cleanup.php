<?php
// Session cleanup — called via navigator.sendBeacon on tab close
http_response_code(204);

// Accept session id from form-encoded POST or raw payload (beacon variations)
$sessionRaw = $_POST['session'] ?? '';
if (!$sessionRaw) {
    $raw = file_get_contents('php://input');
    if ($raw) {
        // Try parse_str (for form-encoded) and also simple JSON
        parse_str($raw, $p);
        $sessionRaw = $p['session'] ?? $sessionRaw;
        if (!$sessionRaw) {
            $j = json_decode($raw, true);
            $sessionRaw = $j['session'] ?? $sessionRaw;
        }
    }
}

$sessionId = basename((string)$sessionRaw);
if (!$sessionId || !preg_match('/^[a-zA-Z0-9_\-]+$/', $sessionId)) exit;

$baseWork   = __DIR__ . '/../../downloads';
$sessionDir = $baseWork . '/' . $sessionId;
$zipPath    = $baseWork . '/dl_' . $sessionId . '.zip';

// Expiration durations
$sessionExpireSecs = 300;   // 5 minutes for temp session folder
$zipExpireSecs     = 3600;  // 1 hour for ZIP packages

// If ZIP file exists, delete original session folder (files have been zipped)
if (file_exists($zipPath)) {
    if (is_dir($sessionDir)) {
        $it = new RecursiveIteratorIterator(
            new RecursiveDirectoryIterator($sessionDir, RecursiveDirectoryIterator::SKIP_DOTS),
            RecursiveIteratorIterator::CHILD_FIRST
        );
        foreach ($it as $file) {
            $file->isDir() ? @rmdir($file->getRealPath()) : @unlink($file->getRealPath());
        }
        @rmdir($sessionDir);
    }
    // Remove any leftover session expire marker
    @unlink($sessionDir . '.expire');
    // Ensure ZIP has an expire marker (extend/update)
    @file_put_contents($zipPath . '.expire', (string)(time() + $zipExpireSecs));
} else {
    // No ZIP created yet — update session expiration to keep folder alive briefly
    if (is_dir($sessionDir)) {
        @file_put_contents($sessionDir . '.expire', (string)(time() + $sessionExpireSecs));
    }
}

exit;

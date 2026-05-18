<?php
// Session cleanup — called via navigator.sendBeacon on tab close
http_response_code(204);

$sessionId = basename($_POST['session'] ?? '');
if (!$sessionId || !preg_match('/^[a-zA-Z0-9_\-]+$/', $sessionId)) exit;

$baseWork   = __DIR__ . '/../../downloads';
$sessionDir = $baseWork . '/' . $sessionId;
$zipPattern = $baseWork . '/dl_' . $sessionId . '.zip';

// If ZIP file exists, delete original session folder (files have been zipped)
if (file_exists($zipPattern)) {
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
    // Clean up session expiration marker if it exists
    @unlink($sessionDir . '.expire');
    
    // Set ZIP file expiration to 5 minutes from now
    file_put_contents($zipPattern . '.expire', (string)(time() + 300));
} else {
    // No ZIP created yet, just update session expiration to 5 minutes from now
    if (is_dir($sessionDir)) {
        file_put_contents($sessionDir . '.expire', (string)(time() + 300));
    }
}

exit;

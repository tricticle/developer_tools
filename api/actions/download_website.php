<?php
/**
 * Website Asset Downloader — v2
 *
 * Architecture:
 *   - Rolling curl_multi pool  — exactly N handles active at all times; no batch dead-time
 *   - Unified frontier queue   — one dedup'd FIFO; no separate "phases"
 *   - Pipeline discovery       — text files are scanned the moment they finish downloading,
 *                                and discovered URLs are appended to the live queue
 *   - Per-host exponential backoff on 429/503 — deferred to a retry-at timestamp
 *   - SSE: log + progress + backoff + done + error
 */

// ── SSE / output setup ────────────────────────────────────────────
header('Content-Type: text/event-stream');
header('Cache-Control: no-cache, no-store');
header('X-Accel-Buffering: no');
header('Connection: keep-alive');
while (ob_get_level()) ob_end_clean();
ini_set('output_buffering', 'off');
ini_set('zlib.output_compression', 'off');

// ── Runtime limits ────────────────────────────────────────────────
set_time_limit(3600);
ini_set('max_execution_time', 3600);
ini_set('memory_limit', '256M');
ignore_user_abort(true);

// ── Constants ─────────────────────────────────────────────────────
define('DL_MAX_CONC',       32);
define('DL_DEFAULT_CONC',    8);
define('DL_CONN_TIMEOUT',    8);
define('DL_XFER_TIMEOUT',   25);
define('DL_PAGE_TIMEOUT',   30);
define('DL_MAX_FILE',  150 * 1024 * 1024);   // 150 MB per asset
define('DL_MAX_SCAN',    4 * 1024 * 1024);   // 4 MB  max file to scan for links
define('DL_MAX_RETRIES',     3);
define('DL_SESSION_TTL',  3600);
define('DL_START',  microtime(true));
define('DL_MAX_RUN',      3540);              // hard stop at 59 min

// ── SSE helpers ───────────────────────────────────────────────────
function sse(string $ev, array $d): void {
    echo "event:{$ev}\ndata:" . json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\n\n";
    flush();
}
function dl_log(string $lvl, string $msg): void { sse('log', ['l' => $lvl, 'm' => $msg]); }
function dl_timeout(): void {
    if ((microtime(true) - DL_START) > DL_MAX_RUN) throw new RuntimeException('timeout');
}

// ── URL normalisation ─────────────────────────────────────────────
function dl_resolve(string $url, string $base): ?string {
    $url = trim(html_entity_decode($url, ENT_QUOTES | ENT_HTML5, 'UTF-8'));
    $url = str_replace(['\\/', "\u{002F}"], ['/', '/'], $url);
    if ($url === '' || preg_match('/^(#|data:|mailto:|javascript:|tel:|blob:)/i', $url)) return null;
    $url = strtok($url, '#');
    if (!$url) return null;
    if (preg_match('#^https?://#i', $url)) return $url;

    $b = parse_url($base);
    if (!isset($b['host'])) return null;
    $scheme = strtolower($b['scheme'] ?? 'https');
    $host   = strtolower($b['host']);
    $port   = isset($b['port']) ? ':' . $b['port'] : '';
    $root   = "{$scheme}://{$host}{$port}";

    if (str_starts_with($url, '//')) return "{$scheme}:{$url}";
    if (str_starts_with($url, '/')) return "{$root}{$url}";

    $dir  = pathinfo($b['path'] ?? '/', PATHINFO_EXTENSION) ? dirname($b['path']) : rtrim($b['path'] ?? '/', '/');
    $raw  = rtrim($dir, '/') . '/' . $url;
    $out  = [];
    foreach (explode('/', $raw) as $seg) {
        if ($seg === '' || $seg === '.') continue;
        if ($seg === '..') array_pop($out);
        else $out[] = $seg;
    }
    return "{$root}/" . implode('/', $out);
}

// Dedup key: strip query/fragment from static assets to avoid re-downloading
function dl_key(string $url): string {
    $p    = parse_url($url);
    $host = strtolower($p['host'] ?? '');
    $path = rtrim($p['path'] ?? '/', '/') ?: '/';
    $ext  = strtolower(pathinfo($path, PATHINFO_EXTENSION));
    static $staticExts = ['css','js','mjs','png','jpg','jpeg','gif','svg','webp','ico',
                           'woff','woff2','ttf','eot','otf','pdf','zip'];
    $q = (!$ext || in_array($ext, $staticExts, true)) ? '' : '?' . ($p['query'] ?? '');
    return strtolower($p['scheme'] ?? 'https') . "://{$host}{$path}{$q}";
}

// ── Local file path (mirrors site structure) ──────────────────────
function dl_path(string $url, string $outDir): string {
    $p    = parse_url($url);
    $host = preg_replace('/[^a-zA-Z0-9._\-]/', '_', strtolower($p['host'] ?? 'unknown'));
    $raw  = trim($p['path'] ?? '', '/') ?: 'index';
    if (!pathinfo($raw, PATHINFO_EXTENSION)) $raw .= '/index.html';
    $segs = array_filter(
        array_map(fn($s) => preg_replace('/[^a-zA-Z0-9._\-]/', '_', rawurldecode($s)), explode('/', $raw)),
        fn($s) => $s !== '' && $s !== '.' && $s !== '..'
    );
    return $outDir . DIRECTORY_SEPARATOR . $host . DIRECTORY_SEPARATOR . implode(DIRECTORY_SEPARATOR, $segs);
}

// ── Allow / skip lists ────────────────────────────────────────────
function dl_allowed(string $url): bool {
    $ext = strtolower(pathinfo(parse_url($url, PHP_URL_PATH) ?? '', PATHINFO_EXTENSION));
    if (!$ext) return true;
    static $ok = [
        'html','htm','xhtml','css','scss','sass','less',
        'js','mjs','cjs','ts','jsx','tsx','map',
        'json','xml','yaml','yml','toml','webmanifest','manifest',
        'png','jpg','jpeg','gif','svg','webp','ico','bmp','tiff','avif',
        'woff','woff2','ttf','eot','otf',
        'mp3','wav','ogg','flac','aac','m4a',
        'mp4','avi','mov','mkv','webm','m4v',
        'pdf','doc','docx','xls','xlsx','ppt','pptx','odt','txt','csv','md','epub',
        'zip','rar','tar','gz','7z','bz2',
        'wasm','php','graphql','pem','crt',
    ];
    return in_array($ext, $ok, true);
}

function dl_skip(string $url): bool {
    static $skip = [
        'google-analytics.com','googletagmanager.com','googletagservices.com',
        'doubleclick.net','googlesyndication.com','googleadservices.com',
        'connect.facebook.net','platform.twitter.com','static.ads-twitter.com',
        'snap.licdn.com','platform.linkedin.com',
        'static.hotjar.com','script.hotjar.com','cdn.clarity.ms',
        'browser.sentry-cdn.com','js.sentry.io',
        'amazon-adsystem.com','embed.tawk.to','widget.intercom.io',
    ];
    $host = strtolower(parse_url($url, PHP_URL_HOST) ?? '');
    foreach ($skip as $d) {
        if ($host === $d || str_ends_with($host, '.' . $d)) return true;
    }
    return false;
}

function dl_is_text(string $url): bool {
    $ext = strtolower(pathinfo(parse_url($url, PHP_URL_PATH) ?? '', PATHINFO_EXTENSION));
    return in_array($ext, ['html','htm','xhtml','css','scss','sass','less',
                            'js','mjs','cjs','ts','jsx','tsx','svg','webmanifest'], true);
}

// ── Link extraction ───────────────────────────────────────────────
function dl_extract(string $content, string $base, string $type = 'html'): array {
    $raw = [];

    if ($type === 'css') {
        preg_match_all('/url\(\s*["\']?([^"\'()\s]{2,})["\']?\s*\)/i',  $content, $m); $raw[] = $m[1];
        preg_match_all('/@import\s+(?:url\s*\(\s*)?["\']([^"\']+)["\']/i', $content, $m); $raw[] = $m[1];

    } elseif ($type === 'js') {
        // ES module imports
        preg_match_all('/\bimport\s+(?:[^"\']*?\bfrom\s+)?["\']([^"\']+)["\']/m', $content, $m); $raw[] = $m[1];
        preg_match_all('/\bimport\s*\(\s*["\']([^"\']+)["\']/m', $content, $m); $raw[] = $m[1];
        preg_match_all('/\brequire\s*\(\s*["\']([^"\']+)["\']/m', $content, $m); $raw[] = $m[1];
        // Source maps
        preg_match_all('#//[@#]\s*sourceMappingURL=(\S+)#', $content, $m); $raw[] = $m[1];
        // Embedded asset paths (Webpack chunks, fonts, images baked into JS)
        preg_match_all('/["\'](\/?[a-zA-Z0-9_\-\/]+\.(?:png|jpg|jpeg|gif|svg|webp|ico|woff2?|ttf|eot|css|chunk\.js))["\']/', $content, $m); $raw[] = $m[1];

    } else {
        // HTML attributes
        foreach (['src','href','data-src','data-href','data-original','data-lazy-src','data-bg','data-background'] as $a) {
            preg_match_all('/\b' . $a . '\s*=\s*["\']([^"\'<>]{2,2048})["\']/', $content, $m);
            foreach ($m[1] as $v) {
                if (str_contains($v, ',')) {
                    foreach (explode(',', $v) as $part) {
                        $raw[][] = trim(preg_replace('/\s+\S+$/', '', trim($part)));
                    }
                } else {
                    $raw[][] = $v;
                }
            }
        }
        // srcset
        preg_match_all('/\bsrcset\s*=\s*["\']([^"\'<>]+)["\']/i', $content, $m);
        foreach ($m[1] as $set) {
            foreach (explode(',', $set) as $part) {
                $raw[][] = trim(preg_replace('/\s+\d+[wx]\s*$/', '', trim($part)));
            }
        }
        // Inline style url()
        preg_match_all('/style\s*=\s*"[^"]*url\(\s*["\']?([^"\'()\s]{2,})["\']?\)/i', $content, $m); $raw[] = $m[1];
        // <link rel=preload|prefetch>
        preg_match_all('/<link[^>]+rel=["\'](?:preload|prefetch|modulepreload)["\'][^>]+href=["\']([^"\']+)["\']/i', $content, $m); $raw[] = $m[1];
        // meta og/twitter
        preg_match_all('/<meta[^>]+(?:property|name)\s*=\s*["\'](?:og|twitter):image[^"\']*["\'][^>]+content=["\']([^"\']+)["\']/i', $content, $m); $raw[] = $m[1];
    }

    $found = [];
    foreach (array_merge(...$raw) as $u) {
        $abs = dl_resolve(trim((string)$u), $base);
        if ($abs && dl_allowed($abs) && !dl_skip($abs)) $found[] = $abs;
    }
    return array_values(array_unique($found));
}

// ── User-agent pool ───────────────────────────────────────────────
function dl_ua(): string {
    static $pool = [
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_4) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:125.0) Gecko/20100101 Firefox/125.0',
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_4) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Safari/605.1.15',
    ];
    return $pool[array_rand($pool)];
}

function dl_headers(string $url, ?string $referer, string $dest = 'document'): array {
    $site = $referer ? (parse_url($referer, PHP_URL_HOST) === parse_url($url, PHP_URL_HOST) ? 'same-origin' : 'cross-site') : 'none';
    $h = [
        'Accept: text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language: en-US,en;q=0.9',
        'Accept-Encoding: gzip, deflate',
        'Cache-Control: no-cache',
        'DNT: 1',
        "Sec-Fetch-Dest: {$dest}",
        'Sec-Fetch-Mode: navigate',
        "Sec-Fetch-Site: {$site}",
        'Sec-CH-UA: "Chromium";v="124","Google Chrome";v="124"',
        'Sec-CH-UA-Mobile: ?0',
        'Sec-CH-UA-Platform: "Windows"',
    ];
    if ($referer) $h[] = "Referer: {$referer}";
    return $h;
}

// ── Misc helpers ──────────────────────────────────────────────────
function dl_fmt(int $b): string {
    if ($b >= 1 << 30) return round($b / (1 << 30), 2) . ' GB';
    if ($b >= 1 << 20) return round($b / (1 << 20), 2) . ' MB';
    if ($b >= 1 << 10) return round($b / (1 << 10), 1) . ' KB';
    return "{$b} B";
}

function dl_zip(string $src, string $dest): bool {
    if (!class_exists('ZipArchive') || !is_dir($src)) return false;
    $z = new ZipArchive();
    if ($z->open($dest, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) return false;
    $it = new RecursiveIteratorIterator(
        new RecursiveDirectoryIterator($src, RecursiveDirectoryIterator::SKIP_DOTS),
        RecursiveIteratorIterator::LEAVES_ONLY
    );
    $base = strlen(rtrim($src, DIRECTORY_SEPARATOR)) + 1;
    foreach ($it as $f) {
        if ($f->isReadable()) $z->addFile($f->getRealPath(), substr($f->getRealPath(), $base));
    }
    $z->close();
    return file_exists($dest) && filesize($dest) > 0;
}

function dl_expire(string $path, int $ttl = DL_SESSION_TTL): void {
    @file_put_contents(is_dir($path) ? "{$path}/.expires" : "{$path}.expires", (string)(time() + $ttl));
}

// ════════════════════════════════════════════════════════════════
//  ROLLING CURL-MULTI POOL
//
//  Design: maintain exactly $concurrency active handles.
//  As each handle completes → process → maybe scan → enqueue new
//  URLs → immediately refill the pool.  No batch dead-time.
// ════════════════════════════════════════════════════════════════
class RollingDownloader {

    // curl multi
    private \CurlMultiHandle $mh;

    // Per-handle state  (keyed by (int)$ch)
    private array $hUrl  = [];   // int => url
    private array $hFp   = [];   // int => file pointer
    private array $hDest = [];   // int => dest path
    private array $hHdr  = [];   // int => accumulated response headers

    // Queue / dedup
    private array $queue     = [];   // FIFO of urls to fetch
    private array $seen      = [];   // url_key => true
    private array $retryCnt  = [];   // url => int
    private array $retryHeap = [];   // url => microtime to retry at

    // Host backoff  (host => microtime expiry)
    private array $hostBackoff = [];

    // Stats (public so main can read them)
    public int $cOk    = 0;
    public int $cFail  = 0;
    public int $cRetry = 0;
    public int $cSkip  = 0;
    public int $cBytes = 0;
    public int $cTotal = 0;   // ever enqueued
    public int $cDone  = 0;   // permanently settled (ok|fail|skip)

    private int    $active = 0;
    private string $outDir;
    private string $origin;
    private int    $conc;
    private bool   $browser;
    private bool   $deep;
    private string $jar;

    public function __construct(
        string $outDir, string $origin,
        int $conc, bool $browser, bool $deep, string $jar
    ) {
        $this->outDir = $outDir;
        $this->origin = $origin;
        $this->conc   = min($conc, DL_MAX_CONC);
        $this->browser = $browser;
        $this->deep    = $deep;
        $this->jar     = $jar;
        $this->mh      = curl_multi_init();
        // Limit simultaneous connections per host to avoid triggering rate limits
        curl_multi_setopt($this->mh, CURLMOPT_MAX_HOST_CONNECTIONS, min(4, $conc));
    }

    // ── Public API ───────────────────────────────────────────────
    public function push(string $url): bool {
        if (!dl_allowed($url) || dl_skip($url)) return false;
        $k = dl_key($url);
        if (isset($this->seen[$k])) return false;
        $this->seen[$k] = true;
        $this->queue[]  = $url;
        $this->cTotal++;
        return true;
    }

    public function pushMany(array $urls): int {
        $n = 0;
        foreach ($urls as $u) { if ($u && $this->push($u)) $n++; }
        return $n;
    }

    public function run(): void {
        $lastProg = 0.0;

        while (true) {
            dl_timeout();

            // Move due retries back onto the queue
            $this->flushRetries();

            // Fill pool to concurrency
            $this->fill();

            // Nothing left at all → done
            if ($this->active === 0 && empty($this->queue) && empty($this->retryHeap)) break;

            // Nothing active but retries pending → sleep until earliest
            if ($this->active === 0 && !empty($this->retryHeap)) {
                $wait = max(0, min(...array_values($this->retryHeap)) - microtime(true));
                if ($wait > 0) {
                    dl_log('info', sprintf('Waiting %.1fs for %d retry…', $wait, count($this->retryHeap)));
                    usleep(min((int)($wait * 1e6), 5_000_000));
                }
                continue;
            }

            // Drive multi
            $status = curl_multi_exec($this->mh, $running);
            if ($running > 0 && $status === CURLM_OK) curl_multi_select($this->mh, 0.05);
            $this->harvest();

            // Progress SSE at most 4×/second
            $now = microtime(true);
            if ($now - $lastProg > 0.25) {
                $this->emitProgress();
                $lastProg = $now;
            }
        }

        $this->emitProgress();
    }

    // ── Internal ─────────────────────────────────────────────────
    private function fill(): void {
        while ($this->active < $this->conc && !empty($this->queue)) {
            $url  = array_shift($this->queue);
            $host = parse_url($url, PHP_URL_HOST) ?? '';

            // Host backed off? → defer
            if ($host && isset($this->hostBackoff[$host]) && microtime(true) < $this->hostBackoff[$host]) {
                $this->retryHeap[$url] = $this->hostBackoff[$host];
                continue;
            }

            $dest = dl_path($url, $this->outDir);

            // Already on disk
            if (file_exists($dest) && filesize($dest) > 0) {
                $this->cSkip++; $this->cDone++; continue;
            }

            $dir = dirname($dest);
            if (!is_dir($dir) && !@mkdir($dir, 0755, true) && !is_dir($dir)) {
                dl_log('err', "mkdir failed — " . basename($dest));
                $this->cFail++; $this->cDone++; continue;
            }

            $fp = @fopen($dest, 'wb');
            if (!$fp) {
                dl_log('err', "fopen failed — " . basename($dest));
                $this->cFail++; $this->cDone++; continue;
            }

            $ch  = $this->buildHandle($url, $fp);
            $key = (int)$ch;
            $this->hUrl[$key]  = $url;
            $this->hFp[$key]   = $fp;
            $this->hDest[$key] = $dest;
            $this->hHdr[$key]  = '';
            curl_multi_add_handle($this->mh, $ch);
            $this->active++;
        }
    }

    private function buildHandle(string $url, $fp): \CurlHandle {
        $ref = $this->origin . '/';
        $ext = strtolower(pathinfo(parse_url($url, PHP_URL_PATH) ?? '', PATHINFO_EXTENSION));
        $fetchDest = in_array($ext, ['html','htm','php','']) ? 'document' : 'empty';

        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_FILE           => $fp,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_MAXREDIRS      => 8,
            CURLOPT_CONNECTTIMEOUT => DL_CONN_TIMEOUT,
            CURLOPT_TIMEOUT        => DL_XFER_TIMEOUT,
            CURLOPT_USERAGENT      => dl_ua(),
            CURLOPT_SSL_VERIFYPEER => false,
            CURLOPT_SSL_VERIFYHOST => false,
            CURLOPT_ENCODING       => 'gzip, deflate',
            // HTTP/1.1: each connection is independent — a 429 on one handle
            // doesn't cancel the others the way HTTP/2 multiplexing would
            CURLOPT_HTTP_VERSION   => CURL_HTTP_VERSION_1_1,
            CURLOPT_HTTPHEADER     => $this->browser
                ? dl_headers($url, $ref, $fetchDest)
                : ['Accept: */*', 'Cache-Control: no-cache', "Referer: {$ref}"],
            CURLOPT_COOKIEFILE     => $this->jar,
            CURLOPT_COOKIEJAR      => $this->jar,
            CURLOPT_NOPROGRESS     => false,
            CURLOPT_PROGRESSFUNCTION => fn($ch, $dt, $dn) => $dn > DL_MAX_FILE ? 1 : 0,
            CURLOPT_HEADERFUNCTION => function($ch, $hdr) {
                $this->hHdr[(int)$ch] .= $hdr;
                return strlen($hdr);
            },
        ]);
        return $ch;
    }

    private function harvest(): void {
        while ($info = curl_multi_info_read($this->mh)) {
            if ($info['msg'] !== CURLMSG_DONE) continue;

            $ch   = $info['handle'];
            $key  = (int)$ch;
            $url  = $this->hUrl[$key];
            $fp   = $this->hFp[$key];
            $dest = $this->hDest[$key];
            $hdrs = $this->hHdr[$key];

            $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
            $size = (int)curl_getinfo($ch, CURLINFO_SIZE_DOWNLOAD);
            $cerr = curl_error($ch);

            fclose($fp);
            curl_multi_remove_handle($this->mh, $ch);
            curl_close($ch);
            unset($this->hUrl[$key], $this->hFp[$key], $this->hDest[$key], $this->hHdr[$key]);
            $this->active--;

            // Parse Retry-After header
            $retryAfter = 0;
            if (preg_match('/^Retry-After:\s*(\d+)/im', $hdrs, $m)) $retryAfter = (int)$m[1];

            $ok = !$cerr && $code >= 200 && $code < 400 && $size > 0;

            // ── Rate limited / server overload ──────────────────
            if ($code === 429 || $code === 503) {
                @unlink($dest);
                $tries   = $this->retryCnt[$url] ?? 0;
                $host    = parse_url($url, PHP_URL_HOST) ?? '';
                $backoff = max($retryAfter ?: 5, 5) * (2 ** $tries);
                $backoff = min($backoff, 300);
                $retryAt = microtime(true) + $backoff;

                if ($host) {
                    $this->hostBackoff[$host] = $retryAt;
                    sse('backoff', ['host' => $host, 'secs' => $backoff, 'attempt' => $tries + 1]);
                }

                if ($tries < DL_MAX_RETRIES) {
                    $this->retryCnt[$url]    = $tries + 1;
                    $this->retryHeap[$url]   = $retryAt;
                    $this->cRetry++;
                    dl_log('retry', "HTTP {$code} — queued retry " . ($tries + 1) . "/{" . DL_MAX_RETRIES . "} in {$backoff}s ← " . basename($url));
                } else {
                    dl_log('err', "HTTP {$code} (retries exhausted) — " . basename($url));
                    $this->cFail++; $this->cDone++;
                }
                continue;
            }

            // ── Network / HTTP error → retry with backoff ───────
            if (!$ok) {
                @unlink($dest);
                // Redirects that returned no body are normal (e.g. external domains)
                if (!$cerr && in_array($code, [301, 302, 303, 304, 307, 308], true)) {
                    $this->cSkip++; $this->cDone++; continue;
                }
                $tries = $this->retryCnt[$url] ?? 0;
                if ($tries < DL_MAX_RETRIES) {
                    $this->retryCnt[$url]  = $tries + 1;
                    $delay = $tries * 2.0;
                    $this->retryHeap[$url] = microtime(true) + $delay;
                    $this->cRetry++;
                    $why = $cerr ?: "HTTP {$code}";
                    dl_log('retry', "Retry " . ($tries + 1) . "/" . DL_MAX_RETRIES . " ({$why}) ← " . basename($url));
                } else {
                    $why = $cerr ?: "HTTP {$code}";
                    dl_log('err', "FAILED ({$why}) — " . basename($url));
                    $this->cFail++; $this->cDone++;
                }
                continue;
            }

            // ── File too large ───────────────────────────────────
            if (filesize($dest) > DL_MAX_FILE) {
                @unlink($dest);
                dl_log('warn', "Skipped (exceeds size limit) — " . basename($url));
                $this->cSkip++; $this->cDone++; continue;
            }

            // ── Success ──────────────────────────────────────────
            $this->cOk++;
            $this->cBytes += $size;
            $this->cDone++;
            dl_log('ok', basename($url) . ' (' . dl_fmt($size) . ')');

            // Pipeline: scan text files immediately, push discovered URLs
            if ($this->deep && dl_is_text($url)) {
                $this->scanFile($dest, $url, $size);
            }
        }
    }

    private function scanFile(string $path, string $base, int $size): void {
        if ($size > DL_MAX_SCAN) return;
        $body = @file_get_contents($path);
        if (!$body) return;

        $ext  = strtolower(pathinfo($path, PATHINFO_EXTENSION));
        $type = in_array($ext, ['css','scss','sass','less'], true) ? 'css'
              : (in_array($ext, ['js','mjs','cjs','ts','jsx','tsx'], true) ? 'js' : 'html');

        $links = dl_extract($body, $base, $type);
        $added = $this->pushMany($links);
        if ($added > 0) dl_log('scan', "{$added} new URLs from " . basename($path));
    }

    private function flushRetries(): void {
        $now  = microtime(true);
        $due  = array_filter($this->retryHeap, fn($at) => $now >= $at);
        foreach (array_keys($due) as $url) {
            unset($this->retryHeap[$url], $this->seen[dl_key($url)]);
            $this->queue[] = $url;
        }
    }

    private function emitProgress(): void {
        sse('progress', [
            'done'  => $this->cDone,
            'total' => $this->cTotal,
            'ok'    => $this->cOk,
            'fail'  => $this->cFail,
            'bytes' => $this->cBytes,
        ]);
    }

    public function __destruct() {
        foreach ($this->hFp as $fp) { if (is_resource($fp)) fclose($fp); }
        curl_multi_close($this->mh);
        @unlink($this->jar);
    }
}

// ════════════════════════════════════════════════════════════════
//  PAGE FETCH (initial HTML)
// ════════════════════════════════════════════════════════════════
function dl_fetch_page(string $url, bool $browser): array {
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_MAXREDIRS      => 10,
        CURLOPT_CONNECTTIMEOUT => DL_CONN_TIMEOUT,
        CURLOPT_TIMEOUT        => DL_PAGE_TIMEOUT,
        CURLOPT_USERAGENT      => dl_ua(),
        CURLOPT_ENCODING       => 'gzip, deflate',
        CURLOPT_SSL_VERIFYPEER => false,
        CURLOPT_SSL_VERIFYHOST => false,
        CURLOPT_HTTPHEADER     => $browser
            ? dl_headers($url, null, 'document')
            : ['Accept: text/html,*/*', 'Accept-Language: en-US,en;q=0.9', 'Cache-Control: no-cache'],
    ]);
    $body  = curl_exec($ch);
    $err   = curl_error($ch);
    $code  = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $final = curl_getinfo($ch, CURLINFO_EFFECTIVE_URL);
    curl_close($ch);
    return compact('body', 'err', 'code', 'final');
}

// ════════════════════════════════════════════════════════════════
//  MAIN
// ════════════════════════════════════════════════════════════════

$url       = trim($_POST['url'] ?? '');
$outName   = preg_replace('/[^a-zA-Z0-9._\-]/', '_', trim($_POST['outdir'] ?? 'downloaded')) ?: 'downloaded';
$conc      = max(1, min(DL_MAX_CONC, (int)($_POST['concurrency'] ?? DL_DEFAULT_CONC)));
$deepScan  = !empty($_POST['deepscan']);
$createZip = !empty($_POST['create_zip']);
$browser   = !empty($_POST['browser']);

if (!$url) { sse('error', ['msg' => 'No URL provided']); exit; }
if (!preg_match('#^https?://#i', $url)) $url = 'https://' . $url;

$parsed = parse_url($url);
if (!isset($parsed['host'])) { sse('error', ['msg' => 'Invalid URL']); exit; }

// ── Session paths ──────────────────────────────────────────────
$baseWork   = __DIR__ . '/../../downloads';
if (!is_dir($baseWork)) @mkdir($baseWork, 0755, true);

$sessionId  = date('YmdHis') . '_' . bin2hex(random_bytes(4));
$sessionDir = $baseWork . '/' . $sessionId;
$outDir     = $sessionDir . '/' . $outName;
$zipName    = 'dl_' . $sessionId . '.zip';
$zipPath    = $baseWork . '/' . $zipName;
$cookieJar  = sys_get_temp_dir() . '/wd_ck_' . $sessionId . '.txt';

@mkdir($sessionDir, 0755, true);
dl_expire($sessionDir);

// ── Fetch page ────────────────────────────────────────────────
dl_log('head', "Fetching: {$url}");
$page = dl_fetch_page($url, $browser);

if ($page['err'] || !$page['body'] || $page['code'] < 200 || $page['code'] >= 400) {
    sse('error', ['msg' => 'Page fetch failed: ' . ($page['err'] ?: "HTTP {$page['code']}")]);
    exit;
}

$base   = $page['final'] ?: $url;
$origin = (parse_url($base, PHP_URL_SCHEME) ?: 'https') . '://' . parse_url($base, PHP_URL_HOST);
dl_log('ok',   "HTTP {$page['code']} — " . dl_fmt(strlen($page['body'])));
dl_log('info', "Base: {$base}");

// ── Extract initial links ─────────────────────────────────────
$links = dl_extract($page['body'], $base, 'html');
dl_log('info', count($links) . " links found");

// ── Run ───────────────────────────────────────────────────────
$dl = new RollingDownloader($outDir, $origin, $conc, $browser, $deepScan, $cookieJar);
$dl->pushMany($links);
dl_log('info', $dl->cTotal . " URLs queued — {$conc} concurrent threads");
dl_log('head', "Downloading…");

try {
    $dl->run();
} catch (RuntimeException $e) {
    dl_log('warn', "Stopped: " . $e->getMessage());
}

// ── ZIP ───────────────────────────────────────────────────────
$zipReady = false;
if ($createZip && $dl->cOk > 0) {
    dl_log('head', "Creating ZIP…");
    if (dl_zip($sessionDir, $zipPath)) {
        $zipReady = true;
        dl_expire($zipPath);
        dl_log('ok', "ZIP ready — " . dl_fmt(filesize($zipPath)));
    } else {
        dl_log('err', "ZIP failed");
    }
}

// ── Summary ───────────────────────────────────────────────────
$elapsed = round(microtime(true) - DL_START, 1);
$speed   = $elapsed > 0 ? (int)($dl->cBytes / $elapsed) : 0;
dl_log('head', "Done in {$elapsed}s · " . dl_fmt($speed) . "/s avg");
dl_log('ok',   "✓ {$dl->cOk} saved · ↺ {$dl->cRetry} retried · ✗ {$dl->cFail} failed · — {$dl->cSkip} skipped");

sse('done', [
    'ok'        => $dl->cOk,
    'fail'      => $dl->cFail,
    'retry'     => $dl->cRetry,
    'bytes'     => $dl->cBytes,
    'total'     => $dl->cTotal,
    'zip'       => $zipReady ? $zipName : '',
    'zipSize'   => ($zipReady && file_exists($zipPath)) ? filesize($zipPath) : 0,
    'sessionId' => $sessionId,
]);

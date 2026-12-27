import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { ZipArchive } from 'archiver';
import {
  normalizeUrl,
  assertSafePublicUrl,
  fetchWithTimeout,
  dlWriteExpire,
  fmtSize,
} from './helpers.js';

const MAX_FILE_BYTES = 50 * 1024 * 1024;
const MAX_TOTAL_ASSETS = 150;
const SKIP_HOSTS = [
  'google-analytics.com', 'googletagmanager.com', 'googletagservices.com',
  'analytics.google.com', 'ssl.google-analytics.com', 'doubleclick.net',
  'googlesyndication.com', 'googleadservices.com', 'pagead2.googlesyndication.com',
  'adservice.google.com', 'connect.facebook.net', 'static.hotjar.com',
  'script.hotjar.com', 'cdn.mouseflow.com', 'cdn.clarity.ms',
  'browser.sentry-cdn.com', 'js.sentry.io', 'amazon-adsystem.com',
];

const ALLOWED_EXTS = new Set([
  'pdf','doc','docx','xls','xlsx','ppt','pptx','odt','txt','rtf','csv','md','epub',
  'jpg','jpeg','png','gif','svg','webp','ico','bmp','tiff','avif','heic','psd','ai',
  'mp3','wav','ogg','flac','aac','m4a','wma',
  'mp4','avi','mov','mkv','webm','m4v','wmv','flv',
  'zip','rar','tar','gz','7z','bz2','xz',
  'js','mjs','cjs','ts','jsx','tsx','css','scss','sass','less',
  'html','htm','xml','json','yaml','yml','toml',
  'woff','woff2','ttf','eot','otf','map','wasm',
]);

function shouldSkipHost(urlStr) {
  try {
    const host = new URL(urlStr).hostname.toLowerCase();
    return SKIP_HOSTS.some((p) => host === p || host.endsWith('.' + p));
  } catch {
    return true;
  }
}

function isAllowed(urlStr) {
  try {
    const p = new URL(urlStr).pathname || '';
    const base = path.posix.basename(p);
    const dot = base.lastIndexOf('.');
    if (dot <= 0) return true;
    return ALLOWED_EXTS.has(base.slice(dot + 1).toLowerCase());
  } catch {
    return false;
  }
}

function resolveAbs(raw, base) {
  const cleaned = String(raw || '').trim().replace(/\\\//g, '/').replace(/&amp;/g, '&');
  if (!cleaned || /^(#|data:|mailto:|javascript:|tel:|blob:)/i.test(cleaned)) return null;
  try {
    const u = new URL(cleaned.split('#')[0], base);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    return u.toString();
  } catch {
    return null;
  }
}

function extractLinks(html, base) {
  const found = new Set();
  const patterns = [
    /\bhref\s*=\s*["']([^"'<>]+)["']/gi,
    /\bsrc\s*=\s*["']([^"'<>]+)["']/gi,
    /\bdata-src\s*=\s*["']([^"'<>]+)["']/gi,
    /\bsrcset\s*=\s*["']([^"'<>]+)["']/gi,
    /url\(\s*["']?([^"'()\s]+)["']?\s*\)/gi,
  ];
  for (const re of patterns) {
    for (const m of html.matchAll(re)) {
      const raw = m[1];
      if (re.source.includes('srcset') && raw.includes(',')) {
        for (const part of raw.split(',')) {
          const abs = resolveAbs(part.trim().replace(/\s+\d+[wx]\s*$/, ''), base);
          if (abs) found.add(abs);
        }
      } else {
        const abs = resolveAbs(raw, base);
        if (abs) found.add(abs);
      }
    }
  }
  return [...found].filter((u) => !shouldSkipHost(u) && isAllowed(u));
}

function localFilePath(urlStr, outDir) {
  const parsed = new URL(urlStr);
  const host = (parsed.hostname || 'unknown').replace(/[^a-zA-Z0-9._-]/g, '_');
  let p = (parsed.pathname || '/index').replace(/^\/+|\/+$/g, '') || 'index';
  const segs = p.split('/').map((s) => s.replace(/[^a-zA-Z0-9._-]/g, '_') || '_');
  let last = segs[segs.length - 1];
  if (!last.includes('.')) {
    segs.push('index.dat');
  }
  const dest = path.resolve(outDir, host, ...segs);
  const resolvedOut = path.resolve(outDir);
  if (!dest.startsWith(resolvedOut + path.sep)) {
    return path.join(resolvedOut, host, crypto.createHash('md5').update(urlStr).digest('hex') + '.dat');
  }
  return dest;
}

function createZip(srcDir, zipPath) {
  return new Promise((resolve) => {
    const output = fs.createWriteStream(zipPath);
    const archive = new ZipArchive({ zlib: { level: 6 } });
    output.on('close', () => resolve(fs.existsSync(zipPath) && fs.statSync(zipPath).size > 0));
    archive.on('error', () => resolve(false));
    archive.pipe(output);
    archive.directory(srcDir, false);
    archive.finalize();
  });
}

export async function handleDownloadWebsite(req, res, downloadsDir) {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-store');
  res.setHeader('X-Accel-Buffering', 'no');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const sse = (event, data) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };
  const log = (level, msg) => sse('log', { level, msg });

  const startTime = Date.now();
  const url = normalizeUrl(req.body?.url);
  const outName = String(req.body?.outdir || 'downloaded').replace(/[^a-zA-Z0-9._-]/g, '_') || 'downloaded';
  const conc = Math.max(1, Math.min(8, parseInt(req.body?.concurrency || '3', 10) || 3));
  const createZipFlag = Boolean(req.body?.create_zip);
  const deepScan = Boolean(req.body?.deepscan);

  if (!url) {
    sse('error', { msg: 'No URL provided' });
    return res.end();
  }

  try {
    await assertSafePublicUrl(url);
  } catch (err) {
    sse('error', { msg: err.message });
    return res.end();
  }

  const stamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 15);
  const hash = crypto.createHash('md5').update(url + Date.now()).digest('hex').slice(0, 6);
  const sessionId = `${stamp}_${hash}`;
  const sessionDir = path.join(downloadsDir, sessionId);
  const outDir = path.join(sessionDir, outName);
  const zipName = `dl_${sessionId}.zip`;
  const zipPath = path.join(downloadsDir, zipName);

  fs.mkdirSync(outDir, { recursive: true });
  dlWriteExpire(sessionDir, 300);
  if (createZipFlag) dlWriteExpire(zipPath, 3600);

  log('head', `Fetching page: ${url}`);
  let html = '';
  let baseUrl = url;
  try {
    const resp = await fetchWithTimeout(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0.0.0 Safari/537.36' },
      redirect: 'follow',
    }, 20000);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    baseUrl = resp.url || url;
    html = await resp.text();
    log('ok', `Page OK HTTP ${resp.status} ${fmtSize(Buffer.byteLength(html))}`);
    // Save main HTML page
    const mainDest = localFilePath(baseUrl, outDir);
    fs.mkdirSync(path.dirname(mainDest), { recursive: true });
    fs.writeFileSync(mainDest, html);
  } catch (err) {
    sse('error', { msg: `Page fetch failed: ${err.message}` });
    return res.end();
  }

  const links = extractLinks(html, baseUrl).slice(0, MAX_TOTAL_ASSETS);
  log('info', `${links.length} downloadable assets queued`);

  const stats = { ok: 0, fail: 0, retry: 0, cdn: 0, bytes: 0, skip: 0, scanned: 0 };
  const deepQueue = [];
  let aborted = false;
  req.on('close', () => { aborted = true; });

  for (let i = 0; i < links.length && !aborted; i += conc) {
    const batch = links.slice(i, i + conc);
    await Promise.all(batch.map(async (assetUrl) => {
      try {
        await assertSafePublicUrl(assetUrl);
        const dest = localFilePath(assetUrl, outDir);
        const r = await fetchWithTimeout(assetUrl, {
          headers: { 'User-Agent': 'Mozilla/5.0 Chrome/124.0.0.0', Referer: baseUrl },
          redirect: 'follow',
        }, 15000);
        if (!r.ok) {
          stats.fail++;
          log('err', `FAILED (HTTP ${r.status}) — ${assetUrl}`);
          return;
        }
        const buf = Buffer.from(await r.arrayBuffer());
        if (buf.length === 0 || buf.length > MAX_FILE_BYTES) {
          stats.skip++;
          return;
        }
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.writeFileSync(dest, buf);
        stats.ok++;
        stats.bytes += buf.length;
        log('ok', `${path.basename(dest)} (${fmtSize(buf.length)})`);
        if (deepScan && /\.css$/i.test(dest) && buf.length < 2 * 1024 * 1024) {
          deepQueue.push({ url: assetUrl, file: dest });
        }
      } catch (err) {
        stats.fail++;
        log('err', `FAILED (${err.message}) — ${assetUrl}`);
      }
    }));
  }

  if (deepScan && deepQueue.length && !aborted) {
    const seen = new Set(links);
    const extra = [];
    for (const item of deepQueue.slice(0, 10)) {
      try {
        const css = fs.readFileSync(item.file, 'utf8');
        for (const m of css.matchAll(/url\(\s*["']?([^"'()\s]+)["']?\s*\)/gi)) {
          const abs = resolveAbs(m[1], item.url);
          if (abs && !seen.has(abs) && isAllowed(abs) && !shouldSkipHost(abs)) {
            seen.add(abs);
            extra.push(abs);
          }
        }
        stats.scanned++;
      } catch { /* ignore */ }
    }
    if (extra.length) {
      log('scan', `Deep scan found ${extra.length} CSS resources`);
      for (const assetUrl of extra.slice(0, 30)) {
        if (aborted) break;
        try {
          await assertSafePublicUrl(assetUrl);
          const dest = localFilePath(assetUrl, outDir);
          const r = await fetchWithTimeout(assetUrl, { redirect: 'follow' }, 10000);
          if (r.ok) {
            const buf = Buffer.from(await r.arrayBuffer());
            if (buf.length > 0 && buf.length <= MAX_FILE_BYTES) {
              fs.mkdirSync(path.dirname(dest), { recursive: true });
              fs.writeFileSync(dest, buf);
              stats.ok++;
              stats.bytes += buf.length;
              log('ok', `⌕ ${path.basename(dest)} (${fmtSize(buf.length)})`);
            }
          }
        } catch { /* ignore */ }
      }
    }
  }

  let zipReady = false;
  if (createZipFlag && stats.ok > 0 && !aborted) {
    log('head', 'Packaging ZIP…');
    zipReady = await createZip(sessionDir, zipPath);
    if (zipReady) {
      log('ok', `ZIP ready — ${fmtSize(fs.statSync(zipPath).size)}`);
    } else {
      log('err', 'ZIP failed');
    }
  }

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  log('head', `Done in ${elapsed}s`);
  log('ok', `✓ ${stats.ok} downloaded · ✗ ${stats.fail} failed`);
  log('info', `Total: ${fmtSize(stats.bytes)}`);

  sse('done', {
    ok: stats.ok,
    fail: stats.fail,
    retry: stats.retry,
    bytes: stats.bytes,
    zip: zipReady ? zipName : '',
    zipSize: zipReady && fs.existsSync(zipPath) ? fs.statSync(zipPath).size : 0,
    sessionId,
  });
  res.end();
}

export function handleDlZip(req, res, downloadsDir) {
  const safe = path.basename(String(req.query.file || ''));
  if (!safe || !/^dl_[a-zA-Z0-9_]+\.zip$/.test(safe)) {
    return res.status(400).json({ error: 'Invalid file parameter' });
  }
  const filePath = path.join(downloadsDir, safe);
  if (!fs.existsSync(filePath) || path.extname(filePath) !== '.zip') {
    return res.status(404).json({ error: 'File not found or expired' });
  }
  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', `attachment; filename="${safe}"`);
  res.setHeader('Cache-Control', 'no-cache, no-store');
  res.sendFile(filePath);
}

export function handleDlCleanup(req, res, downloadsDir) {
  let rawSession = req.body?.session || '';
  if (!rawSession && typeof req.body === 'string') {
    try {
      rawSession = JSON.parse(req.body)?.session || '';
    } catch {
      rawSession = new URLSearchParams(req.body).get('session') || '';
    }
  }
  const sessionId = path.basename(String(rawSession));
  if (sessionId && /^[a-zA-Z0-9_-]+$/.test(sessionId)) {
    const sessionDir = path.join(downloadsDir, sessionId);
    const zipPath = path.join(downloadsDir, `dl_${sessionId}.zip`);
    if (fs.existsSync(zipPath)) {
      if (fs.existsSync(sessionDir)) fs.rmSync(sessionDir, { recursive: true, force: true });
      fs.rmSync(sessionDir + '.expire', { force: true });
      dlWriteExpire(zipPath, 3600);
    } else if (fs.existsSync(sessionDir)) {
      dlWriteExpire(sessionDir, 300);
    }
  }
  res.status(204).end();
}

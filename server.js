import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import multer from 'multer';

import { dlCleanupExpired } from './api/helpers.js';
import { handleCrawl } from './api/crawl.js';
import {
  handleDnsLookup,
  handleWhois,
  handleSslCheck,
  handleSecHeaders,
  handleOgPreview,
  handleHttpInspect,
  handleCheckSitemap,
  handleDownloadSitemap,
} from './api/network.js';
import { handlePageSpeed } from './api/pageSpeed.js';
import {
  handleDownloadWebsite,
  handleDlZip,
  handleDlCleanup,
} from './api/downloader.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = parseInt(process.env.PORT || '3000', 10);
const DOWNLOADS_DIR = path.join(__dirname, 'downloads');
const INDEX_TEMPLATE_PATH = path.join(__dirname, 'views', 'index.html');

if (!fs.existsSync(DOWNLOADS_DIR)) {
  fs.mkdirSync(DOWNLOADS_DIR, { recursive: true });
}

const indexTemplate = fs.readFileSync(INDEX_TEMPLATE_PATH, 'utf8');
const upload = multer();
const app = express();

app.set('trust proxy', true);
app.use(express.urlencoded({ extended: true, limit: '20mb' }));
app.use(express.json({ limit: '20mb' }));
app.use(express.text({ type: 'text/plain' }));

// Static assets & root metadata files
app.use('/assets', express.static(path.join(__dirname, 'assets')));
for (const file of ['sw.js', 'manifest.json', 'robots.txt', 'sitemap.xml', 'ads.txt', 'llms.txt']) {
  app.get(`/${file}`, (_req, res) => {
    const target = path.join(__dirname, file);
    if (fs.existsSync(target)) return res.sendFile(target);
    res.status(404).end();
  });
}

// Dispatch ?action=X requests (matching original PHP api/router.php contract)
async function dispatchAction(req, res) {
  dlCleanupExpired(DOWNLOADS_DIR);
  const action = String(req.query.action || '');
  try {
    switch (action) {
      case 'crawl': return await handleCrawl(req, res);
      case 'dns_lookup': return await handleDnsLookup(req, res);
      case 'whois': return await handleWhois(req, res);
      case 'check_sitemap': return await handleCheckSitemap(req, res);
      case 'download_sitemap': return handleDownloadSitemap(req, res);
      case 'download_website': return await handleDownloadWebsite(req, res, DOWNLOADS_DIR);
      case 'dl_zip': return handleDlZip(req, res, DOWNLOADS_DIR);
      case 'dl_cleanup': return handleDlCleanup(req, res, DOWNLOADS_DIR);
      case 'ssl_check': return await handleSslCheck(req, res);
      case 'sec_headers': return await handleSecHeaders(req, res);
      case 'og_preview': return await handleOgPreview(req, res);
      case 'http_inspect': return await handleHttpInspect(req, res);
      case 'page_speed': return await handlePageSpeed(req, res);
      default:
        return res.status(404).json({ error: `Unknown action: ${action}` });
    }
  } catch (err) {
    console.error(`[API ${action}]`, err);
    if (!res.headersSent) {
      return res.status(500).json({ error: err.message || 'Internal server error' });
    }
    res.end();
  }
}

function renderIndex(req, res) {
  const host = String(req.get('host') || 'localhost:3000').replace(/[^a-zA-Z0-9.:-]/g, '');
  const now = new Date();
  const year = String(now.getUTCFullYear());
  const formattedDate = now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const html = indexTemplate
    .replaceAll('{{HOST}}', host)
    .replaceAll('{{YEAR}}', year)
    .replaceAll('{{DATE}}', formattedDate);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(html);
}

app.post('/', upload.none(), (req, res) => {
  if (req.query.action) return dispatchAction(req, res);
  return renderIndex(req, res);
});

app.get('/', (req, res) => {
  if (req.query.action) return dispatchAction(req, res);
  return renderIndex(req, res);
});

// Fallback for any client-side routes
app.get('/{*splat}', (req, res) => {
  if (req.query.action) return dispatchAction(req, res);
  if (/^\/\./.test(req.path) || req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'Not found' });
  }
  return renderIndex(req, res);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`DEV Toolz Pro listening on http://0.0.0.0:${PORT}`);
});

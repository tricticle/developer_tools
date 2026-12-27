import fs from 'node:fs';
import path from 'node:path';
import dns from 'node:dns/promises';
import net from 'node:net';

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function determineChangeFrequency(url, depth) {
  if (url.includes('/blog/') || url.includes('/news/')) return 'weekly';
  if (url.includes('/product/') || url.includes('/shop/')) return 'daily';
  if (url.includes('/category/') || url.includes('/tag/')) return 'weekly';
  if (url.includes('/about') || url.includes('/contact') || url.includes('/privacy') || url.includes('/terms')) return 'yearly';
  if (depth === 0) return 'daily';
  if (depth === 1) return 'weekly';
  if (depth === 2) return 'monthly';
  return 'yearly';
}

export function normalizeDomain(raw) {
  let domain = String(raw ?? '').trim();
  domain = domain.replace(/^https?:\/\//i, '');
  domain = domain.split('/')[0].split('?')[0].split('#')[0].trim().toLowerCase();
  domain = domain.replace(/\.+$/, '');
  return domain;
}

export function normalizeUrl(raw) {
  let url = String(raw ?? '').trim();
  if (!url) return '';
  if (!/^https?:\/\//i.test(url)) {
    url = 'https://' + url;
  }
  const m = url.match(/^(https?:\/\/)([^/]+)(.*)/i);
  if (m) {
    return m[1].toLowerCase() + m[2].toLowerCase() + m[3];
  }
  return url;
}

export function getUrlExtension(urlStr) {
  try {
    const pathname = new URL(urlStr).pathname || '';
    const base = path.posix.basename(pathname);
    const dot = base.lastIndexOf('.');
    if (dot <= 0) return '';
    return base.slice(dot + 1).toLowerCase().replace(/[^a-z0-9].*$/, '');
  } catch {
    return '';
  }
}

export function isPrivateIp(ip) {
  if (!ip) return true;
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    if (parts[0] === 10) return true;
    if (parts[0] === 127) return true;
    if (parts[0] === 0) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] >= 224) return true;
    return false;
  }
  if (net.isIPv6(ip)) {
    const norm = ip.toLowerCase();
    if (norm === '::1' || norm === '::') return true;
    if (norm.startsWith('fc') || norm.startsWith('fd')) return true;
    if (norm.startsWith('fe80')) return true;
    if (norm.startsWith('::ffff:')) {
      return isPrivateIp(norm.slice(7));
    }
    return false;
  }
  return true;
}

export async function assertSafePublicUrl(urlStr) {
  let parsed;
  try {
    parsed = new URL(urlStr);
  } catch {
    throw new Error('Invalid URL');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http and https URLs are allowed');
  }
  const hostname = parsed.hostname.toLowerCase();
  if (!hostname || hostname === 'localhost' || hostname.endsWith('.local') || hostname.endsWith('.internal')) {
    throw new Error('Private or local hostnames are not allowed');
  }
  if (net.isIP(hostname)) {
    if (isPrivateIp(hostname)) {
      throw new Error('Private IP addresses are not allowed');
    }
    return parsed;
  }
  try {
    const records = await dns.lookup(hostname, { all: true });
    if (records.length === 0) {
      throw new Error(`Could not resolve host ${hostname}`);
    }
    for (const r of records) {
      if (isPrivateIp(r.address)) {
        throw new Error('Target resolves to a private IP address');
      }
    }
  } catch (err) {
    if (err.message.includes('private IP')) throw err;
    throw new Error(`DNS lookup failed for ${hostname}`);
  }
  return parsed;
}

export async function fetchWithTimeout(url, options = {}, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export function dlWriteExpire(targetPath, secs = 300) {
  try {
    const dir = path.dirname(targetPath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(targetPath + '.expire', String(Math.floor(Date.now() / 1000) + secs));
  } catch {
    // ignore cleanup metadata errors
  }
}

export function dlCleanupExpired(baseDir) {
  if (!fs.existsSync(baseDir)) return;
  const now = Math.floor(Date.now() / 1000);
  let entries = [];
  try {
    entries = fs.readdirSync(baseDir);
  } catch {
    return;
  }
  for (const name of entries) {
    if (!name.endsWith('.expire')) continue;
    const expFile = path.join(baseDir, name);
    try {
      const exp = parseInt(fs.readFileSync(expFile, 'utf8'), 10) || 0;
      if (exp === 0 || now < exp) continue;
      const target = expFile.slice(0, -7);
      if (fs.existsSync(target)) {
        fs.rmSync(target, { recursive: true, force: true });
      }
      fs.rmSync(expFile, { force: true });
    } catch {
      // ignore
    }
  }
}

export function fmtSize(bytes) {
  if (bytes >= 1073741824) return (bytes / 1073741824).toFixed(2) + ' GB';
  if (bytes >= 1048576) return (bytes / 1048576).toFixed(2) + ' MB';
  if (bytes >= 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return bytes + ' B';
}

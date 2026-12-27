import tls from 'node:tls';
import {
  normalizeDomain,
  normalizeUrl,
  assertSafePublicUrl,
  fetchWithTimeout,
  escapeHtml,
} from './helpers.js';

const TYPE_NUMS = {
  A: 1, NS: 2, CNAME: 5, SOA: 6, PTR: 12, MX: 15, TXT: 16, AAAA: 28, SRV: 33, CAA: 257,
};

async function dohQuery(name, type) {
  const url = `https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${encodeURIComponent(type)}&do=1`;
  try {
    const resp = await fetchWithTimeout(url, {
      headers: { Accept: 'application/dns-json', 'User-Agent': 'Mozilla/5.0' },
    }, 8000);
    if (!resp.ok) return null;
    return await resp.json();
  } catch {
    return null;
  }
}

function parseDohAnswer(answers, recordType) {
  return (answers || []).map((a) => {
    const r = {
      record_type: recordType,
      host: String(a.name || '').replace(/\.$/, ''),
      ttl: a.TTL ?? null,
      raw: a.data || '',
    };
    const data = String(a.data || '').trim();
    switch (recordType) {
      case 'A': r.ip = data; break;
      case 'AAAA': r.ipv6 = data; break;
      case 'CNAME':
      case 'NS':
      case 'PTR':
        r.target = data.replace(/\.$/, '');
        break;
      case 'MX': {
        const m = data.match(/^(\d+)\s+(.+)$/);
        if (m) {
          r.pri = parseInt(m[1], 10);
          r.target = m[2].replace(/\.$/, '');
        } else {
          r.target = data;
          r.pri = 0;
        }
        break;
      }
      case 'TXT':
        r.txt = data.replace(/^"|"$/g, '').replace(/" "/g, '');
        break;
      case 'SOA': {
        const parts = data.split(/\s+/);
        r.mname = (parts[0] || '').replace(/\.$/, '');
        r.rname = (parts[1] || '').replace(/\.$/, '');
        r.serial = parts[2] || '';
        r.refresh = parts[3] || '';
        r.retry = parts[4] || '';
        r.expire = parts[5] || '';
        r['minimum-ttl'] = parts[6] || '';
        break;
      }
      case 'CAA': {
        const m = data.match(/^(\d+)\s+(\S+)\s+"?([^"]*)"?$/);
        if (m) {
          r.flags = m[1];
          r.tag = m[2];
          r.value = m[3];
        } else {
          r.value = data;
        }
        break;
      }
      case 'SRV': {
        const parts = data.split(/\s+/);
        r.priority = parts[0] || '';
        r.weight = parts[1] || '';
        r.port = parts[2] || '';
        r.target = (parts[3] || '').replace(/\.$/, '');
        break;
      }
      default:
        r.value = data;
    }
    return r;
  });
}

export async function handleDnsLookup(req, res) {
  const domain = normalizeDomain(req.query.domain);
  const type = String(req.query.type || 'ALL').trim().toUpperCase();
  if (!domain) return res.json({ error: 'No domain provided' });

  const lookupTypes = type === 'ALL'
    ? ['A', 'AAAA', 'MX', 'NS', 'TXT', 'CNAME', 'SOA', 'CAA']
    : [type];

  const results = [];
  const errors = [];

  await Promise.all(lookupTypes.map(async (t) => {
    const resp = await dohQuery(domain, t);
    if (!resp) {
      errors.push(`Failed to query ${t} for ${domain}`);
      return;
    }
    if (Array.isArray(resp.Answer) && resp.Answer.length > 0) {
      const wanted = TYPE_NUMS[t];
      const filtered = wanted ? resp.Answer.filter((a) => (a.type || 0) === wanted) : resp.Answer;
      results.push(...parseDohAnswer(filtered, t));
    }
    if ((resp.Status || 0) === 3 && t === 'A') {
      errors.push(`NXDOMAIN — domain ${domain} does not exist.`);
    }
  }));

  const dmarcResp = await dohQuery('_dmarc.' + domain, 'TXT');
  if (Array.isArray(dmarcResp?.Answer) && dmarcResp.Answer.length > 0) {
    const dr = parseDohAnswer(dmarcResp.Answer, 'TXT');
    for (const d of dr) d.host = '_dmarc.' + domain;
    results.push(...dr);
  }

  let spfFound = false;
  let dmarcFound = false;
  let dkimHint = false;
  const mxIssues = [];

  for (const r of results) {
    if (r.record_type === 'TXT') {
      const txt = r.txt || r.raw || '';
      if (/v=spf1/i.test(txt)) spfFound = true;
      if (/v=DMARC1/i.test(txt)) dmarcFound = true;
      if (/v=DKIM1/i.test(txt)) dkimHint = true;
    }
  }

  for (const r of results) {
    if (r.record_type === 'MX' && r.target) {
      const aResp = await dohQuery(r.target, 'A');
      if (!aResp?.Answer?.length) {
        mxIssues.push(`MX host '${r.target}' has no A record — may not receive email.`);
      }
    }
  }

  res.json({
    domain,
    type,
    records: results,
    count: results.length,
    email_health: { spf: spfFound, dmarc: dmarcFound, dkim: dkimHint, mx_issues: mxIssues },
    errors,
    queried_at: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
    source: 'Google DNS-over-HTTPS',
  });
}

let _rdapBootstrapCache = null;
let _rdapBootstrapAt = 0;

async function getRdapBaseForTld(tld) {
  const clean = String(tld || '').toLowerCase();
  if (clean === 'com') return 'https://rdap.verisign.com/com/v1/';
  if (clean === 'net') return 'https://rdap.verisign.com/net/v1/';
  try {
    if (!_rdapBootstrapCache || Date.now() - _rdapBootstrapAt > 86400000) {
      const r = await fetchWithTimeout('https://data.iana.org/rdap/dns.json', {}, 6000);
      if (r.ok) {
        const json = await r.json();
        const map = {};
        for (const [tlds, urls] of json.services || []) {
          const base = urls.find((u) => u.startsWith('https://')) || urls[0];
          if (!base) continue;
          const norm = base.endsWith('/') ? base : base + '/';
          for (const t of tlds) map[String(t).toLowerCase()] = norm;
        }
        _rdapBootstrapCache = map;
        _rdapBootstrapAt = Date.now();
      }
    }
    return _rdapBootstrapCache?.[clean] || null;
  } catch {
    return null;
  }
}

export async function handleWhois(req, res) {
  const domain = normalizeDomain(req.query.domain);
  if (!domain) return res.json({ error: 'No domain provided' });

  const result = { domain, source: 'rdap' };
  const dotIdx = domain.lastIndexOf('.');
  const tldGuess = dotIdx >= 0 ? domain.slice(dotIdx + 1) : '';
  const candidates = [];
  const ianaBase = await getRdapBaseForTld(tldGuess);
  if (ianaBase) candidates.push(`${ianaBase}domain/${encodeURIComponent(domain)}`);
  candidates.push(`https://rdap.org/domain/${encodeURIComponent(domain)}`);

  try {
    let resp = null;
    for (const url of candidates) {
      try {
        const attempt = await fetchWithTimeout(url, {
          headers: { Accept: 'application/rdap+json, application/json', 'User-Agent': 'Mozilla/5.0' },
          redirect: 'follow',
        }, 10000);
        if (attempt.ok) { resp = attempt; break; }
        resp = attempt;
      } catch {
        // try next RDAP endpoint
      }
    }

    if (resp && resp.ok) {
      const rdap = await resp.json();
      let registrar = '';
      for (const entity of rdap.entities || []) {
        if ((entity.roles || []).includes('registrar')) {
          registrar = entity.vcardArray?.[1]?.[1]?.[3] || entity.handle || '';
          if (!registrar && Array.isArray(entity.publicIds)) {
            const pid = entity.publicIds.find((p) => p.type === 'IANA Registrar ID');
            if (pid) registrar = `IANA ID: ${pid.identifier}`;
          }
        }
      }

      let registrant = '';
      let registrantEmail = '';
      let registrantOrg = '';
      for (const entity of rdap.entities || []) {
        if ((entity.roles || []).includes('registrant')) {
          for (const v of entity.vcardArray?.[1] || []) {
            if (v[0] === 'fn') registrant = v[3] || '';
            if (v[0] === 'org') registrantOrg = v[3] || '';
            if (v[0] === 'email') registrantEmail = v[3] || '';
          }
        }
      }

      let created = '';
      let updated = '';
      let expires = '';
      for (const ev of rdap.events || []) {
        const d = String(ev.eventDate || '').slice(0, 10);
        if (ev.eventAction === 'registration') created = d;
        else if (ev.eventAction === 'last changed' || ev.eventAction === 'last update of RDAP database') {
          if (!updated) updated = d;
        } else if (ev.eventAction === 'expiration') expires = d;
      }

      const nameservers = (rdap.nameservers || []).map((ns) => String(ns.ldhName || '').replace(/\.$/, '').toLowerCase());
      const dot = domain.lastIndexOf('.');
      const tld = dot >= 0 ? domain.slice(dot + 1) : '';

      Object.assign(result, {
        registrar: registrar || 'Not disclosed',
        registrant: registrant || 'Not disclosed (RDAP privacy)',
        registrant_org: registrantOrg,
        registrant_email: registrantEmail || 'Redacted for privacy',
        created,
        updated,
        expires,
        status: (rdap.status || []).map((s) => String(s).toLowerCase()),
        nameservers,
        dnssec: rdap.secureDNS?.delegationSigned ? 'Signed' : 'Unsigned',
        handle: rdap.handle || '',
        tld,
        raw_rdap: true,
      });

      if (expires) {
        const expDate = new Date(expires + 'T00:00:00Z');
        const diffDays = Math.floor((expDate.getTime() - Date.now()) / 86400000);
        result.days_until_expiry = diffDays;
      }
    } else if (resp) {
      result.error = `RDAP lookup failed (HTTP ${resp.status}). Domain may not exist or RDAP not supported for this TLD.`;
    } else {
      result.error = 'RDAP lookup failed due to a network error.';
    }
  } catch (err) {
    result.error = `RDAP lookup failed: ${err.message}`;
  }

  // Fetch live NS records
  const nsResp = await dohQuery(domain, 'NS');
  if (Array.isArray(nsResp?.Answer)) {
    const live = new Set();
    for (const a of nsResp.Answer) {
      if ((a.type || 0) === 2) live.add(String(a.data || '').replace(/\.$/, '').toLowerCase());
    }
    result.nameservers_live = [...live];
  }

  res.json(result);
}

export async function handleSslCheck(req, res) {
  const domain = normalizeDomain(req.query.domain);
  if (!domain) return res.json({ error: 'No domain provided' });

  try {
    await assertSafePublicUrl(`https://${domain}/`);
  } catch (err) {
    return res.json({ error: err.message });
  }

  const cert = await new Promise((resolve, reject) => {
    const socket = tls.connect({
      host: domain,
      port: 443,
      servername: domain,
      rejectUnauthorized: false,
      timeout: 12000,
    }, () => {
      try {
        const peer = socket.getPeerCertificate(true);
        socket.end();
        if (!peer || !Object.keys(peer).length) {
          reject(new Error('Could not parse SSL certificate'));
        } else {
          resolve(peer);
        }
      } catch (e) {
        socket.destroy();
        reject(e);
      }
    });
    socket.on('timeout', () => {
      socket.destroy();
      reject(new Error(`Connection timed out to ${domain}:443`));
    });
    socket.on('error', (err) => {
      reject(new Error(`Could not connect to ${domain}:443 — ${err.message}`));
    });
  }).catch((err) => ({ __err: err.message }));

  if (cert.__err) return res.json({ error: cert.__err });

  const validFromDate = new Date(cert.valid_from);
  const validToDate = new Date(cert.valid_to);
  const daysLeft = Math.floor((validToDate.getTime() - Date.now()) / 86400000);

  const sans = [];
  if (cert.subjectaltname) {
    for (const part of String(cert.subjectaltname).split(',')) {
      const trimmed = part.trim();
      if (trimmed.startsWith('DNS:')) sans.push(trimmed.slice(4));
    }
  }

  const subject = cert.subject?.CN || Object.entries(cert.subject || {}).map(([k, v]) => `${k}=${v}`).join(', ');
  const issuer = cert.issuer?.O || cert.issuer?.CN || 'Unknown';

  let hsts = 'Unknown';
  let http2 = 'Not confirmed';
  try {
    const headResp = await fetchWithTimeout(`https://${domain}/`, {
      method: 'HEAD',
      headers: { 'User-Agent': 'Mozilla/5.0' },
      redirect: 'follow',
    }, 8000);
    hsts = headResp.headers.has('strict-transport-security') ? 'Enabled' : 'Not set';
    http2 = 'Not confirmed';
  } catch {
    // ignore optional HEAD check failures
  }

  res.json({
    valid: daysLeft > 0,
    subject,
    issuer,
    valid_from: validFromDate.toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
    valid_to: validToDate.toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
    days_remaining: daysLeft,
    serial: cert.serialNumber || 'Unknown',
    sig_alg: cert.sigalg || 'Unknown',
    sans,
    hsts,
    http2,
    domain,
  });
}

export async function handleSecHeaders(req, res) {
  const url = normalizeUrl(req.query.url);
  if (!url) return res.json({ error: 'No URL provided' });

  try {
    await assertSafePublicUrl(url);
  } catch (err) {
    return res.json({ error: err.message });
  }

  let resp;
  try {
    resp = await fetchWithTimeout(url, {
      method: 'HEAD',
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; SecurityHeadersBot/1.0)' },
      redirect: 'follow',
    }, 15000);
  } catch (err) {
    return res.json({ error: 'Request failed: ' + err.message });
  }

  const rawHeaders = {};
  resp.headers.forEach((v, k) => { rawHeaders[k.toLowerCase()] = v; });

  const checks = [
    { name: 'Strict-Transport-Security', key: 'strict-transport-security', required: true,
      desc: 'Forces HTTPS. Prevents protocol downgrade attacks and cookie hijacking.' },
    { name: 'Content-Security-Policy', key: 'content-security-policy', required: true,
      desc: 'Restricts sources of scripts, styles and other resources. Mitigates XSS attacks.' },
    { name: 'X-Frame-Options', key: 'x-frame-options', required: true,
      desc: 'Prevents clickjacking by controlling whether the page can be embedded in an iframe.' },
    { name: 'X-Content-Type-Options', key: 'x-content-type-options', required: true,
      desc: 'Prevents MIME-type sniffing. Should be set to "nosniff".' },
    { name: 'Referrer-Policy', key: 'referrer-policy', required: false,
      desc: 'Controls how much referrer information is sent with requests.' },
    { name: 'Permissions-Policy', key: 'permissions-policy', required: false,
      desc: 'Controls browser feature access (camera, microphone, geolocation, etc.).' },
    { name: 'Cross-Origin-Opener-Policy', key: 'cross-origin-opener-policy', required: false,
      desc: 'Isolates browsing context to mitigate cross-origin attacks.' },
    { name: 'Cross-Origin-Resource-Policy', key: 'cross-origin-resource-policy', required: false,
      desc: 'Prevents other origins from loading your resources.' },
    { name: 'X-XSS-Protection', key: 'x-xss-protection', required: false,
      desc: 'Legacy XSS filter for older browsers. Largely superseded by CSP.' },
  ];

  let score = 0;
  let passed = 0;
  let failed = 0;
  const headers = checks.map((check) => {
    const present = Object.prototype.hasOwnProperty.call(rawHeaders, check.key);
    const value = present ? rawHeaders[check.key] : null;
    if (present) { score += check.required ? 15 : 5; passed++; }
    else failed++;
    return { ...check, present, value };
  });

  score = Math.min(100, score);
  const grade = score >= 90 ? 'A' : (score >= 75 ? 'B' : (score >= 55 ? 'C' : (score >= 35 ? 'D' : 'F')));

  res.json({ url, grade, score, passed, failed, headers });
}

export async function handleOgPreview(req, res) {
  const url = normalizeUrl(req.query.url);
  if (!url) return res.json({ error: 'No URL provided' });

  try {
    await assertSafePublicUrl(url);
  } catch (err) {
    return res.json({ error: err.message });
  }

  let html = '';
  try {
    const resp = await fetchWithTimeout(url, {
      headers: {
        'User-Agent': 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      redirect: 'follow',
    }, 15000);
    html = (await resp.text()).slice(0, 200000);
  } catch (err) {
    return res.json({ error: 'Could not fetch URL: ' + err.message });
  }

  const decodeEntities = (s) => String(s || '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#0?39;/g, "'");

  const getMeta = (prop, allowName = false) => {
    const escProp = prop.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const patterns = [
      new RegExp(`<meta[^>]+property=["']${escProp}["'][^>]+content=["']([^"']*)["'][^>]*>`, 'i'),
      new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+property=["']${escProp}["'][^>]*>`, 'i'),
    ];
    if (allowName) {
      patterns.push(
        new RegExp(`<meta[^>]+name=["']${escProp}["'][^>]+content=["']([^"']*)["'][^>]*>`, 'i'),
        new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+name=["']${escProp}["'][^>]*>`, 'i'),
      );
    }
    for (const re of patterns) {
      const m = html.match(re);
      if (m) return decodeEntities(m[1]);
    }
    return null;
  };

  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  const raw = {
    title: titleMatch ? decodeEntities(titleMatch[1].trim()) : null,
    og_title: getMeta('og:title'),
    og_description: getMeta('og:description'),
    og_image: getMeta('og:image'),
    og_url: getMeta('og:url'),
    og_site_name: getMeta('og:site_name'),
    og_type: getMeta('og:type'),
    twitter_card: getMeta('twitter:card', true),
    twitter_title: getMeta('twitter:title', true),
    twitter_description: getMeta('twitter:description', true),
    twitter_image: getMeta('twitter:image', true),
    twitter_site: getMeta('twitter:site', true),
    description: getMeta('description', true),
  };

  const data = {};
  for (const [k, v] of Object.entries(raw)) {
    if (v !== null && v !== '') data[k] = v;
  }

  if (!Object.keys(data).length) {
    return res.json({ error: 'No Open Graph or meta tags found on this page.' });
  }
  res.json(data);
}

const STATUS_TEXTS = {
  200: 'OK', 201: 'Created', 204: 'No Content',
  301: 'Moved Permanently', 302: 'Found', 303: 'See Other',
  304: 'Not Modified', 307: 'Temporary Redirect', 308: 'Permanent Redirect',
  400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found',
  405: 'Method Not Allowed', 429: 'Too Many Requests',
  500: 'Internal Server Error', 502: 'Bad Gateway', 503: 'Service Unavailable',
};

export async function handleHttpInspect(req, res) {
  let url = normalizeUrl(req.query.url);
  let method = String(req.query.method || 'GET').trim().toUpperCase();
  const follow = String(req.query.follow ?? '1') === '1';

  if (!url) return res.json({ error: 'No URL provided' });
  if (!['GET', 'HEAD', 'POST'].includes(method)) method = 'GET';

  const redirects = [];
  let currentUrl = url;
  const maxRedirects = follow ? 10 : 0;
  const startTime = Date.now();
  let status = 0;
  let parsedHeaders = {};
  let body = null;

  try {
    for (let hops = 0; ; hops++) {
      await assertSafePublicUrl(currentUrl);
      const resp = await fetchWithTimeout(currentUrl, {
        method,
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; DEVToolzPro/1.0)' },
        redirect: 'manual',
      }, 20000);
      status = resp.status;
      parsedHeaders = {};
      resp.headers.forEach((v, k) => { parsedHeaders[k.toLowerCase()] = v; });

      const isRedirect = [301, 302, 303, 307, 308].includes(status) && parsedHeaders.location;
      if (isRedirect && follow && hops < maxRedirects) {
        redirects.push({ status, url: currentUrl });
        currentUrl = new URL(parsedHeaders.location, currentUrl).toString();
      } else {
        if (method !== 'HEAD') {
          body = (await resp.text()).slice(0, 2048);
        }
        break;
      }
    }
  } catch (err) {
    return res.json({ error: err.message });
  }

  res.json({
    url: currentUrl,
    status,
    status_text: STATUS_TEXTS[status] || 'Unknown',
    headers: parsedHeaders,
    redirects,
    time_ms: Date.now() - startTime,
    body,
  });
}

export async function handleCheckSitemap(req, res) {
  const url = normalizeUrl(req.query.url);
  if (!url) return res.json({ error: 'No URL' });

  let parsed;
  try {
    parsed = await assertSafePublicUrl(url);
  } catch (err) {
    return res.json({ error: err.message });
  }

  const baseUrl = `${parsed.protocol}//${parsed.host}`;
  const candidates = [
    `${baseUrl}/sitemap.xml`,
    `${baseUrl}/sitemap_index.xml`,
    `${baseUrl}/sitemap.xml.gz`,
    `${baseUrl}/sitemap/`,
    `${baseUrl}/sitemap.php`,
  ];

  const robotsFound = [];
  try {
    const rb = await fetchWithTimeout(`${baseUrl}/robots.txt`, {}, 5000);
    if (rb.ok) {
      const txt = await rb.text();
      const matches = txt.matchAll(/^Sitemap:\s*(.+)$/gim);
      for (const m of matches) {
        const sm = m[1].trim();
        if (sm && !candidates.includes(sm)) candidates.push(sm);
        if (sm) robotsFound.push(sm);
      }
    }
  } catch {
    // ignore
  }

  const found = [];
  for (const smUrl of candidates) {
    try {
      await assertSafePublicUrl(smUrl);
      const r = await fetchWithTimeout(smUrl, { method: 'HEAD', redirect: 'follow' }, 5000);
      if (r.status >= 200 && r.status < 400) found.push(smUrl);
    } catch {
      // ignore
    }
  }

  res.json({ sitemaps: found, from_robots: robotsFound, base_url: baseUrl, checked: candidates });
}

export function handleDownloadSitemap(req, res) {
  const raw = req.body?.sitemap_data;
  if (!raw) return res.status(400).send('No sitemap data.');

  let data;
  try {
    data = typeof raw === 'string' ? JSON.parse(raw) : raw;
  } catch {
    return res.status(400).send('Invalid data.');
  }
  if (!Array.isArray(data)) return res.status(400).send('Invalid data.');

  data.sort((a, b) => (Number(b.priority) || 0) - (Number(a.priority) || 0));
  const today = new Date().toISOString().slice(0, 10);

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9 http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">\n';
  for (const item of data) {
    const pri = Number(item.priority ?? 0.5).toFixed(1);
    xml += '    <url>\n';
    xml += `        <loc>${escapeHtml(item.url)}</loc>\n`;
    xml += `        <lastmod>${today}</lastmod>\n`;
    xml += `        <changefreq>${escapeHtml(item.change_freq || 'monthly')}</changefreq>\n`;
    xml += `        <priority>${pri}</priority>\n`;
    xml += '    </url>\n';
  }
  xml += '</urlset>';

  res.setHeader('Content-Type', 'application/xml');
  res.setHeader('Content-Disposition', 'attachment; filename="sitemap.xml"');
  res.send(xml);
}

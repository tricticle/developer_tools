/* PEM Certificate / CSR / OpenSSH Public Key Decoder (Client-Side) */
(function () {
  'use strict';

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function b64ToBytes(b64) {
    const clean = b64.replace(/[^A-Za-z0-9+/=]/g, '');
    const bin = atob(clean);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function toHex(bytes, sep) {
    return Array.from(bytes)
      .map(b => b.toString(16).padStart(2, '0').toUpperCase())
      .join(sep || ':');
  }

  function toB64(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  async function sha256(bytes) {
    if (!window.crypto || !crypto.subtle) return null;
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return new Uint8Array(digest);
  }

  function readUint32(bytes, offset) {
    return (
      ((bytes[offset] << 24) >>> 0) +
      (bytes[offset + 1] << 16) +
      (bytes[offset + 2] << 8) +
      bytes[offset + 3]
    );
  }

  function readMpintBitLength(bytes, offset, len) {
    let start = offset;
    const end = offset + len;
    while (start < end && bytes[start] === 0) start++;
    if (start >= end) return 0;
    const first = bytes[start];
    let topBits = 0;
    let v = first;
    while (v > 0) {
      topBits++;
      v >>= 1;
    }
    return (end - start - 1) * 8 + topBits;
  }

  // Minimal DER TLV parser for X.509 / CSR metadata inspection
  function parseDerLength(bytes, pos) {
    if (pos >= bytes.length) return null;
    const first = bytes[pos++];
    if ((first & 0x80) === 0) return { len: first, pos };
    const n = first & 0x7f;
    if (n === 0 || n > 4 || pos + n > bytes.length) return null;
    let len = 0;
    for (let i = 0; i < n; i++) len = (len << 8) | bytes[pos++];
    return { len, pos };
  }

  function decodeOid(bytes, start, end) {
    if (start >= end) return '';
    const first = bytes[start++];
    const out = [Math.floor(first / 40), first % 40];
    let val = 0;
    while (start < end) {
      const b = bytes[start++];
      val = (val << 7) | (b & 0x7f);
      if ((b & 0x80) === 0) {
        out.push(val);
        val = 0;
      }
    }
    return out.join('.');
  }

  function formatAsn1Time(str, isGen) {
    const clean = str.trim();
    if (!isGen && /^\d{12}Z$/.test(clean)) {
      const yy = parseInt(clean.slice(0, 2), 10);
      const year = yy >= 50 ? 1900 + yy : 2000 + yy;
      return `${year}-${clean.slice(2, 4)}-${clean.slice(4, 6)} ${clean.slice(6, 8)}:${clean.slice(8, 10)}:${clean.slice(10, 12)} UTC`;
    }
    if (isGen && /^\d{14}Z$/.test(clean)) {
      return `${clean.slice(0, 4)}-${clean.slice(4, 6)}-${clean.slice(6, 8)} ${clean.slice(8, 10)}:${clean.slice(10, 12)}:${clean.slice(12, 14)} UTC`;
    }
    return clean;
  }

  const OID_NAMES = {
    '2.5.4.3': 'CN',
    '2.5.4.6': 'C',
    '2.5.4.7': 'L',
    '2.5.4.8': 'ST',
    '2.5.4.10': 'O',
    '2.5.4.11': 'OU',
    '1.2.840.113549.1.1.1': 'RSA Encryption',
    '1.2.840.113549.1.1.11': 'SHA-256 with RSA',
    '1.2.840.113549.1.1.12': 'SHA-384 with RSA',
    '1.2.840.113549.1.1.13': 'SHA-512 with RSA',
    '1.2.840.10045.2.1': 'EC Public Key',
    '1.2.840.10045.3.1.7': 'P-256 (prime256v1)',
    '1.3.132.0.34': 'P-384 (secp384r1)',
    '1.3.132.0.35': 'P-521 (secp521r1)',
    '1.2.840.10045.4.3.2': 'ECDSA with SHA-256',
    '1.2.840.10045.4.3.3': 'ECDSA with SHA-384',
    '1.3.101.112': 'Ed25519',
    '2.5.29.17': 'Subject Alternative Name'
  };

  function collectDerMetadata(bytes, maxNodes) {
    const oids = [];
    const rdns = [];
    const times = [];
    const asciiStrings = [];
    let lastOid = null;
    let visited = 0;

    function walk(start, end, depth) {
      if (depth > 14 || visited > maxNodes) return;
      let pos = start;
      while (pos < end && visited < maxNodes) {
        visited++;
        const tag = bytes[pos++];
        const lenInfo = parseDerLength(bytes, pos);
        if (!lenInfo) break;
        pos = lenInfo.pos;
        const valEnd = pos + lenInfo.len;
        if (valEnd > end) break;

        if (tag === 0x06) {
          const oid = decodeOid(bytes, pos, valEnd);
          lastOid = oid;
          if (OID_NAMES[oid] && !oids.includes(OID_NAMES[oid])) {
            oids.push(OID_NAMES[oid]);
          }
        } else if (tag === 0x0c || tag === 0x13 || tag === 0x16 || tag === 0x14) {
          let s = '';
          for (let i = pos; i < valEnd; i++) {
            const c = bytes[i];
            if (c >= 32 && c <= 126) s += String.fromCharCode(c);
          }
          if (s.length) {
            if (lastOid && OID_NAMES[lastOid] && ['CN', 'C', 'L', 'ST', 'O', 'OU'].includes(OID_NAMES[lastOid])) {
              rdns.push(`${OID_NAMES[lastOid]}=${s}`);
              lastOid = null;
            } else if (tag === 0x16 && s.includes('.')) {
              asciiStrings.push(s);
            } else if (s.length >= 3 && s.length <= 128) {
              asciiStrings.push(s);
            }
          }
        } else if (tag === 0x17 || tag === 0x18) {
          let s = '';
          for (let i = pos; i < valEnd; i++) s += String.fromCharCode(bytes[i]);
          times.push(formatAsn1Time(s, tag === 0x18));
        } else if ((tag & 0x20) !== 0) {
          walk(pos, valEnd, depth + 1);
        }
        pos = valEnd;
      }
    }

    walk(0, bytes.length, 0);
    return { oids, rdns, times, asciiStrings: Array.from(new Set(asciiStrings)).slice(0, 12) };
  }

  function renderRows(rows) {
    return (
      '<div class="cb-kv-list">' +
      rows
        .map(
          ([k, v]) =>
            `<div class="cb-kv-row"><div class="cb-kv-key">${esc(k)}</div><div class="cb-kv-val-wrap"><div class="cb-kv-val">${esc(v)}</div></div></div>`
        )
        .join('') +
      '</div>'
    );
  }

  async function pemDecode() {
    const input = (document.getElementById('pemInput')?.value || '').trim();
    const out = document.getElementById('pemOutput');
    if (!out) return;

    if (!input) {
      out.innerHTML = '<div class="tag tag-neutral">Paste a PEM block (certificate, CSR, public key) or OpenSSH public key to inspect.</div>';
      return;
    }

    // OpenSSH public key format
    const sshMatch = input.match(/^(ssh-rsa|ssh-ed25519|ecdsa-sha2-nistp(?:256|384|521)|sk-ssh-ed25519@openssh\.com)\s+([A-Za-z0-9+/=]+)(?:\s+(.*))?$/);
    if (sshMatch) {
      try {
        const keyType = sshMatch[1];
        const blob = b64ToBytes(sshMatch[2]);
        const comment = (sshMatch[3] || '').trim() || '—';
        const fp = await sha256(blob);
        const rows = [
          ['Format', 'OpenSSH Public Key'],
          ['Key Algorithm', keyType],
          ['Blob Size', `${blob.length} bytes`],
          ['Comment', comment]
        ];
        if (fp) {
          rows.push(['SHA-256 Fingerprint', 'SHA256:' + toB64(fp).replace(/=+$/, '')]);
          rows.push(['SHA-256 (Hex)', toHex(fp, ':')]);
        }
        if (keyType === 'ssh-rsa' && blob.length > 16) {
          let off = 0;
          const algLen = readUint32(blob, off); off += 4 + algLen;
          if (off + 4 <= blob.length) {
            const eLen = readUint32(blob, off); off += 4 + eLen;
            if (off + 4 <= blob.length) {
              const nLen = readUint32(blob, off); off += 4;
              if (off + nLen <= blob.length) {
                rows.push(['Estimated RSA Key Size', `${readMpintBitLength(blob, off, nLen)} bits`]);
              }
            }
          }
        } else if (keyType === 'ssh-ed25519') {
          rows.push(['Key Size', '256 bits (Ed25519)']);
        }
        out.innerHTML = renderRows(rows);
      } catch {
        out.innerHTML = '<div class="tag tag-issue">Could not decode Base64 blob inside OpenSSH key.</div>';
      }
      return;
    }

    // PEM block format
    const pemMatch = input.match(/-----BEGIN ([A-Z0-9 ]+)-----([\s\S]*?)-----END \1-----/);
    if (!pemMatch) {
      out.innerHTML = '<div class="tag tag-issue">Unrecognized format. Provide a valid -----BEGIN ...----- PEM block or OpenSSH public key line.</div>';
      return;
    }

    const label = pemMatch[1].trim();
    const isPrivate = /PRIVATE KEY/i.test(label);
    let bytes;
    try {
      bytes = b64ToBytes(pemMatch[2]);
    } catch {
      out.innerHTML = '<div class="tag tag-issue">Invalid Base64 content inside PEM block.</div>';
      return;
    }

    const fp = await sha256(bytes);
    const rows = [
      ['PEM Block Type', label],
      ['DER Payload Size', `${bytes.length} bytes`]
    ];
    if (fp) {
      rows.push(['SHA-256 Fingerprint', toHex(fp, ':')]);
      rows.push(['SHA-256 (Base64)', toB64(fp).replace(/=+$/, '')]);
    }

    if (isPrivate) {
      out.innerHTML =
        '<div class="tag tag-warn" style="margin-bottom:12px;">Private key detected — parsed locally only. Contents are not transmitted anywhere and key material is hidden.</div>' +
        renderRows(rows);
      return;
    }

    const meta = collectDerMetadata(bytes, 400);
    if (meta.rdns.length) rows.push(['Distinguished Name Fields', meta.rdns.join(', ')]);
    if (meta.times.length >= 2) {
      rows.push(['Validity Not Before', meta.times[0]]);
      rows.push(['Validity Not After', meta.times[1]]);
    } else if (meta.times.length === 1) {
      rows.push(['Timestamp', meta.times[0]]);
    }
    if (meta.oids.length) rows.push(['Detected Algorithms / Curves', meta.oids.join(', ')]);
    if (meta.asciiStrings.length) rows.push(['Notable ASCII / Host Entries', meta.asciiStrings.join(', ')]);

    out.innerHTML =
      '<div class="tag tag-info" style="margin-bottom:12px;">Metadata inspection only — cryptographic signatures and trust chains are not verified in the browser.</div>' +
      renderRows(rows);
  }

  function pemLoadSample() {
    const el = document.getElementById('pemInput');
    if (!el) return;
    el.value = 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl deploy@example.com';
    pemDecode();
  }

  window.pemDecode = pemDecode;
  window.pemLoadSample = pemLoadSample;
})();

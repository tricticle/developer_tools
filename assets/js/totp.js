/* RFC 6238 TOTP 2FA Code Generator & Verifier (Client-Side Web Crypto) */
(function () {
  'use strict';

  const B32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let totpTimer = null;

  function base32ToBytes(input) {
    const clean = String(input || '').toUpperCase().replace(/[^A-Z2-7]/g, '');
    if (!clean.length) return null;
    let bits = '';
    for (let i = 0; i < clean.length; i++) {
      const idx = B32_ALPHABET.indexOf(clean[i]);
      if (idx === -1) return null;
      bits += idx.toString(2).padStart(5, '0');
    }
    const len = Math.floor(bits.length / 8);
    if (!len) return null;
    const out = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      out[i] = parseInt(bits.slice(i * 8, i * 8 + 8), 2);
    }
    return out;
  }

  async function computeTotpAt(secretBytes, counter, digits) {
    const buf = new ArrayBuffer(8);
    const view = new DataView(buf);
    view.setUint32(0, Math.floor(counter / 0x100000000), false);
    view.setUint32(4, counter >>> 0, false);

    const key = await crypto.subtle.importKey(
      'raw',
      secretBytes,
      { name: 'HMAC', hash: 'SHA-1' },
      false,
      ['sign']
    );
    const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, buf));
    const offset = sig[sig.length - 1] & 0x0f;
    const bin =
      ((sig[offset] & 0x7f) << 24) |
      ((sig[offset + 1] & 0xff) << 16) |
      ((sig[offset + 2] & 0xff) << 8) |
      (sig[offset + 3] & 0xff);
    const mod = Math.pow(10, digits);
    return String(bin % mod).padStart(digits, '0');
  }

  async function totpUpdate() {
    const secretEl = document.getElementById('totpSecret');
    const digitsEl = document.getElementById('totpDigits');
    const periodEl = document.getElementById('totpPeriod');
    const codeEl = document.getElementById('totpCode');
    const remEl = document.getElementById('totpRemaining');
    const barEl = document.getElementById('totpProgressBar');
    if (!secretEl || !codeEl) return;

    const secretRaw = secretEl.value.trim();
    const digits = parseInt(digitsEl?.value || '6', 10) === 8 ? 8 : 6;
    const period = Math.max(10, Math.min(120, parseInt(periodEl?.value || '30', 10) || 30));

    const nowSec = Math.floor(Date.now() / 1000);
    const remaining = period - (nowSec % period);
    const counter = Math.floor(nowSec / period);

    if (remEl) remEl.textContent = `${remaining}s`;
    if (barEl) barEl.style.width = `${Math.round((remaining / period) * 100)}%`;

    if (!secretRaw) {
      codeEl.textContent = digits === 8 ? '--------' : '------';
      return;
    }

    const bytes = base32ToBytes(secretRaw);
    if (!bytes) {
      codeEl.textContent = 'INVALID';
      return;
    }

    if (!window.crypto || !crypto.subtle) {
      codeEl.textContent = 'NO CRYPTO';
      return;
    }

    try {
      const code = await computeTotpAt(bytes, counter, digits);
      codeEl.textContent = digits === 6 ? `${code.slice(0, 3)} ${code.slice(3)}` : `${code.slice(0, 4)} ${code.slice(4)}`;
    } catch {
      codeEl.textContent = 'ERROR';
    }
  }

  async function totpVerify() {
    const secretRaw = (document.getElementById('totpSecret')?.value || '').trim();
    const inputCode = (document.getElementById('totpVerifyInput')?.value || '').replace(/\s+/g, '');
    const digits = parseInt(document.getElementById('totpDigits')?.value || '6', 10) === 8 ? 8 : 6;
    const period = Math.max(10, Math.min(120, parseInt(document.getElementById('totpPeriod')?.value || '30', 10) || 30));
    const resEl = document.getElementById('totpVerifyResult');
    if (!resEl) return;

    const bytes = base32ToBytes(secretRaw);
    if (!bytes) {
      resEl.innerHTML = '<span class="tag tag-issue">Enter a valid Base32 secret first.</span>';
      return;
    }
    if (!/^\d+$/.test(inputCode) || inputCode.length !== digits) {
      resEl.innerHTML = `<span class="tag tag-warn">Enter a ${digits}-digit numeric code to verify.</span>`;
      return;
    }

    const counter = Math.floor(Date.now() / 1000 / period);
    const windows = [
      { delta: 0, label: 'current window' },
      { delta: -1, label: 'previous window (-1 step)' },
      { delta: 1, label: 'next window (+1 step)' }
    ];
    for (const w of windows) {
      const expected = await computeTotpAt(bytes, counter + w.delta, digits);
      if (expected === inputCode) {
        resEl.innerHTML = `<span class="tag tag-good">Valid TOTP code (matched ${w.label}).</span>`;
        return;
      }
    }
    resEl.innerHTML = '<span class="tag tag-issue">Code does not match current, previous, or next time window.</span>';
  }

  function totpRandomSecret() {
    const bytes = new Uint8Array(20);
    crypto.getRandomValues(bytes);
    let bits = '';
    for (let i = 0; i < bytes.length; i++) bits += bytes[i].toString(2).padStart(8, '0');
    let out = '';
    for (let i = 0; i + 5 <= bits.length; i += 5) {
      out += B32_ALPHABET[parseInt(bits.slice(i, i + 5), 2)];
    }
    const secretEl = document.getElementById('totpSecret');
    if (secretEl) {
      secretEl.value = out;
      totpUpdate();
    }
  }

  function totpCopy() {
    const code = (document.getElementById('totpCode')?.textContent || '').replace(/\s+/g, '');
    if (!/^\d{6,8}$/.test(code)) return;
    navigator.clipboard.writeText(code).then(() => {
      if (typeof showNotifToast === 'function') showNotifToast('TOTP code copied');
    });
  }

  function totpStart() {
    if (totpTimer) clearInterval(totpTimer);
    totpUpdate();
    totpTimer = setInterval(totpUpdate, 1000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', totpStart);
  } else {
    totpStart();
  }

  window.totpUpdate = totpUpdate;
  window.totpVerify = totpVerify;
  window.totpRandomSecret = totpRandomSecret;
  window.totpCopy = totpCopy;
})();

/* WCAG Color Contrast Checker (Client-Side) */
(function () {
  'use strict';

  function normalizeHex(val) {
    let h = String(val || '').trim().replace(/^#/, '');
    if (/^[0-9a-fA-F]{3}$/.test(h)) {
      h = h.split('').map(c => c + c).join('');
    }
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
    return '#' + h.toUpperCase();
  }

  function hexToRgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function luminance(hex) {
    const [r, g, b] = hexToRgb(hex).map(v => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function contrastRatio(fg, bg) {
    const l1 = luminance(fg);
    const l2 = luminance(bg);
    const hi = Math.max(l1, l2);
    const lo = Math.min(l1, l2);
    return (hi + 0.05) / (lo + 0.05);
  }

  function setBadge(id, pass, label) {
    const el = document.getElementById(id);
    if (!el) return;
    el.className = 'cb-check-item ' + (pass ? 'is-ok' : 'is-warn');
    el.textContent = `${pass ? 'PASS' : 'FAIL'} — ${label}`;
  }

  function ccUpdate(source) {
    const fgHexEl = document.getElementById('ccFgHex');
    const bgHexEl = document.getElementById('ccBgHex');
    const fgPickEl = document.getElementById('ccFgPicker');
    const bgPickEl = document.getElementById('ccBgPicker');
    if (!fgHexEl || !bgHexEl) return;

    if (source === 'picker') {
      fgHexEl.value = (fgPickEl?.value || '#0F172A').toUpperCase();
      bgHexEl.value = (bgPickEl?.value || '#FFFFFF').toUpperCase();
    }

    const fg = normalizeHex(fgHexEl.value) || '#0F172A';
    const bg = normalizeHex(bgHexEl.value) || '#FFFFFF';

    if (fgPickEl) fgPickEl.value = fg;
    if (bgPickEl) bgPickEl.value = bg;

    const ratio = contrastRatio(fg, bg);
    const ratioEl = document.getElementById('ccRatio');
    if (ratioEl) ratioEl.textContent = `${ratio.toFixed(2)}:1`;

    setBadge('ccAaNormal', ratio >= 4.5, 'AA Normal Text (4.5:1)');
    setBadge('ccAaaNormal', ratio >= 7.0, 'AAA Normal Text (7.0:1)');
    setBadge('ccAaLarge', ratio >= 3.0, 'AA Large Text (3.0:1)');
    setBadge('ccAaaLarge', ratio >= 4.5, 'AAA Large Text (4.5:1)');
    setBadge('ccUiComp', ratio >= 3.0, 'UI Components & Borders (3.0:1)');

    const prev = document.getElementById('ccPreview');
    if (prev) {
      prev.style.backgroundColor = bg;
      prev.style.color = fg;
    }
    const prevBtn = document.getElementById('ccPreviewBorder');
    if (prevBtn) {
      prevBtn.style.borderColor = fg;
      prevBtn.style.color = fg;
    }
  }

  function ccSwap() {
    const fgHexEl = document.getElementById('ccFgHex');
    const bgHexEl = document.getElementById('ccBgHex');
    if (!fgHexEl || !bgHexEl) return;
    const tmp = fgHexEl.value;
    fgHexEl.value = bgHexEl.value;
    bgHexEl.value = tmp;
    ccUpdate('hex');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => ccUpdate('hex'));
  } else {
    ccUpdate('hex');
  }

  window.ccUpdate = ccUpdate;
  window.ccSwap = ccSwap;
})();

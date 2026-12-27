/* Aspect Ratio & Scale Calculator (Client-Side) */
(function () {
  'use strict';

  function gcd(a, b) {
    a = Math.abs(Math.round(a));
    b = Math.abs(Math.round(b));
    while (b) { [a, b] = [b, a % b]; }
    return a || 1;
  }

  function arPreset(w, h) {
    const we = document.getElementById('arW');
    const he = document.getElementById('arH');
    if (we) we.value = String(w);
    if (he) he.value = String(h);
    arCalc('w');
  }

  function arCalc(src) {
    const w = Math.max(1, parseFloat(document.getElementById('arW')?.value || '1920') || 1920);
    const h = Math.max(1, parseFloat(document.getElementById('arH')?.value || '1080') || 1080);
    const g = gcd(w, h);
    const rw = Math.round(w / g);
    const rh = Math.round(h / g);

    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('arRatioOut', `${rw}:${rh}`);
    set('arDecimalOut', (w / h).toFixed(3));
    set('arPixelsOut', `${Math.round(w * h).toLocaleString()} px`);

    const nwEl = document.getElementById('arNewW');
    const nhEl = document.getElementById('arNewH');
    if (nwEl && nhEl) {
      if (src === 'newW') {
        const nw = parseFloat(nwEl.value || '0') || 0;
        nhEl.value = nw ? String(Math.round((nw * h) / w)) : '';
      } else if (src === 'newH') {
        const nh = parseFloat(nhEl.value || '0') || 0;
        nwEl.value = nh ? String(Math.round((nh * w) / h)) : '';
      } else {
        const nw = parseFloat(nwEl.value || '1280') || 1280;
        nhEl.value = String(Math.round((nw * h) / w));
      }
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('arW')) arCalc('w');
  });

  window.arPreset = arPreset;
  window.arCalc = arCalc;
})();

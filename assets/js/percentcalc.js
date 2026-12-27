/* Percentage & Quick Business Math Calculator (Client-Side) */
(function () {
  'use strict';

  function fmt(n) {
    return Number.isFinite(n) ? n.toLocaleString(undefined, { maximumFractionDigits: 4 }) : '—';
  }

  function pctCalc() {
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    const a1 = parseFloat(document.getElementById('pctA1')?.value || '0') || 0;
    const b1 = parseFloat(document.getElementById('pctB1')?.value || '0') || 0;
    set('pctR1', fmt((a1 / 100) * b1));

    const a2 = parseFloat(document.getElementById('pctA2')?.value || '0') || 0;
    const b2 = parseFloat(document.getElementById('pctB2')?.value || '0') || 0;
    set('pctR2', b2 !== 0 ? `${fmt((a2 / b2) * 100)}%` : '—');

    const a3 = parseFloat(document.getElementById('pctA3')?.value || '0') || 0;
    const b3 = parseFloat(document.getElementById('pctB3')?.value || '0') || 0;
    const chg = a3 !== 0 ? ((b3 - a3) / Math.abs(a3)) * 100 : NaN;
    set('pctR3', Number.isFinite(chg) ? `${chg >= 0 ? '+' : ''}${fmt(chg)}%` : '—');

    const a4 = parseFloat(document.getElementById('pctA4')?.value || '0') || 0;
    const b4 = parseFloat(document.getElementById('pctB4')?.value || '0') || 0;
    set('pctR4', fmt(a4 * (1 + b4 / 100)));
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('pctA1')) pctCalc();
  });

  window.pctCalc = pctCalc;
})();

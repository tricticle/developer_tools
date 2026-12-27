/* Compound Interest & SIP Investment Calculator (Client-Side) */
(function () {
  'use strict';

  function fmt(n) {
    return Number.isFinite(n) ? n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00';
  }

  function cmpCalc() {
    const initial = Math.max(0, parseFloat(document.getElementById('cmpInitial')?.value || '0') || 0);
    const monthly = Math.max(0, parseFloat(document.getElementById('cmpMonthly')?.value || '0') || 0);
    const rate = Math.max(0, parseFloat(document.getElementById('cmpRate')?.value || '0') || 0) / 100;
    const years = Math.max(1, Math.min(60, parseInt(document.getElementById('cmpYears')?.value || '10', 10) || 10));
    const freq = parseInt(document.getElementById('cmpFreq')?.value || '12', 10) || 12;

    const effMonthlyRate = Math.pow(1 + rate / freq, freq / 12) - 1;
    let bal = initial;
    let contributed = initial;
    let rows = '';

    for (let yr = 1; yr <= years; yr++) {
      for (let m = 0; m < 12; m++) {
        bal = bal * (1 + effMonthlyRate) + monthly;
        contributed += monthly;
      }
      const gained = Math.max(0, bal - contributed);
      rows += `<tr><td class="mono">Year ${yr}</td><td class="mono">$${fmt(contributed)}</td><td class="mono">$${fmt(gained)}</td><td class="mono">$${fmt(bal)}</td></tr>`;
    }

    const totalGain = Math.max(0, bal - contributed);
    const roi = contributed > 0 ? (totalGain / contributed) * 100 : 0;

    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('cmpFutureOut', `$${fmt(bal)}`);
    set('cmpContribOut', `$${fmt(contributed)}`);
    set('cmpGainOut', `$${fmt(totalGain)}`);
    set('cmpRoiOut', `${roi.toFixed(1)}%`);

    const tbody = document.getElementById('cmpTable');
    if (tbody) tbody.innerHTML = rows;
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('cmpInitial')) cmpCalc();
  });

  window.cmpCalc = cmpCalc;
})();

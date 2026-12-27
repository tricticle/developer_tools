/* GST / VAT / Sales Tax Calculator (Client-Side) */
(function () {
  'use strict';

  function fmt(n) {
    return Number.isFinite(n) ? n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00';
  }

  function gstSetRate(rate) {
    const el = document.getElementById('gstRate');
    if (el) el.value = String(rate);
    gstCalc();
  }

  function gstCalc() {
    const amount = parseFloat(document.getElementById('gstAmount')?.value || '0') || 0;
    const rate = Math.max(0, parseFloat(document.getElementById('gstRate')?.value || '0') || 0);
    const mode = document.getElementById('gstMode')?.value || 'exclusive';
    const cur = document.getElementById('gstCurrency')?.value || '$';

    let net = 0;
    let tax = 0;
    let gross = 0;

    if (mode === 'inclusive') {
      gross = amount;
      net = amount / (1 + rate / 100);
      tax = gross - net;
    } else {
      net = amount;
      tax = amount * (rate / 100);
      gross = net + tax;
    }

    const half = tax / 2;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('gstNetOut', `${cur}${fmt(net)}`);
    set('gstTaxOut', `${cur}${fmt(tax)}`);
    set('gstGrossOut', `${cur}${fmt(gross)}`);
    set('gstHalfOut', `${cur}${fmt(half)}`);
    set('gstBreakdown', `${mode === 'inclusive' ? 'Tax-inclusive reverse calculation' : 'Tax-exclusive addition'} at ${rate}% → Base ${cur}${fmt(net)} + Tax ${cur}${fmt(tax)} (split ${cur}${fmt(half)} / ${cur}${fmt(half)}) = Total ${cur}${fmt(gross)}`);
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('gstAmount')) gstCalc();
  });

  window.gstSetRate = gstSetRate;
  window.gstCalc = gstCalc;
})();

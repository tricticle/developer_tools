/* Tip & Bill Splitter Calculator (Client-Side) */
(function () {
  'use strict';

  function fmt(n) {
    return Number.isFinite(n) ? n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00';
  }

  function bsSetTip(pct) {
    const el = document.getElementById('bsTip');
    if (el) el.value = String(pct);
    bsCalc();
  }

  function bsCalc() {
    const bill = Math.max(0, parseFloat(document.getElementById('bsAmount')?.value || '0') || 0);
    const tipPct = Math.max(0, parseFloat(document.getElementById('bsTip')?.value || '0') || 0);
    const taxPct = Math.max(0, parseFloat(document.getElementById('bsTax')?.value || '0') || 0);
    const people = Math.max(1, parseInt(document.getElementById('bsPeople')?.value || '1', 10) || 1);

    const tax = bill * (taxPct / 100);
    const tip = bill * (tipPct / 100);
    const total = bill + tax + tip;

    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('bsTotalOut', `$${fmt(total)}`);
    set('bsPerPersonOut', `$${fmt(total / people)}`);
    set('bsTipOut', `$${fmt(tip)}`);
    set('bsTipPersonOut', `$${fmt(tip / people)}`);
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('bsAmount')) bsCalc();
  });

  window.bsSetTip = bsSetTip;
  window.bsCalc = bsCalc;
})();

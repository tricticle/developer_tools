/* Quick Totals & Expense Number Sheet (Client-Side) */
(function () {
  'use strict';

  function fmt(n) {
    return Number.isFinite(n) ? n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00';
  }

  function qtCalc() {
    const raw = document.getElementById('qtInput')?.value || '';
    const taxPct = Math.max(0, parseFloat(document.getElementById('qtTax')?.value || '0') || 0);
    const nums = (raw.match(/-?\d+(?:,\d{3})*(?:\.\d+)?/g) || []).map(x => Number(x.replace(/,/g, ''))).filter(Number.isFinite);

    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    if (!nums.length) {
      ['qtSumOut', 'qtTaxTotalOut', 'qtAvgOut', 'qtMedianOut', 'qtMinMaxOut'].forEach(id => set(id, '—'));
      set('qtCountOut', '0');
      return;
    }

    const sum = nums.reduce((a, b) => a + b, 0);
    const avg = sum / nums.length;
    const sorted = nums.slice().sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    const median = sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
    const taxTotal = sum * (1 + taxPct / 100);

    set('qtCountOut', String(nums.length));
    set('qtSumOut', fmt(sum));
    set('qtTaxTotalOut', fmt(taxTotal));
    set('qtAvgOut', fmt(avg));
    set('qtMedianOut', fmt(median));
    set('qtMinMaxOut', `${fmt(sorted[0])} / ${fmt(sorted[sorted.length - 1])}`);
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('qtInput')) qtCalc();
  });

  window.qtCalc = qtCalc;
})();

/* Break-Even & ROI Calculator (Client-Side) */
(function () {
  'use strict';

  function fmt(n) {
    return Number.isFinite(n) ? n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00';
  }

  function beCalc() {
    const fixed = Math.max(0, parseFloat(document.getElementById('beFixed')?.value || '0') || 0);
    const unitVar = Math.max(0, parseFloat(document.getElementById('beVarCost')?.value || '0') || 0);
    const price = Math.max(0, parseFloat(document.getElementById('bePrice')?.value || '0') || 0);
    const units = Math.max(0, parseFloat(document.getElementById('beUnits')?.value || '0') || 0);

    const contrib = price - unitVar;
    const beUnits = contrib > 0 ? Math.ceil(fixed / contrib) : Infinity;
    const beRev = Number.isFinite(beUnits) ? beUnits * price : Infinity;

    const totalCost = fixed + unitVar * units;
    const totalRev = price * units;
    const netProfit = totalRev - totalCost;
    const roi = totalCost > 0 ? (netProfit / totalCost) * 100 : 0;

    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('beUnitsOut', Number.isFinite(beUnits) ? beUnits.toLocaleString() : 'N/A');
    set('beRevOut', Number.isFinite(beRev) ? `$${fmt(beRev)}` : 'N/A');
    set('beProfitOut', `$${fmt(netProfit)}`);
    set('beRoiOut', `${roi.toFixed(1)}%`);

    const note = document.getElementById('beNote');
    if (note) {
      if (contrib <= 0) {
        note.innerHTML = '<span class="tag tag-issue">Selling price must exceed variable cost per unit to break even.</span>';
      } else {
        note.innerHTML = `<span class="tag ${netProfit >= 0 ? 'tag-good' : 'tag-warn'}">Contribution margin: $${fmt(contrib)} / unit (${((contrib / price) * 100).toFixed(1)}%). At ${units.toLocaleString()} units, net ${netProfit >= 0 ? 'profit' : 'loss'} is $${fmt(Math.abs(netProfit))}.</span>`;
      }
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('beFixed')) beCalc();
  });

  window.beCalc = beCalc;
})();

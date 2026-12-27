/* Fuel Cost & Trip Calculator (Client-Side) */
(function () {
  'use strict';

  function fmt(n) {
    return Number.isFinite(n) ? n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00';
  }

  function fuelCalc() {
    const dist = Math.max(0, parseFloat(document.getElementById('fuelDist')?.value || '0') || 0);
    const eff = Math.max(0.1, parseFloat(document.getElementById('fuelEff')?.value || '10') || 10);
    const price = Math.max(0, parseFloat(document.getElementById('fuelPrice')?.value || '0') || 0);
    const ppl = Math.max(1, parseInt(document.getElementById('fuelPeople')?.value || '1', 10) || 1);
    const unit = document.getElementById('fuelUnit')?.value || 'mpg';

    let fuelNeeded = 0;
    let unitLbl = 'gal';
    if (unit === 'l100') {
      fuelNeeded = (dist / 100) * eff;
      unitLbl = 'L';
    } else if (unit === 'kmpl') {
      fuelNeeded = dist / eff;
      unitLbl = 'L';
    } else {
      fuelNeeded = dist / eff;
      unitLbl = 'gal';
    }

    const totalCost = fuelNeeded * price;
    const perPerson = totalCost / ppl;
    const perDist = dist > 0 ? totalCost / dist : 0;

    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('fuelNeededOut', `${fuelNeeded.toFixed(2)} ${unitLbl}`);
    set('fuelCostOut', `$${fmt(totalCost)}`);
    set('fuelPersonOut', `$${fmt(perPerson)}`);
    set('fuelPerDistOut', `$${perDist.toFixed(3)} / ${unit === 'mpg' ? 'mi' : 'km'}`);
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('fuelDist')) fuelCalc();
  });

  window.fuelCalc = fuelCalc;
})();

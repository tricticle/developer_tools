/* Salary / Hourly / Annual Wage Converter (Client-Side) */
(function () {
  'use strict';

  function fmt(n) {
    return Number.isFinite(n) ? n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00';
  }

  function salCalc() {
    const amount = Math.max(0, parseFloat(document.getElementById('salAmount')?.value || '0') || 0);
    const period = document.getElementById('salPeriod')?.value || 'year';
    const hrsPerWeek = Math.max(1, parseFloat(document.getElementById('salHours')?.value || '40') || 40);
    const weeksPerYear = Math.max(1, Math.min(52, parseFloat(document.getElementById('salWeeks')?.value || '52') || 52));
    const taxPct = Math.max(0, Math.min(90, parseFloat(document.getElementById('salTaxPct')?.value || '0') || 0));

    const totalHours = hrsPerWeek * weeksPerYear;
    let annual = 0;
    if (period === 'hour') annual = amount * totalHours;
    else if (period === 'day') annual = amount * (hrsPerWeek / 8) * weeksPerYear;
    else if (period === 'week') annual = amount * weeksPerYear;
    else if (period === 'biweek') annual = amount * (weeksPerYear / 2);
    else if (period === 'month') annual = amount * 12;
    else annual = amount;

    const netMult = 1 - taxPct / 100;
    const rows = [
      ['Annual', annual, annual * netMult],
      ['Monthly', annual / 12, (annual / 12) * netMult],
      ['Bi-weekly', annual / (weeksPerYear / 2), (annual / (weeksPerYear / 2)) * netMult],
      ['Weekly', annual / weeksPerYear, (annual / weeksPerYear) * netMult],
      ['Daily (8h)', (annual / totalHours) * 8, (annual / totalHours) * 8 * netMult],
      ['Hourly', annual / totalHours, (annual / totalHours) * netMult],
      ['Overtime (1.5×)', (annual / totalHours) * 1.5, (annual / totalHours) * 1.5 * netMult]
    ];

    const body = document.getElementById('salTable');
    if (body) {
      body.innerHTML = rows
        .map(([label, g, n]) => `<tr><td>${label}</td><td class="mono">$${fmt(g)}</td><td class="mono">$${fmt(n)}</td></tr>`)
        .join('');
    }
    const netAnn = document.getElementById('salNetAnnual');
    if (netAnn) netAnn.textContent = `$${fmt(annual * netMult)}`;
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('salAmount')) salCalc();
  });

  window.salCalc = salCalc;
})();

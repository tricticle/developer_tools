/* Freelance Hourly / Day / Project Rate Calculator (Client-Side) */
(function () {
  'use strict';

  function fmt(n) {
    return Number.isFinite(n) ? n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00';
  }

  function frCalc() {
    const targetNet = Math.max(0, parseFloat(document.getElementById('frTarget')?.value || '0') || 0);
    const expenses = Math.max(0, parseFloat(document.getElementById('frExpenses')?.value || '0') || 0);
    const taxPct = Math.max(0, Math.min(80, parseFloat(document.getElementById('frTax')?.value || '0') || 0));
    const billableHrs = Math.max(1, parseFloat(document.getElementById('frHours')?.value || '25') || 25);
    const workWeeks = Math.max(1, Math.min(52, parseFloat(document.getElementById('frWeeks')?.value || '48') || 48));

    const grossNeeded = (targetNet / (1 - taxPct / 100)) + expenses;
    const totalBillable = billableHrs * workWeeks;
    const hourly = grossNeeded / totalBillable;

    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('frHourlyOut', `$${fmt(hourly)}/hr`);
    set('frDayOut', `$${fmt(hourly * 8)}/day`);
    set('frGrossOut', `$${fmt(grossNeeded)}`);
    set('frBillableOut', `${Math.round(totalBillable).toLocaleString()} hrs/yr`);
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('frTarget')) frCalc();
  });

  window.frCalc = frCalc;
})();

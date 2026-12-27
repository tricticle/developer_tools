/* Loan / EMI & Mortgage Calculator with Amortization Schedule (Client-Side) */
(function () {
  'use strict';

  function fmt(n) {
    return Number.isFinite(n) ? n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00';
  }

  function emiCalc() {
    const P = Math.max(0, parseFloat(document.getElementById('emiPrincipal')?.value || '0') || 0);
    const annualRate = Math.max(0, parseFloat(document.getElementById('emiRate')?.value || '0') || 0);
    const years = Math.max(0.1, parseFloat(document.getElementById('emiYears')?.value || '1') || 1);
    const n = Math.max(1, Math.round(years * 12));
    const r = annualRate / 12 / 100;

    let monthly = 0;
    if (r === 0) {
      monthly = P / n;
    } else {
      const f = Math.pow(1 + r, n);
      monthly = (P * r * f) / (f - 1);
    }

    const totalPay = monthly * n;
    const totalInt = Math.max(0, totalPay - P);

    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('emiMonthlyOut', `$${fmt(monthly)}`);
    set('emiInterestOut', `$${fmt(totalInt)}`);
    set('emiTotalOut', `$${fmt(totalPay)}`);

    const tbody = document.getElementById('emiSchedule');
    if (!tbody) return;
    let bal = P;
    let rows = '';
    const maxYears = Math.min(40, Math.ceil(n / 12));
    for (let yr = 1; yr <= maxYears; yr++) {
      let yrPrin = 0;
      let yrInt = 0;
      const months = yr === maxYears ? n - (yr - 1) * 12 : 12;
      for (let m = 0; m < months; m++) {
        const interest = bal * r;
        const principal = Math.min(bal, monthly - interest);
        yrInt += interest;
        yrPrin += principal;
        bal = Math.max(0, bal - principal);
      }
      rows += `<tr><td class="mono">Year ${yr}</td><td class="mono">$${fmt(yrPrin)}</td><td class="mono">$${fmt(yrInt)}</td><td class="mono">$${fmt(bal)}</td></tr>`;
    }
    tbody.innerHTML = rows;
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('emiPrincipal')) emiCalc();
  });

  window.emiCalc = emiCalc;
})();

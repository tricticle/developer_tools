/* SaaS Burn Rate & Runway Calculator (Client-Side) */
(function () {
  'use strict';

  function fmt(n) {
    return Number.isFinite(n) ? n.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 }) : '0';
  }

  function runCalc() {
    const cash = Math.max(0, parseFloat(document.getElementById('runCash')?.value || '0') || 0);
    const mrr = Math.max(0, parseFloat(document.getElementById('runMrr')?.value || '0') || 0);
    const exp = Math.max(0, parseFloat(document.getElementById('runExpenses')?.value || '0') || 0);
    const growthPct = Math.max(-50, Math.min(100, parseFloat(document.getElementById('runGrowth')?.value || '0') || 0)) / 100;

    const netBurn = exp - mrr;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('runBurnOut', netBurn > 0 ? `$${fmt(netBurn)}/mo` : `+$${fmt(Math.abs(netBurn))}/mo`);

    if (netBurn <= 0) {
      set('runMonthsOut', 'Profitable');
      set('runZeroDateOut', 'Cash-flow positive');
      set('runGrowthNote', 'Monthly revenue currently covers operating expenses.');
      return;
    }

    const staticMonths = cash / netBurn;
    // Simulate with monthly revenue compounding (capped at 120 months)
    let bal = cash;
    let curMrr = mrr;
    let simMonths = 0;
    while (bal > 0 && simMonths < 120) {
      bal -= Math.max(0, exp - curMrr);
      if (exp - curMrr <= 0) {
        simMonths = 121;
        break;
      }
      curMrr *= (1 + growthPct);
      simMonths++;
    }

    set('runMonthsOut', simMonths > 120 ? 'Default Alive' : `${simMonths} mo`);
    if (simMonths <= 120) {
      const zeroDate = new Date();
      zeroDate.setMonth(zeroDate.getMonth() + simMonths);
      set('runZeroDateOut', zeroDate.toLocaleDateString(undefined, { month: 'short', year: 'numeric' }));
    } else {
      set('runZeroDateOut', 'Never (grows profitable)');
    }
    set('runGrowthNote', `Static runway at 0% growth: ${staticMonths.toFixed(1)} months. Modeled with ${(growthPct * 100).toFixed(1)}% monthly MRR growth.`);
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('runCash')) runCalc();
  });

  window.runCalc = runCalc;
})();

/* Discount, Markup & Profit Margin Calculator (Client-Side) */
(function () {
  'use strict';

  let mcMode = 'discount';

  function fmt(n) {
    return Number.isFinite(n) ? n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00';
  }

  function mcSetMode(mode) {
    mcMode = mode === 'margin' ? 'margin' : 'discount';
    document.querySelectorAll('[data-mc-mode]').forEach(b => b.classList.toggle('active', b.dataset.mcMode === mcMode));
    const dPanel = document.getElementById('mcDiscountPanel');
    const mPanel = document.getElementById('mcMarginPanel');
    if (dPanel) dPanel.style.display = mcMode === 'discount' ? '' : 'none';
    if (mPanel) mPanel.style.display = mcMode === 'margin' ? '' : 'none';
    mcCalc();
  }

  function mcCalc() {
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    if (mcMode === 'discount') {
      const price = Math.max(0, parseFloat(document.getElementById('mcOrigPrice')?.value || '0') || 0);
      const d1 = Math.max(0, Math.min(100, parseFloat(document.getElementById('mcDisc1')?.value || '0') || 0));
      const d2 = Math.max(0, Math.min(100, parseFloat(document.getElementById('mcDisc2')?.value || '0') || 0));
      const after1 = price * (1 - d1 / 100);
      const finalPrice = after1 * (1 - d2 / 100);
      const saved = price - finalPrice;
      const effPct = price > 0 ? (saved / price) * 100 : 0;
      set('mcFinalOut', `$${fmt(finalPrice)}`);
      set('mcSavedOut', `$${fmt(saved)}`);
      set('mcEffPctOut', `${effPct.toFixed(2)}%`);
    } else {
      const cost = Math.max(0, parseFloat(document.getElementById('mcCost')?.value || '0') || 0);
      const sell = Math.max(0, parseFloat(document.getElementById('mcSell')?.value || '0') || 0);
      const profit = sell - cost;
      const margin = sell > 0 ? (profit / sell) * 100 : 0;
      const markup = cost > 0 ? (profit / cost) * 100 : 0;
      set('mcProfitOut', `$${fmt(profit)}`);
      set('mcMarginOut', `${margin.toFixed(2)}%`);
      set('mcMarkupOut', `${markup.toFixed(2)}%`);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('mcOrigPrice')) mcCalc();
  });

  window.mcSetMode = mcSetMode;
  window.mcCalc = mcCalc;
})();

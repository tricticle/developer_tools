/* Date Difference & Business Days Calculator (Client-Side) */
(function () {
  'use strict';

  function ddCalcDiff() {
    const s = document.getElementById('ddStart')?.value;
    const e = document.getElementById('ddEnd')?.value;
    if (!s || !e) return;
    let d1 = new Date(s + 'T00:00:00');
    let d2 = new Date(e + 'T00:00:00');
    const swapped = d1 > d2;
    if (swapped) [d1, d2] = [d2, d1];

    const totalDays = Math.round((d2 - d1) / 86400000);
    let bizDays = 0;
    let weekends = 0;
    const cur = new Date(d1);
    while (cur < d2) {
      const dow = cur.getDay();
      if (dow === 0 || dow === 6) weekends++;
      else bizDays++;
      cur.setDate(cur.getDate() + 1);
    }

    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('ddTotalOut', `${totalDays.toLocaleString()} days`);
    set('ddBizOut', `${bizDays.toLocaleString()} days`);
    set('ddWeekendOut', `${weekends.toLocaleString()} days`);
    set('ddWeeksOut', `${(totalDays / 7).toFixed(1)} weeks`);
  }

  function ddCalcShift() {
    const baseStr = document.getElementById('ddShiftStart')?.value;
    const delta = parseInt(document.getElementById('ddShiftDays')?.value || '0', 10) || 0;
    const bizOnly = Boolean(document.getElementById('ddShiftBizOnly')?.checked);
    const out = document.getElementById('ddShiftOut');
    if (!baseStr || !out) return;

    const d = new Date(baseStr + 'T00:00:00');
    if (!bizOnly) {
      d.setDate(d.getDate() + delta);
    } else {
      const step = delta >= 0 ? 1 : -1;
      let rem = Math.abs(delta);
      while (rem > 0) {
        d.setDate(d.getDate() + step);
        const dow = d.getDay();
        if (dow !== 0 && dow !== 6) rem--;
      }
    }
    out.textContent = d.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const today = new Date();
    const plus30 = new Date(today);
    plus30.setDate(today.getDate() + 30);
    const s = document.getElementById('ddStart');
    const e = document.getElementById('ddEnd');
    const sh = document.getElementById('ddShiftStart');
    if (s && !s.value) s.value = today.toISOString().slice(0, 10);
    if (e && !e.value) e.value = plus30.toISOString().slice(0, 10);
    if (sh && !sh.value) sh.value = today.toISOString().slice(0, 10);
    if (s) { ddCalcDiff(); ddCalcShift(); }
  });

  window.ddCalcDiff = ddCalcDiff;
  window.ddCalcShift = ddCalcShift;
})();

/* Timesheet & Work Hours Calculator (Client-Side) */
(function () {
  'use strict';

  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  function parseMin(t) {
    if (!t || !t.includes(':')) return null;
    const [h, m] = t.split(':').map(Number);
    return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : null;
  }

  function tsInit() {
    const wrap = document.getElementById('tsRows');
    if (!wrap) return;
    wrap.innerHTML = DAYS.map((day, i) => {
      const defStart = i < 5 ? '09:00' : '';
      const defEnd = i < 5 ? '17:30' : '';
      const defBreak = i < 5 ? '30' : '0';
      return `<div class="grid sm:grid-cols-12 gap-2 items-center mb-2">
        <div class="sm:col-span-3 text-sm font-medium">${day}</div>
        <input type="time" id="tsStart${i}" class="search-input mono sm:col-span-3" value="${defStart}" oninput="tsCalc()">
        <input type="time" id="tsEnd${i}" class="search-input mono sm:col-span-3" value="${defEnd}" oninput="tsCalc()">
        <input type="number" id="tsBreak${i}" class="search-input mono sm:col-span-2" min="0" value="${defBreak}" placeholder="Break (m)" oninput="tsCalc()">
        <div id="tsDayOut${i}" class="sm:col-span-1 mono text-xs text-right" style="color:var(--muted);">0.00h</div>
      </div>`;
    }).join('');
    tsCalc();
  }

  function tsCalc() {
    const rate = Math.max(0, parseFloat(document.getElementById('tsRate')?.value || '0') || 0);
    let totalMin = 0;
    for (let i = 0; i < DAYS.length; i++) {
      const s = parseMin(document.getElementById('tsStart' + i)?.value);
      const e = parseMin(document.getElementById('tsEnd' + i)?.value);
      const brk = Math.max(0, parseInt(document.getElementById('tsBreak' + i)?.value || '0', 10) || 0);
      let mins = 0;
      if (s !== null && e !== null) {
        mins = e >= s ? e - s : e + 1440 - s;
        mins = Math.max(0, mins - brk);
      }
      totalMin += mins;
      const dOut = document.getElementById('tsDayOut' + i);
      if (dOut) dOut.textContent = `${(mins / 60).toFixed(2)}h`;
    }
    const hrs = totalMin / 60;
    const regHrs = Math.min(40, hrs);
    const otHrs = Math.max(0, hrs - 40);
    const estPay = regHrs * rate + otHrs * rate * 1.5;

    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('tsTotalOut', `${hrs.toFixed(2)} hrs`);
    set('tsRegOut', `${regHrs.toFixed(2)} hrs`);
    set('tsOtOut', `${otHrs.toFixed(2)} hrs`);
    set('tsPayOut', `$${estPay.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
  }

  function tsClear() {
    for (let i = 0; i < DAYS.length; i++) {
      const s = document.getElementById('tsStart' + i);
      const e = document.getElementById('tsEnd' + i);
      const b = document.getElementById('tsBreak' + i);
      if (s) s.value = '';
      if (e) e.value = '';
      if (b) b.value = '0';
    }
    tsCalc();
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('tsRows')) tsInit();
  });

  window.tsCalc = tsCalc;
  window.tsClear = tsClear;
})();

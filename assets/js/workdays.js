/* Week Number, Year Progress & Event Countdown (Client-Side) */
(function () {
  'use strict';

  function getIsoWeek(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  }

  function wdRender() {
    const now = new Date();
    const startYear = new Date(now.getFullYear(), 0, 1);
    const endYear = new Date(now.getFullYear() + 1, 0, 1);
    const dayOfYear = Math.floor((now - startYear) / 86400000) + 1;
    const totalDays = Math.round((endYear - startYear) / 86400000);
    const daysLeft = totalDays - dayOfYear;
    const pct = ((dayOfYear / totalDays) * 100).toFixed(1);
    const quarter = Math.floor(now.getMonth() / 3) + 1;

    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('wdWeekOut', `Week ${getIsoWeek(now)}`);
    set('wdDayOut', `${dayOfYear} / ${totalDays}`);
    set('wdQuarterOut', `Q${quarter} ${now.getFullYear()}`);
    set('wdLeftOut', `${daysLeft} days`);
    set('wdPctOut', `${pct}%`);
    const bar = document.getElementById('wdYearBar');
    if (bar) bar.style.width = `${pct}%`;

    wdCalcEvent();
  }

  function wdCalcEvent() {
    const label = (document.getElementById('wdEventName')?.value || 'Target Date').trim();
    const dateStr = document.getElementById('wdEventDate')?.value;
    const out = document.getElementById('wdEventOut');
    if (!dateStr || !out) return;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(dateStr + 'T00:00:00');
    const diffDays = Math.round((target - today) / 86400000);
    if (diffDays === 0) out.textContent = `${label} is today!`;
    else if (diffDays > 0) out.textContent = `${diffDays.toLocaleString()} day(s) until ${label} (${(diffDays / 7).toFixed(1)} weeks)`;
    else out.textContent = `${Math.abs(diffDays).toLocaleString()} day(s) since ${label}`;
  }

  document.addEventListener('DOMContentLoaded', () => {
    const ed = document.getElementById('wdEventDate');
    if (ed && !ed.value) {
      const next = new Date();
      next.setDate(next.getDate() + 45);
      ed.value = next.toISOString().slice(0, 10);
    }
    if (document.getElementById('wdWeekOut')) wdRender();
  });

  window.wdCalcEvent = wdCalcEvent;
})();

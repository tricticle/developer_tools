/* Meeting Cost Calculator (Client-Side) */
(function () {
  'use strict';

  let liveTimer = null;
  let liveSec = 0;

  function fmt(n) {
    return Number.isFinite(n) ? n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00';
  }

  function mcostCalc() {
    const people = Math.max(1, parseInt(document.getElementById('mcostPeople')?.value || '6', 10) || 6);
    const rate = Math.max(0, parseFloat(document.getElementById('mcostRate')?.value || '65') || 65);
    const mins = Math.max(1, parseFloat(document.getElementById('mcostMins')?.value || '60') || 60);

    const perHour = people * rate;
    const total = perHour * (mins / 60);
    const perMin = perHour / 60;
    const annualWeekly = total * 52;

    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('mcostTotalOut', `$${fmt(total)}`);
    set('mcostMinOut', `$${fmt(perMin)}/min`);
    set('mcostHrOut', `$${fmt(perHour)}/hr`);
    set('mcostYearOut', `$${fmt(annualWeekly)}/yr`);
  }

  function mcostToggleLive() {
    const btn = document.getElementById('mcostLiveBtn');
    if (liveTimer) {
      clearInterval(liveTimer);
      liveTimer = null;
      if (btn) btn.textContent = 'Resume Live Meter';
      return;
    }
    if (btn) btn.textContent = 'Pause Live Meter';
    liveTimer = setInterval(() => {
      liveSec++;
      const people = Math.max(1, parseInt(document.getElementById('mcostPeople')?.value || '6', 10) || 6);
      const rate = Math.max(0, parseFloat(document.getElementById('mcostRate')?.value || '65') || 65);
      const spent = people * rate * (liveSec / 3600);
      const el = document.getElementById('mcostLiveOut');
      const tm = document.getElementById('mcostLiveTime');
      if (el) el.textContent = `$${fmt(spent)}`;
      if (tm) tm.textContent = `${String(Math.floor(liveSec / 60)).padStart(2, '0')}:${String(liveSec % 60).padStart(2, '0')}`;
    }, 1000);
  }

  function mcostResetLive() {
    if (liveTimer) { clearInterval(liveTimer); liveTimer = null; }
    liveSec = 0;
    const btn = document.getElementById('mcostLiveBtn');
    const el = document.getElementById('mcostLiveOut');
    const tm = document.getElementById('mcostLiveTime');
    if (btn) btn.textContent = 'Start Live Meter';
    if (el) el.textContent = '$0.00';
    if (tm) tm.textContent = '00:00';
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('mcostPeople')) mcostCalc();
  });

  window.mcostCalc = mcostCalc;
  window.mcostToggleLive = mcostToggleLive;
  window.mcostResetLive = mcostResetLive;
})();

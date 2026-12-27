/* Pomodoro Focus Timer & Lap Stopwatch (Client-Side) */
(function () {
  'use strict';

  let pomTimer = null;
  let pomSec = 25 * 60;
  let pomTotal = 25 * 60;
  let pomRunning = false;

  let swTimer = null;
  let swStartTs = 0;
  let swElapsed = 0;
  let swLaps = [];

  function fmtMMSS(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function fmtStopwatch(ms) {
    const tenths = Math.floor(ms / 100) % 10;
    const totalSec = Math.floor(ms / 1000);
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${tenths}`;
  }

  function pomRender() {
    const disp = document.getElementById('pomDisplay');
    const bar = document.getElementById('pomBar');
    if (disp) disp.textContent = fmtMMSS(pomSec);
    if (bar) bar.style.width = `${pomTotal > 0 ? Math.round((pomSec / pomTotal) * 100) : 0}%`;
  }

  function pomPreset(mins) {
    pomPause();
    pomTotal = mins * 60;
    pomSec = pomTotal;
    pomRender();
  }

  function pomStart() {
    if (pomRunning) return;
    pomRunning = true;
    const btn = document.getElementById('pomToggleBtn');
    if (btn) btn.textContent = 'Pause';
    pomTimer = setInterval(() => {
      if (pomSec > 0) {
        pomSec--;
        pomRender();
      } else {
        pomPause();
        if (typeof showNotifToast === 'function') showNotifToast('Timer finished!');
      }
    }, 1000);
  }

  function pomPause() {
    pomRunning = false;
    if (pomTimer) { clearInterval(pomTimer); pomTimer = null; }
    const btn = document.getElementById('pomToggleBtn');
    if (btn) btn.textContent = 'Start';
  }

  function pomToggle() {
    if (pomRunning) pomPause();
    else pomStart();
  }

  function pomReset() {
    pomPause();
    pomSec = pomTotal;
    pomRender();
  }

  function swToggle() {
    const btn = document.getElementById('swToggleBtn');
    if (swTimer) {
      clearInterval(swTimer);
      swTimer = null;
      swElapsed += Date.now() - swStartTs;
      if (btn) btn.textContent = 'Start';
    } else {
      swStartTs = Date.now();
      if (btn) btn.textContent = 'Stop';
      swTimer = setInterval(() => {
        const disp = document.getElementById('swDisplay');
        if (disp) disp.textContent = fmtStopwatch(swElapsed + (Date.now() - swStartTs));
      }, 100);
    }
  }

  function swLap() {
    const ms = swTimer ? swElapsed + (Date.now() - swStartTs) : swElapsed;
    if (ms <= 0) return;
    swLaps.unshift(fmtStopwatch(ms));
    const list = document.getElementById('swLaps');
    if (list) {
      list.innerHTML = swLaps
        .map((t, i) => `<div class="cb-kv-row"><div class="cb-kv-key">Lap ${swLaps.length - i}</div><div class="cb-kv-val-wrap"><div class="cb-kv-val mono">${t}</div></div></div>`)
        .join('');
    }
  }

  function swReset() {
    if (swTimer) { clearInterval(swTimer); swTimer = null; }
    swElapsed = 0;
    swLaps = [];
    const disp = document.getElementById('swDisplay');
    const btn = document.getElementById('swToggleBtn');
    const list = document.getElementById('swLaps');
    if (disp) disp.textContent = '00:00:00.0';
    if (btn) btn.textContent = 'Start';
    if (list) list.innerHTML = '';
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('pomDisplay')) pomRender();
  });

  window.pomPreset = pomPreset;
  window.pomToggle = pomToggle;
  window.pomReset = pomReset;
  window.swToggle = swToggle;
  window.swLap = swLap;
  window.swReset = swReset;
})();

/* Age Calculator (Client-Side) */
(function () {
  'use strict';

  function ageCalc() {
    const dobStr = document.getElementById('ageDob')?.value || '';
    const refStr = document.getElementById('ageRef')?.value || '';
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    if (!dobStr) return;

    const dob = new Date(dobStr + 'T00:00:00');
    const ref = refStr ? new Date(refStr + 'T00:00:00') : new Date();
    ref.setHours(0, 0, 0, 0);

    if (dob > ref) {
      set('ageYearsOut', '—');
      set('ageSummaryOut', 'Date of birth cannot be after the reference date.');
      return;
    }

    let years = ref.getFullYear() - dob.getFullYear();
    let months = ref.getMonth() - dob.getMonth();
    let days = ref.getDate() - dob.getDate();

    if (days < 0) {
      months--;
      const prevMonthEnd = new Date(ref.getFullYear(), ref.getMonth(), 0);
      days += prevMonthEnd.getDate();
    }
    if (months < 0) {
      years--;
      months += 12;
    }

    const diffMs = ref.getTime() - dob.getTime();
    const totalDays = Math.floor(diffMs / 86400000);
    const totalWeeks = Math.floor(totalDays / 7);
    const totalHours = totalDays * 24;

    const nextBday = new Date(ref.getFullYear(), dob.getMonth(), dob.getDate());
    if (nextBday < ref) nextBday.setFullYear(ref.getFullYear() + 1);
    const daysToBday = Math.round((nextBday.getTime() - ref.getTime()) / 86400000);

    const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    set('ageYearsOut', `${years}y ${months}m ${days}d`);
    set('ageDaysOut', totalDays.toLocaleString());
    set('ageWeeksOut', totalWeeks.toLocaleString());
    set('ageNextOut', daysToBday === 0 ? 'Today!' : `${daysToBday} days`);
    set('ageSummaryOut', `Born on a ${weekdays[dob.getDay()]} · ≈ ${totalHours.toLocaleString()} hours lived · Next birthday on ${nextBday.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}`);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const refEl = document.getElementById('ageRef');
    if (refEl && !refEl.value) refEl.value = new Date().toISOString().slice(0, 10);
    if (document.getElementById('ageDob')) ageCalc();
  });

  window.ageCalc = ageCalc;
})();

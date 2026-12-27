/* Weighted Average & GPA Calculator (Client-Side) */
(function () {
  'use strict';

  let rows = [
    { name: 'Mathematics / Q1 KPI', score: 92, weight: 30 },
    { name: 'Strategy / Q2 KPI', score: 85, weight: 30 },
    { name: 'Execution / Final', score: 88, weight: 40 }
  ];

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function gpaRender() {
    const wrap = document.getElementById('gpaRows');
    if (!wrap) return;
    wrap.innerHTML = rows
      .map(
        (r, i) => `<div class="grid sm:grid-cols-12 gap-2 items-center mb-2">
          <input type="text" class="search-input sm:col-span-6" value="${esc(r.name)}" placeholder="Item / Course" oninput="gpaUpdate(${i}, 'name', this.value)">
          <input type="number" class="search-input mono sm:col-span-3" step="any" value="${r.score}" placeholder="Score" oninput="gpaUpdate(${i}, 'score', this.value)">
          <input type="number" class="search-input mono sm:col-span-2" step="any" min="0" value="${r.weight}" placeholder="Weight" oninput="gpaUpdate(${i}, 'weight', this.value)">
          <button type="button" class="cb-mini-btn sm:col-span-1" onclick="gpaRemove(${i})" aria-label="Remove row">×</button>
        </div>`
      )
      .join('');
    gpaCalc();
  }

  function gpaUpdate(i, k, v) {
    if (!rows[i]) return;
    if (k === 'name') rows[i].name = v;
    else rows[i][k] = parseFloat(v) || 0;
    gpaCalc();
  }

  function gpaAdd() {
    rows.push({ name: 'New Item', score: 80, weight: 10 });
    gpaRender();
  }

  function gpaRemove(i) {
    if (rows.length <= 1) return;
    rows.splice(i, 1);
    gpaRender();
  }

  function gpaCalc() {
    const totalW = rows.reduce((s, r) => s + Math.max(0, r.weight), 0);
    const wSum = rows.reduce((s, r) => s + r.score * Math.max(0, r.weight), 0);
    const avg = totalW > 0 ? wSum / totalW : 0;
    const gpa4 = Math.max(0, Math.min(4, avg / 25));
    const letter = avg >= 93 ? 'A' : avg >= 90 ? 'A-' : avg >= 87 ? 'B+' : avg >= 83 ? 'B' : avg >= 80 ? 'B-' : avg >= 77 ? 'C+' : avg >= 73 ? 'C' : avg >= 70 ? 'C-' : avg >= 60 ? 'D' : 'F';

    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('gpaAvgOut', `${avg.toFixed(2)}`);
    set('gpa4Out', gpa4.toFixed(2));
    set('gpaLetterOut', letter);
    set('gpaWeightOut', totalW.toFixed(1));
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('gpaRows')) gpaRender();
  });

  window.gpaUpdate = gpaUpdate;
  window.gpaAdd = gpaAdd;
  window.gpaRemove = gpaRemove;
})();

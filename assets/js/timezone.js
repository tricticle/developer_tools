/* Time Zone Converter & Meeting Planner (Client-Side Intl API) */
(function () {
  'use strict';

  const ZONES = [
    ['UTC', 'UTC / GMT'],
    ['America/New_York', 'New York (ET)'],
    ['America/Chicago', 'Chicago (CT)'],
    ['America/Los_Angeles', 'Los Angeles (PT)'],
    ['Europe/London', 'London (UK)'],
    ['Europe/Berlin', 'Berlin (CET)'],
    ['Asia/Dubai', 'Dubai (GST)'],
    ['Asia/Kolkata', 'India (IST)'],
    ['Asia/Singapore', 'Singapore (SGT)'],
    ['Asia/Tokyo', 'Tokyo (JST)'],
    ['Australia/Sydney', 'Sydney (AET)']
  ];

  function tzRender() {
    const dateStr = document.getElementById('tzDate')?.value;
    const timeStr = document.getElementById('tzTime')?.value || '09:00';
    const srcZone = document.getElementById('tzSource')?.value || 'UTC';
    const out = document.getElementById('tzGrid');
    if (!out) return;

    const base = dateStr ? new Date(`${dateStr}T${timeStr}:00Z`) : new Date();
    // Adjust base UTC timestamp by source zone offset
    let instant = base;
    try {
      const tzDate = new Date(base.toLocaleString('en-US', { timeZone: srcZone }));
      const utcDate = new Date(base.toLocaleString('en-US', { timeZone: 'UTC' }));
      instant = new Date(base.getTime() - (tzDate.getTime() - utcDate.getTime()));
    } catch {}

    out.innerHTML = ZONES.map(([tz, label]) => {
      const tFmt = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: true }).format(instant);
      const dFmt = new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short', month: 'short', day: 'numeric' }).format(instant);
      const hr24 = parseInt(new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: '2-digit', hour12: false }).format(instant), 10) % 24;
      const inWork = hr24 >= 9 && hr24 < 18;
      const badge = inWork ? '<span class="tag tag-good">Work hrs</span>' : '<span class="tag tag-neutral">Off hrs</span>';
      return `<div class="stat-card" style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
        <div>
          <div class="text-xs" style="color:var(--muted);">${label}</div>
          <div class="heading font-semibold text-lg mono">${tFmt}</div>
          <div class="text-xs" style="color:var(--muted);">${dFmt}</div>
        </div>
        ${badge}
      </div>`;
    }).join('');
  }

  document.addEventListener('DOMContentLoaded', () => {
    const d = document.getElementById('tzDate');
    const t = document.getElementById('tzTime');
    if (d && !d.value) d.value = new Date().toISOString().slice(0, 10);
    if (t && !t.value) t.value = '14:00';
    if (document.getElementById('tzGrid')) tzRender();
  });

  window.tzRender = tzRender;
})();

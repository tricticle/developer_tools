// Unix Timestamp Converter

let _tsTimer;

function tsStartClock() {
    function tick() {
        const now = Math.floor(Date.now() / 1000);
        const el = document.getElementById('tsNow');
        const utc = document.getElementById('tsNowUtc');
        if (el) el.textContent = now;
        if (utc) utc.textContent = new Date().toUTCString();
    }
    tick();
    _tsTimer = setInterval(tick, 1000);
}

function tsFromUnix() {
    const val = document.getElementById('tsInput').value.trim();
    const res = document.getElementById('tsFromResult');
    if (!val) { res.innerHTML = ''; return; }

    let ts = parseInt(val);
    // Handle milliseconds
    if (val.length >= 13) ts = Math.floor(ts / 1000);
    const d = new Date(ts * 1000);
    if (isNaN(d.getTime())) { res.innerHTML = '<span style="color:var(--danger);font-size:13px;">Invalid timestamp</span>'; return; }

    const relative = tsRelative(ts);
    res.innerHTML = `<div class="result-list-wrap">
        ${[
            ['UTC', d.toUTCString()],
            ['Local', d.toLocaleString()],
            ['ISO 8601', d.toISOString()],
            ['Date', d.toLocaleDateString('en-US', {weekday:'long',year:'numeric',month:'long',day:'numeric'})],
            ['Relative', relative],
            ['Milliseconds', (ts * 1000).toLocaleString()],
        ].map(([k,v]) => `<div class="result-card meta-row"><span class="meta-key" style="font-size:12px;">${k}</span><span class="meta-val" style="font-family:'DM Mono',monospace;font-size:12px;">${escapeHtml(v)}</span></div>`).join('')}
    </div>`;
}

function tsFromDate() {
    const val = document.getElementById('tsDateInput').value;
    const res = document.getElementById('tsToResult');
    if (!val) { res.innerHTML = ''; return; }
    const d = new Date(val);
    if (isNaN(d.getTime())) { res.innerHTML = '<span style="color:var(--danger);font-size:13px;">Invalid date</span>'; return; }
    const ts = Math.floor(d.getTime() / 1000);
    res.innerHTML = `<div class="result-list-wrap">
        <div class="result-card meta-row"><span class="meta-key">Unix (seconds)</span><span class="meta-val" style="font-family:'DM Mono',monospace;font-size:14px;font-weight:800;color:var(--accent);">${ts}</span></div>
        <div class="result-card meta-row"><span class="meta-key">Unix (ms)</span><span class="meta-val" style="font-family:'DM Mono',monospace;font-size:12px;">${ts * 1000}</span></div>
        <div class="result-card meta-row"><span class="meta-key">ISO 8601</span><span class="meta-val" style="font-family:'DM Mono',monospace;font-size:12px;">${d.toISOString()}</span></div>
    </div>`;
}

function tsUseNow() {
    const now = Math.floor(Date.now() / 1000);
    document.getElementById('tsInput').value = now;
    tsFromUnix();
}

function tsRelative(ts) {
    const now = Math.floor(Date.now() / 1000);
    const diff = now - ts;
    const abs = Math.abs(diff);
    const future = diff < 0;
    if (abs < 60) return (future ? 'in ' : '') + abs + 's' + (!future ? ' ago' : '');
    if (abs < 3600) return (future ? 'in ' : '') + Math.floor(abs/60) + 'm' + (!future ? ' ago' : '');
    if (abs < 86400) return (future ? 'in ' : '') + Math.floor(abs/3600) + 'h' + (!future ? ' ago' : '');
    if (abs < 2592000) return (future ? 'in ' : '') + Math.floor(abs/86400) + ' days' + (!future ? ' ago' : '');
    if (abs < 31536000) return (future ? 'in ' : '') + Math.floor(abs/2592000) + ' months' + (!future ? ' ago' : '');
    return (future ? 'in ' : '') + Math.floor(abs/31536000) + ' years' + (!future ? ' ago' : '');
}

// Start clock when timestamp page is active
document.addEventListener('DOMContentLoaded', () => {
    tsStartClock();
    // Set default datetime-local value to now
    const dtInput = document.getElementById('tsDateInput');
    if (dtInput) {
        const now = new Date();
        now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
        dtInput.value = now.toISOString().slice(0,16);
    }
});

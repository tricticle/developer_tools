// Cron Expression Builder

function cronUsePreset(expr) {
    document.getElementById('cronExpr').value = expr;
    cronParse();
    cronToFields(expr);
}

function cronParse() {
    const expr = document.getElementById('cronExpr').value.trim();
    const humanEl = document.getElementById('cronHuman');
    const errEl = document.getElementById('cronError');
    const nextEl = document.getElementById('cronNextRuns');
    errEl.style.display = 'none';

    const parts = expr.split(/\s+/);
    if (parts.length !== 5) {
        errEl.textContent = 'Cron expression must have exactly 5 fields: MIN HOUR DOM MON DOW';
        errEl.style.display = ''; humanEl.textContent = ''; nextEl.style.display = 'none'; return;
    }

    const [min, hour, dom, mon, dow] = parts;
    humanEl.textContent = cronToHuman(min, hour, dom, mon, dow);

    // Next 10 run times
    try {
        const runs = cronNextRuns(parts, 10);
        nextEl.innerHTML = `<div class="stat-label mb-3">Next 10 Scheduled Runs</div>
            <div class="result-list-wrap">
                ${runs.map((d, i) => `<div class="result-card meta-row">
                    <span class="meta-key">#${i+1}</span>
                    <span class="meta-val" style="font-family:'DM Mono',monospace;font-size:13px;">${d.toLocaleString('en-US', {weekday:'short',year:'numeric',month:'short',day:'2-digit',hour:'2-digit',minute:'2-digit'})}</span>
                </div>`).join('')}
            </div>`;
        nextEl.style.display = '';
    } catch(e) {
        nextEl.style.display = 'none';
    }

    // Sync field inputs
    cronToFields(expr);
}

function cronFromFields() {
    const min  = document.getElementById('cronMin').value || '*';
    const hour = document.getElementById('cronHour').value || '*';
    const dom  = document.getElementById('cronDom').value || '*';
    const mon  = document.getElementById('cronMon').value || '*';
    const dow  = document.getElementById('cronDow').value || '*';
    document.getElementById('cronExpr').value = [min,hour,dom,mon,dow].join(' ');
    cronParse();
}

function cronToFields(expr) {
    const p = expr.split(/\s+/);
    if (p.length !== 5) return;
    ['cronMin','cronHour','cronDom','cronMon','cronDow'].forEach((id, i) => {
        document.getElementById(id).value = p[i];
    });
}

function cronToHuman(min, hour, dom, mon, dow) {
    const mins  = cronFieldHuman(min, 'minute', 0, 59);
    const hours = cronFieldHuman(hour, 'hour', 0, 23);
    const doms  = cronFieldHuman(dom, 'day of month', 1, 31);
    const mons  = cronFieldHuman(mon, 'month', 1, 12, ['','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']);
    const dows  = cronFieldHuman(dow, 'day of week', 0, 6, ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']);

    if (min==='*'&&hour==='*'&&dom==='*'&&mon==='*'&&dow==='*') return 'Every minute';
    if (min==='*/1'&&hour==='*'&&dom==='*'&&mon==='*'&&dow==='*') return 'Every minute';
    if (dom==='*'&&mon==='*'&&dow==='*') return `At ${hours}:${min==='0'?'00':mins}`;
    return `${mins} past ${hours}, ${doms}, ${mons}, on ${dows}`;
}

function cronFieldHuman(val, unit, min, max, labels) {
    if (val === '*') return 'every ' + unit;
    if (val.startsWith('*/')) return 'every ' + val.slice(2) + ' ' + unit + 's';
    if (val.includes('-')) {
        const [a, b] = val.split('-');
        return `${labels ? labels[a] || a : a}–${labels ? labels[b] || b : b}`;
    }
    if (val.includes(',')) return val.split(',').map(v => labels ? labels[v] || v : v).join(', ');
    return labels ? (labels[val] || val) : val;
}

function cronNextRuns(parts, count) {
    const runs = [];
    const now = new Date();
    let d = new Date(now);
    d.setSeconds(0); d.setMilliseconds(0);
    d = new Date(d.getTime() + 60000); // start from next minute

    let tries = 0;
    while (runs.length < count && tries++ < 100000) {
        if (cronMatches(d, parts)) runs.push(new Date(d));
        d = new Date(d.getTime() + 60000);
    }
    return runs;
}

function cronMatches(d, parts) {
    const [min, hour, dom, mon, dow] = parts;
    return cronMatch(d.getMinutes(), min, 0, 59) &&
           cronMatch(d.getHours(), hour, 0, 23) &&
           cronMatch(d.getDate(), dom, 1, 31) &&
           cronMatch(d.getMonth() + 1, mon, 1, 12) &&
           cronMatch(d.getDay(), dow, 0, 6);
}

function cronMatch(val, field, min, max) {
    if (field === '*') return true;
    if (field.startsWith('*/')) { const step = parseInt(field.slice(2)); return (val - min) % step === 0; }
    if (field.includes(',')) return field.split(',').some(f => cronMatch(val, f.trim(), min, max));
    if (field.includes('-')) {
        const [a, b] = field.split('-').map(Number);
        return val >= a && val <= b;
    }
    if (field.includes('/')) {
        const [range, step] = field.split('/');
        const [start] = range === '*' ? [min] : range.split('-').map(Number);
        return val >= start && (val - start) % parseInt(step) === 0;
    }
    return val === parseInt(field);
}

document.addEventListener('DOMContentLoaded', () => {
    const exprEl = document.getElementById('cronExpr');
    if (exprEl && exprEl.value) { cronParse(); cronToFields(exprEl.value); }
});

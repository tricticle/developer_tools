// Text / Code Diff Checker

let _diffMode = 'chars';
let _diffView = 'split';

function diffSetMode(m) {
    _diffMode = m;
    ['chars','words','lines'].forEach(x => document.getElementById('diffMode' + x.charAt(0).toUpperCase() + x.slice(1)).classList.toggle('active', x === m));
    diffRun();
}

function diffSetView(v) {
    _diffView = v;
    document.getElementById('diffViewSplit').classList.toggle('active', v === 'split');
    document.getElementById('diffViewUnified').classList.toggle('active', v === 'unified');
    diffRun();
}

function diffRun() {
    const a = document.getElementById('diffA').value;
    const b = document.getElementById('diffB').value;
    const resEl = document.getElementById('diffResult');
    const statsEl = document.getElementById('diffStats');

    if (!a && !b) { resEl.style.display = 'none'; statsEl.style.display = 'none'; return; }
    if (typeof Diff === 'undefined') {
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/diff@5.2.0/dist/diff.min.js';
        s.onload = diffRun; document.head.appendChild(s); return;
    }

    let parts;
    if (_diffMode === 'chars')  parts = Diff.diffChars(a, b);
    else if (_diffMode === 'words') parts = Diff.diffWords(a, b);
    else parts = Diff.diffLines(a, b);

    let added = 0, removed = 0;
    let html = '';

    if (_diffView === 'unified') {
        for (const part of parts) {
            const text = escapeHtml(part.value);
            if (part.added)   { added += part.count || 1;   html += `<span style="background:#d1fae5;color:#065f46;">${text}</span>`; }
            else if (part.removed) { removed += part.count || 1; html += `<span style="background:#fee2e2;color:#991b1b;text-decoration:line-through;">${text}</span>`; }
            else html += `<span>${text}</span>`;
        }
    } else {
        // Split view — build separate left/right
        let left = '', right = '';
        for (const part of parts) {
            const text = escapeHtml(part.value);
            if (part.added)   { added += part.count || 1;   right += `<span style="background:#d1fae5;color:#065f46;">${text}</span>`; }
            else if (part.removed) { removed += part.count || 1; left += `<span style="background:#fee2e2;color:#991b1b;">${text}</span>`; }
            else { left += `<span>${text}</span>`; right += `<span>${text}</span>`; }
        }
        html = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
            <div><div class="stat-label mb-1">Original (A)</div><div style="background:var(--surface);border-radius:8px;padding:12px;white-space:pre-wrap;word-break:break-word;font-size:13px;">${left}</div></div>
            <div><div class="stat-label mb-1">Modified (B)</div><div style="background:var(--surface);border-radius:8px;padding:12px;white-space:pre-wrap;word-break:break-word;font-size:13px;">${right}</div></div>
        </div>`;
    }

    document.getElementById('diffStatsInner').innerHTML = [
        `<span style="display:inline-flex;align-items:center;gap:5px;font-size:13px;"><span style="width:10px;height:10px;border-radius:2px;background:#d1fae5;display:inline-block;"></span> <strong style="color:var(--success);">+${added}</strong> added</span>`,
        `<span style="display:inline-flex;align-items:center;gap:5px;font-size:13px;"><span style="width:10px;height:10px;border-radius:2px;background:#fee2e2;display:inline-block;"></span> <strong style="color:var(--danger);">-${removed}</strong> removed</span>`,
        `<span style="font-size:12px;color:var(--muted);">${_diffMode} diff</span>`,
    ].join('');
    statsEl.style.display = '';

    const outEl = document.getElementById('diffOutput');
    if (_diffView === 'unified') outEl.innerHTML = html;
    else { outEl.parentElement.querySelector('[class~="stat-label"]').style.display = 'none'; outEl.innerHTML = html; }
    resEl.style.display = '';
}

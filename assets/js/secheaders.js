// HTTP Security Headers Scanner

async function runSecHeaders() {
    let url = document.getElementById('secHeadersInput').value.trim();
    const res = document.getElementById('secHeadersResult');
    const btn = document.getElementById('secHeadersBtn');
    if (!url) return;
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;

    btn.disabled = true;
    btn.innerHTML = '<span style="width:16px;height:16px;border-radius:50%;border:2px solid rgba(255,255,255,.3);border-top-color:#fff;animation:spin .8s linear infinite;display:inline-block;margin-right:6px;"></span> Scanning…';
    res.style.display = '';
    res.innerHTML = '<div class="glass-card p-5"><div class="progress-bar" style="height:3px;border-radius:3px;"></div><p style="margin-top:10px;font-size:13px;color:var(--muted);">Scanning security headers…</p></div>';

    try {
        const r = await fetch('?action=sec_headers&url=' + encodeURIComponent(url));
        const d = await r.json();
        if (d.error) throw new Error(d.error);

        const gradeColors = { A: 'var(--success)', B: '#0ea5e9', C: '#f59e0b', D: 'var(--warning)', F: 'var(--danger)' };
        const gc = gradeColors[d.grade] || 'var(--muted)';

        res.innerHTML = `
        <div class="glass-card mb-4 p-4 sm:p-5 flex items-center gap-5">
            <div style="width:72px;height:72px;border-radius:50%;border:3px solid ${gc};background:${d.grade==='A'?'var(--success-bg)':'var(--surface)'};display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                <span style="font-size:26px;font-weight:900;color:${gc};">${escapeHtml(d.grade)}</span>
            </div>
            <div>
                <div style="font-size:20px;font-weight:800;color:var(--ink);">Security Grade: ${escapeHtml(d.grade)}</div>
                <div style="font-size:13px;color:var(--muted);">Score: ${d.score}/100 · ${d.passed} passed · ${d.failed} missing</div>
            </div>
        </div>
        <div class="result-list-wrap">
            ${d.headers.map(h => `<div class="result-card">
                <div class="flex items-start justify-between gap-2 mb-1">
                    <span style="font-weight:700;font-size:13px;font-family:'DM Mono',monospace;">${escapeHtml(h.name)}</span>
                    <span class="tag ${h.present ? 'tag-good' : (h.required ? 'tag-issue' : 'tag-warn')}">${h.present ? 'Present' : 'Missing'}</span>
                </div>
                ${h.value ? `<div style="font-family:'DM Mono',monospace;font-size:11px;color:var(--muted);word-break:break-all;margin-bottom:4px;">${escapeHtml(h.value)}</div>` : ''}
                <div style="font-size:12px;color:var(--muted);">${escapeHtml(h.desc)}</div>
            </div>`).join('')}
        </div>`;
        refreshIcons();
    } catch(e) {
        res.innerHTML = `<div class="glass-card p-4" style="color:var(--danger)"><i data-lucide="alert-circle" style="width:16px;height:16px;display:inline-block;margin-right:6px;"></i>${escapeHtml(e.message)}</div>`;
        refreshIcons();
    }
    btn.disabled = false;
    btn.innerHTML = '<i data-lucide="scan" style="width:16px;height:16px;display:inline-block;margin-right:6px;"></i> Scan Headers';
    refreshIcons();
}

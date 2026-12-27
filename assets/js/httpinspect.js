// HTTP Response & Headers Inspector

async function runHttpInspect() {
    let url = document.getElementById('httpUrl').value.trim();
    const method  = document.getElementById('httpMethod').value;
    const follow  = document.getElementById('httpFollowRedirects').checked;
    const res = document.getElementById('httpResult');
    const btn = document.getElementById('httpBtn');
    if (!url) return;
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;

    btn.disabled = true;
    btn.innerHTML = '<span style="width:16px;height:16px;border-radius:50%;border:2px solid rgba(255,255,255,.3);border-top-color:#fff;animation:spin .8s linear infinite;display:inline-block;margin-right:6px;"></span> Sending…';
    res.style.display = '';
    res.innerHTML = '<div class="glass-card p-5"><div class="progress-bar" style="height:3px;border-radius:3px;"></div><p style="margin-top:10px;font-size:13px;color:var(--muted);">Sending request…</p></div>';

    try {
        const params = new URLSearchParams({ url, method, follow: follow ? '1' : '0' });
        const r = await fetch('?action=http_inspect&' + params);
        const d = await r.json();
        if (d.error) throw new Error(d.error);

        const statusColor = d.status >= 200 && d.status < 300 ? 'var(--success)' : d.status >= 300 && d.status < 400 ? '#0ea5e9' : 'var(--danger)';

        res.innerHTML = `
        <!-- Status bar -->
        <div class="glass-card p-4 sm:p-5 mb-4 flex flex-wrap items-center gap-4">
            <div style="font-size:32px;font-weight:900;font-family:'DM Mono',monospace;color:${statusColor};">${d.status}</div>
            <div>
                <div style="font-weight:700;font-size:16px;">${escapeHtml(d.status_text || '')}</div>
                <div style="font-size:12px;color:var(--muted);">${escapeHtml(d.url)} · ${d.time_ms}ms</div>
            </div>
        </div>

        <!-- Redirect chain -->
        ${d.redirects && d.redirects.length ? `<div class="glass-card p-4 sm:p-5 mb-4">
            <div class="section-head"><i data-lucide="arrow-right" style="width:14px;height:14px;"></i> Redirect Chain (${d.redirects.length})</div>
            ${d.redirects.map(r => `<div class="result-card meta-row">
                <span class="tag ${r.status < 400 ? 'tag-neutral' : 'tag-issue'}">${r.status}</span>
                <span class="meta-val" style="font-family:'DM Mono',monospace;font-size:12px;">${escapeHtml(r.url)}</span>
            </div>`).join('')}
        </div>` : ''}

        <!-- Response headers -->
        <div class="glass-card p-4 sm:p-5 mb-4">
            <div class="section-head"><i data-lucide="list" style="width:14px;height:14px;"></i> Response Headers (${Object.keys(d.headers||{}).length})</div>
            ${Object.entries(d.headers || {}).map(([k,v]) => `<div class="result-card meta-row">
                <span class="meta-key" style="font-family:'DM Mono',monospace;font-size:11px;">${escapeHtml(k)}</span>
                <span class="meta-val" style="font-family:'DM Mono',monospace;font-size:11px;">${escapeHtml(v)}</span>
            </div>`).join('')}
        </div>

        <!-- Body preview -->
        ${d.body ? `<div class="glass-card p-4 sm:p-5">
            <div class="stat-label mb-2">Response Body Preview <span style="font-weight:400;color:var(--muted);">(first 2KB)</span></div>
            <pre style="font-family:'DM Mono',monospace;font-size:12px;background:var(--surface);border-radius:8px;padding:12px;overflow:auto;max-height:300px;white-space:pre-wrap;word-break:break-word;">${escapeHtml(d.body)}</pre>
        </div>` : ''}`;
        refreshIcons();
    } catch(e) {
        res.innerHTML = `<div class="glass-card p-4" style="color:var(--danger)"><i data-lucide="alert-circle" style="width:16px;height:16px;display:inline-block;margin-right:6px;"></i>${escapeHtml(e.message)}</div>`;
        refreshIcons();
    }
    btn.disabled = false;
    btn.innerHTML = '<i data-lucide="send" style="width:16px;height:16px;display:inline-block;margin-right:6px;"></i> Send';
    refreshIcons();
}

// SSL/TLS Certificate Checker

async function runSslCheck() {
    const domain = document.getElementById('sslInput').value.trim().replace(/^https?:\/\//i,'').split('/')[0];
    const res = document.getElementById('sslResult');
    const btn = document.getElementById('sslBtn');
    if (!domain) return;

    btn.disabled = true;
    btn.innerHTML = '<span class="progress-bar" style="width:20px;height:20px;border-radius:50%;border:2px solid rgba(255,255,255,.3);border-top-color:#fff;animation:spin .8s linear infinite;display:inline-block;"></span> Checking…';
    res.style.display = '';
    res.innerHTML = '<div class="glass-card p-5"><div class="progress-bar" style="height:3px;border-radius:3px;"></div><p style="margin-top:10px;font-size:13px;color:var(--muted);">Checking SSL certificate for <strong>' + escapeHtml(domain) + '</strong>…</p></div>';

    try {
        const r = await fetch('?action=ssl_check&domain=' + encodeURIComponent(domain));
        const d = await r.json();
        if (d.error) throw new Error(d.error);

        const valid = d.valid;
        const daysLeft = d.days_remaining;
        const grade = daysLeft > 60 ? 'A' : daysLeft > 14 ? 'B' : daysLeft > 0 ? 'C' : 'F';
        const gradeColor = grade === 'A' ? 'var(--success)' : grade === 'B' ? '#0ea5e9' : grade === 'C' ? 'var(--warning)' : 'var(--danger)';

        res.innerHTML = `
        <div class="glass-card mb-4 p-4 sm:p-5 flex items-center gap-5">
            <div style="width:72px;height:72px;border-radius:50%;background:${valid ? 'var(--success-bg)' : 'var(--danger-bg)'};display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                <i data-lucide="${valid ? 'shield-check' : 'shield-x'}" style="width:32px;height:32px;color:${valid ? 'var(--success)' : 'var(--danger)'};"></i>
            </div>
            <div>
                <div style="font-size:20px;font-weight:800;color:${valid ? 'var(--success)' : 'var(--danger)'};">${valid ? 'Certificate Valid' : 'Certificate Issue'}</div>
                <div style="font-size:13px;color:var(--muted);">${escapeHtml(domain)} · Grade <strong style="color:${gradeColor};">${grade}</strong> · ${daysLeft > 0 ? daysLeft + ' days remaining' : 'EXPIRED'}</div>
            </div>
        </div>
        <div class="result-list-wrap mb-4">
            ${[
                ['Subject (CN)', d.subject],
                ['Issuer', d.issuer],
                ['Valid From', d.valid_from],
                ['Valid To', d.valid_to],
                ['Days Remaining', daysLeft > 0 ? daysLeft + ' days' : 'EXPIRED'],
                ['Serial Number', d.serial],
                ['Signature Algorithm', d.sig_alg],
                ['SANs', (d.sans||[]).join(', ') || 'None'],
                ['HSTS', d.hsts || 'Not set'],
                ['HTTP/2', d.http2 || 'Unknown'],
            ].map(([k,v]) => `<div class="result-card meta-row"><span class="meta-key">${k}</span><span class="meta-val">${escapeHtml(String(v||'—'))}</span></div>`).join('')}
        </div>`;
        refreshIcons();
    } catch(e) {
        res.innerHTML = `<div class="glass-card p-4" style="color:var(--danger)"><i data-lucide="alert-circle" style="width:16px;height:16px;display:inline-block;margin-right:6px;"></i>${escapeHtml(e.message)}</div>`;
        refreshIcons();
    }

    btn.disabled = false;
    btn.innerHTML = '<i data-lucide="shield" style="width:16px;height:16px;display:inline-block;margin-right:6px;"></i> Check SSL';
    refreshIcons();
}

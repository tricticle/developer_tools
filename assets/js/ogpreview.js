// OG Image / Meta Card Preview

async function runOgPreview() {
    let url = document.getElementById('ogUrl').value.trim();
    const res = document.getElementById('ogResult');
    const btn = document.getElementById('ogBtn');
    if (!url) return;
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;

    btn.disabled = true;
    btn.innerHTML = '<span style="width:16px;height:16px;border-radius:50%;border:2px solid rgba(255,255,255,.3);border-top-color:#fff;animation:spin .8s linear infinite;display:inline-block;margin-right:6px;"></span> Fetching…';
    res.style.display = '';
    res.innerHTML = '<div class="glass-card p-5"><div class="progress-bar" style="height:3px;border-radius:3px;"></div><p style="margin-top:10px;font-size:13px;color:var(--muted);">Fetching Open Graph data…</p></div>';

    try {
        const r = await fetch('?action=og_preview&url=' + encodeURIComponent(url));
        const d = await r.json();
        if (d.error) throw new Error(d.error);

        const img = d.og_image || d.twitter_image || '';
        const title = d.og_title || d.title || '(No title)';
        const desc  = d.og_description || d.description || '(No description)';
        const siteName = d.og_site_name || new URL(url).hostname;

        res.innerHTML = `
        <!-- Meta data -->
        <div class="glass-card p-4 sm:p-5 mb-5">
            <div class="stat-label mb-3">Raw Meta Data</div>
            <div class="result-list-wrap">
                ${Object.entries(d).filter(([k,v]) => v && typeof v === 'string').map(([k,v]) =>
                    `<div class="result-card meta-row"><span class="meta-key" style="font-family:'DM Mono',monospace;font-size:11px;">${escapeHtml(k)}</span><span class="meta-val" style="font-size:12px;">${escapeHtml(v)}</span></div>`
                ).join('')}
            </div>
        </div>

        <!-- Twitter/X Preview -->
        <div class="glass-card p-4 sm:p-5 mb-5">
            <div class="stat-label mb-3">Twitter / X Card Preview</div>
            <div style="max-width:560px;border:1px solid #cfd9de;border-radius:16px;overflow:hidden;font-family:system-ui,sans-serif;">
                ${img ? `<img src="${escapeHtml(img)}" alt="OG Image" style="width:100%;max-height:290px;object-fit:cover;" onerror="this.style.display='none'">` : `<div style="height:180px;background:#f7f9f9;display:flex;align-items:center;justify-content:center;color:#8b98a5;font-size:13px;">No image</div>`}
                <div style="padding:12px 14px;">
                    <div style="font-size:12px;color:#8b98a5;margin-bottom:4px;">${escapeHtml(new URL(url).hostname)}</div>
                    <div style="font-weight:700;font-size:15px;color:#0f1419;">${escapeHtml(title)}</div>
                    <div style="font-size:14px;color:#536471;margin-top:2px;">${escapeHtml(desc.slice(0,150))}${desc.length > 150 ? '…' : ''}</div>
                </div>
            </div>
        </div>

        <!-- Facebook Preview -->
        <div class="glass-card p-4 sm:p-5">
            <div class="stat-label mb-3">Facebook Preview</div>
            <div style="max-width:500px;" class="social-preview">
                <div class="fb-card">
                    ${img ? `<div class="fb-card-img"><img src="${escapeHtml(img)}" alt="OG Image" style="width:100%;height:100%;object-fit:cover;" onerror="this.parentElement.innerHTML='No image'"></div>` : `<div class="fb-card-img">No image</div>`}
                    <div class="fb-card-body">
                        <div class="fb-card-domain">${escapeHtml(new URL(url).hostname)}</div>
                        <div class="fb-card-title">${escapeHtml(title)}</div>
                        <div class="fb-card-desc">${escapeHtml(desc.slice(0,200))}${desc.length > 200 ? '…' : ''}</div>
                    </div>
                </div>
            </div>
        </div>`;
        refreshIcons();
    } catch(e) {
        res.innerHTML = `<div class="glass-card p-4" style="color:var(--danger)"><i data-lucide="alert-circle" style="width:16px;height:16px;display:inline-block;margin-right:6px;"></i>${escapeHtml(e.message)}</div>`;
        refreshIcons();
    }
    btn.disabled = false;
    btn.innerHTML = '<i data-lucide="eye" style="width:16px;height:16px;display:inline-block;margin-right:6px;"></i> Preview';
    refreshIcons();
}

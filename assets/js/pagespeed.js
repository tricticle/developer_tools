// Page Speed & Core Web Vitals

let _psStrategy = 'mobile';

function psSetStrategy(s) {
    _psStrategy = s;
    document.getElementById('psStrategyMobile').classList.toggle('active', s === 'mobile');
    document.getElementById('psStrategyDesktop').classList.toggle('active', s === 'desktop');
}

async function runPageSpeed() {
    let url = document.getElementById('psUrl').value.trim();
    const res = document.getElementById('psResult');
    const btn = document.getElementById('psBtn');
    if (!url) return;
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;

    btn.disabled = true;
    btn.innerHTML = '<span style="width:16px;height:16px;border-radius:50%;border:2px solid rgba(255,255,255,.3);border-top-color:#fff;animation:spin .8s linear infinite;display:inline-block;margin-right:6px;"></span> Analyzing…';
    res.style.display = '';
    res.innerHTML = '<div class="glass-card p-5"><div class="progress-bar" style="height:3px;border-radius:3px;"></div><p style="margin-top:10px;font-size:13px;color:var(--muted);">Fetching PageSpeed data — this may take 10–30 seconds…</p></div>';

    try {
        const r = await fetch('?action=page_speed&url=' + encodeURIComponent(url) + '&strategy=' + _psStrategy);
        const d = await r.json();
        if (d.error) throw new Error(d.error);

        function scoreColor(s) {
            if (s === null || s === undefined) return 'var(--muted)';
            if (s >= 90) return 'var(--success)';
            if (s >= 50) return 'var(--warning)';
            return 'var(--danger)';
        }
        function scoreClass(s) {
            if (s === null || s === undefined) return 'issue';
            if (s >= 90) return 'good';
            if (s >= 50) return 'warning';
            return 'issue';
        }

        const cats = [
            { key: 'performance', label: 'Performance', icon: 'gauge' },
            { key: 'accessibility', label: 'Accessibility', icon: 'accessibility' },
            { key: 'best-practices', label: 'Best Practices', icon: 'check-circle' },
            { key: 'seo', label: 'SEO', icon: 'search' },
        ];

        res.innerHTML = `
        <!-- Score rings -->
        <div class="glass-card p-4 sm:p-5 mb-5">
            <div class="flex items-center gap-3 mb-4">
                <span class="tag tag-neutral">${_psStrategy}</span>
                <span style="font-size:12px;color:var(--muted);">${escapeHtml(url)}</span>
            </div>
            <div class="flex flex-wrap gap-5">
                ${cats.map(c => {
                    const score = d.categories && d.categories[c.key] !== undefined ? Math.round(d.categories[c.key] * 100) : null;
                    return `<div style="text-align:center;">
                        <div class="score-ring ${scoreClass(score)}" style="margin:0 auto 6px;">${score !== null ? score : '—'}</div>
                        <div style="font-size:11px;font-weight:700;color:var(--muted);">${c.label}</div>
                    </div>`;
                }).join('')}
            </div>
        </div>

        <!-- Core Web Vitals -->
        ${d.vitals ? `<div class="glass-card mb-5">
            <div class="section-head"><i data-lucide="activity" style="width:14px;height:14px;"></i> Core Web Vitals</div>
            ${Object.entries(d.vitals).map(([k,v]) => `<div class="result-card meta-row">
                <span class="meta-key">${escapeHtml(k)}</span>
                <div class="flex items-center gap-2">
                    <span class="meta-val" style="color:${scoreColor(v.score)};">${escapeHtml(v.display || '—')}</span>
                    <span class="tag ${scoreClass(v.score)}">${escapeHtml(v.label || '')}</span>
                </div>
            </div>`).join('')}
        </div>` : ''}

        <!-- Opportunities -->
        ${d.opportunities && d.opportunities.length ? `<div class="glass-card">
            <div class="section-head"><i data-lucide="lightbulb" style="width:14px;height:14px;"></i> Opportunities</div>
            ${d.opportunities.map(o => `<div class="result-card">
                <div style="font-weight:700;font-size:13px;margin-bottom:2px;">${escapeHtml(o.title)}</div>
                <div style="font-size:12px;color:var(--muted);">${escapeHtml(o.description || '')}</div>
                ${o.savings ? `<span class="tag tag-warn mt-1">${escapeHtml(o.savings)}</span>` : ''}
            </div>`).join('')}
        </div>` : ''}`;
        refreshIcons();
    } catch(e) {
        res.innerHTML = `<div class="glass-card p-4" style="color:var(--danger)"><i data-lucide="alert-circle" style="width:16px;height:16px;display:inline-block;margin-right:6px;"></i>${escapeHtml(e.message)}</div>`;
        refreshIcons();
    }
    btn.disabled = false;
    btn.innerHTML = '<i data-lucide="zap" style="width:16px;height:16px;display:inline-block;margin-right:6px;"></i> Analyze';
    refreshIcons();
}

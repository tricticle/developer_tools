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
    res.innerHTML = '<div class="glass-card p-5"><div class="progress-bar" style="height:3px;border-radius:3px;"></div><p style="margin-top:10px;font-size:13px;color:var(--muted);">Fetching and analyzing page — this may take 10–20 seconds…</p></div>';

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
        function yn(val, goodTrue) {
            const ok = goodTrue ? !!val : !val;
            return `<span style="color:${ok ? 'var(--success)' : 'var(--danger)'}; font-weight:700;">${val ? 'Yes' : 'No'}</span>`;
        }
        function num(val, unit) {
            return `<span style="font-weight:700;">${val}${unit ? ' ' + unit : ''}</span>`;
        }

        const cats = [
            { key: 'performance',    label: 'Performance',    icon: 'gauge' },
            { key: 'accessibility',  label: 'Accessibility',  icon: 'accessibility' },
            { key: 'best-practices', label: 'Best Practices', icon: 'check-circle' },
            { key: 'seo',            label: 'SEO',            icon: 'search' },
        ];

        const m = d.meta || {};

        res.innerHTML = `
        <!-- Score rings -->
        <div class="glass-card p-4 sm:p-5 mb-4">
            <div class="flex items-center gap-3 mb-4 flex-wrap">
                <span class="tag tag-neutral">${escapeHtml(_psStrategy)}</span>
                <span style="font-size:12px;color:var(--muted);word-break:break-all;">${escapeHtml(d.url || url)}</span>
            </div>
            <div class="flex flex-wrap gap-5">
                ${cats.map(c => {
                    const score = d.categories && d.categories[c.key] !== undefined ? Math.round(d.categories[c.key] * 100) : null;
                    return `<div style="text-align:center;">
                        <div class="score-ring ${scoreClass(score)}" style="margin:0 auto 6px;">${score !== null ? score : '—'}</div>
                        <div style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.04em;">${c.label}</div>
                    </div>`;
                }).join('')}
            </div>
        </div>

        <!-- Core Web Vitals -->
        ${d.vitals ? `<div class="glass-card p-4 sm:p-5 mb-4">
            <div class="section-head"><i data-lucide="activity" style="width:14px;height:14px;"></i> Core Web Vitals <span style="font-size:11px;color:var(--muted);font-weight:400;">(estimated from page analysis)</span></div>
            ${Object.entries(d.vitals).map(([k, v]) => `<div class="result-card meta-row">
                <span class="meta-key">${escapeHtml(k)}</span>
                <div class="flex items-center gap-2">
                    <span class="meta-val" style="color:${scoreColor(v.score)}; font-weight:700;">${escapeHtml(String(v.display || '—'))}</span>
                    <span class="tag ${scoreClass(v.score)}">${escapeHtml(v.label || '')}</span>
                </div>
            </div>`).join('')}
        </div>` : ''}

        <!-- Page Audit Stats -->
        ${m && Object.keys(m).length ? `<div class="glass-card p-4 sm:p-5 mb-4">
            <div class="section-head"><i data-lucide="bar-chart-2" style="width:14px;height:14px;"></i> Page Audit</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px;">
                <div class="result-card meta-row"><span class="meta-key">TTFB</span><span class="meta-val" style="color:${scoreColor(m.ttfb_ms<=800?100:m.ttfb_ms<=1800?70:20)};">${m.ttfb_ms} ms</span></div>
                <div class="result-card meta-row"><span class="meta-key">Total load time</span><span class="meta-val">${m.total_time_ms} ms</span></div>
                <div class="result-card meta-row"><span class="meta-key">Page size (HTML)</span><span class="meta-val">${m.page_size_kb} KB</span></div>
                <div class="result-card meta-row"><span class="meta-key">Transfer size</span><span class="meta-val">${m.transfer_kb} KB</span></div>
                <div class="result-card meta-row"><span class="meta-key">HTTPS</span><span class="meta-val">${yn(m.https, true)}</span></div>
                <div class="result-card meta-row"><span class="meta-key">Compression</span><span class="meta-val">${yn(m.compression, true)}</span></div>
                <div class="result-card meta-row"><span class="meta-key">Caching headers</span><span class="meta-val">${yn(m.caching, true)}</span></div>
                <div class="result-card meta-row"><span class="meta-key">Redirects</span><span class="meta-val" style="color:${m.redirects>1?'var(--danger)':m.redirects>0?'var(--warning)':'var(--success)'};">${m.redirects}</span></div>
                <div class="result-card meta-row"><span class="meta-key">Blocking scripts</span><span class="meta-val" style="color:${m.blocking_scripts>2?'var(--danger)':m.blocking_scripts>0?'var(--warning)':'var(--success)'};">${m.blocking_scripts}</span></div>
                <div class="result-card meta-row"><span class="meta-key">Async / defer scripts</span><span class="meta-val">${m.async_scripts} / ${m.defer_scripts}</span></div>
                <div class="result-card meta-row"><span class="meta-key">Total scripts</span><span class="meta-val">${m.total_scripts} ext + ${m.inline_scripts} inline</span></div>
                <div class="result-card meta-row"><span class="meta-key">Stylesheets</span><span class="meta-val">${m.total_css}</span></div>
                <div class="result-card meta-row"><span class="meta-key">Images</span><span class="meta-val">${m.total_images} total (${m.lazy_images} lazy)</span></div>
                <div class="result-card meta-row"><span class="meta-key">Images without alt</span><span class="meta-val" style="color:${m.imgs_no_alt>0?'var(--warning)':'var(--success)'};">${m.imgs_no_alt}</span></div>
                <div class="result-card meta-row"><span class="meta-key">Images without dims</span><span class="meta-val" style="color:${m.imgs_no_dims>0?'var(--warning)':'var(--success)'};">${m.imgs_no_dims}</span></div>
                <div class="result-card meta-row"><span class="meta-key">H1 / H2 headings</span><span class="meta-val">${m.h1_count} / ${m.h2_count}</span></div>
                <div class="result-card meta-row"><span class="meta-key">Title</span><span class="meta-val" style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${escapeHtml(m.title||'')}">${m.title ? escapeHtml(m.title) + ' <span style="color:var(--muted);font-weight:400;">(' + m.title_length + ' chars)</span>' : '<span style="color:var(--danger);">Missing</span>'}</span></div>
                <div class="result-card meta-row"><span class="meta-key">Meta description</span><span class="meta-val" style="color:${m.meta_desc_length>0?'var(--success)':'var(--danger)'};">${m.meta_desc_length > 0 ? m.meta_desc_length + ' chars' : 'Missing'}</span></div>
                <div class="result-card meta-row"><span class="meta-key">Canonical URL</span><span class="meta-val">${yn(m.canonical, true)}</span></div>
                <div class="result-card meta-row"><span class="meta-key">Open Graph tags</span><span class="meta-val">${yn(m.has_og, true)}</span></div>
                <div class="result-card meta-row"><span class="meta-key">Schema markup</span><span class="meta-val">${yn(m.has_schema, true)}</span></div>
                <div class="result-card meta-row"><span class="meta-key">Favicon</span><span class="meta-val">${yn(m.has_favicon, true)}</span></div>
                ${m.server ? `<div class="result-card meta-row"><span class="meta-key">Server</span><span class="meta-val">${escapeHtml(m.server)}</span></div>` : ''}
            </div>
        </div>` : ''}

        <!-- Opportunities -->
        ${d.opportunities && d.opportunities.length ? `<div class="glass-card p-4 sm:p-5">
            <div class="section-head"><i data-lucide="lightbulb" style="width:14px;height:14px;"></i> Opportunities & Diagnostics</div>
            ${d.opportunities.map(o => `<div class="result-card">
                <div style="font-weight:700;font-size:13px;margin-bottom:3px;">${escapeHtml(o.title)}</div>
                <div style="font-size:12px;color:var(--muted);line-height:1.5;">${escapeHtml(o.description || '')}</div>
                ${o.savings ? `<span class="tag tag-warn" style="margin-top:5px;display:inline-block;">${escapeHtml(o.savings)}</span>` : ''}
            </div>`).join('')}
        </div>` : ''}`;

        refreshIcons();
    } catch(e) {
        res.innerHTML = `<div class="glass-card p-4" style="color:var(--danger);"><i data-lucide="alert-circle" style="width:16px;height:16px;display:inline-block;margin-right:6px;vertical-align:middle;"></i>${escapeHtml(e.message)}</div>`;
        refreshIcons();
    }
    btn.disabled = false;
    btn.innerHTML = '<i data-lucide="zap" style="width:16px;height:16px;display:inline-block;margin-right:6px;"></i> Analyze';
    refreshIcons();
}

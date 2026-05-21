// ═══════════════════════════════════════
//  ROBOTS.TXT + ADS.TXT VALIDATOR
// ═══════════════════════════════════════

async function runRobotsValidation() {
    const raw = (document.getElementById('robotsUrl')?.value || '').trim();
    if (!raw) {
        document.getElementById('robotsUrl')?.focus();
        return;
    }

    const resultArea = document.getElementById('robotsResult');
    const summaryEl = document.getElementById('robotsSummary');
    const robotsInfo = document.getElementById('robotsInfo');
    const adsInfo = document.getElementById('adsInfo');
    const robotsContent = document.getElementById('robotsContent');
    const adsContent = document.getElementById('adsContent');
    const btn = document.getElementById('robotsBtn');

    if (!resultArea || !summaryEl || !robotsInfo || !adsInfo || !robotsContent || !adsContent || !btn) {
        return;
    }

    resultArea.style.display = '';
    summaryEl.innerHTML = '<div style="color:var(--muted);">Validating files…</div>';
    robotsInfo.textContent = 'Loading robots.txt...';
    adsInfo.textContent = 'Loading ads.txt...';
    robotsContent.textContent = '';
    adsContent.textContent = '';
    btn.disabled = true;
    btn.innerHTML = '<i data-lucide="loader" class="icon spin"></i> Validating…';
    refreshIcons();

    try {
        const url = raw.replace(/^https?:\/\//i, '').replace(/\/.*$/, '').trim();
        const resp = await fetch(`?action=validate_site&url=${encodeURIComponent(url)}`);
        const data = await resp.json();

        if (!resp.ok || data.error) {
            const message = data.error || `HTTP ${resp.status}`;
            summaryEl.innerHTML = `<div style="color:var(--danger);">${escapeHtml(message)}</div>`;
            robotsInfo.textContent = 'Unable to validate.';
            adsInfo.textContent = 'Unable to validate.';
            return;
        }

        const summaryLines = [];
        if (data.robots.code === 200) {
            summaryLines.push(`<div style="color:var(--success);">robots.txt found and readable</div>`);
        } else {
            summaryLines.push(`<div style="color:var(--danger);">robots.txt ${data.robots.code === 404 ? 'not found' : 'returned ' + data.robots.code}</div>`);
        }
        if (data.ads.code === 200) {
            summaryLines.push(`<div style="color:var(--success);">ads.txt found and readable</div>`);
        } else {
            summaryLines.push(`<div style="color:var(--danger);">ads.txt ${data.ads.code === 404 ? 'not found' : 'returned ' + data.ads.code}</div>`);
        }
        if (data.sitemaps && data.sitemaps.length) {
            summaryLines.push(`<div style="color:var(--success);">Found ${data.sitemaps.length} sitemap directive(s)</div>`);
        } else {
            summaryLines.push(`<div style="color:var(--warning);">No sitemap directives detected</div>`);
        }
        if (data.robots_variant && data.robots_variant !== data.requested_url) {
            summaryLines.push(`<div style="color:var(--warning);">robots.txt resolved via ${escapeHtml(data.robots_variant)}</div>`);
        }
        if (data.robots.effective_url && data.robots.effective_url !== data.requested_url + '/robots.txt') {
            summaryLines.push(`<div style="color:var(--muted);">robots.txt fetched from ${escapeHtml(data.robots.effective_url)}</div>`);
        }
        if (data.ads_variant && data.ads_variant !== data.requested_url) {
            summaryLines.push(`<div style="color:var(--warning);">ads.txt resolved via ${escapeHtml(data.ads_variant)}</div>`);
        }
        if (data.ads.effective_url && data.ads.effective_url !== data.requested_url + '/ads.txt') {
            summaryLines.push(`<div style="color:var(--muted);">ads.txt fetched from ${escapeHtml(data.ads.effective_url)}</div>`);
        }
        if (data.warnings?.length) {
            summaryLines.push(`<div style="color:var(--warning);font-weight:700;">Warnings:</div>`);
            summaryLines.push(`<ul style="margin:0 0 0 18px;padding:0;color:var(--warning);">${data.warnings.map(w => `<li style="margin-bottom:4px;">${escapeHtml(w)}</li>`).join('')}</ul>`);
        }
        summaryEl.innerHTML = summaryLines.join('');

        robotsInfo.innerHTML = `Status: <strong>${data.robots.code}</strong> — ${escapeHtml(data.robots.status)}`;
        adsInfo.innerHTML = `Status: <strong>${data.ads.code}</strong> — ${escapeHtml(data.ads.status)}`;
        robotsContent.textContent = data.robots.body || '(empty robots.txt)';
        adsContent.textContent = data.ads.body || '(empty ads.txt)';
        if (data.sitemaps && data.sitemaps.length) {
            const sitemapList = data.sitemaps.map(s => `<a href="${escapeHtml(s)}" target="_blank" rel="noopener" style="color:var(--accent);">${escapeHtml(s)}</a>`).join('<br>');
            summaryEl.innerHTML += `<div style="margin-top:10px;color:var(--ink);font-size:13px;"><strong>Sitemap candidates:</strong><br>${sitemapList}</div>`;
        }
    } catch (err) {
        summaryEl.innerHTML = `<div style="color:var(--danger);">Validation failed: ${escapeHtml(err.message || 'Network error')}</div>`;
        robotsInfo.textContent = 'Unable to retrieve robots.txt';
        adsInfo.textContent = 'Unable to retrieve ads.txt';
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i data-lucide="shield-check" class="icon"></i> Validate';
        refreshIcons();
    }
}

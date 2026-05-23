// Regex Tester & Explainer

function regexTest() {
    const pattern = document.getElementById('regexPattern').value;
    const flags   = document.getElementById('regexFlags').value;
    const testStr = document.getElementById('regexTestStr').value;
    const highlight = document.getElementById('regexHighlight');
    const stats   = document.getElementById('regexStats');
    const statsIn = document.getElementById('regexStatsInner');
    const groups  = document.getElementById('regexGroups');

    if (!pattern) {
        highlight.innerHTML = '<span style="color:var(--muted);font-style:italic;">Enter a pattern above to see matches highlighted here…</span>';
        stats.style.display = 'none'; groups.style.display = 'none'; return;
    }

    let rx;
    try { rx = new RegExp(pattern, flags); }
    catch(e) {
        highlight.innerHTML = `<span style="color:var(--danger);">Invalid regex: ${escapeHtml(e.message)}</span>`;
        stats.style.display = 'none'; groups.style.display = 'none'; return;
    }

    if (!testStr) {
        highlight.innerHTML = '<span style="color:var(--muted);font-style:italic;">Enter test string below to see matches…</span>';
        stats.style.display = 'none'; groups.style.display = 'none'; return;
    }

    // Find all matches
    const matches = [];
    let m;
    const gRx = new RegExp(pattern, flags.includes('g') ? flags : flags + 'g');
    while ((m = gRx.exec(testStr)) !== null) {
        matches.push({ index: m.index, end: m.index + m[0].length, full: m[0], groups: m.slice(1) });
        if (!flags.includes('g') || m[0] === '') { gRx.lastIndex++; if (gRx.lastIndex > testStr.length) break; }
    }

    // Build highlighted HTML
    let html = ''; let last = 0;
    for (const match of matches) {
        html += escapeHtml(testStr.slice(last, match.index));
        html += `<mark style="background:#fde68a;border-radius:3px;padding:0 1px;">${escapeHtml(match.full)}</mark>`;
        last = match.end;
    }
    html += escapeHtml(testStr.slice(last));
    highlight.innerHTML = html || '<span style="color:var(--muted);font-style:italic;">No matches found.</span>';

    // Stats
    statsIn.innerHTML = [
        `<span style="font-size:13px;font-weight:700;color:${matches.length ? 'var(--success)' : 'var(--danger)'};">${matches.length} match${matches.length !== 1 ? 'es' : ''}</span>`,
        `<span style="font-size:12px;color:var(--muted);">${testStr.length} chars in test string</span>`,
        matches.length ? `<span style="font-size:12px;color:var(--muted);">Positions: ${matches.map(m => m.index + '–' + m.end).join(', ')}</span>` : '',
    ].join('');
    stats.style.display = '';

    // Group captures
    const captureMatches = matches.filter(m => m.groups.length > 0);
    if (captureMatches.length) {
        groups.innerHTML = `<div class="stat-label mb-3">Capture Groups</div>` +
            captureMatches.map((m, i) => `<div class="result-card">
                <div style="font-size:12px;font-weight:700;color:var(--muted);margin-bottom:6px;">Match ${i+1}: <code style="font-family:'DM Mono',monospace;">${escapeHtml(m.full)}</code></div>
                ${m.groups.map((g, gi) => `<div style="font-size:12px;font-family:'DM Mono',monospace;padding:2px 0;">Group ${gi+1}: <span style="color:var(--accent);">${g !== undefined ? escapeHtml(g) : '<span style="color:var(--muted);">undefined</span>'}</span></div>`).join('')}
            </div>`).join('');
        groups.style.display = '';
    } else {
        groups.style.display = 'none';
    }

    // Sync flag buttons
    ['g','i','m','s','u'].forEach(f => {
        const btn = document.getElementById('rflag_' + f);
        if (btn) btn.classList.toggle('active', flags.includes(f));
    });
}

function regexToggleFlag(f) {
    const el = document.getElementById('regexFlags');
    let flags = el.value;
    if (flags.includes(f)) flags = flags.replace(f, '');
    else flags += f;
    el.value = flags;
    regexTest();
}

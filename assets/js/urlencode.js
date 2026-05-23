// URL Encoder / Decoder

let _urlMode = 'encode';

function urlSetMode(m) {
    _urlMode = m;
    ['encode','decode','parse'].forEach(x => document.getElementById('urlMode' + x.charAt(0).toUpperCase() + x.slice(1)).classList.toggle('active', x === m));
    urlApply();
}

function urlApply() {
    const input = document.getElementById('urlInput').value;
    const container = document.getElementById('urlOutput');
    if (!input.trim()) { container.innerHTML = '<textarea rows="4" readonly style="width:100%;font-family:\'DM Mono\',monospace;font-size:13px;border:2px solid var(--border);border-radius:12px;padding:12px;background:var(--surface);" placeholder="Output appears here…"></textarea>'; return; }

    if (_urlMode === 'encode') {
        const encoded = encodeURIComponent(input);
        container.innerHTML = `<textarea rows="4" readonly style="width:100%;font-family:'DM Mono',monospace;font-size:13px;border:2px solid var(--border);border-radius:12px;padding:12px;background:var(--surface);">${escapeHtml(encoded)}</textarea>`;
    } else if (_urlMode === 'decode') {
        let decoded;
        try { decoded = decodeURIComponent(input.replace(/\+/g, ' ')); } catch(e) { decoded = 'Error: ' + e.message; }
        container.innerHTML = `<textarea rows="4" readonly style="width:100%;font-family:'DM Mono',monospace;font-size:13px;border:2px solid var(--border);border-radius:12px;padding:12px;background:var(--surface);">${escapeHtml(decoded)}</textarea>`;
    } else {
        // Parse URL
        let parsed;
        try {
            let u = input.trim();
            if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
            parsed = new URL(u);
        } catch(e) {
            container.innerHTML = `<div style="color:var(--danger);font-size:13px;font-weight:600;">Invalid URL: ${escapeHtml(e.message)}</div>`;
            return;
        }

        const params = [...parsed.searchParams.entries()];
        container.innerHTML = `<div class="result-list-wrap">
            ${[
                ['Protocol', parsed.protocol],
                ['Host', parsed.hostname],
                ['Port', parsed.port || '(default)'],
                ['Path', parsed.pathname],
                ['Query String', parsed.search || '(none)'],
                ['Hash / Fragment', parsed.hash || '(none)'],
            ].map(([k,v]) => `<div class="result-card meta-row"><span class="meta-key">${k}</span><span class="meta-val" style="font-family:'DM Mono',monospace;font-size:12px;">${escapeHtml(v)}</span></div>`).join('')}
            ${params.length ? `<div class="result-card"><div class="stat-label mb-2">Query Parameters</div>${params.map(([k,v]) => `<div style="display:flex;gap:10px;font-size:12px;font-family:'DM Mono',monospace;padding:3px 0;"><span style="color:var(--accent);font-weight:700;">${escapeHtml(k)}</span><span style="color:var(--muted);">=</span><span>${escapeHtml(v)}</span></div>`).join('')}</div>` : ''}
        </div>`;
    }
}

function urlSwap() {
    const textarea = document.getElementById('urlOutput').querySelector('textarea');
    if (!textarea) return;
    document.getElementById('urlInput').value = textarea.value;
    urlApply();
}

function urlCopy() {
    const textarea = document.getElementById('urlOutput').querySelector('textarea');
    if (!textarea) return;
    copyText(textarea.value, document.getElementById('urlCopyBtn'));
}

// Content-Security-Policy (CSP) Builder & Auditor — 100% client-side
(function () {
    const FIELDS = [
        ['cspDefault', 'default-src'],
        ['cspScript', 'script-src'],
        ['cspStyle', 'style-src'],
        ['cspImg', 'img-src'],
        ['cspFont', 'font-src'],
        ['cspConnect', 'connect-src'],
        ['cspFrame', 'frame-ancestors'],
        ['cspBase', 'base-uri'],
        ['cspObject', 'object-src']
    ];

    window.cspBuild = function () {
        const parts = [];
        FIELDS.forEach(([id, dir]) => {
            const v = (document.getElementById(id)?.value || '').trim();
            if (v) parts.push(`${dir} ${v}`);
        });
        if (document.getElementById('cspUpgrade')?.checked) parts.push('upgrade-insecure-requests');
        const out = document.getElementById('cspOutput');
        if (out) out.value = parts.join('; ');
        window.cspAudit();
    };

    window.cspAudit = function () {
        const policy = (document.getElementById('cspOutput')?.value || '').trim();
        const wrap = document.getElementById('cspFindings');
        if (!wrap) return;
        const findings = [];
        if (!policy) {
            findings.push(['Empty policy', 'tag-issue', 'No directives configured.']);
        } else {
            if (/'unsafe-inline'/.test(policy)) findings.push(['unsafe-inline', 'tag-warn', 'Allows inline scripts/styles; prefer nonces or hashes.']);
            if (/'unsafe-eval'/.test(policy)) findings.push(['unsafe-eval', 'tag-issue', 'Allows eval()/new Function(); increases XSS risk.']);
            if (/\s\*(?:;|$|\s)/.test(policy)) findings.push(['Wildcard *', 'tag-warn', 'Broad wildcard allows loading from any origin.']);
            if (!/default-src/.test(policy)) findings.push(['No default-src', 'tag-warn', 'Add default-src as a fallback baseline.']);
            if (!/frame-ancestors/.test(policy)) findings.push(['No frame-ancestors', 'tag-info', 'Consider frame-ancestors \'none\' to block clickjacking.']);
            if (!/object-src/.test(policy)) findings.push(['No object-src', 'tag-info', 'Set object-src \'none\' to block legacy plugins.']);
            if (!/unsafe-eval/.test(policy) && /default-src/.test(policy) && /object-src\s+'none'/.test(policy)) {
                findings.push(['Baseline solid', 'tag-good', 'Contains default-src fallback, no unsafe-eval, and blocks object plugins.']);
            }
        }
        wrap.innerHTML = '';
        findings.forEach(([label, cls, note]) => {
            const row = document.createElement('div');
            row.className = 'cb-kv-row';
            const tag = document.createElement('span');
            tag.className = 'tag ' + cls;
            tag.textContent = label;
            const desc = document.createElement('span');
            desc.className = 'text-sm';
            desc.style.color = 'var(--muted)';
            desc.textContent = note;
            row.appendChild(tag);
            row.appendChild(desc);
            wrap.appendChild(row);
        });
    };

    window.cspCopy = function (btn) {
        const out = document.getElementById('cspOutput');
        if (!out || !navigator.clipboard) return;
        navigator.clipboard.writeText(out.value).then(() => {
            const prev = btn.textContent;
            btn.textContent = 'Copied';
            setTimeout(() => { btn.textContent = prev; }, 1200);
        });
    };

    document.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('cspOutput')) window.cspBuild();
    });
})();

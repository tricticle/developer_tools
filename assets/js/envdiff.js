// .env Diff & Validator — 100% client-side
(function () {
    function parseEnv(text) {
        const map = new Map();
        const dupes = [];
        const badLines = [];
        text.split(/\r?\n/).forEach((raw, idx) => {
            const line = raw.trim();
            if (!line || line.startsWith('#')) return;
            const eq = line.indexOf('=');
            if (eq === -1) { badLines.push(`Line ${idx + 1}: ${line}`); return; }
            const key = line.slice(0, eq).trim().replace(/^export\s+/, '');
            const val = line.slice(eq + 1).trim();
            if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) { badLines.push(`Line ${idx + 1}: invalid key "${key}"`); return; }
            if (map.has(key)) dupes.push(key);
            map.set(key, val);
        });
        return { map, dupes, badLines };
    }

    window.envDiffRun = function () {
        const exText = document.getElementById('envExampleInput')?.value || '';
        const acText = document.getElementById('envActualInput')?.value || '';
        const out = document.getElementById('envDiffOutput');
        if (!out) return;

        const ex = parseEnv(exText);
        const ac = parseEnv(acText);

        const missing = [...ex.map.keys()].filter(k => !ac.map.has(k));
        const extra = [...ac.map.keys()].filter(k => !ex.map.has(k));
        const empty = [...ac.map.entries()].filter(([, v]) => v === '' || v === '""' || v === "''").map(([k]) => k);
        const okCount = [...ex.map.keys()].filter(k => ac.map.has(k)).length;

        const set = (id, t) => { const el = document.getElementById(id); if (el) el.textContent = String(t); };
        set('envStatMissing', missing.length);
        set('envStatEmpty', empty.length);
        set('envStatExtra', extra.length);
        set('envStatOk', okCount);

        out.innerHTML = '';
        const addGroup = (title, items, cls) => {
            if (!items.length) return;
            const wrap = document.createElement('div');
            wrap.className = 'cb-kv-row';
            const left = document.createElement('span');
            left.className = 'cb-kv-key';
            left.textContent = title;
            const right = document.createElement('div');
            right.className = 'cb-kv-val-wrap';
            items.forEach(item => {
                const tag = document.createElement('span');
                tag.className = 'tag ' + cls + ' mono';
                tag.textContent = item;
                right.appendChild(tag);
            });
            wrap.appendChild(left);
            wrap.appendChild(right);
            out.appendChild(wrap);
        };

        addGroup('Missing from .env', missing, 'tag-issue');
        addGroup('Empty values in .env', empty, 'tag-warn');
        addGroup('Extra keys not in .env.example', extra, 'tag-info');
        addGroup('Duplicate keys', [...ex.dupes, ...ac.dupes], 'tag-warn');
        addGroup('Malformed lines', [...ex.badLines, ...ac.badLines], 'tag-issue');

        if (!out.children.length) {
            out.innerHTML = '<div class="cb-kv-row"><span class="tag tag-good">All keys match with no issues.</span></div>';
        }
    };

    document.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('envExampleInput')) window.envDiffRun();
    });
})();

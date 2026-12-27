// JSON Path Query Tester — 100% client-side
(function () {
    function evalPath(data, expr) {
        const cleaned = expr.trim().replace(/^\$\.?/, '');
        if (!cleaned) return data;
        // Tokenize dot keys and bracket indices/wildcards
        const tokens = [];
        const re = /([^[.\]]+)|\[(\*|'[^']*'|"[^"]*"|\d+)\]/g;
        let m;
        while ((m = re.exec(cleaned)) !== null) {
            if (m[1] !== undefined) tokens.push(m[1]);
            else {
                const inner = m[2];
                if (inner === '*') tokens.push('*');
                else if (/^\d+$/.test(inner)) tokens.push(parseInt(inner, 10));
                else tokens.push(inner.slice(1, -1));
            }
        }
        let current = [data];
        for (const tok of tokens) {
            const next = [];
            for (const item of current) {
                if (item === null || item === undefined) continue;
                if (tok === '*') {
                    if (Array.isArray(item)) next.push(...item);
                    else if (typeof item === 'object') next.push(...Object.values(item));
                } else if (typeof item === 'object' && Object.prototype.hasOwnProperty.call(item, tok)) {
                    next.push(item[tok]);
                }
            }
            current = next;
        }
        return current.length === 1 ? current[0] : current;
    }

    window.jpRun = function () {
        const jsonEl = document.getElementById('jpInput');
        const pathEl = document.getElementById('jpExpr');
        const outEl = document.getElementById('jpOutput');
        const stEl = document.getElementById('jpStatus');
        if (!jsonEl || !pathEl || !outEl) return;

        let parsed;
        try {
            parsed = JSON.parse(jsonEl.value);
        } catch (e) {
            outEl.value = '';
            if (stEl) { stEl.className = 'cb-check-item is-warn'; stEl.textContent = 'Invalid JSON: ' + e.message; }
            return;
        }

        try {
            const result = evalPath(parsed, pathEl.value);
            outEl.value = JSON.stringify(result, null, 2);
            if (stEl) {
                stEl.className = 'cb-check-item is-ok';
                stEl.textContent = Array.isArray(result) ? `Matched ${result.length} item(s).` : 'Matched value successfully.';
            }
        } catch (e) {
            if (stEl) { stEl.className = 'cb-check-item is-warn'; stEl.textContent = 'Query error: ' + e.message; }
        }
    };

    window.jpSetExpr = function (expr) {
        const el = document.getElementById('jpExpr');
        if (el) { el.value = expr; window.jpRun(); }
    };

    window.jpCopy = function (btn) {
        const out = document.getElementById('jpOutput');
        if (!out || !navigator.clipboard) return;
        navigator.clipboard.writeText(out.value).then(() => {
            const prev = btn.textContent;
            btn.textContent = 'Copied';
            setTimeout(() => { btn.textContent = prev; }, 1200);
        });
    };

    document.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('jpInput')) window.jpRun();
    });
})();

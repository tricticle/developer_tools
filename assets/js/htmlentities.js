// HTML Entities Encoder / Decoder — 100% client-side

(function () {
    const NAMED_MAP = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
        '\u00a0': '&nbsp;',
        '\u00a9': '&copy;',
        '\u00ae': '&reg;',
        '\u2122': '&trade;',
        '\u20ac': '&euro;',
        '\u00a3': '&pound;',
        '\u00a5': '&yen;',
        '\u00b0': '&deg;',
        '\u2014': '&mdash;',
        '\u2013': '&ndash;',
        '\u2026': '&hellip;'
    };

    function encodeEntities(str, mode) {
        if (mode === 'all') {
            return Array.from(str).map((ch) => {
                if (NAMED_MAP[ch]) return NAMED_MAP[ch];
                const cp = ch.codePointAt(0);
                if (cp > 127) return `&#${cp};`;
                return ch;
            }).join('');
        }
        if (mode === 'numeric') {
            return Array.from(str).map((ch) => {
                const cp = ch.codePointAt(0);
                if ('&<>"\''.includes(ch) || cp > 127) return `&#${cp};`;
                return ch;
            }).join('');
        }
        if (mode === 'hex') {
            return Array.from(str).map((ch) => {
                const cp = ch.codePointAt(0);
                if ('&<>"\''.includes(ch) || cp > 127) return `&#x${cp.toString(16).toUpperCase()};`;
                return ch;
            }).join('');
        }
        // minimal HTML-safe encoding
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function decodeEntities(str) {
        const el = document.createElement('textarea');
        el.innerHTML = str;
        return el.value;
    }

    window.htmlEntRun = function () {
        const input = document.getElementById('htmlEntInput');
        const output = document.getElementById('htmlEntOutput');
        const mode = document.getElementById('htmlEntMode')?.value || 'minimal';
        const direction = document.getElementById('htmlEntDir')?.value || 'encode';
        const stats = document.getElementById('htmlEntStats');
        if (!input || !output) return;

        const val = input.value;
        const result = direction === 'decode' ? decodeEntities(val) : encodeEntities(val, mode);
        output.value = result;
        if (stats) {
            stats.textContent = `Input: ${val.length} chars  |  Output: ${result.length} chars`;
        }
    };

    window.htmlEntSetDir = function (dir) {
        const dirEl = document.getElementById('htmlEntDir');
        if (dirEl) dirEl.value = dir;
        document.querySelectorAll('[data-htmlent-dir]').forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.htmlentDir === dir);
        });
        window.htmlEntRun();
    };

    window.htmlEntSwap = function () {
        const input = document.getElementById('htmlEntInput');
        const output = document.getElementById('htmlEntOutput');
        const dirEl = document.getElementById('htmlEntDir');
        if (!input || !output || !dirEl) return;
        const next = dirEl.value === 'encode' ? 'decode' : 'encode';
        input.value = output.value;
        window.htmlEntSetDir(next);
    };

    window.htmlEntClear = function () {
        const input = document.getElementById('htmlEntInput');
        if (input) input.value = '';
        window.htmlEntRun();
    };

    window.htmlEntCopy = function (btn) {
        const output = document.getElementById('htmlEntOutput');
        if (!output || !navigator.clipboard) return;
        navigator.clipboard.writeText(output.value).then(() => {
            if (!btn) return;
            const prev = btn.textContent;
            btn.textContent = 'Copied';
            setTimeout(() => { btn.textContent = prev; }, 1200);
        });
    };

    document.addEventListener('DOMContentLoaded', () => {
        if (document.getElementById('htmlEntInput')) {
            window.htmlEntRun();
        }
    });
})();

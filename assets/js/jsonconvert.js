// JSON ↔ YAML ↔ TOML Converter

function jcConvert() {
    const input = document.getElementById('jcInput').value.trim();
    const from  = document.getElementById('jcFrom').value;
    const to    = document.getElementById('jcTo').value;
    const minify = document.getElementById('jcMinify').checked;
    const out   = document.getElementById('jcOutput');
    const err   = document.getElementById('jcError');
    err.style.display = 'none';
    if (!input) { out.value = ''; return; }

    if (typeof jsyaml === 'undefined') {
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/npm/js-yaml@4.1.0/dist/js-yaml.min.js';
        s.onload = jcConvert;
        document.head.appendChild(s); return;
    }

    let obj;
    try {
        if (from === 'json') obj = JSON.parse(input);
        else if (from === 'yaml') obj = jsyaml.load(input);
        else if (from === 'toml') obj = tomlParse(input);
    } catch(e) {
        err.textContent = 'Parse error: ' + e.message; err.style.display = ''; return;
    }

    try {
        if (to === 'json') out.value = minify ? JSON.stringify(obj) : JSON.stringify(obj, null, 2);
        else if (to === 'yaml') out.value = jsyaml.dump(obj, { indent: minify ? 0 : 2 });
        else if (to === 'toml') out.value = tomlStringify(obj, minify);
    } catch(e) {
        err.textContent = 'Stringify error: ' + e.message; err.style.display = '';
    }
}

function jcSwapFormats() {
    const f = document.getElementById('jcFrom');
    const t = document.getElementById('jcTo');
    [f.value, t.value] = [t.value, f.value];
    // Move output to input
    const out = document.getElementById('jcOutput');
    if (out.value) document.getElementById('jcInput').value = out.value;
    jcConvert();
}

function jcCopy() {
    copyText(document.getElementById('jcOutput').value, document.getElementById('jcCopyBtn'));
}

// Minimal TOML parser (subset: flat objects, strings, numbers, booleans, arrays)
function tomlParse(str) {
    const obj = {}; let current = obj;
    const lines = str.split('\n');
    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        if (trimmed.startsWith('[')) {
            const key = trimmed.slice(1, trimmed.indexOf(']'));
            if (!obj[key]) obj[key] = {};
            current = obj[key]; continue;
        }
        const eq = trimmed.indexOf('=');
        if (eq < 0) continue;
        const k = trimmed.slice(0, eq).trim();
        let v = trimmed.slice(eq + 1).trim();
        if (v.startsWith('"') || v.startsWith("'")) v = v.slice(1, -1);
        else if (v === 'true') v = true;
        else if (v === 'false') v = false;
        else if (v.startsWith('[')) { try { v = JSON.parse(v); } catch(_){} }
        else if (!isNaN(v)) v = Number(v);
        current[k] = v;
    }
    return obj;
}

function tomlStringify(obj, minify) {
    const sep = minify ? '' : '\n';
    let out = '';
    const simple = {};
    const sections = {};
    for (const [k, v] of Object.entries(obj)) {
        if (v && typeof v === 'object' && !Array.isArray(v)) sections[k] = v;
        else simple[k] = v;
    }
    for (const [k, v] of Object.entries(simple)) {
        out += k + ' = ' + tomlVal(v) + sep;
    }
    for (const [section, vals] of Object.entries(sections)) {
        out += (minify ? '' : '\n') + '[' + section + ']' + sep;
        for (const [k, v] of Object.entries(vals)) {
            out += k + ' = ' + tomlVal(v) + sep;
        }
    }
    return out;
}

function tomlVal(v) {
    if (typeof v === 'string') return '"' + v.replace(/"/g, '\\"') + '"';
    if (typeof v === 'boolean') return String(v);
    if (Array.isArray(v)) return '[' + v.map(tomlVal).join(', ') + ']';
    return String(v);
}

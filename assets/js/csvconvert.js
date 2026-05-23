// CSV / JSON / XML Converter

function csvConvert() {
    const input  = document.getElementById('csvInput').value.trim();
    const from   = document.getElementById('csvFrom').value;
    const to     = document.getElementById('csvTo').value;
    const pretty = document.getElementById('csvPretty').checked;
    const out    = document.getElementById('csvOutput');
    const err    = document.getElementById('csvError');
    err.style.display = 'none';
    if (!input) { out.value = ''; return; }

    try {
        let data;
        if (from === 'csv')  data = csvParse(input);
        else if (from === 'json') data = JSON.parse(input);
        else if (from === 'xml')  data = xmlToArray(input);

        if (to === 'json')  out.value = JSON.stringify(data, null, pretty ? 2 : 0);
        else if (to === 'csv')  out.value = arrayToCsv(Array.isArray(data) ? data : [data]);
        else if (to === 'xml')  out.value = arrayToXml(Array.isArray(data) ? data : [data], pretty);
    } catch(e) {
        err.textContent = 'Error: ' + e.message; err.style.display = '';
    }
}

function csvParse(text) {
    const lines = text.split('\n').filter(l => l.trim());
    if (!lines.length) return [];
    const header = csvSplitRow(lines[0]);
    return lines.slice(1).map(line => {
        const vals = csvSplitRow(line);
        const obj = {};
        header.forEach((h, i) => { obj[h.trim()] = (vals[i] || '').trim(); });
        return obj;
    });
}

function csvSplitRow(row) {
    const result = []; let cur = ''; let inQ = false;
    for (let i = 0; i < row.length; i++) {
        const c = row[i];
        if (c === '"') { inQ = !inQ; continue; }
        if (c === ',' && !inQ) { result.push(cur); cur = ''; continue; }
        cur += c;
    }
    result.push(cur);
    return result;
}

function arrayToCsv(arr) {
    if (!arr.length) return '';
    const keys = Object.keys(arr[0]);
    const esc = v => typeof v === 'string' && (v.includes(',') || v.includes('"') || v.includes('\n')) ? '"' + v.replace(/"/g,'""') + '"' : v;
    return [keys.join(','), ...arr.map(row => keys.map(k => esc(row[k] ?? '')).join(','))].join('\n');
}

function arrayToXml(arr, pretty) {
    const indent = pretty ? '  ' : '';
    const nl = pretty ? '\n' : '';
    let xml = '<?xml version="1.0" encoding="UTF-8"?>' + nl + '<items>' + nl;
    for (const item of arr) {
        xml += indent + '<item>' + nl;
        for (const [k, v] of Object.entries(item)) {
            const tag = k.replace(/[^a-zA-Z0-9_-]/g, '_');
            xml += indent + indent + '<' + tag + '>' + escapeXml(String(v ?? '')) + '</' + tag + '>' + nl;
        }
        xml += indent + '</item>' + nl;
    }
    return xml + '</items>';
}

function escapeXml(s) {
    return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function xmlToArray(xml) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xml, 'text/xml');
    const items = [...doc.querySelectorAll('item, row, record, entry')];
    if (!items.length) {
        // Try to get all children of root
        const root = doc.documentElement;
        const children = [...root.children];
        return children.map(el => {
            const obj = {};
            [...el.children].forEach(c => { obj[c.tagName] = c.textContent; });
            return obj;
        });
    }
    return items.map(el => {
        const obj = {};
        [...el.children].forEach(c => { obj[c.tagName] = c.textContent; });
        return obj;
    });
}

function csvCopy() {
    copyText(document.getElementById('csvOutput').value, document.getElementById('csvCopyBtn'));
}
